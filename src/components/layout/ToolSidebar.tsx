"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/context/AppProviders";
import { TOOLS, getToolCopy, type ToolId } from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { AppSelect } from "@/components/ui/AppSelect";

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

            <div className="block min-[921px]:hidden min-w-0">
                <AppSelect
                    id="mobile-tool-select"
                    ariaLabel={t.hub.sidebarTitle}
                    value={activeTool.href}
                    options={selectOptions}
                    onChange={(href) => router.push(href)}
                />
            </div>

            <nav
                aria-label={t.hub.sidebarTitle}
                className="hidden min-[921px]:flex min-[921px]:flex-col min-[921px]:gap-1.5"
            >
                {TOOLS.map((tool) => {
                    const isActive =
                        pathname === tool.href || pathname.startsWith(`${tool.href}/`);
                    const copy = getToolCopy(tool.id as ToolId, t);

                    return (
                        <Link
                            key={tool.id}
                            href={tool.href}
                            aria-current={isActive ? "page" : undefined}
                            className={`rp-tool-btn min-w-0 ${isActive ? "is-active" : ""}`}
                        >
                            <span className="rp-tool-icon-box shrink-0" aria-hidden="true">
                                <ToolIcon name={tool.icon} />
                            </span>

                            <span className="rp-tool-meta min-w-0 flex-1">
                                <span className="rp-tool-btn-title truncate">{copy.name}</span>
                                <span className="rp-tool-btn-sub truncate">{copy.shortDesc}</span>
                            </span>

                            <span className="rp-tool-chevron shrink-0" aria-hidden="true">
                                ›
                            </span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}