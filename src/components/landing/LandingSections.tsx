"use client";

import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import { TOOLS, TOOL_CATEGORIES, getToolCopy } from "@/tools/registry";
import { ToolIcon } from "@/components/tools/ToolIcon";
import { useRecentTools } from "@/lib/recent-tools";
import {
    ArrowRightIcon,
    CheckIcon,
    ChevronDownIcon,
    CodeIcon,
    DownloadIcon,
    FileTextIcon,
    ScissorsIcon,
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

/* ---------- 2. Quick launch ---------- */

export function QuickLaunch() {
    const { t } = useApp();
    const l = t.landing;
    const recentTools = useRecentToolList();

    return (
        <section className="lp-section" aria-labelledby="lp-quick-title">
            <div className="lp-quick-head">
                <h2 id="lp-quick-title" className="lp-quick-title">
                    {l.quickLaunchTitle}
                </h2>
                <Link href="/tools" className="lp-quick-all">
                    {l.quickLaunchAll}
                    <ArrowRightIcon size={14} />
                </Link>
            </div>

            {recentTools.length > 0 && (
                <div
                    className="lp-quick-recent"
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

            <div className="lp-quick-groups">
                {TOOL_CATEGORIES.map((category) => (
                    <div key={category} className="lp-quick-col">
                        <h3 className="lp-quick-col-title">
                            {t.hub.categories[category]}
                        </h3>
                        <div className="lp-quick-links">
                            {TOOLS.filter((tool) => tool.category === category).map(
                                (tool) => (
                                    <Link
                                        key={tool.id}
                                        href={tool.href}
                                        className="lp-quick-link"
                                    >
                                        <ToolIcon name={tool.icon} size={15} />
                                        <span>
                                            {getToolCopy(tool.id, t).name}
                                        </span>
                                    </Link>
                                )
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

/* ---------- 3. Tool index ledger ---------- */

export function ToolIndex() {
    const { t } = useApp();
    const l = t.landing;

    return (
        <section className="lp-section" aria-labelledby="lp-index-title">
            <div className="lp-section-head">
                <h2 id="lp-index-title" className="lp-section-title">
                    {l.indexTitle}
                </h2>
                <p className="lp-section-aside">{l.indexLead}</p>
            </div>

            <div className="lp-index">
                {TOOLS.map((tool) => {
                    const copy = getToolCopy(tool.id, t);

                    return (
                        <Link
                            key={tool.id}
                            href={tool.href}
                            className="lp-index-row"
                        >
                            <span className="lp-index-icon" aria-hidden="true">
                                <ToolIcon name={tool.icon} size={20} />
                            </span>
                            <div className="lp-index-body">
                                <h3 className="lp-index-title">{copy.name}</h3>
                                <p className="lp-index-desc">{copy.cardDesc}</p>
                                <span className="lp-index-meta">
                                    {t.hub.categories[tool.category]}
                                </span>
                            </div>
                            <span className="lp-index-arrow" aria-hidden="true">
                                <ArrowRightIcon size={16} />
                            </span>
                        </Link>
                    );
                })}

                <p className="lp-index-note">{l.indexNote}</p>
            </div>
        </section>
    );
}

/* ---------- 4. How it works ---------- */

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

/* ---------- 5. Under the hood ---------- */

export function UnderTheHood() {
    const { t } = useApp();
    const l = t.landing;

    const specs = [
        { label: l.spec1Label, title: l.spec1Title, text: l.spec1Text },
        { label: l.spec2Label, title: l.spec2Title, text: l.spec2Text },
        { label: l.spec3Label, title: l.spec3Title, text: l.spec3Text },
        { label: l.spec4Label, title: l.spec4Title, text: l.spec4Text },
    ];

    return (
        <section className="lp-section" aria-labelledby="lp-hood-title">
            <div className="lp-hood">
                <div>
                    <h2 id="lp-hood-title" className="lp-hood-title">
                        {l.hoodTitle}
                    </h2>
                    <p className="lp-hood-text">{l.hoodText}</p>
                    <Link href="/about" className="lp-hood-link">
                        {l.hoodLink}
                        <ArrowRightIcon size={14} />
                    </Link>
                </div>

                <dl className="lp-specs">
                    {specs.map((spec) => (
                        <div key={spec.label} className="lp-spec">
                            <dt className="lp-spec-label">{spec.label}</dt>
                            <dd className="lp-spec-body">
                                <span className="lp-spec-title">
                                    {spec.title}
                                </span>
                                <span className="lp-spec-text">{spec.text}</span>
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}

/* ---------- 6. Zero upload statement ---------- */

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

/* ---------- 7. Featured flows ---------- */

function PdfFlowMock({ cutLabel, pagesLabel }: { cutLabel: string; pagesLabel: string }) {
    return (
        <div className="lp-flow-visual" aria-hidden="true">
            <div className="lp-mock-pdf">
                {[1, 2, 3].map((page) => (
                    <div
                        key={page}
                        className={`lp-mock-page${page === 2 ? " is-selected" : ""}`}
                    >
                        <div className="lp-mock-sheet">
                            <span className="lp-mock-line is-title" />
                            <span className="lp-mock-line" />
                            <span className="lp-mock-line is-short" />
                            <span className="lp-mock-line" />
                            <span className="lp-mock-line is-short" />
                        </div>
                        <span className="lp-mock-page-num">#{page}</span>
                    </div>
                ))}
            </div>
            <div className="lp-mock-pdf-foot">
                <span className="lp-mock-pdf-cut">
                    <ScissorsIcon size={13} />
                    {cutLabel}
                </span>
                <span>{pagesLabel}</span>
            </div>
        </div>
    );
}

function ImageFlowMock({ zipLabel }: { zipLabel: string }) {
    const rows = [
        { name: "photo-01.png", thumb: "lp-mock-thumb" },
        { name: "photo-02.png", thumb: "lp-mock-thumb is-alt" },
        { name: "photo-03.png", thumb: "lp-mock-thumb" },
    ];

    return (
        <div className="lp-flow-visual" aria-hidden="true">
            <div className="lp-mock-images">
                {rows.map((row) => (
                    <div key={row.name} className="lp-mock-image-row">
                        <span className={row.thumb} />
                        <span className="lp-mock-image-name">{row.name}</span>
                        <span className="lp-mock-image-size">PNG → WEBP</span>
                    </div>
                ))}
                <div className="lp-mock-zip">
                    <span>{zipLabel}</span>
                    <DownloadIcon size={14} />
                </div>
            </div>
        </div>
    );
}

function DevFlowMock({ chipLabel }: { chipLabel: string }) {
    return (
        <div className="lp-flow-visual" aria-hidden="true">
            <pre className="lp-mock-code">
                <span className="is-muted">{"{"}</span>
                {"\n  "}
                <span className="is-key">&quot;tool&quot;</span>
                <span className="is-muted">: </span>
                <span className="is-str">&quot;VuBox&quot;</span>
                <span className="is-muted">,</span>
                {"\n  "}
                <span className="is-key">&quot;local&quot;</span>
                <span className="is-muted">: </span>
                <span className="is-str">true</span>
                {"\n"}
                <span className="is-muted">{"}"}</span>
            </pre>
            <span className="lp-mock-code-chip">
                <CheckIcon size={12} />
                {chipLabel}
            </span>
        </div>
    );
}

export function FeaturedFlows() {
    const { t } = useApp();
    const l = t.landing;

    return (
        <section className="lp-section" aria-labelledby="lp-flows-title">
            <div className="lp-section-head">
                <h2 id="lp-flows-title" className="lp-section-title">
                    {l.flowsTitle}
                </h2>
                <p className="lp-section-aside">{l.flowsLead}</p>
            </div>

            <div className="lp-flows">
                <article className="lp-flow">
                    <div className="lp-flow-copy">
                        <span className="lp-flow-label">{l.flowPdfLabel}</span>
                        <h3 className="lp-flow-title">{l.flowPdfTitle}</h3>
                        <p className="lp-flow-body">{l.flowPdfBody}</p>
                        <Link href="/tools/pdf-tools" className="lp-flow-link">
                            {l.flowPdfLink}
                            <ArrowRightIcon size={14} />
                        </Link>
                    </div>
                    <PdfFlowMock
                        cutLabel={l.flowPdfMockCut}
                        pagesLabel={l.flowPdfMockPages}
                    />
                </article>

                <article className="lp-flow is-reversed">
                    <div className="lp-flow-copy">
                        <span className="lp-flow-label">{l.flowImageLabel}</span>
                        <h3 className="lp-flow-title">{l.flowImageTitle}</h3>
                        <p className="lp-flow-body">{l.flowImageBody}</p>
                        <Link
                            href="/tools/image-converter"
                            className="lp-flow-link"
                        >
                            {l.flowImageLink}
                            <ArrowRightIcon size={14} />
                        </Link>
                    </div>
                    <ImageFlowMock zipLabel={l.flowImageZip} />
                </article>

                <article className="lp-flow">
                    <div className="lp-flow-copy">
                        <span className="lp-flow-label">{l.flowDevLabel}</span>
                        <h3 className="lp-flow-title">{l.flowDevTitle}</h3>
                        <p className="lp-flow-body">{l.flowDevBody}</p>
                        <Link href="/tools/json" className="lp-flow-link">
                            {l.flowDevLink}
                            <ArrowRightIcon size={14} />
                        </Link>
                    </div>
                    <DevFlowMock chipLabel={l.flowDevMockChip} />
                </article>
            </div>
        </section>
    );
}

/* ---------- 8a. FAQ ---------- */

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

/* ---------- 8b. Closing CTA ---------- */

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
