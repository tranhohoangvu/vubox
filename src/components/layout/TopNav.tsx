"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppProviders";
import { VuBoxMark } from "@/components/layout/VuBoxMark";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { TOOLS, getToolCopy } from "@/tools/registry";
import { useRecentTools } from "@/lib/recent-tools";

function SunIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
    );
}

function MoonIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
    );
}

function HamburgerIcon({ open }: { open: boolean }) {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {open ? (
                <>
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                </>
            ) : (
                <>
                    <path d="M4 7h16" />
                    <path d="M4 12h16" />
                    <path d="M4 17h16" />
                </>
            )}
        </svg>
    );
}

function ClockIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </svg>
    );
}

function RecentToolsMenu() {
    const { t } = useApp();
    const pathname = usePathname();
    const recentIds = useRecentTools();
    // Lưu pathname lúc mở menu: khi đổi trang, menu tự đóng mà không cần effect.
    const [menuPath, setMenuPath] = useState<string | null>(null);
    const open = menuPath === pathname;
    const wrapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) return;

        const handleOutside = (e: MouseEvent) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
                setMenuPath(null);
            }
        };
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setMenuPath(null);
            }
        };

        document.addEventListener("mousedown", handleOutside);
        window.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            window.removeEventListener("keydown", handleKey);
        };
    }, [open]);

    if (recentIds.length === 0) return null;

    const recentTools = recentIds
        .map((id) => TOOLS.find((tool) => tool.id === id))
        .filter((tool): tool is (typeof TOOLS)[number] => Boolean(tool));

    if (recentTools.length === 0) return null;

    return (
        <div ref={wrapRef} className="relative hidden sm:block">
            <button
                type="button"
                onClick={() => setMenuPath(open ? null : pathname)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={t.nav.recentTools}
                title={t.nav.recentTools}
                className="rp-pill-badge !p-2 cursor-pointer"
            >
                <ClockIcon />
            </button>

            {open && (
                <div
                    role="menu"
                    aria-label={t.nav.recentTools}
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                    }}
                    className="rp-recent-menu absolute right-0 top-[calc(100%+8px)] z-50 w-64 rounded-2xl border p-1.5 shadow-lg"
                >
                    <div className="rp-recent-menu-head">{t.nav.recentTools}</div>
                    {recentTools.map((tool) => (
                        <Link
                            key={tool.id}
                            href={tool.href}
                            role="menuitem"
                            onClick={() => setMenuPath(null)}
                            className="rp-recent-item"
                        >
                            <span className="rp-recent-item-icon" aria-hidden="true">
                                <ToolIcon name={tool.icon} size={15} />
                            </span>
                            <span className="min-w-0 truncate">
                                {getToolCopy(tool.id, t).name}
                            </span>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

function useNavItems() {
    const pathname = usePathname();
    const { t } = useApp();

    const isToolsHub = pathname === "/tools";
    const isDashboard = pathname.startsWith("/tools/");

    const items = [
        { id: "home", href: "/", label: t.nav.home, active: pathname === "/" },
        { id: "about", href: "/about", label: t.nav.about, active: pathname === "/about" },
        { id: "tools", href: "/tools", label: t.nav.tools, active: isToolsHub },
        { id: "dashboard", href: "/tools", label: t.nav.dashboard, active: isDashboard },
    ];

    return { items, isDashboard };
}

function CenterNavPill() {
    const { items } = useNavItems();

    return (
        <nav
            aria-label="Primary"
            style={{
                backgroundColor: "var(--color-card-soft)",
                borderColor: "var(--color-sand)",
            }}
            className="inline-flex items-center gap-1 rounded-full border p-1 max-w-full overflow-x-auto"
        >
            {items.map((item) => (
                <Link
                    key={item.id}
                    href={item.href}
                    style={{
                        backgroundColor: item.active ? "var(--color-ember-orange)" : "transparent",
                        color: item.active ? "var(--color-on-accent)" : "var(--color-pewter)",
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] whitespace-nowrap shrink-0 transition ${item.active ? "font-semibold" : "font-medium hover:opacity-80"
                        }`}
                >
                    {item.label}
                </Link>
            ))}
        </nav>
    );
}

function RightActions({
    mobileOpen,
    onToggleMobile,
}: {
    mobileOpen?: boolean;
    onToggleMobile?: () => void;
}) {
    const { theme, toggleTheme, locale, toggleLocale, t } = useApp();
    const themeLabel = theme === "dark" ? t.nav.themeLight : t.nav.themeDark;

    return (
        <div className="flex items-center justify-end gap-2">
            <RecentToolsMenu />

            <button
                type="button"
                onClick={toggleLocale}
                className="rp-pill-badge cursor-pointer"
            >
                {locale.toUpperCase()}
            </button>

            <button
                type="button"
                onClick={toggleTheme}
                aria-label={themeLabel}
                title={themeLabel}
                className="rp-pill-badge !p-2 cursor-pointer"
            >
                {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>

            {onToggleMobile && (
                <div className="sm:hidden">
                    <button
                        type="button"
                        onClick={onToggleMobile}
                        aria-label="Menu"
                        aria-expanded={Boolean(mobileOpen)}
                        className="rp-pill-badge !p-2 cursor-pointer"
                    >
                        <HamburgerIcon open={Boolean(mobileOpen)} />
                    </button>
                </div>
            )}
        </div>
    );
}

function TopNavInner() {
    const pathname = usePathname();
    const { t } = useApp();
    const { items, isDashboard } = useNavItems();
    const recentIds = useRecentTools();
    const recentTools = recentIds
        .map((id) => TOOLS.find((tool) => tool.id === id))
        .filter((tool): tool is (typeof TOOLS)[number] => Boolean(tool));
    const [openPath, setOpenPath] = useState<string | null>(null);
    const mobileOpen = openPath === pathname;
    const headerWrapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!mobileOpen) return;

        const handleOutside = (e: MouseEvent) => {
            if (headerWrapRef.current && !headerWrapRef.current.contains(e.target as Node)) {
                setOpenPath(null);
            }
        };

        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpenPath(null);
            }
        };

        document.addEventListener("mousedown", handleOutside);
        window.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            window.removeEventListener("keydown", handleKey);
        };
    }, [mobileOpen]);

    return (
        <div ref={headerWrapRef} className="relative">
            <div
                className={`rp-nav-inner ${isDashboard ? "is-fluid" : ""} flex sm:grid sm:grid-cols-[1fr_auto_1fr] items-center justify-between min-w-0`}
            >
                <div className="flex items-center min-w-0">
                    <Link href="/" className="rp-brand whitespace-nowrap">
                        <VuBoxMark size={34} />
                        <span>VuBox</span>
                    </Link>
                </div>

                <div className="hidden sm:flex justify-center min-w-0">
                    <CenterNavPill />
                </div>

                <div className="flex justify-end shrink-0">
                    <RightActions
                        mobileOpen={mobileOpen}
                        onToggleMobile={() =>
                            setOpenPath((prev) => (prev === pathname ? null : pathname))
                        }
                    />
                </div>
            </div>

            {mobileOpen && (
                <div
                    style={{
                        backgroundColor: "var(--color-pure-white)",
                        borderColor: "var(--color-sand)",
                    }}
                    className="sm:hidden border-t px-4 py-3 shadow-lg"
                >
                    <nav aria-label="Mobile Primary" className="flex flex-col gap-1.5">
                        {items.map((item) => (
                            <Link
                                key={item.id}
                                href={item.href}
                                onClick={() => setOpenPath(null)}
                                style={{
                                    backgroundColor: item.active
                                        ? "var(--color-ember-orange)"
                                        : "transparent",
                                    color: item.active ? "var(--color-on-accent)" : "var(--color-ink-black)",
                                }}
                                className={`px-3.5 py-2.5 rounded-2xl text-sm transition ${item.active
                                    ? "font-semibold"
                                    : "font-medium hover:bg-[var(--color-warm-canvas)]"
                                    }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    {recentTools.length > 0 && (
                        <div
                            style={{ borderColor: "var(--color-sand)" }}
                            className="mt-3 border-t pt-3"
                        >
                            <div
                                style={{ color: "var(--color-warm-gray)" }}
                                className="px-3.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider"
                            >
                                {t.nav.recentTools}
                            </div>
                            <div className="flex flex-col gap-1">
                                {recentTools.map((tool) => (
                                    <Link
                                        key={tool.id}
                                        href={tool.href}
                                        onClick={() => setOpenPath(null)}
                                        style={{
                                            color: "var(--color-ink-black)",
                                        }}
                                        className="flex items-center gap-2.5 rounded-2xl px-3.5 py-2 text-sm font-medium transition hover:bg-[var(--color-warm-canvas)]"
                                    >
                                        <ToolIcon name={tool.icon} size={16} />
                                        <span className="min-w-0 truncate">
                                            {getToolCopy(tool.id, t).name}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export function TopNav() {
    const { t } = useApp();

    return (
        <header className="rp-nav">
            <a href="#main-content" className="rp-skip-link">
                {t.nav.skipToMain}
            </a>
            <Suspense
                fallback={
                    <div className="rp-nav-inner flex items-center justify-between min-w-0">
                        <Link href="/" className="rp-brand whitespace-nowrap">
                            <VuBoxMark size={34} />
                            <span>VuBox</span>
                        </Link>
                        <div className="hidden sm:block h-8" />
                        <RightActions />
                    </div>
                }
            >
                <TopNavInner />
            </Suspense>
        </header>
    );
}