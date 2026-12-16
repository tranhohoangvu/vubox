import { Dictionary } from "@/i18n/dictionaries";

export type ToolId = "qr" | "image-converter" | "image-resizer" | "pdf-tools";
export type ToolIconKey = "qr" | "converter" | "resizer" | "pdf";

export interface ToolItem {
    id: ToolId;
    href: `/tools/${ToolId}`;
    icon: ToolIconKey;
    name: string;
    shortDesc: string;
    status: "ready" | "soon";
}

export const TOOLS: ToolItem[] = [
    {
        id: "qr",
        href: "/tools/qr",
        icon: "qr",
        name: "Tạo mã QR",
        shortDesc: "Link · Văn bản · Xuất PNG / SVG",
        status: "ready",
    },
    {
        id: "image-converter",
        href: "/tools/image-converter",
        icon: "converter",
        name: "Đổi đuôi ảnh",
        shortDesc: "PNG · JPG · WEBP",
        status: "ready",
    },
    {
        id: "image-resizer",
        href: "/tools/image-resizer",
        icon: "resizer",
        name: "Resize ảnh",
        shortDesc: "Rộng · Cao · Tỉ lệ khung hình",
        status: "ready",
    },
    {
        id: "pdf-tools",
        href: "/tools/pdf-tools",
        icon: "pdf",
        name: "Cắt · Tách · Gộp PDF",
        shortDesc: "Cắt trang · Tách lẻ · Gộp file",
        status: "ready",
    },
];

export function getToolCopy(id: ToolId, t: Dictionary) {
    return t.tools[id];
}