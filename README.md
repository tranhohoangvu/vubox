<div align="center">

  <img src="./src/app/icon.svg" alt="VuBox Logo" width="72" height="72" />

  <h1>VuBox</h1>

  <p>
    <strong>A tiny, privacy-first utility workshop running 100% in your browser.</strong>
  </p>

  <p>
    Zero uploads · Zero database · Instant client-side processing
  </p>

  <p>
    <strong>English</strong> · <a href="./README.vi.md">Tiếng Việt</a>
  </p>

  <p>
    <a href="https://vubox-tools.vercel.app">
      <img src="https://img.shields.io/badge/Live_Demo-vubox--tools.vercel.app-ff764c?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <img src="https://img.shields.io/badge/Next.js-App_Router-0e0e0f?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5.x-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Client--Side-100%25-e25d33?style=for-the-badge" alt="100% Client-Side" />
  </p>

</div>

---

## ✨ Overview

**VuBox** is a personal browser-native toolbox crafted with a warm, calm Replit-inspired aesthetic (`#faf6f1`) alongside full **Dark Mode** and **Bilingual (EN / VI)** support.

Every utility runs completely inside your browser's local memory and Canvas/Web APIs—no accounts, no file uploads, and zero bytes sent to any server.

🌐 **Live App:** [https://vubox-tools.vercel.app](https://vubox-tools.vercel.app)

---

## 🧰 Built-in Tools

| Tool | Route | Highlights |
| :--- | :--- | :--- |
| **QR Generator** | `/tools/qr` | Generate permanent static QR codes for **URLs**, **plain text**, and **Wi-Fi** (`WPA/WPA2`, `WEP`, `No password`). Customize foreground/background colors, choose PNG resolutions (`512px`, `1024px`, `2048px`), copy to clipboard, or export **PNG / SVG**. |
| **Image Converter** | `/tools/image-converter` | Batch convert images between **PNG**, **JPG**, and **WEBP** with adjustable compression quality, live file-size comparison, and single or batch downloads. |
| **Image Resizer** | `/tools/image-resizer` | Batch resize images to custom pixel dimensions with safe **aspect-ratio locking** by default, original dimension reset, and common ratio presets (`1:1`, `4:3`, `16:9`, `3:4`). |

---

## 🎨 Key Features

- **100% Client-Side & Private:** All processing happens locally in the browser. Close the tab and nothing remains on any server.
- **Warm Light & Dark Themes:** Powered by semantic CSS custom properties (`--color-*`) with persistent `localStorage` state (`vubox-theme`).
- **Seamless Bilingual UI (EN / VI):** Instant dictionary-based switching (`vubox-locale`) across navigation, workspace controls, and helper notes.
- **Modular Architecture:** Each tool lives in its own isolated engine + UI module under `src/tools/`, making it effortless to add new utilities.

---

## 🗂️ Project Structure

```text
vubox/
├── src/
│   ├── app/
│   │   ├── about/page.tsx             # Project overview & architecture page (/about)
│   │   ├── tools/
│   │   │   ├── page.tsx               # Toolbox directory grid (/tools)
│   │   │   └── [tool]/page.tsx        # Dynamic tool workspace (/tools/[tool])
│   │   ├── globals.css                # Light/Dark CSS variables & component styles
│   │   ├── icon.svg                   # Custom VuBox SVG favicon
│   │   ├── layout.tsx                 # Root layout with AppProviders, TopNav & Footer
│   │   └── page.tsx                   # Minimal centered landing page (/)
│   ├── components/
│   │   ├── landing/LandingView.tsx    # Minimal hero + quick tool cards
│   │   ├── layout/                    # TopNav, ToolSidebar, Footer
│   │   └── tools/ToolIcon.tsx         # Custom SVG icons per utility
│   ├── context/AppProviders.tsx       # Theme & locale state context
│   ├── i18n/dictionaries.ts           # Complete VI / EN translations
│   └── tools/
│       ├── registry.ts                # Central tool metadata & routing registry
│       ├── qr/                        # QR engine & workspace UI
│       ├── image-converter/           # Format conversion engine & workspace UI
│       └── image-resizer/             # Aspect-locked resize engine & workspace UI
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `18.18+` (or `20+` recommended)
- **npm**, **pnpm**, or **yarn**

### Local Development

```bash
# 1. Clone the repository
git clone [https://github.com/](https://github.com/)<your-username>/vubox.git
cd vubox

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the app.

### Production Build

```bash
npm run build
npm run start
```

---

## ☁️ Deployment

VuBox requires **no environment variables** and **no external database**. You can deploy it directly to **Vercel** (or any static/Next.js hosting platform) with zero extra configuration.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).