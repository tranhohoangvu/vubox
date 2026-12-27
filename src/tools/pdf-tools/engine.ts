import { degrees, PDFDocument, type PDFPage } from "pdf-lib";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";

export type PdfMode = "cut" | "split" | "merge";

export type PdfPageRotationMap = Record<number, number>;

export interface PdfOutputItem {
    id: string;
    fileName: string;
    pageCount: number;
    blob: Blob;
    sizeBytes: number;
}

export interface PdfPageThumbnail {
    pageIndex: number; // 0-based
    pageNumber: number; // 1-based
    dataUrl: string;
    width: number;
    height: number;
}

export interface PdfPreviewRenderer {
    pageCount: number;
    renderPage: (
        pageIndex: number,
        maxWidth?: number,
        rotationDeg?: number
    ) => Promise<PdfPageThumbnail>;
    destroy: () => Promise<void>;
}

export const PDF_GRID_THUMB_WIDTH = 320;
export const PDF_ZOOM_PREVIEW_WIDTH = 1600;

export function sanitizePdfBaseName(rawName: string): string {
    const withoutExt = rawName.replace(/\.pdf$/i, "").trim();
    const cleaned = withoutExt.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
    return cleaned || "document";
}

export async function getPdfPageCount(file: File): Promise<number> {
    const bytes = await file.arrayBuffer();
    const doc = await PDFDocument.load(bytes);
    return doc.getPageCount();
}

async function loadPdfjs() {
    const pdfjs = await import("pdfjs-dist");

    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
            "pdfjs-dist/build/pdf.worker.min.mjs",
            import.meta.url
        ).toString();
    }

    return pdfjs;
}

function normalizeRotation(angle: number): number {
    const snapped = Math.round(angle / 90) * 90;
    return ((snapped % 360) + 360) % 360;
}

function applyPdfPageRotation(page: PDFPage, extraDegrees: number): void {
    const extra = normalizeRotation(extraDegrees);
    if (extra === 0) return;

    const current = page.getRotation().angle ?? 0;
    page.setRotation(degrees(normalizeRotation(current + extra)));
}

async function renderPageToThumbnail(
    page: PDFPageProxy,
    pageIndex: number,
    maxWidth: number,
    extraRotationDeg: number,
    maxScale: number,
    jpegQuality: number
): Promise<PdfPageThumbnail> {
    const rotation = normalizeRotation(page.rotate + extraRotationDeg);
    const baseViewport = page.getViewport({ scale: 1, rotation });
    const scale = Math.max(
        0.25,
        Math.min(maxScale, maxWidth / Math.max(1, baseViewport.width))
    );
    const viewport = page.getViewport({ scale, rotation });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("Canvas 2D is not supported in this browser.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const dataUrl = canvas.toDataURL("image/jpeg", jpegQuality);

    return {
        pageIndex,
        pageNumber: pageIndex + 1,
        dataUrl,
        width: canvas.width,
        height: canvas.height,
    };
}

/**
 * Mở một file PDF bằng pdfjs-dist và giữ tài liệu trong bộ nhớ để render
 * từng trang theo yêu cầu (thumbnail nhỏ cho grid, bản nét cho modal zoom).
 * Luôn gọi destroy() khi đóng modal / đổi file để giải phóng tài nguyên.
 */
export async function createPdfPreviewRenderer(file: File): Promise<PdfPreviewRenderer> {
    const pdfjs = await loadPdfjs();
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdfDoc: PDFDocumentProxy = await loadingTask.promise;

    return {
        pageCount: pdfDoc.numPages,
        async renderPage(pageIndex, maxWidth = PDF_ZOOM_PREVIEW_WIDTH, rotationDeg = 0) {
            const pageNumber = pageIndex + 1;
            if (
                !Number.isInteger(pageNumber) ||
                pageNumber < 1 ||
                pageNumber > pdfDoc.numPages
            ) {
                throw new Error("Page index out of range.");
            }

            const page = await pdfDoc.getPage(pageNumber);
            try {
                return await renderPageToThumbnail(
                    page,
                    pageIndex,
                    maxWidth,
                    rotationDeg,
                    2.5,
                    0.9
                );
            } finally {
                page.cleanup();
            }
        },
        async destroy() {
            await loadingTask.destroy();
        },
    };
}

/**
 * Render thumbnail từng trang PDF trên client bằng pdfjs-dist.
 * Mặc định chỉ render ảnh nhỏ (~320px) cho lưới thumbnail để tiết kiệm RAM;
 * bản nét được render riêng khi người dùng mở modal zoom.
 */
export async function renderPdfPageThumbnails(
    file: File,
    onProgress?: (thumbnails: PdfPageThumbnail[], isDone: boolean) => void,
    maxThumbWidth = PDF_GRID_THUMB_WIDTH,
    batchSize = 6
): Promise<PdfPageThumbnail[]> {
    const renderer = await createPdfPreviewRenderer(file);
    const totalPages = renderer.pageCount;
    const thumbs: PdfPageThumbnail[] = [];

    try {
        for (let start = 1; start <= totalPages; start += batchSize) {
            const end = Math.min(totalPages, start + batchSize - 1);

            for (let pageNum = start; pageNum <= end; pageNum++) {
                const thumb = await renderer.renderPage(pageNum - 1, maxThumbWidth, 0);
                thumbs.push(thumb);
            }

            if (onProgress) {
                onProgress([...thumbs], end === totalPages);
            }
        }
    } finally {
        await renderer.destroy();
    }

    if (totalPages === 0 && onProgress) {
        onProgress([], true);
    }

    return thumbs;
}

/**
 * Phân tích chuỗi trang người dùng nhập (1-based), ví dụ: "1-3, 5, 7"
 * Trả về danh sách index 0-based đã loại trùng và giữ đúng thứ tự nhập.
 */
export function parsePageSelection(input: string, totalPages: number): number[] {
    if (totalPages <= 0) return [];

    const parts = input
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);

    const seen = new Set<number>();
    const result: number[] = [];

    for (const part of parts) {
        const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
        if (rangeMatch) {
            const start = Number(rangeMatch[1]);
            const end = Number(rangeMatch[2]);
            if (start >= 1 && end >= 1 && start <= totalPages && end <= totalPages) {
                const step = start <= end ? 1 : -1;
                for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
                    const idx = p - 1;
                    if (!seen.has(idx)) {
                        seen.add(idx);
                        result.push(idx);
                    }
                }
            }
            continue;
        }

        if (/^\d+$/.test(part)) {
            const pageNum = Number(part);
            if (pageNum >= 1 && pageNum <= totalPages) {
                const idx = pageNum - 1;
                if (!seen.has(idx)) {
                    seen.add(idx);
                    result.push(idx);
                }
            }
        }
    }

    return result;
}

export function formatPagesToRanges(indices0Based: number[]): string {
    if (indices0Based.length === 0) return "";
    const sorted = [...indices0Based].sort((a, b) => a - b);
    const segments: string[] = [];

    let start = sorted[0] + 1;
    let prev = sorted[0] + 1;

    for (let i = 1; i < sorted.length; i++) {
        const curr = sorted[i] + 1;
        if (curr === prev + 1) {
            prev = curr;
        } else {
            segments.push(start === prev ? `${start}` : `${start}-${prev}`);
            start = curr;
            prev = curr;
        }
    }
    segments.push(start === prev ? `${start}` : `${start}-${prev}`);

    return segments.join(", ");
}

function bytesToPdfBlob(bytes: Uint8Array): Blob {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return new Blob([copy], { type: "application/pdf" });
}

function resolveOrderedIndices(
    totalPages: number,
    orderedPageIndices0Based?: number[]
): number[] {
    if (orderedPageIndices0Based && orderedPageIndices0Based.length > 0) {
        return orderedPageIndices0Based;
    }
    return Array.from({ length: totalPages }, (_, i) => i);
}

/**
 * CẮT PDF: Trích các trang được chọn thành 1 file PDF mới.
 * orderedPageIndices0Based quyết định thứ tự và danh sách trang còn lại
 * (trang đã xóa khỏi lưới sẽ không có trong mảng này).
 * pageRotations áp dụng góc xoay bổ sung (độ) theo page index gốc.
 */
export async function cutPdfPages(
    file: File,
    pageIndices0Based: number[],
    orderedPageIndices0Based?: number[],
    pageRotations?: PdfPageRotationMap
): Promise<PdfOutputItem | null> {
    if (pageIndices0Based.length === 0) return null;

    const selectedSet = new Set(pageIndices0Based);
    const baseOrder =
        orderedPageIndices0Based && orderedPageIndices0Based.length > 0
            ? orderedPageIndices0Based
            : pageIndices0Based;
    const orderedIndices = baseOrder.filter((idx) => selectedSet.has(idx));

    if (orderedIndices.length === 0) return null;

    const srcBytes = await file.arrayBuffer();
    const srcDoc = await PDFDocument.load(srcBytes);
    const outDoc = await PDFDocument.create();

    const copiedPages = await outDoc.copyPages(srcDoc, orderedIndices);
    copiedPages.forEach((page, i) => {
        applyPdfPageRotation(page, pageRotations?.[orderedIndices[i]] ?? 0);
        outDoc.addPage(page);
    });

    const savedBytes = await outDoc.save();
    const blob = bytesToPdfBlob(savedBytes);
    const base = sanitizePdfBaseName(file.name);

    return {
        id: `${base}-cut-${Date.now()}`,
        fileName: `${base}-cut.pdf`,
        pageCount: copiedPages.length,
        blob,
        sizeBytes: blob.size,
    };
}

/**
 * TÁCH PDF: Tách từng trang (hoặc danh sách trang chọn) thành các file PDF riêng lẻ.
 */
export async function splitPdfIntoPages(
    file: File,
    targetIndices0Based?: number[],
    orderedPageIndices0Based?: number[],
    pageRotations?: PdfPageRotationMap
): Promise<PdfOutputItem[]> {
    const srcBytes = await file.arrayBuffer();
    const srcDoc = await PDFDocument.load(srcBytes);
    const total = srcDoc.getPageCount();
    const baseOrder = resolveOrderedIndices(total, orderedPageIndices0Based);

    let indices: number[];
    if (targetIndices0Based && targetIndices0Based.length > 0) {
        const targetSet = new Set(targetIndices0Based);
        indices = baseOrder.filter((idx) => targetSet.has(idx));
    } else {
        indices = [...baseOrder];
    }

    const padWidth = String(total).length;
    const base = sanitizePdfBaseName(file.name);
    const items: PdfOutputItem[] = [];

    for (let outPos = 0; outPos < indices.length; outPos++) {
        const idx = indices[outPos];
        const singleDoc = await PDFDocument.create();
        const [copied] = await singleDoc.copyPages(srcDoc, [idx]);
        applyPdfPageRotation(copied, pageRotations?.[idx] ?? 0);
        singleDoc.addPage(copied);

        const savedBytes = await singleDoc.save();
        const blob = bytesToPdfBlob(savedBytes);
        const pageLabel = String(outPos + 1).padStart(padWidth, "0");

        items.push({
            id: `${base}-p${idx + 1}-pos${outPos + 1}`,
            fileName: `${base}-page-${pageLabel}.pdf`,
            pageCount: 1,
            blob,
            sizeBytes: blob.size,
        });
    }

    return items;
}

/**
 * TÁCH THEO ĐIỂM NGẮT GIỮA CÁC TRANG:
 * breakAfterIndices chứa page index gốc (0-based) mà ngay SAU trang đó có điểm cắt.
 * Thứ tự trang lấy theo orderedPageIndices0Based (hoặc thứ tự gốc nếu không truyền).
 */
export async function splitPdfByBreakPoints(
    file: File,
    breakAfterIndices0Based: number[],
    orderedPageIndices0Based?: number[],
    pageRotations?: PdfPageRotationMap
): Promise<PdfOutputItem[]> {
    const srcBytes = await file.arrayBuffer();
    const srcDoc = await PDFDocument.load(srcBytes);
    const total = srcDoc.getPageCount();
    if (total === 0) return [];

    const baseOrder = resolveOrderedIndices(total, orderedPageIndices0Based);
    if (baseOrder.length === 0) return [];

    const breakSet = new Set(breakAfterIndices0Based);
    const chunks: number[][] = [];
    let currentChunk: number[] = [];

    for (let pos = 0; pos < baseOrder.length; pos++) {
        const pageIdx = baseOrder[pos];
        currentChunk.push(pageIdx);
        if (breakSet.has(pageIdx) || pos === baseOrder.length - 1) {
            chunks.push(currentChunk);
            currentChunk = [];
        }
    }

    const base = sanitizePdfBaseName(file.name);
    const items: PdfOutputItem[] = [];

    for (let c = 0; c < chunks.length; c++) {
        const partIndices = chunks[c];
        const partDoc = await PDFDocument.create();
        const copiedPages = await partDoc.copyPages(srcDoc, partIndices);
        copiedPages.forEach((page, i) => {
            applyPdfPageRotation(page, pageRotations?.[partIndices[i]] ?? 0);
            partDoc.addPage(page);
        });

        const savedBytes = await partDoc.save();
        const blob = bytesToPdfBlob(savedBytes);
        const startPage = partIndices[0] + 1;
        const endPage = partIndices[partIndices.length - 1] + 1;
        const suffix = startPage === endPage ? `p${startPage}` : `p${startPage}-${endPage}`;

        items.push({
            id: `${base}-part-${c + 1}-${suffix}`,
            fileName: `${base}-${suffix}.pdf`,
            pageCount: partIndices.length,
            blob,
            sizeBytes: blob.size,
        });
    }

    return items;
}

/**
 * GỘP PDF: Nối nhiều file PDF theo đúng thứ tự mảng files thành 1 file PDF duy nhất.
 */
export async function mergePdfFiles(
    files: File[],
    outputName = "merged.pdf"
): Promise<PdfOutputItem | null> {
    if (files.length === 0) return null;

    const mergedDoc = await PDFDocument.create();
    let totalPages = 0;

    for (const file of files) {
        const bytes = await file.arrayBuffer();
        const donorDoc = await PDFDocument.load(bytes);
        const indices = donorDoc.getPageIndices();
        const copiedPages = await mergedDoc.copyPages(donorDoc, indices);

        for (const page of copiedPages) {
            mergedDoc.addPage(page);
        }
        totalPages += copiedPages.length;
    }

    const savedBytes = await mergedDoc.save();
    const blob = bytesToPdfBlob(savedBytes);
    const cleanOutName = outputName.trim().toLowerCase().endsWith(".pdf")
        ? outputName.trim()
        : `${sanitizePdfBaseName(outputName || "merged")}.pdf`;

    return {
        id: `merged-${Date.now()}`,
        fileName: cleanOutName,
        pageCount: totalPages,
        blob,
        sizeBytes: blob.size,
    };
}
