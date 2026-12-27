import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolWorkspaceClient } from "@/components/tools/ToolWorkspaceClient";
import { DICTIONARIES } from "@/i18n/dictionaries";
import { getToolCopy, isToolId, TOOLS } from "@/tools/registry";

interface ToolDetailPageProps {
    params: Promise<{ tool: string }>;
}

export function generateStaticParams() {
    return TOOLS.map((tool) => ({ tool: tool.id }));
}

export async function generateMetadata({
    params,
}: ToolDetailPageProps): Promise<Metadata> {
    const { tool } = await params;
    if (!isToolId(tool)) {
        return {};
    }
    const copy = getToolCopy(tool, DICTIONARIES.vi);
    return {
        title: copy.name,
        description: copy.cardDesc,
    };
}

async function ToolDetailContent({ params }: ToolDetailPageProps) {
    const { tool } = await params;
    if (!isToolId(tool)) {
        notFound();
    }

    return <ToolWorkspaceClient toolId={tool} />;
}

export default function ToolDetailPage({ params }: ToolDetailPageProps) {
    return (
        <Suspense fallback={<div className="rp-container"><main className="rp-main" /></div>}>
            <ToolDetailContent params={params} />
        </Suspense>
    );
}
