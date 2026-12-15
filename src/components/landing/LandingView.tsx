"use client";

import { useState } from "react";
import { TOOLS, ToolId } from "@/tools/registry";

interface LandingViewProps {
    onOpenTool: (toolId?: ToolId) => void;
}

export function LandingView({ onOpenTool }: LandingViewProps) {
    const [selectedPreview, setSelectedPreview] = useState<ToolId>("qr");

    return (
        <main className="lp-wrap">
            {/* Hero Asymmetric Split */}
            <section className="lp-hero">
                <div className="lp-hero-left">
                    <div className="lp-kicker">
                        <span className="lp-kicker-dot" />
                        <span>VuBox · Personal Makerspace</span>
                    </div>

                    <h1 className="lp-title">
                        Xưởng công cụ nhỏ.
                        <br />
                        <span className="lp-title-muted">Chạy thẳng trên trình duyệt.</span>
                    </h1>

                    <p className="lp-desc">
                        Không tài khoản, không database, không chờ upload. Mở công cụ bạn cần, xử lý tức thì ngay trên máy và tải file về.
                    </p>

                    <div className="lp-cta-group">
                        <button
                            type="button"
                            onClick={() => onOpenTool(selectedPreview)}
                            className="rp-btn-primary"
                        >
                            Mở không gian làm việc →
                        </button>
                        <button
                            type="button"
                            onClick={() => onOpenTool("image-converter")}
                            className="rp-btn-outline"
                        >
                            Đổi đuôi ảnh nhanh
                        </button>
                    </div>
                </div>

                {/* Interactive Dark Workbench Card (Replit signature dark preview on warm cream) */}
                <div className="lp-dark-stage">
                    <div className="lp-dark-top">
                        <div className="lp-dark-tabs">
                            {TOOLS.map((tool) => (
                                <button
                                    key={tool.id}
                                    type="button"
                                    onClick={() => setSelectedPreview(tool.id)}
                                    className={`lp-dark-tab ${selectedPreview === tool.id ? "is-active" : ""
                                        }`}
                                >
                                    {tool.name}
                                </button>
                            ))}
                        </div>
                        <span className="lp-dark-badge">LOCAL RUNTIME</span>
                    </div>

                    <div className="lp-dark-body">
                        {selectedPreview === "qr" && (
                            <div className="lp-mock-panel">
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">INPUT</span>
                                    <span className="lp-mock-val">https://vubox.app</span>
                                </div>
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">OUTPUT</span>
                                    <span className="lp-mock-val">PNG (512px) · SVG Vector</span>
                                </div>
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">STORAGE</span>
                                    <span className="lp-mock-accent">0 bytes sent to server</span>
                                </div>
                            </div>
                        )}

                        {selectedPreview === "image-converter" && (
                            <div className="lp-mock-panel">
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">SOURCE</span>
                                    <span className="lp-mock-val">banner-photo.png (1.4 MB)</span>
                                </div>
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">TARGET</span>
                                    <span className="lp-mock-val">WEBP · Quality 85%</span>
                                </div>
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">RESULT</span>
                                    <span className="lp-mock-accent">240 KB (-82%) · Ready</span>
                                </div>
                            </div>
                        )}

                        {selectedPreview === "image-resizer" && (
                            <div className="lp-mock-panel">
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">ORIGINAL</span>
                                    <span className="lp-mock-val">1920 × 1080px · Locked</span>
                                </div>
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">RESIZE</span>
                                    <span className="lp-mock-val">1280 × 720px</span>
                                </div>
                                <div className="lp-mock-line">
                                    <span className="lp-mock-key">RUNTIME</span>
                                    <span className="lp-mock-accent">Canvas local · Instant</span>
                                </div>
                            </div>
                        )}

                        <div className="lp-dark-footer">
                            <span className="lp-dark-hint">
                                {selectedPreview === "qr"
                                    ? "Tạo mã QR tĩnh không bao giờ hết hạn"
                                    : selectedPreview === "image-converter"
                                        ? "Chuyển đổi PNG ↔ JPG ↔ WEBP bằng Canvas"
                                        : "Tùy chỉnh rộng/cao, giữ tỉ lệ gốc mặc định"}
                            </span>
                            <button
                                type="button"
                                onClick={() => onOpenTool(selectedPreview)}
                                className="lp-dark-launch"
                            >
                                Dùng ngay ↗
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Bento Grid — Asymmetric, tactile, no generic 3-column SaaS cards */}
            <section className="lp-bento-section">
                <div className="lp-bento-grid">
                    {/* Card 1: Peach Accent Bento (2 cols) */}
                    <div
                        onClick={() => onOpenTool("qr")}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === "Enter" && onOpenTool("qr")}
                        className="lp-bento-card lp-bento-peach lp-span-2"
                    >
                        <div>
                            <span className="lp-bento-eyebrow">Công cụ 01 · Sẵn sàng</span>
                            <h2 className="lp-bento-heading">Tạo mã QR tĩnh</h2>
                            <p className="lp-bento-copy">
                                Mã hóa liên kết hoặc văn bản thành mã QR sắc nét, tùy chỉnh bảng màu và xuất trực tiếp file PNG hoặc SVG.
                            </p>
                        </div>
                        <div className="lp-bento-action">Mở trình tạo QR →</div>
                    </div>

                    {/* Card 2: White Card (1 col) */}
                    <div className="lp-bento-card lp-bento-white">
                        <div>
                            <span className="lp-bento-eyebrow">Kiến trúc</span>
                            <h3 className="lp-bento-sub">100% Client-side</h3>
                            <p className="lp-bento-copy">
                                Mọi thao tác xử lý diễn ra ngay trong bộ nhớ trình duyệt. Tệp tin của bạn không bao giờ rời khỏi máy.
                            </p>
                        </div>
                        <div className="lp-bento-tag">Zero Database</div>
                    </div>

                    {/* Card 3: White Card (1 col) */}
                    <div className="lp-bento-card lp-bento-white">
                        <div>
                            <span className="lp-bento-eyebrow">Lộ trình</span>
                            <h3 className="lp-bento-sub">Mở rộng từng món</h3>
                            <p className="lp-bento-copy">
                                Mỗi công cụ là một module độc lập. Bắt đầu từ QR và đổi đuôi ảnh, bổ sung dần các tiện ích gọn nhẹ khác.
                            </p>
                        </div>
                        <div className="lp-bento-tag">Modular Tools</div>
                    </div>

                    {/* Card 4: Sand / Warm Card (1 col — cùng hàng với Card 3 & Card 5) */}
                    <div
                        onClick={() => onOpenTool("image-converter")}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) =>
                            e.key === "Enter" && onOpenTool("image-converter")
                        }
                        className="lp-bento-card lp-bento-sand cursor-pointer"
                    >
                        <div>
                            <span className="lp-bento-eyebrow">Công cụ 02 · Sẵn sàng</span>
                            <h3 className="lp-bento-sub">Chuyển đổi định dạng ảnh</h3>
                            <p className="lp-bento-copy">
                                Kéo thả ảnh PNG, JPG hoặc WEBP, điều chỉnh mức nén và xem dung lượng thay đổi ngay lập tức trước khi tải.
                            </p>
                        </div>
                        <div className="lp-bento-action">Mở trình đổi đuôi ảnh →</div>
                    </div>

                    {/* Card 5: White Card (1 col — cùng hàng) */}
                    <div
                        onClick={() => onOpenTool("image-resizer")}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) =>
                            e.key === "Enter" && onOpenTool("image-resizer")
                        }
                        className="lp-bento-card lp-bento-white cursor-pointer"
                    >
                        <div>
                            <span className="lp-bento-eyebrow">Công cụ 03 · Sẵn sàng</span>
                            <h3 className="lp-bento-sub">Thay đổi kích thước ảnh</h3>
                            <p className="lp-bento-copy">
                                Nhập chiều rộng hoặc chiều cao tùy chỉnh, giữ tỉ lệ khung hình mặc định và xem kích thước gốc sang kích thước mới.
                            </p>
                        </div>
                        <div className="lp-bento-action">Mở trình resize ảnh →</div>
                    </div>
                </div>
            </section>
        </main>
    );
}