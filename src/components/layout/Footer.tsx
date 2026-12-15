"use client";

import { useApp } from "@/context/AppProviders";

export function Footer() {
    const { t } = useApp();

    return (
        <footer className="rp-footer">
            <div className="rp-footer-inner items-center">
                <span>{t.footer.tagline}</span>

                <div
                    style={{ color: "var(--color-warm-gray)" }}
                    className="flex items-center gap-2.5 text-xs"
                >
                    <span
                        style={{
                            backgroundColor: "var(--color-pure-white)",
                            borderColor: "var(--color-sand)",
                            color: "var(--color-pewter)",
                        }}
                        className="px-2.5 py-0.5 rounded-full border font-medium"
                    >
                        {t.footer.version}
                    </span>
                    <span>·</span>
                    <span>{t.footer.copyright}</span>
                </div>
            </div>
        </footer>
    );
}