/* ============================================================
   SCRIPT.JS — All interactivity engine
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================
     0. PRELOADER HIDE
     ========================================================== */
  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) preloader.classList.add('loaded');
  });

  const isTouch = () => 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  /* ==========================================================
     1. PARTICLES — lightweight canvas animation
     ========================================================== */
  const canvas = document.getElementById('particle-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.3;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.4 + 0.15;
        this.color = Math.random() > 0.5 ? [0, 240, 255] : [168, 85, 247];
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        if (mouse.x !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) { this.x -= dx * 0.003; this.y -= dy * 0.003; }
        }
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
        ctx.fill();
      }
    }

    const count = Math.min(isTouch() ? 30 : 60, Math.floor((canvas.width * canvas.height) / 12000));
    for (let i = 0; i < count; i++) particles.push(new Particle());

    function connect() {
      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x;
          const dy = particles[a].y - particles[b].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.strokeStyle = `rgba(0,240,255,${0.05 * (1 - d / 100)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      connect();
      requestAnimationFrame(animate);
    }
    animate();

    document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    document.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
  }

  /* ==========================================================
     2. CUSTOM CURSOR
     ========================================================== */
  if (!isTouch()) {
    const dot = document.querySelector('[data-cursor-dot]');
    const ring = document.querySelector('[data-cursor-ring]');

    if (dot && ring) {
      let x = 0, y = 0;
      let rx = 0, ry = 0;

      document.addEventListener('mousemove', e => {
        x = e.clientX;
        y = e.clientY;
        dot.style.left = x + 'px';
        dot.style.top = y + 'px';
      });

      function smoothRing() {
        rx += (x - rx) * 0.1;
        ry += (y - ry) * 0.1;
        ring.style.left = rx + 'px';
        ring.style.top = ry + 'px';
        requestAnimationFrame(smoothRing);
      }
      smoothRing();

      document.querySelectorAll('a, button, .skill-item, .social-icon, .project-card, .tag, .project-link')
        .forEach(el => {
          el.addEventListener('mouseenter', () => {
            ring.style.width = '54px';
            ring.style.height = '54px';
            ring.style.borderColor = 'var(--purple)';
          });
          el.addEventListener('mouseleave', () => {
            ring.style.width = '36px';
            ring.style.height = '36px';
            ring.style.borderColor = 'var(--cyan)';
          });
        });
    }
  }

  /* ==========================================================
     3. TYPING EFFECT — smooth delay transitions
     ========================================================== */
  const typingEl = document.getElementById('typing-text');
  if (typingEl) {
    const phrases = ['Future Developer', 'Creative Thinker', 'Tech Enthusiast'];
    let idx = 0, charIdx = 0, deleting = false;

    function type() {
      const phrase = phrases[idx];
      if (!deleting) {
        typingEl.textContent = phrase.substring(0, charIdx + 1);
        charIdx++;
        if (charIdx === phrase.length) {
          deleting = true;
          setTimeout(type, 1600);
          return;
        }
        setTimeout(type, 70 + Math.random() * 30);
      } else {
        typingEl.textContent = phrase.substring(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          idx = (idx + 1) % phrases.length;
          setTimeout(type, 400);
          return;
        }
        setTimeout(type, 25);
      }
    }
    type();
  }

  /* ==========================================================
     4. SCROLL PROGRESS — throttled with rAF
     ========================================================== */
  const progressBar = document.getElementById('scroll-progress');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        progressBar.style.width = scrollHeight > 0 ? Math.min((scrollTop / scrollHeight) * 100, 100) + '%' : '0%';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ==========================================================
     5. SCROLL INDICATOR FADE
     ========================================================== */
  const scrollIndicator = document.querySelector('.scroll-indicator');
  if (scrollIndicator) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 80) {
        scrollIndicator.classList.add('hidden');
      } else {
        scrollIndicator.classList.remove('hidden');
      }
    }, { passive: true });
  }

  /* ==========================================================
     6. NAVBAR ACTIVE SECTION HIGHLIGHT
     ========================================================== */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function highlightNav() {
    let current = '';
    const scrollY = window.scrollY + 120;

    sections.forEach(section => {
      if (section.offsetTop <= scrollY && section.offsetTop + section.offsetHeight > scrollY) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', highlightNav, { passive: true });

  /* ==========================================================
     7. SCROLL REVEAL — IntersectionObserver with stagger
     ========================================================== */
  const revealEls = document.querySelectorAll('[data-reveal]');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -30px 0px'
  });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ==========================================================
     8. SKILL CIRCLE ANIMATION
     ========================================================== */
  const skillFills = document.querySelectorAll('.skill-fill');
  const R = 52;
  const CIRCUM = 2 * Math.PI * R;

  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const circle = entry.target;
        const svg = circle.closest('svg');
        const parent = svg ? svg.closest('[data-percent]') : null;
        const percent = parent ? parseInt(parent.dataset.percent) || 0 : 0;
        const targetOffset = CIRCUM - (percent / 100) * CIRCUM;

        circle.style.strokeDasharray = CIRCUM;
        circle.style.strokeDashoffset = CIRCUM;

        let start = null;
        const dur = 1300;

        function fill(ts) {
          if (!start) start = ts;
          const elapsed = ts - start;
          const p = Math.min(elapsed / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          circle.style.strokeDashoffset = CIRCUM - (CIRCUM - targetOffset) * eased;
          if (p < 1) requestAnimationFrame(fill);
        }
        requestAnimationFrame(fill);
        skillObserver.unobserve(circle);
      }
    });
  }, { threshold: 0.25 });

  skillFills.forEach(c => skillObserver.observe(c));

  /* ==========================================================
     9. 3D TILT EFFECT
     ========================================================== */
  if (!isTouch()) {
    const tiltCards = document.querySelectorAll('.tilt-card');

    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = (y - rect.height / 2) / (rect.height / 2) * -5;
        const ry = (x - rect.width / 2) / (rect.width / 2) * 5;
        card.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.015,1.015,1.015)`;
        card.style.transition = 'transform 0.08s linear';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) scale3d(1,1,1)';
        card.style.transition = 'transform 0.35s ease';
      });
    });
  }

  /* ==========================================================
     10. HAMBURGER MENU
     ========================================================== */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-links');
  const navOverlay = document.getElementById('nav-overlay');

  const closeMenu = () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('open');
    navOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (hamburger && navMenu && navOverlay) {
    hamburger.addEventListener('click', () => {
      const opening = !navMenu.classList.contains('open');
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('open');
      navOverlay.classList.toggle('open');
      document.body.style.overflow = opening ? 'hidden' : '';
    });

    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    navOverlay.addEventListener('click', closeMenu);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) closeMenu();
    });
  }

  /* ==========================================================
     11. RIPPLE EFFECT
     ========================================================== */
  document.querySelectorAll('.btn-glow').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.style.cssText = `position:absolute;border-radius:50%;background:rgba(255,255,255,0.35);transform:scale(0);animation:rippleAnim 0.5s ease-out;pointer-events:none;`;
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 500);
    });
  });

  /* inject ripple keyframe once */
  if (!document.getElementById('ripple-style')) {
    const s = document.createElement('style');
    s.id = 'ripple-style';
    s.textContent = '@keyframes rippleAnim{to{transform:scale(4);opacity:0}}';
    document.head.appendChild(s);
  }

  /* ==========================================================
     12. CONTACT FORM — validation + success animation
     ========================================================== */
  const form = document.getElementById('contact-form');
  if (form) {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const msgInput = document.getElementById('message');
    const nameErr = document.getElementById('name-error');
    const emailErr = document.getElementById('email-error');
    const msgErr = document.getElementById('message-error');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      nameErr.textContent = '';
      emailErr.textContent = '';
      msgErr.textContent = '';

      if (!nameInput.value.trim()) {
        nameErr.textContent = 'Name is required';
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
        emailErr.textContent = 'Valid email required';
        valid = false;
      }
      if (!msgInput.value.trim()) {
        msgErr.textContent = 'Message is required';
        valid = false;
      }

      if (valid) {
        form.classList.add('success');
        /* mailto fallback so the form actually sends */
        const name = encodeURIComponent(nameInput.value.trim());
        const email = encodeURIComponent(emailInput.value.trim());
        const msg = encodeURIComponent(msgInput.value.trim());
        const mailto = `mailto:fardeensocial@gmail.com?subject=Portfolio%20Message%20from%20${name}&body=${msg}%0A%0A---%0AReply-to:${email}`;
        window.open(mailto);
        setTimeout(() => {
          form.classList.remove('success');
          form.reset();
        }, 3000);
      }
    });
  }

  /* ==========================================================
     13. BACK TO TOP BUTTON
     ========================================================== */
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==========================================================
     14. STAT COUNTER ANIMATION
     ========================================================== */
  const statNumbers = document.querySelectorAll('.stat-number[data-count]');

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count) || 0;
        const duration = 1500;
        const startTime = performance.now();

        function countUp(time) {
          const elapsed = time - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.floor(eased * target);
          el.textContent = current;
          if (progress < 1) requestAnimationFrame(countUp);
        }
        requestAnimationFrame(countUp);
        statObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => statObserver.observe(el));

  /* ==========================================================
     15. FOOTER YEAR
     ========================================================== */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

}); /* end DOMContentLoaded */
