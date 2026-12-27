import { describe, expect, it } from "vitest";
import { degrees, PDFDocument } from "pdf-lib";
import {
    cutPdfPages,
    formatPagesToRanges,
    getPdfPageCount,
    mergePdfFiles,
    parsePageSelection,
    sanitizePdfBaseName,
    splitPdfByBreakPoints,
    splitPdfIntoPages,
} from "../engine";

async function createTestPdf(
    widths: number[],
    name = "sample.pdf",
    rotations: Record<number, number> = {}
): Promise<File> {
    const doc = await PDFDocument.create();
    widths.forEach((width, idx) => {
        const page = doc.addPage([width, 500]);
        const rotation = rotations[idx];
        if (rotation) {
            page.setRotation(degrees(rotation));
        }
    });
    const bytes = await doc.save();
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return new File([copy], name, { type: "application/pdf" });
}

async function readPageWidths(blob: Blob): Promise<number[]> {
    const bytes = await blob.arrayBuffer();
    const doc = await PDFDocument.load(bytes);
    return doc.getPages().map((page) => Math.round(page.getWidth()));
}

async function readPageRotations(blob: Blob): Promise<number[]> {
    const bytes = await blob.arrayBuffer();
    const doc = await PDFDocument.load(bytes);
    return doc.getPages().map((page) => page.getRotation().angle);
}

describe("sanitizePdfBaseName", () => {
    it("strips extension and unsafe characters", () => {
        expect(sanitizePdfBaseName("Báo cáo 2026.pdf")).toBe("B-o-c-o-2026");
        expect(sanitizePdfBaseName("my_file-01.PDF")).toBe("my_file-01");
        expect(sanitizePdfBaseName("   .pdf")).toBe("document");
    });
});

describe("parsePageSelection", () => {
    it("parses single pages and ranges in input order without duplicates", () => {
        expect(parsePageSelection("1-3, 5, 7", 8)).toEqual([0, 1, 2, 4, 6]);
        expect(parsePageSelection("3-1, 2", 4)).toEqual([2, 1, 0]);
        expect(parsePageSelection("2, 2, 3, 2", 4)).toEqual([1, 2]);
    });

    it("ignores out-of-range, invalid tokens, and returns empty for non-positive totals", () => {
        expect(parsePageSelection("0, 1, 9, abc, 2-10, 3", 4)).toEqual([0, 2]);
        expect(parsePageSelection("1-3", 0)).toEqual([]);
        expect(parsePageSelection("", 5)).toEqual([]);
    });
});

describe("formatPagesToRanges", () => {
    it("compresses sorted indices into ranges", () => {
        expect(formatPagesToRanges([0, 1, 2, 4, 6, 7])).toBe("1-3, 5, 7-8");
        expect(formatPagesToRanges([3, 1, 0])).toBe("1-2, 4");
        expect(formatPagesToRanges([])).toBe("");
    });
});

describe("PDF operations", () => {
    it("counts pages", async () => {
        const file = await createTestPdf([100, 200, 300, 400]);
        expect(await getPdfPageCount(file)).toBe(4);
    });

    it("cuts selected pages following the custom order", async () => {
        const file = await createTestPdf([100, 200, 300, 400]);
        const out = await cutPdfPages(file, [0, 1, 2, 3], [2, 0, 3, 1]);
        expect(out).not.toBeNull();
        expect(out!.pageCount).toBe(4);
        expect(out!.fileName).toBe("sample-cut.pdf");
        expect(out!.blob.type).toBe("application/pdf");
        expect(await readPageWidths(out!.blob)).toEqual([300, 100, 400, 200]);
    });

    it("cuts only selected pages and omits pages missing from the order (deleted)", async () => {
        const file = await createTestPdf([100, 200, 300, 400]);
        const ordered = await cutPdfPages(file, [0, 2], [2, 0, 3, 1]);
        expect(ordered).not.toBeNull();
        expect(await readPageWidths(ordered!.blob)).toEqual([300, 100]);

        const deleted = await cutPdfPages(file, [1, 2], [0, 2]);
        expect(deleted).not.toBeNull();
        expect(await readPageWidths(deleted!.blob)).toEqual([300]);

        expect(await cutPdfPages(file, [], [0, 1])).toBeNull();
        expect(await cutPdfPages(file, [1], [0, 2])).toBeNull();
    });

    it("applies rotation edits relative to existing page rotation", async () => {
        const file = await createTestPdf([100, 200, 300], "sample.pdf", { 0: 90 });
        const out = await cutPdfPages(file, [0, 1, 2], [0, 1, 2], {
            0: 180,
            1: 270,
        });
        expect(out).not.toBeNull();
        expect(await readPageRotations(out!.blob)).toEqual([270, 270, 0]);

        const wrap = await cutPdfPages(file, [0], [0], { 0: 270 });
        expect(wrap).not.toBeNull();
        expect(await readPageRotations(wrap!.blob)).toEqual([0]);
    });

    it("splits every page with total-padded names and custom order", async () => {
        const file = await createTestPdf([100, 200, 300, 400]);
        const all = await splitPdfIntoPages(file);
        expect(all).toHaveLength(4);
        expect(all.map((item) => item.fileName)).toEqual([
            "sample-page-1.pdf",
            "sample-page-2.pdf",
            "sample-page-3.pdf",
            "sample-page-4.pdf",
        ]);

        const reordered = await splitPdfIntoPages(file, undefined, [3, 1], { 3: 90 });
        expect(reordered).toHaveLength(2);
        expect(await readPageWidths(reordered[0].blob)).toEqual([400]);
        expect(await readPageWidths(reordered[1].blob)).toEqual([200]);
        expect(await readPageRotations(reordered[0].blob)).toEqual([90]);

        const targetDeleted = await splitPdfIntoPages(file, [0], [1, 2, 3]);
        expect(targetDeleted).toEqual([]);

        const targetKept = await splitPdfIntoPages(file, [1, 3], [3, 2, 1, 0]);
        expect(await Promise.all(targetKept.map((item) => readPageWidths(item.blob)))).toEqual([
            [400],
            [200],
        ]);
    });

    it("splits by break points in original or custom order", async () => {
        const file = await createTestPdf([100, 200, 300, 400]);
        const parts = await splitPdfByBreakPoints(file, [1]);
        expect(parts).toHaveLength(2);
        expect(parts.map((item) => item.pageCount)).toEqual([2, 2]);
        expect(parts.map((item) => item.fileName)).toEqual([
            "sample-p1-2.pdf",
            "sample-p3-4.pdf",
        ]);
        expect(await readPageWidths(parts[0].blob)).toEqual([100, 200]);
        expect(await readPageWidths(parts[1].blob)).toEqual([300, 400]);

        const reordered = await splitPdfByBreakPoints(file, [2], [3, 2, 1, 0], { 3: 180 });
        expect(reordered).toHaveLength(2);
        expect(await readPageWidths(reordered[0].blob)).toEqual([400, 300]);
        expect(await readPageWidths(reordered[1].blob)).toEqual([200, 100]);
        expect(await readPageRotations(reordered[0].blob)).toEqual([180, 0]);
    });

    it("merges PDFs in the given order and normalizes output name", async () => {
        const first = await createTestPdf([100, 200], "first.pdf");
        const second = await createTestPdf([300], "second.pdf");

        const merged = await mergePdfFiles([second, first], "combined");
        expect(merged).not.toBeNull();
        expect(merged!.pageCount).toBe(3);
        expect(merged!.fileName).toBe("combined.pdf");
        expect(await readPageWidths(merged!.blob)).toEqual([300, 100, 200]);

        const explicitPdf = await mergePdfFiles([first], "out.PDF");
        expect(explicitPdf?.fileName).toBe("out.PDF");

        expect(await mergePdfFiles([])).toBeNull();
    });
});
