"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";

export default function AboutPage() {
    const { t } = useApp();
    const a = t.about;

    return (
        <div className="lp-wrap">
            <section className="max-w-2xl">
                <div className="rp-eyebrow">{a.eyebrow}</div>
                <h1 className="rp-display">{a.title}</h1>
                <p className="rp-lead">{a.lead}</p>

                <Link href="/tools" className="rp-btn-primary inline-flex items-center">
                    {a.ctaTools}
                </Link>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
                <div className="lp-bento-card lp-bento-peach">
                    <div>
                        <span className="lp-bento-eyebrow">{a.card1Eyebrow}</span>
                        <h2 className="lp-bento-sub">{a.card1Title}</h2>
                        <p className="lp-bento-copy">{a.card1Copy}</p>
                    </div>
                </div>

                <div className="lp-bento-card lp-bento-sand">
                    <div>
                        <span className="lp-bento-eyebrow">{a.card2Eyebrow}</span>
                        <h2 className="lp-bento-sub">{a.card2Title}</h2>
                        <p className="lp-bento-copy">{a.card2Copy}</p>
                    </div>
                </div>

                <div className="lp-bento-card lp-bento-white">
                    <div>
                        <span className="lp-bento-eyebrow">{a.card3Eyebrow}</span>
                        <h2 className="lp-bento-sub">{a.card3Title}</h2>
                        <p className="lp-bento-copy">{a.card3Copy}</p>
                    </div>
                </div>
            </section>
        </div>
    );
}