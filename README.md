# Punjab Lok Lehar — Sahiwal, Pakistan (Est. 2004)

GitHub Pages–ready dual-preview package for **Punjab Lok Lehar** (`punjabloklehar.org`), powered 100% by your organization's local PDF library for instant, reliable reading.

## Two Live Previews Included (Switchable with One Click)

1. **Classic Heritage Preview (`index.html`)** — Preserves the original heritage layout, updated to exclusively serve your **4 Books**, **39 Articles**, and **18 Poetry PDFs** with the instant PDF.js reader (`533 KB`).
2. **Modern Editorial Preview (`modern.html`)** — Brand-new modern layout in the same Punjab Lok Lehar color palette (Orange `#F17215` / `#D95F0E` / `#9B4900`, Royal Blue `#003A70`, Warm Parchment `#FFFDF8`) with branded splash loading animation, glassmorphic sticky header, animated dropdown menus, 3D book hover cards, live counters, and lightbox galleries.
3. **Admin Portal (`admin.html`)** — Dedicated Admin entry linking into `index.html#admin`.

## 100% Local Authentic Library (Zero Slow External Book/Article Links)

- **4 Books** (`assets/books/`): *Gawachi Kath*, *Kal Buliandi*, *Dohlay — Folk & Sufi Couplets*, *Baba Farid Ganj-e-Shakar — Special Edition* (all with cover thumbnails).
- **39 Articles** (`assets/articles/`): Filtered by *Language & Maa Boli*, *Literature*, and *History & Culture*.
- **18 Poetry PDFs** (`assets/poetry/`): Original Punjabi poetry archive.
- **Media:** 65 YouTube videos, 45 Event photos, and 70 Press Clippings.

## Open Knowledge Reader (Open Reading + Save Protection)

- **Locally bundled PDF.js** (`assets/vendor/pdfjs/`) renders pages onto crisp `<canvas>` elements with instant Page 1–2 load and smooth lazy scrolling.
- **Open Reading Controls:** Page jump (`Prev / Next`, `Page X / Y`), Zoom (`-` / `+`), **Light / Sepia / Dark** reading themes, and **Fullscreen**.
- **Save Protection Only:** No direct PDF download button in the toolbar and canvas right-click saving is deterred, while reading is 100% open.
- **Request Copy Flow:** Visitors click **Request Copy** to log a request in the Admin queue with one-click **Send via Email** (`qaswar@punjabloklehar.org`) and **Send via WhatsApp** handoff buttons.

## How to Push to GitHub & Enable Live Preview

```bash
cd "/Users/techlab/Desktop/Punjab Lok Lehar Website/punjabloklehar-final-github"
git status
git add -A
git commit -m "Switch both previews to 100% local PDF library with instant PDF.js reader"
# If no remote is set yet:
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

In GitHub, open **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)` → Save**.
