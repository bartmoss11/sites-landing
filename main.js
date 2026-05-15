/* ============================================================
   BARTMSS LANDING — main.js
   All animations, canvas effects, interactions
============================================================ */

const CHARS = '@#$%&*+=~.:;|/\\{}[]<>?!0123456789abcdefghijklmnopqrstuvwxyz';
const CHARS_BRIGHT = '@#$%&*+';
const CHARS_MID = '=~.:;|/\\';
const CHARS_DIM = '·,-.\'`';

// ============================
// UTILITIES
// ============================

function rand(min, max) { return Math.random() * (max - min) + min; }
function randInt(min, max) { return Math.floor(rand(min, max)); }
function randChar(set) { return set[randInt(0, set.length)]; }

function lerp(a, b, t) { return a + (b - a) * t; }

// ============================
// CUSTOM CURSOR
// ============================

const cursor = document.getElementById('cursor');
const trail = document.getElementById('cursor-trail');

let mouseX = -100, mouseY = -100;
let trailX = -100, trailY = -100;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

function animateCursorTrail() {
  trailX = lerp(trailX, mouseX, 0.18);
  trailY = lerp(trailY, mouseY, 0.18);
  trail.style.left = trailX + 'px';
  trail.style.top  = trailY + 'px';
  requestAnimationFrame(animateCursorTrail);
}
animateCursorTrail();

// Scale cursor on clickable elements
document.querySelectorAll('a, button, .card, .service-item, .tg-btn').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(2)';
    cursor.style.opacity = '0.6';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
    cursor.style.opacity = '1';
  });
});

// ============================
// NAVBAR SCROLL EFFECT
// ============================

const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 30) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

// ============================
// GLITCH TEXT (nav logo)
// ============================

const navLogo = document.getElementById('nav-logo');
const originalLogoText = navLogo.textContent;

function glitchText(el, original, duration = 600) {
  const GLITCH = '!@#$%^&*<>?/\\|{}[]';
  let start = null;
  let frame;
  function step(ts) {
    if (!start) start = ts;
    const progress = (ts - start) / duration;
    if (progress < 1) {
      let out = '';
      for (let i = 0; i < original.length; i++) {
        if (Math.random() < progress) {
          out += original[i];
        } else {
          out += GLITCH[Math.floor(Math.random() * GLITCH.length)];
        }
      }
      el.textContent = out;
      frame = requestAnimationFrame(step);
    } else {
      el.textContent = original;
    }
  }
  frame = requestAnimationFrame(step);
}

navLogo.addEventListener('mouseenter', () => {
  glitchText(navLogo, originalLogoText, 500);
});

// ============================
// GLOBAL BG CANVAS
// ============================

const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');

let bgCols, bgRows, bgGrid = [], bgCellW = 14, bgCellH = 18;

function initBg() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
  bgCols = Math.ceil(bgCanvas.width / bgCellW);
  bgRows = Math.ceil(bgCanvas.height / bgCellH);
  bgGrid = [];
  for (let r = 0; r < bgRows; r++) {
    bgGrid[r] = [];
    for (let c = 0; c < bgCols; c++) {
      bgGrid[r][c] = {
        char: Math.random() < 0.3 ? randChar(CHARS_DIM) : ' ',
        opacity: rand(0.03, 0.12),
        changeTimer: randInt(40, 300),
        currentTimer: randInt(0, 300),
      };
    }
  }
}

let bgFrame = 0;
function drawBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  bgCtx.font = `${bgCellH * 0.75}px JetBrains Mono, monospace`;

  for (let r = 0; r < bgRows; r++) {
    for (let c = 0; c < bgCols; c++) {
      const cell = bgGrid[r][c];
      cell.currentTimer++;
      if (cell.currentTimer >= cell.changeTimer) {
        cell.currentTimer = 0;
        cell.changeTimer = randInt(60, 400);
        if (Math.random() < 0.25) {
          cell.char = randChar(CHARS_DIM);
          cell.opacity = rand(0.04, 0.14);
        } else {
          cell.char = ' ';
        }
      }
      if (cell.char !== ' ') {
        bgCtx.fillStyle = `rgba(0, 212, 255, ${cell.opacity})`;
        bgCtx.fillText(cell.char, c * bgCellW, (r + 1) * bgCellH);
      }
    }
  }
  bgFrame++;
}

// ============================
// HERO WAVE CANVAS
// ============================

const heroCanvas = document.getElementById('hero-canvas');
const heroCtx = heroCanvas.getContext('2d');

let heroCols, heroRows, heroGrid = [];
const HERO_CELL_W = 12, HERO_CELL_H = 16;
let heroMouseX = 0.5, heroMouseY = 0.5;
let heroTime = 0;

function initHero() {
  const section = document.getElementById('hero');
  heroCanvas.width = section.offsetWidth;
  heroCanvas.height = section.offsetHeight;

  heroCols = Math.ceil(heroCanvas.width / HERO_CELL_W);
  heroRows = Math.ceil(heroCanvas.height / HERO_CELL_H);
  heroGrid = [];

  for (let r = 0; r < heroRows; r++) {
    heroGrid[r] = [];
    for (let c = 0; c < heroCols; c++) {
      heroGrid[r][c] = {
        char: randChar(CHARS),
        baseX: c / heroCols,
        baseY: r / heroRows,
        phase: rand(0, Math.PI * 2),
        speed: rand(0.3, 1.2),
      };
    }
  }
}

document.getElementById('hero').addEventListener('mousemove', (e) => {
  const rect = heroCanvas.getBoundingClientRect();
  heroMouseX = (e.clientX - rect.left) / rect.width;
  heroMouseY = (e.clientY - rect.top) / rect.height;
});

function drawHero() {
  heroCtx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
  heroCtx.font = `${HERO_CELL_H * 0.78}px JetBrains Mono, monospace`;
  heroTime += 0.008;

  for (let r = 0; r < heroRows; r++) {
    for (let c = 0; c < heroCols; c++) {
      const cell = heroGrid[r][c];

      // Wave based on position and time
      const dx = cell.baseX - heroMouseX;
      const dy = cell.baseY - heroMouseY;
      const dist = Math.sqrt(dx*dx + dy*dy);

      // River/flow wave: moves across diagonally
      const wave1 = Math.sin(cell.baseX * 8 - heroTime * 1.5 + cell.phase) * 0.5 + 0.5;
      const wave2 = Math.sin(cell.baseY * 5 + heroTime * 0.8 + cell.phase * 0.7) * 0.5 + 0.5;
      // Mouse interaction: brightens near cursor
      const mouseFactor = Math.max(0, 1 - dist * 2.5);

      const brightness = (wave1 * 0.5 + wave2 * 0.3 + mouseFactor * 0.4);

      let alpha, charSet;
      if (brightness > 0.75) {
        alpha = rand(0.55, 0.85);
        charSet = CHARS_BRIGHT;
      } else if (brightness > 0.45) {
        alpha = rand(0.2, 0.45);
        charSet = CHARS_MID;
      } else if (brightness > 0.2) {
        alpha = rand(0.05, 0.18);
        charSet = CHARS_DIM;
      } else {
        continue; // skip very dim
      }

      // Slowly mutate chars
      if (Math.random() < 0.004 + mouseFactor * 0.02) {
        cell.char = randChar(charSet);
      }

      heroCtx.fillStyle = `rgba(0, 212, 255, ${alpha})`;
      heroCtx.fillText(cell.char, c * HERO_CELL_W, (r + 1) * HERO_CELL_H);
    }
  }
}

// ============================
// MATRIX RAIN (contact section)
// ============================

const rainCanvas = document.getElementById('rain-canvas');
const rainCtx = rainCanvas.getContext('2d');

let rainCols, rainDrops = [];
const RAIN_CELL = 16;

function initRain() {
  rainCanvas.width = rainCanvas.parentElement.offsetWidth;
  rainCanvas.height = rainCanvas.parentElement.offsetHeight;
  rainCols = Math.ceil(rainCanvas.width / RAIN_CELL);
  rainDrops = [];
  for (let i = 0; i < rainCols; i++) {
    rainDrops[i] = rand(-rainCanvas.height / RAIN_CELL, 0);
  }
}

function drawRain() {
  rainCtx.fillStyle = 'rgba(8, 8, 8, 0.08)';
  rainCtx.fillRect(0, 0, rainCanvas.width, rainCanvas.height);
  rainCtx.font = `${RAIN_CELL * 0.85}px JetBrains Mono, monospace`;

  for (let i = 0; i < rainDrops.length; i++) {
    const char = randChar(CHARS);
    const y = rainDrops[i] * RAIN_CELL;
    // Bright head, dim tail handled by canvas fade
    rainCtx.fillStyle = 'rgba(0, 212, 255, 0.8)';
    rainCtx.fillText(char, i * RAIN_CELL, y);

    if (y > rainCanvas.height && Math.random() > 0.975) {
      rainDrops[i] = 0;
    }
    rainDrops[i] += 0.5;
  }
}

// ============================
// ASCII TORUS (scroll-driven)
// ============================

const torusCanvas = document.getElementById('torus-canvas');
const torusCtx = torusCanvas ? torusCanvas.getContext('2d') : null;
const TCW = 11, TCH = 17;
let tCols, tRows, torusInitialized = false;
let torusA = 0, torusB = 0; // controlled by scroll

function initTorus() {
  if (!torusCanvas) return;
  torusCanvas.width = torusCanvas.parentElement.offsetWidth;
  torusCanvas.height = torusCanvas.parentElement.offsetHeight;
  tCols = Math.floor(torusCanvas.width / TCW);
  tRows = Math.floor(torusCanvas.height / TCH);
}

function drawTorus() {
  if (!torusCtx) return;
  torusCtx.clearRect(0, 0, torusCanvas.width, torusCanvas.height);
  torusCtx.font = `${TCH * 0.8}px JetBrains Mono, monospace`;

  const A = torusA, B = torusB;
  const sinA = Math.sin(A), cosA = Math.cos(A);
  const sinB = Math.sin(B), cosB = Math.cos(B);

  const W = tCols, H = tRows;
  const out = new Array(W * H).fill(' ');
  const zbuf = new Array(W * H).fill(0);
  const lbuf = new Array(W * H).fill(0);
  const LCHARS = '   .`,-~:;=+*!&#$@';

  for (let th = 0; th < Math.PI * 2; th += 0.04) {
    const sth = Math.sin(th), cth = Math.cos(th);
    for (let ph = 0; ph < Math.PI * 2; ph += 0.015) {
      const sph = Math.sin(ph), cph = Math.cos(ph);
      const cx = 2 + cth, cy = sth;
      const x = cx * (cosB * cph + sinA * sinB * sph) - cy * cosA * sinB;
      const y = cx * (sinB * cph - sinA * cosB * sph) + cy * cosA * cosB;
      const z = 6 + cosA * cx * sph + cy * sinA;
      const ooz = 1 / z;
      const K = H * 0.48;
      const xp = Math.floor(W / 2 + K * ooz * x * 1.9);
      const yp = Math.floor(H / 2 - K * ooz * y);
      const L = cph * cth * sinB - cosA * cth * sph - sinA * sth
              + cosB * (cosA * sth - cth * sinA * sph);
      const idx = xp + W * yp;
      if (xp >= 0 && xp < W && yp >= 0 && yp < H && ooz > zbuf[idx]) {
        zbuf[idx] = ooz;
        lbuf[idx] = L;
        const li = Math.max(0, Math.min(LCHARS.length - 1, Math.floor(L * 9 + 3)));
        out[idx] = L > 0 ? LCHARS[li] : ' ';
      }
    }
  }

  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const ch = out[c + W * r];
      if (ch !== ' ') {
        const L = lbuf[c + W * r];
        const alpha = Math.max(0.07, Math.min(0.9, 0.1 + L * 0.85));
        torusCtx.fillStyle = `rgba(0, 212, 255, ${alpha})`;
        torusCtx.fillText(ch, c * TCW, (r + 1) * TCH);
      }
    }
  }
}

// ============================
// MAIN ANIMATION LOOP
// ============================

let lastTime = 0;
let heroInitialized = false;
let rainInitialized = false;

function animLoop(ts) {
  const dt = ts - lastTime;

  // Throttle to ~60fps
  if (dt > 14) {
    lastTime = ts;
    drawBg();
    if (heroInitialized) drawHero();
    if (rainInitialized) drawRain();
    if (torusInitialized) drawTorus();
  }

  requestAnimationFrame(animLoop);
}

// ============================
// INTERSECTION OBSERVER
// ============================

// Typewriter effect
function typewriter(el, text, speed = 40, onDone) {
  el.textContent = '';
  let i = 0;
  function step() {
    if (i < text.length) {
      el.textContent += text[i];
      i++;
      setTimeout(step, speed);
    } else if (onDone) {
      onDone();
    }
  }
  step();
}

// Scramble text effect
function scrambleIn(el, finalText, duration = 700) {
  const start = performance.now();
  const GLITCH = '@#$%&*+=~.:;|/<>?!0123456789';
  function frame(now) {
    const p = Math.min((now - start) / duration, 1);
    let out = '';
    for (let i = 0; i < finalText.length; i++) {
      if (finalText[i] === '\n') { out += '\n'; continue; }
      if (finalText[i] === ' ') { out += ' '; continue; }
      if (i / finalText.length < p) {
        out += finalText[i];
      } else {
        out += GLITCH[Math.floor(Math.random() * GLITCH.length)];
      }
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(frame);
    else el.textContent = finalText;
  }
  requestAnimationFrame(frame);
}

// Draw horizontal line on canvas
function drawLineAnim(canvas, color = '#00d4ff', duration = 600) {
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.parentElement.offsetWidth;
  canvas.height = 1;
  const start = performance.now();
  function frame(now) {
    const p = Math.min((now - start) / duration, 1);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(canvas.width * p, 0);
    ctx.stroke();
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Section titles: observe + typewriter
document.querySelectorAll('.section-title[data-typewriter]').forEach(el => {
  const text = el.dataset.typewriter;
  el.textContent = '';

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        typewriter(el, text, 45);
        obs.disconnect();
      }
    });
  }, { threshold: 0.5 });
  obs.observe(el);
});

// Contact title
const contactTitle = document.querySelector('.contact-title[data-typewriter]');
if (contactTitle) {
  const text = contactTitle.dataset.typewriter;
  contactTitle.textContent = '';
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        typewriter(contactTitle, text, 55);
        obs.disconnect();
      }
    });
  }, { threshold: 0.4 });
  obs.observe(contactTitle);
}

// Service items: reveal + line draw
document.querySelectorAll('.service-item[data-reveal]').forEach((el, i) => {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          el.classList.add('revealed');
          const lineCanvas = el.querySelector('.line-canvas');
          if (lineCanvas) drawLineAnim(lineCanvas, '#00d4ff', 500);
        }, i * 150);
        obs.disconnect();
      }
    });
  }, { threshold: 0.2 });
  obs.observe(el);
});

// Cards: reveal + scramble icon
document.querySelectorAll('.card[data-scramble]').forEach((el, i) => {
  const icon = el.querySelector('.card-icon');
  const originalIcon = icon ? icon.textContent : '';

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          el.classList.add('revealed');
          if (icon) scrambleIn(icon, originalIcon, 800);
        }, i * 180);
        obs.disconnect();
      }
    });
  }, { threshold: 0.2 });
  obs.observe(el);
});

// Process steps: reveal + typewriter on title
document.querySelectorAll('.process-step[data-reveal]').forEach((el, i) => {
  const titleEl = el.querySelector('.step-title');
  const originalTitle = titleEl ? titleEl.textContent : '';

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          el.classList.add('revealed');
          if (titleEl) {
            titleEl.textContent = '';
            setTimeout(() => typewriter(titleEl, originalTitle, 55), 200);
          }
        }, i * 200);
        obs.disconnect();
      }
    });
  }, { threshold: 0.15 });
  obs.observe(el);
});

// Hero: init canvas when visible
const heroSection = document.getElementById('hero');
const heroObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !heroInitialized) {
      initHero();
      heroInitialized = true;
    }
  });
}, { threshold: 0 });
heroObs.observe(heroSection);

// Scroll drives torus rotation
window.addEventListener('scroll', () => {
  torusA = window.scrollY * 0.007;
  torusB = window.scrollY * 0.0025;
}, { passive: true });

// Torus: init when section enters viewport
const torusWrap = document.getElementById('torus-wrap');
if (torusWrap) {
  const torusObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !torusInitialized) {
        initTorus();
        torusInitialized = true;
      }
    });
  }, { threshold: 0 });
  torusObs.observe(torusWrap);
}

// Contact: init rain when visible
const contactSection = document.getElementById('contact');
const contactObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !rainInitialized) {
      initRain();
      rainInitialized = true;
    }
  });
}, { threshold: 0 });
contactObs.observe(contactSection);

// ============================
// SMOOTH ANCHOR SCROLL
// ============================

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

// ============================
// MAGNETIC BUTTON EFFECT
// ============================

function makeMagnetic(el, strength = 0.35) {
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * strength;
    const dy = (e.clientY - cy) * strength;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = '';
  });
}

const heroCta = document.getElementById('hero-cta');
const tgBtn = document.getElementById('tg-btn');
if (heroCta) makeMagnetic(heroCta, 0.3);
if (tgBtn) makeMagnetic(tgBtn, 0.25);

// ============================
// ASCII RIPPLE ON CLICK
// ============================

document.addEventListener('click', (e) => {
  const rippleChars = '·+*@#';
  const steps = 8;
  const duration = 600;
  const start = performance.now();

  function drawRipple(now) {
    const p = (now - start) / duration;
    if (p >= 1) return;
    // We just add temporary floating elements
    requestAnimationFrame(drawRipple);
  }
  requestAnimationFrame(drawRipple);
});

// ============================
// RESIZE HANDLER
// ============================

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    initBg();
    if (heroInitialized) initHero();
    if (rainInitialized) initRain();
    if (torusInitialized) initTorus();
  }, 150);
}, { passive: true });

// ============================
// INIT
// ============================

window.addEventListener('DOMContentLoaded', () => {
  initBg();
  requestAnimationFrame(animLoop);
});
