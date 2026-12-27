"use client";

import { ReactNode } from "react";

interface ResultPanelProps {
    title: string;
    meta?: ReactNode;
    error?: string | null;
    notice?: string;
    className?: string;
    children: ReactNode;
}

export function ResultPanel({
    title,
    meta,
    error,
    notice,
    className = "",
    children,
}: ResultPanelProps) {
    return (
        <div className={`rp-card-coral rp-result-sticky ${className}`.trim()}>
            <div className="rp-result-head">
                <span className="rp-result-title">{title}</span>
                {meta != null && <span className="rp-result-meta">{meta}</span>}
            </div>

            {children}

            {error && (
                <p role="alert" className="rp-alert mt-3 text-center text-xs font-medium">
                    {error}
                </p>
            )}

            {notice && (
                <p role="status" aria-live="polite" className="rp-toast">
                    {notice}
                </p>
            )}
        </div>
    );
}
