/* ============================================================
   EA ELECTRONICS — script.js
   Handles: nav scroll, mobile menu, hero canvas particles,
            scroll reveal, stat counters, testimonial slider,
            newsletter form
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ══════════════════════════════════════════════
     1. NAV — Scroll Behaviour
  ══════════════════════════════════════════════ */
  const navbar = document.getElementById('navbar');

  const handleNavScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleNavScroll, { passive: true });


  /* ══════════════════════════════════════════════
     2. MOBILE MENU — Hamburger Toggle
  ══════════════════════════════════════════════ */
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  /* ══════════════════════════════════════════════
     3. HERO CANVAS — Floating Particles
  ══════════════════════════════════════════════ */
  const canvas = document.getElementById('heroCanvas');
  const ctx    = canvas.getContext('2d');
  let particles = [];
  let animFrameId;

  const resize = () => {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  class Particle {
    constructor() { this.reset(); }

    reset() {
      this.x     = Math.random() * canvas.width;
      this.y     = Math.random() * canvas.height;
      this.size  = Math.random() * 1.8 + 0.4;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.color = Math.random() > 0.5 ? '0,245,255' : '255,107,53';
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width ||
          this.y < 0 || this.y > canvas.height) {
        this.reset();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${this.opacity})`;
      ctx.fill();
    }
  }

  const PARTICLE_COUNT = 80;
  const initParticles  = () => {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }
  };
  initParticles();

  // Draw connecting lines between nearby particles
  const drawLines = () => {
    const MAX_DIST = 100;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,245,255,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  };

  const animateParticles = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    animFrameId = requestAnimationFrame(animateParticles);
  };
  animateParticles();


  /* ══════════════════════════════════════════════
     4. SCROLL REVEAL — IntersectionObserver
  ══════════════════════════════════════════════ */
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay) || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => revealObserver.observe(el));


  /* ══════════════════════════════════════════════
     5. STAT COUNTERS — Animated Numbers
  ══════════════════════════════════════════════ */
  const statNums = document.querySelectorAll('.stat-num');

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const animateCounter = (el) => {
    const target   = parseInt(el.dataset.target);
    const duration = 1800;
    const start    = performance.now();

    const step = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.floor(easeOut(progress) * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => counterObserver.observe(el));


  /* ══════════════════════════════════════════════
     6. PRODUCT CARDS — Tilt on Hover
  ══════════════════════════════════════════════ */
  const cards = document.querySelectorAll('.product-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const tiltX  = ((y - cy) / cy) * 5;
      const tiltY  = ((x - cx) / cx) * -5;
      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });


  /* ══════════════════════════════════════════════
     7. NEWSLETTER FORM
  ══════════════════════════════════════════════ */
  const ctaForm  = document.getElementById('ctaForm');
  const ctaEmail = document.getElementById('ctaEmail');

  if (ctaForm) {
    ctaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = ctaEmail.value.trim();
      if (!email) return;

      const btn = ctaForm.querySelector('button');
      const originalText = btn.textContent;

      btn.textContent = 'Subscribing...';
      btn.disabled    = true;

      // Simulate async subscription
      setTimeout(() => {
        btn.textContent = '✓ You\'re in!';
        btn.style.background = '#10b981';
        ctaEmail.value = '';
        ctaEmail.disabled = true;

        setTimeout(() => {
          btn.textContent  = originalText;
          btn.style.background = '';
          btn.disabled     = false;
          ctaEmail.disabled = false;
        }, 4000);
      }, 1200);
    });
  }


  /* ══════════════════════════════════════════════
     8. SMOOTH ANCHOR SCROLL with Nav Offset
  ══════════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar.offsetHeight + 12;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });


  /* ══════════════════════════════════════════════
     9. ACTIVE NAV LINK — Highlight on Scroll
  ══════════════════════════════════════════════ */
  const sections   = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}`
            ? 'var(--cyan)'
            : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));


  /* ══════════════════════════════════════════════
     10. CURSOR GLOW TRAIL (Desktop only)
  ══════════════════════════════════════════════ */
  if (window.matchMedia('(hover: hover)').matches) {
    const trail = document.createElement('div');
    trail.style.cssText = `
      position: fixed;
      width: 20px; height: 20px;
      border-radius: 50%;
      background: rgba(0,245,255,0.18);
      pointer-events: none;
      transform: translate(-50%, -50%);
      transition: left 0.12s ease, top 0.12s ease, opacity 0.3s ease;
      z-index: 9999;
      mix-blend-mode: screen;
    `;
    document.body.appendChild(trail);

    document.addEventListener('mousemove', (e) => {
      trail.style.left    = e.clientX + 'px';
      trail.style.top     = e.clientY + 'px';
      trail.style.opacity = '1';
    });

    document.addEventListener('mouseleave', () => {
      trail.style.opacity = '0';
    });
  }


  /* ══════════════════════════════════════════════
     11. MARQUEE — Pause on Hover (CSS handles it, JS fallback)
  ══════════════════════════════════════════════ */
  const marqueeStrip = document.querySelector('.marquee-strip');
  const marqueeTrack = document.querySelector('.marquee-track');

  if (marqueeStrip && marqueeTrack) {
    marqueeStrip.addEventListener('mouseenter', () => {
      marqueeTrack.style.animationPlayState = 'paused';
    });
    marqueeStrip.addEventListener('mouseleave', () => {
      marqueeTrack.style.animationPlayState = 'running';
    });
  }


  /* ══════════════════════════════════════════════
     12. FEATURE ITEMS — Staggered Entrance
  ══════════════════════════════════════════════ */
  // Data-delay attributes already set on .feature-item .reveal — handled by observer above.
  // Additional hover shimmer on feature icons
  document.querySelectorAll('.feature-icon').forEach(icon => {
    icon.addEventListener('mouseenter', () => {
      icon.style.transform    = 'scale(1.15) rotate(-5deg)';
      icon.style.transition   = 'transform 0.25s ease';
    });
    icon.addEventListener('mouseleave', () => {
      icon.style.transform = '';
    });
  });


  /* ══════════════════════════════════════════════
     13. PAGE LOAD — Stagger Hero Elements
  ══════════════════════════════════════════════ */
  const heroRevealEls = document.querySelectorAll('.hero .reveal');
  heroRevealEls.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, 200 + i * 150);
  });

});
