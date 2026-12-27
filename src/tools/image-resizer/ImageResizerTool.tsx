"use client";

import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { Dropzone } from "@/components/ui/Dropzone";
import { ResultPanel } from "@/components/ui/ResultPanel";
import { useToast } from "@/hooks/useToast";
import { downloadBlob } from "@/lib/download";
import { createZipBlob } from "@/lib/zip";
import { DownloadIcon, LayersIcon } from "@/components/icons";
import {
    BatchFitMode,
    calcHeightFromWidth,
    calcWidthFromHeight,
    detectInputFormat,
    formatBytes,
    RATIO_PRESETS,
    readImageDimensions,
    ResizeImageResult,
    ResizeOutputFormat,
    resizeSingleImage,
} from "./resizer-engine";

const OUTPUT_FORMATS: { id: ResizeOutputFormat; label: string }[] = [
    { id: "webp", label: "WEBP" },
    { id: "jpeg", label: "JPG" },
    { id: "png", label: "PNG" },
];

export function ImageResizerTool() {
    const { t } = useApp();
    const r = t.resizerWorkspace;

    const [files, setFiles] = useState<File[]>([]);
    const [selectedIndex, setSelectedIndex] = useState<number>(0);

    const [originalDims, setOriginalDims] = useState<{ width: number; height: number } | null>(null);
    const [baseRatio, setBaseRatio] = useState<number>(1);
    const [lockRatio, setLockRatio] = useState<boolean>(true);
    const [batchFitMode, setBatchFitMode] = useState<BatchFitMode>("keep-own");
    const [targetWidth, setTargetWidth] = useState<number>(1200);
    const [targetHeight, setTargetHeight] = useState<number>(800);

    const [outputFormat, setOutputFormat] = useState<ResizeOutputFormat>("webp");
    const [quality, setQuality] = useState<number>(0.9);

    const [results, setResults] = useState<ResizeImageResult[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isZipping, setIsZipping] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const { notice, showToast } = useToast(2200);

    async function applyFileDimensions(file: File, keepCurrentLock = true) {
        try {
            const dims = await readImageDimensions(file);
            const ratio = dims.width && dims.height ? dims.width / dims.height : 1;
            setOriginalDims(dims);
            setBaseRatio(ratio);
            setTargetWidth(dims.width);
            setTargetHeight(dims.height);
            if (!keepCurrentLock) {
                setLockRatio(true);
            }
        } catch {
            setErrorMsg(r.errorNotice);
        }
    }

    function addFiles(picked: File[]) {
        const valid = picked.filter((f) => f.type.startsWith("image/"));
        if (valid.length === 0) return;

        setErrorMsg(null);
        setFiles(valid);
        setSelectedIndex(0);
        void applyFileDimensions(valid[0], true);
    }

    function clearFiles() {
        setFiles([]);
        setResults([]);
        setSelectedIndex(0);
        setOriginalDims(null);
        setErrorMsg(null);
        setIsProcessing(false);
    }

    function handleWidthChange(raw: string) {
        const nextW = Math.max(1, Number(raw) || 1);
        setTargetWidth(nextW);
        if (lockRatio) {
            setTargetHeight(calcHeightFromWidth(nextW, baseRatio));
        }
    }

    function handleHeightChange(raw: string) {
        const nextH = Math.max(1, Number(raw) || 1);
        setTargetHeight(nextH);
        if (lockRatio) {
            setTargetWidth(calcWidthFromHeight(nextH, baseRatio));
        }
    }

    function handleToggleLock() {
        const nextLock = !lockRatio;
        setLockRatio(nextLock);
        if (nextLock) {
            setTargetHeight(calcHeightFromWidth(targetWidth, baseRatio));
        }
    }

    function applyRatioPreset(ratio: number) {
        setBaseRatio(ratio);
        setLockRatio(true);
        setTargetHeight(calcHeightFromWidth(targetWidth, ratio));
    }

    async function resetToOriginalSize() {
        if (files.length === 0) return;
        const targetFile = files[selectedIndex] ?? files[0];
        await applyFileDimensions(targetFile, false);
    }

    useEffect(() => {
        if (files.length === 0) {
            return;
        }

        const preserveOwnRatio = files.length > 1 && batchFitMode === "keep-own";
        let cancelled = false;
        const timer = window.setTimeout(() => {
            setIsProcessing(true);
            setErrorMsg(null);

            Promise.allSettled(
                files.map((f) =>
                    resizeSingleImage(
                        f,
                        targetWidth,
                        targetHeight,
                        outputFormat,
                        quality,
                        preserveOwnRatio
                    )
                )
            )
                .then((settled) => {
                    if (cancelled) return;
                    const okItems = settled
                        .filter(
                            (res): res is PromiseFulfilledResult<ResizeImageResult> =>
                                res.status === "fulfilled"
                        )
                        .map((res) => res.value);
                    const failedCount = settled.length - okItems.length;

                    setResults(okItems);
                    setSelectedIndex((prev) => (prev < okItems.length ? prev : 0));

                    if (okItems.length === 0) {
                        setErrorMsg(r.errorNotice);
                    } else if (failedCount > 0) {
                        setErrorMsg(
                            r.partialErrorNotice.replace("{count}", String(failedCount))
                        );
                    }
                })
                .catch(() => {
                    if (!cancelled) {
                        setResults([]);
                        setErrorMsg(r.errorNotice);
                    }
                })
                .finally(() => {
                    if (!cancelled) {
                        setIsProcessing(false);
                    }
                });
        }, 120);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [
        files,
        targetWidth,
        targetHeight,
        outputFormat,
        quality,
        batchFitMode,
        r.errorNotice,
        r.partialErrorNotice,
    ]);

    function downloadItem(item: ResizeImageResult) {
        downloadBlob(item.blob, item.outputName);
    }

    async function downloadAll() {
        if (results.length === 0 || isZipping) return;
        if (results.length === 1) {
            downloadItem(results[0]);
            showToast(r.downloadedBatchNotice.replace("{count}", "1"));
            return;
        }

        setIsZipping(true);
        setErrorMsg(null);
        try {
            const zipBlob = await createZipBlob(
                results.map((item) => ({ fileName: item.outputName, blob: item.blob }))
            );
            downloadBlob(zipBlob, "vubox-resized-images.zip");
            showToast(r.downloadedZipNotice.replace("{count}", String(results.length)));
        } catch {
            setErrorMsg(r.zipErrorNotice);
        } finally {
            setIsZipping(false);
        }
    }

    const activeItem = results[selectedIndex] ?? null;

    const previewUrl = useMemo(
        () => (activeItem ? URL.createObjectURL(activeItem.blob) : null),
        [activeItem]
    );

    useEffect(() => {
        if (!previewUrl) return;
        return () => URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    const formatLabel = outputFormat === "jpeg" ? "JPG" : outputFormat.toUpperCase();

    return (
        <div>
            <div className="rp-eyebrow">{r.eyebrow}</div>
            <h1 className="rp-display">{r.title}</h1>
            <p className="rp-lead">{r.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="rp-inline-actions">
                            <span className="rp-label">{r.inputLabel}</span>
                            {files.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearFiles}
                                    className="rp-link-btn"
                                >
                                    {r.clearBtn}
                                </button>
                            )}
                        </div>

                        <Dropzone accept="image/*" multiple onFiles={addFiles}>
                            <span className="rp-dropzone-name">
                                {files.length === 0
                                    ? r.dropPrompt
                                    : files.length === 1
                                        ? r.singleFile.replace("{name}", files[0].name)
                                        : r.multiFiles.replace("{count}", String(files.length))}
                            </span>
                            <span className="rp-dropzone-hint">
                                {files.length > 0
                                    ? r.selectedSub.replace(
                                        "{size}",
                                        formatBytes(
                                            files.reduce((sum, f) => sum + f.size, 0)
                                        )
                                    )
                                    : r.emptySub}
                            </span>
                        </Dropzone>

                        {files.length > 0 && (
                            <div className="rp-helper">
                                <p className="rp-meta-line">
                                    {r.inputFormatsLabel}{" "}
                                    <strong>
                                        {Array.from(new Set(files.map(detectInputFormat))).join(", ")}
                                    </strong>
                                </p>
                                {originalDims && (
                                    <p className="rp-meta-line">
                                        {r.originalDimsLabel}{" "}
                                        <strong>
                                            {originalDims.width} × {originalDims.height}px
                                        </strong>
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="rp-inline-actions">
                            <span className="rp-label">{r.desiredDimsLabel}</span>
                            {files.length > 0 && (
                                <button
                                    type="button"
                                    onClick={resetToOriginalSize}
                                    className="rp-link-btn"
                                >
                                    {r.resetOriginalBtn}
                                </button>
                            )}
                        </div>

                        <div className="rp-num-inputs">
                            <div>
                                <label htmlFor="resizer-width" className="rp-label">
                                    {r.widthLabel}
                                </label>
                                <input
                                    id="resizer-width"
                                    type="number"
                                    min={1}
                                    value={targetWidth}
                                    onChange={(e) => handleWidthChange(e.target.value)}
                                    className="rp-input"
                                />
                            </div>
                            <div>
                                <label htmlFor="resizer-height" className="rp-label">
                                    {r.heightLabel}
                                </label>
                                <input
                                    id="resizer-height"
                                    type="number"
                                    min={1}
                                    value={targetHeight}
                                    onChange={(e) => handleHeightChange(e.target.value)}
                                    className="rp-input"
                                />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="rp-color-label">{r.ratioPresetsLabel}</span>
                            <div className="rp-chips">
                                {RATIO_PRESETS.map((preset) => {
                                    const active =
                                        Math.abs(baseRatio - preset.ratio) < 0.01 && lockRatio;
                                    return (
                                        <button
                                            key={preset.label}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => applyRatioPreset(preset.ratio)}
                                            className={`rp-chip is-sm ${active ? "is-active" : ""}`}
                                        >
                                            {preset.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <label className="rp-check is-full mt-3">
                            <input
                                type="checkbox"
                                checked={lockRatio}
                                onChange={handleToggleLock}
                                className="rp-check-input"
                            />
                            <span>{r.lockRatioLabel}</span>
                        </label>
                    </div>

                    {files.length > 1 && (
                        <div>
                            <span className="rp-label">{r.batchFitModeLabel}</span>
                            <div className="rp-seg">
                                <button
                                    type="button"
                                    aria-pressed={batchFitMode === "keep-own"}
                                    onClick={() => setBatchFitMode("keep-own")}
                                    className={`rp-seg-btn ${batchFitMode === "keep-own" ? "is-active" : ""}`}
                                >
                                    {r.batchFitKeepOwn}
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={batchFitMode === "exact"}
                                    onClick={() => setBatchFitMode("exact")}
                                    className={`rp-seg-btn ${batchFitMode === "exact" ? "is-active" : ""}`}
                                >
                                    {r.batchFitExact}
                                </button>
                            </div>
                        </div>
                    )}

                    <div>
                        <span className="rp-label">{r.outputFormatLabel}</span>
                        <div className="rp-chips">
                            {OUTPUT_FORMATS.map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    aria-pressed={outputFormat === f.id}
                                    onClick={() => setOutputFormat(f.id)}
                                    className={`rp-chip ${outputFormat === f.id ? "is-active" : ""}`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {outputFormat !== "png" && (
                        <div>
                            <div className="rp-range-row">
                                <span className="rp-label">{r.qualityLabel}</span>
                                <span className="rp-range-value">
                                    {Math.round(quality * 100)}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min={30}
                                max={100}
                                step={5}
                                value={Math.round(quality * 100)}
                                onChange={(e) => setQuality(Number(e.target.value) / 100)}
                                className="rp-range"
                            />
                        </div>
                    )}

                    {isProcessing && (
                        <p className="rp-helper" role="status">
                            {r.processingNotice}
                        </p>
                    )}

                    {results.length > 1 && (
                        <div>
                            <span className="rp-label">
                                {r.listLabel.replace("{count}", String(results.length))}
                            </span>
                            <div className="rp-file-list">
                                {results.map((item, idx) => {
                                    const isSelected = idx === selectedIndex;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setSelectedIndex(idx)}
                                            aria-pressed={isSelected}
                                            className={`rp-file-row${isSelected ? " is-active" : ""}`}
                                        >
                                            <span className="rp-file-row-name">
                                                {item.outputName}
                                            </span>
                                            <span className="rp-file-row-meta">
                                                {item.width}×{item.height}px
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                <ResultPanel
                    title={
                        activeItem
                            ? `${activeItem.inputFormat} → ${formatLabel}`
                            : r.previewTitle
                    }
                    meta={
                        activeItem
                            ? `${activeItem.width} × ${activeItem.height}px`
                            : r.noImageDash
                    }
                    error={errorMsg}
                    notice={notice}
                >
                    <p className="rp-meta-line">
                        {activeItem
                            ? r.sizeLine
                                .replace("{origW}", String(activeItem.originalWidth))
                                .replace("{origH}", String(activeItem.originalHeight))
                                .replace("{from}", formatBytes(activeItem.originalSize))
                                .replace("{to}", formatBytes(activeItem.resizedSize))
                            : r.noImageSize}
                    </p>

                    <div className="rp-preview-frame">
                        {activeItem && previewUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element -- local blob URL preview
                            <img src={previewUrl} alt={activeItem.outputName} />
                        ) : (
                            <span className="rp-preview-empty">
                                {isProcessing ? r.processingNotice : r.emptyPreview}
                            </span>
                        )}
                    </div>

                    {results.length > 1 ? (
                        <div className="rp-btn-row">
                            <button
                                type="button"
                                onClick={() => activeItem && downloadItem(activeItem)}
                                disabled={!activeItem || isProcessing}
                                className="rp-btn-outline"
                            >
                                <DownloadIcon size={15} />
                                {r.downloadCurrent}
                            </button>
                            <button
                                type="button"
                                onClick={downloadAll}
                                disabled={isProcessing || isZipping}
                                className="rp-btn-primary"
                            >
                                <LayersIcon size={15} />
                                {r.downloadAll.replace("{count}", String(results.length))}
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => activeItem && downloadItem(activeItem)}
                            disabled={!activeItem || isProcessing}
                            className="rp-btn-primary w-full"
                        >
                            <DownloadIcon size={15} />
                            {activeItem
                                ? r.downloadFormat.replace("{format}", formatLabel)
                                : r.downloadGeneric}
                        </button>
                    )}
                </ResultPanel>
            </div>

            <aside className="rp-note-card" aria-label={r.noteAriaLabel}>
                <h2 className="rp-note-title">{r.noteTitle}</h2>
                <ul className="rp-note-list">
                    <li>
                        <strong>{r.ratio11Lead}</strong> {r.ratio11Body}
                    </li>
                    <li>
                        <strong>{r.ratio43Lead}</strong> {r.ratio43Body}
                    </li>
                    <li>
                        <strong>{r.ratio169Lead}</strong> {r.ratio169Body}
                    </li>
                    <li>
                        <strong>{r.ratio34Lead}</strong> {r.ratio34Body}
                    </li>
                </ul>
            </aside>
        </div>
    );
}
