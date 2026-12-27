"use client";

import { useEffect } from "react";
import { ToolSidebar } from "@/components/layout/ToolSidebar";
import { QrTool } from "@/tools/qr/QrTool";
import { ImageConverterTool } from "@/tools/image-converter/ImageConverterTool";
import { ImageResizerTool } from "@/tools/image-resizer/ImageResizerTool";
import { PdfToolsWorkspace } from "@/tools/pdf-tools";
import { JsonTool } from "@/tools/json/JsonTool";
import { Base64Tool } from "@/tools/base64/Base64Tool";
import { TextTool } from "@/tools/text/TextTool";
import { PasswordTool } from "@/tools/password/PasswordTool";
import type { ToolId } from "@/tools/registry";
import { recordRecentTool } from "@/lib/recent-tools";

interface ToolWorkspaceClientProps {
    toolId: ToolId;
}

export function ToolWorkspaceClient({ toolId }: ToolWorkspaceClientProps) {
    useEffect(() => {
        recordRecentTool(toolId);
    }, [toolId]);

    function renderTool() {
        switch (toolId) {
            case "qr":
                return <QrTool />;
            case "image-converter":
                return <ImageConverterTool />;
            case "image-resizer":
                return <ImageResizerTool />;
            case "pdf-tools":
                return <PdfToolsWorkspace />;
            case "json":
                return <JsonTool />;
            case "base64":
                return <Base64Tool />;
            case "text":
                return <TextTool />;
            case "password":
                return <PasswordTool />;
        }
    }

    return (
        <div className="rp-container w-full max-w-full overflow-x-clip">
            <ToolSidebar />
            <main className="rp-main w-full min-w-0 max-w-full">{renderTool()}</main>
        </div>
    );
}
