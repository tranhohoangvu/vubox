"use client";

import { useCallback, useEffect, useState } from "react";

const UPPER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER_CHARS = "abcdefghijklmnopqrstuvwxyz";
const NUMBER_CHARS = "0123456789";
const SYMBOL_CHARS = "!@#$%^&*()-_=+[]{};:,.?";

function generateSinglePassword(
    length: number,
    options: { upper: boolean; lower: boolean; numbers: boolean; symbols: boolean }
): string {
    const pools: string[] = [];
    if (options.upper) pools.push(UPPER_CHARS);
    if (options.lower) pools.push(LOWER_CHARS);
    if (options.numbers) pools.push(NUMBER_CHARS);
    if (options.symbols) pools.push(SYMBOL_CHARS);

    if (pools.length === 0) return "";

    const combined = pools.join("");
    const result: string[] = [];

    const randomBuffer = new Uint32Array(length);
    window.crypto.getRandomValues(randomBuffer);

    // Đảm bảo mỗi nhóm ký tự được bật có ít nhất 1 ký tự khi độ dài đủ lớn
    pools.forEach((pool, idx) => {
        if (idx < length) {
            result.push(pool[randomBuffer[idx] % pool.length]);
        }
    });

    for (let i = result.length; i < length; i += 1) {
        result.push(combined[randomBuffer[i] % combined.length]);
    }

    // Xáo trộn bằng Fisher-Yates
    const shuffleBuf = new Uint32Array(result.length);
    window.crypto.getRandomValues(shuffleBuf);
    for (let i = result.length - 1; i > 0; i -= 1) {
        const j = shuffleBuf[i] % (i + 1);
        const tmp = result[i];
        result[i] = result[j];
        result[j] = tmp;
    }

    return result.join("");
}

export function PasswordTool() {
    const [length, setLength] = useState<number>(16);
    const [count, setCount] = useState<number>(1);
    const [upper, setUpper] = useState<boolean>(true);
    const [lower, setLower] = useState<boolean>(true);
    const [numbers, setNumbers] = useState<boolean>(true);
    const [symbols, setSymbols] = useState<boolean>(true);
    const [passwords, setPasswords] = useState<string[]>([]);
    const [notice, setNotice] = useState("");

    const regenerate = useCallback(() => {
        const opts = { upper, lower, numbers, symbols };
        if (!upper && !lower && !numbers && !symbols) {
            setPasswords([]);
            return;
        }
        const next = Array.from({ length: count }, () =>
            generateSinglePassword(length, opts)
        );
        setPasswords(next);
    }, [length, count, upper, lower, numbers, symbols]);

    useEffect(() => {
        regenerate();
    }, [regenerate]);

    function flashNotice(msg: string) {
        setNotice(msg);
        window.setTimeout(() => setNotice(""), 2000);
    }

    async function handleCopyOne(pw: string) {
        try {
            await navigator.clipboard.writeText(pw);
            flashNotice("Đã sao chép mật khẩu.");
        } catch {
            flashNotice("Không thể sao chép tự động trên trình duyệt này.");
        }
    }

    async function handleCopyAll() {
        if (passwords.length === 0) return;
        try {
            await navigator.clipboard.writeText(passwords.join("\n"));
            flashNotice(
                passwords.length > 1
                    ? `Đã sao chép ${passwords.length} mật khẩu.`
                    : "Đã sao chép mật khẩu."
            );
        } catch {
            flashNotice("Không thể sao chép tự động trên trình duyệt này.");
        }
    }

    const noCharsetSelected = !upper && !lower && !numbers && !symbols;

    return (
        <div>
            <div className="rp-eyebrow">Password Generator · Crypto Random</div>
            <h1 className="rp-display">Tạo mật khẩu ngẫu nhiên.</h1>
            <p className="rp-lead">
                Sinh mật khẩu mạnh ngay trên trình duyệt bằng bộ sinh số ngẫu nhiên bảo mật <code>crypto.getRandomValues</code>.
            </p>

            <div className="rp-grid">
                <div className="rp-card rp-stack">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label htmlFor="pw-length" className="rp-label !mb-0">
                                Độ dài mật khẩu
                            </label>
                            <span
                                style={{ color: "var(--color-ink-black)" }}
                                className="text-xs font-semibold"
                            >
                                {length} ký tự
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
                        <span className="rp-label">Thành phần ký tự</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {[
                                { label: "Chữ hoa (A–Z)", checked: upper, setter: setUpper },
                                { label: "Chữ thường (a–z)", checked: lower, setter: setLower },
                                { label: "Chữ số (0–9)", checked: numbers, setter: setNumbers },
                                { label: "Ký tự đặc biệt (!@#...)", checked: symbols, setter: setSymbols },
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
                        <span className="rp-label">Số lượng mật khẩu</span>
                        <div className="rp-chips">
                            {[1, 5, 10].map((n) => (
                                <button
                                    key={n}
                                    type="button"
                                    onClick={() => setCount(n)}
                                    className={`rp-chip ${count === n ? "is-active" : ""}`}
                                >
                                    {n} mật khẩu
                                </button>
                            ))}
                        </div>
                    </div>

                    {noCharsetSelected && (
                        <p
                            style={{ color: "var(--color-burnt-rust)" }}
                            className="text-xs font-medium"
                        >
                            Hãy chọn ít nhất một nhóm ký tự để tạo mật khẩu.
                        </p>
                    )}

                    <button
                        type="button"
                        disabled={noCharsetSelected}
                        onClick={regenerate}
                        className="rp-btn-primary w-full"
                    >
                        Tạo lại mật khẩu
                    </button>
                </div>

                <div className="flex flex-col gap-4 min-w-0">
                    <aside className="rp-note-card !mt-0 !p-5" aria-label="Lưu ý mật khẩu">
                        <h2 className="rp-note-title !mb-2">Lưu ý bảo mật mật khẩu</h2>
                        <ul className="rp-note-list !gap-1.5 !text-xs">
                            <li>
                                <strong>Ngẫu nhiên thực sự:</strong> Sử dụng <code>crypto.getRandomValues</code> thay vì <code>Math.random()</code>.
                            </li>
                            <li>
                                <strong>Không lưu lịch sử:</strong> Mật khẩu chỉ tồn tại trên bộ nhớ phiên hiện tại và không gửi đi đâu.
                            </li>
                            <li>
                                <strong>Mỗi tài khoản một mật khẩu:</strong> Nên dùng trình quản lý mật khẩu để lưu an toàn.
                            </li>
                        </ul>
                    </aside>

                    <div className="rp-card-coral">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                                Kết quả
                            </span>
                            <span className="text-xs font-medium opacity-80">
                                {passwords.length > 0 ? `${length} ký tự` : "Chưa có"}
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
                                                Copy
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
                                        Chọn nhóm ký tự để sinh mật khẩu.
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
                                ? `Sao chép tất cả (${passwords.length})`
                                : "Sao chép mật khẩu"}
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