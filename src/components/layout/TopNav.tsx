interface TopNavProps {
    onGoHome: () => void;
    onGoTools: () => void;
    view: "landing" | "tools";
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
                    <span className="rp-brand-dot" />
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