"use client";

import type { Dictionary } from "@/i18n/dictionaries";
import type { PdfMode, PdfPageRotationMap, PdfPageThumbnail } from "./engine";
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    RotateCwIcon,
    ScissorsIcon,
    TrashIcon,
    ZoomInIcon,
} from "@/components/icons";

interface PdfPageGridProps {
    mode: PdfMode;
    orderedThumbs: PdfPageThumbnail[];
    singlePageCount: number;
    deletedCount: number;
    selectedPages: number[];
    pageRotations: PdfPageRotationMap;
    breakAfterPositions: number[];
    hasCustomOrder: boolean;
    isRenderingThumbs: boolean;
    copy: Dictionary["pdfWorkspace"];
    onToggleSelect: (pageIndex: number) => void;
    onOpenZoom: (posIdx: number) => void;
    onMovePage: (posIdx: number, delta: -1 | 1) => void;
    onResetOrder: () => void;
    onToggleBreak: (posIdx: number) => void;
    onRotatePage: (pageIndex: number) => void;
    onDeletePage: (pageIndex: number) => void;
    onRestoreDeleted: () => void;
}

export function PdfPageGrid({
    mode,
    orderedThumbs,
    singlePageCount,
    deletedCount,
    selectedPages,
    pageRotations,
    breakAfterPositions,
    hasCustomOrder,
    isRenderingThumbs,
    copy,
    onToggleSelect,
    onOpenZoom,
    onMovePage,
    onResetOrder,
    onToggleBreak,
    onRotatePage,
    onDeletePage,
    onRestoreDeleted,
}: PdfPageGridProps) {
    return (
        <section className="rp-pdf-section">
            <div className="rp-pdf-head">
                <div>
                    <h2 className="rp-pdf-title">
                        {copy.pagesGridTitle}{" "}
                        <span className="rp-pdf-count">
                            ({orderedThumbs.length}/{singlePageCount} {copy.pagesUnit})
                        </span>
                    </h2>
                    <div className="rp-pdf-hints">
                        <p>{mode === "split" ? copy.splitGridHint : copy.cutGridHint}</p>
                        <p>{copy.zoomAndReorderHint}</p>
                    </div>
                </div>
            </div>

            {(hasCustomOrder || deletedCount > 0) && (
                <div className="rp-pdf-tools-row">
                    {hasCustomOrder && (
                        <button
                            type="button"
                            onClick={onResetOrder}
                            className="rp-chip is-sm"
                        >
                            <RotateCwIcon size={13} />
                            {copy.resetOrderBtn}
                        </button>
                    )}
                    {deletedCount > 0 && (
                        <>
                            <span role="status" className="rp-pdf-banner">
                                {copy.deletedPagesNotice.replace(
                                    "{count}",
                                    String(deletedCount)
                                )}
                            </span>
                            <button
                                type="button"
                                onClick={onRestoreDeleted}
                                className="rp-chip is-sm"
                            >
                                {copy.restoreDeletedBtn}
                            </button>
                        </>
                    )}
                </div>
            )}

            {isRenderingThumbs && (
                <p className="rp-helper" role="status">
                    {copy.renderingThumbs}
                </p>
            )}

            <div className="rp-page-grid">
                {orderedThumbs.map((thumb, posIdx) => {
                    const isChecked = selectedPages.includes(thumb.pageIndex);
                    const hasBreakAfter = breakAfterPositions.includes(posIdx);
                    const showBreakHandle =
                        mode === "split" && posIdx < orderedThumbs.length - 1;
                    const rotation = pageRotations[thumb.pageIndex] ?? 0;
                    const isQuarterTurn = rotation === 90 || rotation === 270;
                    const baseAspect =
                        thumb.width > 0 && thumb.height > 0
                            ? thumb.width / thumb.height
                            : 1;
                    const displayWidth = isQuarterTurn ? thumb.height : thumb.width;
                    const displayHeight = isQuarterTurn ? thumb.width : thumb.height;
                    const rotationScale = isQuarterTurn
                        ? Math.max(baseAspect, 1 / baseAspect)
                        : 1;

                    return (
                        <div key={thumb.pageIndex} className="rp-page-cell">
                            <div
                                className={`rp-page-card${isChecked ? " is-checked" : ""}`}
                            >
                                <div className="rp-page-top">
                                    <span className="rp-page-num">#{thumb.pageNumber}</span>

                                    <div className="rp-page-actions">
                                        <button
                                            type="button"
                                            onClick={() => onRotatePage(thumb.pageIndex)}
                                            title={copy.rotatePageTitle}
                                            aria-label={`${copy.rotatePageTitle} (#${thumb.pageNumber})`}
                                            className="rp-icon-btn is-xs"
                                        >
                                            <RotateCwIcon size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={orderedThumbs.length <= 1}
                                            onClick={() => onDeletePage(thumb.pageIndex)}
                                            title={copy.deletePageTitle}
                                            aria-label={`${copy.deletePageTitle} (#${thumb.pageNumber})`}
                                            className="rp-icon-btn is-xs"
                                        >
                                            <TrashIcon size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onOpenZoom(posIdx)}
                                            title={copy.zoomPageBtn}
                                            aria-label={`${copy.zoomPageBtn} (#${thumb.pageNumber})`}
                                            className="rp-icon-btn is-xs"
                                        >
                                            <ZoomInIcon size={12} />
                                        </button>
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => onToggleSelect(thumb.pageIndex)}
                                            aria-label={`${copy.pageLabelPrefix} ${thumb.pageNumber}`}
                                            className="rp-check-input"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onToggleSelect(thumb.pageIndex)}
                                    style={{
                                        aspectRatio: `${displayWidth} / ${displayHeight}`,
                                    }}
                                    className="rp-page-thumb"
                                    aria-pressed={isChecked}
                                    aria-label={`${copy.pageLabelPrefix} ${thumb.pageNumber}`}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element -- local data URL thumbnail */}
                                    <img
                                        src={thumb.dataUrl}
                                        alt=""
                                        className="rp-page-thumb-img"
                                        style={
                                            rotation
                                                ? {
                                                      transform: `rotate(${rotation}deg) scale(${rotationScale})`,
                                                  }
                                                : undefined
                                        }
                                        loading="lazy"
                                    />
                                </button>

                                <div className="rp-page-foot">
                                    <button
                                        type="button"
                                        disabled={posIdx === 0}
                                        onClick={() => onMovePage(posIdx, -1)}
                                        title={copy.moveLeftTitle}
                                        aria-label={`${copy.moveLeftTitle} (#${thumb.pageNumber})`}
                                        className="rp-icon-btn is-xs"
                                    >
                                        <ArrowLeftIcon size={12} />
                                    </button>

                                    <span className="rp-page-order">
                                        {copy.orderPrefix} {posIdx + 1}/{orderedThumbs.length}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={posIdx === orderedThumbs.length - 1}
                                        onClick={() => onMovePage(posIdx, 1)}
                                        title={copy.moveRightTitle}
                                        aria-label={`${copy.moveRightTitle} (#${thumb.pageNumber})`}
                                        className="rp-icon-btn is-xs"
                                    >
                                        <ArrowRightIcon size={12} />
                                    </button>
                                </div>
                            </div>

                            {showBreakHandle && (
                                <button
                                    type="button"
                                    onClick={() => onToggleBreak(posIdx)}
                                    title={
                                        hasBreakAfter
                                            ? copy.removeBreakTitle
                                            : copy.addBreakTitle
                                    }
                                    aria-label={
                                        hasBreakAfter
                                            ? copy.removeBreakTitle
                                            : copy.addBreakTitle
                                    }
                                    aria-pressed={hasBreakAfter}
                                    className={`rp-break-btn${hasBreakAfter ? " is-active" : ""}`}
                                >
                                    <ScissorsIcon size={13} />
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
