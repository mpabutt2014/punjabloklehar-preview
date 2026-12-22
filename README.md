# Punjab Lok Lehar — Sahiwal, Pakistan (Est. 2004)

Final GitHub Pages–ready website for **Punjab Lok Lehar** (`punjabloklehar.org`), containing **100% Punjab Lok Lehar–owned publications, galleries, press clippings, and official YouTube channel videos** (zero externally sourced books or articles).

## What's Included

- **`index.html`** — Main Orange-Led Flagship website (`#F17215` / `#D95F0E` primary, Royal Blue `#003A70` secondary, white reading surfaces) with English, Shahmukhi Punjabi (RTL), and Gurmukhi Punjabi switching.
- **`admin.html`** — Dedicated Admin Login entry page redirecting straight into the SHA-256 protected CMS (`index.html#admin`) with full text, menu, header/footer, banner, thumbnail, and team-role editing (zero plaintext passwords).
- **Built-in Book & Document Reader** — Opens every local PDF book, article, and poetry booklet inline with Expand, Open PDF ↗, and Download controls.
- **`assets/books/`** — 4 Punjab Lok Lehar book PDFs (`Gawachi Kath`, `Kal Buliandi`, `Dohlay`, `Baba Farid Ganj-e-Shakar — Special Edition`) + 2 print special editions (`Mohamad Pnah Literary Number`, `Essays on Mother-Tongue Rights`). Real matched covers used where available; crisp `PLL` monogram placeholders used where scanned covers are pending.
- **`assets/articles/`** — 39 original article PDFs organized by category (Mother Tongue, Literature, History, Sufi Heritage) with 38 matched real thumbnails + 1 monogram placeholder.
- **`assets/poetry/`** — 18 original poetry & kalam PDFs with 15 matched real thumbnails + 3 monogram placeholders.
- **`assets/events/`** — 4 real event photo galleries (`Maan Boli Dehar 2012`, `Punjabi Mela`, `Sufiyana Sham`, `Highlights Gallery`).
- **`assets/press/`** — 70 unique scanned newspaper press clippings.
- **YouTube Integration** — All 65 videos from the official `@punjabloklehar` YouTube channel preserved.

## Note on Large Local MP4 Clips

The 4 raw MP4 files in `Data for Website/clips/` (~110 MB total) were intentionally kept out of the GitHub folder so your repository pushes quickly and stays well within GitHub Pages size limits. Upload them to YouTube or a video CDN and link them via the Admin Panel when ready.

## How to Push to GitHub & Preview Live

```bash
cd punjabloklehar-final-github
git init
git add .
git commit -m "Final Punjab Lok Lehar website with PLL-owned library, reader, and admin portal"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Then open **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)` → Save**. Your live preview URL will be ready in 1–2 minutes.
