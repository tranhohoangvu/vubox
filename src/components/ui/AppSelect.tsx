"use client";

import { KeyboardEvent as ReactKeyboardEvent, useEffect, useId, useRef, useState } from "react";

export interface AppSelectOption {
    value: string;
    label: string;
    sublabel?: string;
    disabled?: boolean;
}

interface AppSelectProps {
    id?: string;
    value: string;
    options: AppSelectOption[];
    onChange: (value: string) => void;
    ariaLabel?: string;
    placeholder?: string;
}

function isOptionEnabled(option: AppSelectOption | undefined): boolean {
    return Boolean(option && !option.disabled);
}

function findFirstEnabledIndex(options: AppSelectOption[]): number {
    for (let i = 0; i < options.length; i += 1) {
        if (!options[i].disabled) return i;
    }
    return -1;
}

function findLastEnabledIndex(options: AppSelectOption[]): number {
    for (let i = options.length - 1; i >= 0; i -= 1) {
        if (!options[i].disabled) return i;
    }
    return -1;
}

function findNextEnabledIndex(
    options: AppSelectOption[],
    startIndex: number,
    step: 1 | -1
): number {
    const len = options.length;
    if (len === 0) return -1;

    const base =
        startIndex >= 0 && startIndex < len
            ? startIndex
            : step === 1
                ? -1
                : 0;

    for (let offset = 1; offset <= len; offset += 1) {
        const candidate = (base + step * offset + len * 2) % len;
        if (!options[candidate].disabled) return candidate;
    }
    return -1;
}

function findNearestEnabledIndex(
    options: AppSelectOption[],
    targetIndex: number
): number {
    const len = options.length;
    if (len === 0) return -1;

    const clamped = Math.max(0, Math.min(len - 1, targetIndex));
    if (!options[clamped].disabled) return clamped;

    for (let dist = 1; dist < len; dist += 1) {
        const after = clamped + dist;
        if (after < len && !options[after].disabled) return after;
        const before = clamped - dist;
        if (before >= 0 && !options[before].disabled) return before;
    }
    return -1;
}

function getValueAtIndex(options: AppSelectOption[], index: number): string | null {
    if (index < 0 || index >= options.length || options[index].disabled) {
        return null;
    }
    return options[index].value;
}

export function AppSelect({
    id,
    value,
    options,
    onChange,
    ariaLabel,
    placeholder = "",
}: AppSelectProps) {
    const generatedId = useId();
    const listboxId = `${id ?? generatedId}-listbox`;

    const [open, setOpen] = useState(false);
    const [activeState, setActiveState] = useState<{
        value: string | null;
        fallbackIndex: number;
    }>({ value: null, fallbackIndex: -1 });
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

    const selectedIndex = options.findIndex((opt) => opt.value === value);
    const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
    const initialEnabledIndex = isOptionEnabled(options[selectedIndex])
        ? selectedIndex
        : findFirstEnabledIndex(options);

    const activeValueIndex =
        activeState.value !== null
            ? options.findIndex((opt) => opt.value === activeState.value)
            : -1;

    const resolvedActiveIndex = !open || options.length === 0
        ? -1
        : activeValueIndex >= 0 && !options[activeValueIndex].disabled
            ? activeValueIndex
            : activeValueIndex >= 0
                ? findNearestEnabledIndex(options, activeValueIndex)
                : activeState.value !== null
                    ? findNearestEnabledIndex(
                          options,
                          activeState.fallbackIndex >= 0
                              ? activeState.fallbackIndex
                              : initialEnabledIndex
                      )
                    : initialEnabledIndex;

    const resolvedActiveValue = getValueAtIndex(options, resolvedActiveIndex);

    useEffect(() => {
        if (!open) return;

        const handleOutside = (e: MouseEvent) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutside);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
        };
    }, [open]);

    useEffect(() => {
        if (!open || resolvedActiveIndex < 0) return;
        optionRefs.current[resolvedActiveIndex]?.scrollIntoView({
            block: "nearest",
        });
    }, [open, resolvedActiveIndex, resolvedActiveValue]);

    function setActiveByIndex(index: number) {
        const nextValue = getValueAtIndex(options, index);
        setActiveState({
            value: nextValue,
            fallbackIndex: nextValue !== null ? index : -1,
        });
    }

    function openWithPreferredIndex(preferredIndex?: number) {
        if (options.length === 0) return;
        const target =
            preferredIndex !== undefined ? preferredIndex : initialEnabledIndex;
        setActiveByIndex(target);
        setOpen(true);
    }

    function closeAndFocusTrigger() {
        setOpen(false);
        triggerRef.current?.focus();
    }

    function commitIndex(index: number) {
        if (index < 0 || index >= options.length) return;
        const option = options[index];
        if (!option || option.disabled) return;
        onChange(option.value);
        closeAndFocusTrigger();
    }

    function handleTriggerKeyDown(e: ReactKeyboardEvent<HTMLButtonElement>) {
        if (options.length === 0) return;

        if (!open) {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                openWithPreferredIndex(initialEnabledIndex);
            } else if (e.key === "Home") {
                e.preventDefault();
                openWithPreferredIndex(findFirstEnabledIndex(options));
            } else if (e.key === "End") {
                e.preventDefault();
                openWithPreferredIndex(findLastEnabledIndex(options));
            } else if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openWithPreferredIndex(initialEnabledIndex);
            }
            return;
        }

        switch (e.key) {
            case "ArrowDown": {
                e.preventDefault();
                setActiveByIndex(findNextEnabledIndex(options, resolvedActiveIndex, 1));
                break;
            }
            case "ArrowUp": {
                e.preventDefault();
                setActiveByIndex(findNextEnabledIndex(options, resolvedActiveIndex, -1));
                break;
            }
            case "Home": {
                e.preventDefault();
                setActiveByIndex(findFirstEnabledIndex(options));
                break;
            }
            case "End": {
                e.preventDefault();
                setActiveByIndex(findLastEnabledIndex(options));
                break;
            }
            case "Enter":
            case " ":
                e.preventDefault();
                commitIndex(resolvedActiveIndex);
                break;
            case "Escape":
                e.preventDefault();
                closeAndFocusTrigger();
                break;
            case "Tab":
                setOpen(false);
                break;
        }
    }

    const activeOptionId =
        resolvedActiveIndex >= 0 && resolvedActiveIndex < options.length
            ? `${listboxId}-option-${resolvedActiveIndex}`
            : undefined;

    return (
        <div ref={wrapRef} className="rp-select-wrap">
            <button
                ref={triggerRef}
                id={id}
                type="button"
                role="combobox"
                aria-label={ariaLabel}
                aria-controls={listboxId}
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-activedescendant={activeOptionId}
                onClick={() => {
                    if (open) {
                        setOpen(false);
                    } else {
                        openWithPreferredIndex(initialEnabledIndex);
                    }
                }}
                onKeyDown={handleTriggerKeyDown}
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
                <div id={listboxId} role="listbox" className="rp-select-menu">
                    {options.map((opt, idx) => {
                        const isSelected = opt.value === value;
                        const isDisabled = Boolean(opt.disabled);
                        const isActive = !isDisabled && opt.value === resolvedActiveValue;
                        return (
                            <button
                                key={opt.value}
                                ref={(el) => {
                                    optionRefs.current[idx] = el;
                                }}
                                id={`${listboxId}-option-${idx}`}
                                type="button"
                                role="option"
                                tabIndex={-1}
                                disabled={isDisabled}
                                aria-disabled={isDisabled ? "true" : undefined}
                                aria-selected={isSelected}
                                onMouseEnter={() => {
                                    if (!isDisabled) {
                                        setActiveState({ value: opt.value, fallbackIndex: idx });
                                    }
                                }}
                                onClick={() => commitIndex(idx)}
                                className={`rp-select-option ${isSelected ? "is-selected" : ""} ${isActive ? "is-active" : ""} disabled:opacity-45 disabled:cursor-not-allowed`}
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
