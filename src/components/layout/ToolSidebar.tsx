import { TOOLS, ToolId } from "@/tools/registry";

interface ToolSidebarProps {
    activeTool: ToolId;
    onSelectTool: (id: ToolId) => void;
}

export function ToolSidebar({ activeTool, onSelectTool }: ToolSidebarProps) {
    return (
        <aside className="rp-sidebar">
            <div className="rp-sidebar-eyebrow">Công cụ trong hộp</div>
            <div className="rp-tool-list">
                {TOOLS.map((tool) => {
                    const isActive = tool.id === activeTool;
                    return (
                        <button
                            key={tool.id}
                            type="button"
                            onClick={() => onSelectTool(tool.id)}
                            className={`rp-tool-btn ${isActive ? "is-active" : ""}`}
                        >
                            <span className="rp-tool-btn-title">{tool.name}</span>
                            <span className="rp-tool-btn-sub">{tool.shortDesc}</span>
                        </button>
                    );
                })}
            </div>
        </aside>
    );
}