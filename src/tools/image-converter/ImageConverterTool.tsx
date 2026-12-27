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
    const [isProcessing, setIsProcessing] = useState(false);
    const [isZipping, setIsZipping] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const { notice, showToast } = useToast(2200);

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

    function addFiles(picked: File[]) {
        const valid = picked.filter((f) => f.type.startsWith("image/"));
        if (valid.length === 0) return;
        setErrorMsg(null);
        setFiles(valid);
        setSelectedIndex(0);
    }

    function clearFiles() {
        setFiles([]);
        setResults([]);
        setSelectedIndex(0);
        setErrorMsg(null);
        setIsProcessing(false);
    }

    function downloadItem(item: ConvertedImageItem) {
        downloadBlob(item.blob, item.outputName);
    }

    async function downloadAll() {
        if (results.length === 0 || isZipping) return;
        if (results.length === 1) {
            downloadItem(results[0]);
            showToast(c.downloadedBatchNotice.replace("{count}", "1"));
            return;
        }

        setIsZipping(true);
        setErrorMsg(null);
        try {
            const zipBlob = await createZipBlob(
                results.map((item) => ({ fileName: item.outputName, blob: item.blob }))
            );
            downloadBlob(zipBlob, "vubox-converted-images.zip");
            showToast(c.downloadedZipNotice.replace("{count}", String(results.length)));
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
                        <div className="rp-inline-actions">
                            <span className="rp-label">{c.inputLabel}</span>
                            {files.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearFiles}
                                    className="rp-link-btn"
                                >
                                    {c.clearBtn}
                                </button>
                            )}
                        </div>

                        <Dropzone accept="image/*" multiple onFiles={addFiles}>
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
                        </Dropzone>

                        {files.length > 0 && (
                            <p className="rp-helper">
                                {c.inputFormatsLabel}{" "}
                                <strong>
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
                                    aria-pressed={targetFormat === f.id}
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
                            <div className="rp-range-row">
                                <span className="rp-label">{c.qualityLabel}</span>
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
                            {c.processingNotice}
                        </p>
                    )}

                    {results.length > 1 && (
                        <div>
                            <span className="rp-label">
                                {c.listLabel.replace("{count}", String(results.length))}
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

                <ResultPanel
                    title={
                        activeItem
                            ? `${activeItem.inputFormat} → ${formatLabel}`
                            : c.previewTitle
                    }
                    meta={
                        activeItem
                            ? `${activeItem.width} × ${activeItem.height}px`
                            : c.noImageDash
                    }
                    error={errorMsg}
                    notice={notice}
                >
                    <p className="rp-meta-line">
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
                    </p>

                    <div className="rp-preview-frame">
                        {activeItem && previewUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element -- local blob URL preview
                            <img src={previewUrl} alt={activeItem.outputName} />
                        ) : (
                            <span className="rp-preview-empty">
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
                                <DownloadIcon size={15} />
                                {c.downloadCurrent}
                            </button>
                            <button
                                type="button"
                                onClick={downloadAll}
                                disabled={isProcessing || isZipping}
                                className="rp-btn-primary"
                            >
                                <LayersIcon size={15} />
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
                            <DownloadIcon size={15} />
                            {activeItem
                                ? c.downloadFormat.replace("{format}", formatLabel)
                                : c.downloadGeneric}
                        </button>
                    )}
                </ResultPanel>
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
