/* ═══════════════════════════════════════════════════════
   SUKRAY — JavaScript
   • Scroll-driven canvas sequence (240 frames)
   • Navbar scroll behaviour
   • Scroll reveal animations
   • Timeline & craft step reveals
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Config ── */
  const TOTAL_FRAMES = 240;
  const FRAME_PATH   = (n) => `sequence/ezgif-frame-${String(n).padStart(3, '0')}.jpg`;

  /* ══════════════════════════════════════════
     1. CANVAS SEQUENCE
  ══════════════════════════════════════════ */
  const canvas  = document.getElementById('sequence-canvas');
  const ctx     = canvas.getContext('2d');
  const section = document.getElementById('hero');

  const images = new Array(TOTAL_FRAMES);
  let loadedCount = 0;
  let currentFrame = 0;

  // Resize canvas to fill viewport
  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    drawFrame(currentFrame);
  }

  // Draw a specific frame, cover-fit
  function drawFrame(index) {
    const img = images[index];
    if (!img || !img.complete || !img.naturalWidth) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const scale  = Math.max(cw / iw, ch / ih);
    const dw     = iw * scale;
    const dh     = ih * scale;
    const dx     = (cw - dw) / 2;
    const dy     = (ch - dh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  // Preload every frame
  function preloadFrames() {
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = FRAME_PATH(i + 1);
      img.onload = () => {
        loadedCount++;
        if (i === 0) drawFrame(0); // show first frame ASAP
      };
      images[i] = img;
    }
  }

  // Map scroll progress → frame index
  function updateSequenceOnScroll() {
    const heroTop    = section.offsetTop;
    const heroHeight = section.scrollHeight;
    const scrollY    = window.scrollY;

    const progress = Math.min(Math.max((scrollY - heroTop) / heroHeight, 0), 1);
    const frameIdx = Math.min(
      Math.floor(progress * TOTAL_FRAMES),
      TOTAL_FRAMES - 1
    );

    if (frameIdx !== currentFrame) {
      currentFrame = frameIdx;
      drawFrame(currentFrame);
    }

    updateHeroContent(progress);
    updateScrollIndicator(progress);
  }

  /* ══════════════════════════════════════════
     2. HERO CONTENT STAGES
  ══════════════════════════════════════════ */
  const heroContent1      = document.getElementById('hero-content-1');
  const heroContent2      = document.getElementById('hero-content-2');
  const heroContent3      = document.getElementById('hero-content-3');
  const scrollIndicator   = document.getElementById('scroll-indicator');

  // Thresholds (ratio of hero scroll height)
  //  0–0.28  → panel 1
  //  0.28–0.60  → panel 2
  //  0.60–1.0   → panel 3
  function updateHeroContent(progress) {
    const show = (el, visible) => {
      if (visible) el.classList.add('active');
      else         el.classList.remove('active');
    };

    if (progress < 0.02) {
      show(heroContent1, false);
      show(heroContent2, false);
      show(heroContent3, false);
    } else if (progress < 0.28) {
      show(heroContent1, true);
      show(heroContent2, false);
      show(heroContent3, false);
    } else if (progress < 0.60) {
      show(heroContent1, false);
      show(heroContent2, true);
      show(heroContent3, false);
    } else {
      show(heroContent1, false);
      show(heroContent2, false);
      show(heroContent3, true);
    }
  }

  function updateScrollIndicator(progress) {
    if (progress > 0.04) {
      scrollIndicator.classList.add('hidden');
    } else {
      scrollIndicator.classList.remove('hidden');
    }
  }

  /* ══════════════════════════════════════════
     3. NAVBAR SCROLL
  ══════════════════════════════════════════ */
  const navbar = document.getElementById('navbar');

  function updateNavbar() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  /* ══════════════════════════════════════════
     4. SCROLL REVEAL (IntersectionObserver)
  ══════════════════════════════════════════ */
  function initScrollReveal() {
    // Add reveal class to targets
    const targets = [
      ...document.querySelectorAll('.story-media'),
      ...document.querySelectorAll('.story-text > *'),
      ...document.querySelectorAll('.craft-header > *'),
      ...document.querySelectorAll('.product-card'),
      ...document.querySelectorAll('.timeline-item'),
      ...document.querySelectorAll('.newsletter-inner > *'),
    ];

    targets.forEach((el, i) => {
      el.classList.add('reveal');
      if      (i % 3 === 1) el.classList.add('reveal-delay-1');
      else if (i % 3 === 2) el.classList.add('reveal-delay-2');
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.12 });

    targets.forEach(el => observer.observe(el));
  }

  /* ── craft-step reveal (separate threshold) ── */
  function initCraftStepsReveal() {
    const steps = document.querySelectorAll('.craft-step');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.18 });
    steps.forEach(s => obs.observe(s));
  }

  /* ══════════════════════════════════════════
     5. NEWSLETTER FORM
  ══════════════════════════════════════════ */
  function initNewsletter() {
    const form  = document.getElementById('newsletter-form');
    const btn   = document.getElementById('newsletter-submit');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      btn.textContent = '✓ Thank you';
      btn.style.background = '#4CAF50';
      btn.style.color = '#fff';
      setTimeout(() => {
        btn.textContent = 'Join';
        btn.style.background = '';
        btn.style.color = '';
        form.reset();
      }, 3000);
    });
  }

  /* ══════════════════════════════════════════
     6. SMOOTH PARALLAX on QUOTE IMG
  ══════════════════════════════════════════ */
  function initQuoteParallax() {
    const quoteSection = document.querySelector('.section-quote');
    const quoteImg     = document.querySelector('.quote-bg-img');
    if (!quoteSection || !quoteImg) return;

    window.addEventListener('scroll', () => {
      const rect  = quoteSection.getBoundingClientRect();
      const speed = 0.25;
      const offset = rect.top * speed;
      quoteImg.style.transform = `scale(1.06) translateY(${offset}px)`;
    }, { passive: true });
  }

  /* ══════════════════════════════════════════
     7. CURSOR GLOW EFFECT
  ══════════════════════════════════════════ */
  function initCursorGlow() {
    const glow = document.createElement('div');
    glow.style.cssText = `
      position: fixed; pointer-events: none; z-index: 9999;
      width: 300px; height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(201,168,76,0.08) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      transition: opacity 0.3s;
      left: -999px; top: -999px;
    `;
    document.body.appendChild(glow);

    let mx = -999, my = -999;
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      glow.style.left = mx + 'px';
      glow.style.top  = my + 'px';
    });

    document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { glow.style.opacity = '1'; });
  }

  /* ══════════════════════════════════════════
     8. SCROLL EVENT — unified handler
  ══════════════════════════════════════════ */
  function onScroll() {
    updateSequenceOnScroll();
    updateNavbar();
  }

  /* ══════════════════════════════════════════
     INIT
  ══════════════════════════════════════════ */
  function init() {
    preloadFrames();
    resizeCanvas();
    updateSequenceOnScroll(); // set initial state

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resizeCanvas, { passive: true });

    initScrollReveal();
    initCraftStepsReveal();
    initNewsletter();
    initQuoteParallax();
    initCursorGlow();
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
