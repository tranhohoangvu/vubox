"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppProviders";
import { TOOLS, getToolCopy, type ToolId } from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";

export function ToolSidebar() {
    const pathname = usePathname();
    const { t } = useApp();

    return (
        <aside className="rp-sidebar" aria-label={t.hub.sidebarTitle}>
            <div className="rp-sidebar-header">
                <span className="rp-sidebar-eyebrow">{t.hub.sidebarTitle}</span>
                <span className="rp-sidebar-count">{TOOLS.length}</span>
            </div>

            <nav className="rp-tool-list">
                {TOOLS.map((tool) => {
                    const isActive =
                        pathname === tool.href || pathname.startsWith(`${tool.href}/`);
                    const copy = getToolCopy(tool.id as ToolId, t);

                    return (
                        <Link
                            key={tool.id}
                            href={tool.href}
                            aria-current={isActive ? "page" : undefined}
                            className={`rp-tool-btn ${isActive ? "is-active" : ""}`}
                        >
                            <span className="rp-tool-icon-box" aria-hidden="true">
                                <ToolIcon name={tool.icon} />
                            </span>

                            <span className="rp-tool-meta">
                                <span className="rp-tool-btn-title">{copy.name}</span>
                                <span className="rp-tool-btn-sub">{copy.shortDesc}</span>
                            </span>

                            <span className="rp-tool-chevron" aria-hidden="true">
                                ›
                            </span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}