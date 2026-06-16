/* ═══════════════════════════════════════════════════════════════════════
   KOPERASI SARIMANAH — World-Class Premium JavaScript 2026
   Architecture: Clean · Modular · Performant · Accessible
   ═══════════════════════════════════════════════════════════════════════ */

'use strict';

/* ── DOM REFS ─────────────────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

const loader       = $('loader');
const navbar       = $('navbar');
const hamburger    = $('hamburger');
const navLinks     = $('navLinks');
const darkToggle   = $('darkModeToggle');
const scrollTopBtn = $('scrollTop');
const contactForm  = $('contactForm');
const readingBar   = $('readingProgress');
const yearEl       = $('year');
const toastCont    = $('toastContainer');

/* ── INJECT GLOBAL KEYFRAMES ──────────────────────────────────────────── */
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes rippleAnim {
    to { transform: scale(2.5); opacity: 0; }
  }
  @keyframes countUp {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(styleSheet);

/* ── UTILITIES ────────────────────────────────────────────────────────── */
const raf = fn => {
  let pending = false;
  return function(...args) {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { fn.apply(this, args); pending = false; });
  };
};

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

const lerp = (a, b, t) => a + (b - a) * t;

function formatRp(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

/* ═══════════════════════════════════════════════════════════════════════
   1. RIPPLE EFFECT
   ═══════════════════════════════════════════════════════════════════════ */
document.addEventListener('pointerdown', function(e) {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const ripple = document.createElement('span');
  const rect   = btn.getBoundingClientRect();
  const size   = Math.max(rect.width, rect.height) * 1.8;

  Object.assign(ripple.style, {
    position:      'absolute',
    borderRadius:  '50%',
    pointerEvents: 'none',
    width:  size + 'px',
    height: size + 'px',
    left:   (e.clientX - rect.left  - size / 2) + 'px',
    top:    (e.clientY - rect.top   - size / 2) + 'px',
    background:   'rgba(255,255,255,0.24)',
    transform:    'scale(0)',
    animation:    'rippleAnim 0.60s ease-out forwards',
    zIndex:       '10',
  });

  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 650);
}, true);

/* ═══════════════════════════════════════════════════════════════════════
   2. HERO PARTICLES
   ═══════════════════════════════════════════════════════════════════════ */
(function initParticles() {
  const container = $('heroParticles');
  if (!container) return;

  const COUNT = 18;

  for (let i = 0; i < COUNT; i++) {
    const p   = document.createElement('div');
    const size = Math.random() * 3 + 1;
    const dur  = Math.random() * 12 + 8;
    const del  = Math.random() * -15;
    const left = Math.random() * 100;

    p.className = 'particle';
    Object.assign(p.style, {
      width:  size + 'px',
      height: size + 'px',
      left:   left + '%',
      animationDuration:  dur + 's',
      animationDelay:     del + 's',
      opacity: (Math.random() * 0.4 + 0.1).toString(),
    });

    container.appendChild(p);
  }
})();

/* ═══════════════════════════════════════════════════════════════════════
   3. LOADING SCREEN
   ═══════════════════════════════════════════════════════════════════════ */
window.addEventListener('load', () => {
  const delay = 1800;

  setTimeout(() => {
    loader.classList.add('hide');
    document.body.classList.remove('loading');
    animateHeroElements();
  }, delay);
});

function animateHeroElements() {
  const els = $$('[data-animate]');
  els.forEach(el => {
    const delay = parseInt(el.dataset.delay || 0);
    el.style.transition = `opacity 0.85s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.85s cubic-bezier(0.16,1,0.3,1) ${delay}ms, filter 0.75s cubic-bezier(0.16,1,0.3,1) ${delay}ms`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.classList.add('animated');
    }));
  });
}

/* ═══════════════════════════════════════════════════════════════════════
   4. UNIFIED SCROLL HANDLER
   ═══════════════════════════════════════════════════════════════════════ */
let lastSY = 0;

const onScroll = raf(() => {
  const sy = window.scrollY;

  // Navbar
  navbar.classList.toggle('scrolled', sy > 40);

  // Scroll-to-top
  scrollTopBtn.classList.toggle('show', sy > 480);

  // Reading progress
  if (readingBar) {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct  = docH > 0 ? clamp((sy / docH) * 100, 0, 100) : 0;
    readingBar.style.width = pct + '%';
    readingBar.setAttribute('aria-valuenow', Math.round(pct));
  }

  // Active nav link
  let current = '';
  $$('section[id]').forEach(sec => {
    if (sy >= sec.offsetTop - 140) current = sec.id;
  });

  $$('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });

  lastSY = sy;
});

window.addEventListener('scroll', onScroll, { passive: true });

/* ═══════════════════════════════════════════════════════════════════════
   5. HAMBURGER MENU
   ═══════════════════════════════════════════════════════════════════════ */
hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen && window.innerWidth <= 768 ? 'hidden' : '';
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('click', e => {
  if (!navbar.contains(e.target)) closeMenu();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
});

function closeMenu() {
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

/* ═══════════════════════════════════════════════════════════════════════
   6. DARK MODE
   ═══════════════════════════════════════════════════════════════════════ */
const darkIcon = darkToggle.querySelector('i');

function applyDark(save = false) {
  document.body.classList.add('dark');
  darkIcon.classList.replace('fa-moon', 'fa-sun');
  darkToggle.setAttribute('aria-label', 'Ganti ke tema terang');
  document.querySelector('meta[name="theme-color"]').setAttribute('content', '#16a34a');
  if (save) localStorage.setItem('theme', 'dark');
}

function removeDark(save = false) {
  document.body.classList.remove('dark');
  darkIcon.classList.replace('fa-sun', 'fa-moon');
  darkToggle.setAttribute('aria-label', 'Ganti ke tema gelap');
  document.querySelector('meta[name="theme-color"]').setAttribute('content', '#16a34a');
  if (save) localStorage.setItem('theme', 'light');
}

// Restore from storage
if (localStorage.getItem('theme') === 'dark') applyDark();

darkToggle.addEventListener('click', () => {
  // Icon flip animation
  const icon = darkToggle.querySelector('i');
  if (icon) {
    icon.style.transition = 'transform 0.38s cubic-bezier(0.34,1.56,0.64,1), opacity 0.18s';
    icon.style.transform  = 'scale(0) rotate(180deg)';
    icon.style.opacity    = '0';

    setTimeout(() => {
      if (document.body.classList.contains('dark')) {
        removeDark(true);
      } else {
        applyDark(true);
      }
      icon.style.transform = 'scale(1.2) rotate(-10deg)';
      icon.style.opacity   = '1';
      setTimeout(() => {
        icon.style.transform = 'scale(1) rotate(0deg)';
      }, 180);
    }, 160);
  }
});

/* ═══════════════════════════════════════════════════════════════════════
   7. SCROLL TO TOP
   ═══════════════════════════════════════════════════════════════════════ */
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ═══════════════════════════════════════════════════════════════════════
   8. COPYRIGHT YEAR
   ═══════════════════════════════════════════════════════════════════════ */
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ═══════════════════════════════════════════════════════════════════════
   9. ANIMATED COUNTERS
   ═══════════════════════════════════════════════════════════════════════ */
function animateCounter(el, target, duration = 2400) {
  const start   = performance.now();
  const easeOut = t => 1 - Math.pow(1 - t, 3.5);

  function tick(now) {
    const elapsed  = now - start;
    const progress = clamp(elapsed / duration, 0, 1);
    const value    = Math.round(easeOut(progress) * target);
    el.textContent = value.toLocaleString('id-ID');
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = target.toLocaleString('id-ID');
  }

  requestAnimationFrame(tick);
}

let countersStarted = false;
const statBar = document.querySelector('.stat-bar');

if (statBar) {
  const counterObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !countersStarted) {
      countersStarted = true;
      $$('.stat-num[data-target]').forEach(el => {
        animateCounter(el, parseInt(el.dataset.target));
      });
      counterObs.disconnect();
    }
  }, { threshold: 0.3 });

  counterObs.observe(statBar);
}

/* ═══════════════════════════════════════════════════════════════════════
   10. SCROLL REVEAL (IntersectionObserver)
   ═══════════════════════════════════════════════════════════════════════ */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -52px 0px' });

$$('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
  revealObs.observe(el);
});

/* ═══════════════════════════════════════════════════════════════════════
   11. FAQ ACCORDION (Smooth Height)
   ═══════════════════════════════════════════════════════════════════════ */
$$('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item   = btn.closest('.faq-item');
    const answer = item.querySelector('.faq-a');
    const isOpen = btn.classList.contains('open');

    // Close all
    $$('.faq-q.open').forEach(b => {
      if (b === btn) return;
      b.classList.remove('open');
      b.setAttribute('aria-expanded', 'false');
      b.closest('.faq-item').querySelector('.faq-a').classList.remove('open');
    });

    // Toggle current
    if (!isOpen) {
      btn.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      answer.classList.add('open');
    } else {
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      answer.classList.remove('open');
    }
  });
});

/* ═══════════════════════════════════════════════════════════════════════
   12. LOAN CALCULATOR
   ═══════════════════════════════════════════════════════════════════════ */
const elNominal  = $('nominalPinjaman');
const elAngsuran = $('lamaAngsuran');
const sliderN    = $('sliderNominal');
const sliderA    = $('sliderAngsuran');

function updateSliderFill(slider) {
  const min = parseFloat(slider.min);
  const max = parseFloat(slider.max);
  const pct = ((parseFloat(slider.value) - min) / (max - min)) * 100;
  slider.style.background = `linear-gradient(to right, var(--brand-600) ${pct}%, var(--border-2) ${pct}%)`;
}

// Sync sliders ↔ inputs
sliderN.addEventListener('input', () => {
  elNominal.value = sliderN.value;
  updateSliderFill(sliderN);
  calculate();
});

sliderA.addEventListener('input', () => {
  elAngsuran.value = sliderA.value;
  updateSliderFill(sliderA);
  calculate();
});

elNominal.addEventListener('input', () => {
  const v = clamp(parseInt(elNominal.value) || 0, 0, 30000000);
  sliderN.value = v;
  updateSliderFill(sliderN);
  calculate();
});

elAngsuran.addEventListener('input', () => {
  const v = clamp(parseInt(elAngsuran.value) || 1, 1, 36);
  sliderA.value = v;
  updateSliderFill(sliderA);
  calculate();
});

// Defaults
elNominal.value  = 5000000;
elAngsuran.value = 12;
updateSliderFill(sliderN);
updateSliderFill(sliderA);

/* ── Animated Value Flip ── */
function animateResultValue(el, newText) {
  if (!el || el.textContent === newText) return;

  el.classList.remove('flip-in', 'flip-out');
  void el.offsetHeight;
  el.classList.add('flip-out');

  setTimeout(() => {
    el.textContent = newText;
    el.classList.remove('flip-out');
    void el.offsetHeight;
    el.classList.add('flip-in');
    setTimeout(() => el.classList.remove('flip-in'), 300);
  }, 185);
}

function calculate() {
  const pokok = parseFloat(elNominal.value)  || 0;
  const bulan = parseInt(elAngsuran.value)   || 0;
  const rate  = 0.02;

  animateResultValue($('resPinjaman'), formatRp(pokok));

  if (pokok <= 0 || bulan <= 0) {
    [$('resCicilan1'), $('resCicilanN'), $('resTotal')].forEach(el => {
      animateResultValue(el, 'Rp0');
    });
    return;
  }

  const angsuranPokok = pokok / bulan;
  let total = 0, cicilan1 = 0, cicilanN = 0;

  for (let i = 1; i <= bulan; i++) {
    const sisaPokok = pokok - angsuranPokok * (i - 1);
    const bunga     = sisaPokok * rate;
    const cicilan   = angsuranPokok + bunga;
    total += cicilan;
    if (i === 1)     cicilan1 = cicilan;
    if (i === bulan) cicilanN = cicilan;
  }

  animateResultValue($('resCicilan1'), formatRp(cicilan1));
  animateResultValue($('resCicilanN'), formatRp(cicilanN));
  animateResultValue($('resTotal'),    formatRp(total));
}

calculate(); // init

/* ═══════════════════════════════════════════════════════════════════════
   13. CONTACT FORM
   ═══════════════════════════════════════════════════════════════════════ */
const formFields = {
  nama:  { el: $('fNama'),  min: 2,  label: 'Nama Lengkap' },
  wa:    { el: $('fWa'),           label: 'Nomor WhatsApp' },
  pesan: { el: $('fPesan'), min: 10, label: 'Pesan' },
};

function setFieldState(el, state, msg = '') {
  const errEl = el.closest('.form-group')?.querySelector('.field-error');
  el.classList.remove('field-valid', 'field-invalid');

  if (state === 'valid') {
    el.classList.add('field-valid');
    if (errEl) errEl.textContent = '';
  } else if (state === 'error') {
    el.classList.add('field-invalid');
    if (errEl) errEl.textContent = msg;

    // Shake animation
    el.style.animation = 'none';
    void el.offsetHeight;
    el.style.animation = 'shake 0.36s var(--ease-1)';
    el.addEventListener('animationend', () => el.style.animation = '', { once: true });
  }
}

function validateField(key) {
  const { el, min, label } = formFields[key];
  const val = el.value.trim();

  if (!val) { setFieldState(el, 'error', `${label} wajib diisi.`); return false; }

  if (key === 'wa') {
    if (!/^[0-9+\s\-]{8,16}$/.test(val)) {
      setFieldState(el, 'error', 'Format nomor WhatsApp tidak valid.');
      return false;
    }
  }

  if (min && val.length < min) {
    setFieldState(el, 'error', `${label} minimal ${min} karakter.`);
    return false;
  }

  setFieldState(el, 'valid');
  return true;
}

// Inject shake keyframe
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%       { transform: translateX(-5px); }
    40%       { transform: translateX(5px); }
    60%       { transform: translateX(-3px); }
    80%       { transform: translateX(3px); }
  }
`;
document.head.appendChild(shakeStyle);

// Real-time validation
Object.keys(formFields).forEach(key => {
  const el = formFields[key].el;
  el.addEventListener('blur', () => validateField(key));
  el.addEventListener('input', () => {
    if (el.classList.contains('field-invalid')) validateField(key);
  });
});

if (contactForm) {
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const valid = Object.keys(formFields).map(k => validateField(k)).every(Boolean);
    if (!valid) {
      showToast('Mohon periksa kembali isian form.', 'error');
      return;
    }

    const submitBtn = $('submitBtn');
    const btnText   = submitBtn.querySelector('.btn-text');
    const btnLoad   = submitBtn.querySelector('.btn-loading');

    submitBtn.disabled = true;
    btnText.hidden     = true;
    btnLoad.hidden     = false;

    setTimeout(() => {
      const nama  = $('fNama').value.trim();
      const wa    = $('fWa').value.trim();
      const pesan = $('fPesan').value.trim();

      showToast('Pesan berhasil terkirim! Kami akan segera menghubungi Anda.', 'success');
      this.reset();

      Object.keys(formFields).forEach(key => {
        formFields[key].el.classList.remove('field-valid', 'field-invalid');
      });

      submitBtn.disabled = false;
      btnText.hidden     = false;
      btnLoad.hidden     = true;
    }, 1600);
  });
}

/* ═══════════════════════════════════════════════════════════════════════
   14. TOAST NOTIFICATIONS
   ═══════════════════════════════════════════════════════════════════════ */
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
  toast.innerHTML = `<i class="fas ${icon}" aria-hidden="true"></i><span>${message}</span>`;
  toastCont.appendChild(toast);

  const timer = setTimeout(() => removeToast(toast), 5000);
  toast.addEventListener('click', () => { clearTimeout(timer); removeToast(toast); });
}

function removeToast(toast) {
  toast.classList.add('removing');
  toast.addEventListener('animationend', () => toast.remove(), { once: true });
}

/* ═══════════════════════════════════════════════════════════════════════
   15. SMOOTH SCROLL FOR ANCHOR LINKS
   ═══════════════════════════════════════════════════════════════════════ */
document.addEventListener('click', e => {
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor) return;
  const target = document.querySelector(anchor.getAttribute('href'));
  if (!target) return;
  e.preventDefault();

  const navHeight = navbar.offsetHeight + 12;
  const top       = target.getBoundingClientRect().top + window.scrollY - navHeight;

  window.scrollTo({ top, behavior: 'smooth' });
});

/* ═══════════════════════════════════════════════════════════════════════
   16. MAGNETIC BUTTON EFFECT
   ═══════════════════════════════════════════════════════════════════════ */
$$('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const dx   = (e.clientX - cx) * 0.24;
    const dy   = (e.clientY - cy) * 0.24;
    btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-3px)`;
  });

  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
    btn.style.transition = 'transform 0.50s cubic-bezier(0.34,1.56,0.64,1)';
    setTimeout(() => btn.style.transition = '', 520);
  });
});

/* ═══════════════════════════════════════════════════════════════════════
   17. CURSOR GLOW (Hero)
   ═══════════════════════════════════════════════════════════════════════ */
(function initCursorGlow() {
  const glow = document.createElement('div');
  glow.id = 'cursorGlow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);

  let tx = window.innerWidth  / 2;
  let ty = window.innerHeight / 2;
  let cx = tx, cy = ty;
  const hero = $('hero');

  (function tick() {
    cx = lerp(cx, tx, 0.06);
    cy = lerp(cy, ty, 0.06);
    glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(tick);
  })();

  document.addEventListener('mousemove', raf(function(e) {
    tx = e.clientX;
    ty = e.clientY;

    if (hero) {
      const rect   = hero.getBoundingClientRect();
      const inside = e.clientY >= rect.top && e.clientY <= rect.bottom + 100;
      glow.classList.toggle('visible', inside);
    }
  }));

  document.addEventListener('mouseleave', () => glow.classList.remove('visible'));
})();

/* ═══════════════════════════════════════════════════════════════════════
   18. NAVBAR MOVING PILL INDICATOR
   ═══════════════════════════════════════════════════════════════════════ */
(function initNavPill() {
  if (window.innerWidth <= 768) return;

  const navLinksEl = document.querySelector('.nav-links');
  if (!navLinksEl) return;

  const pill = document.createElement('div');
  pill.id = 'navPill';
  pill.setAttribute('aria-hidden', 'true');
  navLinksEl.insertBefore(pill, navLinksEl.firstChild);

  function moveTo(link) {
    if (window.innerWidth <= 768) return;
    const navRect  = navLinksEl.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    pill.style.width     = linkRect.width  + 'px';
    pill.style.height    = linkRect.height + 'px';
    pill.style.transform = `translate(${linkRect.left - navRect.left}px, ${linkRect.top - navRect.top}px)`;
    pill.classList.add('active');
  }

  function restoreActive() {
    if (window.innerWidth <= 768) { pill.classList.remove('active'); return; }
    const active = navLinksEl.querySelector('a.active');
    if (active) moveTo(active);
    else pill.classList.remove('active');
  }

  navLinksEl.querySelectorAll('a').forEach(link => {
    link.addEventListener('mouseenter', () => {
      if (window.innerWidth > 768) moveTo(link);
    });
  });

  navLinksEl.addEventListener('mouseleave', restoreActive);
  window.addEventListener('scroll', raf(restoreActive), { passive: true });
  window.addEventListener('resize', restoreActive);
  setTimeout(restoreActive, 400);
})();

/* ═══════════════════════════════════════════════════════════════════════
   19. HERO SCROLL PARALLAX FADE
   ═══════════════════════════════════════════════════════════════════════ */
(function initHeroParallax() {
  const heroContent = document.querySelector('.hero-content');
  const heroSec     = $('hero');
  if (!heroContent || !heroSec) return;

  window.addEventListener('scroll', raf(function() {
    const sy      = window.scrollY;
    const heroH   = heroSec.offsetHeight;
    const progress = clamp(sy / (heroH * 0.55), 0, 1);

    if (progress > 0) {
      heroContent.style.opacity   = (1 - progress * 0.65).toFixed(3);
      heroContent.style.transform = `translateY(${(progress * -30).toFixed(2)}px)`;
      heroContent.style.filter    = progress > 0.3
        ? `blur(${((progress - 0.3) * 7).toFixed(2)}px)`
        : '';
    } else {
      heroContent.style.cssText = '';
    }
  }), { passive: true });
})();

/* ═══════════════════════════════════════════════════════════════════════
   20. FOOTER ENTRANCE
   ═══════════════════════════════════════════════════════════════════════ */
(function initFooterEntrance() {
  const footer = $('footer');
  if (!footer) return;

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      footer.classList.add('footer-visible');
      obs.disconnect();
    }
  }, { threshold: 0.05 });

  obs.observe(footer);
})();

/* ═══════════════════════════════════════════════════════════════════════
   21. ORG CONNECTOR GROW
   ═══════════════════════════════════════════════════════════════════════ */
(function initOrgConnectors() {
  $$('.org-connector').forEach(el => {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setTimeout(() => el.classList.add('visible'), 220);
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    obs.observe(el);
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   22. CARD SPOTLIGHT (Mouse-tracking radial glow)
   ═══════════════════════════════════════════════════════════════════════ */
(function initCardSpotlight() {
  $$('.layanan-card, .vm-card, .trans-card').forEach(card => {
    const spot = document.createElement('div');
    spot.className = 'card-spotlight';
    card.appendChild(spot);

    card.addEventListener('mousemove', raf(function(e) {
      const rect = card.getBoundingClientRect();
      const x    = e.clientX - rect.left;
      const y    = e.clientY - rect.top;

      spot.style.background = `radial-gradient(
        circle at ${x}px ${y}px,
        hsla(142, 65%, 50%, 0.10) 0%,
        hsla(224, 76%, 60%, 0.06) 40%,
        transparent 65%
      )`;
      card.classList.add('spotlight-active');
    }));

    card.addEventListener('mouseleave', () => {
      card.classList.remove('spotlight-active');
      setTimeout(() => spot.style.background = '', 380);
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   23. CARD TILT EFFECT
   ═══════════════════════════════════════════════════════════════════════ */
(function initCardTilt() {
  $$('.layanan-card, .vm-card, .visual-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const xRatio = (e.clientX - rect.left) / rect.width  - 0.5;
      const yRatio = (e.clientY - rect.top)  / rect.height - 0.5;
      const tiltX  = yRatio * -5;
      const tiltY  = xRatio *  5;
      card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.50s cubic-bezier(0.22,1,0.36,1), box-shadow 0.50s cubic-bezier(0.22,1,0.36,1)';
      setTimeout(() => card.style.transition = '', 520);
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   24. INPUT FOCUS LIFT EFFECT
   ═══════════════════════════════════════════════════════════════════════ */
(function initInputFocusLift() {
  $$('.kontak-form input, .kontak-form textarea').forEach(input => {
    const group = input.closest('.form-group');
    if (!group) return;

    input.addEventListener('focus', () => {
      group.style.transform  = 'translateY(-3px)';
      group.style.transition = 'transform 0.26s cubic-bezier(0.34,1.56,0.64,1)';
    });

    input.addEventListener('blur', () => {
      group.style.transform = 'translateY(0)';
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   25. NILAI CARD NEIGHBOR RIPPLE
   ═══════════════════════════════════════════════════════════════════════ */
(function initNilaiNeighbor() {
  const cards = [...$$('.nilai-card')];
  if (!cards.length) return;

  cards.forEach((card, i) => {
    card.addEventListener('mouseenter', () => {
      cards.forEach((c, j) => {
        const dist = Math.abs(i - j);
        if (dist > 0 && dist <= 2) {
          const lift = -(3.5 / dist).toFixed(1);
          const sc   = (1 + 0.012 / dist).toFixed(3);
          c.style.transform  = `translateY(${lift}px) scale(${sc})`;
          c.style.transition = `transform ${(0.24 + dist * 0.05).toFixed(2)}s var(--ease-spring)`;
        }
      });
    });

    card.addEventListener('mouseleave', () => {
      cards.forEach(c => {
        if (!c.matches(':hover')) { c.style.transform = ''; c.style.transition = ''; }
      });
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   26. STAT BAR ITEM ENTRANCE STAGGER
   ═══════════════════════════════════════════════════════════════════════ */
(function initStatStagger() {
  const items  = $$('.stat-item');
  const bar    = document.querySelector('.stat-bar');
  if (!bar || !items.length) return;

  items.forEach((item, i) => {
    item.style.opacity    = '0';
    item.style.transform  = 'translateY(20px)';
    item.style.filter     = 'blur(4px)';
    item.style.transition = `opacity 0.58s var(--ease-expo) ${(i * 0.12 + 0.18).toFixed(2)}s, transform 0.58s var(--ease-spring) ${(i * 0.12 + 0.18).toFixed(2)}s, filter 0.52s var(--ease-expo) ${(i * 0.12 + 0.18).toFixed(2)}s`;
  });

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      items.forEach(item => {
        item.style.opacity   = '';
        item.style.transform = '';
        item.style.filter    = '';
      });
      obs.disconnect();
    }
  }, { threshold: 0.25 });

  obs.observe(bar);
})();

/* ═══════════════════════════════════════════════════════════════════════
   27. SECTION HEADER CHILDREN STAGGER
   ═══════════════════════════════════════════════════════════════════════ */
(function initSectionHeaderStagger() {
  $$('.section-header').forEach(header => {
    const children = [...header.children];

    children.forEach((child, i) => {
      child.style.opacity    = '0';
      child.style.transform  = 'translateY(20px)';
      child.style.filter     = 'blur(6px)';
      child.style.transition = `opacity 0.68s var(--ease-expo) ${(i * 0.12).toFixed(2)}s, transform 0.68s var(--ease-expo) ${(i * 0.12).toFixed(2)}s, filter 0.62s var(--ease-expo) ${(i * 0.12).toFixed(2)}s`;
    });

    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        children.forEach(child => {
          child.style.opacity   = '';
          child.style.transform = '';
          child.style.filter    = '';
        });
        obs.disconnect();
      }
    }, { threshold: 0.20 });

    obs.observe(header);
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   28. ORG CARD ENTRANCE STAGGER
   ═══════════════════════════════════════════════════════════════════════ */
(function initOrgCardEntrance() {
  $$('.org-pair').forEach(group => {
    const cards = group.querySelectorAll('.org-card');

    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        cards.forEach((card, i) => {
          card.style.opacity    = '0';
          card.style.transform  = 'translateY(24px) scale(0.94)';
          card.style.filter     = 'blur(5px)';
          card.style.transition = `opacity 0.55s var(--ease-expo) ${(i * 0.11).toFixed(2)}s, transform 0.55s var(--ease-spring) ${(i * 0.11).toFixed(2)}s, filter 0.52s var(--ease-expo) ${(i * 0.11).toFixed(2)}s`;

          requestAnimationFrame(() => requestAnimationFrame(() => {
            card.style.opacity   = '';
            card.style.transform = '';
            card.style.filter    = '';
          }));
        });
        obs.disconnect();
      }
    }, { threshold: 0.15 });

    obs.observe(group);
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   29. STEP CARD HOVER CHAIN
   ═══════════════════════════════════════════════════════════════════════ */
(function initStepChain() {
  const steps = [...$$('.step-card')];
  if (!steps.length) return;

  steps.forEach((card, i) => {
    card.addEventListener('mouseenter', () => {
      steps.forEach((c, j) => {
        const dist = Math.abs(i - j);
        if (dist === 1) {
          c.style.transform  = 'translateY(-4px) scale(1.015)';
          c.style.transition = 'transform 0.32s var(--ease-spring)';
        }
      });
    });

    card.addEventListener('mouseleave', () => {
      steps.forEach(c => {
        if (!c.matches(':hover')) { c.style.transform = ''; c.style.transition = ''; }
      });
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   30. CHIP ENTRANCE STAGGER
   ═══════════════════════════════════════════════════════════════════════ */
(function initChipStagger() {
  $$('.chip').forEach((chip, i) => {
    chip.style.transitionDelay = `${(i * 0.08).toFixed(2)}s`;
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   31. SMOOTH CLICK FLASH (Premium page transition feel)
   ═══════════════════════════════════════════════════════════════════════ */
document.addEventListener('click', function(e) {
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor) return;
  const target = document.querySelector(anchor.getAttribute('href'));
  if (!target) return;

  const flash = document.createElement('div');
  Object.assign(flash.style, {
    position:      'fixed',
    inset:         '0',
    pointerEvents: 'none',
    zIndex:        '4999',
    background:    'linear-gradient(135deg, hsla(142,72%,38%,0.04), hsla(224,76%,48%,0.04))',
    opacity:       '0',
    transition:    'opacity 0.16s ease',
  });
  document.body.appendChild(flash);

  requestAnimationFrame(() => {
    flash.style.opacity = '1';
    setTimeout(() => {
      flash.style.opacity = '0';
      setTimeout(() => flash.remove(), 200);
    }, 100);
  });
}, { passive: true });

/* ═══════════════════════════════════════════════════════════════════════
   32. HERO ORG CONNECTOR SPARKLE TRAIL (Bonus Premium Touch)
   ═══════════════════════════════════════════════════════════════════════ */
(function initKontatItemHover() {
  $$('.kontak-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const icon = item.querySelector('.ki-icon');
      if (icon) {
        icon.style.animation = 'none';
        void icon.offsetHeight;
      }
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   33. HERO BADGE INTERACTION ENHANCEMENT
   ═══════════════════════════════════════════════════════════════════════ */
(function initHeroBadgeInteraction() {
  const badge = document.querySelector('.hero-badge');
  if (!badge) return;

  badge.addEventListener('click', () => {
    badge.style.transform  = 'scale(0.96)';
    badge.style.transition = 'transform 0.14s ease';
    setTimeout(() => { badge.style.transform = ''; badge.style.transition = ''; }, 160);
  });
})();

/* ═══════════════════════════════════════════════════════════════════════
   34. RESIZE HANDLER
   ═══════════════════════════════════════════════════════════════════════ */
window.addEventListener('resize', raf(() => {
  if (window.innerWidth > 768 && navLinks.classList.contains('open')) {
    closeMenu();
  }
}));

/* ═══════════════════════════════════════════════════════════════════════
   35. KEYBOARD ACCESSIBILITY ENHANCEMENTS
   ═══════════════════════════════════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  // FAQ: Enter/Space to toggle
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.classList.contains('faq-q')) {
    e.preventDefault();
    document.activeElement.click();
  }
});

/* ═══════════════════════════════════════════════════════════════════════
   INIT COMPLETE — All systems ready
   ═══════════════════════════════════════════════════════════════════════ */
console.info('%c⚡ Koperasi Sarimanah — Premium 2026', 'color: #16a34a; font-weight: 800; font-size: 14px;');