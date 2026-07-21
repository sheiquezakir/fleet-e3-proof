// motion.js — ALL motion behind one controller (ADR-003). A single entry that is
// a no-op when reduced: the canvas draws one still frame, no scroll-reveal is
// armed, and no parallax is bound — so the page stays fully legible and static
// (R11). Hand-authored canvas + IntersectionObserver + a scroll-driven parallax
// pass — zero libraries (R2/F10).

const STAR_DIVISOR = 5200; // area per star — denser field than a bare drift
const STAR_CAP = 440; // bounded particle budget (local-DoS guard, ADR §5)

// Star colours (rgb triplets mirror the design tokens; canvas needs literals):
//   --starlight #EAF0F7 · --sodium #E9B44C · --oiii-lit #5BE6D5 · --halpha #F2607A
const STARLIGHT = '234,240,247';
const TINTS = ['233,180,76', '91,230,213', '242,96,122'];

function makeStars(w, h) {
  const n = Math.min(STAR_CAP, Math.round((w * h) / STAR_DIVISOR));
  const stars = [];
  for (let i = 0; i < n; i++) {
    // depth 0 (far, faint, slow) -> 1 (near, bright, fast, larger).
    const z = Math.random();
    stars.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.35 + z * 1.5,
      base: 0.16 + z * 0.6, // resting brightness
      amp: 0.14 + z * 0.26, // twinkle depth
      vy: 0.14 + z * 0.5, // upward drift (px/frame) — closer stars move faster
      tw: 0.6 + Math.random() * 2.0, // twinkle rate (rad/s)
      phase: Math.random() * 6.283,
      rgb: Math.random() < 0.12 ? TINTS[(Math.random() * TINTS.length) | 0] : STARLIGHT,
    });
  }
  return stars;
}

function initStarfield(canvas, reduced) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { stop() {} };
  let stars = [];
  let raf = 0;

  // drift=true advances position; ts (seconds) drives the brightness twinkle.
  function paint(drift, ts) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      let a = s.base;
      if (drift) {
        a += s.amp * Math.sin(ts * s.tw + s.phase);
        if (a < 0.04) a = 0.04;
        else if (a > 1) a = 1;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.283);
      ctx.fillStyle = 'rgba(' + s.rgb + ',' + a + ')';
      ctx.fill();
      if (drift) {
        s.y -= s.vy;
        if (s.y < -2) {
          s.y = canvas.height + 2;
          s.x = Math.random() * canvas.width;
        }
      }
    }
  }

  function frame(t) {
    paint(true, t * 0.001);
    raf = requestAnimationFrame(frame);
  }

  function size() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    stars = makeStars(canvas.width, canvas.height);
  }

  function start() {
    size();
    if (reduced) {
      paint(false, 0); // one still, luminous frame at resting brightness
    } else {
      raf = requestAnimationFrame(frame);
    }
  }

  function onResize() {
    cancelAnimationFrame(raf);
    size();
    if (reduced) paint(false, 0);
    else raf = requestAnimationFrame(frame);
  }

  start();
  window.addEventListener('resize', onResize);

  return {
    stop() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    },
  };
}

function initReveal(reduced) {
  const targets = Array.prototype.slice.call(
    document.querySelectorAll('[data-reveal]')
  );
  if (reduced || !('IntersectionObserver' in window)) {
    // Content stays visible by default (base.css); nothing to arm.
    return () => {};
  }
  targets.forEach((el) => el.classList.add('reveal-ready'));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }
  );
  targets.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

// Scroll-driven parallax: each [data-parallax] layer drifts vertically at its own
// fraction of scroll, so hero layers and section backdrops separate into depth.
// Transforms are applied via the CSSOM (element.style) — CSP style-src does not
// govern the CSSOM, so this stays inside the strict policy (no inline <style>).
function initParallax(reduced) {
  if (reduced) return () => {};
  const layers = Array.prototype.slice.call(
    document.querySelectorAll('[data-parallax]')
  );
  if (!layers.length) return () => {};

  // Cache each layer's untransformed document position; recompute on resize.
  const state = layers.map((el) => ({
    el,
    f: parseFloat(el.getAttribute('data-parallax')) || 0,
    base: 0,
    h: 0,
  }));

  function measure() {
    for (let i = 0; i < state.length; i++) {
      const s = state[i];
      const prev = s.el.style.transform;
      s.el.style.transform = 'none';
      const rect = s.el.getBoundingClientRect();
      s.base = rect.top + window.pageYOffset;
      s.h = rect.height;
      s.el.style.transform = prev;
    }
  }

  let ticking = false;
  function apply() {
    ticking = false;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const viewCenter = window.pageYOffset + vh / 2;
    for (let i = 0; i < state.length; i++) {
      const s = state[i];
      const layerCenter = s.base + s.h / 2;
      const shift = (viewCenter - layerCenter) * s.f;
      s.el.style.transform = 'translate3d(0,' + shift.toFixed(2) + 'px,0)';
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(apply);
    }
  }

  function onResize() {
    measure();
    apply();
  }

  measure();
  apply();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    state.forEach((s) => {
      s.el.style.transform = '';
    });
  };
}

/**
 * Initialise all motion.
 * @param {{reduced: boolean}} opts
 * @returns {{stop: () => void}}
 */
export function initMotion({ reduced }) {
  const canvas = document.getElementById('stars');
  const star = canvas ? initStarfield(canvas, reduced) : { stop() {} };
  const disconnectReveal = initReveal(reduced);
  const disconnectParallax = initParallax(reduced);
  return {
    stop() {
      star.stop();
      disconnectReveal();
      disconnectParallax();
    },
  };
}
