"use client";

import { useEffect, useRef, useState } from "react";

export interface AppSelectOption {
    value: string;
    label: string;
    sublabel?: string;
}

interface AppSelectProps {
    id?: string;
    value: string;
    options: AppSelectOption[];
    onChange: (value: string) => void;
    ariaLabel?: string;
    placeholder?: string;
}

export function AppSelect({
    id,
    value,
    options,
    onChange,
    ariaLabel,
    placeholder = "",
}: AppSelectProps) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLDivElement | null>(null);

    const selected = options.find((opt) => opt.value === value) ?? null;

    useEffect(() => {
        if (!open) return;

        const handleOutside = (e: MouseEvent) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };

        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutside);
        window.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            window.removeEventListener("keydown", handleKey);
        };
    }, [open]);

    return (
        <div ref={wrapRef} className="rp-select-wrap">
            <button
                id={id}
                type="button"
                aria-label={ariaLabel}
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => setOpen((prev) => !prev)}
                className="rp-select-trigger"
            >
                <span className="rp-select-value">
                    {selected
                        ? selected.sublabel
                            ? `${selected.label} · ${selected.sublabel}`
                            : selected.label
                        : placeholder}
                </span>
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="rp-select-caret"
                >
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>

            {open && (
                <div role="listbox" className="rp-select-menu">
                    {options.map((opt) => {
                        const isSelected = opt.value === value;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => {
                                    onChange(opt.value);
                                    setOpen(false);
                                }}
                                className={`rp-select-option ${isSelected ? "is-selected" : ""}`}
                            >
                                <span className="rp-select-option-label">
                                    {opt.label}
                                    {opt.sublabel ? (
                                        <span
                                            style={{ color: "var(--color-pewter)" }}
                                            className="block text-[11.5px] font-normal mt-0.5"
                                        >
                                            {opt.sublabel}
                                        </span>
                                    ) : null}
                                </span>
                                {isSelected && (
                                    <span className="shrink-0 text-xs font-semibold">✓</span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}