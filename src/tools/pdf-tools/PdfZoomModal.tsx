"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    CheckIcon,
    CloseIcon,
} from "@/components/icons";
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
    const scaleClass = zoomScale === 1 ? "is-fit" : zoomScale === 1.5 ? "is-z150" : "is-z200";

    return (
        <div className="rp-modal-overlay" onClick={onClose}>
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="pdf-zoom-title"
                onClick={(e) => e.stopPropagation()}
                className="rp-modal"
            >
                <div className="rp-modal-head">
                    <h2 id="pdf-zoom-title" className="rp-modal-title">
                        {copy.pageLabelPrefix} #{thumb.pageNumber}{" "}
                        <span className="rp-modal-meta">
                            · {copy.orderPrefix} {zoomPosition + 1}/{totalPages}
                        </span>
                    </h2>
                    <button
                        ref={closeBtnRef}
                        type="button"
                        onClick={onClose}
                        className="rp-btn-ghost"
                    >
                        <CloseIcon size={15} />
                        {copy.closeModalBtn}
                    </button>
                </div>

                <div className="rp-modal-toolbar">
                    <div className="rp-modal-toolbar-group">
                        <span className="rp-modal-toolbar-label">
                            {copy.zoomLevelLabel}: {Math.round(zoomScale * 100)}%
                        </span>
                        {isLoadingHighRes && (
                            <span role="status" className="rp-modal-loading">
                                {copy.zoomHighResLoading}
                            </span>
                        )}
                    </div>
                    <div className="rp-modal-toolbar-group">
                        {zoomPresets.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                aria-pressed={zoomScale === preset.scale}
                                onClick={() => onChangeScale(preset.scale)}
                                className={`rp-chip is-sm ${
                                    zoomScale === preset.scale ? "is-active" : ""
                                }`}
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="rp-modal-stage">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                    <img
                        src={displaySrc}
                        alt={`${copy.pageLabelPrefix} ${thumb.pageNumber}`}
                        className={`rp-modal-img ${scaleClass}${
                            shouldRotateFallback ? " is-rotated" : ""
                        }`}
                        style={
                            shouldRotateFallback
                                ? { transform: `rotate(${rotation}deg)` }
                                : undefined
                        }
                    />
                </div>

                <div className="rp-modal-footer">
                    <button
                        type="button"
                        onClick={() => onStep(-1)}
                        className="rp-btn-outline"
                    >
                        <ArrowLeftIcon size={15} />
                        {copy.prevPageBtn}
                    </button>

                    <span className="rp-modal-hint">{copy.modalShortcutHint}</span>

                    <button
                        type="button"
                        onClick={() => onStep(1)}
                        className="rp-btn-outline"
                    >
                        {copy.nextPageBtn}
                        <ArrowRightIcon size={15} />
                    </button>
                </div>

                <button
                    type="button"
                    onClick={() => onToggleSelect(thumb.pageIndex)}
                    className="rp-btn-primary w-full sm:w-auto"
                >
                    {isChecked && <CheckIcon size={15} />}
                    {isChecked ? copy.uncheckInModalBtn : copy.checkInModalBtn}
                </button>
            </div>
        </div>
    );
}
