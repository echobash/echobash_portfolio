/* echobash.com: nav, counters, carousel, lightbox, photo filters, scroll reveal, redirect countdown. No dependencies. */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;


    /* ── Nav background on scroll ──────────────────── */
    var nav = document.querySelector('.cf-nav');
    if (nav) {
        var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 10); };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ── Mobile / tablet menu ──────────────────────── */
    var menuBtn = document.querySelector('.cf-menu');
    if (nav && menuBtn) {
        var setMenu = function (open) {
            nav.classList.toggle('open', open);
            menuBtn.setAttribute('aria-expanded', String(open));
            menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        };
        menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
        nav.querySelectorAll('.cf-links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
        window.addEventListener('resize', function () { if (window.innerWidth >= 1100) setMenu(false); });
    }

    /* ── Count-up numbers ──────────────────────────── */
    var counters = document.querySelectorAll('[data-count]');
    function countUp(el) {
        var target = parseFloat(el.getAttribute('data-count'));
        var suffix = el.getAttribute('data-suffix') || '';
        if (reduceMotion) { el.textContent = target.toLocaleString() + suffix; return; }
        var start = null, dur = 1400;
        function step(t) {
            if (!start) start = t;
            var k = Math.min((t - start) / dur, 1);
            var eased = 1 - Math.pow(1 - k, 3);
            el.textContent = Math.round(target * eased).toLocaleString() + suffix;
            if (k < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }
    if ('IntersectionObserver' in window) {
        var co = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
        }, { threshold: 0.4 });
        counters.forEach(function (el) { co.observe(el); });
    }

    /* ── Redirect countdown (toolkit) ──────────────── */
    var cd = document.querySelector('[data-redirect]');
    if (cd) {
        var url = cd.getAttribute('data-redirect');
        var total = parseInt(cd.getAttribute('data-seconds'), 10) || 10, left = total;
        var num = cd.querySelector('span'), ring = cd;
        var tick = setInterval(function () {
            left--;
            num.textContent = Math.max(left, 0);
            ring.style.setProperty('--p', (left / total * 100) + '%');
            if (left <= 0) { clearInterval(tick); window.location.replace(url); }
        }, 1000);
        var stop = document.querySelector('[data-stay]');
        if (stop) stop.addEventListener('click', function () {
            clearInterval(tick);
            cd.parentNode.innerHTML = '<span>Redirect cancelled. Take your time.</span>';
        });
    }

    /* ── Scroll reveal ─────────────────────────────── */
    var reveals = document.querySelectorAll('.cf-reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(function (el) { io.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('in'); });
    }

    /* ── Lightbox ──────────────────────────────────── */
    var lb = document.createElement('div');
    lb.className = 'cf-lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML =
        '<div class="cf-lb-top"><span class="cf-lb-count"></span>' +
        '<button type="button" class="close" aria-label="Close"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></button></div>' +
        '<div class="cf-lb-stage">' +
        '<button type="button" class="prev" aria-label="Previous photo"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg></button>' +
        '<img alt="">' +
        '<button type="button" class="next" aria-label="Next photo"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg></button>' +
        '</div><div class="cf-lb-cap"></div>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.cf-lb-cap');
    var lbCount = lb.querySelector('.cf-lb-count');
    var lbItems = [], lbIndex = 0, lastFocus = null;

    function itemsFor(group) {
        var seen = {}, out = [];
        document.querySelectorAll('[data-lb="' + group + '"]').forEach(function (el) {
            if (el.closest('.hide')) return;
            var src = el.getAttribute('data-full');
            if (seen[src]) return;
            seen[src] = true;
            out.push({ src: src, cap: el.getAttribute('data-cap') || '', sub: el.getAttribute('data-sub') || '' });
        });
        return out;
    }

    function showLb(i) {
        if (!lbItems.length) return;
        lbIndex = (i + lbItems.length) % lbItems.length;
        var it = lbItems[lbIndex];
        lbImg.classList.remove('swap');
        void lbImg.offsetWidth;
        lbImg.classList.add('swap');
        lbImg.src = it.src;
        lbImg.alt = it.cap;
        lbCap.innerHTML = '';
        lbCap.appendChild(document.createTextNode(it.cap));
        if (it.sub) {
            var s = document.createElement('small');
            s.textContent = it.sub;
            lbCap.appendChild(s);
        }
        lbCount.textContent = (lbIndex + 1) + ' / ' + lbItems.length;
        [1, -1].forEach(function (d) {
            var n = lbItems[(lbIndex + d + lbItems.length) % lbItems.length];
            if (n) { var p = new Image(); p.src = n.src; }
        });
    }

    function openLb(group, src) {
        lbItems = itemsFor(group);
        var start = 0;
        lbItems.forEach(function (it, k) { if (it.src === src) start = k; });
        lastFocus = document.activeElement;
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
        showLb(start);
        lb.querySelector('.close').focus();
        pauseAll(true);
    }

    function closeLb() {
        lb.classList.remove('open');
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
        pauseAll(false);
    }

    document.addEventListener('click', function (e) {
        var t = e.target.closest('[data-lb]');
        if (!t || lb.contains(t)) return;
        e.preventDefault();
        openLb(t.getAttribute('data-lb'), t.getAttribute('data-full'));
    });
    lb.querySelector('.close').addEventListener('click', closeLb);
    lb.querySelector('.prev').addEventListener('click', function () { showLb(lbIndex - 1); });
    lb.querySelector('.next').addEventListener('click', function () { showLb(lbIndex + 1); });
    lb.addEventListener('click', function (e) {
        if (e.target === lb || e.target.classList.contains('cf-lb-stage')) closeLb();
    });
    document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') closeLb();
        else if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
        else if (e.key === 'ArrowRight') showLb(lbIndex + 1);
    });
    swipe(lb.querySelector('.cf-lb-stage'), function () { showLb(lbIndex + 1); }, function () { showLb(lbIndex - 1); });

    function swipe(el, onLeft, onRight) {
        var x0 = null, y0 = null;
        el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
        el.addEventListener('touchend', function (e) {
            if (x0 === null) return;
            var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? onLeft() : onRight(); }
            x0 = null;
        }, { passive: true });
    }

    /* ── Carousel ──────────────────────────────────── */
    var carousels = [];

    document.querySelectorAll('.cf-carousel').forEach(function (root) {
        var slides = root.querySelectorAll('.cf-slide');
        var thumbs = document.querySelectorAll('[data-goto="' + root.id + '"]');
        var counter = root.querySelector('.cf-counter b');
        var bar = root.querySelector('.cf-progress i');
        var delay = parseInt(root.getAttribute('data-autoplay'), 10) || 0;
        var i = 0, timer = null, held = false, hovered = false, lbOpen = false;

        function go(n) {
            slides[i].classList.remove('on');
            if (thumbs[i]) { thumbs[i].classList.remove('on'); thumbs[i].removeAttribute('aria-current'); }
            i = (n + slides.length) % slides.length;
            slides[i].classList.add('on');
            if (thumbs[i]) {
                thumbs[i].classList.add('on');
                thumbs[i].setAttribute('aria-current', 'true');
                var strip = thumbs[i].parentNode;
                strip.scrollTo({ left: thumbs[i].offsetLeft - strip.clientWidth / 2 + thumbs[i].clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
            }
            if (counter) counter.textContent = i + 1;
            restart();
        }

        function restart() {
            clearTimeout(timer);
            if (bar) { bar.style.transition = 'none'; bar.style.width = '0'; }
            if (!delay || reduceMotion || held || hovered || lbOpen || document.hidden) return;
            if (bar) {
                void bar.offsetWidth;
                bar.style.transition = 'width ' + delay + 'ms linear';
                bar.style.width = '100%';
            }
            timer = setTimeout(function () { go(i + 1); }, delay);
        }

        root.querySelector('.prev').addEventListener('click', function () { held = true; go(i - 1); });
        root.querySelector('.next').addEventListener('click', function () { held = true; go(i + 1); });
        thumbs.forEach(function (t, k) { t.addEventListener('click', function () { held = true; go(k); }); });
        root.addEventListener('mouseenter', function () { hovered = true; restart(); });
        root.addEventListener('mouseleave', function () { hovered = false; restart(); });
        root.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { held = true; go(i - 1); }
            if (e.key === 'ArrowRight') { held = true; go(i + 1); }
        });
        swipe(root, function () { held = true; go(i + 1); }, function () { held = true; go(i - 1); });
        document.addEventListener('visibilitychange', restart);

        carousels.push(function (open) { lbOpen = open; restart(); });
        go(0);
    });

    function pauseAll(open) { carousels.forEach(function (f) { f(open); }); }

    /* ── Photo wall filters (index) ────────────────── */
    var filters = document.querySelectorAll('.cf-filter');
    filters.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var f = btn.getAttribute('data-filter');
            filters.forEach(function (b) { b.classList.toggle('on', b === btn); b.setAttribute('aria-pressed', b === btn); });
            document.querySelectorAll('.cf-shot[data-ev]').forEach(function (s) {
                s.classList.toggle('hide', f !== 'all' && s.getAttribute('data-ev') !== f);
            });
        });
    });


    /* ── Visiting card: "View my card" button or echobash.com/#card ── */
    (function () {
  const dlg = document.getElementById('vcDlg');
  if (!dlg) return;
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PHOTO = 'images/web/ali-card.webp';

  /* Tiny QR encoder: byte mode, error-correction level M, versions 1–6.
     Returns the dark-module path (in module units, 4-module quiet zone) and the full size. */
  const qrPath = (text) => {
    const T = { 1: [16, 10, 1], 2: [28, 16, 1], 3: [44, 26, 1], 4: [64, 18, 2], 5: [86, 24, 2], 6: [108, 16, 4] };
    const AL = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34] };
    const EXP = new Array(512), LOG = new Array(256);
    for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
    const ecc = (data, n) => {
      let g = [1];
      for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); g.forEach((c, j) => { ng[j] ^= c; ng[j + 1] ^= mul(c, EXP[i]); }); g = ng; }
      const msg = data.concat(new Array(n).fill(0));
      for (let i = 0; i < data.length; i++) { const c = msg[i]; if (c) for (let j = 1; j < g.length; j++) msg[i + j] ^= mul(g[j], c); }
      return msg.slice(data.length);
    };
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1;
    while (ver < 6 && 12 + 8 * bytes.length > T[ver][0] * 8) ver++;   // 4-bit mode + 8-bit length + data
    const [total, ecn, nb] = T[ver];
    let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map(b => b.toString(2).padStart(8, '0')).join('');
    bits += '0'.repeat(Math.min(4, total * 8 - bits.length)); bits += '0'.repeat((8 - bits.length % 8) % 8);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8), 2));
    for (let k = 0; cw.length < total; k++) cw.push(k % 2 ? 0x11 : 0xec);
    const bs = total / nb, blocks = [], ecs = [];
    for (let i = 0; i < nb; i++) { blocks.push(cw.slice(i * bs, (i + 1) * bs)); ecs.push(ecc(blocks[i], ecn)); }
    const out = [];
    for (let i = 0; i < bs; i++) blocks.forEach(b => out.push(b[i]));
    for (let i = 0; i < ecn; i++) ecs.forEach(e => out.push(e[i]));
    const stream = out.map(b => b.toString(2).padStart(8, '0')).join('');
    const n = 17 + 4 * ver;
    const MASKS = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => (r * c) % 2 + (r * c) % 3 === 0,
      (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0, (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0];
    const build = (mask) => {
      const M = Array.from({ length: n }, () => new Array(n).fill(null));
      const finder = (r, c) => { for (let dr = -1; dr < 8; dr++) for (let dc = -1; dc < 8; dc++) {
        const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        M[rr][cc] = ((dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) || (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)) ? 1 : 0; } };
      finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
      for (let i = 8; i < n - 8; i++) M[6][i] = M[i][6] = i % 2 ? 0 : 1;
      for (const r of AL[ver]) for (const c of AL[ver]) { if (M[r][c] !== null) continue;
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) M[r + dr][c + dc] = Math.max(Math.abs(dr), Math.abs(dc)) !== 1 ? 1 : 0; }
      M[4 * ver + 9][8] = 1;
      const f1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
      const f2 = [[n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8],
        [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1]];
      f1.concat(f2).forEach(([r, c]) => { M[r][c] = 0; });
      const res = M.map(row => row.map(v => v !== null));
      let idx = 0;
      for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) {
        if (c === 6) c--;
        for (let k = 0; k < n; k++) { const r = up ? n - 1 - k : k;
          for (const cc of [c, c - 1]) { if (res[r][cc]) continue;
            const b = idx < stream.length ? +stream[idx] : 0; idx++;
            M[r][cc] = b ^ (MASKS[mask](r, cc) ? 1 : 0); } }
      }
      let v = mask << 10; for (let i = 14; i >= 10; i--) if (v & (1 << i)) v ^= 0x537 << (i - 10);
      const f = ((mask << 10) | v) ^ 0x5412;    // ECC level M = 00
      for (let i = 0; i < 15; i++) { const bit = (f >> (14 - i)) & 1; M[f1[i][0]][f1[i][1]] = bit; M[f2[i][0]][f2[i][1]] = bit; }
      return M;
    };
    const penalty = (M) => {
      let p = 0;
      for (const grid of [M, M[0].map((_, c) => M.map(r => r[c]))]) for (const row of grid) {
        let run = 1;
        for (let i = 1; i <= n; i++) { if (i < n && row[i] === row[i - 1]) run++; else { if (run >= 5) p += run - 2; run = 1; } }
        const s = row.join(''); p += 40 * ((s.match(/10111010000/g) || []).length + (s.match(/00001011101/g) || []).length);
      }
      for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) if (M[r][c] === M[r + 1][c] && M[r][c] === M[r][c + 1] && M[r][c] === M[r + 1][c + 1]) p += 3;
      const dark = M.flat().reduce((a, b) => a + b, 0); p += 10 * Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n));
      return p;
    };
    let best = null, bestP = Infinity;
    for (let m = 0; m < 8; m++) { const M = build(m), pp = penalty(M); if (pp < bestP) { bestP = pp; best = M; } }
    let d = '';
    best.forEach((row, r) => row.forEach((v, c) => { if (v) d += `M${c + 4} ${r + 4}h1v1h-1z`; }));
    return { d, size: n + 8 };
  };
  const makeQr = qrPath;

  function flipCard(back = !$('vc').classList.contains('flip')) {
    $('vc').classList.toggle('flip', back);
    $('vcFront').inert = back; $('vcBack').inert = !back;
  }
  function openMsg() {
    $('vcPhoto').style.backgroundImage = `url(${PHOTO})`;
    if (dlg.open) return;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    flipCard(false);
  }
  document.querySelectorAll('[data-vc-open]').forEach((b) => b.addEventListener('click', openMsg));
  $('vcClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  // closing drops #card from the address bar, so the link can be opened again
  dlg.addEventListener('close', () => { if (location.hash === '#card') history.replaceState(null, '', location.pathname + location.search); });
  $('vcFlip').addEventListener('click', () => flipCard());

  // contact QR on the back
  try {
    const { d, size } = makeQr('MECARD:N:Ali Anwar;TEL:+917018002648;EMAIL:anwarali377@gmail.com;URL:echobash.com;;');
    $('vcQr').setAttribute('viewBox', `0 0 ${size} ${size}`); $('vcQr').querySelector('path').setAttribute('d', d);
  } catch (e) { $('vcQr').remove(); dlg.querySelector('.vc-scan').remove(); }

  // the card leans towards the mouse, and its shine follows
  const tilt = $('vcTilt'), dock = $('vcDock'), icons = [...dock.children], url = $('vcUrl');
  const lean = (rx, ry) => { tilt.style.setProperty('--rx', rx + 'deg'); tilt.style.setProperty('--ry', ry + 'deg'); };
  dlg.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches) return;
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    lean(ny * -12, nx * 16);
    tilt.style.setProperty('--gx', (nx + .5) * 100 + '%'); tilt.style.setProperty('--gy', (ny + .5) * 100 + '%');
    // icons swell near the pointer, like a dock
    const r = dock.getBoundingClientRect(), near = e.clientY > r.top - 10 && e.clientY < r.bottom + 10;
    icons.forEach((a, i) => {
      const dx = Math.abs(e.clientX - (r.left + (i % 8 + .5) * r.width / 8));
      a.style.setProperty('--s', near && r.width > 450 ? 1 + .42 * Math.max(0, 1 - dx / 120) : 1);
    });
  });
  dlg.addEventListener('pointerleave', () => lean(0, 0));

  // the prompt types out whichever link you point at
  const idle = matchMedia('(hover: hover)').matches ? 'hover_an_icon' : 'tap_an_icon';
  let typing = 0;
  const type = (txt) => {
    clearInterval(typing);
    if (reduced.matches) { url.textContent = txt; return; }
    let i = 0; url.textContent = '';
    typing = setInterval(() => { url.textContent = txt.slice(0, ++i); if (i >= txt.length) clearInterval(typing); }, 14);
  };
  url.textContent = idle;
  icons.forEach((a) => { a.addEventListener('pointerenter', () => type(a.dataset.url)); a.addEventListener('focus', () => type(a.dataset.url)); });
  dock.addEventListener('pointerleave', () => type(idle));
  dlg.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied!'; }
    catch (e) { getSelection().selectAllChildren(b.previousElementSibling); b.textContent = 'Selected'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 1500);
  }));

  // echobash.com/#card opens the card directly
  const fromHash = () => { if (location.hash === '#card') openMsg(); };
  window.addEventListener('hashchange', fromHash);
  fromHash();
    })();

    /* ── Profile panel dock: icons swell near the mouse, like the macOS Dock ── */
    var hDock = document.querySelector('.h-dock');
    if (hDock && !reduceMotion) {
        var hIcons = [].slice.call(hDock.querySelectorAll('a'));
        var hCard = hDock.closest('.h-card') || hDock;
        hCard.addEventListener('pointermove', function (e) {
            if (e.pointerType !== 'mouse') return;
            var r = hDock.getBoundingClientRect();
            var near = e.clientY > r.top - 24 && e.clientY < r.bottom + 12 && e.clientX > r.left - 30 && e.clientX < r.right + 30;
            hIcons.forEach(function (a) {
                var b = a.getBoundingClientRect();
                var dx = Math.abs(e.clientX - (b.left + b.width / 2));
                a.style.setProperty('--s', near ? 1 + 0.45 * Math.max(0, 1 - dx / 90) : 1);
            });
        });
        hCard.addEventListener('pointerleave', function () {
            hIcons.forEach(function (a) { a.style.setProperty('--s', 1); });
        });
    }
})();

/* In-page video player: clicking a video card plays it here instead of sending people to YouTube.
   Built from the .cf-vid cards on the page, so every page with cards gets the same player.
   Ctrl/Cmd/middle-click and file:// pages keep the plain YouTube link. */
(() => {
  const cards = [...document.querySelectorAll('a.cf-vid[href*="youtube.com/watch"], a.cf-vid[href*="youtu.be/"]')];
  if (!cards.length || location.protocol === 'file:' || typeof HTMLDialogElement !== 'function') return;
  const idOf = (href) => { const u = new URL(href, location.href); return u.searchParams.get('v') || u.pathname.split('/').pop(); };
  const text = (el, sel) => (el.querySelector(sel)?.textContent || '').trim();
  const kind = (el) => ['sec', 'sys', 'net'].find((k) => el.classList.contains(k)) || 'net';
  const vids = []; const seen = new Set();
  cards.forEach((a) => {
    const id = idOf(a.href); a.dataset.vpId = id;
    if (seen.has(id)) return; seen.add(id);
    vids.push({ id, href: a.href, kind: kind(a), tag: text(a, '.cf-vid-tag'), title: text(a, 'h3'), sub: text(a, 'p'), rel: text(a, '.cf-vid-rel') });
  });
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ext = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 17L17 7M8 7h9v9"/></svg>';
  const dlg = document.createElement('dialog');
  dlg.className = 'cf-vp'; dlg.setAttribute('aria-labelledby', 'cfVpTitle');
  dlg.innerHTML = `<div class="cf-vp-box">
    <button type="button" class="cf-vp-x" aria-label="Close">&times;</button>
    <div class="cf-vp-head">
      <div><span class="cf-eyebrow">// echobash on youtube</span><h2 id="cfVpTitle" tabindex="-1">I explain the systems I build</h2></div>
      <a class="cf-vp-sub" href="https://www.youtube.com/@echobash?sub_confirmation=1" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8Z"/><path fill="#ff0033" d="m9.8 15.1 5.8-3.1-5.8-3.1z"/></svg>Subscribe</a>
    </div>
    <div class="cf-vp-main">
      <div class="cf-vp-screen"></div>
      <div class="cf-vp-now" aria-live="polite"><span class="cf-vid-tag"></span><h3></h3><p></p><span class="rel"></span><a class="cf-vp-yt" target="_blank" rel="noopener noreferrer">Watch on YouTube ${ext}</a></div>
    </div>
    <div class="cf-vp-list-h"><span>// ${vids.length > 1 ? 'more episodes' : 'episode'}</span><a href="https://www.youtube.com/@echobash/videos" target="_blank" rel="noopener noreferrer">All videos &rarr;</a></div>
    <div class="cf-vp-list" role="list"></div>
  </div>`;
  document.body.appendChild(dlg);
  const $ = (s) => dlg.querySelector(s);
  const list = $('.cf-vp-list');
  vids.forEach((v, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cf-vp-item ' + v.kind; b.setAttribute('role', 'listitem');
    b.innerHTML = `<img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" width="320" height="180" loading="lazy" decoding="async"><b>${esc(v.title)}</b>`;
    b.addEventListener('click', () => play(i));
    list.appendChild(b);
  });
  if (vids.length < 2) { list.hidden = true; }
  function play(i) {
    const v = vids[i];
    $('.cf-vp-screen').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    const now = $('.cf-vp-now'); now.className = 'cf-vp-now ' + v.kind;
    $('.cf-vp-now .cf-vid-tag').textContent = v.tag; $('.cf-vp-now h3').textContent = v.title;
    $('.cf-vp-now p').textContent = v.sub; $('.cf-vp-now .rel').textContent = v.rel; $('.cf-vp-now .rel').hidden = !v.rel;
    $('.cf-vp-yt').href = v.href;
    list.querySelectorAll('.cf-vp-item').forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    list.children[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
  const close = () => dlg.close();
  $('.cf-vp-x').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => { $('.cf-vp-screen').innerHTML = ''; });   // stops the video
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a.cf-vid[data-vp-id]');
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    play(Math.max(0, vids.findIndex((v) => v.id === a.dataset.vpId)));
    dlg.showModal(); $('#cfVpTitle').focus({ preventScroll: true });
  });
})();
