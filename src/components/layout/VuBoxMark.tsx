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
                x="3"
                y="4"
                width="18"
                height="16"
                rx="5"
                fill="#ff764c"
            />
            <path
                d="M8.2 9.5L12 15.2L15.8 9.5"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}