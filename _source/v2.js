/* Safir — October layout behaviour. Pages work without it; this adds the interactions. */
(function () {
  /* Sales contact details: replace with the real WhatsApp number (country code, no +) and email. */
  var SAFIR_WA = '966500000000';
  var SAFIR_EMAIL = 'info@safir.com.sa';

  var T = {};
  try { T = JSON.parse(document.getElementById('i18n').textContent); } catch (e) {}
  function wa(m) { return 'https://wa.me/' + SAFIR_WA + '?text=' + encodeURIComponent(m); }
  function mail(m) { return 'mailto:' + SAFIR_EMAIL + '?subject=' + encodeURIComponent(T.subject || '') + '&body=' + encodeURIComponent(m); }
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* menu */
  var mb = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (mb && nav) mb.addEventListener('click', function () { mb.setAttribute('aria-expanded', nav.classList.toggle('open')); });

  /* quote window */
  var dlg = document.getElementById('quoteDlg');
  window.safirQuote = function (m) {
    m = m || T.msg || '';
    document.getElementById('qdWa').href = wa(m);
    document.getElementById('qdMail').href = mail(m);
    if (dlg && dlg.showModal) dlg.showModal(); else window.open(wa(m), '_blank');
  };
  $$('[data-wa]').forEach(function (a) { a.href = wa(T.msg || ''); });
  $$('[data-mail]').forEach(function (a) { a.href = mail(T.msg || ''); });
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-quote]');
    if (q) {
      e.preventDefault();
      var s = q.getAttribute('data-subject');
      window.safirQuote(s ? T.msg + '\n' + (T.product || '') + ': ' + s : T.msg);
      return;
    }
    if (!dlg) return;
    if (e.target.closest('[data-close]') || e.target === dlg) { dlg.close(); return; }
    if (e.target.closest('.qopt')) setTimeout(function () { dlg.close(); }, 400);
  });

  /* offset printing picker: each colour is a sheet laid on the stack */
  $$('[data-picker]').forEach(function (root) {
    var opts = $$('.opt', root), sheets = $$('.psheet', root);
    var show = [[0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]];
    function go(i) {
      opts.forEach(function (o, j) { o.setAttribute('aria-pressed', j === i); });
      var on = show[i];
      sheets.forEach(function (s, k) {
        var idx = on.indexOf(k), vis = idx > -1, rot = [-10, -5, 0, 5, 9, 13][k], mid = (on.length - 1) / 2;
        s.style.opacity = vis ? 1 : 0;
        s.style.transform = 'translate(' + (vis ? (idx - mid) * 30 * (document.dir === 'rtl' ? -1 : 1) : 0) + 'px,' + (vis ? (idx - mid) * -26 : 80) + 'px) rotate(' + rot + 'deg)';
      });
      var o = opts[i];
      root.querySelector('[data-ptitle]').textContent = o.getAttribute('data-title');
      root.querySelector('[data-pdesc]').textContent = o.getAttribute('data-desc');
      root.querySelector('[data-pnum]').textContent = o.getAttribute('data-num');
    }
    opts.forEach(function (o, i) { o.addEventListener('click', function () { go(i); }); });
    go(1);
  });

  /* pack colour swatches */
  $$('[data-pack]').forEach(function (root) {
    var sw = $$('.sw', root), box = root.querySelector('[data-packbox]'), mark = root.querySelector('[data-packmark]');
    var white = mark ? mark.getAttribute('src') : '', colour = white.replace('emblem-white', 'emblem');
    sw.forEach(function (b) {
      b.addEventListener('click', function () {
        sw.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        box.style.background = b.getAttribute('data-bg'); box.style.color = b.getAttribute('data-fg');
        if (mark) mark.src = b.getAttribute('data-bg').toUpperCase() === '#FFFFFF' ? colour : white;
      });
    });
  });

  /* solutions filter */
  $$('[data-filter]').forEach(function (root) {
    var btns = $$('.flt', root), cards = $$('.card[data-g]', root), count = root.querySelector('[data-count]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var g = b.getAttribute('data-g'), n = 0;
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        cards.forEach(function (c) {
          var on = g === 'all' || c.getAttribute('data-g') === g;
          c.hidden = !on;
          if (on) { n++; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }
        });
        if (count) count.textContent = n;
      });
    });
  });

  /* open a solution's details when it is linked to */
  function openHash() {
    var id = decodeURIComponent(location.hash.slice(1)), d = id && document.getElementById(id);
    if (d && d.tagName === 'DETAILS') d.open = true;
  }
  window.addEventListener('hashchange', openHash); openHash();

  /* quote form */
  var form = document.querySelector('[data-form]');
  if (form) {
    var fs = $$('.fs[data-step]', form), bar = $$('.prog li', form);
    var next = form.querySelector('[data-next]'), back = form.querySelector('[data-back]'), step = 0;
    function draw() {
      fs.forEach(function (f, i) { f.classList.toggle('on', i === step); });
      bar.forEach(function (b, i) { b.classList.toggle('lit', i <= step); });
      back.hidden = step === 0;
      next.textContent = step === fs.length - 1 ? next.getAttribute('data-send-label') : next.getAttribute('data-next-label');
    }
    function message() {
      var L = [T.head || '', ''];
      $$('input:not([type=checkbox]),select,textarea', form).forEach(function (el) {
        var lb = form.querySelector('label[for="' + el.id + '"]');
        if (el.value && lb) L.push(lb.textContent.trim() + ': ' + el.value);
      });
      var picked = $$('input[type=checkbox]:checked', form).map(function (c) { return c.value; });
      if (picked.length) L.push((T.product || '') + ': ' + picked.join(T.sep || ', '));
      return L.join('\n');
    }
    next.addEventListener('click', function () {
      if (step < fs.length - 1) { step++; draw(); var f = fs[step].querySelector('input,select,textarea'); if (f) f.focus(); return; }
      form.classList.add('finished'); window.safirQuote(message());
    });
    back.addEventListener('click', function () { step = Math.max(0, step - 1); draw(); });
    form.querySelector('[data-resend]').addEventListener('click', function () { window.safirQuote(message()); });
    form.querySelector('[data-reset]').addEventListener('click', function () { form.reset(); step = 0; form.classList.remove('finished'); draw(); });
    draw();
  }
})();
