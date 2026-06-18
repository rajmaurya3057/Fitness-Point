/* ========================================
   FITNESS POINT — Main JavaScript
   ======================================== */

'use strict';

/* ── Utility ─────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ════════════════════════════════════════
   1. HEADER — scroll behaviour
   ════════════════════════════════════════ */
(function initHeader() {
  const header = $('#header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();

/* ════════════════════════════════════════
   2. MOBILE DRAWER
   ════════════════════════════════════════ */
(function initDrawer() {
  const hamburger = $('#hamburger');
  const drawer = $('#mobileDrawer');
  const overlay = $('#drawerOverlay');
  if (!hamburger || !drawer) return;

  const open = () => {
    hamburger.classList.add('open');
    drawer.classList.add('open');
    overlay.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    hamburger.classList.remove('open');
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    hamburger.classList.contains('open') ? close() : open();
  });

  overlay.addEventListener('click', close);

  // Close on link click
  $$('.drawer-link', drawer).forEach(link => {
    link.addEventListener('click', close);
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) close();
  });
})();

/* ════════════════════════════════════════
   3. SMOOTH SCROLL — nav links
   ════════════════════════════════════════ */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const headerH = $('#header')?.offsetHeight ?? 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ════════════════════════════════════════
   4. SCROLL REVEAL — IntersectionObserver
   ════════════════════════════════════════ */
(function initReveal() {
  const elements = $$('.reveal, .reveal-left, .reveal-right');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ════════════════════════════════════════
   5. COUNTER ANIMATION
   ════════════════════════════════════════ */
(function initCounters() {
  const counters = $$('.counter');
  const statNums = $$('.stat-num[data-target]');

  /* Plain .counter elements (no suffix) */
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  /* .stat-num elements (support suffix + decimals) */
  const animateStatNum = (el) => {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const isDecimal = !Number.isInteger(target);
    const duration = 1800;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = (isDecimal ? current.toFixed(1) : Math.round(current)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const makeObserver = (animateFn) =>
    new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateFn(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

  /* Observe .counter */
  if (counters.length) {
    const observer = makeObserver(animateCounter);
    counters.forEach(el => observer.observe(el));
  }

  /* Observe .stat-num */
  if (statNums.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateStatNum(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    statNums.forEach(el => observer.observe(el));
  }
})();


/* ════════════════════════════════════════
   6. TESTIMONIAL CAROUSEL
   ════════════════════════════════════════ */
(function initCarousel() {
  const track = $('#testiTrack');
  const dotsContainer = $('#testiDots');
  if (!track || !dotsContainer) return;

  const cards = $$('.testi-card', track);
  const total = cards.length;
  if (total === 0) return;

  let current = 0;
  let autoTimer = null;

  // How many cards visible
  const visibleCount = () => {
    const w = window.innerWidth;
    if (w >= 900) return 3;
    if (w >= 580) return 2;
    return 1;
  };

  const maxIndex = () => Math.max(0, total - visibleCount());

  // Build dots
  const buildDots = () => {
    dotsContainer.innerHTML = '';
    const count = maxIndex() + 1;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('button');
      dot.className = 'testi-dot' + (i === current ? ' active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  };

  const updateDots = () => {
    $$('.testi-dot', dotsContainer).forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  };

  const goTo = (index) => {
    current = Math.max(0, Math.min(index, maxIndex()));
    const cardW = cards[0].offsetWidth + 24; // gap = 24px
    track.style.transform = `translateX(-${current * cardW}px)`;
    updateDots();
  };

  const next = () => goTo(current >= maxIndex() ? 0 : current + 1);

  const startAuto = () => {
    stopAuto();
    autoTimer = setInterval(next, 4500);
  };
  const stopAuto = () => clearInterval(autoTimer);

  buildDots();
  startAuto();

  // Pause on hover
  track.parentElement.addEventListener('mouseenter', stopAuto);
  track.parentElement.addEventListener('mouseleave', startAuto);

  // Touch/swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    stopAuto();
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : goTo(current - 1);
    startAuto();
  }, { passive: true });

  // Rebuild on resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildDots();
      current = Math.min(current, maxIndex());
      goTo(current);
    }, 200);
  });
})();

/* ════════════════════════════════════════
   7. GALLERY LIGHTBOX
   ════════════════════════════════════════ */
(function initLightbox() {
  const lightbox = $('#lightbox');
  const img = $('#lightboxImg');
  const closeBtn = $('#lightboxClose');
  if (!lightbox || !img) return;

  const open = (src, alt) => {
    img.src = src;
    img.alt = alt || 'Gallery image';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    img.src = '';
  };

  $$('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const src = item.dataset.img;
      const alt = item.querySelector('img')?.alt || '';
      if (src) open(src, alt);
    });
  });

  closeBtn?.addEventListener('click', close);
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) close();
  });
})();

/* ════════════════════════════════════════
   8. CONSULTATION FORM
   ════════════════════════════════════════ */
(function initForm() {
  const form = $('#bookingForm');
  const toast = $('#toast');
  if (!form) return;

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  };

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name = $('#fname')?.value.trim();
    const phone = $('#fphone')?.value.trim();
    const goal = $('#fgoal')?.value;
    const time = $('#ftime')?.value;

    if (!name || !phone || !goal || !time) {
      showToast('Please fill in all fields.');
      return;
    }

    if (!/^[+]?[\d\s\-()]{7,15}$/.test(phone)) {
      showToast('Please enter a valid phone number.');
      return;
    }

    // Build WhatsApp message and redirect
    const msg = encodeURIComponent(
      `Hi Fitness Point! 👋\n\nI'd like to book a free consultation.\n\nName: ${name}\nPhone: ${phone}\nGoal: ${goal}\nPreferred Time: ${time}\n\nPlease let me know the next steps. Thank you!`
    );

    const submitBtn = $('#form-submit-btn');
    if (submitBtn) {
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;
    }

    setTimeout(() => {
      window.open(`https://wa.me/919702212925?text=${msg}`, '_blank');
      showToast('✓ Opening WhatsApp… We\'ll respond shortly!');
      form.reset();
      if (submitBtn) {
        submitBtn.innerHTML = 'Get Started <i class="fa-solid fa-arrow-right"></i>';
        submitBtn.disabled = false;
      }
    }, 600);
  });
})();

/* ════════════════════════════════════════
   9. ACTIVE NAV LINK on scroll
   ════════════════════════════════════════ */
(function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.header-nav a');
  if (!sections.length || !navLinks.length) return;

  const sectionMap = {};
  sections.forEach(s => { sectionMap[s.id] = s; });

  const setActive = (id) => {
    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      link.style.color = href === id ? 'var(--red)' : '';
      link.style.fontWeight = href === id ? '600' : '';
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { threshold: 0.3 }
  );

  sections.forEach(s => observer.observe(s));
})();

/* ════════════════════════════════════════
   10. HERO FLOATING CARDS — subtle float
   ════════════════════════════════════════ */
(function initFloatAnimation() {
  const cards = $$('.hero-float-card');
  cards.forEach((card, i) => {
    card.style.animation = `heroFloat ${2.5 + i * 0.4}s ease-in-out infinite alternate`;
    card.style.animationDelay = `${i * 0.3}s`;
  });

  // Inject keyframes
  const style = document.createElement('style');
  style.textContent = `
    @keyframes heroFloat {
      from { transform: translateY(0px); }
      to   { transform: translateY(-8px); }
    }
    .hero-fc-2 {
      animation-name: heroFloat2 !important;
    }
    @keyframes heroFloat2 {
      from { transform: translateY(-50%) translateX(0px); }
      to   { transform: translateY(-50%) translateX(-6px); }
    }
  `;
  document.head.appendChild(style);
})();

/* ════════════════════════════════════════
   11. LAZY-LOAD IMAGES (native + fallback)
   ════════════════════════════════════════ */
(function initLazyLoad() {
  // Modern browsers handle loading="lazy" natively
  // Fallback: add .loaded class for fade-in effect
  const imgs = $$('img[loading="lazy"]');
  imgs.forEach(img => {
    if (img.complete) {
      img.style.opacity = '1';
    } else {
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.4s ease';
      img.addEventListener('load', () => { img.style.opacity = '1'; });
    }
  });
})();

/* ════════════════════════════════════════
   12. PARALLAX — stats section
   ════════════════════════════════════════ */
(function initParallax() {
  const statsSection = $('#stats');
  if (!statsSection) return;

  const onScroll = () => {
    const rect = statsSection.getBoundingClientRect();
    const viewH = window.innerHeight;
    if (rect.bottom < 0 || rect.top > viewH) return;
    const progress = (viewH - rect.top) / (viewH + rect.height);
    const shift = (progress - 0.5) * 40;
    const pseudo = statsSection.querySelector('.stats-inner');
    if (pseudo) pseudo.style.transform = `translateY(${shift * 0.1}px)`;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
})();

console.log('%c🏋️ Fitness Point — Built with purpose.', 'color:#E53945;font-size:14px;font-weight:bold;');
