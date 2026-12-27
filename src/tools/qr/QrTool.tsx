"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppProviders";
import {
    generateQrOutputs,
    normalizeAndValidateUrl,
    QrMode,
    WifiEncryption,
} from "./qr-engine";
import { AppSelect } from "@/components/ui/AppSelect";

const SIZES = [512, 1024, 2048];

export function QrTool() {
    const { t } = useApp();
    const q = t.qrWorkspace;

    const codeColors = [
        { name: q.colorBlack, value: "#0e0e0f" },
        { name: q.colorCoral, value: "#e25d33" },
    ];

    const bgColors = [
        { name: q.colorWhite, value: "#ffffff" },
        { name: q.colorCream, value: "#faf6f1" },
    ];

    const [mode, setMode] = useState<QrMode>("url");
    const [input, setInput] = useState("");
    const [ssid, setSsid] = useState("");
    const [wifiPassword, setWifiPassword] = useState("");
    const [encryption, setEncryption] = useState<WifiEncryption>("WPA");
    const [wifiHidden, setWifiHidden] = useState(false);

    const [fgColor, setFgColor] = useState("#0e0e0f");
    const [bgColor, setBgColor] = useState("#ffffff");
    const [size, setSize] = useState<number>(512);
    const [notice, setNotice] = useState("");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const [qrData, setQrData] = useState<{
        formattedValue: string;
        pngDataUrl: string;
        svgString: string;
    } | null>(null);

    const urlCheck =
        mode === "url" && input.trim().length > 0
            ? normalizeAndValidateUrl(input)
            : { valid: true, normalizedUrl: "" };

    useEffect(() => {
        let active = true;
        const timer = window.setTimeout(() => {
            generateQrOutputs({
                mode,
                rawValue: input,
                wifi: {
                    ssid,
                    password: wifiPassword,
                    encryption,
                    hidden: wifiHidden,
                },
                fgColor,
                bgColor,
                size,
            })
                .then((res) => {
                    if (!active) return;
                    setQrData(res);
                    setErrorMsg(null);
                })
                .catch(() => {
                    if (!active) return;
                    setQrData(null);
                    setErrorMsg(q.generateError);
                });
        }, 120);

        return () => {
            active = false;
            window.clearTimeout(timer);
        };
    }, [mode, input, ssid, wifiPassword, encryption, wifiHidden, fgColor, bgColor, size, q.generateError]);

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2200);
    }

    function resetColors() {
        setFgColor("#0e0e0f");
        setBgColor("#ffffff");
    }

    const isDefaultColors =
        fgColor.toLowerCase() === "#0e0e0f" &&
        bgColor.toLowerCase() === "#ffffff";

    function download(format: "png" | "svg") {
        if (!qrData) return;
        if (format === "png") {
            const a = document.createElement("a");
            a.href = qrData.pngDataUrl;
            a.download = `vubox-qr-${size}px.png`;
            a.click();
        } else {
            const blob = new Blob([qrData.svgString], {
                type: "image/svg+xml;charset=utf-8",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "vubox-qr.svg";
            a.click();
            URL.revokeObjectURL(url);
        }
        flashNotice(q.downloadedNotice.replace("{format}", format.toUpperCase()));
    }

    async function copyImage() {
        if (!qrData?.pngDataUrl) return;
        try {
            const res = await fetch(qrData.pngDataUrl);
            const blob = await res.blob();
            await navigator.clipboard.write([
                new ClipboardItem({ [blob.type]: blob }),
            ]);
            flashNotice(q.copiedNotice);
        } catch {
            flashNotice(q.copyUnsupportedNotice);
        }
    }

    return (
        <div>
            <div className="rp-eyebrow">{q.eyebrow}</div>
            <h1 className="rp-display">{q.title}</h1>
            <p className="rp-lead">{q.lead}</p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <span className="rp-label">{q.typeLabel}</span>
                        <div className="rp-seg">
                            <button
                                type="button"
                                onClick={() => setMode("url")}
                                className={`rp-seg-btn ${mode === "url" ? "is-active" : ""}`}
                            >
                                {q.modeUrl}
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode("text")}
                                className={`rp-seg-btn ${mode === "text" ? "is-active" : ""}`}
                            >
                                {q.modeText}
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode("wifi")}
                                className={`rp-seg-btn ${mode === "wifi" ? "is-active" : ""}`}
                            >
                                {q.modeWifi}
                            </button>
                        </div>
                    </div>

                    {mode === "wifi" ? (
                        <div className="rp-stack">
                            <div>
                                <label htmlFor="qr-wifi-ssid" className="rp-label">{q.ssidLabel}</label>
                                <input
                                    id="qr-wifi-ssid"
                                    type="text"
                                    value={ssid}
                                    onChange={(e) => setSsid(e.target.value)}
                                    placeholder={q.ssidPlaceholder}
                                    className="rp-input"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="min-w-0">
                                    <label htmlFor="qr-wifi-security" className="rp-label">{q.securityLabel}</label>
                                    <AppSelect
                                        id="qr-wifi-security"
                                        ariaLabel={q.securityLabel}
                                        value={encryption}
                                        onChange={(val) => setEncryption(val as WifiEncryption)}
                                        options={[
                                            { value: "WPA", label: q.secWpa },
                                            { value: "WEP", label: q.secWep },
                                            { value: "nopass", label: q.secNone },
                                        ]}
                                    />
                                </div>

                                {encryption !== "nopass" && (
                                    <div>
                                        <label htmlFor="qr-wifi-password" className="rp-label">{q.passwordLabel}</label>
                                        <input
                                            id="qr-wifi-password"
                                            type="text"
                                            value={wifiPassword}
                                            onChange={(e) => setWifiPassword(e.target.value)}
                                            placeholder={q.passwordPlaceholder}
                                            className="rp-input"
                                        />
                                    </div>
                                )}
                            </div>

                            <label
                                htmlFor="qr-wifi-hidden"
                                style={{ color: "var(--color-charcoal)" }}
                                className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none"
                            >
                                <input
                                    id="qr-wifi-hidden"
                                    type="checkbox"
                                    checked={wifiHidden}
                                    onChange={(e) => setWifiHidden(e.target.checked)}
                                    className="h-4 w-4 rounded cursor-pointer"
                                    style={{ accentColor: "var(--color-ember-orange)" }}
                                />
                                <span>{q.hiddenNetworkLabel}</span>
                            </label>
                        </div>
                    ) : (
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label htmlFor="qr-main-input" className="rp-label !mb-0">
                                    {mode === "url" ? q.urlFieldLabel : q.textFieldLabel}
                                </label>
                                {input && (
                                    <button
                                        type="button"
                                        onClick={() => setInput("")}
                                        style={{ color: "var(--color-warm-gray)" }}
                                        className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
                                    >
                                        {q.clearBtn}
                                    </button>
                                )}
                            </div>
                            <input
                                id="qr-main-input"
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={
                                    mode === "url" ? q.urlPlaceholder : q.textPlaceholder
                                }
                                className="rp-input"
                            />
                            {mode === "url" && input.trim().length > 0 && !urlCheck.valid && (
                                <p
                                    role="alert"
                                    style={{ color: "var(--color-burnt-rust)" }}
                                    className="mt-2 text-xs"
                                >
                                    {q.invalidUrl}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Màu sắc: phân cấp rõ mục cha và hai mục con */}
                    <div className="rp-stack !gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rp-label !mb-0">{q.colorsLabel}</span>
                            <button
                                type="button"
                                onClick={resetColors}
                                disabled={isDefaultColors}
                                style={{ color: "var(--color-pewter)" }}
                                className="text-xs font-medium underline cursor-pointer bg-transparent border-0 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline"
                            >
                                {q.resetColors}
                            </button>
                        </div>

                        <div
                            style={{ borderColor: "var(--color-sand)" }}
                            className="pl-3.5 border-l space-y-3.5"
                        >
                            <div>
                                <span
                                    style={{ color: "var(--color-pewter)" }}
                                    className="rp-label text-xs"
                                >
                                    {q.fgLabel}
                                </span>
                                <div className="rp-chips items-center">
                                    {codeColors.map((c) => {
                                        const active =
                                            fgColor.toLowerCase() === c.value.toLowerCase();
                                        return (
                                            <button
                                                key={c.name}
                                                type="button"
                                                onClick={() => setFgColor(c.value)}
                                                className={`rp-chip ${active ? "is-active" : ""}`}
                                            >
                                                <span
                                                    className="rp-chip-dot"
                                                    style={{ backgroundColor: c.value }}
                                                />
                                                <span>{c.name}</span>
                                            </button>
                                        );
                                    })}

                                    <label htmlFor="qr-fg-color" className="rp-chip cursor-pointer">
                                        <span
                                            className="rp-chip-dot"
                                            style={{ backgroundColor: fgColor }}
                                        />
                                        <span>{q.customColor}</span>
                                        <input
                                            id="qr-fg-color"
                                            type="color"
                                            value={fgColor}
                                            onChange={(e) => setFgColor(e.target.value)}
                                            className="sr-only"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div>
                                <span
                                    style={{ color: "var(--color-pewter)" }}
                                    className="rp-label text-xs"
                                >
                                    {q.bgLabel}
                                </span>
                                <div className="rp-chips items-center">
                                    {bgColors.map((b) => {
                                        const active =
                                            bgColor.toLowerCase() === b.value.toLowerCase();
                                        return (
                                            <button
                                                key={b.name}
                                                type="button"
                                                onClick={() => setBgColor(b.value)}
                                                className={`rp-chip ${active ? "is-active" : ""}`}
                                            >
                                                <span
                                                    className="rp-chip-dot"
                                                    style={{ backgroundColor: b.value }}
                                                />
                                                <span>{b.name}</span>
                                            </button>
                                        );
                                    })}

                                    <label htmlFor="qr-bg-color" className="rp-chip cursor-pointer">
                                        <span
                                            className="rp-chip-dot"
                                            style={{ backgroundColor: bgColor }}
                                        />
                                        <span>{q.customColor}</span>
                                        <input
                                            id="qr-bg-color"
                                            type="color"
                                            value={bgColor}
                                            onChange={(e) => setBgColor(e.target.value)}
                                            className="sr-only"
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <span className="rp-label">{q.sizeLabel}</span>
                        <div className="rp-chips">
                            {SIZES.map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setSize(s)}
                                    className={`rp-chip ${size === s ? "is-active" : ""}`}
                                >
                                    {s} × {s}px
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="rp-card-coral rp-result-sticky">
                    <div
                        style={{ color: "var(--color-ink-black)" }}
                        className="flex items-center justify-between text-xs font-medium"
                    >
                        <span>{q.previewTitle}</span>
                        <span>{size} × {size}px</span>
                    </div>

                    <div className="rp-preview-frame">
                        {qrData?.pngDataUrl ? (
                            <img src={qrData.pngDataUrl} alt={q.previewAlt} />
                        ) : (
                            <span
                                style={{ color: "var(--color-warm-gray)" }}
                                className="text-xs"
                            >
                                {mode === "wifi"
                                    ? q.emptyWifi
                                    : mode === "url"
                                        ? q.emptyUrl
                                        : q.emptyText}
                            </span>
                        )}
                    </div>

                    <div className="space-y-2.5">
                        <div className="rp-btn-row">
                            <button
                                type="button"
                                onClick={() => download("png")}
                                disabled={!qrData}
                                className="rp-btn-primary"
                            >
                                {q.downloadPng}
                            </button>
                            <button
                                type="button"
                                onClick={() => download("svg")}
                                disabled={!qrData}
                                className="rp-btn-outline"
                            >
                                {q.downloadSvg}
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={copyImage}
                            disabled={!qrData}
                            className="rp-btn-outline w-full whitespace-nowrap"
                        >
                            {q.copyImage}
                        </button>
                    </div>

                    {errorMsg && (
                        <p
                            role="alert"
                            style={{ color: "var(--color-burnt-rust)" }}
                            className="mt-3 text-center text-xs font-medium"
                        >
                            {errorMsg}
                        </p>
                    )}

                    {notice && (
                        <p
                            role="status"
                            aria-live="polite"
                            style={{ color: "var(--color-ink-black)" }}
                            className="mt-3 text-center text-xs font-medium"
                        >
                            {notice}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}