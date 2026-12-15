"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";

export function LandingView() {
    const { t } = useApp();

    return (
        <main className="lp-wrap">
            <section className="lp-hero">
                <div className="lp-hero-left">
                    <div className="lp-kicker">
                        <span className="lp-kicker-dot" />
                        <span>{t.landing.kicker}</span>
                    </div>

                    <h1 className="lp-title">
                        {t.landing.titleLine1}
                        <br />
                        <span className="lp-title-muted">{t.landing.titleLine2}</span>
                    </h1>

                    <p className="lp-desc">{t.landing.desc}</p>

                    <div className="lp-cta-group">
                        <Link href="/tools" className="rp-btn-primary">
                            {t.landing.ctaPrimary}
                        </Link>
                        <a href="#overview" className="rp-btn-outline">
                            {t.landing.ctaSecondary}
                        </a>
                    </div>
                </div>

                <div className="lp-dark-stage">
                    <div className="lp-dark-top">
                        <span className="text-xs font-medium text-neutral-300">
                            VuBox Runtime
                        </span>
                        <span className="lp-dark-badge">{t.landing.previewBadge}</span>
                    </div>

                    <div className="lp-dark-body">
                        <div className="lp-mock-panel">
                            <div className="lp-mock-line">
                                <span className="lp-mock-key">{t.landing.previewStatusKey}</span>
                                <span className="lp-mock-val">{t.landing.previewStatusVal}</span>
                            </div>
                            <div className="lp-mock-line">
                                <span className="lp-mock-key">{t.landing.previewSpeedKey}</span>
                                <span className="lp-mock-val">{t.landing.previewSpeedVal}</span>
                            </div>
                            <div className="lp-mock-line">
                                <span className="lp-mock-key">{t.landing.previewStorageKey}</span>
                                <span className="lp-mock-accent">{t.landing.previewStorageVal}</span>
                            </div>
                        </div>

                        <div className="lp-dark-footer">
                            <span className="lp-dark-hint">{t.landing.previewHint}</span>
                            <Link href="/tools" className="lp-dark-launch">
                                {t.landing.previewLaunch}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <section id="overview" className="lp-bento-section">
                <div className="lp-bento-grid">
                    <Link
                        href="/tools"
                        className="lp-bento-card lp-bento-peach lp-span-2"
                    >
                        <div>
                            <span className="lp-bento-eyebrow">{t.landing.bento1Eyebrow}</span>
                            <h2 className="lp-bento-heading">{t.landing.bento1Title}</h2>
                            <p className="lp-bento-copy">{t.landing.bento1Copy}</p>
                        </div>
                        <div className="lp-bento-action">{t.landing.bento1Action}</div>
                    </Link>

                    <div className="lp-bento-card lp-bento-white">
                        <div>
                            <span className="lp-bento-eyebrow">{t.landing.bento2Eyebrow}</span>
                            <h3 className="lp-bento-sub">{t.landing.bento2Title}</h3>
                            <p className="lp-bento-copy">{t.landing.bento2Copy}</p>
                        </div>
                        <div className="lp-bento-tag">{t.landing.bento2Tag}</div>
                    </div>

                    <div className="lp-bento-card lp-bento-white">
                        <div>
                            <span className="lp-bento-eyebrow">{t.landing.bento3Eyebrow}</span>
                            <h3 className="lp-bento-sub">{t.landing.bento3Title}</h3>
                            <p className="lp-bento-copy">{t.landing.bento3Copy}</p>
                        </div>
                        <div className="lp-bento-tag">{t.landing.bento3Tag}</div>
                    </div>
                </div>
            </section>
        </main>
    );
}