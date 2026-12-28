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
    <img src="https://img.shields.io/badge/Tests-Vitest-6e9f18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
  </p>

</div>

---

## ✨ Overview

**VuBox** is a personal browser-native toolbox with a warm **Editorial Workshop** look (paper-light `#f7f2e8` / charcoal-dark `#12100e`, ember accent `#ff6b3d`) plus full **Dark Mode** and **Bilingual (EN / VI)** support.

Every utility runs completely inside your browser's local memory and Canvas/Web APIs—no accounts, no file uploads, and zero bytes sent to any server.

🌐 **Live App:** [https://vubox-tools.vercel.app](https://vubox-tools.vercel.app)

![VuBox homepage — Editorial Workshop landing page with live hero playground](./docs/screenshot-home.png)

---

## 🧰 Built-in Tools

| Tool | Route | Highlights |
| :--- | :--- | :--- |
| **QR Generator** | `/tools/qr` | Generate permanent static QR codes for **URLs**, **plain text**, and **Wi-Fi** (`WPA/WPA2`, `WEP`, `No password`). Customize foreground/background colors, choose PNG resolutions (`512px`, `1024px`, `2048px`), copy to clipboard, or export **PNG / SVG**. |
| **Image Converter** | `/tools/image-converter` | Batch convert images between **PNG**, **JPG**, and **WEBP** with adjustable compression quality, live file-size comparison, and single or `.zip` batch downloads. Runs in a Web Worker with `OffscreenCanvas` when available. |
| **Image Resizer** | `/tools/image-resizer` | Batch resize images to custom pixel dimensions with safe **per-image aspect-ratio locking**, original dimension reset, and common ratio presets (`1:1`, `4:3`, `16:9`, `3:4`). Uses the same Web Worker pipeline and `.zip` batch download. |
| **PDF Cut · Split · Merge** | `/tools/pdf-tools` | Cut selected pages/ranges, split into single pages or by custom break points, and merge multiple PDFs. Thumbnail grid with **rotate**, **delete/restore**, and visual break markers; high-resolution zoom modal with `100% / 150% / 200%` and keyboard navigation; `.zip` batch download. |
| **JSON Formatter** | `/tools/json` | Drag-and-drop `.json`, validate in real time with **line/column errors**, format with 2/4 spaces, minify, optional A→Z key sorting, sample data, copy, and download `.json`. |
| **Base64 Encode / Decode** | `/tools/base64` | UTF-8 text encode/decode plus file dropzone (≤ 5 MB), **Data URL** detection with decoding back to the original binary file, copy, and `.txt`/file download. |
| **Text Counter & Tools** | `/tools/text` | Count words, characters, lines, sentences, paragraphs and reading time (200 WPM); transform case, generate **Vietnamese slugs** (`đ/Đ`), clean whitespace, copy, and download `.txt`. |
| **Password Generator** | `/tools/password` | Generate 1/5/10 passwords (6–64 chars) with `crypto.getRandomValues` + rejection sampling, entropy meter with strength levels, and optional ambiguous-character filtering (`0/O`, `1/l/I`). |

---

## 🎨 Key Features

- **100% Client-Side & Private:** All processing happens locally in the browser. Close the tab and nothing remains on any server.
- **Fast with Large Files:** PDF pages use lightweight **320px thumbnails** in the grid and render a sharp **1600px** preview only inside the zoom modal to save mobile RAM. Image batches run `createImageBitmap` + `OffscreenCanvas` in a **Web Worker**, with automatic main-thread fallback.
- **Recently Used Tools:** The last 5 tools are stored in `localStorage` (`vubox-recent-tools`) and appear as quick-access chips on the landing page plus a dropdown in the header (and inside the mobile menu).
- **Editorial Workshop Design System:** Warm paper-light and charcoal-dark themes built on semantic CSS custom properties (`--bg`, `--surface`, `--ink`, `--line`, `--accent`, …) with persistent `localStorage` state (`vubox-theme`). Typography uses three self-hosted Google Fonts (Bricolage Grotesque, Be Vietnam Pro, JetBrains Mono) with full Vietnamese subsets.
- **Hands-on Hero Playground:** The landing hero runs the real JSON, text, password, and lazy-loaded QR engines right in the browser, so visitors can try a tool before opening a workspace.
- **Seamless Bilingual UI (EN / VI):** Instant dictionary-based switching (`vubox-locale`) across navigation, workspace controls, and helper notes, guarded by a key-parity test.
- **Accessible by Default:** Global `:focus-visible` ring, skip link, `role="status"` / `role="alert"` announcements, focus trap in the PDF zoom modal, and keyboard-friendly custom select.
- **Modular & Tested:** Each tool lives in its own isolated engine + UI module under `src/tools/`; 6 pure engines have automated **Vitest** test suites plus a VI/EN dictionary parity test (65 tests across 7 files).
- **Hardened by Default:** `next.config.ts` ships a strict **Content-Security-Policy** and security headers compatible with `pdfjs-dist` workers and `blob:`/`data:` previews.

---

## 🗂️ Project Structure

```text
vubox/
├── src/
│   ├── app/
│   │   ├── about/page.tsx             # Project overview & architecture page (/about)
│   │   ├── tools/
│   │   │   ├── page.tsx               # Searchable toolbox directory (/tools)
│   │   │   └── [tool]/page.tsx        # Static-param tool workspace (/tools/[tool])
│   │   ├── globals.css                # Design tokens, Light/Dark, layout & responsive styles
│   │   ├── icon.svg                   # Custom VuBox SVG favicon
│   │   ├── layout.tsx                 # Root layout with AppProviders, TopNav & Footer
│   │   └── page.tsx                   # Landing page (/)
│   ├── components/
│   │   ├── icons/index.tsx             # Shared inline SVG icon set
│   │   ├── landing/
│   │   │   ├── LandingView.tsx         # Landing composition (hero + sections)
│   │   │   ├── HeroPlayground.tsx      # Live playground using real engines (QR lazy)
│   │   │   └── LandingSections.tsx     # ToolPicker, How it works, Zero statement, Flows, FAQ, Closing CTA.
│   │   ├── layout/                    # TopNav (recent tools menu), ToolSidebar, Footer, VuBoxMark
│   │   ├── tools/                     # ToolIcon, ToolWorkspaceClient
│   │   └── ui/                        # AppSelect, Dropzone, FieldError, ResultPanel
│   ├── context/AppProviders.tsx       # Theme & locale state (useSyncExternalStore)
│   ├── hooks/useToast.ts              # Auto-dismissing toast notice hook
│   ├── i18n/
│   │   ├── dictionaries.ts            # Complete VI / EN translations
│   │   └── __tests__/dictionaries.test.ts  # VI/EN key & placeholder parity test
│   ├── lib/
│   │   ├── client-storage.ts          # Shared localStorage change event helpers
│   │   ├── recent-tools.ts            # Recently used tools store & hook
│   │   ├── download.ts                # Shared download helpers
│   │   └── zip.ts                     # Pure client-side ZIP (STORE + CRC32)
│   └── tools/
│       ├── registry.ts                # Central tool metadata, categories & routing
│       ├── qr/                        # QR generator
│       ├── image-shared/              # Canvas/worker helpers (OffscreenCanvas worker)
│       ├── image-converter/           # PNG/JPG/WEBP converter
│       ├── image-resizer/             # Aspect-locked batch resizer
│       ├── pdf-tools/                 # PDF cut/split/merge + preview grid/zoom modal
│       ├── json/                      # JSON formatter/validator
│       ├── base64/                    # Base64 text & file/Data URL codec
│       ├── text/                      # Text counter & transforms
│       └── password/                  # Password generator & entropy meter
│   # Each engine folder includes src/tools/<tool>/__tests__/*.test.ts
├── next.config.ts                     # Next.js config + CSP/security headers
├── vitest.config.mts                  # Vitest config (node env, @ alias)
├── docs/screenshot-home.png           # Homepage screenshot used in this README
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `20.9+` (Node 22/24 recommended)
- **npm**, **pnpm**, or **yarn**

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/tranhohoangvu/vubox.git
cd vubox

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the app.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js dev server (with dev-friendly CSP) |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run all Vitest engine tests once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npx tsc --noEmit` | Type-check without emitting files |

### Production Build

```bash
npm run build
npm run start
```

> The build fetches the three fonts (`Bricolage Grotesque`, `Be Vietnam Pro`, `JetBrains Mono`) from Google Fonts, so an internet connection is required during `npm run build`.

---

## 🔐 Security Headers

`next.config.ts` adds the following headers to every route:

- **Content-Security-Policy:** `default-src 'self'`; `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'` (`'unsafe-eval'` only in development); `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `font-src 'self' data:`; `media-src 'self' blob: data:`; `worker-src 'self' blob:`; `connect-src 'self' blob: data:` (`ws: wss:` in development); `frame-src 'self' blob:`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`.
- **Additional headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` disabling camera, microphone, geolocation, payment and USB.

---

## ☁️ Deployment

VuBox requires **no environment variables** and **no external database**. You can deploy it directly to **Vercel** (or any Next.js hosting platform) with zero extra configuration — the CSP and security headers are applied automatically from `next.config.ts`.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
