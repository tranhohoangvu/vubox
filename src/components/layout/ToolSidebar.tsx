"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppProviders";
import {
    TOOLS,
    TOOL_CATEGORIES,
    getToolCopy,
    type ToolId,
} from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { AppSelect } from "@/components/ui/AppSelect";
import { ChevronRightIcon } from "@/components/icons";

export function ToolSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { t } = useApp();

    const activeTool =
        TOOLS.find(
            (tool) => pathname === tool.href || pathname.startsWith(`${tool.href}/`)
        ) ?? TOOLS[0];

    const selectOptions = TOOLS.map((tool) => {
        const copy = getToolCopy(tool.id as ToolId, t);
        return {
            value: tool.href,
            label: copy.name,
            sublabel: copy.shortDesc,
        };
    });

    return (
        <aside
            aria-label={t.hub.sidebarTitle}
            className="rp-sidebar w-full min-w-0 max-w-full"
        >
            <div className="rp-sidebar-header min-w-0">
                <span className="rp-sidebar-eyebrow truncate">{t.hub.sidebarTitle}</span>
                <span className="rp-sidebar-count shrink-0">{TOOLS.length}</span>
            </div>

            <div className="rp-sidebar-mobile min-w-0">
                <AppSelect
                    id="mobile-tool-select"
                    ariaLabel={t.hub.sidebarTitle}
                    value={activeTool.href}
                    options={selectOptions}
                    onChange={(href) => router.push(href)}
                />
            </div>

            <nav aria-label={t.hub.sidebarTitle} className="rp-sidebar-nav">
                {TOOL_CATEGORIES.map((category) => (
                    <div key={category} className="rp-sidebar-group">
                        <span className="rp-sidebar-group-label">
                            {t.hub.categories[category]}
                        </span>
                        {TOOLS.filter((tool) => tool.category === category).map((tool) => {
                            const isActive =
                                pathname === tool.href ||
                                pathname.startsWith(`${tool.href}/`);
                            const copy = getToolCopy(tool.id, t);

                            return (
                                <Link
                                    key={tool.id}
                                    href={tool.href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`rp-tool-btn min-w-0${isActive ? " is-active" : ""}`}
                                >
                                    <span className="rp-tool-icon-box shrink-0" aria-hidden="true">
                                        <ToolIcon name={tool.icon} size={18} />
                                    </span>

                                    <span className="rp-tool-meta min-w-0 flex-1">
                                        <span className="rp-tool-btn-title truncate">
                                            {copy.name}
                                        </span>
                                        <span className="rp-tool-btn-sub truncate">
                                            {copy.shortDesc}
                                        </span>
                                    </span>

                                    <span className="rp-tool-chevron shrink-0" aria-hidden="true">
                                        <ChevronRightIcon size={14} />
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>
        </aside>
    );
}
