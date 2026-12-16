"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppProviders";
import {
    cutPdfPages,
    formatPagesToRanges,
    getPdfPageCount,
    mergePdfFiles,
    parsePageSelection,
    renderPdfPageThumbnails,
    splitPdfByBreakPoints,
    splitPdfIntoPages,
    type PdfMode,
    type PdfOutputItem,
    type PdfPageThumbnail,
} from "./engine";

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function triggerBlobDownload(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PdfToolsWorkspace() {
    const { t } = useApp();
    const w = t.pdfWorkspace as Record<string, string>;

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const renderRunIdRef = useRef(0);

    const [mode, setMode] = useState<PdfMode>("cut");
    const [isDragging, setIsDragging] = useState(false);

    const [singleFile, setSingleFile] = useState<File | null>(null);
    const [singlePageCount, setSinglePageCount] = useState<number>(0);
    const [thumbnails, setThumbnails] = useState<PdfPageThumbnail[]>([]);
    const [isRenderingThumbs, setIsRenderingThumbs] = useState(false);

    // Thứ tự hiển thị / xuất hiện tại của các trang (mỗi phần tử là pageIndex 0-based gốc)
    const [pageOrder, setPageOrder] = useState<number[]>([]);

    // Trang được chọn (0-based gốc) cho chế độ Cắt / Tách
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [rangeInput, setRangeInput] = useState("1");

    // Điểm ngắt sau vị trí hiển thị idx (0-based trên pageOrder) cho chế độ Tách
    const [breakAfterPositions, setBreakAfterPositions] = useState<number[]>([]);
    const [splitStrategy, setSplitStrategy] = useState<"breaks" | "range">("breaks");

    // Modal xem phóng to trang (lưu vị trí hiện tại trong pageOrder)
    const [zoomPosition, setZoomPosition] = useState<number | null>(null);
    // Tỷ lệ phóng to trong modal: 1 = vừa khung cao, 1.5 = phóng 150%, 2 = phóng 200%
    const [zoomScale, setZoomScale] = useState<number>(1);

    // Danh sách file cho chế độ Gộp
    interface MergeFileEntry {
        file: File;
        pageCount: number;
    }
    const [mergeItems, setMergeItems] = useState<MergeFileEntry[]>([]);
    const [mergedFileName, setMergedFileName] = useState("merged.pdf");

    // Kết quả xuất
    const [results, setResults] = useState<PdfOutputItem[]>([]);
    const [selectedResultId, setSelectedResultId] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const [isProcessing, setIsProcessing] = useState(false);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const activeResult = results.find((r) => r.id === selectedResultId) ?? results[0] ?? null;

    useEffect(() => {
        if (!activeResult) {
            setPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(activeResult.blob);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [activeResult]);

    const openZoomAt = (posIdx: number) => {
        setZoomScale(1);
        setZoomPosition(posIdx);
    };

    const stepZoomPosition = (delta: -1 | 1) => {
        setZoomScale(1);
        setZoomPosition((prev) => {
            if (prev === null || pageOrder.length === 0) return null;
            return (prev + delta + pageOrder.length) % pageOrder.length;
        });
    };

    // Phím mũi tên / Esc khi đang mở modal phóng to trang
    useEffect(() => {
        if (zoomPosition === null || pageOrder.length === 0) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setZoomPosition(null);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                stepZoomPosition(-1);
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                stepZoomPosition(1);
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    });

    const handleModeChange = (nextMode: PdfMode) => {
        setMode(nextMode);
        setResults([]);
        setSelectedResultId(null);
        setZoomPosition(null);
        setStatusMessage(null);
        setErrorMessage(null);
    };

    const loadSinglePdf = async (file: File) => {
        const runId = ++renderRunIdRef.current;
        setErrorMessage(null);
        setStatusMessage(null);
        setResults([]);
        setSelectedResultId(null);
        setThumbnails([]);
        setBreakAfterPositions([]);
        setZoomPosition(null);

        try {
            const count = await getPdfPageCount(file);
            if (runId !== renderRunIdRef.current) return;

            const defaultOrder = Array.from({ length: count }, (_, i) => i);
            const initialSelected = count > 1 ? [0, 1] : [0];

            setSingleFile(file);
            setSinglePageCount(count);
            setPageOrder(defaultOrder);
            setSelectedPages(initialSelected);
            setRangeInput(formatPagesToRanges(initialSelected));

            setIsRenderingThumbs(true);
            await renderPdfPageThumbnails(file, (partial, done) => {
                if (runId !== renderRunIdRef.current) return;
                setThumbnails(partial);
                if (done) {
                    setIsRenderingThumbs(false);
                }
            });
        } catch {
            if (runId !== renderRunIdRef.current) return;
            setSingleFile(null);
            setSinglePageCount(0);
            setPageOrder([]);
            setThumbnails([]);
            setIsRenderingThumbs(false);
            setErrorMessage(w.invalidPdfError);
        }
    };

    const appendMergePdfs = async (files: File[]) => {
        const pdfOnly = files.filter(
            (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
        );
        if (pdfOnly.length === 0) {
            setErrorMessage(w.invalidPdfError);
            return;
        }
        setErrorMessage(null);
        setStatusMessage(null);
        setResults([]);
        setSelectedResultId(null);

        const entries: MergeFileEntry[] = [];
        for (const file of pdfOnly) {
            try {
                const pageCount = await getPdfPageCount(file);
                entries.push({ file, pageCount });
            } catch {
                setErrorMessage(w.invalidPdfError);
                return;
            }
        }
        setMergeItems((prev) => [...prev, ...entries]);
    };

    const handleFilesSelected = async (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) return;
        const arr = Array.from(fileList);

        if (mode === "merge") {
            await appendMergePdfs(arr);
        } else {
            await loadSinglePdf(arr[0]);
        }
    };

    const togglePageSelection = (pageIndex: number) => {
        setSelectedPages((prev) => {
            const exists = prev.includes(pageIndex);
            const next = exists
                ? prev.filter((i) => i !== pageIndex)
                : [...prev, pageIndex].sort((a, b) => a - b);
            setRangeInput(formatPagesToRanges(next));
            return next;
        });
    };

    const handleRangeInputChange = (val: string) => {
        setRangeInput(val);
        if (singlePageCount > 0) {
            const parsed = parsePageSelection(val, singlePageCount).sort((a, b) => a - b);
            setSelectedPages(parsed);
        }
    };

    const handleSelectAllPages = () => {
        const all = Array.from({ length: singlePageCount }, (_, i) => i);
        setSelectedPages(all);
        setRangeInput(formatPagesToRanges(all));
    };

    const handleClearSelectedPages = () => {
        setSelectedPages([]);
        setRangeInput("");
    };

    const movePageInOrder = (posIndex: number, delta: -1 | 1) => {
        const targetPos = posIndex + delta;
        if (targetPos < 0 || targetPos >= pageOrder.length) return;

        setPageOrder((prev) => {
            const next = [...prev];
            const [item] = next.splice(posIndex, 1);
            next.splice(targetPos, 0, item);
            return next;
        });
        setBreakAfterPositions([]);
    };

    const handleResetPageOrder = () => {
        setPageOrder(Array.from({ length: singlePageCount }, (_, i) => i));
        setBreakAfterPositions([]);
    };

    const toggleBreakAfterPosition = (posIndex: number) => {
        if (posIndex < 0 || posIndex >= pageOrder.length - 1) return;
        setBreakAfterPositions((prev) =>
            prev.includes(posIndex)
                ? prev.filter((i) => i !== posIndex)
                : [...prev, posIndex].sort((a, b) => a - b)
        );
    };

    const handleSplitAllBreaks = () => {
        if (pageOrder.length <= 1) return;
        setBreakAfterPositions(Array.from({ length: pageOrder.length - 1 }, (_, i) => i));
    };

    const handleClearBreaks = () => {
        setBreakAfterPositions([]);
    };

    const moveMergeItem = (index: number, delta: -1 | 1) => {
        const targetIndex = index + delta;
        if (targetIndex < 0 || targetIndex >= mergeItems.length) return;

        setMergeItems((prev) => {
            const next = [...prev];
            const [item] = next.splice(index, 1);
            next.splice(targetIndex, 0, item);
            return next;
        });
    };

    const removeMergeItem = (index: number) => {
        setMergeItems((prev) => prev.filter((_, i) => i !== index));
    };

    const handleClear = () => {
        renderRunIdRef.current += 1;
        setSingleFile(null);
        setSinglePageCount(0);
        setPageOrder([]);
        setThumbnails([]);
        setIsRenderingThumbs(false);
        setSelectedPages([]);
        setBreakAfterPositions([]);
        setZoomPosition(null);
        setMergeItems([]);
        setResults([]);
        setSelectedResultId(null);
        setStatusMessage(null);
        setErrorMessage(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleRun = async () => {
        setErrorMessage(null);
        setStatusMessage(null);
        setIsProcessing(true);

        try {
            if (mode === "cut") {
                if (!singleFile) return;
                const indices =
                    selectedPages.length > 0
                        ? selectedPages
                        : parsePageSelection(rangeInput, singlePageCount);

                if (indices.length === 0) {
                    setErrorMessage(w.emptyRangeError);
                    return;
                }
                const out = await cutPdfPages(singleFile, indices, pageOrder);
                if (!out) {
                    setErrorMessage(w.emptyRangeError);
                    return;
                }
                setResults([out]);
                setSelectedResultId(out.id);
                setStatusMessage(w.cutDoneNotice.replace("{count}", String(out.pageCount)));
            } else if (mode === "split") {
                if (!singleFile) return;

                if (breakAfterPositions.length > 0) {
                    const orderedOriginalIndices = breakAfterPositions.map((pos) => pageOrder[pos]);
                    const items = await splitPdfByBreakPoints(singleFile, orderedOriginalIndices);
                    setResults(items);
                    setSelectedResultId(items[0]?.id ?? null);
                    setStatusMessage(w.splitDoneNotice.replace("{count}", String(items.length)));
                } else {
                    const parsed = rangeInput.trim()
                        ? parsePageSelection(rangeInput, singlePageCount)
                        : undefined;
                    const items = await splitPdfIntoPages(singleFile, parsed, pageOrder);
                    if (items.length === 0) {
                        setErrorMessage(w.emptyRangeError);
                        return;
                    }
                    setResults(items);
                    setSelectedResultId(items[0].id);
                    setStatusMessage(w.splitDoneNotice.replace("{count}", String(items.length)));
                }
            } else {
                if (mergeItems.length < 2) {
                    setErrorMessage(w.needTwoMergeError);
                    return;
                }
                const out = await mergePdfFiles(
                    mergeItems.map((m) => m.file),
                    mergedFileName
                );
                if (!out) return;
                setResults([out]);
                setSelectedResultId(out.id);
                setStatusMessage(w.mergeDoneNotice.replace("{count}", String(mergeItems.length)));
            }
        } catch {
            setErrorMessage(w.processError);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDownloadAll = () => {
        results.forEach((item, idx) => {
            setTimeout(() => {
                triggerBlobDownload(item.blob, item.fileName);
            }, idx * 120);
        });
        setStatusMessage(w.downloadedBatchNotice.replace("{count}", String(results.length)));
    };

    const canSubmit =
        !isProcessing &&
        (mode === "merge" ? mergeItems.length >= 2 : Boolean(singleFile && singlePageCount > 0));

    const thumbMap = new Map(thumbnails.map((th) => [th.pageIndex, th]));
    const orderedThumbs = pageOrder
        .map((origIdx) => thumbMap.get(origIdx))
        .filter((item): item is PdfPageThumbnail => Boolean(item));

    const hasCustomOrder = pageOrder.some((origIdx, pos) => origIdx !== pos);
    const zoomedThumb =
        zoomPosition !== null && pageOrder[zoomPosition] !== undefined
            ? thumbMap.get(pageOrder[zoomPosition]) ?? null
            : null;
    const isZoomedChecked = zoomedThumb ? selectedPages.includes(zoomedThumb.pageIndex) : false;

    return (
        <div className="rp-main">
            <div className="rp-eyebrow">{w.eyebrow}</div>
            <h1 className="rp-display">{w.title}</h1>
            <p className="rp-lead">{w.lead}</p>

            <div className="rp-grid">
                <div className="rp-card">
                    <div className="rp-stack">
                        <div>
                            <label className="rp-label">{w.modeLabel}</label>
                            <div className="rp-seg" role="tablist">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={mode === "cut"}
                                    onClick={() => handleModeChange("cut")}
                                    className={`rp-seg-btn ${mode === "cut" ? "is-active" : ""}`}
                                >
                                    {w.modeCut}
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={mode === "split"}
                                    onClick={() => handleModeChange("split")}
                                    className={`rp-seg-btn ${mode === "split" ? "is-active" : ""}`}
                                >
                                    {w.modeSplit}
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={mode === "merge"}
                                    onClick={() => handleModeChange("merge")}
                                    className={`rp-seg-btn ${mode === "merge" ? "is-active" : ""}`}
                                >
                                    {w.modeMerge}
                                </button>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <label className="rp-label !mb-0">{w.inputLabel}</label>
                                {(singleFile || mergeItems.length > 0) && (
                                    <button
                                        type="button"
                                        onClick={handleClear}
                                        style={{ color: "var(--color-pewter)" }}
                                        className="text-xs font-medium underline cursor-pointer whitespace-nowrap"
                                    >
                                        {w.clearBtn}
                                    </button>
                                )}
                            </div>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="application/pdf,.pdf"
                                multiple={mode === "merge"}
                                onChange={(e) => handleFilesSelected(e.target.files)}
                                className="hidden"
                            />

                            <div
                                role="button"
                                tabIndex={0}
                                onClick={() => fileInputRef.current?.click()}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        fileInputRef.current?.click();
                                    }
                                }}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    setIsDragging(false);
                                    handleFilesSelected(e.dataTransfer.files);
                                }}
                                className={`rp-dropzone ${isDragging ? "is-dragging" : ""}`}
                            >
                                {mode !== "merge" && singleFile ? (
                                    <>
                                        <div className="rp-dropzone-name">{singleFile.name}</div>
                                        <div className="rp-dropzone-hint">
                                            {w.pageCountMeta
                                                .replace("{pages}", String(singlePageCount))
                                                .replace("{size}", formatFileSize(singleFile.size))}
                                        </div>
                                    </>
                                ) : mode === "merge" && mergeItems.length > 0 ? (
                                    <>
                                        <div className="rp-dropzone-name">
                                            {w.mergeSelectedCount.replace("{count}", String(mergeItems.length))}
                                        </div>
                                        <div className="rp-dropzone-hint">{w.addMorePdfHint}</div>
                                    </>
                                ) : (
                                    <>
                                        <div className="rp-dropzone-name">
                                            {mode === "merge" ? w.dropMultiPrompt : w.dropSinglePrompt}
                                        </div>
                                        <div className="rp-dropzone-hint">{w.dropHint}</div>
                                    </>
                                )}
                            </div>
                        </div>

                        {mode === "cut" && (
                            <div>
                                <label htmlFor="pdf-range-input" className="rp-label">
                                    {w.cutRangeLabel}
                                    {singlePageCount > 0 ? ` (1–${singlePageCount})` : ""}
                                </label>

                                {singlePageCount > 0 && (
                                    <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                        <button
                                            type="button"
                                            onClick={handleSelectAllPages}
                                            className="rp-chip !py-1.5 !px-3 !text-xs"
                                        >
                                            {w.selectAllBtn ?? "Chọn tất cả"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleClearSelectedPages}
                                            className="rp-chip !py-1.5 !px-3 !text-xs"
                                        >
                                            {w.deselectAllBtn ?? "Bỏ chọn"}
                                        </button>
                                    </div>
                                )}

                                <input
                                    id="pdf-range-input"
                                    type="text"
                                    value={rangeInput}
                                    onChange={(e) => handleRangeInputChange(e.target.value)}
                                    placeholder={w.rangePlaceholder}
                                    className="rp-input min-w-0 max-w-full"
                                />
                                <p className="rp-dropzone-hint !text-left mt-1.5 break-words">
                                    {w.cutRangeHint}
                                </p>
                            </div>
                        )}

                        {mode === "split" && (
                            <div>
                                <label htmlFor="pdf-split-input" className="rp-label">
                                    {w.splitRangeLabel}
                                    {singlePageCount > 0 ? ` (1–${singlePageCount})` : ""}
                                </label>

                                {singlePageCount > 1 && (
                                    <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                        <button
                                            type="button"
                                            onClick={handleSplitAllBreaks}
                                            className="rp-chip !py-1.5 !px-3 !text-xs"
                                        >
                                            {w.splitEveryPageBtn ?? "Ngắt mọi trang"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleClearBreaks}
                                            className="rp-chip !py-1.5 !px-3 !text-xs"
                                        >
                                            {w.clearBreaksBtn ?? "Xóa điểm cắt"}
                                        </button>
                                    </div>
                                )}

                                <input
                                    id="pdf-split-input"
                                    type="text"
                                    value={rangeInput}
                                    onChange={(e) => handleRangeInputChange(e.target.value)}
                                    placeholder={w.splitPlaceholder}
                                    className="rp-input min-w-0 max-w-full"
                                />
                                <p className="rp-dropzone-hint !text-left mt-1.5 break-words">
                                    {breakAfterPositions.length > 0
                                        ? (w.activeBreaksHint ?? "Đang tách theo {count} điểm cắt đã chọn giữa các trang.").replace(
                                            "{count}",
                                            String(breakAfterPositions.length)
                                        )
                                        : w.splitRangeHint}
                                </p>
                            </div>
                        )}

                        {mode === "merge" && (
                            <div className="rp-stack !gap-3">
                                {mergeItems.length > 0 && (
                                    <div>
                                        <label className="rp-label">
                                            {w.mergeOrderLabel.replace("{count}", String(mergeItems.length))}
                                        </label>
                                        <div className="flex flex-col gap-2">
                                            {mergeItems.map((entry, idx) => (
                                                <div
                                                    key={`${entry.file.name}-${idx}`}
                                                    style={{
                                                        backgroundColor: "var(--color-warm-canvas)",
                                                        borderColor: "var(--color-sand)",
                                                    }}
                                                    className="flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 text-xs"
                                                >
                                                    <span className="truncate font-medium">
                                                        {idx + 1}. {entry.file.name} · {entry.pageCount}{" "}
                                                        {w.pagesUnit ?? "trang"}
                                                    </span>
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        <button
                                                            type="button"
                                                            disabled={idx === 0}
                                                            onClick={() => moveMergeItem(idx, -1)}
                                                            className="rp-chip !py-1 !px-2 disabled:opacity-35"
                                                            aria-label="Move up"
                                                        >
                                                            ↑
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={idx === mergeItems.length - 1}
                                                            onClick={() => moveMergeItem(idx, 1)}
                                                            className="rp-chip !py-1 !px-2 disabled:opacity-35"
                                                            aria-label="Move down"
                                                        >
                                                            ↓
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeMergeItem(idx)}
                                                            className="rp-chip !py-1 !px-2"
                                                            aria-label="Remove"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label htmlFor="pdf-merge-name" className="rp-label">
                                        {w.mergeOutputNameLabel}
                                    </label>
                                    <input
                                        id="pdf-merge-name"
                                        type="text"
                                        value={mergedFileName}
                                        onChange={(e) => setMergedFileName(e.target.value)}
                                        placeholder="merged.pdf"
                                        className="rp-input"
                                    />
                                </div>
                            </div>
                        )}

                        {errorMessage && (
                            <p
                                style={{ color: "var(--color-burnt-rust)" }}
                                className="text-xs font-medium"
                            >
                                {errorMessage}
                            </p>
                        )}

                        <button
                            type="button"
                            disabled={!canSubmit}
                            onClick={handleRun}
                            className="rp-btn-primary w-full"
                        >
                            {isProcessing
                                ? w.processingBtn
                                : mode === "cut"
                                    ? w.runCutBtn
                                    : mode === "split"
                                        ? w.runSplitBtn
                                        : w.runMergeBtn}
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-4 min-w-0">
                    <aside
                        className="rp-note-card !mt-0 !p-5"
                        aria-label={w.noteAriaLabel}
                    >
                        <h2 className="rp-note-title !mb-2">{w.noteTitle}</h2>
                        <ul className="rp-note-list !gap-1.5 !text-xs">
                            <li>
                                <strong>{w.note1Lead}</strong> {w.note1Body}
                            </li>
                            <li>
                                <strong>{w.note2Lead}</strong> {w.note2Body}
                            </li>
                            <li>
                                <strong>{w.note3Lead}</strong> {w.note3Body}
                            </li>
                        </ul>
                    </aside>

                    <div className="rp-card-coral">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                                {w.resultTitle}
                            </span>
                            {results.length > 0 && (
                                <span className="text-xs font-medium opacity-80">
                                    {w.resultCount.replace("{count}", String(results.length))}
                                </span>
                            )}
                        </div>

                        {results.length > 1 && (
                            <div className="mt-3 flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                                {results.map((item) => {
                                    const isSel = activeResult?.id === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setSelectedResultId(item.id)}
                                            className={`rp-chip !py-1 !px-2.5 !text-xs ${isSel ? "is-active" : ""}`}
                                        >
                                            {item.fileName}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        <div className="rp-preview-frame !h-60">
                            {previewUrl && activeResult ? (
                                <iframe
                                    src={previewUrl}
                                    title={activeResult.fileName}
                                    className="w-full h-full rounded-2xl border-0 bg-white"
                                />
                            ) : (
                                <span className="text-xs text-center opacity-70 px-4">
                                    {w.emptyResult}
                                </span>
                            )}
                        </div>

                        {activeResult && (
                            <div className="text-xs font-medium mb-3 opacity-85">
                                {activeResult.fileName} · {formatFileSize(activeResult.sizeBytes)}
                            </div>
                        )}

                        <div className="rp-btn-row">
                            <button
                                type="button"
                                disabled={!activeResult}
                                onClick={() =>
                                    activeResult && triggerBlobDownload(activeResult.blob, activeResult.fileName)
                                }
                                className="rp-btn-primary"
                            >
                                {w.downloadCurrent}
                            </button>

                            <button
                                type="button"
                                disabled={results.length === 0}
                                onClick={handleDownloadAll}
                                className="rp-btn-outline"
                            >
                                {w.downloadAll.replace("{count}", String(results.length))}
                            </button>
                        </div>

                        {statusMessage && (
                            <p className="mt-3 text-xs font-semibold text-center">{statusMessage}</p>
                        )}
                    </div>
                </div>
            </div>

            {mode !== "merge" && singleFile && (
                <section
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                    }}
                    className="mt-6 rounded-3xl border p-4 sm:p-5 overflow-x-clip max-w-full"
                >
                    <div className="space-y-1.5 mb-4">
                        <h2 className="text-sm font-semibold">
                            {w.pagesGridTitle ?? "Lưới trang PDF"}{" "}
                            <span style={{ color: "var(--color-warm-gray)" }} className="font-normal">
                                ({orderedThumbs.length}/{singlePageCount} {w.pagesUnit ?? "trang"})
                            </span>
                        </h2>
                        <p style={{ color: "var(--color-pewter)" }} className="text-xs">
                            {mode === "split"
                                ? (w.splitGridHint ??
                                    "Bấm nút ✂ ở khe giữa 2 trang để bật/tắt điểm cắt tách đoạn.")
                                : (w.cutGridHint ??
                                    "Bấm vào từng trang để chọn hoặc bỏ chọn trang giữ lại.")}
                        </p>
                        <p style={{ color: "var(--color-pewter)" }} className="text-xs">
                            {w.zoomAndReorderHint ??
                                "Bấm 🔍 để xem lớn và lướt qua lại giữa các trang; bấm ← / → trên từng trang để đảo vị trí."}
                        </p>

                        {hasCustomOrder && (
                            <div className="pt-1">
                                <button
                                    type="button"
                                    onClick={handleResetPageOrder}
                                    className="rp-chip !py-1 !px-2.5 !text-xs"
                                >
                                    {w.resetOrderBtn ?? "Khôi phục thứ tự gốc"}
                                </button>
                            </div>
                        )}

                        {isRenderingThumbs && (
                            <p style={{ color: "var(--color-warm-gray)" }} className="text-xs">
                                {w.renderingThumbs ?? "Đang tạo ảnh xem trước trang..."}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-5 items-center">
                        {orderedThumbs.map((thumb, posIdx) => {
                            const isChecked = selectedPages.includes(thumb.pageIndex);
                            const hasBreakAfter = breakAfterPositions.includes(posIdx);
                            const showBreakHandle =
                                mode === "split" && posIdx < orderedThumbs.length - 1;

                            return (
                                <div key={thumb.pageIndex} className="relative flex items-center">
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => togglePageSelection(thumb.pageIndex)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                togglePageSelection(thumb.pageIndex);
                                            }
                                        }}
                                        style={{
                                            backgroundColor: isChecked
                                                ? "var(--color-coral-start)"
                                                : "var(--color-warm-canvas)",
                                            borderColor: isChecked
                                                ? "var(--color-ember-orange)"
                                                : "var(--color-sand)",
                                        }}
                                        className="w-full rounded-2xl border p-2.5 transition cursor-pointer select-none"
                                    >
                                        <div className="flex items-center justify-between gap-1 mb-2">
                                            <span
                                                style={{ color: "var(--color-warm-gray)" }}
                                                className="text-[11px] font-semibold"
                                            >
                                                #{thumb.pageNumber}
                                            </span>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openZoomAt(posIdx);
                                                    }}
                                                    title={w.zoomPageBtn ?? "Phóng to xem trang"}
                                                    style={{
                                                        backgroundColor: "var(--color-pure-white)",
                                                        borderColor: "var(--color-sand)",
                                                        color: "var(--color-charcoal)",
                                                    }}
                                                    className="flex h-5 w-5 items-center justify-center rounded-md border text-[10px] cursor-pointer"
                                                >
                                                    🔍
                                                </button>
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={() => { }}
                                                    aria-label={`Page ${thumb.pageNumber}`}
                                                    className="h-3.5 w-3.5 accent-[#ff764c] pointer-events-none"
                                                />
                                            </div>
                                        </div>

                                        <div
                                            style={{ borderColor: "var(--color-sand)" }}
                                            className="aspect-[3/4] w-full overflow-hidden rounded-xl border bg-white flex items-center justify-center"
                                        >
                                            <img
                                                src={thumb.dataUrl}
                                                alt={`Page ${thumb.pageNumber}`}
                                                className="h-full w-full object-contain"
                                                loading="lazy"
                                            />
                                        </div>

                                        <div className="mt-2 flex items-center justify-between gap-1">
                                            <button
                                                type="button"
                                                disabled={posIdx === 0}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    movePageInOrder(posIdx, -1);
                                                }}
                                                title={w.moveLeftTitle ?? "Đưa lên trước"}
                                                style={{
                                                    backgroundColor: "var(--color-pure-white)",
                                                    borderColor: "var(--color-sand)",
                                                    color: "var(--color-charcoal)",
                                                }}
                                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-[11px] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                            >
                                                ←
                                            </button>

                                            <span
                                                style={{ color: "var(--color-pewter)" }}
                                                className="truncate text-[11px] text-center flex-1"
                                            >
                                                TT {posIdx + 1}/{orderedThumbs.length}
                                            </span>

                                            <button
                                                type="button"
                                                disabled={posIdx === orderedThumbs.length - 1}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    movePageInOrder(posIdx, 1);
                                                }}
                                                title={w.moveRightTitle ?? "Đưa xuống sau"}
                                                style={{
                                                    backgroundColor: "var(--color-pure-white)",
                                                    borderColor: "var(--color-sand)",
                                                    color: "var(--color-charcoal)",
                                                }}
                                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-[11px] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                            >
                                                →
                                            </button>
                                        </div>
                                    </div>

                                    {showBreakHandle && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleBreakAfterPosition(posIdx);
                                            }}
                                            title={
                                                hasBreakAfter
                                                    ? (w.removeBreakTitle ?? "Bỏ điểm cắt sau trang này")
                                                    : (w.addBreakTitle ?? "Cắt tách sau trang này")
                                            }
                                            style={{
                                                backgroundColor: hasBreakAfter
                                                    ? "var(--color-ember-orange)"
                                                    : "var(--color-pure-white)",
                                                borderColor: hasBreakAfter
                                                    ? "var(--color-ember-orange)"
                                                    : "var(--color-sand)",
                                                color: hasBreakAfter
                                                    ? "#ffffff"
                                                    : "var(--color-pewter)",
                                            }}
                                            className="z-10 -mr-5 ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs shadow-sm transition cursor-pointer"
                                        >
                                            ✂
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {zoomPosition !== null && zoomedThumb && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setZoomPosition(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            backgroundColor: "var(--color-pure-white)",
                            borderColor: "var(--color-sand)",
                        }}
                        className="w-full max-w-5xl max-h-[95vh] rounded-3xl border p-4 sm:p-5 shadow-xl flex flex-col gap-3"
                    >
                        <div
                            style={{ borderColor: "var(--color-sand)" }}
                            className="flex items-center justify-between gap-3 pb-2.5 border-b"
                        >
                            <div className="text-sm font-semibold">
                                {w.pageLabelPrefix ?? "Trang"} #{zoomedThumb.pageNumber}{" "}
                                <span style={{ color: "var(--color-warm-gray)" }} className="font-normal text-xs">
                                    · TT {zoomPosition + 1}/{pageOrder.length}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setZoomPosition(null)}
                                className="rp-chip !py-1.5 !px-3.5 !text-xs"
                            >
                                {w.closeModalBtn ?? "Đóng"}
                            </button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span style={{ color: "var(--color-pewter)" }} className="text-xs font-medium">
                                Mức xem: {Math.round(zoomScale * 100)}%
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {[
                                    { label: "Vừa khung", scale: 1 },
                                    { label: "150%", scale: 1.5 },
                                    { label: "200%", scale: 2 },
                                ].map((preset) => (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => setZoomScale(preset.scale)}
                                        className={`rp-chip !py-1 !px-2.5 !text-xs ${zoomScale === preset.scale ? "is-active" : ""}`}
                                    >
                                        {preset.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div
                            style={{ borderColor: "var(--color-sand)" }}
                            className="h-[64vh] w-full overflow-auto rounded-2xl border bg-white p-2 flex items-center justify-center"
                        >
                            <img
                                src={zoomedThumb.dataUrl}
                                alt={`Page ${zoomedThumb.pageNumber}`}
                                style={
                                    zoomScale === 1
                                        ? { height: "100%", width: "auto", maxWidth: "100%" }
                                        : { height: `${Math.round(zoomScale * 62)}vh`, width: "auto", maxWidth: "none" }
                                }
                                className="object-contain select-none transition-[height] duration-150"
                            />
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                            <button
                                type="button"
                                onClick={() => stepZoomPosition(-1)}
                                className="rp-chip !py-2 !px-4 !text-xs"
                            >
                                ← {w.prevPageBtn ?? "Trang trước"}
                            </button>

                            <span style={{ color: "var(--color-pewter)" }} className="text-xs">
                                {w.modalShortcutHint ?? "Phím ← / → để chuyển trang · Esc để đóng"}
                            </span>

                            <button
                                type="button"
                                onClick={() => stepZoomPosition(1)}
                                className="rp-chip !py-2 !px-4 !text-xs"
                            >
                                {w.nextPageBtn ?? "Trang sau"} →
                            </button>
                        </div>

                        <div className="pt-1">
                            <button
                                type="button"
                                onClick={() => togglePageSelection(zoomedThumb.pageIndex)}
                                className={`rp-btn-primary w-full sm:w-auto !py-2.5 !px-5 !text-xs ${isZoomedChecked ? "" : "!opacity-85"}`}
                            >
                                {isZoomedChecked
                                    ? (w.uncheckInModalBtn ?? "✓ Đã chọn — Bỏ chọn trang này")
                                    : (w.checkInModalBtn ?? "+ Chọn trang này")}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}