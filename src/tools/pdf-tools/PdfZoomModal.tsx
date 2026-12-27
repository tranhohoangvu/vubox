"use client";

import { useEffect } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { PdfPageThumbnail } from "./engine";

interface PdfZoomModalProps {
    thumb: PdfPageThumbnail;
    zoomPosition: number;
    totalPages: number;
    zoomScale: number;
    isChecked: boolean;
    copy: Dictionary["pdfWorkspace"];
    onClose: () => void;
    onStep: (delta: -1 | 1) => void;
    onChangeScale: (scale: number) => void;
    onToggleSelect: (pageIndex: number) => void;
}

export function PdfZoomModal({
    thumb,
    zoomPosition,
    totalPages,
    zoomScale,
    isChecked,
    copy,
    onClose,
    onStep,
    onChangeScale,
    onToggleSelect,
}: PdfZoomModalProps) {
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                onStep(-1);
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                onStep(1);
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose, onStep]);

    const zoomPresets = [
        { label: copy.zoomFitLabel, scale: 1 },
        { label: "150%", scale: 1.5 },
        { label: "200%", scale: 2 },
    ];

    return (
        <div
            role="dialog"
            aria-modal="true"
            onClick={onClose}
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
                        {copy.pageLabelPrefix} #{thumb.pageNumber}{" "}
                        <span
                            style={{ color: "var(--color-warm-gray)" }}
                            className="font-normal text-xs"
                        >
                            · {copy.orderPrefix} {zoomPosition + 1}/{totalPages}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rp-chip !py-1.5 !px-3.5 !text-xs"
                    >
                        {copy.closeModalBtn}
                    </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                        style={{ color: "var(--color-pewter)" }}
                        className="text-xs font-medium"
                    >
                        {copy.zoomLevelLabel}: {Math.round(zoomScale * 100)}%
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {zoomPresets.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => onChangeScale(preset.scale)}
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
                        src={thumb.dataUrl}
                        alt={`${copy.pageLabelPrefix} ${thumb.pageNumber}`}
                        style={
                            zoomScale === 1
                                ? { height: "100%", width: "auto", maxWidth: "100%" }
                                : {
                                      height: `${Math.round(zoomScale * 62)}vh`,
                                      width: "auto",
                                      maxWidth: "none",
                                  }
                        }
                        className="object-contain select-none transition-[height] duration-150"
                    />
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                        type="button"
                        onClick={() => onStep(-1)}
                        className="rp-chip !py-2 !px-4 !text-xs"
                    >
                        ← {copy.prevPageBtn}
                    </button>

                    <span
                        style={{ color: "var(--color-pewter)" }}
                        className="text-xs text-center"
                    >
                        {copy.modalShortcutHint}
                    </span>

                    <button
                        type="button"
                        onClick={() => onStep(1)}
                        className="rp-chip !py-2 !px-4 !text-xs"
                    >
                        {copy.nextPageBtn} →
                    </button>
                </div>

                <div className="pt-1">
                    <button
                        type="button"
                        onClick={() => onToggleSelect(thumb.pageIndex)}
                        className={`rp-btn-primary w-full sm:w-auto !py-2.5 !px-5 !text-xs ${isChecked ? "" : "!opacity-85"}`}
                    >
                        {isChecked ? copy.uncheckInModalBtn : copy.checkInModalBtn}
                    </button>
                </div>
            </div>
        </div>
    );
}
