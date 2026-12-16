"use client";

import Link from "next/link";
import { TOOLS, getToolCopy } from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { useApp } from "@/context/AppProviders";

export default function ToolsDirectoryPage() {
    const { t } = useApp();

    return (
        <main className="lp-wrap">
            <section className="pt-4 pb-8">
                <div className="lp-kicker">
                    <span className="lp-kicker-dot" />
                    <span>{t.hub.eyebrow}</span>
                </div>
                <h1 className="lp-title">{t.hub.title}</h1>
                <p className="lp-desc">{t.hub.lead}</p>
            </section>

            <section className="pb-10 sm:pb-14 min-w-0">
                <div className="lp-bento-grid">
                    {TOOLS.map((tool, index) => {
                        const copy = getToolCopy(tool.id, t);
                        const accentClass =
                            index === 0
                                ? "lp-bento-peach"
                                : index === 1
                                    ? "lp-bento-sand"
                                    : "lp-bento-white";

                        return (
                            <Link
                                key={tool.id}
                                href={tool.href}
                                className={`lp-bento-card ${accentClass} min-w-0`}
                            >
                                <div className="min-w-0">
                                    <div className="flex items-start gap-2.5 mb-3 min-w-0">
                                        <span className="shrink-0 mt-0.5">
                                            <ToolIcon name={tool.icon} size={22} />
                                        </span>
                                        <span className="lp-bento-eyebrow !mb-0 min-w-0 break-words">
                                            0{index + 1} · {copy.shortDesc}
                                        </span>
                                    </div>
                                    <h2 className="lp-bento-sub break-words">{copy.name}</h2>
                                    <p className="lp-bento-copy break-words">{copy.cardDesc}</p>
                                </div>
                                <div className="lp-bento-action">{t.hub.openTool}</div>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}