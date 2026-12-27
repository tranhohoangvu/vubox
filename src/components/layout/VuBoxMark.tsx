export function VuBoxMark({
    size = 22,
    className = "shrink-0",
}: {
    size?: number;
    className?: string;
}) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={className}
        >
            <rect
                x="2.5"
                y="3.5"
                width="19"
                height="17"
                rx="4"
                fill="var(--accent)"
                stroke="var(--line-strong)"
                strokeWidth="1.5"
            />
            <path
                d="M8 9.5 12 15.2 16 9.5"
                stroke="var(--accent-ink)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M17.5 3.5v3.2M16 5.1h3"
                stroke="var(--line-strong)"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
        </svg>
    );
}
