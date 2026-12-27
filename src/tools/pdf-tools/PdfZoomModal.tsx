"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import {
    createPdfPreviewRenderer,
    PDF_ZOOM_PREVIEW_WIDTH,
    type PdfPageThumbnail,
    type PdfPreviewRenderer,
} from "./engine";

const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface PdfZoomModalProps {
    file: File;
    thumb: PdfPageThumbnail;
    rotation: number;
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

interface HighResPreview {
    key: string;
    dataUrl: string | null;
}

export function PdfZoomModal({
    file,
    thumb,
    rotation,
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
    const dialogRef = useRef<HTMLDivElement | null>(null);
    const closeBtnRef = useRef<HTMLButtonElement | null>(null);
    const rendererRef = useRef<PdfPreviewRenderer | null>(null);
    // 0 = đang mở tài liệu, 1 = sẵn sàng, -1 = lỗi (dùng thumbnail dự phòng)
    const [rendererState, setRendererState] = useState<number>(0);
    const [preview, setPreview] = useState<HighResPreview | null>(null);

    const previewKey = `${thumb.pageIndex}:${rotation}`;
    const highResUrl = preview?.key === previewKey ? preview.dataUrl : null;
    const isLoadingHighRes =
        rendererState === 0 ||
        (rendererState === 1 && preview?.key !== previewKey);

    useEffect(() => {
        const prevFocused =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        closeBtnRef.current?.focus();

        return () => {
            prevFocused?.focus();
        };
    }, []);

    useEffect(() => {
        let cancelled = false;
        let renderer: PdfPreviewRenderer | null = null;

        createPdfPreviewRenderer(file)
            .then((created) => {
                if (cancelled) {
                    void created.destroy();
                    return;
                }
                renderer = created;
                rendererRef.current = created;
                setRendererState(1);
            })
            .catch(() => {
                if (!cancelled) {
                    setRendererState(-1);
                }
            });

        return () => {
            cancelled = true;
            rendererRef.current = null;
            if (renderer) {
                void renderer.destroy();
            }
        };
    }, [file]);

    useEffect(() => {
        if (rendererState !== 1) return;
        let cancelled = false;

        const renderHighRes = async () => {
            const renderer = rendererRef.current;
            if (!renderer) return;
            try {
                const result = await renderer.renderPage(
                    thumb.pageIndex,
                    PDF_ZOOM_PREVIEW_WIDTH,
                    rotation
                );
                if (!cancelled) {
                    setPreview({ key: previewKey, dataUrl: result.dataUrl });
                }
            } catch {
                if (!cancelled) {
                    setPreview({ key: previewKey, dataUrl: null });
                }
            }
        };

        void renderHighRes();

        return () => {
            cancelled = true;
        };
    }, [previewKey, rendererState, rotation, thumb.pageIndex]);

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
            } else if (e.key === "Tab" && dialogRef.current) {
                const focusables = Array.from(
                    dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
                );
                if (focusables.length === 0) return;

                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                const active = document.activeElement as HTMLElement | null;

                if (e.shiftKey) {
                    if (!active || active === first || !dialogRef.current.contains(active)) {
                        e.preventDefault();
                        last.focus();
                    }
                } else if (!active || active === last || !dialogRef.current.contains(active)) {
                    e.preventDefault();
                    first.focus();
                }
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

    const displaySrc = highResUrl ?? thumb.dataUrl;
    const shouldRotateFallback = !highResUrl && rotation !== 0;

    return (
        <div
            role="dialog"
            aria-modal="true"
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4"
        >
            <div
                ref={dialogRef}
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
                        ref={closeBtnRef}
                        type="button"
                        onClick={onClose}
                        className="rp-chip !py-1.5 !px-3.5 !text-xs"
                    >
                        {copy.closeModalBtn}
                    </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span
                            style={{ color: "var(--color-pewter)" }}
                            className="text-xs font-medium"
                        >
                            {copy.zoomLevelLabel}: {Math.round(zoomScale * 100)}%
                        </span>
                        {isLoadingHighRes && (
                            <span
                                role="status"
                                style={{ color: "var(--color-warm-gray)" }}
                                className="text-[11px]"
                            >
                                {copy.zoomHighResLoading}
                            </span>
                        )}
                    </div>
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
                        src={displaySrc}
                        alt={`${copy.pageLabelPrefix} ${thumb.pageNumber}`}
                        style={
                            shouldRotateFallback
                                ? {
                                      height:
                                          zoomScale === 1
                                              ? "100%"
                                              : `${Math.round(zoomScale * 62)}vh`,
                                      width: "auto",
                                      maxWidth: "100%",
                                      transform: `rotate(${rotation}deg)`,
                                  }
                                : zoomScale === 1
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
