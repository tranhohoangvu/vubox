"use client";

import type { Dictionary } from "@/i18n/dictionaries";
import { ArrowDownIcon, ArrowUpIcon, CloseIcon } from "@/components/icons";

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
        <div className="rp-stack is-tight">
            {items.length > 0 && (
                <div>
                    <span className="rp-label">
                        {copy.mergeOrderLabel.replace("{count}", String(items.length))}
                    </span>
                    <div className="rp-file-list">
                        {items.map((entry, idx) => (
                            <div
                                key={`${entry.file.name}-${idx}`}
                                className="rp-file-row is-static"
                            >
                                <span className="rp-file-row-name">
                                    {idx + 1}. {entry.file.name}
                                </span>
                                <span className="rp-file-row-meta">
                                    {entry.pageCount} {copy.pagesUnit}
                                </span>
                                <div className="rp-file-row-actions">
                                    <button
                                        type="button"
                                        disabled={idx === 0}
                                        onClick={() => onMove(idx, -1)}
                                        className="rp-icon-btn is-xs"
                                        aria-label={copy.moveLeftTitle}
                                        title={copy.moveLeftTitle}
                                    >
                                        <ArrowUpIcon size={13} />
                                    </button>
                                    <button
                                        type="button"
                                        disabled={idx === items.length - 1}
                                        onClick={() => onMove(idx, 1)}
                                        className="rp-icon-btn is-xs"
                                        aria-label={copy.moveRightTitle}
                                        title={copy.moveRightTitle}
                                    >
                                        <ArrowDownIcon size={13} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onRemove(idx)}
                                        className="rp-icon-btn is-xs"
                                        aria-label={`${copy.clearBtn} (#${idx + 1})`}
                                        title={copy.clearBtn}
                                    >
                                        <CloseIcon size={13} />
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
