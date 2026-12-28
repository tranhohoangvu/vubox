"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import { ArrowRightIcon, ShieldIcon } from "@/components/icons";

export default function AboutPage() {
    const { t } = useApp();
    const a = t.about;

    const principles = [
        {
            label: a.card1Eyebrow,
            title: a.card1Title,
            body: a.card1Copy,
        },
        {
            label: a.card2Eyebrow,
            title: a.card2Title,
            body: a.card2Copy,
        },
        {
            label: a.card3Eyebrow,
            title: a.card3Title,
            body: a.card3Copy,
        },
    ];

    const specs = [
        { label: a.spec1Label, title: a.spec1Title, text: a.spec1Text },
        { label: a.spec2Label, title: a.spec2Title, text: a.spec2Text },
        { label: a.spec3Label, title: a.spec3Title, text: a.spec3Text },
        { label: a.spec4Label, title: a.spec4Title, text: a.spec4Text },
    ];

    const colophon = [
        { label: a.colophonFontLabel, value: a.colophonFontValue },
        { label: a.colophonStackLabel, value: a.colophonStackValue },
        { label: a.colophonIconLabel, value: a.colophonIconValue },
        { label: a.colophonStorageLabel, value: a.colophonStorageValue },
        { label: a.colophonVersionLabel, value: a.colophonVersionValue },
    ];

    return (
        <main className="about-wrap">
            <header className="about-hero">
                <div>
                    <h1 className="about-title">{a.title}</h1>
                    <div className="about-hero-actions">
                        <Link href="/tools" className="rp-btn-primary">
                            {a.ctaTools}
                            <ArrowRightIcon size={16} />
                        </Link>
                        <Link href="/#how-it-works" className="rp-btn-outline">
                            {a.ctaHow}
                        </Link>
                    </div>
                </div>
                <p className="about-lead">{a.lead}</p>
            </header>

            <section
                className="about-section"
                aria-labelledby="about-principles-title"
            >
                <h2
                    id="about-principles-title"
                    className="about-section-title"
                >
                    {a.principlesTitle}
                </h2>
                <div className="about-principles">
                    {principles.map((principle) => (
                        <div
                            key={principle.label}
                            className="about-principle"
                        >
                            <span className="about-principle-label">
                                {principle.label}
                            </span>
                            <h3 className="about-principle-title">
                                {principle.title}
                            </h3>
                            <p className="about-principle-body">
                                {principle.body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <section
                className="about-section"
                aria-labelledby="about-arch-title"
            >
                <h2 id="about-arch-title" className="about-section-title">
                    {a.architectureTitle}
                </h2>
                <p className="about-arch-lead">{a.architectureLead}</p>

                <div
                    className="about-diagram"
                    role="group"
                    aria-label={a.diagramAria}
                >
                    <div className="about-arch-flow">
                        <div className="about-arch-node">
                            <span className="about-arch-node-label">
                                {a.nodeBrowserLabel}
                            </span>
                            <h3 className="about-arch-node-title">
                                {a.nodeBrowserTitle}
                            </h3>
                            <p className="about-arch-node-body">
                                {a.nodeBrowserBody}
                            </p>
                        </div>
                        <span className="about-arch-link" aria-hidden="true">
                            <ArrowRightIcon size={18} />
                        </span>
                        <div className="about-arch-node is-accent">
                            <span className="about-arch-node-label">
                                {a.nodeEngineLabel}
                            </span>
                            <h3 className="about-arch-node-title">
                                {a.nodeEngineTitle}
                            </h3>
                            <p className="about-arch-node-body">
                                {a.nodeEngineBody}
                            </p>
                        </div>
                        <span className="about-arch-link" aria-hidden="true">
                            <ArrowRightIcon size={18} />
                        </span>
                        <div className="about-arch-node">
                            <span className="about-arch-node-label">
                                {a.nodeOutputLabel}
                            </span>
                            <h3 className="about-arch-node-title">
                                {a.nodeOutputTitle}
                            </h3>
                            <p className="about-arch-node-body">
                                {a.nodeOutputBody}
                            </p>
                        </div>
                    </div>
                    <p className="about-arch-noserver">
                        <ShieldIcon size={15} />
                        {a.archNoServer}
                    </p>
                </div>
            </section>

            <section
                className="about-section"
                aria-labelledby="about-hood-title"
            >
                <h2 id="about-hood-title" className="about-section-title">
                    {a.hoodTitle}
                </h2>
                <p className="about-arch-lead">{a.hoodLead}</p>

                <dl className="about-specs">
                    {specs.map((spec) => (
                        <div key={spec.label} className="about-spec">
                            <dt className="about-spec-label">{spec.label}</dt>
                            <dd className="about-spec-body">
                                <span className="about-spec-title">
                                    {spec.title}
                                </span>
                                <span className="about-spec-text">
                                    {spec.text}
                                </span>
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section
                className="about-section"
                aria-labelledby="about-colophon-title"
            >
                <h2
                    id="about-colophon-title"
                    className="about-section-title"
                >
                    {a.colophonTitle}
                </h2>
                <dl className="about-colophon">
                    {colophon.map((row) => (
                        <div key={row.label} className="about-colophon-row">
                            <dt className="about-colophon-label">
                                {row.label}
                            </dt>
                            <dd className="about-colophon-value">{row.value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section
                className="about-close"
                aria-labelledby="about-close-title"
            >
                <h2 id="about-close-title" className="about-close-title">
                    {a.closeTitle}
                </h2>
                <Link href="/tools" className="rp-btn-primary">
                    {a.closeCta}
                    <ArrowRightIcon size={16} />
                </Link>
            </section>
        </main>
    );
}
