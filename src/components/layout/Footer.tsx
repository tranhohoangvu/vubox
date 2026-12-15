"use client";

import { useApp } from "@/context/AppProviders";

export function Footer() {
    const { t } = useApp();

    return (
        <footer className="rp-footer">
            <div className="rp-footer-inner">
                <span>{t.footer.tagline}</span>
                <span>Next.js · TypeScript</span>
            </div>
        </footer>
    );
}