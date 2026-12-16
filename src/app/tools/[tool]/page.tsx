"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { ToolSidebar } from "@/components/layout/ToolSidebar";
import { QrTool } from "@/tools/qr/QrTool";
import { ImageConverterTool } from "@/tools/image-converter/ImageConverterTool";
import { ImageResizerTool } from "@/tools/image-resizer/ImageResizerTool";
import { PdfToolsWorkspace } from "@/tools/pdf-tools";
import type { ToolId } from "@/tools/registry";

function ToolWorkspaceContent() {
    const params = useParams<{ tool?: string }>();
    const toolParam = params?.tool as ToolId | undefined;

    function renderTool() {
        switch (toolParam) {
            case "qr":
                return <QrTool />;
            case "image-converter":
                return <ImageConverterTool />;
            case "image-resizer":
                return <ImageResizerTool />;
            case "pdf-tools":
                return <PdfToolsWorkspace />;
            default:
                return <QrTool />;
        }
    }

    return (
        <div className="rp-container w-full max-w-full overflow-x-clip">
            <ToolSidebar />
            <main className="rp-main w-full min-w-0 max-w-full">{renderTool()}</main>
        </div>
    );
}

export default function ToolDetailPage() {
    return (
        <Suspense fallback={<div className="rp-container"><main className="rp-main" /></div>}>
            <ToolWorkspaceContent />
        </Suspense>
    );
}