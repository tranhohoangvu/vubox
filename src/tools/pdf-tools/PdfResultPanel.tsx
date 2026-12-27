"use client";

import { ResultPanel } from "@/components/ui/ResultPanel";
import type { Dictionary } from "@/i18n/dictionaries";
import { DownloadIcon, LayersIcon } from "@/components/icons";
import type { PdfOutputItem } from "./engine";

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface PdfResultPanelProps {
    results: PdfOutputItem[];
    activeResult: PdfOutputItem | null;
    previewUrl: string | null;
    statusMessage: string | null;
    copy: Dictionary["pdfWorkspace"];
    onSelectResult: (id: string) => void;
    onDownloadOne: (item: PdfOutputItem) => void;
    onDownloadAll: () => void;
    isZipping?: boolean;
}

export function PdfResultPanel({
    results,
    activeResult,
    previewUrl,
    statusMessage,
    copy,
    onSelectResult,
    onDownloadOne,
    onDownloadAll,
    isZipping = false,
}: PdfResultPanelProps) {
    return (
        <ResultPanel
            title={copy.resultTitle}
            meta={
                results.length > 0
                    ? copy.resultCount.replace("{count}", String(results.length))
                    : undefined
            }
            notice={statusMessage ?? undefined}
        >
            {results.length > 1 && (
                <div className="rp-file-list">
                    {results.map((item) => {
                        const isSel = activeResult?.id === item.id;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onSelectResult(item.id)}
                                aria-pressed={isSel}
                                className={`rp-file-row${isSel ? " is-active" : ""}`}
                            >
                                <span className="rp-file-row-name">{item.fileName}</span>
                                <span className="rp-file-row-meta">
                                    {formatFileSize(item.sizeBytes)}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}

            <div className="rp-preview-frame">
                {previewUrl && activeResult ? (
                    <iframe src={previewUrl} title={activeResult.fileName} />
                ) : (
                    <span className="rp-preview-empty">{copy.emptyResult}</span>
                )}
            </div>

            {activeResult && (
                <p className="rp-meta-line">
                    {activeResult.fileName} · {formatFileSize(activeResult.sizeBytes)}
                </p>
            )}

            <div className="rp-btn-row">
                <button
                    type="button"
                    disabled={!activeResult}
                    onClick={() => activeResult && onDownloadOne(activeResult)}
                    className="rp-btn-primary"
                >
                    <DownloadIcon size={15} />
                    {copy.downloadCurrent}
                </button>

                <button
                    type="button"
                    disabled={results.length === 0 || isZipping}
                    onClick={onDownloadAll}
                    className="rp-btn-outline"
                >
                    <LayersIcon size={15} />
                    {copy.downloadAll.replace("{count}", String(results.length))}
                </button>
            </div>
        </ResultPanel>
    );
}
