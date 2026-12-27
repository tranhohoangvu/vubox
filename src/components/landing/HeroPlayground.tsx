"use client";

import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useApp } from "@/context/AppProviders";
import {
    formatJson,
    minifyJson,
    SAMPLE_JSON,
    validateJson,
} from "@/tools/json/json-engine";
import { computeTextStats } from "@/tools/text/text-engine";
import {
    calculatePasswordEntropy,
    generatePasswordBatch,
    type PasswordOptions,
} from "@/tools/password/password-engine";
import {
    ArrowRightIcon,
    CheckIcon,
    CodeIcon,
    CopyIcon,
    RotateCwIcon,
} from "@/components/icons";

type BenchTab = "json" | "text" | "password" | "qr";

const TAB_ORDER: BenchTab[] = ["json", "text", "password", "qr"];

const TAB_HREFS: Record<BenchTab, string> = {
    json: "/tools/json",
    text: "/tools/text",
    password: "/tools/password",
    qr: "/tools/qr",
};

const PASSWORD_OPTIONS: PasswordOptions = {
    upper: true,
    lower: true,
    numbers: true,
    symbols: true,
};

const PASSWORD_LENGTH = 16;
const PASSWORD_COUNT = 2;

const QR_FG = "#171411";
const QR_BG = "#ffffff";
const QR_LINK_SAMPLE = "https://example.com";

type QrEngineModule = typeof import("@/tools/qr/qr-engine");

const emptySubscribe = () => () => {};

export function HeroPlayground() {
    const { t } = useApp();
    const p = t.landing.playground;

    const [tab, setTab] = useState<BenchTab>("json");
    const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

    /* ---------- Copy feedback (shared) ---------- */
    const [copied, setCopied] = useState<string | null>(null);
    const copyTimerRef = useRef<number | null>(null);

    const copyValue = useCallback(async (value: string, key: string) => {
        if (!value) return;
        try {
            await navigator.clipboard.writeText(value);
            setCopied(key);
            if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
            copyTimerRef.current = window.setTimeout(() => {
                setCopied((current) => (current === key ? null : current));
            }, 1600);
        } catch {
            /* Clipboard may be unavailable (permissions / insecure context). */
        }
    }, []);

    /* ---------- JSON ---------- */
    const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
    const [jsonOutput, setJsonOutput] = useState("");
    const [jsonError, setJsonError] = useState<string | null>(null);

    const jsonValidation = useMemo(() => validateJson(jsonInput), [jsonInput]);

    function handleJsonInput(value: string) {
        setJsonInput(value);
        setJsonOutput("");
        setJsonError(null);
    }

    function runJson(mode: "format" | "minify") {
        const result =
            mode === "format" ? formatJson(jsonInput, 2) : minifyJson(jsonInput);
        if (result.ok) {
            setJsonOutput(result.value);
            setJsonError(null);
        } else {
            setJsonOutput("");
            setJsonError(result.error || p.jsonEmpty);
        }
    }

    /* ---------- Text ---------- */
    const [textValue, setTextValue] = useState("");
    const textStats = useMemo(() => computeTextStats(textValue), [textValue]);

    /* ---------- Password ---------- */
    const isClient = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
    const [pwNonce, setPwNonce] = useState(0);
    const passwords = useMemo(() => {
        if (!isClient) return [];
        void pwNonce;
        return generatePasswordBatch(
            PASSWORD_LENGTH,
            PASSWORD_COUNT,
            PASSWORD_OPTIONS
        );
    }, [isClient, pwNonce]);
    const entropy = Math.round(
        calculatePasswordEntropy(PASSWORD_LENGTH, PASSWORD_OPTIONS)
    );

    /* ---------- QR (lazy-loaded engine) ---------- */
    const [qrInput, setQrInput] = useState(QR_LINK_SAMPLE);
    const qrInputRef = useRef(QR_LINK_SAMPLE);
    const qrEngineRef = useRef<QrEngineModule | null>(null);
    const qrLoadingModuleRef = useRef(false);
    const qrSeqRef = useRef(0);
    const qrTimerRef = useRef<number | null>(null);
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [qrError, setQrError] = useState<string | null>(null);
    const [qrBusy, setQrBusy] = useState(false);

    const generateQr = useCallback(
        async (raw: string) => {
            const engine = qrEngineRef.current;
            if (!engine) return;

            const seq = ++qrSeqRef.current;
            const trimmed = raw.trim();

            if (!trimmed || !engine.normalizeAndValidateUrl(trimmed).valid) {
                setQrDataUrl(null);
                setQrError(null);
                setQrBusy(false);
                return;
            }

            setQrBusy(true);
            try {
                const result = await engine.generateQrOutputs({
                    mode: "url",
                    rawValue: trimmed,
                    fgColor: QR_FG,
                    bgColor: QR_BG,
                    size: 512,
                });
                if (seq !== qrSeqRef.current) return;
                if (result) {
                    setQrDataUrl(result.pngDataUrl);
                    setQrError(null);
                } else {
                    setQrDataUrl(null);
                    setQrError(p.qrError);
                }
            } catch {
                if (seq === qrSeqRef.current) {
                    setQrDataUrl(null);
                    setQrError(p.qrError);
                }
            } finally {
                if (seq === qrSeqRef.current) setQrBusy(false);
            }
        },
        [p.qrError]
    );

    const ensureQrEngine = useCallback(() => {
        if (qrEngineRef.current || qrLoadingModuleRef.current) return;
        qrLoadingModuleRef.current = true;
        import("@/tools/qr/qr-engine")
            .then((engine) => {
                qrEngineRef.current = engine;
                return generateQr(qrInputRef.current);
            })
            .catch(() => {
                qrLoadingModuleRef.current = false;
                setQrError(p.qrError);
            });
    }, [generateQr, p.qrError]);

    function selectTab(next: BenchTab) {
        setTab(next);
        if (next === "qr") ensureQrEngine();
    }

    function handleTabKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
        const current = TAB_ORDER.indexOf(tab);
        let nextIndex = current;

        if (event.key === "ArrowRight") nextIndex = (current + 1) % TAB_ORDER.length;
        else if (event.key === "ArrowLeft")
            nextIndex = (current - 1 + TAB_ORDER.length) % TAB_ORDER.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = TAB_ORDER.length - 1;
        else return;

        event.preventDefault();
        const next = TAB_ORDER[nextIndex];
        selectTab(next);
        tabRefs.current[nextIndex]?.focus();
    }

    function handleQrInput(value: string) {
        setQrInput(value);
        qrInputRef.current = value;
        if (qrTimerRef.current) window.clearTimeout(qrTimerRef.current);

        if (!value.trim()) {
            qrSeqRef.current += 1;
            setQrDataUrl(null);
            setQrError(null);
            setQrBusy(false);
            return;
        }

        qrTimerRef.current = window.setTimeout(() => {
            void generateQr(value);
        }, 180);
    }

    useEffect(() => {
        return () => {
            if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
            if (qrTimerRef.current) window.clearTimeout(qrTimerRef.current);
        };
    }, []);

    const tabs: { id: BenchTab; label: string }[] = [
        { id: "json", label: p.tabJson },
        { id: "text", label: p.tabText },
        { id: "password", label: p.tabPassword },
        { id: "qr", label: p.tabQr },
    ];

    return (
        <div className="lp-bench" role="region" aria-label={p.ariaLabel}>
            <div className="lp-bench-head">
                <span className="lp-bench-title">
                    <span className="lp-bench-live" aria-hidden="true" />
                    {p.title}
                </span>
                <span className="lp-bench-badge">{p.badge}</span>
            </div>

            <div
                className="lp-bench-tabs"
                role="tablist"
                aria-label={p.tabsLabel}
                onKeyDown={handleTabKeyDown}
            >
                {tabs.map((item, index) => (
                    <button
                        key={item.id}
                        ref={(el) => {
                            tabRefs.current[index] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`bench-tab-${item.id}`}
                        aria-selected={tab === item.id}
                        aria-controls="hero-bench-panel"
                        tabIndex={tab === item.id ? 0 : -1}
                        className="lp-bench-tab"
                        onClick={() => selectTab(item.id)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <div
                id="hero-bench-panel"
                role="tabpanel"
                aria-labelledby={`bench-tab-${tab}`}
                className="lp-bench-body"
            >
                {tab === "json" && (
                    <>
                        <div>
                            <label htmlFor="bench-json" className="lp-bench-label">
                                {p.jsonLabel}
                            </label>
                            <textarea
                                id="bench-json"
                                className="lp-bench-textarea is-code"
                                value={jsonInput}
                                onChange={(e) => handleJsonInput(e.target.value)}
                                placeholder={p.jsonPlaceholder}
                                spellCheck={false}
                                autoCapitalize="off"
                                autoCorrect="off"
                            />
                        </div>

                        <div className="lp-bench-actions">
                            <button
                                type="button"
                                className="lp-bench-btn is-primary"
                                onClick={() => runJson("format")}
                            >
                                <CodeIcon size={14} />
                                {p.jsonFormat}
                            </button>
                            <button
                                type="button"
                                className="lp-bench-btn"
                                onClick={() => runJson("minify")}
                            >
                                {p.jsonMinify}
                            </button>
                            {jsonValidation.status === "valid" && (
                                <span className="lp-bench-ok" role="status">
                                    <CheckIcon size={13} />
                                    {p.jsonValid}
                                </span>
                            )}
                            {jsonOutput && (
                                <button
                                    type="button"
                                    className="lp-bench-btn lp-bench-spacer"
                                    onClick={() => copyValue(jsonOutput, "json")}
                                >
                                    {copied === "json" ? (
                                        <CheckIcon size={13} />
                                    ) : (
                                        <CopyIcon size={13} />
                                    )}
                                    {copied === "json" ? p.copied : p.copy}
                                </button>
                            )}
                        </div>

                        {jsonError && (
                            <p role="alert" className="lp-bench-error">
                                {jsonError}
                            </p>
                        )}

                        <div className="lp-bench-output" aria-live="polite">
                            {jsonOutput ? (
                                <pre className="lp-bench-output-pre">
                                    {jsonOutput}
                                </pre>
                            ) : (
                                <span className="lp-bench-placeholder">
                                    {p.jsonEmpty}
                                </span>
                            )}
                        </div>
                    </>
                )}

                {tab === "text" && (
                    <>
                        <div>
                            <label htmlFor="bench-text" className="lp-bench-label">
                                {p.textLabel}
                            </label>
                            <textarea
                                id="bench-text"
                                className="lp-bench-textarea is-text"
                                value={textValue}
                                onChange={(e) => setTextValue(e.target.value)}
                                placeholder={p.textPlaceholder || p.textSample}
                            />
                        </div>

                        <div className="lp-stats" role="status" aria-live="polite">
                            <div className="lp-stat">
                                <span className="lp-stat-label">{p.textWords}</span>
                                <span className="lp-stat-value">
                                    {textStats.words.toLocaleString()}
                                </span>
                            </div>
                            <div className="lp-stat">
                                <span className="lp-stat-label">{p.textChars}</span>
                                <span className="lp-stat-value">
                                    {textStats.charsWithSpaces.toLocaleString()}
                                </span>
                            </div>
                            <div className="lp-stat">
                                <span className="lp-stat-label">
                                    {p.textSentences}
                                </span>
                                <span className="lp-stat-value">
                                    {textStats.sentences.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </>
                )}

                {tab === "password" && (
                    <>
                        <span className="lp-bench-label">
                            {p.passwordLabel}
                        </span>

                        <div className="lp-pw-list" aria-live="polite">
                            {passwords.map((pw, index) => {
                                const key = `pw-${index}`;
                                return (
                                    <div key={key} className="lp-pw-row">
                                        <code className="lp-pw-code">{pw}</code>
                                        <button
                                            type="button"
                                            className="rp-icon-btn is-sm"
                                            aria-label={`${p.copy} ${index + 1}`}
                                            title={p.copy}
                                            onClick={() => copyValue(pw, key)}
                                        >
                                            {copied === key ? (
                                                <CheckIcon size={14} />
                                            ) : (
                                                <CopyIcon size={14} />
                                            )}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="lp-pw-meta">
                            <span className="lp-pw-entropy">
                                {p.passwordEntropy.replace(
                                    "{bits}",
                                    String(entropy)
                                )}
                            </span>
                            <button
                                type="button"
                                className="lp-bench-btn"
                                onClick={() =>
                                    setPwNonce((prev) => prev + 1)
                                }
                            >
                                <RotateCwIcon size={13} />
                                {p.passwordGenerate}
                            </button>
                        </div>

                        <p className="lp-pw-note">{p.passwordNote}</p>
                    </>
                )}

                {tab === "qr" && (
                    <>
                        <div>
                            <label htmlFor="bench-qr" className="lp-bench-label">
                                {p.qrLabel}
                            </label>
                            <input
                                id="bench-qr"
                                type="url"
                                inputMode="url"
                                className="rp-input"
                                value={qrInput}
                                onChange={(e) => handleQrInput(e.target.value)}
                                placeholder={p.qrPlaceholder}
                                spellCheck={false}
                                autoCapitalize="off"
                                autoCorrect="off"
                            />
                        </div>

                        <div className="lp-qr-stage" aria-live="polite">
                            {qrDataUrl ? (
                                <div className="lp-qr-frame">
                                    {/* eslint-disable-next-line @next/next/no-img-element -- data URL rendered locally */}
                                    <img
                                        src={qrDataUrl}
                                        alt={`QR · ${qrInput}`}
                                        width={136}
                                        height={136}
                                    />
                                </div>
                            ) : (
                                <div className="lp-qr-placeholder">
                                    {qrBusy
                                        ? p.qrLoading
                                        : qrError ?? p.qrEmpty}
                                </div>
                            )}
                            <p className="lp-qr-caption">{p.qrCaption}</p>
                        </div>
                    </>
                )}
            </div>

            <div className="lp-bench-foot">
                <p className="lp-bench-note">{p.note}</p>
                <Link href={TAB_HREFS[tab]} className="lp-bench-link">
                    {p.openFull}
                    <ArrowRightIcon size={14} />
                </Link>
            </div>
        </div>
    );
}
