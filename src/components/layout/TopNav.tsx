"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppProviders";
import { VuBoxMark } from "@/components/layout/VuBoxMark";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { TOOLS, getToolCopy } from "@/tools/registry";
import { useRecentTools } from "@/lib/recent-tools";
import {
    ChevronRightIcon,
    ClockIcon,
    CloseIcon,
    MenuIcon,
    MoonIcon,
    SunIcon,
} from "@/components/icons";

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
        <div ref={wrapRef} className="rp-recent-wrap">
            <button
                type="button"
                onClick={() => setMenuPath(open ? null : pathname)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={t.nav.recentTools}
                title={t.nav.recentTools}
                className="rp-nav-btn cursor-pointer"
            >
                <ClockIcon size={16} />
            </button>

            {open && (
                <div
                    role="menu"
                    aria-label={t.nav.recentTools}
                    className="rp-recent-menu"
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

function PrimaryNav() {
    const { items } = useNavItems();

    return (
        <nav aria-label="Primary" className="rp-nav-links">
            {items.map((item) => (
                <Link
                    key={item.id}
                    href={item.href}
                    aria-current={item.active ? "page" : undefined}
                    className={`rp-nav-link${item.active ? " is-active" : ""}`}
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
        <div className="rp-nav-actions">
            <RecentToolsMenu />

            <button
                type="button"
                onClick={toggleLocale}
                aria-label={t.nav.switchLocale}
                title={t.nav.switchLocale}
                className="rp-nav-btn is-locale cursor-pointer"
            >
                {locale.toUpperCase()}
            </button>

            <button
                type="button"
                onClick={toggleTheme}
                aria-label={themeLabel}
                title={themeLabel}
                className="rp-nav-btn cursor-pointer"
            >
                {theme === "dark" ? <SunIcon size={16} /> : <MoonIcon size={16} />}
            </button>

            {onToggleMobile && (
                <button
                    type="button"
                    onClick={onToggleMobile}
                    aria-label={mobileOpen ? t.nav.closeMenu : t.nav.menu}
                    aria-controls="mobile-nav-panel"
                    aria-expanded={Boolean(mobileOpen)}
                    className="rp-nav-btn rp-mobile-toggle cursor-pointer"
                >
                    {mobileOpen ? <CloseIcon size={17} /> : <MenuIcon size={17} />}
                </button>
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
        <div ref={headerWrapRef} className="rp-nav-wrap">
            <div className={`rp-nav-inner${isDashboard ? " is-fluid" : ""}`}>
                <div className="flex items-center min-w-0">
                    <Link href="/" className="rp-brand">
                        <VuBoxMark size={30} />
                        <span>VuBox</span>
                    </Link>
                </div>

                <div className="rp-nav-center">
                    <PrimaryNav />
                </div>

                <RightActions
                    mobileOpen={mobileOpen}
                    onToggleMobile={() =>
                        setOpenPath((prev) => (prev === pathname ? null : pathname))
                    }
                />
            </div>

            {mobileOpen && (
                <div id="mobile-nav-panel" className="rp-mobile-panel">
                    <nav aria-label="Mobile Primary" className="rp-mobile-nav">
                        {items.map((item) => (
                            <Link
                                key={item.id}
                                href={item.href}
                                onClick={() => setOpenPath(null)}
                                aria-current={item.active ? "page" : undefined}
                                className={`rp-mobile-link${item.active ? " is-active" : ""}`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    {recentTools.length > 0 && (
                        <div className="rp-mobile-section">
                            <div className="rp-mobile-section-title">
                                {t.nav.recentTools}
                            </div>
                            <div className="flex flex-col gap-1">
                                {recentTools.map((tool) => (
                                    <Link
                                        key={tool.id}
                                        href={tool.href}
                                        onClick={() => setOpenPath(null)}
                                        className="rp-mobile-recent-link"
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

                    <Link
                        href="/tools"
                        onClick={() => setOpenPath(null)}
                        className="rp-mobile-all"
                    >
                        <span>{t.footer.allTools}</span>
                        <ChevronRightIcon size={16} />
                    </Link>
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
                    <div className="rp-nav-inner">
                        <div className="flex items-center min-w-0">
                            <Link href="/" className="rp-brand">
                                <VuBoxMark size={30} />
                                <span>VuBox</span>
                            </Link>
                        </div>
                        <div className="rp-nav-center" />
                        <RightActions />
                    </div>
                }
            >
                <TopNavInner />
            </Suspense>
        </header>
    );
}
