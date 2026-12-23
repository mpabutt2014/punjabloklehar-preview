/* =========================================================================
   Punjab Lok Lehar — Shared Open-Reading / Save-Protected PDF.js Book Reader
   - 100% Open Reading for all local books, articles, and poetry PDFs
   - Auto-fitting responsive layout for Mobile (320px+), Tablet, Laptop & Desktop
   - Automatic canvas re-fit on window resize / mobile orientation change
   - Preserves current page on zoom & resize; locks body scroll while open
   - Save Protection Only (canvas rendering, no download button, contextmenu/Ctrl+S/P deterred)
   - Built-in "Request Copy" flow (logs to Admin Panel + Email & WhatsApp handoff)
   ========================================================================= */
(function (global) {
  'use strict';

  const DOWNLOAD_REQ_KEY = 'pll_download_requests_v1';
  const ADMIN_EMAIL = 'qaswar@punjabloklehar.org';
  const ADMIN_WA = '923006986863';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getDownloadRequests() {
    try { return JSON.parse(localStorage.getItem(DOWNLOAD_REQ_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveDownloadRequests(arr) {
    try { localStorage.setItem(DOWNLOAD_REQ_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function showReaderToast(msg) {
    if (typeof global.showToast === 'function') {
      global.showToast(msg);
      return;
    }
    let t = document.getElementById('pllReaderToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'pllReaderToast';
      t.style.cssText = 'position:fixed;bottom:calc(20px + env(safe-area-inset-bottom, 0px));left:50%;transform:translateX(-50%);background:#102A43;color:#fff;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,0.28);z-index:99999;transition:opacity 0.25s;max-width:92vw;text-align:center;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.style.opacity = '0'; }, 3200);
  }

  function ensureReaderStyles() {
    if (document.getElementById('pllCanvasReaderStyles')) return;
    const style = document.createElement('style');
    style.id = 'pllCanvasReaderStyles';
    style.textContent = `
      .pll-cr-backdrop {
        position: fixed; inset: 0; z-index: 10050;
        background: rgba(12, 20, 32, 0.80);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex; align-items: center; justify-content: center;
        padding: 14px;
        animation: pllFadeIn 0.22s ease;
      }
      .pll-cr-shell {
        width: min(1080px, 98vw);
        height: min(92vh, 880px);
        height: min(92dvh, 880px);
        background: #fff;
        border-radius: 14px;
        overflow: hidden;
        display: flex; flex-direction: column;
        box-shadow: 0 24px 70px rgba(0,0,0,0.45);
        border: 1px solid rgba(255,255,255,0.16);
        animation: pllSlideUp 0.26s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .pll-cr-shell.is-fullscreen {
        width: 100vw; height: 100vh; height: 100dvh; border-radius: 0; border: 0;
      }
      .pll-cr-header {
        background: linear-gradient(135deg, #9b4900 0%, #D95F0E 100%);
        color: #fff;
        padding: 11px 16px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        flex-shrink: 0;
      }
      .pll-cr-title-wrap { min-width: 0; flex: 1; }
      .pll-cr-title {
        margin: 0; font-size: clamp(14px, 2vw, 16.5px); font-weight: 700; color: #fff;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .pll-cr-sub {
        font-size: 11.5px; color: rgba(255,255,255,0.9); margin-top: 2px;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .pll-cr-close {
        background: rgba(0,0,0,0.28); color: #fff; border: 1px solid rgba(255,255,255,0.34);
        border-radius: 8px; padding: 7px 13px; font-weight: 700; font-size: 13px; cursor: pointer;
        transition: background 0.18s, transform 0.15s; flex-shrink: 0; min-height: 36px;
      }
      .pll-cr-close:hover { background: rgba(0,0,0,0.48); transform: scale(1.03); }
      .pll-cr-close:focus-visible, .pll-cr-btn:focus-visible {
        outline: 2px solid #ffcf96; outline-offset: 2px;
      }

      .pll-cr-toolbar {
        background: #003A70; color: #fff;
        padding: 8px 14px;
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
        border-bottom: 1px solid rgba(255,255,255,0.12);
        flex-shrink: 0;
      }
      .pll-cr-group { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .pll-cr-btn {
        background: rgba(255,255,255,0.14); color: #fff;
        border: 1px solid rgba(255,255,255,0.26);
        border-radius: 7px; padding: 6px 10px;
        font-size: 12px; font-weight: 600; cursor: pointer;
        transition: all 0.16s ease;
        text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 4px;
        min-height: 32px; white-space: nowrap;
      }
      .pll-cr-btn:hover { background: rgba(255,255,255,0.26); transform: translateY(-1px); }
      .pll-cr-btn.active { background: #F17215; border-color: #F17215; color: #fff; }
      .pll-cr-btn-accent {
        background: #F17215; border-color: #ffb878; color: #fff; font-weight: 700;
      }
      .pll-cr-btn-accent:hover { background: #d95f0e; }
      .pll-cr-page-ind {
        font-size: 12px; font-weight: 600; color: #ffe3c4;
        display: inline-flex; align-items: center; gap: 5px;
      }
      .pll-cr-page-input {
        width: 46px; padding: 4px 6px; border-radius: 5px; border: 1px solid rgba(255,255,255,0.35);
        background: rgba(0,0,0,0.28); color: #fff; text-align: center; font-size: 12px; font-weight: 700;
      }

      .pll-cr-stage {
        flex: 1; overflow-y: auto; overflow-x: auto; position: relative;
        -webkit-overflow-scrolling: touch;
        background: #e9edf2;
        padding: 18px 14px;
        display: block;
        text-align: center;
        transition: background 0.2s ease;
      }
      .pll-cr-stage.theme-sepia { background: #ede3cf; }
      .pll-cr-stage.theme-dark { background: #141b24; }

      .pll-cr-page-card {
        display: block;
        background: #fff;
        box-shadow: 0 8px 28px rgba(0,0,0,0.16);
        border-radius: 6px;
        overflow: hidden;
        position: relative;
        margin: 0 auto 18px;
        max-width: 100%;
      }
      .pll-cr-page-placeholder {
        display: flex; align-items: center; justify-content: center;
        color: #64748b; font-size: 13px; font-weight: 600;
        max-width: 100%;
        background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
        background-size: 200% 100%;
        animation: pllShimmer 1.4s infinite;
      }
      @keyframes pllShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      .pll-cr-stage.theme-sepia .pll-cr-page-card canvas { filter: sepia(0.22) contrast(0.98); }
      .pll-cr-stage.theme-dark .pll-cr-page-card canvas { filter: invert(0.88) hue-rotate(180deg); }
      .pll-cr-page-card canvas {
        display: block; margin: 0 auto; max-width: 100%; height: auto !important;
        -webkit-user-drag: none; user-select: none;
      }
      .pll-cr-page-num {
        text-align: center; font-size: 11px; color: #555;
        background: #f6f7f9; padding: 4px 8px; border-top: 1px solid #e5e7eb;
        font-weight: 600;
      }
      .pll-cr-stage.theme-dark .pll-cr-page-num { background: #1e293b; color: #cbd5e1; border-top-color: #334155; }

      .pll-cr-text-card {
        width: min(820px, 100%);
        margin: 0 auto;
        text-align: start;
        background: #fffdf8; color: #1a1a1a;
        padding: 24px 26px; border-radius: 10px;
        box-shadow: 0 8px 26px rgba(0,0,0,0.1);
        line-height: 1.85; font-size: 16px;
      }
      .pll-cr-stage.theme-sepia .pll-cr-text-card { background: #fbf4e4; color: #2b2114; }
      .pll-cr-stage.theme-dark .pll-cr-text-card { background: #1e293b; color: #f1f5f9; }

      .pll-cr-loader {
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 48px 20px; gap: 14px; color: #003A70; text-align: center;
      }
      .pll-cr-stage.theme-dark .pll-cr-loader { color: #e2e8f0; }
      .pll-cr-spinner {
        width: 42px; height: 42px; border-radius: 50%;
        border: 4px solid rgba(241,114,21,0.22);
        border-top-color: #F17215;
        animation: pllSpin 0.8s linear infinite;
      }

      .pll-cr-footer {
        background: #fff8ee; color: #333;
        padding: 8px 14px; font-size: 12px;
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
        border-top: 1px solid #ead7be;
        flex-shrink: 0;
      }
      .pll-cr-req-drawer {
        background: #fffbf4; border-top: 2px solid #D95F0E;
        padding: 14px 16px; max-height: 46vh; overflow-y: auto;
        flex-shrink: 0;
      }
      .pll-cr-req-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 8px; margin-top: 8px;
      }
      .pll-cr-req-grid input {
        width: 100%; padding: 9px 10px; border-radius: 6px;
        border: 1px solid #c9b59c; font-size: 14px; font-family: inherit;
      }
      .pll-cr-handoff { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }

      /* Mobile & Tablet Auto-Fitting Reader */
      @media (max-width: 768px) {
        .pll-cr-backdrop { padding: 0; }
        .pll-cr-shell {
          width: 100vw; height: 100vh; height: 100dvh;
          border-radius: 0; border: 0;
        }
        .pll-cr-header { padding: 10px 12px; }
        .pll-cr-sub { display: none; }
        .pll-cr-toolbar {
          padding: 7px 10px; gap: 6px;
          justify-content: space-between;
        }
        .pll-cr-group { gap: 5px; width: 100%; justify-content: space-between; }
        .pll-cr-btn { padding: 6px 9px; font-size: 11.5px; min-height: 36px; }
        .pll-cr-hide-mobile { display: none !important; }
        .pll-cr-stage { padding: 12px 8px; }
        .pll-cr-page-card { margin-bottom: 12px; border-radius: 4px; }
        .pll-cr-text-card { padding: 18px 16px; font-size: 15px; }
        .pll-cr-footer {
          padding: 7px 12px calc(7px + env(safe-area-inset-bottom, 0px));
          font-size: 11px;
        }
        .pll-cr-footer-hint { display: none; }
      }

      @media (max-height: 500px) and (orientation: landscape) {
        .pll-cr-header { padding: 6px 12px; }
        .pll-cr-toolbar { padding: 4px 10px; }
        .pll-cr-footer { display: none; }
      }
      @media (max-width: 340px) {
        .pll-cr-btn { padding: 5px 7px; font-size: 11px; }
        .pll-cr-page-input { width: 38px; }
      }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
      }

      @keyframes pllSpin { to { transform: rotate(360deg); } }
      @keyframes pllFadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes pllSlideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
    `;
    document.head.appendChild(style);
  }

  function openBookReader({ title, category, url, fallbackText, scriptClass, openRequestInitially }) {
    ensureReaderStyles();

    const existing = document.getElementById('pllCanvasReaderBackdrop');
    if (existing) existing.remove();

    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const safeTitle = esc(title || 'Document Reader');
    const safeCat = esc(category || 'Punjab Lok Lehar Library');
    const rawUrl = (url || '').trim();
    const isPdf = Boolean(rawUrl && (rawUrl.toLowerCase().endsWith('.pdf') || rawUrl.toLowerCase().includes('.pdf?')));

    let mode = isPdf ? 'reader' : 'text';
    let pdfDoc = null;
    let totalPages = 0;
    let currentPage = 1;
    let zoomScale = 1.0;
    let fontPx = 16;
    let theme = 'light';
    let renderToken = 0;
    let lastStageWidth = 0;
    let resizeTimer = null;

    const backdrop = document.createElement('div');
    backdrop.id = 'pllCanvasReaderBackdrop';
    backdrop.className = 'pll-cr-backdrop';
    backdrop.innerHTML = `
      <div class="pll-cr-shell" id="pllCrShell" role="dialog" aria-modal="true" aria-label="${safeTitle}">
        <div class="pll-cr-header">
          <div class="pll-cr-title-wrap">
            <h2 class="pll-cr-title">${safeTitle}</h2>
            <div class="pll-cr-sub">${safeCat} &middot; Open Reading &middot; Punjab Lok Lehar</div>
          </div>
          <button type="button" class="pll-cr-close" id="pllCrCloseBtn" aria-label="Close reader">&times; Close</button>
        </div>

        <div class="pll-cr-toolbar">
          <div class="pll-cr-group">
            ${isPdf ? `
              <button type="button" class="pll-cr-btn active" id="pllCrModeReader">PDF</button>
              <button type="button" class="pll-cr-btn" id="pllCrModeText">Notes</button>
              <button type="button" class="pll-cr-btn" id="pllCrPrevBtn" title="Previous Page" aria-label="Previous page">&larr;</button>
              <span class="pll-cr-page-ind">
                <input type="number" min="1" value="1" class="pll-cr-page-input" id="pllCrPageInput" aria-label="Page number"> / <span id="pllCrTotalPages">...</span>
              </span>
              <button type="button" class="pll-cr-btn" id="pllCrNextBtn" title="Next Page" aria-label="Next page">&rarr;</button>
            ` : ''}
          </div>
          <div class="pll-cr-group">
            <button type="button" class="pll-cr-btn" id="pllCrZoomOut" title="Zoom Out">${isPdf ? '−' : 'A-'}</button>
            <button type="button" class="pll-cr-btn" id="pllCrZoomIn" title="Zoom In">${isPdf ? '+' : 'A+'}</button>
            <button type="button" class="pll-cr-btn" id="pllCrThemeBtn" title="Switch Reading Theme">Light</button>
            <button type="button" class="pll-cr-btn pll-cr-hide-mobile" id="pllCrFsBtn">Fullscreen</button>
            <button type="button" class="pll-cr-btn pll-cr-btn-accent" id="pllCrReqToggle">Request Copy</button>
          </div>
        </div>

        <div class="pll-cr-stage" id="pllCrStage"></div>

        <div class="pll-cr-req-drawer" id="pllCrReqDrawer" style="display:${openRequestInitially ? 'block' : 'none'};">
          <strong style="color:#9b4900;font-size:13.5px;">Request a Copy for Your Computer (Admin Approval)</strong>
          <p style="font-size:12px;color:#444;margin:3px 0 6px;">Reading online is open to everyone. If you need a copy saved to your computer, submit your request below &mdash; our Admin will review and decide whether to send it.</p>
          <form id="pllCrReqForm">
            <div class="pll-cr-req-grid">
              <input type="text" id="pllCrReqName" placeholder="Your Full Name *" required>
              <input type="text" id="pllCrReqContact" placeholder="Email or WhatsApp *" required>
              <input type="text" id="pllCrReqItem" value="${safeTitle}" readonly style="background:#f1ece4;">
              <input type="text" id="pllCrReqReason" placeholder="Purpose (e.g. reading, research) *" required>
            </div>
            <div style="margin-top:9px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button type="submit" class="pll-cr-btn pll-cr-btn-accent" style="padding:7px 14px;">Submit Copy Request</button>
              <button type="button" class="pll-cr-btn" id="pllCrReqCancel" style="background:#eee;color:#222;border-color:#ccc;">Cancel</button>
            </div>
            <div id="pllCrReqMsg" style="display:none;margin-top:8px;font-size:12.5px;font-weight:700;color:#166534;"></div>
            <div id="pllCrReqHandoff" class="pll-cr-handoff" style="display:none;"></div>
          </form>
        </div>

        <div class="pll-cr-footer">
          <span><strong>Open Knowledge Reader</strong> &mdash; Read freely online. Direct file saving is disabled.</span>
          <span class="pll-cr-footer-hint">Need a local copy? Click <strong>Request Copy</strong> above.</span>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const shell = document.getElementById('pllCrShell');
    const stage = document.getElementById('pllCrStage');
    const pageInput = document.getElementById('pllCrPageInput');
    const totalEl = document.getElementById('pllCrTotalPages');

    let pageObserver = null;

    function closeReader() {
      renderToken++;
      clearTimeout(resizeTimer);
      if (pageObserver) { pageObserver.disconnect(); pageObserver = null; }
      window.removeEventListener('resize', onViewportResize);
      window.removeEventListener('orientationchange', onViewportResize);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevBodyOverflow;
      backdrop.remove();
    }

    function onViewportResize() {
      if (!isPdf || mode !== 'reader' || !pdfDoc) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const w = stage.clientWidth;
        if (w > 0 && Math.abs(w - lastStageWidth) > 24) {
          renderPdfPages(currentPage);
        }
      }, 220);
    }

    function onKey(e) {
      if (e.key === 'Escape') closeReader();
      if (isPdf && mode === 'reader' && totalPages > 0 && document.activeElement !== pageInput) {
        if (e.key === 'ArrowRight') goToPage(currentPage + 1);
        if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
      }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 's' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        showReaderToast('Saving is disabled here. Click "Request Copy" to request a file from Admin.');
      }
    }

    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onViewportResize);
    window.addEventListener('orientationchange', onViewportResize);
    document.getElementById('pllCrCloseBtn').addEventListener('click', closeReader);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeReader(); });

    async function renderSinglePage(num, card, myToken, containerWidth, dpr) {
      if (myToken !== renderToken || card.dataset.rendered === '1' || card.dataset.rendering === '1') return;
      card.dataset.rendering = '1';
      try {
        const page = await pdfDoc.getPage(num);
        if (myToken !== renderToken) return;
        const baseVp = page.getViewport({ scale: 1 });
        const fitScale = Math.min(containerWidth / baseVp.width, 2.2);
        const effectiveScale = Math.max(0.45, fitScale * zoomScale);
        const vp = page.getViewport({ scale: effectiveScale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(vp.width * dpr);
        canvas.height = Math.floor(vp.height * dpr);
        canvas.style.width = Math.floor(vp.width) + 'px';
        canvas.style.height = Math.floor(vp.height) + 'px';
        canvas.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          showReaderToast('Reading is open to everyone. To save a copy on your computer, click "Request Copy".');
        });
        canvas.addEventListener('dragstart', (e) => e.preventDefault());

        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        if (myToken !== renderToken) return;

        const ph = card.querySelector('.pll-cr-page-placeholder');
        if (ph) ph.replaceWith(canvas);
        else card.insertBefore(canvas, card.firstChild);
        card.style.width = Math.floor(vp.width) + 'px';
        card.dataset.rendered = '1';
      } catch (err) {
        const ph = card.querySelector('.pll-cr-page-placeholder');
        if (ph) ph.textContent = 'Could not render page ' + num;
      } finally {
        card.dataset.rendering = '0';
      }
    }

    async function renderPdfPages(targetPage) {
      const restorePage = Math.max(1, targetPage || currentPage || 1);
      const myToken = ++renderToken;
      if (pageObserver) { pageObserver.disconnect(); pageObserver = null; }
      stage.innerHTML = `<div class="pll-cr-loader"><div class="pll-cr-spinner"></div><div><strong>Loading book pages...</strong><br><span style="font-size:12px;opacity:0.8;">Auto-fitting pages to your screen</span></div></div>`;

      if (!global.pdfjsLib) {
        stage.innerHTML = `<div class="pll-cr-text-card"><p>PDF renderer is loading. Please refresh the page.</p></div>`;
        return;
      }
      global.pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdfjs/pdf.worker.min.js';

      try {
        if (!pdfDoc) {
          const loadingTask = global.pdfjsLib.getDocument(rawUrl);
          pdfDoc = await loadingTask.promise;
          totalPages = pdfDoc.numPages;
          if (totalEl) totalEl.textContent = String(totalPages);
          if (pageInput) pageInput.max = String(totalPages);
        }
        if (myToken !== renderToken) return;

        const firstPage = await pdfDoc.getPage(1);
        if (myToken !== renderToken) return;
        lastStageWidth = stage.clientWidth;
        const pad = window.innerWidth <= 768 ? 16 : 36;
        const containerWidth = Math.max(260, Math.min(stage.clientWidth - pad, 920));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const baseVp = firstPage.getViewport({ scale: 1 });
        const fitScale = Math.min(containerWidth / baseVp.width, 2.2);
        const effectiveScale = Math.max(0.45, fitScale * zoomScale);
        const firstVp = firstPage.getViewport({ scale: effectiveScale });
        const estW = Math.floor(firstVp.width);
        const estH = Math.floor(firstVp.height);

        stage.innerHTML = '';
        const cards = [];

        for (let num = 1; num <= totalPages; num++) {
          const card = document.createElement('div');
          card.className = 'pll-cr-page-card';
          card.dataset.pageNum = String(num);
          card.style.width = estW + 'px';

          const ph = document.createElement('div');
          ph.className = 'pll-cr-page-placeholder';
          ph.style.width = estW + 'px';
          ph.style.height = estH + 'px';
          ph.textContent = `Loading Page ${num} of ${totalPages}...`;

          const numBar = document.createElement('div');
          numBar.className = 'pll-cr-page-num';
          numBar.textContent = `Page ${num} of ${totalPages}`;

          card.appendChild(ph);
          card.appendChild(numBar);
          stage.appendChild(card);
          cards.push(card);
        }

        const clampedRestore = Math.min(totalPages, restorePage);
        if (clampedRestore > 1 && cards[clampedRestore - 1]) {
          cards[clampedRestore - 1].scrollIntoView({ behavior: 'auto', block: 'start' });
        }

        // Render active page + neighbor immediately
        await renderSinglePage(clampedRestore, cards[clampedRestore - 1], myToken, containerWidth, dpr);
        if (cards[clampedRestore]) renderSinglePage(clampedRestore + 1, cards[clampedRestore], myToken, containerWidth, dpr);

        if ('IntersectionObserver' in global) {
          pageObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                const c = entry.target;
                const pNum = parseInt(c.dataset.pageNum, 10);
                renderSinglePage(pNum, c, myToken, containerWidth, dpr);
              }
            });
          }, { root: stage, rootMargin: '700px 0px' });
          cards.forEach((c) => pageObserver.observe(c));
        } else {
          for (let i = 0; i < cards.length; i++) {
            await renderSinglePage(i + 1, cards[i], myToken, containerWidth, dpr);
          }
        }
      } catch (err) {
        if (myToken !== renderToken) return;
        stage.innerHTML = `<div class="pll-cr-text-card"><h3>Unable to render PDF pages</h3><p style="font-size:13px;color:#555;">${esc(err && err.message ? err.message : 'Please ensure the site is served over HTTP or GitHub Pages.')}</p></div>`;
      }
    }

    function goToPage(p) {
      if (!totalPages) return;
      const clamped = Math.max(1, Math.min(totalPages, p));
      currentPage = clamped;
      if (pageInput) pageInput.value = String(clamped);
      const target = stage.querySelector(`.pll-cr-page-card[data-page-num="${clamped}"]`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    stage.addEventListener('scroll', () => {
      if (!isPdf || mode !== 'reader') return;
      const cards = stage.querySelectorAll('.pll-cr-page-card');
      const mid = stage.getBoundingClientRect().top + 120;
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          const p = parseInt(c.dataset.pageNum, 10);
          if (p && p !== currentPage) {
            currentPage = p;
            if (pageInput) pageInput.value = String(p);
          }
          break;
        }
      }
    });

    function renderStage() {
      if (mode === 'text' || !isPdf) {
        stage.innerHTML = `
          <div class="pll-cr-text-card ${esc(scriptClass || '')}" id="pllCrTextBody" style="font-size:${fontPx}px;">
            ${fallbackText || '<p>Explore the details of this work or click <strong>Request Copy</strong> to ask our Admin for a file copy.</p>'}
          </div>
        `;
        return;
      }
      renderPdfPages(currentPage);
    }

    const mReader = document.getElementById('pllCrModeReader');
    const mText = document.getElementById('pllCrModeText');
    if (mReader) mReader.addEventListener('click', () => { mode = 'reader'; mReader.classList.add('active'); if (mText) mText.classList.remove('active'); renderStage(); });
    if (mText) mText.addEventListener('click', () => { mode = 'text'; mText.classList.add('active'); if (mReader) mReader.classList.remove('active'); renderStage(); });

    const prevBtn = document.getElementById('pllCrPrevBtn');
    const nextBtn = document.getElementById('pllCrNextBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToPage(currentPage + 1));
    if (pageInput) pageInput.addEventListener('change', () => goToPage(parseInt(pageInput.value, 10) || 1));

    document.getElementById('pllCrZoomOut').addEventListener('click', () => {
      if (isPdf && mode === 'reader') {
        zoomScale = Math.max(0.65, +(zoomScale - 0.15).toFixed(2));
        renderPdfPages(currentPage);
      } else {
        fontPx = Math.max(12, fontPx - 2);
        const tb = document.getElementById('pllCrTextBody');
        if (tb) tb.style.fontSize = fontPx + 'px';
      }
    });
    document.getElementById('pllCrZoomIn').addEventListener('click', () => {
      if (isPdf && mode === 'reader') {
        zoomScale = Math.min(2.0, +(zoomScale + 0.15).toFixed(2));
        renderPdfPages(currentPage);
      } else {
        fontPx = Math.min(28, fontPx + 2);
        const tb = document.getElementById('pllCrTextBody');
        if (tb) tb.style.fontSize = fontPx + 'px';
      }
    });

    const themeBtn = document.getElementById('pllCrThemeBtn');
    themeBtn.addEventListener('click', () => {
      const next = theme === 'light' ? 'sepia' : (theme === 'sepia' ? 'dark' : 'light');
      theme = next;
      stage.classList.remove('theme-sepia', 'theme-dark');
      if (next !== 'light') stage.classList.add('theme-' + next);
      themeBtn.textContent = next.charAt(0).toUpperCase() + next.slice(1);
    });

    const fsBtn = document.getElementById('pllCrFsBtn');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        const isFs = shell.classList.toggle('is-fullscreen');
        fsBtn.textContent = isFs ? 'Exit Fullscreen' : 'Fullscreen';
        setTimeout(() => { if (isPdf && mode === 'reader') renderPdfPages(currentPage); }, 80);
      });
    }

    const reqDrawer = document.getElementById('pllCrReqDrawer');
    document.getElementById('pllCrReqToggle').addEventListener('click', () => {
      reqDrawer.style.display = reqDrawer.style.display === 'none' ? 'block' : 'none';
    });
    document.getElementById('pllCrReqCancel').addEventListener('click', () => {
      reqDrawer.style.display = 'none';
    });

    document.getElementById('pllCrReqForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('pllCrReqName').value.trim();
      const contact = document.getElementById('pllCrReqContact').value.trim();
      const reason = document.getElementById('pllCrReqReason').value.trim();
      const ref = 'PLL-' + String(Math.floor(1000 + Math.random() * 9000));
      const list = getDownloadRequests();
      list.unshift({
        ref, itemTitle: title, category: category || 'Library',
        name, contact, reason, status: 'Pending Review',
        createdAt: new Date().toLocaleDateString()
      });
      saveDownloadRequests(list);
      if (typeof global.renderAdminDownloadRequests === 'function') {
        try { global.renderAdminDownloadRequests(); } catch (err) {}
      }

      const body = `Copy Request #${ref}\nItem: ${title}\nCategory: ${category || 'Library'}\nName: ${name}\nContact: ${contact}\nPurpose: ${reason}`;
      const mailHref = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent('Copy Request ' + ref + ' — ' + title)}&body=${encodeURIComponent(body)}`;
      const waHref = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(body)}`;

      const msgEl = document.getElementById('pllCrReqMsg');
      msgEl.style.display = 'block';
      msgEl.textContent = `Request #${ref} saved! Click below to send directly to Admin for approval:`;
      const handoff = document.getElementById('pllCrReqHandoff');
      handoff.style.display = 'flex';
      handoff.innerHTML = `
        <a href="${mailHref}" class="pll-cr-btn pll-cr-btn-accent" style="padding:7px 14px;">Send via Email to Admin &rarr;</a>
        <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="pll-cr-btn" style="background:#166534;border-color:#166534;padding:7px 14px;">Send via WhatsApp &rarr;</a>
      `;
      e.target.reset();
      document.getElementById('pllCrReqItem').value = title || '';
    });

    renderStage();
  }

  global.PLLReader = { open: openBookReader };
})(window);
