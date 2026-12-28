"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import { ArrowRightIcon } from "@/components/icons";
import { HeroPlayground } from "./HeroPlayground";
import {
    ClosingCta,
    FaqSection,
    FeaturedFlows,
    HowItWorks,
    QuickLaunch,
    ToolIndex,
    UnderTheHood,
    ZeroStatement,
} from "./LandingSections";

export function LandingView() {
    const { t } = useApp();
    const l = t.landing;

    return (
        <main className="lp-wrap">
            {/* 1. Hero — the workbench */}
            <section className="lp-hero" aria-labelledby="lp-hero-title">
                <div className="lp-hero-copy">
                    <p className="lp-kicker">{l.kicker}</p>

                    <h1 id="lp-hero-title" className="lp-hero-title">
                        {l.titleLine1}
                        <br />
                        {l.titleLine2}{" "}
                        <span className="lp-title-mark">{l.titleAccent}</span>
                    </h1>

                    <p className="lp-hero-lead">{l.subtitle}</p>

                    <div className="lp-cta-row">
                        <Link href="/tools" className="rp-btn-primary">
                            {l.ctaPrimary}
                            <ArrowRightIcon size={16} />
                        </Link>
                        <Link href="#how-it-works" className="rp-btn-outline">
                            {l.ctaSecondary}
                        </Link>
                    </div>

                    <p className="lp-pledges">
                        <span className="lp-pledge">{l.pledge1}</span>
                        <span className="lp-pledge">{l.pledge2}</span>
                        <span className="lp-pledge">{l.pledge3}</span>
                    </p>
                </div>

                <HeroPlayground />
            </section>

            {/* 2. Quick launch */}
            <QuickLaunch />

            {/* 3. Tool index ledger */}
            <ToolIndex />

            {/* 4. How it works */}
            <HowItWorks />

            {/* 5. Under the hood */}
            <UnderTheHood />

            {/* 6. Zero upload statement */}
            <ZeroStatement />

            {/* 7. Featured flows */}
            <FeaturedFlows />

            {/* 8. FAQ + closing CTA */}
            <FaqSection />
            <ClosingCta />
        </main>
    );
}
