export type ToolId = "qr" | "image-converter";

export interface ToolItem {
    id: ToolId;
    name: string;
    shortDesc: string;
    status: "ready" | "soon";
}

export const TOOLS: ToolItem[] = [
    {
        id: "qr",
        name: "Tạo mã QR",
        shortDesc: "Link · Văn bản · Xuất PNG / SVG",
        status: "ready",
    },
    {
        id: "image-converter",
        name: "Đổi đuôi ảnh",
        shortDesc: "PNG · JPG · WEBP",
        status: "ready",
    },
];