/* ═══════════════════════════════════════════════════════
   VANTA STUDIO — Premium Motion & Interaction Engine
   Features: preloader, canvas mesh, particle system, 
             mix-blend cursor, split-text line reveal, 
             horizontal scroll, marquee skew velocity, 
             3D widgets tilt, section color shifts, counters.
   ═══════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────
     UTILITY: rAF-throttled scroll listener
     ───────────────────────────────────────── */
  let ticking = false;
  let scrollY = window.scrollY;
  const onScrollUpdate = [];

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(() => {
        onScrollUpdate.forEach(fn => fn(scrollY));
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });


  /* ─────────────────────────────────────────
     1. SCROLL PROGRESS BAR
     ───────────────────────────────────────── */
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    onScrollUpdate.push((sy) => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct  = docH > 0 ? (sy / docH) * 100 : 0;
      progressBar.style.width = pct + '%';
    });
  }


  /* ─────────────────────────────────────────
     2. NAVBAR SCROLL EFFECT
     ───────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const handleNavbar = (sy) => {
      if (sy > 50) navbar.classList.add('scrolled');
      else          navbar.classList.remove('scrolled');
    };
    onScrollUpdate.push(handleNavbar);
    handleNavbar(scrollY);
  }


  /* ─────────────────────────────────────────
     3. CANVAS GRADIENT MESH (Hero Background)
     ───────────────────────────────────────── */
  const initHeroCanvas = () => {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const blobs = [
      { x: 0.3, y: 0.3, r: 0.45, color: [141, 132, 255], vx: 0.15, vy: 0.1 },
      { x: 0.7, y: 0.7, r: 0.40, color: [76, 226, 244], vx: -0.1, vy: 0.15 },
      { x: 0.5, y: 0.5, r: 0.30, color: [0, 245, 160], vx: 0.08, vy: -0.12 }
    ];
    
    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    
    const draw = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      blobs.forEach(b => {
        b.x += Math.sin(time * 0.0006 * b.vx) * 0.0005;
        b.y += Math.cos(time * 0.0006 * b.vy) * 0.0005;
        
        b.x = Math.max(0.1, Math.min(0.9, b.x));
        b.y = Math.max(0.1, Math.min(0.9, b.y));
        
        const x = b.x * canvas.width;
        const y = b.y * canvas.height;
        const radius = b.r * Math.max(canvas.width, canvas.height);
        
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, `rgba(${b.color.join(',')}, 0.12)`);
        grad.addColorStop(1, `rgba(${b.color.join(',')}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };
  initHeroCanvas();


  /* ─────────────────────────────────────────
     4. HERO PARTICLES
     ───────────────────────────────────────── */
  const initParticles = () => {
    const particleCanvas = document.getElementById('particleCanvas');
    if (!particleCanvas) return;
    const colors = ['var(--violet)', 'var(--cyan)', 'var(--emerald)'];
    for (let i = 0; i < 35; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        top: ${50 + Math.random() * 50}%;
        background: ${colors[i % colors.length]};
        width: ${1 + Math.random() * 3}px;
        height: ${1 + Math.random() * 3}px;
        animation-duration: ${4 + Math.random() * 8}s;
        animation-delay: ${Math.random() * 8}s;
        opacity: 0;
      `;
      particleCanvas.appendChild(p);
    }
  };
  initParticles();


  /* ─────────────────────────────────────────
     5. NATIVE CURSOR RESTORED
     ───────────────────────────────────────── */


  /* ─────────────────────────────────────────
     6. TEXT MASK REVEAL (split-text system)
     ───────────────────────────────────────── */
  const initTextMaskReveal = () => {
    document.querySelectorAll('.split-text').forEach(el => {
      const text = el.innerHTML;
      const lines = text.split(/<br\s*\/?>/gi);
      el.innerHTML = '';
      lines.forEach((line) => {
        if (!line.trim()) return;
        const mask = document.createElement('span');
        mask.className = 'line-mask';
        const inner = document.createElement('span');
        inner.className = 'line-inner';
        inner.innerHTML = line.trim();
        mask.appendChild(inner);
        el.appendChild(mask);
        el.appendChild(document.createElement('br'));
      });
      if (el.lastChild && el.lastChild.tagName === 'BR') {
        el.removeChild(el.lastChild);
      }
    });

    const masks = document.querySelectorAll('.line-mask');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.target.closest('#heroTitle')) {
          observer.unobserve(entry.target);
          return;
        }
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    masks.forEach(m => observer.observe(m));
  };
  initTextMaskReveal();


  /* ─────────────────────────────────────────
     7. HERO ENTRANCE TRIGGER
     ───────────────────────────────────────── */
  const triggerHeroEntrance = () => {
    const badge = document.querySelector('.hero-badge');
    if (badge) {
      badge.style.opacity = '1';
      badge.style.transform = 'translateY(0)';
    }

    const heroTitle = document.getElementById('heroTitle');
    if (heroTitle) {
      const masks = heroTitle.querySelectorAll('.line-mask');
      masks.forEach((m, i) => {
        setTimeout(() => {
          m.classList.add('revealed');
        }, i * 150);
      });
    }

    const heroEls = document.querySelectorAll('.hero-subtitle, .hero-actions, .hero-stats, .scroll-cue');
    heroEls.forEach((el, i) => {
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        el.style.filter = 'blur(0)';
      }, 500 + i * 180);
    });
  };


  /* ─────────────────────────────────────────
     8. PARALLAX LAYER ENGINE
     ───────────────────────────────────────── */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  onScrollUpdate.push((sy) => {
    parallaxEls.forEach(el => {
      const speed = parseFloat(el.getAttribute('data-parallax')) || 0.3;
      el.style.transform = `translateY(${sy * speed}px)`;
    });
  });


  /* ─────────────────────────────────────────
     9. VERTICAL NAV DOTS
     ───────────────────────────────────────── */
  const navDots    = document.querySelectorAll('.nav-dot');
  const navTargets = Array.from(navDots).map(d => document.getElementById(d.dataset.target));

  const updateNavDots = (sy) => {
    let activeIdx = 0;
    navTargets.forEach((el, i) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.5) activeIdx = i;
    });
    navDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === activeIdx);
    });
  };
  onScrollUpdate.push(updateNavDots);
  updateNavDots(scrollY);

  navDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const target = document.getElementById(dot.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });


  /* ─────────────────────────────────────────
     10. INTERACTION OBSERVER — Scroll Reveal
     ───────────────────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-scale, .reveal-clip, .reveal-left, .reveal-right, .showcase-image');
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));


  /* ─────────────────────────────────────────
     11. COUNTER STATS ANIMATION
     ───────────────────────────────────────── */
  const statsValues = document.querySelectorAll('.hero-stat-value');
  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target   = parseInt(el.getAttribute('data-counter'), 10) || 0;
      const suffix   = el.getAttribute('data-suffix') || '';
      const duration = 2000;
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(ease * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  statsValues.forEach(s => counterObserver.observe(s));


  /* ─────────────────────────────────────────
     12. DASHBOARD CHART ANIMATION
     ───────────────────────────────────────── */
  const dashChart = document.getElementById('dashboardChart');
  if (dashChart) {
    const bars = dashChart.querySelectorAll('.dash-bar');
    const chartObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        bars.forEach((bar, i) => {
          setTimeout(() => {
            bar.classList.add('animated');
          }, i * 160);
        });
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.2 });
    chartObs.observe(dashChart);
  }


  /* ─────────────────────────────────────────
     13. WHATSAPP SIMULATOR
     ───────────────────────────────────────── */
  const waChatBody   = document.getElementById('waChatBody');
  const waTyping     = document.getElementById('waTyping');
  const btnRestart   = document.getElementById('btnRestartChat');
  const isEnglish    = window.location.pathname.includes('en.html');

  if (waChatBody) {
    const messages = isEnglish ? [
      { type: 'patient', text: 'Hi, do you have any available slots with the dentist today at 5pm? 🤔' },
      { type: 'bot',     text: 'Hi! Yes, Dr. Renata Muñoz is available at 5:00 PM and 6:30 PM. Would you like to book the 5:00 PM slot? 🦷' },
      { type: 'patient', text: 'Yes, 5pm please. Thanks!' },
      { type: 'bot',     text: 'Done! Your appointment is confirmed for today at 5:00 PM. I just sent you an SMS with the confirmation and the clinic address. See you soon! 🎉' }
    ] : [
      { type: 'patient', text: 'Hola, ¿tienen cita libre con el odontólogo hoy a las 5pm? 🤔' },
      { type: 'bot',     text: '¡Hola! Sí, la Dra. Renata Muñoz tiene libre a las 5:00 PM y a las 6:30 PM. ¿Te gustaría agendar a las 5:00 PM? 🦷' },
      { type: 'patient', text: 'Sí, a las 5pm por favor. ¡Gracias!' },
      { type: 'bot',     text: '¡Listo! Cita confirmada hoy a las 5:00 PM. Te acabo de enviar un SMS con la confirmación y la dirección del consultorio. ¡Nos vemos pronto! 🎉' }
    ];

    let msgIdx = 0, chatTimer = null;

    const appendBubble = (type, text) => {
      const b = document.createElement('div');
      b.className = `chat-bubble bubble-${type}`;
      b.textContent = text;
      waChatBody.insertBefore(b, waTyping);
      setTimeout(() => b.classList.add('animated-in'), 50);
      waChatBody.scrollTop = waChatBody.scrollHeight;
    };

    const showNext = () => {
      if (msgIdx >= messages.length) return;
      const msg = messages[msgIdx];
      if (msg.type === 'bot') {
        waTyping.style.display = 'flex';
        waChatBody.appendChild(waTyping);
        waChatBody.scrollTop = waChatBody.scrollHeight;
        chatTimer = setTimeout(() => {
          waTyping.style.display = 'none';
          appendBubble(msg.type, msg.text);
          msgIdx++;
          chatTimer = setTimeout(showNext, 1500);
        }, 1800);
      } else {
        appendBubble(msg.type, msg.text);
        msgIdx++;
        chatTimer = setTimeout(showNext, 1200);
      }
    };

    const startChat = () => {
      waChatBody.querySelectorAll('.chat-bubble').forEach(b => b.remove());
      clearTimeout(chatTimer);
      msgIdx = 0;
      waTyping.style.display = 'none';
      chatTimer = setTimeout(showNext, 1000);
    };

    const chatObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { startChat(); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.3 });
    chatObs.observe(waChatBody);
    if (btnRestart) btnRestart.addEventListener('click', startChat);
  }


  /* ─────────────────────────────────────────
     14. FAQ ACCORDION
     ───────────────────────────────────────── */
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item     = btn.parentElement;
      const isActive = item.classList.contains('active');

      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('active');
        i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      if (!isActive) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });


  /* ─────────────────────────────────────────
     15. MOBILE MENU TOGGLE
     ───────────────────────────────────────── */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }


  /* ─────────────────────────────────────────
     16. SMOOTH SCROLL FOR ANCHORS
     ───────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ─────────────────────────────────────────
     17. HORIZONTAL PINNED SCROLL REMOVED
     ───────────────────────────────────────── */


  /* ─────────────────────────────────────────
     18. VELOCITY-SENSITIVE MARQUEE SKEW
     ───────────────────────────────────────── */
  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;
  const marqueeTrack = document.getElementById('marqueeTrack');

  const updateMarqueeVelocity = (sy) => {
    if (!marqueeTrack) return;
    const diff = Math.abs(sy - lastScrollY);
    scrollVelocity += (diff - scrollVelocity) * 0.1;
    lastScrollY = sy;

    const maxSkew = 5;
    const skew = Math.min(scrollVelocity * 0.15, maxSkew);
    marqueeTrack.style.transform = `skewX(${-skew}deg)`;
  };
  onScrollUpdate.push(updateMarqueeVelocity);


  /* ─────────────────────────────────────────
     19. SECTION BACKGROUND COLOR SHIFT
     ───────────────────────────────────────── */
  const sections = [
    { id: 'hero',       color: 'transparent' },
    { id: 'enfoque',    color: 'rgba(141,132,255,0.03)' },
    { id: 'proceso',    color: 'rgba(76,226,244,0.04)' },
    { id: 'demo',       color: 'rgba(141,132,255,0.03)' },
    { id: 'soluciones', color: 'rgba(0,245,160,0.02)' },
    { id: 'faq',        color: 'rgba(141,132,255,0.03)' },
    { id: 'cta',        color: 'rgba(141,132,255,0.05)' }
  ].map(s => ({ el: document.getElementById(s.id), color: s.color })).filter(s => s.el);

  const updateSectionBg = (sy) => {
    let active = sections[0];
    sections.forEach(s => {
      const rect = s.el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.45) {
        active = s;
      }
    });
    if (active) {
      document.body.style.backgroundImage = `radial-gradient(ellipse at 50% 30%, ${active.color} 0%, transparent 65%)`;
    }
  };
  onScrollUpdate.push(updateSectionBg);


  /* ─────────────────────────────────────────
     20. 3D TILT ON WIDGETS
     ───────────────────────────────────────── */
  const init3DTilt = () => {
    const tiltEls = document.querySelectorAll('.whatsapp-widget, .dashboard-widget, .h-card, .service-card');
    tiltEls.forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        const maxDeg = 6;
        el.style.transform = `perspective(1000px) rotateY(${dx * maxDeg}deg) rotateX(${-dy * maxDeg}deg) scale(1.015)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  };
  init3DTilt();


  /* ─────────────────────────────────────────
     21. MAGNETIC BUTTONS
     ───────────────────────────────────────── */
  const initMagneticButtons = () => {
    const magneticBtns = document.querySelectorAll('.btn-magnetic');
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  };
  initMagneticButtons();


  /* ─────────────────────────────────────────
     22. EDITORIAL NUMBERS PARALLAX
     ───────────────────────────────────────── */
  const editorialNums = document.querySelectorAll('.editorial-num');
  const updateEditorialNums = (sy) => {
    editorialNums.forEach(num => {
      const rect = num.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const vhalf = window.innerHeight / 2;
      const dist = (center - vhalf) / vhalf;
      num.style.transform = `translateX(${dist * -15}px)`;
    });
  };
  onScrollUpdate.push(updateEditorialNums);


  /* ─────────────────────────────────────────
     23. PRELOADER TICKER (starts preloader ticker)
     ───────────────────────────────────────── */
  const initPreloader = () => {
    const preloader = document.getElementById('preloader');
    const counter   = document.querySelector('.preloader-counter');
    const barInner  = document.querySelector('.preloader-bar-inner');
    if (!preloader) {
      triggerHeroEntrance();
      return;
    }

    let count = 0;
    const duration = 1500; 
    const startTime = performance.now();

    const updatePreloader = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeProgress = 1 - Math.pow(1 - progress, 3); 
      count = Math.floor(easeProgress * 100);
      
      if (counter) counter.textContent = count + '%';
      if (barInner) barInner.style.width = count + '%';
      
      if (progress < 1) {
        requestAnimationFrame(updatePreloader);
      } else {
        document.fonts.ready.then(() => {
          setTimeout(() => {
            preloader.classList.add('done');
            setTimeout(triggerHeroEntrance, 600);
          }, 300);
        });
      }
    };
    
    requestAnimationFrame(updatePreloader);
  };
  initPreloader();


  /* ─────────────────────────────────────────
     24. INITIAL SCROLL TRIGGER
     ───────────────────────────────────────── */
  onScrollUpdate.forEach(fn => fn(scrollY));

});
