"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import { VuBoxMark } from "@/components/layout/VuBoxMark";
import { ShieldIcon } from "@/components/icons";
import { TOOLS, getToolCopy } from "@/tools/registry";

export function Footer() {
    const { t } = useApp();

    return (
        <footer className="rp-footer">
            <div className="rp-footer-inner">
                <div className="rp-footer-brand">
                    <Link href="/" className="rp-brand">
                        <VuBoxMark size={26} />
                        <span>VuBox</span>
                    </Link>
                    <p className="rp-footer-tagline">{t.footer.tagline}</p>
                    <span className="rp-footer-version mt-3">
                        <ShieldIcon size={14} />
                        {t.footer.localNote}
                    </span>
                </div>

                <div className="rp-footer-col">
                    <h2 className="rp-footer-title">{t.footer.colTools}</h2>
                    <ul className="rp-footer-links">
                        {TOOLS.map((tool) => (
                            <li key={tool.id}>
                                <Link href={tool.href} className="rp-footer-link">
                                    {getToolCopy(tool.id, t).name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="rp-footer-col">
                    <h2 className="rp-footer-title">{t.footer.colInfo}</h2>
                    <div className="rp-footer-info">
                        <Link href="/about" className="rp-footer-link">
                            {t.footer.about}
                        </Link>
                        <Link href="/tools" className="rp-footer-link">
                            {t.footer.allTools}
                        </Link>
                        <Link href="/#how-it-works" className="rp-footer-link">
                            {t.footer.howItWorks}
                        </Link>
                        <Link href="/#faq" className="rp-footer-link">
                            {t.footer.faq}
                        </Link>
                    </div>
                </div>
            </div>

            <div className="rp-footer-base">
                <span>{t.footer.copyright}</span>
                <span>{t.footer.version}</span>
            </div>
        </footer>
    );
}
