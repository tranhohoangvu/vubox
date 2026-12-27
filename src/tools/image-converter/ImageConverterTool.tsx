"use client";

import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/context/AppProviders";
import { createZipBlob, triggerBlobDownload } from "@/lib/zip";
import {
    ConvertedImageItem,
    convertSingleImage,
    detectInputFormat,
    formatBytes,
    ImageFormat,
} from "./image-engine";

const FORMATS: { id: ImageFormat; label: string }[] = [
    { id: "webp", label: "WEBP" },
    { id: "jpeg", label: "JPG" },
    { id: "png", label: "PNG" },
];

export function ImageConverterTool() {
    const { t } = useApp();
    const c = t.converterWorkspace;

    const [files, setFiles] = useState<File[]>([]);
    const [targetFormat, setTargetFormat] = useState<ImageFormat>("webp");
    const [quality, setQuality] = useState<number>(0.85);
    const [results, setResults] = useState<ConvertedImageItem[]>([]);
    const [selectedIndex, setSelectedIndex] = useState<number>(0);
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isZipping, setIsZipping] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [notice, setNotice] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (files.length === 0) {
            return;
        }

        let cancelled = false;
        const timer = window.setTimeout(() => {
            setIsProcessing(true);
            setErrorMsg(null);

            Promise.allSettled(
                files.map((f) => convertSingleImage(f, targetFormat, quality))
            )
                .then((settled) => {
                    if (cancelled) return;
                    const okItems = settled
                        .filter(
                            (r): r is PromiseFulfilledResult<ConvertedImageItem> =>
                                r.status === "fulfilled"
                        )
                        .map((r) => r.value);
                    const failedCount = settled.length - okItems.length;

                    setResults(okItems);
                    setSelectedIndex((prev) => (prev < okItems.length ? prev : 0));

                    if (okItems.length === 0) {
                        setErrorMsg(c.errorNotice);
                    } else if (failedCount > 0) {
                        setErrorMsg(
                            c.partialErrorNotice.replace("{count}", String(failedCount))
                        );
                    }
                })
                .catch(() => {
                    if (!cancelled) {
                        setResults([]);
                        setErrorMsg(c.errorNotice);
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
    }, [files, targetFormat, quality, c.errorNotice, c.partialErrorNotice]);

    function addFiles(picked: FileList | null) {
        if (!picked) return;
        const valid = Array.from(picked).filter((f) => f.type.startsWith("image/"));
        if (valid.length === 0) return;
        setErrorMsg(null);
        setFiles(valid);
        setSelectedIndex(0);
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
        setErrorMsg(null);
        setIsProcessing(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    function flashNotice(message: string) {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2200);
    }

    function downloadItem(item: ConvertedImageItem) {
        triggerBlobDownload(item.blob, item.outputName);
    }

    async function downloadAll() {
        if (results.length === 0 || isZipping) return;
        if (results.length === 1) {
            downloadItem(results[0]);
            flashNotice(c.downloadedBatchNotice.replace("{count}", "1"));
            return;
        }

        setIsZipping(true);
        setErrorMsg(null);
        try {
            const zipBlob = await createZipBlob(
                results.map((item) => ({ fileName: item.outputName, blob: item.blob }))
            );
            triggerBlobDownload(zipBlob, "vubox-converted-images.zip");
            flashNotice(c.downloadedZipNotice.replace("{count}", String(results.length)));
        } catch {
            setErrorMsg(c.zipErrorNotice);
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

    const diffPercent =
        activeItem && activeItem.originalSize > 0
            ? Math.round(
                ((activeItem.convertedSize - activeItem.originalSize) /
                    activeItem.originalSize) *
                100
            )
            : null;

    const formatLabel = targetFormat === "jpeg" ? "JPG" : targetFormat.toUpperCase();

    return (
        <div>
            <div className="rp-eyebrow">{c.eyebrow}</div>
            <h1 className="rp-display">{c.title}</h1>
            <p className="rp-lead">{c.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="rp-label !mb-0">{c.inputLabel}</span>
                            {files.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearFiles}
                                    style={{ color: "var(--color-warm-gray)" }}
                                    className="text-xs font-medium underline cursor-pointer bg-transparent border-0 whitespace-nowrap shrink-0"
                                >
                                    {c.clearBtn}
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
                                    ? c.dropPrompt
                                    : files.length === 1
                                        ? c.singleFile.replace("{name}", files[0].name)
                                        : c.multiFiles.replace("{count}", String(files.length))}
                            </span>
                            <span className="rp-dropzone-hint">
                                {files.length > 0
                                    ? c.selectedSub.replace(
                                        "{size}",
                                        formatBytes(
                                            files.reduce((sum, f) => sum + f.size, 0)
                                        )
                                    )
                                    : c.emptySub}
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
                            <p
                                style={{ color: "var(--color-pewter)" }}
                                className="mt-2 text-xs"
                            >
                                {c.inputFormatsLabel}{" "}
                                <strong
                                    style={{ color: "var(--color-ink-black)" }}
                                    className="font-medium"
                                >
                                    {Array.from(new Set(files.map(detectInputFormat))).join(", ")}
                                </strong>
                            </p>
                        )}
                    </div>

                    <div>
                        <span className="rp-label">{c.outputFormatLabel}</span>
                        <div className="rp-chips">
                            {FORMATS.map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => setTargetFormat(f.id)}
                                    className={`rp-chip ${targetFormat === f.id ? "is-active" : ""}`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {targetFormat !== "png" && (
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <span className="rp-label !mb-0">{c.qualityLabel}</span>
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
                            {c.processingNotice}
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
                                {c.listLabel.replace("{count}", String(results.length))}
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
                                                className="min-w-0 flex-1 truncate"
                                            >
                                                {item.outputName}{" "}
                                                <span style={{ color: "var(--color-warm-gray)" }}>
                                                    ({item.inputFormat})
                                                </span>
                                            </span>
                                            <span
                                                style={{ color: "var(--color-pewter)" }}
                                                className="shrink-0 text-[11px]"
                                            >
                                                {formatBytes(item.originalSize)} →{" "}
                                                {formatBytes(item.convertedSize)}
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
                                    : c.previewTitle}
                            </span>
                            <span style={{ color: "var(--color-pewter)" }}>
                                {activeItem
                                    ? `${activeItem.width} × ${activeItem.height}px`
                                    : c.noImageDash}
                            </span>
                        </div>
                        <div style={{ color: "var(--color-pewter)" }}>
                            {activeItem
                                ? c.sizeLine
                                    .replace("{from}", formatBytes(activeItem.originalSize))
                                    .replace("{to}", formatBytes(activeItem.convertedSize))
                                    .replace(
                                        "{diff}",
                                        diffPercent !== null
                                            ? ` (${diffPercent > 0 ? `+${diffPercent}%` : `${diffPercent}%`})`
                                            : ""
                                    )
                                : c.noImageSize}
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
                                {isProcessing ? c.processingNotice : c.emptyPreview}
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
                                {c.downloadCurrent}
                            </button>
                            <button
                                type="button"
                                onClick={downloadAll}
                                disabled={isProcessing || isZipping}
                                className="rp-btn-primary"
                            >
                                {c.downloadAll.replace("{count}", String(results.length))}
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
                                ? c.downloadFormat.replace("{format}", formatLabel)
                                : c.downloadGeneric}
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

            <aside className="rp-note-card" aria-label={c.noteAriaLabel}>
                <h2 className="rp-note-title">{c.noteTitle}</h2>
                <ul className="rp-note-list">
                    <li>
                        <strong>{c.note1Lead}</strong> {c.note1Body}
                    </li>
                    <li>
                        <strong>{c.note2Lead}</strong> {c.note2Body}
                    </li>
                    <li>
                        <strong>{c.note3Lead}</strong> {c.note3Body}
                    </li>
                </ul>
            </aside>
        </div>
    );
}
