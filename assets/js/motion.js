/* motion.js — small, dependency-free. Respects prefers-reduced-motion. */
(function () {
  'use strict';

  /* DIN logo: redraw on hover and click; on the home page a click goes to the top */
  function redraw(link) {
    var s = link.querySelector('.logo-draw');
    s.replaceWith(s.cloneNode(true));   /* a fresh node restarts the CSS animation */
  }
  document.addEventListener('mouseover', function (e) {
    var l = e.target.closest && e.target.closest('.din-link');
    if (l && !l.contains(e.relatedTarget) && e.relatedTarget && e.relatedTarget.isConnected) redraw(l);
  });
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('.din-link');
    if (!l || e.ctrlKey || e.metaKey || e.shiftKey || !/^\/(index\.html)?$/.test(location.pathname)) return;
    e.preventDefault(); redraw(l); scrollTo(0, 0); document.body.scrollTo(0, 0);
  });

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Diagrams: number items so they stagger, then reveal when scrolled into view */
  var diagrams = document.querySelectorAll('.dg');
  diagrams.forEach(function (d) {
    d.querySelectorAll('.dg-lane').forEach(function (lane, li) {
      var label = lane.querySelector('.dg-lane__label');
      if (label) label.style.setProperty('--i', li * 3);
      lane.querySelectorAll('.dg-step').forEach(function (s, si) { s.style.setProperty('--i', li * 3 + si + 1); });
    });
    d.querySelectorAll('.dg-col').forEach(function (c, ci) {
      var t = c.querySelector('.dg-col__title'); if (t) t.style.setProperty('--i', ci * 2 + 3);
      c.querySelectorAll('.dg-list > li').forEach(function (l, i) { l.style.setProperty('--i', ci * 2 + 4 + i * 0.6); });
    });
    d.querySelectorAll('.dg-trunk .dg-node').forEach(function (n, i) { n.style.setProperty('--i', i); });
    d.querySelectorAll('.dg-modal').forEach(function (m, i) { m.style.setProperty('--i', i); });
  });
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    diagrams.forEach(function (d) { d.classList.add('is-armed'); io.observe(d); });
    /* a diagram inside a hidden tab never intersects: re-check when tabs change */
    document.addEventListener('click', function () {
      setTimeout(function () { diagrams.forEach(function (d) { if (d.classList.contains('is-armed') && !d.classList.contains('is-in') && d.offsetParent) io.observe(d); }); }, 60);
    });
  } else {
    diagrams.forEach(function (d) { d.classList.add('is-in'); });
  }

  /* UX laws: a line from each frame on the screen to its note */
  document.querySelectorAll('.law-map').forEach(function (map) {
    var NS = 'http://www.w3.org/2000/svg', svg = map.appendChild(document.createElementNS(NS, 'svg'));
    var boxes = map.querySelectorAll('i'), dots = map.querySelectorAll('li b'), pic = map.querySelector('.law-map__img');
    svg.setAttribute('aria-hidden', 'true');
    boxes.forEach(function () { svg.appendChild(document.createElementNS(NS, 'path')).setAttribute('pathLength', 1); });
    function draw() {
      var m = map.getBoundingClientRect(), p = pic.getBoundingClientRect();
      boxes.forEach(function (b, i) {
        var r = b.getBoundingClientRect(), d = dots[i].getBoundingClientRect(), left = d.left < p.left;
        var x = (left ? r.left : r.right) - m.left, y = r.top + r.height * (b.dataset.y || 0.5) - m.top;
        var e = (left ? p.left : p.right) - m.left, nx = (left ? d.right : d.left) - m.left, ny = d.top + d.height / 2 - m.top;
        if (left) nx = Math.max(nx, e - 52);
        var c = (e + nx) / 2;
        svg.children[i].setAttribute('d', 'M' + x + ' ' + y + 'H' + e + 'C' + c + ' ' + y + ' ' + c + ' ' + ny + ' ' + nx + ' ' + ny + (left ? 'H' + (d.right - m.left) : ''));
      });
    }
    if ('ResizeObserver' in window) { var ro = new ResizeObserver(draw); ro.observe(map); map.querySelectorAll('ol').forEach(function (l) { ro.observe(l); }); } else draw();
    if (reduce || !('IntersectionObserver' in window)) { map.classList.add('is-in'); return; }
    new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { map.classList.add('is-in'); o.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' }).observe(map);
  });

  /* Home: project cover follows the pointer a little (mouse only) */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.bcard.is-media').forEach(function (card) {
      var img = card.querySelector('.bcard__cover'); if (!img) return;
      var raf = 0;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width - 0.5) * -16;
        var y = ((e.clientY - r.top) / r.height - 0.5) * -12;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () { img.style.setProperty('--px', x.toFixed(1) + 'px'); img.style.setProperty('--py', y.toFixed(1) + 'px'); });
      });
      card.addEventListener('pointerleave', function () { img.style.setProperty('--px', '0px'); img.style.setProperty('--py', '0px'); });
    });
  }

  /* Case-study hero image: gentle scroll parallax */
  if (!reduce) {
    var targets = document.querySelectorAll('[data-parallax]');
    if (targets.length) {
      var ticking = false;
      var update = function () {
        targets.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          el.style.translate = '0 ' + (p * -24).toFixed(1) + 'px';
        });
        ticking = false;
      };
      addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      update();
    }
  }
})();
