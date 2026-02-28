// =============================================
// CLIO WEBSITES — script.js
// Vapor Clinic (Preset D)
// =============================================

document.addEventListener('DOMContentLoaded', () => {

  // === NAVBAR LOGIC ===
  const navbar = document.getElementById('navbar');
  const navbarInner = document.getElementById('navbar-inner');
  const hero = document.getElementById('hero');

  if (navbar && navbarInner && hero) {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navbarInner.classList.remove('navbar-scrolled');
          navbarInner.classList.add('navbar-transparent');
        } else {
          navbarInner.classList.remove('navbar-transparent');
          navbarInner.classList.add('navbar-scrolled');
        }
      });
    }, { threshold: 0.1 });
    heroObserver.observe(hero);
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile menu if open
        closeMobileMenu();
      }
    });
  });

  // === MOBILE MENU ===
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  let menuOpen = false;

  function openMobileMenu() {
    menuOpen = true;
    mobileMenu.classList.add('is-open');
    hamburger.classList.add('hamburger-open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    menuOpen = false;
    mobileMenu.classList.remove('is-open');
    hamburger.classList.remove('hamburger-open');
    document.body.style.overflow = '';
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      menuOpen ? closeMobileMenu() : openMobileMenu();
    });
    mobileMenu.addEventListener('click', e => {
      if (e.target === mobileMenu) closeMobileMenu();
    });
  }

  // === GSAP GUARD ===
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    initAnimations();
  }

  // === LAZY INIT HELPERS ===
  function onVisible(el, callback, threshold = 0.15) {
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          callback();
          obs.unobserve(el);
        }
      });
    }, { threshold });
    obs.observe(el);
  }

  function onVisiblePause(el, start, stop, threshold = 0.1) {
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        entry.isIntersecting ? start() : stop();
      });
    }, { threshold });
    obs.observe(el);
  }


  // =============================================
  // GSAP ANIMATIONS (guarded)
  // =============================================
  function initAnimations() {

    // --- HERO ---
    const heroElements = [
      { el: '.hero-tag',   y: 30, delay: 0 },
      { el: '.hero-line-1', y: 40, delay: 0.1 },
      { el: '.hero-line-2', y: 40, delay: 0.2 },
      { el: '.hero-sub',   y: 30, delay: 0.35 },
      { el: '.hero-cta',   y: 20, delay: 0.5 },
    ];

    heroElements.forEach(({ el, y, delay }) => {
      const node = document.querySelector(el);
      if (!node) return;
      gsap.set(node, { opacity: 0, y });
      gsap.to(node, {
        opacity: 1, y: 0, duration: 1,
        delay, ease: 'power3.out'
      });
    });

    // --- FEATURES — fade up on scroll ---
    gsap.utils.toArray('.feature-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: { trigger: card, start: 'top 85%', once: true },
        opacity: 0, y: 50, duration: 0.9,
        delay: i * 0.12, ease: 'power3.out'
      });
    });

    // --- PHILOSOPHY — word-by-word reveal ---
    const philSmall = document.querySelector('.philosophy-small');
    const philLarge = document.querySelector('.philosophy-large');

    function wrapWords(el) {
      if (!el) return;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
      const textNodes = [];
      let node;
      while ((node = walker.nextNode())) textNodes.push(node);
      textNodes.forEach(function(textNode) {
        const frag = document.createRange().createContextualFragment(
          textNode.nodeValue.replace(/([\w''.,!?:;]+)/g, '<span class="word" style="display:inline-block;opacity:1">$1</span>')
        );
        textNode.parentNode.replaceChild(frag, textNode);
      });
    }

    if (philSmall && philLarge) {
      wrapWords(philSmall);
      wrapWords(philLarge);

      gsap.from('.philosophy-small .word', {
        scrollTrigger: { trigger: '#philosophy', start: 'top 75%', once: true },
        opacity: 0, y: 20, duration: 0.6, stagger: 0.04, ease: 'power3.out'
      });

      gsap.from('.philosophy-large .word', {
        scrollTrigger: { trigger: '#philosophy', start: 'top 65%', once: true },
        opacity: 0, y: 30, duration: 0.8, stagger: 0.06, delay: 0.3, ease: 'power3.out'
      });
    }

    // Philosophy background parallax (desktop only)
    const philBg = document.querySelector('.philosophy-bg');
    if (philBg && window.innerWidth >= 768) {
      gsap.to(philBg, {
        scrollTrigger: {
          trigger: '#philosophy',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
        y: -80, ease: 'none'
      });
    }

    // --- PROTOCOL — sticky stacking (desktop only) ---
    if (window.innerWidth >= 768) {
      const protocolCards = gsap.utils.toArray('.protocol-card');

      protocolCards.forEach((card, i) => {
        if (i < protocolCards.length - 1) {
          gsap.to(card, {
            scrollTrigger: {
              trigger: card,
              start: 'top top',
              end: 'bottom top',
              pin: true,
              pinSpacing: false,
              scrub: true,
            },
            scale: 0.9,
            filter: 'blur(10px)',
            opacity: 0.45,
            ease: 'none'
          });
        }
      });

      // Last card just pins until scrolled past
      const lastCard = protocolCards[protocolCards.length - 1];
      if (lastCard) {
        ScrollTrigger.create({
          trigger: lastCard,
          start: 'top top',
          end: '+=100%',
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        });
      }
    }

    // --- PRICING — fade up ---
    gsap.utils.toArray('.pricing-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: { trigger: card, start: 'top 85%', once: true },
        opacity: 0, y: 40, duration: 0.8,
        delay: i * 0.1, ease: 'power3.out'
      });
    });

    // --- ROTATING GEO (Protocol Step 1) ---
    const geo = document.getElementById('geo-rotate');
    if (geo) {
      gsap.to(geo, {
        rotation: 360,
        duration: 25,
        repeat: -1,
        ease: 'none',
        transformOrigin: '50% 50%',
        scrollTrigger: {
          trigger: geo,
          toggleActions: 'play pause resume pause',
        }
      });
    }

  } // end initAnimations


  // =============================================
  // FEATURE CARD 1 — Progress Pipeline
  // =============================================
  (function initPipeline() {
    const card = document.getElementById('card-pipeline');
    if (!card) return;

    const nodes = card.querySelectorAll('.pipe-node');
    const TOTAL = nodes.length;
    let step = 0;
    let intervalId = null;

    function advance() {
      nodes.forEach((n, i) => {
        if (i <= step) {
          n.style.fill = '#7B61FF';
          n.style.filter = 'drop-shadow(0 0 6px rgba(123,97,255,0.7))';
        } else {
          n.style.fill = '#0A0A14';
          n.style.filter = '';
        }
      });
      step = (step + 1) % (TOTAL + 1);
      if (step === 0) {
        // reset all before next cycle
        nodes.forEach(n => { n.style.fill = '#0A0A14'; n.style.filter = ''; });
      }
    }

    function start() {
      if (intervalId) return;
      intervalId = setInterval(advance, 750);
    }

    function stop() {
      clearInterval(intervalId);
      intervalId = null;
    }

    onVisiblePause(card, start, stop);
  })();


  // =============================================
  // FEATURE CARD 2 — Metric Ticker
  // =============================================
  (function initMetricTicker() {
    const card = document.getElementById('card-metrics');
    if (!card) return;

    const targets = [
      { el: document.getElementById('metric-1'), value: 14 },
      { el: document.getElementById('metric-2'), value: 247 },
      { el: document.getElementById('metric-3'), value: 96 },
    ];

    let animated = false;

    function runCounters() {
      if (animated) return;
      animated = true;

      if (typeof gsap !== 'undefined') {
        targets.forEach(({ el, value }, i) => {
          if (!el) return;
          const obj = { val: 0 };
          gsap.to(obj, {
            val: value,
            duration: 1.8,
            delay: i * 0.15,
            ease: 'power2.out',
            snap: { val: 1 },
            onUpdate() { el.textContent = Math.round(obj.val); },
            onComplete() {
              el.classList.add('metric-glow');
            }
          });
        });
      } else {
        // Fallback without GSAP
        targets.forEach(({ el, value }) => {
          if (el) el.textContent = value;
        });
      }
    }

    onVisible(card, runCounters, 0.3);
  })();


  // =============================================
  // FEATURE CARD 3 — Pulse Monitor
  // =============================================
  (function initPulseMonitor() {
    const card = document.getElementById('card-pulse');
    if (!card) return;

    const metrics = [
      { id: 'pulse-cvr',    values: ['CVR 4.2%', 'CVR 5.1%', 'CVR 3.9%', 'CVR 4.7%'] },
      { id: 'pulse-bounce', values: ['BOUNCE 28%', 'BOUNCE 24%', 'BOUNCE 31%', 'BOUNCE 22%'] },
      { id: 'pulse-leads',  values: ['LEADS +34%', 'LEADS +41%', 'LEADS +29%', 'LEADS +38%'] },
    ];

    let idx = 0;
    let intervalId = null;

    function tick() {
      idx = (idx + 1) % 4;
      metrics.forEach(({ id, values }) => {
        const el = document.getElementById(id);
        if (el) {
          el.style.opacity = '0';
          setTimeout(() => {
            el.textContent = values[idx];
            el.style.opacity = '1';
          }, 200);
        }
      });
    }

    function start() {
      if (intervalId) return;
      intervalId = setInterval(tick, 3000);
    }

    function stop() {
      clearInterval(intervalId);
      intervalId = null;
    }

    // Add transition on metric elements
    ['pulse-cvr', 'pulse-bounce', 'pulse-leads'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.transition = 'opacity 0.2s ease';
    });

    onVisiblePause(card, start, stop);
  })();


  // =============================================
  // PROTOCOL CARD 2 — Laser Line (CSS handles animation,
  // but we reset it on visibility for performance)
  // =============================================
  (function initLaser() {
    const laser = document.getElementById('laser-line');
    const card2 = laser ? laser.closest('.protocol-card') : null;
    if (!laser || !card2) return;

    function start() {
      laser.style.animationPlayState = 'running';
    }
    function stop() {
      laser.style.animationPlayState = 'paused';
    }
    onVisiblePause(card2, start, stop);
  })();

}); // end DOMContentLoaded
