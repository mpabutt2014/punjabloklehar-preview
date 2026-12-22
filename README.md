# Punjab Lok Lehar — Sahiwal, Pakistan (Est. 2004)

GitHub Pages–ready organization review build for **Punjab Lok Lehar** (`punjabloklehar.org`).

## Key Features & Protections Included

- **Protected View-Only Reader** — Books, articles, poetry, and documents open inside an inline reader with **Book Viewer / Text & Details** toggle, `A-` / `A+` zoom, **Fullscreen**, a 9-tile dynamic watermark, top-right click shield, sandboxed `<iframe>` (no popups, `no-referrer`), and no direct download button. Visitors can request copies via the **Request Copy / Request Download from Admin** queue.
- **View-Only Deterrents** — Blocks right-click context menu, drag-save, `Ctrl/Cmd+S`, `Ctrl/Cmd+P`, `Ctrl/Cmd+U`, copying inside the reader, and printing via `@media print` notice (while keeping Admin input fields editable).
- **Security & Privacy Suite** — Includes `Content-Security-Policy` meta tag, `strict-origin-when-cross-origin` `Referrer-Policy`, `robots` meta tag, **Cookie & Privacy Consent Popup** (**Accept All**, **Essential Only**, **Manage Preferences**), persistent **Cookie Settings** footer link, consent-gated YouTube/Facebook/Book Viewer embeds, and updated Privacy Policy.
- **5-Tab Admin Portal (`admin.html` → `index.html#admin`)** — Full editing for Site Text & Branding, YouTube & Facebook Auto-Puller (with `facade`/`embed`/`hosted` display modes + JSON export), Upload Manager (Books/Articles/Poetry + JSON export), Team Roles & Download Request Queue, and Security/Privacy Audit + WordPress Sync blueprint.
- **Zero Secrets in HTML** — No plaintext passwords or live API keys are stored in the repository.
- **Tri-Script & Brand Identity** — English (LTR), Shahmukhi Punjabi (RTL), and Gurmukhi Punjabi switching with the orange-led identity (`#F17215` / `#D95F0E` / `#9b4900`, Royal Blue `#003A70` secondary, white reading surfaces).

## What's Inside

- **`index.html`** — Standalone protected website preview (`8.7 MB`, well within GitHub's `100 MB` file limit).
- **`admin.html`** — Dedicated Admin entry page linking into `index.html#admin`.
- **`wp-protected-reader-and-sync-spec.md`** — WordPress production blueprint for signed expiring WebP page-streaming, Nginx security headers, and WP-Cron YouTube/Meta sync.
- **`assets/`** & **`manifest.json`** — Supporting media assets and manifest.
- **`.nojekyll`** — Ensures GitHub Pages serves static files directly without Jekyll processing.

## GitHub Pages vs. WordPress Production Note

GitHub Pages serves static files only, so browser-level protections (`<meta>` CSP, `Referrer-Policy`, consent-gated embeds, and client-side view-only controls) are active immediately on GitHub Pages. Full network-level HTTP response headers and server-side WebP page-streaming (preventing raw PDF downloads) activate when deployed on WordPress using **`wp-protected-reader-and-sync-spec.md`**.

## Organization Review Checklist

1. Confirm header, footer, and monogram display **Punjab Lok Lehar — Sahiwal, Pakistan (Est. 2004)**.
2. Test language switching across English, Shahmukhi Punjabi (RTL), and Gurmukhi Punjabi.
3. Accept/manage the **Cookie Consent** popup and verify the footer **Cookie Settings** link reopens preferences.
4. Open a book/article in the **Protected View-Only Reader** and confirm watermarking, zoom, and the **Request Copy** queue.
5. Check the 5 tabs inside **`admin.html`** (`index.html#admin`).

## How to Push to GitHub & Enable Live Preview

```bash
cd "/Users/techlab/Desktop/Punjab Lok Lehar Website/punjabloklehar-final-github"
git status
git add -A
git commit -m "Apply view-only protections, cookie consent, CSP, and 5-tab admin CMS for org review"
# If no remote is set yet:
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

In GitHub, open **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)` → Save**. Your live preview URL will be available in 1–2 minutes.
