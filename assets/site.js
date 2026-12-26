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
})();
