/* ============================================================
   Dasitaike — main.js
   Core interactivity: nav, scroll, reveal, forms, tabs, etc.
   ============================================================ */
(function () {
  'use strict';

  // ----- Header scroll state -----
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (window.scrollY > 16) {
      header && header.classList.add('scrolled');
    } else {
      header && header.classList.remove('scrolled');
    }
    // Back to top
    const btt = document.querySelector('.back-to-top');
    if (btt) {
      if (window.scrollY > 600) btt.classList.add('show');
      else btt.classList.remove('show');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ----- Mobile menu -----
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // ----- Back to top -----
  document.querySelectorAll('.back-to-top').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // ----- Smooth scroll for in-page anchors -----
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ----- Reveal on scroll (IntersectionObserver) -----
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger').forEach(el => {
      io.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger').forEach(el => el.classList.add('in'));
  }

  // ----- Count-up animation -----
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.getAttribute('data-count'));
    const dur = parseInt(el.getAttribute('data-count-dur') || '1800', 10);
    const decimals = (el.getAttribute('data-count') || '').includes('.') ? 1 : 0;
    const suffix = el.getAttribute('data-count-suffix') || '';
    if (isNaN(target)) return;
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          obs.disconnect();
          const start = performance.now();
          const step = (now) => {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            const v = target * eased;
            el.textContent = (decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString()) + suffix;
            if (t < 1) requestAnimationFrame(step);
            else el.textContent = (decimals ? target.toFixed(decimals) : target.toLocaleString()) + suffix;
          };
          requestAnimationFrame(step);
        });
      }, { threshold: 0.5 });
      obs.observe(el);
    }
  });

  // ----- Tabs (data-tab) -----
  document.querySelectorAll('[data-tab-group]').forEach(group => {
    const tabs = group.querySelectorAll('.tab');
    const panels = document.querySelectorAll(`[data-tab-panel-group="${group.getAttribute('data-tab-group')}"] .tab-panel`);
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        tabs.forEach(t => t.classList.toggle('active', t === tab));
        panels.forEach(p => p.classList.toggle('active', p.getAttribute('data-tab-panel') === target));
      });
    });
  });

  // ----- Forms (progressive enhancement: keep default submit if no action) -----
  document.querySelectorAll('form[data-form]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const status = form.querySelector('.form-status');
      const data = Object.fromEntries(new FormData(form).entries());
      if (!data.name || !data.email || !data.message) {
        if (status) { status.className = 'form-status error'; status.textContent = 'Please complete the required fields.'; }
        return;
      }
      if (status) { status.className = 'form-status success'; status.textContent = 'Thanks! Your message has been queued. Our team will reach out within one business day.'; }
      form.reset();
    });
  });

  // ----- Decorative particles (lightweight, opt-in via .particles) -----
  document.querySelectorAll('.particles').forEach(layer => {
    const count = parseInt(layer.getAttribute('data-particles') || '18', 10);
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.style.left = (Math.random() * 100) + '%';
      s.style.animationDelay = (Math.random() * 8) + 's';
      s.style.animationDuration = (6 + Math.random() * 6) + 's';
      const size = 3 + Math.random() * 5;
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.opacity = (0.4 + Math.random() * 0.5).toString();
      layer.appendChild(s);
    }
  });

  // ----- Mascot interactive wiggle on click -----
  document.querySelectorAll('.mascot-interactive').forEach(m => {
    m.addEventListener('click', () => {
      m.classList.remove('animate-wiggle');
      void m.offsetWidth; // reflow
      m.classList.add('animate-wiggle');
      setTimeout(() => m.classList.remove('animate-wiggle'), 4000);
    });
  });

  // ----- Active nav link based on current path -----
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-menu a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href === path || (path === '' && href === 'index.html') || (path === 'index.html' && href === '/')) {
      a.classList.add('active');
    }
  });

  // ----- Year in footer -----
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // ----- Mark body loaded for hero entrance to take effect on bfcache restore -----
  window.addEventListener('pageshow', () => { document.body.classList.add('loaded'); });
})();
