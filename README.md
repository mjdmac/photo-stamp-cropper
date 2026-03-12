# 📮 Photo Stamp Cropper Gallery

Turn any photo into a beautiful postage-stamp-style collectible — right in your browser.

A fully client-side React app with an interactive canvas cropper, real stamp-edge rendering with U-shaped perforated notches, and a persistent gallery. No backend, no uploads to any server. Everything stays on your device.

![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

| Feature | Details |
|---|---|
| **Interactive Cropper** | Canvas-based crop box with drag-to-move and corner handles to resize. Dark overlay with rule-of-thirds grid. |
| **Zoom & Pan** | Mouse scroll wheel, trackpad pinch, and touch pinch gestures. Zooms centered on cursor/fingers. No buttons — gesture-only. |
| **Stamp Shapes** | Square (rectangular) or oval. Both produce authentic perforated stamp edges. |
| **Real Stamp Edges** | Flat teeth with U-shaped semicircular notches between them — just like real postage stamps. |
| **iPhone Ready** | Full HEIC/HEIF support via `heic2any`. Upload directly from your iPhone camera roll. |
| **Customizable** | Adjustable border width and shadow intensity via sliders. |
| **Persistent Gallery** | Created stamps are saved to `localStorage` and survive page refreshes. Download as high-quality PNG or delete anytime. |
| **60fps Performance** | `requestAnimationFrame` render loop with dirty-flag optimization. All drag/zoom state in refs — zero unnecessary React re-renders. |
| **Fully Client-Side** | No server, no API calls, no data leaves your browser. |

---

## 🖼️ How It Works

1. **Upload** a photo (JPG, PNG, or HEIC from iPhone)
2. **Crop** using the interactive canvas — drag, resize, zoom, pan
3. **Choose** square or oval shape, adjust border & shadow
4. **Create Stamp** — the cropped area is rendered with authentic postage-stamp edges
5. **Gallery** — view, download, or delete your stamps

---

## 🚀 Getting Started

```bash
git clone https://github.com/YOUR_USERNAME/photo-stamp-cropper.git
cd photo-stamp-cropper
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📦 Build for Production

```bash
npm run build
```

Output goes to `dist/`. Deploy anywhere — it's just static files.

---

## 🏗️ Project Structure

```
src/
├── main.jsx                    # Entry point
├── App.jsx                     # Root component, view routing & gallery state
│
├── components/
│   ├── ImageUploader.jsx       # Drag-and-drop / click file picker (HEIC support)
│   ├── CanvasCropper.jsx       # Toolbar + canvas wrapper
│   ├── StampGallery.jsx        # Grid of stamps or empty state
│   ├── StampCard.jsx           # Individual stamp card with actions
│   └── Toast.jsx               # Notification popup
│
├── hooks/
│   └── useCanvasCropper.js     # Cropper engine: rAF draw loop, pointer/wheel/pinch
│                                 handlers, zoom/pan state, hit testing, stamp creation
│
├── icons/
│   └── Icons.jsx               # Reusable SVG icon components
│
├── utils/
│   ├── constants.js            # App-wide configuration values
│   ├── math.js                 # clamp, dist helpers
│   ├── stampPaths.js           # Stamp edge path builders (U-notch rect & ellipse)
│   ├── stampRenderer.js        # Crop data + image → stamp PNG data URL
│   ├── imageLoader.js          # HEIC/HEIF detection & conversion
│   └── galleryStorage.js       # localStorage persistence + download trigger
│
└── styles/
    └── global.css              # CSS reset, variables, keyframe animations
```

---

## 🛠️ Tech Stack

- **React 18** — functional components + hooks, zero class components
- **Vite 6** — instant HMR dev server + optimized production builds
- **HTML5 Canvas** — all cropping and stamp rendering done on canvas
- **heic2any** — client-side HEIC → JPEG conversion for iPhone photos
- **No other runtime dependencies** — lightweight and fast

---

## 📝 License

MIT
