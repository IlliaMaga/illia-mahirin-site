// ============================================
// NAV SCROLL & BURGER
// ============================================
const nav = document.getElementById('nav');
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobile-menu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

burger.addEventListener('click', () => {
  const open = burger.classList.toggle('open');
  mobileMenu.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ============================================
// INTERSECTION OBSERVER — FADE ANIMATIONS
// ============================================
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.fade-up, .fade-in').forEach(el => observer.observe(el));

// ============================================
// CONTACT FORM
// ============================================
const SHEETS_URL = 'https://sheetdb.io/api/v1/nyrlx17iuxhjv';

document.getElementById('contact-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const btn = this.querySelector('button[type="submit"]');
  const form = this;

  btn.textContent = 'Надсилаємо...';
  btn.disabled = true;

  const payload = {
    data: [{
      'ДАТА':         new Date().toLocaleString('uk-UA', { timeZone: 'Europe/Kiev' }),
      'ІМ"Я':         form.name.value.trim(),
      'ТЕЛЕФОН':      form.phone.value.trim(),
      'НІША':         form.niche.value.trim(),
      'ПОВІДОМЛЕННЯ': form.message.value.trim(),
    }]
  };

  try {
    const res = await fetch(SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('server error');
    btn.textContent = '✓ Заявку надіслано!';
    btn.style.background = '#34C759';
    form.reset();
  } catch {
    btn.textContent = '✗ Помилка. Напишіть у Telegram';
    btn.style.background = '#FF3B30';
  } finally {
    setTimeout(() => {
      btn.textContent = 'Надіслати заявку';
      btn.style.background = '';
      btn.disabled = false;
    }, 4000);
  }
});

// ============================================
// SMOOTH ACTIVE NAV LINK
// ============================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navLinks.forEach(a => {
    a.style.color = a.getAttribute('href') === `#${current}` ? 'var(--accent)' : '';
  });
}, { passive: true });

// ============================================
// CUSTOM CURSOR
// ============================================
const isMobile = () => window.matchMedia('(max-width: 768px)').matches || 'ontouchstart' in window;

function isLightBackground(bg, el) {
  // parse rgb/rgba
  const m = bg.match(/\d+/g);
  if (!m || m.length < 3) {
    // transparent — check parent
    const parent = el.parentElement;
    if (parent && parent !== document.body) {
      return isLightBackground(getComputedStyle(parent).backgroundColor, parent);
    }
    return true;
  }
  const [r, g, b, a] = m.map(Number);
  if ((a !== undefined ? a : 255) < 10) {
    const parent = el.parentElement;
    if (parent && parent !== document.body) {
      return isLightBackground(getComputedStyle(parent).backgroundColor, parent);
    }
    return true;
  }
  // relative luminance
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.45;
}

if (!isMobile()) {
  const dot   = document.createElement('div');
  const ring  = document.createElement('div');
  dot.className  = 'cursor-dot';
  ring.className = 'cursor-ring';
  document.body.appendChild(dot);
  document.body.appendChild(ring);

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  let vx = 0, vy = 0;

  // chaos offset — wanders independently
  let ox = 0, oy = 0;
  let ovx = (Math.random() - 0.5) * 1.2;
  let ovy = (Math.random() - 0.5) * 1.2;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  // cursor changes on interactive elements
  document.querySelectorAll('a, button, input, textarea, .case-card__preview').forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.classList.add('cursor--hover');
      ring.classList.add('cursor--hover');
    });
    el.addEventListener('mouseleave', () => {
      dot.classList.remove('cursor--hover');
      ring.classList.remove('cursor--hover');
    });
  });

  function animateCursor() {
    // spring ring follows mouse
    const spring = 0.10;
    const friction = 0.78;
    vx += (mx - rx) * spring;
    vy += (my - ry) * spring;
    vx *= friction;
    vy *= friction;
    rx += vx;
    ry += vy;

    // chaos offset bounces inside a box
    ox += ovx;
    oy += ovy;
    if (Math.abs(ox) > 28) ovx *= -0.85;
    if (Math.abs(oy) > 20) ovy *= -0.85;
    ovx += (Math.random() - 0.5) * 0.18;
    ovy += (Math.random() - 0.5) * 0.18;
    ovx = Math.max(-2.5, Math.min(2.5, ovx));
    ovy = Math.max(-2.5, Math.min(2.5, ovy));

    dot.style.transform  = `translate(${mx - 4}px, ${my - 4}px)`;
    ring.style.transform = `translate(${rx + ox - 20}px, ${ry + oy - 20}px)`;

    // detect blue/dark background under cursor → white cursor
    const el = document.elementFromPoint(mx, my);
    if (el) {
      const bg = getComputedStyle(el).backgroundColor;
      const isLight = isLightBackground(bg, el);
      dot.classList.toggle('cursor--light', !isLight);
      ring.classList.toggle('cursor--light', !isLight);
    }

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // ============================================
  // CURSOR PARTICLE TRAIL
  // ============================================
  let lastParticle = 0;

  document.addEventListener('mousemove', e => {
    const now = Date.now();
    if (now - lastParticle < 60) return;
    lastParticle = now;

    const p = document.createElement('div');
    p.className = 'cursor-particle';
    const size = 4 + Math.random() * 6;
    p.style.cssText = `
      left:${e.clientX}px; top:${e.clientY}px;
      width:${size}px; height:${size}px;
      opacity:0.55;
    `;
    document.body.appendChild(p);

    const angle = Math.random() * Math.PI * 2;
    const dist  = 30 + Math.random() * 50;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;

    p.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 0.55 },
      { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`, opacity: 0 }
    ], { duration: 500 + Math.random() * 400, easing: 'ease-out', fill: 'forwards' })
      .onfinish = () => p.remove();
  });
}

// ============================================
// HERO FLOATING ORBS
// ============================================
(function spawnOrbs() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const colors = ['rgba(0,118,223,0.07)', 'rgba(0,118,223,0.04)', 'rgba(0,84,168,0.06)'];
  for (let i = 0; i < 6; i++) {
    const orb = document.createElement('div');
    orb.className = 'hero-orb';
    const s = 120 + Math.random() * 200;
    orb.style.cssText = `
      width:${s}px; height:${s}px;
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      background:${colors[i % colors.length]};
      animation-duration:${8 + Math.random() * 10}s;
      animation-delay:${-Math.random() * 10}s;
    `;
    hero.appendChild(orb);
  }
})();

// ============================================
// PARALLAX HERO PHOTO
// ============================================
const heroPhoto = document.querySelector('.hero__photo');
if (heroPhoto) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroPhoto.style.transform = `translateY(${y * 0.12}px)`;
  }, { passive: true });
}

// ============================================
// TEXT SCRAMBLE ON HERO TITLE
// ============================================
(function scrambleTitle() {
  const el = document.querySelector('.hero__title');
  if (!el) return;
  const original = el.innerHTML;
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%&';
  let frame = 0;
  let started = false;

  const start = () => {
    if (started) return;
    started = true;
    const plainText = el.textContent;
    let iteration = 0;
    const interval = setInterval(() => {
      el.innerHTML = original.replace(/<[^>]+>/g, m => m)
        .split('').map((ch, i) => {
          if (ch === '<') return ch;
          if (i < iteration) return ch;
          if (/\s|\n/.test(ch)) return ch;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
      if (iteration >= original.replace(/<[^>]+>/g,'').length + 10) {
        el.innerHTML = original;
        clearInterval(interval);
      }
      iteration += 1.5;
    }, 40);
  };

  // trigger once hero is visible
  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { setTimeout(start, 400); obs.disconnect(); }
  }, { threshold: 0.3 });
  obs.observe(el);
})();
