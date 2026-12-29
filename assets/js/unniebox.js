/* ============================================================
   unniebox.js — исправленная версия
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Progress bar ── */
  const progressBar = document.getElementById('progressBar') || document.getElementById('ubProgress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0) progressBar.style.width = (window.scrollY / total * 100) + '%';
    }, { passive: true });
  }

  /* ── Reveal on scroll ── */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('revealed'); revObs.unobserve(e.target); }
    });
  }, { threshold: 0.07 });
  document.querySelectorAll('[data-reveal]').forEach(el => revObs.observe(el));

  /* ── Subnav active highlight ── */
  const subnavLinks = document.querySelectorAll('.case-subnav-link, .case-subnav-pill a');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      subnavLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
    });
  }, { threshold: 0.22 });
  document.querySelectorAll('.case-section[id]').forEach(s => secObs.observe(s));

  /* ── Lightbox ── */
  const modal    = document.getElementById('imgModal');
  const modalImg = document.getElementById('imgModalSrc');

  function openModal(src) {
    if (!modal || !modalImg) return;
    modalImg.src = src;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.body.classList.remove('no-scroll');
    setTimeout(() => { if (modalImg) modalImg.src = ''; }, 250);
  }

  document.querySelectorAll([
    '.hero-img-wrap',
    '.screen-card',
    '.ba-card',
    '.uikit-card',
    '.ub-product-card img',
    '.ub-screen-card img',
    '.case-img img',
    '.landing-card img',
    '.modal-card img',
    '.fp-card img'
  ].join(', ')).forEach(el => {
    el.style.cursor = 'zoom-in';
    el.addEventListener('click', () => {
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (img) openModal(img.currentSrc || img.src);
    });
  });

  document.getElementById('expandFull')?.addEventListener('click', () => {
    const btn = document.getElementById('expandFull');
    const src = btn.dataset.src || '/assets/images/unniebox/main-page.webp';
    openModal(src);
  });

  modal?.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));
  modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  window.openModal  = openModal;
  window.closeModal = closeModal;

  /* ── Mobile menu ── */
  const burger     = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mClose     = document.getElementById('mobileClose');

  burger?.addEventListener('click', () => {
    mobileMenu?.classList.add('open');
    document.body.style.overflow = 'hidden';
  });

  const closeMobileMenu = () => {
    mobileMenu?.classList.remove('open');
    document.body.style.overflow = '';
  };

  mClose?.addEventListener('click', closeMobileMenu);
  mobileMenu?.addEventListener('click', e => { if (e.target === mobileMenu) closeMobileMenu(); });

  /* ── UX Flow tabs ── */
  const uxTabs   = document.querySelectorAll('.uxflow-tab');
  const uxPanels = document.querySelectorAll('.uxflow-panel');

  if (uxTabs.length && uxPanels.length) {
    uxTabs.forEach(tab => {
      tab.addEventListener('click', e => {
        e.preventDefault();
        const target = tab.dataset.tab;
        uxTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        uxPanels.forEach(panel => {
          const hide = panel.id !== `tab-${target}`;
          panel.classList.toggle('uxflow-panel--hidden', hide);
          if (!hide) {
            panel.querySelectorAll('[data-reveal]:not(.revealed)').forEach(el => el.classList.add('revealed'));
          }
        });
      });
    });
  }

}); /* end DOMContentLoaded */
