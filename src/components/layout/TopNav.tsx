"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppProviders";

function TopNavActions() {
    const pathname = usePathname();
    const { theme, toggleTheme, locale, toggleLocale, t } = useApp();
    const isInToolsArea = pathname.startsWith("/tools");

    return (
        <div className="flex items-center gap-2.5">
            <Link
                href={isInToolsArea ? "/" : "/tools"}
                className="rp-pill-badge"
            >
                {isInToolsArea ? t.nav.backHome : t.nav.exploreTools}
            </Link>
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
    const { t } = useApp();

    return (
        <header className="rp-nav">
            <div className="rp-nav-inner">
                <Link href="/" className="rp-brand">
                    <span className="rp-brand-dot" />
                    <span>VuBox</span>
                </Link>

                <Suspense fallback={<div className="rp-pill-badge">{t.nav.exploreTools}</div>}>
                    <TopNavActions />
                </Suspense>
            </div>
        </header>
    );
}