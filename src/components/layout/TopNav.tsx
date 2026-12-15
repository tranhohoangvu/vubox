interface TopNavProps {
    onGoHome: () => void;
    onGoTools: () => void;
    view: "landing" | "tools";
}

function VuBoxMark({ size = 22 }: { size?: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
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

export function TopNav({ onGoHome, onGoTools, view }: TopNavProps) {
    return (
        <header className="rp-nav">
            <div className="rp-nav-inner">
                <button
                    type="button"
                    onClick={onGoHome}
                    className="rp-brand bg-transparent border-0 p-0"
                >
                    <VuBoxMark size={30} />
                    <span>VuBox</span>
                </button>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={view === "landing" ? onGoTools : onGoHome}
                        className="rp-pill-badge cursor-pointer"
                    >
                        {view === "landing" ? "Vào công cụ" : "Trang giới thiệu"}
                    </button>
                </div>
            </div>
        </header>
    );
}