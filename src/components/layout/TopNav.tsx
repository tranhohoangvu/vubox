"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppProviders";

function VuBoxMark() {
    return (
        <svg
            width="34"
            height="34"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
        >
            <rect x="3" y="4" width="18" height="16" rx="5" fill="#ff764c" />
            <path
                d="M8.2 9.5L12 15.2L15.8 9.5"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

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
    const { items, isDashboard } = useNavItems();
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
                        <VuBoxMark />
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
                </div>
            )}
        </div>
    );
}

export function TopNav() {
    return (
        <header className="rp-nav">
            <Suspense
                fallback={
                    <div className="rp-nav-inner flex items-center justify-between min-w-0">
                        <Link href="/" className="rp-brand whitespace-nowrap">
                            <VuBoxMark />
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