"use client";

interface FieldErrorProps {
    message: string | null | undefined;
    className?: string;
}

export function FieldError({ message, className = "" }: FieldErrorProps) {
    if (!message) return null;
    return (
        <p
            role="alert"
            className={`rp-alert text-xs font-medium ${className}`.trim()}
        >
            {message}
        </p>
    );
}
