"use client";

import type { Dictionary } from "@/i18n/dictionaries";
import type { PdfMode, PdfPageRotationMap, PdfPageThumbnail } from "./engine";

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
        <section
            style={{
                backgroundColor: "var(--color-pure-white)",
                borderColor: "var(--color-sand)",
            }}
            className="mt-6 rounded-3xl border p-4 sm:p-5 overflow-x-clip max-w-full"
        >
            <div className="space-y-1.5 mb-4">
                <h2 className="text-sm font-semibold">
                    {copy.pagesGridTitle}{" "}
                    <span
                        style={{ color: "var(--color-warm-gray)" }}
                        className="font-normal"
                    >
                        ({orderedThumbs.length}/{singlePageCount} {copy.pagesUnit})
                    </span>
                </h2>
                <p style={{ color: "var(--color-pewter)" }} className="text-xs">
                    {mode === "split" ? copy.splitGridHint : copy.cutGridHint}
                </p>
                <p style={{ color: "var(--color-pewter)" }} className="text-xs">
                    {copy.zoomAndReorderHint}
                </p>

                {(hasCustomOrder || deletedCount > 0) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                        {hasCustomOrder && (
                            <button
                                type="button"
                                onClick={onResetOrder}
                                className="rp-chip !py-1 !px-2.5 !text-xs"
                            >
                                {copy.resetOrderBtn}
                            </button>
                        )}
                        {deletedCount > 0 && (
                            <>
                                <span
                                    role="status"
                                    style={{ color: "var(--color-pewter)" }}
                                    className="text-xs"
                                >
                                    {copy.deletedPagesNotice.replace(
                                        "{count}",
                                        String(deletedCount)
                                    )}
                                </span>
                                <button
                                    type="button"
                                    onClick={onRestoreDeleted}
                                    className="rp-chip !py-1 !px-2.5 !text-xs"
                                >
                                    {copy.restoreDeletedBtn}
                                </button>
                            </>
                        )}
                    </div>
                )}

                {isRenderingThumbs && (
                    <p style={{ color: "var(--color-warm-gray)" }} className="text-xs">
                        {copy.renderingThumbs}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8 sm:gap-y-5 items-center pr-1 sm:pr-0">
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
                        <div key={thumb.pageIndex} className="relative flex items-center">
                            <div
                                style={{
                                    backgroundColor: isChecked
                                        ? "var(--color-coral-start)"
                                        : "var(--color-warm-canvas)",
                                    borderColor: isChecked
                                        ? "var(--color-ember-orange)"
                                        : "var(--color-sand)",
                                }}
                                className="w-full rounded-2xl border p-2.5 transition select-none"
                            >
                                <div className="flex items-center justify-between gap-1 mb-2">
                                    <span
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-[11px] font-semibold"
                                    >
                                        #{thumb.pageNumber}
                                    </span>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => onRotatePage(thumb.pageIndex)}
                                            title={copy.rotatePageTitle}
                                            aria-label={`${copy.rotatePageTitle} (#${thumb.pageNumber})`}
                                            style={{
                                                backgroundColor: "var(--color-pure-white)",
                                                borderColor: "var(--color-sand)",
                                                color: "var(--color-charcoal)",
                                            }}
                                            className="flex h-5 w-5 items-center justify-center rounded-md border text-[10px] cursor-pointer"
                                        >
                                            ↻
                                        </button>
                                        <button
                                            type="button"
                                            disabled={orderedThumbs.length <= 1}
                                            onClick={() => onDeletePage(thumb.pageIndex)}
                                            title={copy.deletePageTitle}
                                            aria-label={`${copy.deletePageTitle} (#${thumb.pageNumber})`}
                                            style={{
                                                backgroundColor: "var(--color-pure-white)",
                                                borderColor: "var(--color-sand)",
                                                color: "var(--color-charcoal)",
                                            }}
                                            className="flex h-5 w-5 items-center justify-center rounded-md border text-[10px] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                        >
                                            ✕
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onOpenZoom(posIdx)}
                                            title={copy.zoomPageBtn}
                                            aria-label={`${copy.zoomPageBtn} (#${thumb.pageNumber})`}
                                            style={{
                                                backgroundColor: "var(--color-pure-white)",
                                                borderColor: "var(--color-sand)",
                                                color: "var(--color-charcoal)",
                                            }}
                                            className="flex h-5 w-5 items-center justify-center rounded-md border text-[10px] cursor-pointer"
                                        >
                                            🔍
                                        </button>
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={() => onToggleSelect(thumb.pageIndex)}
                                            aria-label={`${copy.pageLabelPrefix} ${thumb.pageNumber}`}
                                            className="h-3.5 w-3.5 accent-[#ff764c] cursor-pointer"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => onToggleSelect(thumb.pageIndex)}
                                    style={{
                                        borderColor: "var(--color-sand)",
                                        aspectRatio: `${displayWidth} / ${displayHeight}`,
                                    }}
                                    className="relative w-full overflow-hidden rounded-xl border bg-white flex items-center justify-center cursor-pointer p-0"
                                    aria-pressed={isChecked}
                                >
                                    <img
                                        src={thumb.dataUrl}
                                        alt={`${copy.pageLabelPrefix} ${thumb.pageNumber}`}
                                        className="absolute inset-0 h-full w-full object-contain transition-transform duration-200"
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

                                <div className="mt-2 flex items-center justify-between gap-1">
                                    <button
                                        type="button"
                                        disabled={posIdx === 0}
                                        onClick={() => onMovePage(posIdx, -1)}
                                        title={copy.moveLeftTitle}
                                        style={{
                                            backgroundColor: "var(--color-pure-white)",
                                            borderColor: "var(--color-sand)",
                                            color: "var(--color-charcoal)",
                                        }}
                                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-[11px] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                        ←
                                    </button>

                                    <span
                                        style={{ color: "var(--color-pewter)" }}
                                        className="truncate text-[11px] text-center flex-1"
                                    >
                                        {copy.orderPrefix} {posIdx + 1}/{orderedThumbs.length}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={posIdx === orderedThumbs.length - 1}
                                        onClick={() => onMovePage(posIdx, 1)}
                                        title={copy.moveRightTitle}
                                        style={{
                                            backgroundColor: "var(--color-pure-white)",
                                            borderColor: "var(--color-sand)",
                                            color: "var(--color-charcoal)",
                                        }}
                                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-[11px] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                    >
                                        →
                                    </button>
                                </div>
                            </div>

                            {showBreakHandle && (
                                <button
                                    type="button"
                                    onClick={() => onToggleBreak(posIdx)}
                                    title={
                                        hasBreakAfter ? copy.removeBreakTitle : copy.addBreakTitle
                                    }
                                    aria-label={
                                        hasBreakAfter ? copy.removeBreakTitle : copy.addBreakTitle
                                    }
                                    aria-pressed={hasBreakAfter}
                                    style={{
                                        backgroundColor: hasBreakAfter
                                            ? "var(--color-ember-orange)"
                                            : "var(--color-pure-white)",
                                        borderColor: hasBreakAfter
                                            ? "var(--color-ember-orange)"
                                            : "var(--color-sand)",
                                        color: hasBreakAfter
                                            ? "var(--color-on-accent)"
                                            : "var(--color-pewter)",
                                    }}
                                    className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs shadow-sm transition cursor-pointer sm:-mr-5 sm:ml-1 sm:static sm:translate-x-0 sm:translate-y-0 ${
                                        posIdx % 2 === 1
                                            ? "max-sm:absolute max-sm:-bottom-8 max-sm:left-1/2 max-sm:-translate-x-1/2"
                                            : "max-sm:absolute max-sm:-right-6 max-sm:top-1/2 max-sm:-translate-y-1/2"
                                    }`}
                                >
                                    ✂
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
