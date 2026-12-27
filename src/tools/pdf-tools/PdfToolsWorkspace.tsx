"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { Dropzone } from "@/components/ui/Dropzone";
import { FieldError } from "@/components/ui/FieldError";
import { downloadBlob } from "@/lib/download";
import { createZipBlob } from "@/lib/zip";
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
    type PdfPageRotationMap,
    type PdfPageThumbnail,
} from "./engine";
import { PdfMergeList, type MergeFileEntry } from "./PdfMergeList";
import { PdfPageGrid } from "./PdfPageGrid";
import { PdfResultPanel } from "./PdfResultPanel";
import { PdfZoomModal } from "./PdfZoomModal";

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PdfToolsWorkspace() {
    const { t } = useApp();
    const w = t.pdfWorkspace;

    const renderRunIdRef = useRef(0);

    const [mode, setMode] = useState<PdfMode>("cut");

    const [singleFile, setSingleFile] = useState<File | null>(null);
    const [singlePageCount, setSinglePageCount] = useState<number>(0);
    const [thumbnails, setThumbnails] = useState<PdfPageThumbnail[]>([]);
    const [isRenderingThumbs, setIsRenderingThumbs] = useState(false);

    const [pageOrder, setPageOrder] = useState<number[]>([]);
    const [pageRotations, setPageRotations] = useState<PdfPageRotationMap>({});
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [rangeInput, setRangeInput] = useState("1");
    const [breakAfterPositions, setBreakAfterPositions] = useState<number[]>([]);

    const [zoomPosition, setZoomPosition] = useState<number | null>(null);
    const [zoomScale, setZoomScale] = useState<number>(1);

    const [mergeItems, setMergeItems] = useState<MergeFileEntry[]>([]);
    const [mergedFileName, setMergedFileName] = useState("merged.pdf");

    const [results, setResults] = useState<PdfOutputItem[]>([]);
    const [selectedResultId, setSelectedResultId] = useState<string | null>(null);

    const [isProcessing, setIsProcessing] = useState(false);
    const [isZipping, setIsZipping] = useState(false);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const activeResult = results.find((r) => r.id === selectedResultId) ?? results[0] ?? null;

    const previewUrl = useMemo(
        () => (activeResult ? URL.createObjectURL(activeResult.blob) : null),
        [activeResult]
    );

    useEffect(() => {
        if (!previewUrl) return;
        return () => URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    const openZoomAt = (posIdx: number) => {
        setZoomScale(1);
        setZoomPosition(posIdx);
    };

    const closeZoom = useCallback(() => {
        setZoomPosition(null);
    }, []);

    const stepZoomPosition = useCallback(
        (delta: -1 | 1) => {
            setZoomScale(1);
            setZoomPosition((prev) => {
                if (prev === null || pageOrder.length === 0) return null;
                return (prev + delta + pageOrder.length) % pageOrder.length;
            });
        },
        [pageOrder.length]
    );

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
        setPageRotations({});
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
            setPageRotations({});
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

    const handleFilesSelected = async (files: File[]) => {
        if (files.length === 0) return;

        if (mode === "merge") {
            await appendMergePdfs(files);
        } else {
            await loadSinglePdf(files[0]);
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
            const activeSet = new Set(pageOrder);
            const parsed = parsePageSelection(val, singlePageCount)
                .filter((idx) => activeSet.has(idx))
                .sort((a, b) => a - b);
            setSelectedPages(parsed);
        }
    };

    const handleSelectAllPages = () => {
        const all = [...pageOrder].sort((a, b) => a - b);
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
        setPageOrder((prev) => [...prev].sort((a, b) => a - b));
        setBreakAfterPositions([]);
    };

    const handleRotatePage = (pageIndex: number) => {
        setPageRotations((prev) => ({
            ...prev,
            [pageIndex]: ((prev[pageIndex] ?? 0) + 90) % 360,
        }));
    };

    const handleDeletePage = (pageIndex: number) => {
        if (pageOrder.length <= 1) return;
        setPageOrder((prev) => prev.filter((idx) => idx !== pageIndex));
        const nextSelected = selectedPages.filter((idx) => idx !== pageIndex);
        setSelectedPages(nextSelected);
        setRangeInput(formatPagesToRanges(nextSelected));
        setBreakAfterPositions([]);
        setStatusMessage(null);
        setErrorMessage(null);
    };

    const handleRestoreDeletedPages = () => {
        const activeSet = new Set(pageOrder);
        const missing = Array.from({ length: singlePageCount }, (_, i) => i).filter(
            (idx) => !activeSet.has(idx)
        );
        if (missing.length === 0) return;
        setPageOrder((prev) => [...prev, ...missing].sort((a, b) => a - b));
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
        setPageRotations({});
        setThumbnails([]);
        setIsRenderingThumbs(false);
        setSelectedPages([]);
        setRangeInput("");
        setBreakAfterPositions([]);
        setZoomPosition(null);
        setMergeItems([]);
        setResults([]);
        setSelectedResultId(null);
        setStatusMessage(null);
        setErrorMessage(null);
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
                const out = await cutPdfPages(
                    singleFile,
                    indices,
                    pageOrder,
                    pageRotations
                );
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
                    const orderedOriginalIndices = breakAfterPositions
                        .filter((pos) => pos >= 0 && pos < pageOrder.length - 1)
                        .map((pos) => pageOrder[pos]);
                    const items = await splitPdfByBreakPoints(
                        singleFile,
                        orderedOriginalIndices,
                        pageOrder,
                        pageRotations
                    );
                    setResults(items);
                    setSelectedResultId(items[0]?.id ?? null);
                    setStatusMessage(w.splitDoneNotice.replace("{count}", String(items.length)));
                } else {
                    const parsed = rangeInput.trim()
                        ? parsePageSelection(rangeInput, singlePageCount)
                        : undefined;
                    const items = await splitPdfIntoPages(
                        singleFile,
                        parsed,
                        pageOrder,
                        pageRotations
                    );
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

    const handleDownloadAll = async () => {
        if (results.length === 0 || isZipping) return;
        if (results.length === 1) {
            downloadBlob(results[0].blob, results[0].fileName);
            setStatusMessage(w.downloadedBatchNotice.replace("{count}", "1"));
            return;
        }

        setIsZipping(true);
        setErrorMessage(null);
        try {
            const zipBlob = await createZipBlob(
                results.map((item) => ({ fileName: item.fileName, blob: item.blob }))
            );
            downloadBlob(zipBlob, "vubox-pdf-output.zip");
            setStatusMessage(w.downloadedZipNotice.replace("{count}", String(results.length)));
        } catch {
            setErrorMessage(w.zipErrorNotice);
        } finally {
            setIsZipping(false);
        }
    };

    const canSubmit =
        !isProcessing &&
        (mode === "merge" ? mergeItems.length >= 2 : Boolean(singleFile && singlePageCount > 0));

    const thumbMap = new Map(thumbnails.map((th) => [th.pageIndex, th]));
    const orderedThumbs = pageOrder
        .map((origIdx) => thumbMap.get(origIdx))
        .filter((item): item is PdfPageThumbnail => Boolean(item));

    const defaultActiveOrder = [...pageOrder].sort((a, b) => a - b);
    const hasCustomOrder = pageOrder.some((origIdx, pos) => origIdx !== defaultActiveOrder[pos]);
    const deletedCount = Math.max(0, singlePageCount - pageOrder.length);
    const zoomedThumb =
        zoomPosition !== null && pageOrder[zoomPosition] !== undefined
            ? thumbMap.get(pageOrder[zoomPosition]) ?? null
            : null;
    const isZoomedChecked = zoomedThumb ? selectedPages.includes(zoomedThumb.pageIndex) : false;
    const zoomedRotation = zoomedThumb ? pageRotations[zoomedThumb.pageIndex] ?? 0 : 0;

    return (
        <div>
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

                            <Dropzone
                                accept="application/pdf,.pdf"
                                multiple={mode === "merge"}
                                onFiles={handleFilesSelected}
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
                            </Dropzone>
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
                                            {w.selectAllBtn}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleClearSelectedPages}
                                            className="rp-chip !py-1.5 !px-3 !text-xs"
                                        >
                                            {w.deselectAllBtn}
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
                                            {w.splitEveryPageBtn}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleClearBreaks}
                                            className="rp-chip !py-1.5 !px-3 !text-xs"
                                        >
                                            {w.clearBreaksBtn}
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
                                        ? w.activeBreaksHint.replace(
                                              "{count}",
                                              String(breakAfterPositions.length)
                                          )
                                        : w.splitRangeHint}
                                </p>
                            </div>
                        )}

                        {mode === "merge" && (
                            <PdfMergeList
                                items={mergeItems}
                                mergedFileName={mergedFileName}
                                copy={w}
                                onMove={moveMergeItem}
                                onRemove={removeMergeItem}
                                onChangeOutputName={setMergedFileName}
                            />
                        )}

                        <FieldError message={errorMessage} />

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

                <PdfResultPanel
                    results={results}
                    activeResult={activeResult}
                    previewUrl={previewUrl}
                    statusMessage={statusMessage}
                    copy={w}
                    onSelectResult={setSelectedResultId}
                    onDownloadOne={(item) => downloadBlob(item.blob, item.fileName)}
                    onDownloadAll={handleDownloadAll}
                    isZipping={isZipping}
                />
            </div>

            {mode !== "merge" && singleFile && (
                <PdfPageGrid
                    mode={mode}
                    orderedThumbs={orderedThumbs}
                    singlePageCount={singlePageCount}
                    deletedCount={deletedCount}
                    selectedPages={selectedPages}
                    pageRotations={pageRotations}
                    breakAfterPositions={breakAfterPositions}
                    hasCustomOrder={hasCustomOrder}
                    isRenderingThumbs={isRenderingThumbs}
                    copy={w}
                    onToggleSelect={togglePageSelection}
                    onOpenZoom={openZoomAt}
                    onMovePage={movePageInOrder}
                    onResetOrder={handleResetPageOrder}
                    onToggleBreak={toggleBreakAfterPosition}
                    onRotatePage={handleRotatePage}
                    onDeletePage={handleDeletePage}
                    onRestoreDeleted={handleRestoreDeletedPages}
                />
            )}

            <aside className="rp-note-card" aria-label={w.noteAriaLabel}>
                <h2 className="rp-note-title">{w.noteTitle}</h2>
                <ul className="rp-note-list">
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

            {zoomPosition !== null && zoomedThumb && singleFile && (
                <PdfZoomModal
                    file={singleFile}
                    thumb={zoomedThumb}
                    rotation={zoomedRotation}
                    zoomPosition={zoomPosition}
                    totalPages={pageOrder.length}
                    zoomScale={zoomScale}
                    isChecked={isZoomedChecked}
                    copy={w}
                    onClose={closeZoom}
                    onStep={stepZoomPosition}
                    onChangeScale={setZoomScale}
                    onToggleSelect={togglePageSelection}
                />
            )}
        </div>
    );
}
