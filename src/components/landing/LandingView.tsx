"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import { TOOLS, getToolCopy, type ToolId } from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";

export function LandingView() {
    const { t } = useApp();
    const l = t.landing;

    return (
        <div className="lp-wrap">
            {/* Hero chiếm trọn nhịp nhìn đầu tiên */}
            <section className="min-h-[calc(100vh-190px)] flex flex-col items-center justify-center text-center max-w-3xl mx-auto py-12">
                <div
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                        color: "var(--color-pewter)",
                    }}
                    className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium mb-7"
                >
                    <span className="lp-kicker-dot" />
                    <span>{l.kicker}</span>
                </div>

                <h1
                    style={{ color: "var(--color-ink-black)" }}
                    className="text-4xl sm:text-6xl font-medium tracking-[-0.04em] leading-[1.06]"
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

                <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                    <Link href="/tools" className="rp-btn-primary inline-flex items-center">
                        {l.ctaPrimary}
                    </Link>
                    <Link href="/about" className="rp-btn-outline inline-flex items-center">
                        {l.ctaSecondary}
                    </Link>
                </div>
            </section>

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
                                className="group rounded-[28px] border p-6 flex flex-col justify-between transition hover:-translate-y-0.5"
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