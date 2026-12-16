"use client";

import { Suspense } from "react";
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

function CenterNavPill() {
    const pathname = usePathname();
    const { t } = useApp();

    const items = [
        { href: "/", label: t.nav.home, active: pathname === "/" },
        { href: "/about", label: t.nav.about, active: pathname === "/about" },
        { href: "/tools", label: t.nav.tools, active: pathname.startsWith("/tools") },
    ];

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
                    key={item.href}
                    href={item.href}
                    style={{
                        backgroundColor: item.active ? "var(--color-ember-orange)" : "transparent",
                        color: item.active ? "#ffffff" : "var(--color-pewter)",
                    }}
                    className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] whitespace-nowrap shrink-0 transition ${item.active ? "font-semibold" : "font-medium hover:opacity-80"
                        }`}
                >
                    {item.label}
                </Link>
            ))}
        </nav>
    );
}

function RightActions() {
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
        </div>
    );
}

export function TopNav() {
    return (
        <header className="rp-nav">
            <div className="rp-nav-inner flex flex-wrap sm:grid sm:grid-cols-[1fr_auto_1fr] items-center justify-between min-w-0">
                <div className="flex items-center min-w-0">
                    <Link href="/" className="rp-brand whitespace-nowrap">
                        <VuBoxMark />
                        <span>VuBox</span>
                    </Link>
                </div>

                <div className="order-3 sm:order-2 w-full sm:w-auto flex justify-center min-w-0">
                    <Suspense fallback={<div className="h-8" />}>
                        <CenterNavPill />
                    </Suspense>
                </div>

                <div className="order-2 sm:order-3 flex justify-end shrink-0">
                    <RightActions />
                </div>
            </div>
        </header>
    );
}