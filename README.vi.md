<div align="center">

  <img src="./src/app/icon.svg" alt="VuBox Logo" width="72" height="72" />

  <h1>VuBox</h1>

  <p>
    <strong>Xưởng công cụ tiện ích nhỏ gọn chạy 100% trực tiếp trên trình duyệt.</strong>
  </p>

  <p>
    Không upload · Không database · Xử lý tức thì ngay trên thiết bị
  </p>

  <p>
    <a href="./README.md">English</a> · <strong>Tiếng Việt</strong>
  </p>

  <p>
    <a href="https://vubox-tools.vercel.app">
      <img src="https://img.shields.io/badge/Dùng_thử-vubox--tools.vercel.app-ff764c?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <img src="https://img.shields.io/badge/Next.js-App_Router-0e0e0f?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Client--Side-100%25-e25d33?style=for-the-badge" alt="100% Client-Side" />
    <img src="https://img.shields.io/badge/Tests-Vitest-6e9f18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
  </p>

</div>

---

## ✨ Giới thiệu

**VuBox** là tủ đồ nghề tiện ích cá nhân chạy trực tiếp trên trình duyệt với phong cách **Xưởng Sáng Tạo** ấm áp (giấy sáng `#f7f2e8` / than tối `#12100e`, accent ember `#ff6b3d`), tích hợp sẵn **Dark Mode** và chuyển đổi **Song ngữ (VI / EN)**.

Mọi thao tác xử lý tệp tin đều diễn ra hoàn toàn trong bộ nhớ trình duyệt và Canvas/Web APIs ngay trên máy của bạn — không cần đăng nhập, không tải file lên máy chủ và không lưu database.

🌐 **Trải nghiệm trực tiếp:** [https://vubox-tools.vercel.app](https://vubox-tools.vercel.app)

![Trang chủ VuBox — giao diện Xưởng Sáng Tạo với Hero Playground](./docs/screenshot-home.png)

---

## 🧰 Danh sách công cụ

| Công cụ | Đường dẫn | Tính năng chính |
| :--- | :--- | :--- |
| **Tạo mã QR** | `/tools/qr` | Tạo mã QR tĩnh vĩnh viễn cho **đường dẫn (URL)**, **văn bản** và **mạng Wi-Fi** (`WPA/WPA2`, `WEP`, `Không mật khẩu`). Tùy chỉnh màu mã/màu nền, chọn độ phân giải PNG (`512px`, `1024px`, `2048px`), copy nhanh vào clipboard hoặc xuất **PNG / SVG**. |
| **Đổi đuôi ảnh** | `/tools/image-converter` | Chuyển đổi định dạng hàng loạt giữa **PNG**, **JPG** và **WEBP**, tinh chỉnh chất lượng nén, xem mức chênh lệch dung lượng trực tiếp và tải từng ảnh hoặc tải hàng loạt dạng `.zip`. Chạy trong Web Worker với `OffscreenCanvas` khi trình duyệt hỗ trợ. |
| **Resize ảnh** | `/tools/image-resizer` | Thay đổi kích thước hàng loạt theo pixel tùy chỉnh với chế độ **khóa tỉ lệ khung hình riêng từng ảnh**, nút khôi phục kích thước gốc và gợi ý các tỉ lệ phổ biến (`1:1`, `4:3`, `16:9`, `3:4`). Dùng chung pipeline Web Worker và tải hàng loạt `.zip`. |
| **Cắt · Tách · Gộp PDF** | `/tools/pdf-tools` | Cắt trang/khoảng trang, tách thành từng trang riêng hoặc tách theo điểm cắt tùy chọn, gộp nhiều PDF. Lưới thumbnail có nút **xoay**, **xóa/khôi phục** và đánh dấu điểm cắt trực quan; modal zoom nét với mức `100% / 150% / 200%` và điều hướng bàn phím; tải hàng loạt `.zip`. |
| **JSON Formatter** | `/tools/json` | Kéo thả `.json`, kiểm tra lỗi thời gian thực kèm **dòng/cột**, định dạng 2/4 spaces, thu gọn, tùy chọn sắp xếp key A→Z, dùng mẫu, copy và tải `.json`. |
| **Base64 Encode / Decode** | `/tools/base64` | Mã hóa/giải mã UTF-8 và kéo thả tệp (≤ 5 MB), nhận diện **Data URL** và giải mã ngược ra tệp nhị phân gốc, copy và tải `.txt`/tệp gốc. |
| **Đếm chữ & Xử lý văn bản** | `/tools/text` | Đếm từ, ký tự, dòng, câu, đoạn văn và thời gian đọc (200 từ/phút); đổi chữ hoa/thường/tiêu đề, tạo **slug tiếng Việt** (`đ/Đ`), dọn khoảng trắng, copy và tải `.txt`. |
| **Tạo mật khẩu** | `/tools/password` | Sinh 1/5/10 mật khẩu (6–64 ký tự) bằng `crypto.getRandomValues` + rejection sampling, thanh entropy với các mức độ mạnh, tùy chọn loại ký tự dễ nhầm (`0/O`, `1/l/I`). |

---

## 🎨 Điểm nổi bật

- **100% Client-Side & Riêng tư tuyệt đối:** Tệp tin được xử lý cục bộ ngay trên trình duyệt. Đóng tab là xong, không để lại dấu vết trên server.
- **Mượt mà với tệp lớn:** PDF nhiều trang chỉ render **thumbnail 320px** trong lưới và chỉ render bản nét **1600px** khi mở modal zoom để giảm RAM trên mobile. Batch ảnh chạy `createImageBitmap` + `OffscreenCanvas` trong **Web Worker**, tự động fallback về canvas trên main thread nếu không hỗ trợ.
- **Công cụ dùng gần đây:** 5 công cụ mở gần nhất được lưu trong `localStorage` (`vubox-recent-tools`), hiển thị thành chip truy cập nhanh trên trang chủ và dropdown trên header (kể cả trong menu mobile).
- **Design System kiểu Xưởng Sáng Tạo:** Hai theme giấy ấm (Sáng) và than ấm (Tối) dựng trên biến CSS ngữ nghĩa (`--bg`, `--surface`, `--ink`, `--line`, `--accent`, …) và tự động ghi nhớ lựa chọn vào `localStorage` (`vubox-theme`). Bộ chữ gồm ba font tự host (Bricolage Grotesque, Be Vietnam Pro, JetBrains Mono) có đầy đủ bộ dấu tiếng Việt.
- **Hero Playground thử ngay:** Khu vực hero dùng chính engine thật của JSON, văn bản, mật khẩu và QR (tải lười) ngay trên trình duyệt, để người dùng thử công cụ trước khi mở workspace.
- **Đa ngôn ngữ VI / EN mượt mà:** Chuyển đổi tức thì toàn bộ thanh điều hướng, không gian làm việc và ghi chú hướng dẫn (`vubox-locale`), có test đối chiếu key/placeholder giữa hai ngôn ngữ.
- **Accessibility mặc định:** Focus ring `:focus-visible` toàn cục, skip link, thông báo `role="status"` / `role="alert"`, focus trap trong modal zoom PDF và select tùy chỉnh thao tác tốt bằng bàn phím.
- **Kiến trúc module & có kiểm thử:** Mỗi công cụ gồm engine xử lý và giao diện tách biệt trong `src/tools/`; 6 engine thuần có bộ test **Vitest** tự động cùng test parity từ điển VI/EN (65 test trên 7 tệp).
- **Bảo mật mặc định:** `next.config.ts` gắn **Content-Security-Policy** chặt chẽ cùng security headers, tương thích với worker `pdfjs-dist` và preview `blob:`/`data:`.

---

## 🗂️ Cấu trúc thư mục

```text
vubox/
├── src/
│   ├── app/
│   │   ├── about/page.tsx             # Trang giới thiệu kiến trúc dự án (/about)
│   │   ├── tools/
│   │   │   ├── page.tsx               # Tủ đồ nghề có tìm kiếm & lọc danh mục (/tools)
│   │   │   └── [tool]/page.tsx        # Không gian làm việc tĩnh theo từng công cụ (/tools/[tool])
│   │   ├── globals.css                # Design tokens, Light/Dark, layout & responsive
│   │   ├── icon.svg                   # Favicon SVG thương hiệu VuBox
│   │   ├── layout.tsx                 # RootLayout bọc AppProviders, TopNav & Footer
│   │   └── page.tsx                   # Trang chủ (/)
│   ├── components/
│   │   ├── icons/index.tsx             # Bộ icon SVG inline dùng chung
│   │   ├── landing/
│   │   │   ├── LandingView.tsx         # Ghép hero + các section trang chủ
│   │   │   ├── HeroPlayground.tsx      # Playground thật (JSON/text/mật khẩu/QR lazy)
│   │   │   └── LandingSections.tsx     # ToolPicker, How it works, Zero statement, Flows, FAQ, Closing CTA.
│   │   ├── layout/                    # TopNav (menu gần đây), ToolSidebar, Footer, VuBoxMark
│   │   ├── tools/                     # ToolIcon, ToolWorkspaceClient
│   │   └── ui/                        # AppSelect, Dropzone, FieldError, ResultPanel
│   ├── context/AppProviders.tsx       # State theme & ngôn ngữ (useSyncExternalStore)
│   ├── hooks/useToast.ts              # Hook toast tự ẩn
│   ├── i18n/
│   │   ├── dictionaries.ts            # Từ điển song ngữ VI / EN
│   │   └── __tests__/dictionaries.test.ts  # Test parity key & placeholder VI/EN
│   ├── lib/
│   │   ├── client-storage.ts          # Helper sự kiện thay đổi localStorage dùng chung
│   │   ├── recent-tools.ts            # Lưu & đọc lịch sử công cụ gần đây
│   │   ├── download.ts                # Helper tải file dùng chung
│   │   └── zip.ts                     # Tạo ZIP thuần client (STORE + CRC32)
│   └── tools/
│       ├── registry.ts                # Metadata, danh mục & routing công cụ
│       ├── qr/                        # Tạo mã QR
│       ├── image-shared/              # Helper ảnh dùng chung (Web Worker OffscreenCanvas)
│       ├── image-converter/           # Đổi đuôi ảnh PNG/JPG/WEBP
│       ├── image-resizer/             # Resize ảnh giữ tỉ lệ
│       ├── pdf-tools/                 # Cắt/Tách/Gộp PDF + lưới thumbnail/zoom modal
│       ├── json/                      # JSON Formatter & Validator
│       ├── base64/                    # Base64 văn bản & tệp/Data URL
│       ├── text/                      # Đếm chữ & xử lý văn bản
│       └── password/                  # Tạo mật khẩu & entropy meter
│   # Mỗi engine có test riêng tại src/tools/<tool>/__tests__/*.test.ts
├── next.config.ts                     # Cấu hình Next.js + CSP/security headers
├── vitest.config.mts                  # Cấu hình Vitest (môi trường node, alias @)
├── docs/screenshot-home.png           # Ảnh chụp trang chủ dùng trong README
└── package.json
```

---

## 🚀 Cài đặt & Chạy trên máy

### Yêu cầu môi trường

- **Node.js** `20.9+` (khuyên dùng Node 22/24)
- **npm**, **pnpm** hoặc **yarn**

### Chạy môi trường phát triển

```bash
# 1. Clone repository
git clone https://github.com/tranhohoangvu/vubox.git
cd vubox

# 2. Cài đặt dependencies
npm install

# 3. Khởi chạy dev server
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000) để sử dụng.

### Các lệnh npm

| Lệnh | Mô tả |
| :--- | :--- |
| `npm run dev` | Chạy dev server Next.js (CSP nới `'unsafe-eval'` cho dev) |
| `npm run build` | Tạo bản build production |
| `npm run start` | Chạy bản production |
| `npm run lint` | Chạy ESLint |
| `npm test` | Chạy toàn bộ test engine bằng Vitest một lần |
| `npm run test:watch` | Chạy Vitest ở chế độ watch |
| `npx tsc --noEmit` | Kiểm tra kiểu TypeScript không xuất file |

### Build bản Production

```bash
npm run build
npm run start
```

> Quá trình build tải ba font (`Bricolage Grotesque`, `Be Vietnam Pro`, `JetBrains Mono`) từ Google Fonts nên cần kết nối mạng khi chạy `npm run build`.

---

## 🔐 Security Headers

`next.config.ts` gắn các header sau cho mọi route:

- **Content-Security-Policy:** `default-src 'self'`; `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'` (chỉ thêm `'unsafe-eval'` ở môi trường dev); `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `font-src 'self' data:`; `media-src 'self' blob: data:`; `worker-src 'self' blob:`; `connect-src 'self' blob: data:` (dev thêm `ws: wss:`); `frame-src 'self' blob:`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`.
- **Header bổ sung:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` tắt camera, micro, định vị, thanh toán và USB.

---

## ☁️ Triển khai (Deploy)

VuBox **không cần biến môi trường (`.env`)** và **không cần cấu hình database**. Bạn có thể deploy thẳng lên **Vercel** (hoặc nền tảng Next.js bất kỳ) chỉ với một cú bấm — CSP và security headers được áp dụng tự động từ `next.config.ts`.

---

## 📄 Giấy phép

Dự án được phát hành theo giấy phép [MIT License](LICENSE).
