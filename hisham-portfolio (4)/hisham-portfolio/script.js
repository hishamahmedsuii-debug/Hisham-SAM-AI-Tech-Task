(function () {
  'use strict';
  var doc = document;

  // Mobile menu
  var btn = doc.getElementById('menuBtn'), menu = doc.getElementById('menu');
  function closeMenu() { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  // Header shadow + active link
  var header = doc.querySelector('.site-header');
  var links = Array.prototype.slice.call(menu.querySelectorAll('ul a'));
  var sections = links.map(function (a) { return doc.querySelector(a.getAttribute('href')); });
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 10);
    var y = window.scrollY + 140, current = 0;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= y) current = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Typing effect
  var el = doc.getElementById('typed');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (el && !reduce) {
    var words = ['Aspiring AI/ML Engineer.', 'Machine Learning Enthusiast.', 'Web Developer.'];
    var w = 0, c = 0, del = false;
    el.textContent = '';
    (function tick() {
      var word = words[w];
      c += del ? -1 : 1;
      el.textContent = word.slice(0, c);
      var t = del ? 45 : 85;
      if (!del && c === word.length) { t = 1800; del = true; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; t = 350; }
      setTimeout(tick, t);
    })();
  }

  // Fade-in on scroll
  var items = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (i, n) { i.style.transitionDelay = (n % 4) * 80 + 'ms'; io.observe(i); });
  } else { items.forEach(function (i) { i.classList.add('in'); }); }

  // Contact form: opens the visitor's email app (no server needed)
  var form = doc.getElementById('contactForm'), note = doc.getElementById('formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = doc.getElementById('cName').value.trim(),
        email = doc.getElementById('cEmail').value.trim(),
        subject = doc.getElementById('cSubject').value.trim(),
        msg = doc.getElementById('cMsg').value.trim();
    var body = msg + '\n\n— ' + name + ' (' + email + ')';
    window.location.href = 'mailto:hishamahmedsuii@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Opening your email app…';
  });

  doc.getElementById('year').textContent = new Date().getFullYear();
})();
