import { PDFDocument } from "pdf-lib";

export type PdfMode = "cut" | "split" | "merge";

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

/**
 * Render thumbnail từng trang PDF trên client bằng pdfjs-dist.
 * Render theo từng batch nhỏ để UI mượt trên file nhiều trang.
 */
export async function renderPdfPageThumbnails(
    file: File,
    onProgress?: (thumbnails: PdfPageThumbnail[], isDone: boolean) => void,
    maxThumbWidth = 800,
    batchSize = 6
): Promise<PdfPageThumbnail[]> {
    const pdfjs = await import("pdfjs-dist");

    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
            "pdfjs-dist/build/pdf.worker.min.mjs",
            import.meta.url
        ).toString();
    }

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdfDoc = await loadingTask.promise;
    const totalPages = pdfDoc.numPages;
    const thumbs: PdfPageThumbnail[] = [];

    for (let start = 1; start <= totalPages; start += batchSize) {
        const end = Math.min(totalPages, start + batchSize - 1);

        for (let pageNum = start; pageNum <= end; pageNum++) {
            const page = await pdfDoc.getPage(pageNum);
            const baseViewport = page.getViewport({ scale: 1 });
            const scale = Math.min(1.5, Math.max(0.25, maxThumbWidth / baseViewport.width));
            const viewport = page.getViewport({ scale });

            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(viewport.width));
            canvas.height = Math.max(1, Math.round(viewport.height));

            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                await page.render({ canvasContext: ctx, viewport, canvas }).promise;
            }

            thumbs.push({
                pageIndex: pageNum - 1,
                pageNumber: pageNum,
                dataUrl: canvas.toDataURL("image/jpeg", 0.82),
                width: canvas.width,
                height: canvas.height,
            });

            page.cleanup();
        }

        if (onProgress) {
            onProgress([...thumbs], end === totalPages);
        }
    }

    await loadingTask.destroy();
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

/**
 * CẮT PDF: Trích các trang được chọn thành 1 file PDF mới.
 */
export async function cutPdfPages(
    file: File,
    pageIndices0Based: number[],
    orderedPageIndices0Based?: number[]
): Promise<PdfOutputItem | null> {
    if (pageIndices0Based.length === 0) return null;

    const selectedSet = new Set(pageIndices0Based);
    const orderedIndices =
        orderedPageIndices0Based && orderedPageIndices0Based.length > 0
            ? orderedPageIndices0Based.filter((idx) => selectedSet.has(idx))
            : pageIndices0Based;

    if (orderedIndices.length === 0) return null;

    const srcBytes = await file.arrayBuffer();
    const srcDoc = await PDFDocument.load(srcBytes);
    const outDoc = await PDFDocument.create();

    const copiedPages = await outDoc.copyPages(srcDoc, orderedIndices);
    for (const page of copiedPages) {
        outDoc.addPage(page);
    }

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
    orderedPageIndices0Based?: number[]
): Promise<PdfOutputItem[]> {
    const srcBytes = await file.arrayBuffer();
    const srcDoc = await PDFDocument.load(srcBytes);
    const total = srcDoc.getPageCount();

    const baseOrder =
        orderedPageIndices0Based && orderedPageIndices0Based.length === total
            ? orderedPageIndices0Based
            : Array.from({ length: total }, (_, i) => i);

    let indices: number[];
    if (targetIndices0Based && targetIndices0Based.length > 0) {
        const targetSet = new Set(targetIndices0Based);
        indices = baseOrder.filter((idx) => targetSet.has(idx));
    } else {
        indices = baseOrder;
    }

    const padWidth = String(total).length;
    const base = sanitizePdfBaseName(file.name);
    const items: PdfOutputItem[] = [];

    for (let outPos = 0; outPos < indices.length; outPos++) {
        const idx = indices[outPos];
        const singleDoc = await PDFDocument.create();
        const [copied] = await singleDoc.copyPages(srcDoc, [idx]);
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
 * breakAfterIndices chứa index trang (0-based) mà ngay SAU trang đó có điểm cắt.
 * Ví dụ breakAfterIndices = [1] với file 4 trang -> đoạn 1: [0, 1] (trang 1-2), đoạn 2: [2, 3] (trang 3-4).
 */
export async function splitPdfByBreakPoints(
    file: File,
    breakAfterIndices0Based: number[]
): Promise<PdfOutputItem[]> {
    const srcBytes = await file.arrayBuffer();
    const srcDoc = await PDFDocument.load(srcBytes);
    const total = srcDoc.getPageCount();
    if (total === 0) return [];

    const breakSet = new Set(
        breakAfterIndices0Based.filter((i) => i >= 0 && i < total - 1)
    );

    const chunks: number[][] = [];
    let currentChunk: number[] = [];

    for (let i = 0; i < total; i++) {
        currentChunk.push(i);
        if (breakSet.has(i) || i === total - 1) {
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
        for (const p of copiedPages) {
            partDoc.addPage(p);
        }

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