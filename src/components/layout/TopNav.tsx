"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppProviders";

function VuBoxMark() {
    return (
        <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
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
            className="inline-flex items-center gap-1 rounded-full border p-1"
        >
            {items.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    style={{
                        backgroundColor: item.active ? "var(--color-ember-orange)" : "transparent",
                        color: item.active ? "#ffffff" : "var(--color-pewter)",
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] transition ${item.active ? "font-semibold" : "font-medium hover:opacity-80"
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
                className="rp-pill-badge cursor-pointer"
            >
                {theme === "dark" ? t.nav.themeLight : t.nav.themeDark}
            </button>
        </div>
    );
}

export function TopNav() {
    return (
        <header className="rp-nav">
            <div className="rp-nav-inner grid grid-cols-[1fr_auto_1fr] items-center">
                <div className="flex items-center">
                    <Link href="/" className="rp-brand">
                        <VuBoxMark />
                        <span>VuBox</span>
                    </Link>
                </div>

                <div className="flex justify-center">
                    <Suspense fallback={<div className="h-8" />}>
                        <CenterNavPill />
                    </Suspense>
                </div>

                <RightActions />
            </div>
        </header>
    );
}