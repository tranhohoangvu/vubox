"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import {
    TOOLS,
    TOOL_CATEGORIES,
    getToolCopy,
    type ToolId,
} from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { useRecentTools } from "@/lib/recent-tools";

type ShowcaseId = "pdf" | "image" | "qr" | "json";

function PdfMiniPreview({ badge }: { badge: string }) {
    const pages = [1, 2, 3];
    return (
        <div className="w-full">
            <div className="flex items-stretch justify-center gap-2">
                {pages.map((page, idx) => (
                    <div key={page} className="relative flex-1 max-w-[92px]">
                        <div
                            style={{
                                borderColor:
                                    page === 2
                                        ? "var(--color-ember-orange)"
                                        : "var(--color-sand)",
                                backgroundColor: "var(--color-pure-white)",
                            }}
                            className="rounded-xl border-2 p-1.5 shadow-sm"
                        >
                            <div
                                style={{ backgroundColor: "var(--color-warm-canvas)" }}
                                className="aspect-[3/4] rounded-lg flex flex-col gap-1 p-1.5"
                            >
                                <span
                                    style={{ backgroundColor: "var(--color-ember-orange)" }}
                                    className="h-2 w-1/2 rounded-full opacity-80"
                                />
                                <span
                                    style={{ backgroundColor: "var(--color-sand)" }}
                                    className="h-1 w-full rounded-full"
                                />
                                <span
                                    style={{ backgroundColor: "var(--color-sand)" }}
                                    className="h-1 w-5/6 rounded-full"
                                />
                                <span
                                    style={{ backgroundColor: "var(--color-sand)" }}
                                    className="h-1 w-2/3 rounded-full"
                                />
                            </div>
                            <span
                                style={{ color: "var(--color-warm-gray)" }}
                                className="mt-1 block text-center text-[10px] font-semibold"
                            >
                                #{page}
                            </span>
                        </div>
                        {idx < pages.length - 1 && (
                            <span
                                style={{
                                    backgroundColor:
                                        idx === 0
                                            ? "var(--color-ember-orange)"
                                            : "var(--color-pure-white)",
                                    color:
                                        idx === 0
                                            ? "var(--color-on-accent)"
                                            : "var(--color-pewter)",
                                    borderColor:
                                        idx === 0
                                            ? "var(--color-ember-orange)"
                                            : "var(--color-sand)",
                                }}
                                className="absolute -right-4 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border text-[10px] shadow-sm"
                            >
                                ✂
                            </span>
                        )}
                    </div>
                ))}
            </div>
            <p
                style={{ color: "var(--color-ink-black)" }}
                className="mt-3 text-center text-[11px] font-medium opacity-80"
            >
                {badge}
            </p>
        </div>
    );
}

function ImageMiniPreview({ before, after }: { before: string; after: string }) {
    return (
        <div className="w-full">
            <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                    <div
                        style={{
                            borderColor: "var(--color-sand)",
                            backgroundColor: "var(--color-pure-white)",
                        }}
                        className="rounded-xl border p-2"
                    >
                        <div
                            style={{
                                background:
                                    "linear-gradient(135deg, var(--color-warm-canvas), var(--color-card-soft))",
                            }}
                            className="relative aspect-[4/3] rounded-lg overflow-hidden"
                        >
                            <svg viewBox="0 0 120 90" className="h-full w-full" aria-hidden="true">
                                <circle cx="88" cy="26" r="12" fill="var(--color-ember-orange)" opacity="0.85" />
                                <path
                                    d="M0 78 L36 42 L62 66 L80 50 L120 82 L120 90 L0 90 Z"
                                    fill="var(--color-pewter)"
                                    opacity="0.45"
                                />
                            </svg>
                        </div>
                        <div className="mt-1.5 text-[10px] font-semibold" style={{ color: "var(--color-warm-gray)" }}>
                            {before}
                        </div>
                    </div>
                </div>
                <span
                    style={{ color: "var(--color-burnt-rust)" }}
                    className="text-sm font-semibold shrink-0"
                    aria-hidden="true"
                >
                    →
                </span>
                <div className="flex-1 min-w-0">
                    <div
                        style={{
                            borderColor: "var(--color-ember-orange)",
                            backgroundColor: "var(--color-pure-white)",
                        }}
                        className="rounded-xl border-2 p-2 shadow-sm"
                    >
                        <div
                            style={{
                                background:
                                    "linear-gradient(135deg, var(--color-coral-start), var(--color-coral-end))",
                            }}
                            className="relative aspect-[4/3] rounded-lg overflow-hidden"
                        >
                            <svg viewBox="0 0 120 90" className="h-full w-full" aria-hidden="true">
                                <circle cx="88" cy="26" r="12" fill="var(--color-ember-orange)" />
                                <path
                                    d="M0 78 L36 42 L62 66 L80 50 L120 82 L120 90 L0 90 Z"
                                    fill="var(--color-charcoal)"
                                    opacity="0.4"
                                />
                            </svg>
                        </div>
                        <div
                            className="mt-1.5 text-[10px] font-semibold"
                            style={{ color: "var(--color-burnt-rust)" }}
                        >
                            {after}
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
                <span
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                        color: "var(--color-pewter)",
                    }}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-semibold"
                >
                    PNG 2.4 MB
                </span>
                <span style={{ color: "var(--color-pewter)" }} aria-hidden="true">
                    →
                </span>
                <span
                    style={{
                        backgroundColor: "var(--color-ember-orange)",
                        color: "var(--color-on-accent)",
                    }}
                    className="rounded-full px-2.5 py-1 text-[10px] font-semibold"
                >
                    WEBP 312 KB · .zip
                </span>
            </div>
        </div>
    );
}

const QR_MODULES = [
    1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0,
    1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0,
    1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0,
    1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1,
    1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1,
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1,
    0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0,
    1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0,
    0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0,
    1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1,
    0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0,
    1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1,
    0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1,
    1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0,
    1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1,
    1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1,
    1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0,
    1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1,
];

function QrMiniPreview({
    linkLabel,
    wifiLabel,
    textLabel,
}: {
    linkLabel: string;
    wifiLabel: string;
    textLabel: string;
}) {
    const size = 22;
    return (
        <div className="flex items-center justify-center gap-3 w-full">
            <div
                style={{
                    borderColor: "var(--color-sand)",
                    backgroundColor: "var(--color-pure-white)",
                }}
                className="rounded-xl border p-2 shadow-sm shrink-0"
            >
                <div
                    className="grid"
                    style={{
                        gridTemplateColumns: `repeat(${size}, 1fr)`,
                        width: 92,
                        height: 92,
                        gap: 1,
                    }}
                    aria-hidden="true"
                >
                    {QR_MODULES.map((mod, i) => (
                        <span
                            key={i}
                            style={{
                                backgroundColor:
                                    mod === 1 ? "var(--color-ink-black)" : "transparent",
                                borderRadius: 1,
                            }}
                        />
                    ))}
                </div>
            </div>
            <div className="flex flex-col gap-1.5 min-w-0">
                <span
                    style={{
                        backgroundColor: "var(--color-ember-orange)",
                        color: "var(--color-on-accent)",
                    }}
                    className="rounded-full px-2.5 py-1 text-[10px] font-semibold w-fit"
                >
                    PNG · SVG
                </span>
                <span
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                        color: "var(--color-pewter)",
                    }}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-semibold w-fit"
                >
                    {linkLabel}
                </span>
                <span
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                        color: "var(--color-pewter)",
                    }}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-semibold w-fit"
                >
                    {wifiLabel}
                </span>
                <span
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                        color: "var(--color-pewter)",
                    }}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-semibold w-fit"
                >
                    {textLabel}
                </span>
            </div>
        </div>
    );
}

function JsonMiniPreview({ valid }: { valid: string }) {
    return (
        <div className="w-full flex flex-col items-center gap-2">
            <div
                style={{
                    backgroundColor: "var(--color-pure-white)",
                    borderColor: "var(--color-sand)",
                }}
                className="w-full rounded-xl border p-3 font-mono text-[11px] leading-5 shadow-sm"
            >
                <div style={{ color: "var(--color-pewter)" }}>{"{"}</div>
                <div className="pl-3">
                    <span style={{ color: "var(--color-burnt-rust)" }}>&quot;tool&quot;</span>
                    <span style={{ color: "var(--color-pewter)" }}>: </span>
                    <span style={{ color: "var(--color-ink-black)" }}>&quot;VuBox&quot;</span>
                    <span style={{ color: "var(--color-pewter)" }}>,</span>
                </div>
                <div className="pl-3">
                    <span style={{ color: "var(--color-burnt-rust)" }}>&quot;local&quot;</span>
                    <span style={{ color: "var(--color-pewter)" }}>: </span>
                    <span style={{ color: "var(--color-ink-black)" }}>true</span>
                </div>
                <div style={{ color: "var(--color-pewter)" }}>{"}"}</div>
            </div>
            <span
                style={{
                    backgroundColor: "var(--color-ember-orange)",
                    color: "var(--color-on-accent)",
                }}
                className="rounded-full px-2.5 py-1 text-[10px] font-semibold"
            >
                ✓ {valid}
            </span>
        </div>
    );
}

function HeroShowcase() {
    const { t } = useApp();
    const s = t.landing.showcase;
    const [active, setActive] = useState<ShowcaseId>("pdf");

    const tabs: { id: ShowcaseId; label: string; href: string }[] = [
        { id: "pdf", label: s.tabPdf, href: "/tools/pdf-tools" },
        { id: "image", label: s.tabImage, href: "/tools/image-converter" },
        { id: "qr", label: s.tabQr, href: "/tools/qr" },
        { id: "json", label: s.tabJson, href: "/tools/json" },
    ];

    const activeTab = tabs.find((tab) => tab.id === active) ?? tabs[0];

    return (
        <div className="lp-showcase" aria-label={s.eyebrow}>
            <div className="lp-showcase-head">
                <div className="flex items-center gap-2 min-w-0">
                    <span className="lp-showcase-dots" aria-hidden="true">
                        <span className="lp-showcase-dot" />
                        <span className="lp-showcase-dot" />
                        <span className="lp-showcase-dot" />
                    </span>
                    <span
                        style={{ color: "var(--color-pewter)" }}
                        className="text-xs font-semibold truncate"
                    >
                        {s.eyebrow}
                    </span>
                </div>
                <span
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                        color: "var(--color-pewter)",
                    }}
                    className="shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold"
                >
                    {s.badge}
                </span>
            </div>

            <div className="lp-showcase-tabs" role="group" aria-label={s.eyebrow}>
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        aria-pressed={active === tab.id}
                        onClick={() => setActive(tab.id)}
                        className="lp-showcase-tab"
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="lp-showcase-body" aria-live="polite">
                <div className="lp-showcase-stage">
                    {active === "pdf" && <PdfMiniPreview badge={s.pdfBadge} />}
                    {active === "image" && (
                        <ImageMiniPreview before={s.imageBefore} after={s.imageAfter} />
                    )}
                    {active === "qr" && (
                        <QrMiniPreview
                            linkLabel={s.qrLink}
                            wifiLabel={s.qrWifi}
                            textLabel={s.qrText}
                        />
                    )}
                    {active === "json" && <JsonMiniPreview valid={s.jsonValid} />}
                </div>
                <p className="lp-showcase-caption">
                    {active === "pdf" && s.pdfCaption}
                    {active === "image" && s.imageCaption}
                    {active === "qr" && s.qrCaption}
                    {active === "json" && s.jsonCaption}
                </p>
            </div>

            <div className="lp-showcase-foot">
                <p
                    style={{ color: "var(--color-warm-gray)" }}
                    className="text-[11px] leading-snug min-w-0"
                >
                    {s.localNote}
                </p>
                <Link
                    href={activeTab.href}
                    style={{ color: "var(--color-burnt-rust)" }}
                    className="shrink-0 text-xs font-semibold whitespace-nowrap hover:underline"
                >
                    {s.openTool}
                </Link>
            </div>
        </div>
    );
}

function QuickLaunch() {
    const { t } = useApp();
    const l = t.landing;
    const recentIds = useRecentTools();
    const recentTools = recentIds
        .map((id) => TOOLS.find((tool) => tool.id === id))
        .filter((tool): tool is (typeof TOOLS)[number] => Boolean(tool));

    return (
        <section
            className="lp-quick"
            aria-label={l.quickLaunchTitle}
        >
            <div className="lp-quick-head">
                <span className="lp-quick-title">
                    <span className="lp-kicker-dot" aria-hidden="true" />
                    {l.quickLaunchTitle}
                </span>
                <Link href="/tools" className="lp-quick-all">
                    {l.quickLaunchAll}
                </Link>
            </div>

            {recentTools.length > 0 && (
                <div className="lp-quick-recent" role="group" aria-label={l.quickLaunchRecent}>
                    <span className="lp-quick-label">{l.quickLaunchRecent}</span>
                    <div className="lp-quick-chips">
                        {recentTools.map((tool) => (
                            <Link
                                key={tool.id}
                                href={tool.href}
                                className="lp-quick-chip lp-quick-chip-recent"
                            >
                                <ToolIcon name={tool.icon} size={15} />
                                <span>{getToolCopy(tool.id, t).name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <div className="lp-quick-groups">
                {TOOL_CATEGORIES.map((category) => {
                    const categoryTools = TOOLS.filter(
                        (tool) => tool.category === category
                    );
                    return (
                        <div key={category} className="lp-quick-group">
                            <span className="lp-quick-cat">
                                {t.hub.categories[category]}
                            </span>
                            <div className="lp-quick-chips">
                                {categoryTools.map((tool) => (
                                    <Link
                                        key={tool.id}
                                        href={tool.href}
                                        className="lp-quick-chip"
                                    >
                                        <ToolIcon name={tool.icon} size={15} />
                                        <span>{getToolCopy(tool.id as ToolId, t).name}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export function LandingView() {
    const { t } = useApp();
    const l = t.landing;

    return (
        <div className="lp-wrap">
            {/* Hero chiếm trọn nhịp nhìn đầu tiên */}
            <section className="lp-hero min-h-[calc(100vh-220px)] py-8 lg:py-10">
                <div className="lp-hero-copy">
                    <div
                        style={{
                            backgroundColor: "var(--color-pure-white)",
                            borderColor: "var(--color-sand)",
                            color: "var(--color-pewter)",
                        }}
                        className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium mb-6"
                    >
                        <span className="lp-kicker-dot" />
                        <span>{l.kicker}</span>
                    </div>

                    <h1
                        style={{ color: "var(--color-ink-black)" }}
                        className="text-4xl sm:text-5xl xl:text-6xl font-medium tracking-[-0.04em] leading-[1.06]"
                    >
                        {l.titleLine1}
                        <br />
                        {l.titleLine2}{" "}
                        <span style={{ color: "var(--color-ember-orange)" }}>
                            {l.titleAccent}
                        </span>
                    </h1>

                    <p
                        style={{ color: "var(--color-pewter)" }}
                        className="mt-6 max-w-xl text-base sm:text-[17px] leading-relaxed"
                    >
                        {l.subtitle}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start max-lg:justify-center">
                        <Link href="/tools" className="rp-btn-primary inline-flex items-center">
                            {l.ctaPrimary}
                        </Link>
                        <Link href="/about" className="rp-btn-outline inline-flex items-center">
                            {l.ctaSecondary}
                        </Link>
                    </div>
                </div>

                <HeroShowcase />
            </section>

            <QuickLaunch />

            {/* Lưới 8 công cụ cân đối 4×2 trên desktop */}
            <section className="pt-8 pb-6" aria-label={l.cardsEyebrow}>
                <div className="rp-eyebrow text-center">{l.cardsEyebrow}</div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-5">
                    {TOOLS.map((tool) => {
                        const copy = getToolCopy(tool.id as ToolId, t);

                        return (
                            <Link
                                key={tool.id}
                                href={tool.href}
                                style={{
                                    backgroundColor: "var(--color-pure-white)",
                                    borderColor: "var(--color-sand)",
                                }}
                                className="group rounded-[24px] border p-6 flex flex-col justify-between transition hover:-translate-y-0.5"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-3 mb-5">
                                        <span className="rp-tool-icon-box" aria-hidden="true">
                                            <ToolIcon name={tool.icon} />
                                        </span>
                                        <span
                                            style={{ color: "var(--color-warm-gray)" }}
                                            className="text-xs font-medium"
                                        >
                                            {copy.shortDesc}
                                        </span>
                                    </div>

                                    <h2
                                        style={{ color: "var(--color-ink-black)" }}
                                        className="text-lg font-medium tracking-tight"
                                    >
                                        {copy.name}
                                    </h2>

                                    <p
                                        style={{ color: "var(--color-pewter)" }}
                                        className="mt-2 text-sm leading-relaxed"
                                    >
                                        {copy.cardDesc}
                                    </p>
                                </div>

                                <span
                                    style={{ color: "var(--color-burnt-rust)" }}
                                    className="mt-6 inline-flex items-center text-xs font-semibold"
                                >
                                    {t.hub.openTool}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
