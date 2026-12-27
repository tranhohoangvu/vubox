"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useApp } from "@/context/AppProviders";
import { ResultPanel } from "@/components/ui/ResultPanel";
import { useToast } from "@/hooks/useToast";
import { CopyIcon } from "@/components/icons";
import {
    calculatePasswordEntropy,
    generatePasswordBatch,
} from "./password-engine";

const emptySubscribe = () => () => {};

export function PasswordTool() {
    const { t } = useApp();
    const p = t.passwordWorkspace;
    const { notice, showToast } = useToast();

    const isClient = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
    const [length, setLength] = useState<number>(16);
    const [count, setCount] = useState<number>(1);
    const [upper, setUpper] = useState<boolean>(true);
    const [lower, setLower] = useState<boolean>(true);
    const [numbers, setNumbers] = useState<boolean>(true);
    const [symbols, setSymbols] = useState<boolean>(true);
    const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);
    const [nonce, setNonce] = useState<number>(0);

    const options = {
        upper,
        lower,
        numbers,
        symbols,
        excludeAmbiguous,
    };

    const passwords = useMemo(() => {
        if (!isClient) return [];
        void nonce;
        return generatePasswordBatch(length, count, {
            upper,
            lower,
            numbers,
            symbols,
            excludeAmbiguous,
        });
    }, [isClient, length, count, upper, lower, numbers, symbols, excludeAmbiguous, nonce]);

    const entropy = calculatePasswordEntropy(length, options);

    function regenerate() {
        if (!upper && !lower && !numbers && !symbols) return;
        setNonce((prev) => prev + 1);
    }

    async function handleCopyOne(pw: string) {
        try {
            await navigator.clipboard.writeText(pw);
            showToast(p.copiedOneNotice);
        } catch {
            showToast(p.copyUnsupportedNotice);
        }
    }

    async function handleCopyAll() {
        if (passwords.length === 0) return;
        try {
            await navigator.clipboard.writeText(passwords.join("\n"));
            showToast(
                passwords.length > 1
                    ? p.copiedManyNotice.replace("{count}", String(passwords.length))
                    : p.copiedOneNotice
            );
        } catch {
            showToast(p.copyUnsupportedNotice);
        }
    }

    const noCharsetSelected = !upper && !lower && !numbers && !symbols;

    let strengthLabel: string = p.statusEmpty;
    let strengthColor: string = "var(--error)";
    if (!noCharsetSelected) {
        if (entropy < 40) {
            strengthLabel = p.strengthWeak;
            strengthColor = "var(--error)";
        } else if (entropy < 60) {
            strengthLabel = p.strengthFair;
            strengthColor = "var(--warning)";
        } else if (entropy < 80) {
            strengthLabel = p.strengthStrong;
            strengthColor = "var(--info)";
        } else {
            strengthLabel = p.strengthVeryStrong;
            strengthColor = "var(--success)";
        }
    }
    const strengthPercent = noCharsetSelected
        ? 0
        : Math.max(4, Math.min(100, Math.round((entropy / 120) * 100)));

    const charsetOptions: {
        label: string;
        checked: boolean;
        setter: (value: boolean) => void;
        full?: boolean;
    }[] = [
        { label: p.optUpper, checked: upper, setter: setUpper },
        { label: p.optLower, checked: lower, setter: setLower },
        { label: p.optNumbers, checked: numbers, setter: setNumbers },
        { label: p.optSymbols, checked: symbols, setter: setSymbols },
        {
            label: p.optExcludeAmbiguous,
            checked: excludeAmbiguous,
            setter: setExcludeAmbiguous,
            full: true,
        },
    ];

    return (
        <div>
            <div className="rp-eyebrow">{p.eyebrow}</div>
            <h1 className="rp-display">{p.title}</h1>
            <p className="rp-lead">{p.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="rp-range-row">
                            <label htmlFor="pw-length" className="rp-label">
                                {p.lengthLabel}
                            </label>
                            <span className="rp-range-value">
                                {p.charsUnit.replace("{count}", String(length))}
                            </span>
                        </div>
                        <input
                            id="pw-length"
                            type="range"
                            min={6}
                            max={64}
                            value={length}
                            onChange={(e) => setLength(Number(e.target.value))}
                            className="rp-range"
                        />
                    </div>

                    <div>
                        <span className="rp-label">{p.charsetLabel}</span>
                        <div className="rp-check-grid">
                            {charsetOptions.map((opt) => (
                                <label
                                    key={opt.label}
                                    className={`rp-check${opt.full ? " is-full" : ""}`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={opt.checked}
                                        onChange={(e) => opt.setter(e.target.checked)}
                                        className="rp-check-input"
                                    />
                                    <span>{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="rp-entropy-head">
                            <span className="rp-label">{p.entropyLabel}</span>
                            <span
                                className="rp-entropy-status"
                                style={{ color: strengthColor }}
                            >
                                {noCharsetSelected
                                    ? p.statusEmpty
                                    : `${strengthLabel} · ${p.entropyBits.replace(
                                          "{bits}",
                                          String(Math.round(entropy))
                                      )}`}
                            </span>
                        </div>
                        <div
                            role="meter"
                            aria-label={p.entropyLabel}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={strengthPercent}
                            className="rp-entropy-track"
                        >
                            <div
                                className="rp-entropy-fill"
                                style={{
                                    width: `${strengthPercent}%`,
                                    backgroundColor: strengthColor,
                                }}
                            />
                        </div>
                    </div>

                    <div>
                        <span className="rp-label">{p.countLabel}</span>
                        <div className="rp-chips">
                            {[1, 5, 10].map((n) => (
                                <button
                                    key={n}
                                    type="button"
                                    aria-pressed={count === n}
                                    onClick={() => setCount(n)}
                                    className={`rp-chip ${count === n ? "is-active" : ""}`}
                                >
                                    {p.countItem.replace("{count}", String(n))}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={noCharsetSelected}
                        onClick={regenerate}
                        className="rp-btn-primary w-full"
                    >
                        {p.regenerateBtn}
                    </button>
                </div>

                <ResultPanel
                    title={p.resultTitle}
                    meta={
                        passwords.length > 0
                            ? p.charsUnit.replace("{count}", String(length))
                            : p.statusEmpty
                    }
                    error={noCharsetSelected ? p.noCharsetError : null}
                    notice={notice}
                >
                    <div className="rp-preview-frame">
                        {passwords.length > 0 ? (
                            <div className="rp-pw-list">
                                {passwords.map((pw, idx) => (
                                    <div key={`${idx}-${pw}`} className="rp-pw-row">
                                        <code className="rp-pw-code">{pw}</code>
                                        <button
                                            type="button"
                                            onClick={() => handleCopyOne(pw)}
                                            className="rp-icon-btn is-sm"
                                            aria-label={p.copyOneBtn}
                                            title={p.copyOneBtn}
                                        >
                                            <CopyIcon size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <span className="rp-preview-empty">{p.emptyOutput}</span>
                        )}
                    </div>

                    <button
                        type="button"
                        disabled={passwords.length === 0}
                        onClick={handleCopyAll}
                        className="rp-btn-primary w-full"
                    >
                        <CopyIcon size={15} />
                        {passwords.length > 1
                            ? p.copyAllBtn.replace("{count}", String(passwords.length))
                            : p.copySingleBtn}
                    </button>
                </ResultPanel>
            </div>

            <aside className="rp-note-card" aria-label={p.noteAriaLabel}>
                <h2 className="rp-note-title">{p.noteTitle}</h2>
                <ul className="rp-note-list">
                    <li>
                        <strong>{p.note1Lead}</strong> {p.note1Body}
                    </li>
                    <li>
                        <strong>{p.note2Lead}</strong> {p.note2Body}
                    </li>
                    <li>
                        <strong>{p.note3Lead}</strong> {p.note3Body}
                    </li>
                </ul>
            </aside>
        </div>
    );
}
