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
import { ArrowRightIcon, SearchIcon } from "@/components/icons";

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
                copy.keywords,
                t.hub.categories[tool.category],
                tool.name,
                tool.id,
                ...tool.keywords,
            ]
                .join(" ")
                .toLowerCase();
            return haystack.includes(normalizedQuery);
        });
    }, [query, activeCategory, t]);

    function resetFilters() {
        setQuery("");
        setActiveCategory("all");
    }

    return (
        <main className="hub-wrap">
            <header className="hub-hero">
                <h1 className="hub-title">{t.hub.title}</h1>
                <p className="hub-lead">{t.hub.lead}</p>
            </header>

            <div className="hub-layout">
                <aside className="hub-aside">
                    <div className="hub-search">
                        <SearchIcon size={16} className="hub-search-icon" />
                        <label htmlFor="tools-search" className="sr-only">
                            {t.hub.searchLabel}
                        </label>
                        <input
                            id="tools-search"
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t.hub.searchPlaceholder}
                            className="hub-input"
                            autoComplete="off"
                            spellCheck={false}
                        />
                    </div>

                    <div>
                        <span
                            id="hub-filter-label"
                            className="rp-eyebrow"
                        >
                            {t.hub.filterLabel}
                        </span>
                        <div
                            className="hub-tabs"
                            role="group"
                            aria-labelledby="hub-filter-label"
                        >
                            <button
                                type="button"
                                onClick={() => setActiveCategory("all")}
                                aria-pressed={activeCategory === "all"}
                                className={`hub-tab${activeCategory === "all" ? " is-active" : ""}`}
                            >
                                {t.hub.allCategories}
                            </button>
                            {TOOL_CATEGORIES.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setActiveCategory(category)}
                                    aria-pressed={activeCategory === category}
                                    className={`hub-tab${activeCategory === category ? " is-active" : ""}`}
                                >
                                    {t.hub.categories[category]}
                                </button>
                            ))}
                        </div>
                    </div>

                    <p className="hub-count" role="status" aria-live="polite">
                        {t.hub.resultCount
                            .replace("{count}", String(filteredTools.length))
                            .replace("{total}", String(TOOLS.length))}
                    </p>

                    <p className="hub-note">{t.landing.indexNote}</p>
                </aside>

                <section aria-label={t.hub.title} className="min-w-0">
                    {filteredTools.length === 0 ? (
                        <div className="hub-empty" role="status">
                            <p className="hub-empty-title">{t.hub.emptySearch}</p>
                            <p className="hub-empty-body">
                                {t.hub.emptySearchBody}
                            </p>
                            <div className="hub-empty-actions">
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="rp-btn-outline"
                                >
                                    {t.hub.resetFilter}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="hub-list">
                            {filteredTools.map((tool) => {
                                const copy = getToolCopy(tool.id, t);

                                return (
                                    <Link
                                        key={tool.id}
                                        href={tool.href}
                                        className="hub-row"
                                    >
                                        <span
                                            className="hub-row-icon"
                                            aria-hidden="true"
                                        >
                                            <ToolIcon
                                                name={tool.icon}
                                                size={21}
                                            />
                                        </span>
                                        <span className="hub-row-body">
                                            <h2 className="hub-row-title">
                                                {copy.name}
                                            </h2>
                                            <p className="hub-row-desc">
                                                {copy.cardDesc}
                                            </p>
                                            <span className="hub-row-meta">
                                                {t.hub.categories[tool.category]}{" "}
                                                · {copy.shortDesc}
                                            </span>
                                        </span>
                                        <span
                                            className="hub-row-arrow"
                                            aria-hidden="true"
                                        >
                                            <ArrowRightIcon size={16} />
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
