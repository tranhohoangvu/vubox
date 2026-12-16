import { Dictionary } from "@/i18n/dictionaries";

export type ToolId =
    | "qr"
    | "image-converter"
    | "image-resizer"
    | "pdf-tools"
    | "json"
    | "base64"
    | "text"
    | "password";
export type ToolIconKey =
    | "qr"
    | "converter"
    | "resizer"
    | "pdf"
    | "json"
    | "base64"
    | "text"
    | "password";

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
    {
        id: "json",
        href: "/tools/json",
        icon: "json",
        name: "JSON Formatter",
        shortDesc: "Định dạng · Thu gọn · Kiểm lỗi",
        status: "ready",
    },
    {
        id: "base64",
        href: "/tools/base64",
        icon: "base64",
        name: "Base64 Encode / Decode",
        shortDesc: "Mã hóa · Giải mã · Văn bản / Tệp",
        status: "ready",
    },
    {
        id: "text",
        href: "/tools/text",
        icon: "text",
        name: "Đếm chữ & Xử lý văn bản",
        shortDesc: "Đếm từ · Đổi chữ · Tạo slug",
        status: "ready",
    },
    {
        id: "password",
        href: "/tools/password",
        icon: "password",
        name: "Tạo mật khẩu",
        shortDesc: "Ngẫu nhiên · Tùy chỉnh độ dài",
        status: "ready",
    },
];

export function getToolCopy(id: ToolId, t: Dictionary) {
    return t.tools[id];
}