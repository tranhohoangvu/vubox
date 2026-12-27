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

export type ToolCategory = "media" | "documents" | "developer" | "text-security";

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
    category: ToolCategory;
    keywords: string[];
    name: string;
    shortDesc: string;
    status: "ready" | "soon";
}

export const TOOL_CATEGORIES: ToolCategory[] = [
    "media",
    "documents",
    "developer",
    "text-security",
];

export const TOOLS: ToolItem[] = [
    {
        id: "qr",
        href: "/tools/qr",
        icon: "qr",
        category: "documents",
        keywords: ["qr", "qrcode", "url", "link", "wifi", "png", "svg", "mã qr"],
        name: "Tạo mã QR",
        shortDesc: "Link · Văn bản · Xuất PNG / SVG",
        status: "ready",
    },
    {
        id: "image-converter",
        href: "/tools/image-converter",
        icon: "converter",
        category: "media",
        keywords: ["image", "convert", "png", "jpg", "jpeg", "webp", "đổi đuôi", "nén ảnh", "batch"],
        name: "Đổi đuôi ảnh",
        shortDesc: "PNG · JPG · WEBP",
        status: "ready",
    },
    {
        id: "image-resizer",
        href: "/tools/image-resizer",
        icon: "resizer",
        category: "media",
        keywords: ["image", "resize", "width", "height", "ratio", "kích thước", "tỉ lệ", "ảnh"],
        name: "Resize ảnh",
        shortDesc: "Rộng · Cao · Tỉ lệ khung hình",
        status: "ready",
    },
    {
        id: "pdf-tools",
        href: "/tools/pdf-tools",
        icon: "pdf",
        category: "documents",
        keywords: ["pdf", "cut", "split", "merge", "cắt", "tách", "gộp", "trang"],
        name: "Cắt · Tách · Gộp PDF",
        shortDesc: "Cắt trang · Tách lẻ · Gộp file",
        status: "ready",
    },
    {
        id: "json",
        href: "/tools/json",
        icon: "json",
        category: "developer",
        keywords: ["json", "format", "minify", "validate", "prettify", "định dạng", "thu gọn"],
        name: "JSON Formatter",
        shortDesc: "Định dạng · Thu gọn · Kiểm lỗi",
        status: "ready",
    },
    {
        id: "base64",
        href: "/tools/base64",
        icon: "base64",
        category: "developer",
        keywords: ["base64", "encode", "decode", "utf8", "data url", "mã hóa", "giải mã"],
        name: "Base64 Encode / Decode",
        shortDesc: "Mã hóa · Giải mã · Văn bản / Tệp",
        status: "ready",
    },
    {
        id: "text",
        href: "/tools/text",
        icon: "text",
        category: "text-security",
        keywords: ["text", "word", "count", "slug", "case", "đếm chữ", "văn bản", "viết hoa"],
        name: "Đếm chữ & Xử lý văn bản",
        shortDesc: "Đếm từ · Đổi chữ · Tạo slug",
        status: "ready",
    },
    {
        id: "password",
        href: "/tools/password",
        icon: "password",
        category: "text-security",
        keywords: ["password", "random", "crypto", "security", "mật khẩu", "ngẫu nhiên"],
        name: "Tạo mật khẩu",
        shortDesc: "Ngẫu nhiên · Tùy chỉnh độ dài",
        status: "ready",
    },
];

export function isToolId(value: string | undefined): value is ToolId {
    return TOOLS.some((item) => item.id === value);
}

export function getToolCopy(id: ToolId, t: Dictionary) {
    return t.tools[id];
}
