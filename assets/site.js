/* Safir site behaviour. Everything here enhances pages that already work without it. */
(function () {
  /* Sales contact details: replace with the real WhatsApp number (country code, no +) and email. */
  var SAFIR_WA = '966500000000';
  var SAFIR_EMAIL = 'info@safir.com.sa';

  var T = {};
  try { T = JSON.parse(document.getElementById('i18n').textContent); } catch (e) {}
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wa(m) { return 'https://wa.me/' + SAFIR_WA + '?text=' + encodeURIComponent(m); }
  function mail(m) { return 'mailto:' + SAFIR_EMAIL + '?subject=' + encodeURIComponent(T.subject || '') + '&body=' + encodeURIComponent(m); }

  /* hero load sequence */
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('ready'); }); });

  /* mobile menu */
  var mb = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', open);
  });

  /* quote dialog */
  var dlg = document.getElementById('quoteDlg');
  var current = T.msg || '';
  window.safirQuote = function (m) {
    current = m || T.msg || '';
    document.getElementById('qdWa').href = wa(current);
    document.getElementById('qdMail').href = mail(current);
    if (dlg && dlg.showModal) dlg.showModal(); else window.open(wa(current), '_blank');
  };
  document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = wa(T.msg || ''); });
  document.querySelectorAll('[data-mail]').forEach(function (a) { a.href = mail(T.msg || ''); });
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-quote]');
    if (q) {
      e.preventDefault();
      var s = q.getAttribute('data-subject');
      window.safirQuote(s ? (T.msg + '\n' + (T.product || '') + ': ' + s) : T.msg);
      return;
    }
    if (!dlg) return;
    if (e.target.closest('[data-close]') || e.target === dlg) { dlg.close(); return; }
    if (e.target.closest('.qopt')) setTimeout(function () { dlg.close(); }, 400);
  });

  /* counters: run once when the ledger scrolls into view */
  var nums = document.querySelectorAll('[data-count]');
  if (nums.length && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, final = el.textContent, to = +el.getAttribute('data-count');
        var from = to > 1000 ? Math.round(to * 0.9) : 0, t0 = null, dur = 1400;
        function fmt(v) { return final.replace(/[\d,]+/, v >= 1000 && final.indexOf(',') > -1 ? v.toLocaleString('en-US') : String(v)); }
        function tick(ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / dur), e2 = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(Math.round(from + (to - from) * e2));
          if (k < 1) requestAnimationFrame(tick); else el.textContent = final;
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* process stepper */
  document.querySelectorAll('[data-process]').forEach(function (root) {
    var steps = root.querySelectorAll('.step'), imgs = root.querySelectorAll('.process-frame img'), rail = root.querySelector('.rail');
    function go(i) {
      steps.forEach(function (s, j) { s.classList.toggle('on', j === i); s.querySelector('button').setAttribute('aria-pressed', j === i); });
      imgs.forEach(function (im, j) { im.classList.toggle('on', j === i); });
      if (rail) rail.style.setProperty('--p', (steps.length > 1 ? (i / (steps.length - 1)) * 100 : 0) + '%');
    }
    steps.forEach(function (s, i) { s.querySelector('button').addEventListener('click', function () { go(i); }); });
    go(0);
  });

  /* solutions index: preview follows hover and keyboard focus */
  document.querySelectorAll('[data-index]').forEach(function (root) {
    var links = root.querySelectorAll('a[data-img]'), imgs = root.querySelectorAll('.index-preview img'), cap = root.querySelector('.index-preview figcaption');
    function show(a) {
      var k = a.getAttribute('data-img');
      links.forEach(function (l) { l.classList.toggle('on', l === a); });
      imgs.forEach(function (im) { im.classList.toggle('on', im.getAttribute('data-for') === k); });
      if (cap) cap.textContent = a.querySelector('b').textContent;
    }
    links.forEach(function (a) { a.addEventListener('mouseenter', function () { show(a); }); a.addEventListener('focus', function () { show(a); }); });
  });

  /* quote form */
  var form = document.querySelector('[data-form]');
  if (form) {
    var fs = form.querySelectorAll('.fs[data-step]'), bar = form.querySelectorAll('.progress li');
    var next = form.querySelector('[data-next]'), back = form.querySelector('[data-back]'), step = 0;
    function draw() {
      fs.forEach(function (f, i) { f.classList.toggle('on', i === step); });
      bar.forEach(function (b, i) { b.classList.toggle('lit', i <= step); });
      back.hidden = step === 0;
      next.textContent = step === fs.length - 1 ? next.getAttribute('data-send-label') : next.getAttribute('data-next-label');
    }
    function message() {
      var L = [T.head || '', ''];
      form.querySelectorAll('input:not([type=checkbox]),select,textarea').forEach(function (el) {
        var lb = form.querySelector('label[for="' + el.id + '"]');
        if (el.value && lb) L.push(lb.textContent.trim() + ': ' + el.value);
      });
      var picked = [];
      form.querySelectorAll('input[type=checkbox]:checked').forEach(function (c) { picked.push(c.value); });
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
