"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useApp } from "@/context/AppProviders";
import { generatePasswordBatch } from "./password-engine";

const emptySubscribe = () => () => {};

export function PasswordTool() {
    const { t } = useApp();
    const p = t.passwordWorkspace;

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
    const [nonce, setNonce] = useState<number>(0);
    const [notice, setNotice] = useState("");

    const passwords = useMemo(() => {
        if (!isClient) return [];
        void nonce;
        return generatePasswordBatch(length, count, {
            upper,
            lower,
            numbers,
            symbols,
        });
    }, [isClient, length, count, upper, lower, numbers, symbols, nonce]);

    function regenerate() {
        if (!upper && !lower && !numbers && !symbols) return;
        setNonce((prev) => prev + 1);
    }

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2000);
    }

    async function handleCopyOne(pw: string) {
        try {
            await navigator.clipboard.writeText(pw);
            flashNotice(p.copiedOneNotice);
        } catch {
            flashNotice(p.copyUnsupportedNotice);
        }
    }

    async function handleCopyAll() {
        if (passwords.length === 0) return;
        try {
            await navigator.clipboard.writeText(passwords.join("\n"));
            flashNotice(
                passwords.length > 1
                    ? p.copiedManyNotice.replace("{count}", String(passwords.length))
                    : p.copiedOneNotice
            );
        } catch {
            flashNotice(p.copyUnsupportedNotice);
        }
    }

    const noCharsetSelected = !upper && !lower && !numbers && !symbols;

    return (
        <div>
            <div className="rp-eyebrow">{p.eyebrow}</div>
            <h1 className="rp-display">{p.title}</h1>
            <p className="rp-lead">{p.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label htmlFor="pw-length" className="rp-label !mb-0">
                                {p.lengthLabel}
                            </label>
                            <span
                                style={{ color: "var(--color-ink-black)" }}
                                className="text-xs font-semibold"
                            >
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
                            className="w-full cursor-pointer"
                            style={{ accentColor: "var(--color-ember-orange)" }}
                        />
                    </div>

                    <div>
                        <span className="rp-label">{p.charsetLabel}</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {[
                                { label: p.optUpper, checked: upper, setter: setUpper },
                                { label: p.optLower, checked: lower, setter: setLower },
                                { label: p.optNumbers, checked: numbers, setter: setNumbers },
                                { label: p.optSymbols, checked: symbols, setter: setSymbols },
                            ].map((opt) => (
                                <label
                                    key={opt.label}
                                    style={{
                                        backgroundColor: "var(--color-warm-canvas)",
                                        borderColor: "var(--color-sand)",
                                        color: "var(--color-ink-black)",
                                    }}
                                    className="flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs font-medium cursor-pointer select-none"
                                >
                                    <input
                                        type="checkbox"
                                        checked={opt.checked}
                                        onChange={(e) => opt.setter(e.target.checked)}
                                        className="h-4 w-4 rounded cursor-pointer"
                                        style={{ accentColor: "var(--color-ember-orange)" }}
                                    />
                                    <span>{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <span className="rp-label">{p.countLabel}</span>
                        <div className="rp-chips">
                            {[1, 5, 10].map((n) => (
                                <button
                                    key={n}
                                    type="button"
                                    onClick={() => setCount(n)}
                                    className={`rp-chip ${count === n ? "is-active" : ""}`}
                                >
                                    {p.countItem.replace("{count}", String(n))}
                                </button>
                            ))}
                        </div>
                    </div>

                    {noCharsetSelected && (
                        <p
                            style={{ color: "var(--color-burnt-rust)" }}
                            className="text-xs font-medium"
                        >
                            {p.noCharsetError}
                        </p>
                    )}

                    <button
                        type="button"
                        disabled={noCharsetSelected}
                        onClick={regenerate}
                        className="rp-btn-primary w-full"
                    >
                        {p.regenerateBtn}
                    </button>
                </div>

                <div className="flex flex-col gap-4 min-w-0">
                    <aside className="rp-note-card !mt-0 !p-5" aria-label={p.noteAriaLabel}>
                        <h2 className="rp-note-title !mb-2">{p.noteTitle}</h2>
                        <ul className="rp-note-list !gap-1.5 !text-xs">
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

                    <div className="rp-card-coral">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                                {p.resultTitle}
                            </span>
                            <span className="text-xs font-medium opacity-80">
                                {passwords.length > 0
                                    ? p.charsUnit.replace("{count}", String(length))
                                    : p.statusEmpty}
                            </span>
                        </div>

                        <div className="rp-preview-frame !h-60 !items-stretch !justify-start !p-3">
                            {passwords.length > 0 ? (
                                <div className="w-full h-full overflow-y-auto flex flex-col gap-2">
                                    {passwords.map((pw, idx) => (
                                        <div
                                            key={`${idx}-${pw}`}
                                            style={{
                                                backgroundColor: "var(--color-warm-canvas)",
                                                borderColor: "var(--color-sand)",
                                            }}
                                            className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2"
                                        >
                                            <code
                                                style={{ color: "var(--color-ink-black)" }}
                                                className="text-xs font-mono break-all select-all"
                                            >
                                                {pw}
                                            </code>
                                            <button
                                                type="button"
                                                onClick={() => handleCopyOne(pw)}
                                                className="rp-chip !py-1 !px-2.5 !text-[11px] shrink-0"
                                            >
                                                {p.copyOneBtn}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <span
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-xs text-center"
                                    >
                                        {p.emptyOutput}
                                    </span>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            disabled={passwords.length === 0}
                            onClick={handleCopyAll}
                            className="rp-btn-primary w-full"
                        >
                            {passwords.length > 1
                                ? p.copyAllBtn.replace("{count}", String(passwords.length))
                                : p.copySingleBtn}
                        </button>

                        {notice && (
                            <p className="mt-3 text-center text-xs font-semibold">{notice}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
