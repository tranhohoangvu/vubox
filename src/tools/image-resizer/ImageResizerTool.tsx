"use client";

import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { createZipBlob, triggerBlobDownload } from "@/lib/zip";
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
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isZipping, setIsZipping] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [notice, setNotice] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    function addFiles(picked: FileList | null) {
        if (!picked) return;
        const valid = Array.from(picked).filter((f) => f.type.startsWith("image/"));
        if (valid.length === 0) return;

        setErrorMsg(null);
        setFiles(valid);
        setSelectedIndex(0);
        void applyFileDimensions(valid[0], true);
    }

    function onChange(e: ChangeEvent<HTMLInputElement>) {
        addFiles(e.target.files);
    }

    function onDrop(e: DragEvent<HTMLLabelElement>) {
        e.preventDefault();
        setIsDragging(false);
        addFiles(e.dataTransfer.files);
    }

    function clearFiles() {
        setFiles([]);
        setResults([]);
        setSelectedIndex(0);
        setOriginalDims(null);
        setErrorMsg(null);
        setIsProcessing(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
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

    function flashNotice(message: string) {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2200);
    }

    function downloadItem(item: ResizeImageResult) {
        triggerBlobDownload(item.blob, item.outputName);
    }

    async function downloadAll() {
        if (results.length === 0 || isZipping) return;
        if (results.length === 1) {
            downloadItem(results[0]);
            flashNotice(r.downloadedBatchNotice.replace("{count}", "1"));
            return;
        }

        setIsZipping(true);
        setErrorMsg(null);
        try {
            const zipBlob = await createZipBlob(
                results.map((item) => ({ fileName: item.outputName, blob: item.blob }))
            );
            triggerBlobDownload(zipBlob, "vubox-resized-images.zip");
            flashNotice(r.downloadedZipNotice.replace("{count}", String(results.length)));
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
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="rp-label !mb-0">{r.inputLabel}</span>
                            {files.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearFiles}
                                    style={{ color: "var(--color-warm-gray)" }}
                                    className="text-xs font-medium underline cursor-pointer bg-transparent border-0 whitespace-nowrap shrink-0"
                                >
                                    {r.clearBtn}
                                </button>
                            )}
                        </div>

                        <label
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={onDrop}
                            className={`rp-dropzone ${isDragging ? "is-dragging" : ""}`}
                        >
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
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={onChange}
                                className="hidden"
                            />
                        </label>

                        {files.length > 0 && (
                            <div
                                style={{ color: "var(--color-pewter)" }}
                                className="mt-2 space-y-0.5 text-xs"
                            >
                                <p>
                                    {r.inputFormatsLabel}{" "}
                                    <strong
                                        style={{ color: "var(--color-ink-black)" }}
                                        className="font-medium"
                                    >
                                        {Array.from(new Set(files.map(detectInputFormat))).join(", ")}
                                    </strong>
                                </p>
                                {originalDims && (
                                    <p>
                                        {r.originalDimsLabel}{" "}
                                        <strong
                                            style={{ color: "var(--color-ink-black)" }}
                                            className="font-medium"
                                        >
                                            {originalDims.width} × {originalDims.height}px
                                        </strong>
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="rp-label !mb-0">{r.desiredDimsLabel}</span>
                            {files.length > 0 && (
                                <button
                                    type="button"
                                    onClick={resetToOriginalSize}
                                    style={{ color: "var(--color-warm-gray)" }}
                                    className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
                                >
                                    {r.resetOriginalBtn}
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
                            <div className="min-w-0">
                                <label
                                    htmlFor="resizer-width"
                                    style={{ color: "var(--color-pewter)" }}
                                    className="rp-label text-xs"
                                >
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
                            <div className="min-w-0">
                                <label
                                    htmlFor="resizer-height"
                                    style={{ color: "var(--color-pewter)" }}
                                    className="rp-label text-xs"
                                >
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

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span
                                style={{ color: "var(--color-pewter)" }}
                                className="text-xs font-medium mr-1"
                            >
                                {r.ratioPresetsLabel}:
                            </span>
                            {RATIO_PRESETS.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => applyRatioPreset(preset.ratio)}
                                    className={`rp-chip !py-1 !px-2.5 !text-xs ${Math.abs(baseRatio - preset.ratio) < 0.01 && lockRatio
                                            ? "is-active"
                                            : ""
                                        }`}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        <label
                            style={{ color: "var(--color-charcoal)" }}
                            className="mt-3 inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none"
                        >
                            <input
                                type="checkbox"
                                checked={lockRatio}
                                onChange={handleToggleLock}
                                className="h-4 w-4 rounded cursor-pointer"
                                style={{ accentColor: "var(--color-ember-orange)" }}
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
                                    onClick={() => setBatchFitMode("keep-own")}
                                    className={`rp-seg-btn ${batchFitMode === "keep-own" ? "is-active" : ""}`}
                                >
                                    {r.batchFitKeepOwn}
                                </button>
                                <button
                                    type="button"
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
                            <div className="flex items-center justify-between mb-2">
                                <span className="rp-label !mb-0">{r.qualityLabel}</span>
                                <span
                                    style={{ color: "var(--color-pewter)" }}
                                    className="text-xs font-medium"
                                >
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
                                className="w-full cursor-pointer"
                                style={{ accentColor: "var(--color-ember-orange)" }}
                            />
                        </div>
                    )}

                    {isProcessing && (
                        <p
                            style={{ color: "var(--color-pewter)" }}
                            className="text-xs font-medium"
                        >
                            {r.processingNotice}
                        </p>
                    )}

                    {errorMsg && (
                        <p
                            role="alert"
                            style={{ color: "var(--color-burnt-rust)" }}
                            className="text-xs font-medium"
                        >
                            {errorMsg}
                        </p>
                    )}

                    {results.length > 1 && (
                        <div>
                            <span className="rp-label">
                                {r.listLabel.replace("{count}", String(results.length))}
                            </span>
                            <div className="space-y-1.5 max-h-40 overflow-y-auto">
                                {results.map((item, idx) => {
                                    const isSelected = idx === selectedIndex;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setSelectedIndex(idx)}
                                            style={{
                                                borderColor: isSelected
                                                    ? "var(--color-ink-black)"
                                                    : "var(--color-sand)",
                                                backgroundColor: isSelected
                                                    ? "var(--color-warm-canvas)"
                                                    : "var(--color-pure-white)",
                                            }}
                                            className={`w-full flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 text-left text-xs transition cursor-pointer ${isSelected ? "font-medium" : ""
                                                }`}
                                        >
                                            <span
                                                style={{ color: "var(--color-ink-black)" }}
                                                className="truncate"
                                            >
                                                {item.outputName}{" "}
                                                <span style={{ color: "var(--color-warm-gray)" }}>
                                                    ({item.inputFormat})
                                                </span>
                                            </span>
                                            <span
                                                style={{ color: "var(--color-pewter)" }}
                                                className="shrink-0"
                                            >
                                                {item.width}×{item.height}px
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                <div className="rp-card-coral rp-result-sticky">
                    <div
                        style={{ color: "var(--color-ink-black)" }}
                        className="space-y-1 text-xs font-medium"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span>
                                {activeItem
                                    ? `${activeItem.inputFormat} → ${formatLabel}`
                                    : r.previewTitle}
                            </span>
                            <span style={{ color: "var(--color-pewter)" }}>
                                {activeItem
                                    ? `${activeItem.width} × ${activeItem.height}px`
                                    : r.noImageDash}
                            </span>
                        </div>
                        <div style={{ color: "var(--color-pewter)" }}>
                            {activeItem
                                ? r.sizeLine
                                    .replace("{origW}", String(activeItem.originalWidth))
                                    .replace("{origH}", String(activeItem.originalHeight))
                                    .replace("{from}", formatBytes(activeItem.originalSize))
                                    .replace("{to}", formatBytes(activeItem.resizedSize))
                                : r.noImageSize}
                        </div>
                    </div>

                    <div className="rp-preview-frame">
                        {activeItem && previewUrl ? (
                            <img src={previewUrl} alt={activeItem.outputName} />
                        ) : (
                            <span
                                style={{ color: "var(--color-warm-gray)" }}
                                className="text-xs"
                            >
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
                                {r.downloadCurrent}
                            </button>
                            <button
                                type="button"
                                onClick={downloadAll}
                                disabled={isProcessing || isZipping}
                                className="rp-btn-primary"
                            >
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
                            {activeItem
                                ? r.downloadFormat.replace("{format}", formatLabel)
                                : r.downloadGeneric}
                        </button>
                    )}

                    {notice && (
                        <p
                            role="status"
                            aria-live="polite"
                            style={{ color: "var(--color-ink-black)" }}
                            className="mt-3 text-center text-xs font-medium"
                        >
                            {notice}
                        </p>
                    )}
                </div>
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
