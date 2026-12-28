/* /kit page logic: copy buttons, experience counter and the template builder.
   Template text lives in kit-templates.js. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- copy ---------- */
  var toast = document.querySelector('.kit-toast'), timer;
  function show(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove('on'); }, 1600); }
  function legacyCopy(text) {
    return new Promise(function (ok, fail) {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? ok() : fail(); } catch (e) { fail(e); } finally { document.body.removeChild(ta); }
    });
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    return legacyCopy(text);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy],[data-copy-target]'); if (!b) return;
    var text;
    if (b.hasAttribute('data-copy')) text = b.getAttribute('data-copy');
    else { var t = document.querySelector(b.getAttribute('data-copy-target')); text = t ? ('value' in t ? t.value : t.textContent) : ''; }
    if (!text || !text.trim()) return;
    copy(text.trim()).then(function () { b.classList.add('copied'); setTimeout(function () { b.classList.remove('copied'); }, 1400); show('Copied to clipboard'); }, function () { show('Copy failed. Select the text instead.'); });
  });

  /* ---------- experience, counted from Aug 2018 ---------- */
  var start = new Date(2018, 7, 1), now = new Date();
  var months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  var years = Math.floor(months / 12), rest = months % 12;
  var EXP = years + '+ years';
  function setExp(id, v) { var el = $(id); if (!el) return; el.setAttribute('data-copy', v); el.querySelector('b').textContent = v; }
  setExp('exp-full', years + ' years ' + rest + ' months');
  setExp('exp-years', String(years));
  setExp('exp-months', String(rest));

  /* ---------- character counts on bios ---------- */
  document.querySelectorAll('[data-count-for]').forEach(function (c) { c.textContent = $(c.getAttribute('data-count-for')).textContent.trim().length + ' chars'; });

  /* ---------- template builder ---------- */
  var DATA = window.KIT_TEMPLATES; if (!DATA || !$('t-builder')) return;
  var state = { cat: DATA[0].id, sit: null, fmt: null };
  var catBox = $('t-cats'), sitSel = $('t-sit'), fmtBox = $('t-fmt'), body = $('t-text'), subj = $('t-subject'), subjWrap = $('t-subject-wrap');
  var FIELDS = ['name', 'company', 'role', 'link', 'slot', 'why'];
  var DEFAULTS = { name: '[Name]', company: '[Company]', role: '[Role]', slot: '[day and time]' };

  function cat() { return DATA.filter(function (c) { return c.id === state.cat; })[0]; }
  function sit() { return cat().situations.filter(function (s) { return s.id === state.sit; })[0]; }
  function fmt() { return sit().formats.filter(function (f) { return f.id === state.fmt; })[0]; }
  function today() { return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function v(id) { return $('f-' + id).value.trim(); }

  function fill(str) {
    var link = v('link'), why = v('why'), f = fmt();
    var name = v('name') || (state.cat === 'cover' ? 'Hiring Manager' : DEFAULTS.name);
    return str
      .replace(/\{name\}/g, name)
      .replace(/\{company\}/g, v('company') || DEFAULTS.company)
      .replace(/\{role\}/g, v('role') || DEFAULTS.role)
      .replace(/\{slot\}/g, v('slot') || DEFAULTS.slot)
      .replace(/\{link_paren\}/g, link ? ' (' + link + ')' : '')
      .replace(/\{why\}/g, why ? ' ' + why.replace(/\s+$/, '') : '')
      .replace(/\{exp\}/g, EXP)
      .replace(/\{date\}/g, today());
  }

  function renderCats() {
    catBox.innerHTML = '';
    DATA.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'kit-cat kit-cat-' + c.id; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', c.id === state.cat ? 'true' : 'false');
      b.innerHTML = '<span class="ic" aria-hidden="true">' + c.icon + '</span><span>' + c.label + '</span>';
      b.addEventListener('click', function () { state.cat = c.id; state.sit = null; state.fmt = null; renderAll(); });
      catBox.appendChild(b);
    });
    $('t-builder').setAttribute('data-cat', state.cat);
  }
  function renderSits() {
    var sits = cat().situations;
    if (!state.sit) state.sit = sits[0].id;
    sitSel.innerHTML = sits.map(function (s) { return '<option value="' + s.id + '"' + (s.id === state.sit ? ' selected' : '') + '>' + s.label + '</option>'; }).join('');
    $('t-sit-wrap').hidden = sits.length < 2;
  }
  function renderFmts() {
    var fs = sit().formats;
    if (!state.fmt || !fs.some(function (f) { return f.id === state.fmt; })) state.fmt = fs[0].id;
    fmtBox.innerHTML = '';
    fs.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', f.id === state.fmt ? 'true' : 'false'); b.textContent = f.label;
      b.addEventListener('click', function () { state.fmt = f.id; renderFmts(); renderFields(); renderOut(); });
      fmtBox.appendChild(b);
    });
  }
  function renderFields() {
    var need = fmt().fields;
    FIELDS.forEach(function (id) { $('w-' + id).hidden = need.indexOf(id) < 0; });
    $('l-name').textContent = sit().nameLabel || 'Their first name';
    $('f-name').placeholder = state.cat === 'cover' ? 'Hiring Manager' : 'Priya';
    $('t-nofields').hidden = need.length > 0;
  }
  function renderOut() {
    var f = fmt();
    body.value = fill(f.text);
    subjWrap.hidden = !f.subject;
    if (f.subject) subj.value = fill(f.subject);
    $('t-title').textContent = f.label;
    $('t-hint').textContent = f.hint || '';
    $('t-print').hidden = !f.print;
    count();
  }
  function count() {
    var f = fmt(), n = body.value.length, c = $('t-count');
    if (f.limit) { c.textContent = n + ' / ' + f.limit; c.classList.toggle('over', n > f.limit); }
    else { c.textContent = n + ' chars'; c.classList.remove('over'); }
  }
  function renderAll() { renderCats(); renderSits(); renderFmts(); renderFields(); renderOut(); }

  sitSel.addEventListener('change', function () { state.sit = sitSel.value; state.fmt = null; renderFmts(); renderFields(); renderOut(); });
  FIELDS.forEach(function (id) { $('f-' + id).addEventListener('input', renderOut); });
  body.addEventListener('input', count);
  $('t-clear').addEventListener('click', function () { ['name', 'company', 'link', 'slot', 'why'].forEach(function (id) { $('f-' + id).value = ''; }); renderOut(); $('f-name').focus(); });

  /* Save the cover letter as a PDF through the browser's print dialog. */
  $('t-print').addEventListener('click', function () {
    var w = window.open('', '_blank'); if (!w) { show('Allow pop-ups to save the PDF.'); return; }
    var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var paras = body.value.split(/\n{2,}/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
    w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Ali Anwar - Cover Letter' + (v('company') ? ' - ' + esc(v('company')) : '') + '</title>' +
      '<style>@page{margin:22mm 20mm}body{font:11pt/1.6 Georgia,"Times New Roman",serif;color:#111;max-width:680px;margin:0 auto}h1{font:700 20pt/1.2 Helvetica,Arial,sans-serif;margin:0}' +
      '.sub{font:10pt Helvetica,Arial,sans-serif;color:#555;margin:4px 0 22px;padding-bottom:12px;border-bottom:1px solid #ccc}p{margin:0 0 12px}</style></head><body>' +
      '<h1>Ali Anwar</h1><div class="sub">Senior Platform &amp; Backend Engineer · +91 7018002648 · anwarali377@gmail.com · echobash.com</div>' + paras +
      '<script>window.onload=function(){window.print()}<\/script></body></html>');
    w.document.close();
  });

  renderAll();
})();
