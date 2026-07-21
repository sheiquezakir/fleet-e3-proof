// nav.js — smooth in-page navigation (R17) + keyboard focus management (R14).
// Smooth scrolling itself is CSS (html { scroll-behavior:smooth }, neutralised
// under reduced-motion in base.css). This module (a) moves focus to the target
// section after an in-page jump so keyboard users land where they navigated, and
// (b) reflects the section in view on the nav via aria-current (scroll-spy).

function focusTarget(target) {
  if (!target) return;
  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1');
  }
  // Focus without a second scroll (CSS already handled the smooth scroll).
  target.focus({ preventScroll: true });
}

export function initNav(root) {
  const doc = root || document;

  // (a) In-page anchor links: after navigation, move focus to the section.
  const links = Array.prototype.slice.call(
    doc.querySelectorAll('a[href^="#"]')
  );
  links.forEach((link) => {
    link.addEventListener('click', () => {
      const id = link.getAttribute('href').slice(1);
      if (!id) return;
      const target = doc.getElementById(id);
      if (!target) return;
      // Let the default hash navigation + CSS smooth scroll run first.
      window.setTimeout(() => focusTarget(target), 0);
    });
  });

  // (b) Scroll-spy: mark the nav link for the section currently in view.
  const navLinks = Array.prototype.slice.call(
    doc.querySelectorAll('.navbar__link[href^="#"]')
  );
  if (!navLinks.length || !('IntersectionObserver' in window)) return;

  const byId = {};
  const sections = [];
  navLinks.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    const section = doc.getElementById(id);
    if (section) {
      byId[id] = link;
      sections.push(section);
    }
  });

  function setCurrent(id) {
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === '#' + id;
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
  );
  sections.forEach((s) => io.observe(s));
}
