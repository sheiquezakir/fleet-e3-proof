// main.js — composition root. Resolves the reduced-motion flag once (ADR-003),
// then wires the page: render static content -> nav -> booking -> motion.
// Loaded as <script type="module"> (deferred), so the DOM is ready on execute.

import { content } from './content.js';
import { renderStatic } from './render.js';
import { initNav } from './nav.js';
import { initBooking } from './booking.js';
import { initMotion } from './motion.js';

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function boot() {
  renderStatic(document, content);
  initNav(document);
  initBooking(document, { sessions: content.sessions, tiers: content.tiers });

  let motion = initMotion({ reduced: reducedQuery.matches });

  // Respect a live change to the motion preference without a reload.
  const onPref = (e) => {
    motion.stop();
    motion = initMotion({ reduced: e.matches });
  };
  if (typeof reducedQuery.addEventListener === 'function') {
    reducedQuery.addEventListener('change', onPref);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
