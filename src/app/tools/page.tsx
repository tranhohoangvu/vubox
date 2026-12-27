"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
    TOOL_CATEGORIES,
    TOOLS,
    getToolCopy,
    type ToolCategory,
} from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { useApp } from "@/context/AppProviders";

export default function ToolsDirectoryPage() {
    const { t } = useApp();
    const [query, setQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<"all" | ToolCategory>("all");

    const filteredTools = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        return TOOLS.filter((tool) => {
            if (activeCategory !== "all" && tool.category !== activeCategory) {
                return false;
            }
            if (!normalizedQuery) return true;
            const copy = getToolCopy(tool.id, t);
            const haystack = [
                copy.name,
                copy.shortDesc,
                copy.cardDesc,
                tool.name,
                ...tool.keywords,
            ]
                .join(" ")
                .toLowerCase();
            return haystack.includes(normalizedQuery);
        });
    }, [query, activeCategory, t]);

    return (
        <main className="lp-wrap">
            <section className="pt-4 pb-6">
                <div className="lp-kicker">
                    <span className="lp-kicker-dot" />
                    <span>{t.hub.eyebrow}</span>
                </div>
                <h1 className="lp-title">{t.hub.title}</h1>
                <p className="lp-desc">{t.hub.lead}</p>

                <div className="mt-6 flex flex-col gap-3">
                    <div className="max-w-md">
                        <label htmlFor="tools-search" className="sr-only">
                            {t.hub.searchLabel}
                        </label>
                        <input
                            id="tools-search"
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t.hub.searchPlaceholder}
                            className="rp-input"
                        />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="rp-chips">
                            <button
                                type="button"
                                onClick={() => setActiveCategory("all")}
                                aria-pressed={activeCategory === "all"}
                                className={`rp-chip ${activeCategory === "all" ? "is-active" : ""}`}
                            >
                                {t.hub.allCategories}
                            </button>
                            {TOOL_CATEGORIES.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setActiveCategory(category)}
                                    aria-pressed={activeCategory === category}
                                    className={`rp-chip ${activeCategory === category ? "is-active" : ""}`}
                                >
                                    {t.hub.categories[category]}
                                </button>
                            ))}
                        </div>

                        <span
                            role="status"
                            aria-live="polite"
                            style={{ color: "var(--color-pewter)" }}
                            className="text-xs font-medium"
                        >
                            {t.hub.resultCount
                                .replace("{count}", String(filteredTools.length))
                                .replace("{total}", String(TOOLS.length))}
                        </span>
                    </div>
                </div>
            </section>

            <section className="pb-10 sm:pb-14 min-w-0">
                {filteredTools.length === 0 ? (
                    <div
                        style={{
                            backgroundColor: "var(--color-pure-white)",
                            borderColor: "var(--color-sand)",
                            color: "var(--color-pewter)",
                        }}
                        className="rounded-3xl border px-6 py-12 text-center text-sm"
                    >
                        {t.hub.emptySearch}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {filteredTools.map((tool) => {
                            const copy = getToolCopy(tool.id, t);
                            const globalIndex = TOOLS.findIndex((item) => item.id === tool.id);
                            const numberLabel = String(globalIndex + 1).padStart(2, "0");

                            return (
                                <Link
                                    key={tool.id}
                                    href={tool.href}
                                    className="lp-bento-card lp-bento-white min-w-0 hover:-translate-y-0.5 hover:border-[var(--color-charcoal)]"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-start gap-2.5 mb-3 min-w-0">
                                            <span className="shrink-0 mt-0.5">
                                                <ToolIcon name={tool.icon} size={22} />
                                            </span>
                                            <span className="lp-bento-eyebrow !mb-0 min-w-0 break-words">
                                                {numberLabel} · {t.hub.categories[tool.category]}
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
                )}
            </section>
        </main>
    );
}
