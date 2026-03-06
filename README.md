# Web Extract Pro: Reverse Engineer Web Design in Seconds

Unlock the code behind your favorite websites with **Web Extract Pro**. Transform any web element into reusable components instantly—and completely for free.

Tired of manual inspection? Web Extract Pro automates the reverse engineering process, letting you capture the design and structure of any webpage to learn, adapt, and build faster.

---

## Key Features

- **One-Click Capture** — Instantly copy complete elements, including HTML and CSS.
- **Framework Ready** — Convert elements directly to React (JSX) or Tailwind CSS.
- **Simplified Reverse Engineering** — Extract complex styles, colors, and layouts effortlessly.
- **Clean Output** — Get minimalistic, production-ready code without the bloat.
- **100% Free** — Access all powerful features without any subscription barriers.

Whether you're studying high-level web architecture or looking to speed up your frontend workflow, Web Extract Pro is your ultimate developer toolkit.

**Turn your inspiration into code today!**

---

## Installation

1. Open `chrome://extensions/` in Chrome (or `edge://extensions/` in Edge)
2. Enable **Developer mode** (top right corner)
3. Click **Load unpacked**
4. Select the `Web Extract Pro` folder

---

## How to Use

1. Click the extension icon in the browser toolbar
2. Configure your preferences (Component Format, Style Format, Copy Mode)
3. Click **"Inspect Element"** (or use the shortcut `Alt+Shift+E`)
4. Hover over elements — they will be highlighted with a purple border
5. Click the element you want to extract
6. The widget displays the code in 5 formats: **HTML**, **CSS**, **Tailwind**, **React**, **React+TW**
7. Click **"Copy Code"** to copy to the clipboard

---

## Architecture

```
manifest.json          → Manifest V3 configuration
src/
  background.js        → Service worker (icon click, shortcuts)
  content.js           → Single in-page UI (Shadow DOM, state machine)
  css-extractor.js     → Computed CSS extraction engine
  tailwind-converter.js → CSS → Tailwind classes converter
  react-converter.js   → HTML → React/JSX converter
  panel.css            → Widget & overlay styles icons/                 → Extension icons (16/32/48/128px)
```

---

## Technical Highlights

- **100% client-side** — No data is sent to external servers
- **Shadow DOM** — Isolated UI, no CSS conflicts with host page
- **Full privacy** — Zero network calls
- **Manifest V3** — Compatible with latest Chrome policies
