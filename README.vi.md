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
  </p>

</div>

---

## ✨ Giới thiệu

**VuBox** là tủ đồ nghề tiện ích cá nhân chạy trực tiếp trên trình duyệt, lấy cảm hứng từ phong cách ấm áp, tối giản của Replit (`#faf6f1`), tích hợp sẵn **Dark Mode** và chuyển đổi **Song ngữ (VI / EN)**.

Mọi thao tác xử lý tệp tin đều diễn ra hoàn toàn trong bộ nhớ trình duyệt và Canvas/Web APIs ngay trên máy của bạn — không cần đăng nhập, không tải file lên máy chủ và không lưu database.

🌐 **Trải nghiệm trực tiếp:** [https://vubox-tools.vercel.app](https://vubox-tools.vercel.app)

---

## 🧰 Danh sách công cụ

| Công cụ | Đường dẫn | Tính năng chính |
| :--- | :--- | :--- |
| **Tạo mã QR** | `/tools/qr` | Tạo mã QR tĩnh vĩnh viễn cho **đường dẫn (URL)**, **văn bản** và **mạng Wi-Fi** (`WPA/WPA2`, `WEP`, `Không mật khẩu`). Tùy chỉnh màu mã/màu nền, chọn độ phân giải PNG (`512px`, `1024px`, `2048px`), copy nhanh vào clipboard hoặc xuất **PNG / SVG**. |
| **Đổi đuôi ảnh** | `/tools/image-converter` | Chuyển đổi định dạng hàng loạt giữa **PNG**, **JPG** và **WEBP**, tinh chỉnh chất lượng nén, xem mức chênh lệch dung lượng trực tiếp và tải từng ảnh hoặc tải hàng loạt. |
| **Resize ảnh** | `/tools/image-resizer` | Thay đổi kích thước hàng loạt theo pixel tùy chỉnh với chế độ **khóa tỉ lệ khung hình gốc** mặc định an toàn, nút khôi phục kích thước gốc và gợi ý các tỉ lệ phổ biến (`1:1`, `4:3`, `16:9`, `3:4`). |

---

## 🎨 Điểm nổi bật

- **100% Client-Side & Riêng tư tuyệt đối:** Tệp tin được xử lý cục bộ ngay trên trình duyệt. Đóng tab là xong, không để lại dấu vết trên server.
- **Giao diện Sáng ấm & Tối dịu mắt:** Đồng bộ qua hệ thống biến CSS (`--color-*`) và tự động ghi nhớ lựa chọn vào `localStorage` (`vubox-theme`).
- **Đa ngôn ngữ VI / EN mượt mà:** Chuyển đổi tức thì toàn bộ thanh điều hướng, không gian làm việc và ghi chú hướng dẫn (`vubox-locale`).
- **Kiến trúc dạng module:** Mỗi công cụ gồm engine xử lý và giao diện tách biệt trong `src/tools/`, dễ dàng mở rộng thêm tiện ích mới.

---

## 🗂️ Cấu trúc thư mục

```text
vubox/
├── src/
│   ├── app/
│   │   ├── about/page.tsx             # Trang giới thiệu kiến trúc dự án (/about)
│   │   ├── tools/
│   │   │   ├── page.tsx               # Danh sách tủ đồ nghề (/tools)
│   │   │   └── [tool]/page.tsx        # Không gian làm việc từng công cụ (/tools/[tool])
│   │   ├── globals.css                # Biến màu Light/Dark & style giao diện
│   │   ├── icon.svg                   # Favicon SVG thương hiệu VuBox
│   │   ├── layout.tsx                 # RootLayout bọc AppProviders, TopNav & Footer
│   │   └── page.tsx                   # Trang chủ tối giản (/)
│   ├── components/
│   │   ├── landing/LandingView.tsx    # Hero căn giữa + các thẻ truy cập nhanh công cụ
│   │   ├── layout/                    # TopNav, ToolSidebar, Footer
│   │   └── tools/ToolIcon.tsx         # Bộ icon SVG riêng cho từng công cụ
│   ├── context/AppProviders.tsx       # Context quản lý theme & ngôn ngữ
│   ├── i18n/dictionaries.ts           # Từ điển song ngữ VI / EN
│   └── tools/
│       ├── registry.ts                # Khai báo danh sách & metadata công cụ
│       ├── qr/                        # Engine & giao diện tạo mã QR
│       ├── image-converter/           # Engine & giao diện đổi đuôi ảnh
│       └── image-resizer/             # Engine & giao diện resize ảnh
└── package.json
```

---

## 🚀 Cài đặt & Chạy trên máy

### Yêu cầu môi trường

- **Node.js** `18.18+` (khuyên dùng `20+`)
- **npm**, **pnpm** hoặc **yarn**

### Chạy môi trường phát triển

```bash
# 1. Clone repository
git clone [https://github.com/](https://github.com/)<your-username>/vubox.git
cd vubox

# 2. Cài đặt dependencies
npm install

# 3. Khởi chạy dev server
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000) để sử dụng.

### Build bản Production

```bash
npm run build
npm run start
```

---

## ☁️ Triển khai (Deploy)

VuBox **không cần biến môi trường (`.env`)** và **không cần cấu hình database**. Bạn có thể deploy thẳng lên **Vercel** chỉ với một cú bấm.

---

## 📄 Giấy phép

Dự án được phát hành theo giấy phép [MIT License](LICENSE).