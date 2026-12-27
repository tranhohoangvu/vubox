"use client";

import type { Dictionary } from "@/i18n/dictionaries";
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
        <div className="rp-card-coral rp-result-sticky">
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                    {copy.resultTitle}
                </span>
                {results.length > 0 && (
                    <span className="text-xs font-medium opacity-80">
                        {copy.resultCount.replace("{count}", String(results.length))}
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
                                onClick={() => onSelectResult(item.id)}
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
                        {copy.emptyResult}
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
                    onClick={() => activeResult && onDownloadOne(activeResult)}
                    className="rp-btn-primary"
                >
                    {copy.downloadCurrent}
                </button>

                <button
                    type="button"
                    disabled={results.length === 0 || isZipping}
                    onClick={onDownloadAll}
                    className="rp-btn-outline"
                >
                    {copy.downloadAll.replace("{count}", String(results.length))}
                </button>
            </div>

            {statusMessage && (
                <p
                    role="status"
                    aria-live="polite"
                    className="mt-3 text-xs font-semibold text-center"
                >
                    {statusMessage}
                </p>
            )}
        </div>
    );
}
