"use client";

import { useState } from "react";
import { TopNav } from "@/components/layout/TopNav";
import { ToolSidebar } from "@/components/layout/ToolSidebar";
import { LandingView } from "@/components/landing/LandingView";
import { ToolId } from "@/tools/registry";
import { QrTool } from "@/tools/qr/QrTool";
import { ImageConverterTool } from "@/tools/image-converter/ImageConverterTool";
import { ImageResizerTool } from "@/tools/image-resizer/ImageResizerTool";

export default function HomePage() {
  const [view, setView] = useState<"landing" | "tools">("landing");
  const [activeTool, setActiveTool] = useState<ToolId>("qr");

  function handleOpenTool(toolId?: ToolId) {
    if (toolId) {
      setActiveTool(toolId);
    }
    setView("tools");
  }

  return (
    <div className="rp-page">
      <TopNav
        view={view}
        onGoHome={() => setView("landing")}
        onGoTools={() => setView("tools")}
      />

      {view === "landing" ? (
        <LandingView onOpenTool={handleOpenTool} />
      ) : (
        <div className="rp-container">
          <ToolSidebar activeTool={activeTool} onSelectTool={setActiveTool} />

          <main className="rp-main">
            {activeTool === "qr" && <QrTool />}
            {activeTool === "image-converter" && <ImageConverterTool />}
            {activeTool === "image-resizer" && <ImageResizerTool />}
          </main>
        </div>
      )}

      <footer className="rp-footer">
        <div className="rp-footer-inner">
          <span>VuBox · Xử lý trực tiếp trên trình duyệt, không lưu database</span>
          <span>Next.js · TypeScript</span>
        </div>
      </footer>
    </div>
  );
}