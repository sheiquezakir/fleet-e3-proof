// render.js — pure, one-way rendering of `content` into the shell's containers.
// Uses ONLY DOM APIs + <template> cloning + textContent — never innerHTML / HTML
// strings (ADR-004 / F12). Idempotent enough for a single call from main.js.

/** Small helper: fill a slot found by id with plain text, if it exists. */
function setText(root, id, text) {
  const el = root.getElementById(id);
  if (el) el.textContent = text;
}

/** Clone a <template>'s first element child. */
function cloneTpl(root, id) {
  const tpl = root.getElementById(id);
  return tpl.content.firstElementChild.cloneNode(true);
}

function renderExperience(root, content) {
  const host = root.getElementById('acts');
  if (!host) return;
  content.chapters.forEach((ch, i) => {
    const node = cloneTpl(root, 'tpl-act');
    node.classList.add('act--' + (i + 1));
    node.querySelector('.act__line').textContent = ch.line;
    node.querySelector('.h-title').textContent = ch.title;
    node.querySelector('p').textContent = ch.body;
    node.setAttribute('data-reveal', '');
    host.appendChild(node);
  });
}

function renderStory(root, content) {
  const s = content.story;
  setText(root, 'story-lead', s.lead);
  const body = root.getElementById('story-body');
  if (body) {
    s.paragraphs.forEach((para) => {
      const p = root.createElement('p');
      p.textContent = para;
      body.appendChild(p);
    });
  }
  setText(root, 'credits-studio', s.studio);
  setText(root, 'credits-studio-note', s.studioNote);
  const list = root.getElementById('credits-list');
  if (list) {
    s.collaborators.forEach((c) => {
      const li = root.createElement('li');
      const name = root.createElement('span');
      name.className = 'credits__name';
      name.textContent = c.name;
      const role = root.createElement('span');
      role.className = 'credits__role';
      role.textContent = c.role;
      li.append(name, role);
      list.appendChild(li);
    });
  }
}

function renderVisit(root, content) {
  const v = content.venue;
  setText(root, 'fact-venue', v.name);
  setText(root, 'fact-address', v.address);
  setText(root, 'fact-season', v.season);
  setText(root, 'fact-days', v.days);
  setText(root, 'fact-times', v.times);
  setText(root, 'fact-duration', v.duration);
  setText(root, 'fact-access', v.accessibility);

  // Session availability strip — sold-out sessions are visibly marked (R9).
  const strip = root.getElementById('sessions');
  if (strip) {
    content.sessions.forEach((ses) => {
      const li = cloneTpl(root, 'tpl-session-chip');
      const soldOut = ses.status === 'sold-out';
      li.querySelector('.session-chip__when').textContent =
        ses.date + ' · ' + ses.time;
      const badge = li.querySelector('.session-chip__badge');
      if (soldOut) {
        li.classList.add('session-chip--soldout');
        badge.textContent = 'Sold out';
        badge.classList.add('badge--soldout');
      } else {
        badge.textContent = 'Available';
      }
      strip.appendChild(li);
    });
  }
}

function renderTiers(root, content) {
  const host = root.getElementById('tiers');
  if (!host) return;
  content.tiers.forEach((t) => {
    const node = cloneTpl(root, 'tpl-tier');
    if (t.featured) node.classList.add('tier--featured');
    const flag = node.querySelector('.tier__flag');
    if (t.featured && t.flag) {
      flag.textContent = t.flag;
    } else {
      flag.remove();
    }
    node.querySelector('.tier__name').textContent = t.name;
    node.querySelector('.tier__price').textContent = t.price;
    node.querySelector('.tier__desc').textContent = t.desc;
    const cta = node.querySelector('.tier__cta');
    cta.setAttribute('data-book', '');
    cta.setAttribute('data-tier', t.id);
    // last child text node = label; set accessible, specific label.
    cta.querySelector('.tier__cta-label').textContent = 'Book ' + t.name;
    node.setAttribute('data-reveal', '');
    host.appendChild(node);
  });
}

function renderGallery(root, content) {
  // The SVG/gradient art is authored statically in index.html; captions come
  // from the single content source so copy never drifts.
  content.gallery.forEach((g) => {
    setText(root, 'gallery-title-' + g.id, g.title);
    setText(root, 'gallery-caption-' + g.id, g.caption);
  });
}

function renderFooter(root, content) {
  const v = content.venue;
  const f = content.footer;
  setText(root, 'foot-venue', v.name);
  setText(root, 'foot-address', v.address);

  const hours = root.getElementById('foot-hours');
  if (hours) {
    f.hours.forEach((line) => {
      const p = root.createElement('p');
      p.textContent = line;
      hours.appendChild(p);
    });
  }

  const email = root.getElementById('foot-email');
  if (email) {
    email.textContent = f.contact.email;
    email.setAttribute('href', 'mailto:' + f.contact.email);
  }
  const phone = root.getElementById('foot-phone');
  if (phone) {
    phone.textContent = f.contact.phone;
    phone.setAttribute('href', 'tel:' + f.contact.phone.replace(/[^0-9+]/g, ''));
  }
  setText(root, 'foot-credits', f.credits);
  setText(root, 'foot-legal', f.legal);
}

/**
 * Render all static content into the shell.
 * @param {Document} root - the document (or a container exposing getElementById/createElement).
 * @param {object} content - the frozen content export.
 */
export function renderStatic(root, content) {
  renderExperience(root, content);
  renderStory(root, content);
  renderVisit(root, content);
  renderTiers(root, content);
  renderGallery(root, content);
  renderFooter(root, content);
}
