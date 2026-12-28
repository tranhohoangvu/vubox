"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import { TOOLS, TOOL_CATEGORIES, getToolCopy } from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { useRecentTools } from "@/lib/recent-tools";
import {
    ArrowRightIcon,
    ChevronDownIcon,
    CodeIcon,
    DownloadIcon,
    FileTextIcon,
    ShieldIcon,
} from "@/components/icons";

function useRecentToolList() {
    const { t } = useApp();
    const recentIds = useRecentTools();

    return recentIds
        .map((id) => TOOLS.find((tool) => tool.id === id))
        .filter((tool): tool is (typeof TOOLS)[number] => Boolean(tool))
        .map((tool) => ({
            tool,
            name: getToolCopy(tool.id, t).name,
        }));
}

/* ---------- 2. Tool picker ---------- */

export function ToolPicker() {
    const { t } = useApp();
    const l = t.landing;
    const recentTools = useRecentToolList();

    return (
        <section className="lp-section" aria-labelledby="lp-picker-title">
            <div className="lp-section-head">
                <h2 id="lp-picker-title" className="lp-section-title">
                    {l.indexTitle}
                </h2>
                <div className="lp-picker-side">
                    <p className="lp-section-aside">{l.indexLead}</p>
                    <Link href="/tools" className="lp-picker-all">
                        {l.quickLaunchAll}
                        <ArrowRightIcon size={14} />
                    </Link>
                </div>
            </div>

            {recentTools.length > 0 && (
                <div
                    className="lp-recent-box"
                    role="group"
                    aria-label={l.quickLaunchRecent}
                >
                    <span className="lp-recent-label">
                        {l.quickLaunchRecent}
                    </span>
                    <div className="lp-recent-list">
                        {recentTools.map(({ tool, name }) => (
                            <Link
                                key={tool.id}
                                href={tool.href}
                                className="lp-recent-item"
                            >
                                <ToolIcon name={tool.icon} size={15} />
                                <span>{name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <div className="lp-picker-groups">
                {TOOL_CATEGORIES.map((category) => (
                    <div key={category} className="lp-picker-col">
                        <h3 className="lp-picker-col-title">
                            {t.hub.categories[category]}
                        </h3>
                        <div className="lp-picker-links">
                            {TOOLS.filter(
                                (tool) => tool.category === category
                            ).map((tool) => {
                                const copy = getToolCopy(tool.id, t);

                                return (
                                    <Link
                                        key={tool.id}
                                        href={tool.href}
                                        className="lp-picker-link"
                                    >
                                        <span
                                            className="lp-picker-icon"
                                            aria-hidden="true"
                                        >
                                            <ToolIcon
                                                name={tool.icon}
                                                size={17}
                                            />
                                        </span>
                                        <span className="lp-picker-text">
                                            <span className="lp-picker-name">
                                                {copy.name}
                                            </span>
                                            <span className="lp-picker-desc">
                                                {copy.shortDesc}
                                            </span>
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <p className="lp-picker-note">{l.indexNote}</p>
        </section>
    );
}

/* ---------- 3. How it works ---------- */

export function HowItWorks() {
    const { t } = useApp();
    const l = t.landing;

    const steps = [
        { label: l.step1Label, title: l.step1Title, body: l.step1Body },
        { label: l.step2Label, title: l.step2Title, body: l.step2Body },
        { label: l.step3Label, title: l.step3Title, body: l.step3Body },
    ];

    return (
        <section
            id="how-it-works"
            className="lp-section"
            aria-labelledby="lp-how-title"
        >
            <div className="lp-section-head">
                <h2 id="lp-how-title" className="lp-section-title">
                    {l.howTitle}
                </h2>
                <p className="lp-section-aside">{l.howLead}</p>
            </div>

            <div className="lp-steps">
                {steps.map((step, index) => (
                    <div key={step.title} className="lp-step">
                        <span className="lp-step-label">
                            <span className="lp-step-num" aria-hidden="true">
                                {index + 1}
                            </span>
                            {step.label}
                        </span>
                        <h3 className="lp-step-title">{step.title}</h3>
                        <p className="lp-step-body">{step.body}</p>
                    </div>
                ))}
            </div>

            <div className="lp-boundary">
                <span className="lp-boundary-head">{l.boundaryHead}</span>
                <div className="lp-boundary-flow">
                    <span className="lp-boundary-node">
                        <FileTextIcon size={14} />
                        {l.boundaryBrowser}
                    </span>
                    <span className="lp-boundary-sep" aria-hidden="true">
                        <ArrowRightIcon size={14} />
                    </span>
                    <span className="lp-boundary-node">
                        <CodeIcon size={14} />
                        {l.boundaryEngine}
                    </span>
                    <span className="lp-boundary-sep" aria-hidden="true">
                        <ArrowRightIcon size={14} />
                    </span>
                    <span className="lp-boundary-node">
                        <DownloadIcon size={14} />
                        {l.boundaryOutput}
                    </span>
                </div>
                <span className="lp-boundary-noserver">
                    <ShieldIcon size={15} />
                    {l.boundaryServer}
                </span>
            </div>
        </section>
    );
}

/* ---------- 4. Zero upload statement ---------- */

export function ZeroStatement() {
    const { t } = useApp();
    const l = t.landing;

    return (
        <section className="lp-section" aria-labelledby="lp-zero-title">
            <div className="lp-zero">
                <h2 id="lp-zero-title" className="lp-zero-quote">
                    {l.zeroQuote}
                </h2>
                <div>
                    <p className="lp-zero-body">{l.zeroBody}</p>
                    <p className="lp-zero-storage">
                        {l.zeroStorage}
                        <code className="lp-zero-keys">{l.zeroKeys}</code>
                    </p>
                    <Link href="/about" className="lp-zero-link">
                        {l.zeroLink}
                        <ArrowRightIcon size={14} />
                    </Link>
                </div>
            </div>
        </section>
    );
}

/* ---------- 5. Featured flows ---------- */

export function FeaturedFlows() {
    const { t } = useApp();
    const l = t.landing;

    const flows = [
        {
            label: l.flowPdfLabel,
            title: l.flowPdfTitle,
            body: l.flowPdfBody,
            linkLabel: l.flowPdfLink,
            href: "/tools/pdf-tools",
        },
        {
            label: l.flowImageLabel,
            title: l.flowImageTitle,
            body: l.flowImageBody,
            linkLabel: l.flowImageLink,
            href: "/tools/image-converter",
        },
        {
            label: l.flowDevLabel,
            title: l.flowDevTitle,
            body: l.flowDevBody,
            linkLabel: l.flowDevLink,
            href: "/tools/json",
        },
    ];

    return (
        <section className="lp-section" aria-labelledby="lp-flows-title">
            <div className="lp-section-head">
                <h2 id="lp-flows-title" className="lp-section-title">
                    {l.flowsTitle}
                </h2>
                <p className="lp-section-aside">{l.flowsLead}</p>
            </div>

            <div className="lp-flows">
                {flows.map((flow) => (
                    <article key={flow.href} className="lp-flow">
                        <span className="lp-flow-label">{flow.label}</span>
                        <h3 className="lp-flow-title">{flow.title}</h3>
                        <p className="lp-flow-body">{flow.body}</p>
                        <Link href={flow.href} className="lp-flow-link">
                            {flow.linkLabel}
                            <ArrowRightIcon size={14} />
                        </Link>
                    </article>
                ))}
            </div>
        </section>
    );
}

/* ---------- 6a. FAQ ---------- */

export function FaqSection() {
    const { t } = useApp();
    const l = t.landing;

    const faqs = [
        { q: l.faqQ1, a: l.faqA1 },
        { q: l.faqQ2, a: l.faqA2 },
        { q: l.faqQ3, a: l.faqA3 },
        { q: l.faqQ4, a: l.faqA4 },
        { q: l.faqQ5, a: l.faqA5 },
    ];

    return (
        <section id="faq" className="lp-section" aria-labelledby="lp-faq-title">
            <div className="lp-faq">
                <div>
                    <h2 id="lp-faq-title" className="lp-faq-title">
                        {l.faqTitle}
                    </h2>
                    <p className="lp-faq-lead">{l.faqLead}</p>
                </div>

                <div className="lp-faq-list">
                    {faqs.map((faq) => (
                        <details key={faq.q} className="lp-faq-item">
                            <summary className="lp-faq-q">
                                <span>{faq.q}</span>
                                <ChevronDownIcon
                                    size={18}
                                    className="lp-faq-icon"
                                />
                            </summary>
                            <p className="lp-faq-a">{faq.a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ---------- 6b. Closing CTA ---------- */

export function ClosingCta() {
    const { t } = useApp();
    const l = t.landing;
    const recentTools = useRecentToolList();

    return (
        <section className="lp-close" aria-labelledby="lp-close-title">
            <div className="lp-close-copy">
                <h2 id="lp-close-title" className="lp-close-title">
                    {l.closeTitle}
                </h2>
                <p className="lp-close-lead">{l.closeLead}</p>
            </div>

            <div className="lp-close-side">
                <div className="lp-close-actions">
                    <Link href="/tools" className="rp-btn-primary">
                        {l.closePrimary}
                        <ArrowRightIcon size={16} />
                    </Link>
                </div>

                {recentTools.length > 0 && (
                    <div className="lp-close-recent">
                        <span>{l.closeRecentPrefix}</span>
                        {recentTools.map(({ tool, name }) => (
                            <Link key={tool.id} href={tool.href}>
                                {name}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
