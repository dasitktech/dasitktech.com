/* ============================================================
   Dasitaike — animations.js
   Mouse-driven / decorative layer animations.
   ============================================================ */
(function () {
  'use strict';

  // ----- 3D tilt on .tilt elements -----
  const tiltEls = document.querySelectorAll('[data-tilt]');
  tiltEls.forEach(el => {
    const strength = parseFloat(el.getAttribute('data-tilt') || '8');
    let raf = null;
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(900px) rotateX(${-y * strength}deg) rotateY(${x * strength}deg) translateY(-4px)`;
      });
    });
    el.addEventListener('mouseleave', () => {
      cancelAnimationFrame(raf);
      el.style.transform = '';
    });
  });

  // ----- Parallax blobs on .blob[data-parallax] -----
  const blobs = document.querySelectorAll('.blob[data-parallax]');
  if (blobs.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      blobs.forEach((b, i) => {
        const speed = (i + 1) * 0.08;
        b.style.transform = `translate3d(0, ${y * speed}px, 0)`;
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
  }

  // ----- Mascot hover random reactions -----
  document.querySelectorAll('.mascot-interactive').forEach(m => {
    let t = null;
    m.addEventListener('mouseenter', () => {
      const animations = ['animate-wiggle', 'animate-pulse', 'animate-float'];
      const pick = animations[Math.floor(Math.random() * animations.length)];
      m.classList.add(pick);
      clearTimeout(t);
      t = setTimeout(() => m.classList.remove(pick), 2000);
    });
  });

  // ----- Auto-load fade in for images -----
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const img = en.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        io.unobserve(img);
      });
    });
    document.querySelectorAll('img[data-src]').forEach(img => io.observe(img));
  }
})();
