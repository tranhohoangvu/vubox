"use client";

import type { Dictionary } from "@/i18n/dictionaries";

export interface MergeFileEntry {
    file: File;
    pageCount: number;
}

interface PdfMergeListProps {
    items: MergeFileEntry[];
    mergedFileName: string;
    copy: Dictionary["pdfWorkspace"];
    onMove: (index: number, delta: -1 | 1) => void;
    onRemove: (index: number) => void;
    onChangeOutputName: (value: string) => void;
}

export function PdfMergeList({
    items,
    mergedFileName,
    copy,
    onMove,
    onRemove,
    onChangeOutputName,
}: PdfMergeListProps) {
    return (
        <div className="rp-stack !gap-3">
            {items.length > 0 && (
                <div>
                    <label className="rp-label">
                        {copy.mergeOrderLabel.replace("{count}", String(items.length))}
                    </label>
                    <div className="flex flex-col gap-2">
                        {items.map((entry, idx) => (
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
                                    {copy.pagesUnit}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                    <button
                                        type="button"
                                        disabled={idx === 0}
                                        onClick={() => onMove(idx, -1)}
                                        className="rp-chip !py-1 !px-2 disabled:opacity-35"
                                        aria-label={copy.moveLeftTitle}
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        disabled={idx === items.length - 1}
                                        onClick={() => onMove(idx, 1)}
                                        className="rp-chip !py-1 !px-2 disabled:opacity-35"
                                        aria-label={copy.moveRightTitle}
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onRemove(idx)}
                                        className="rp-chip !py-1 !px-2"
                                        aria-label={copy.clearBtn}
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
                    {copy.mergeOutputNameLabel}
                </label>
                <input
                    id="pdf-merge-name"
                    type="text"
                    value={mergedFileName}
                    onChange={(e) => onChangeOutputName(e.target.value)}
                    placeholder="merged.pdf"
                    className="rp-input"
                />
            </div>
        </div>
    );
}
