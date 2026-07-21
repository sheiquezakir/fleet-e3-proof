// booking.js — mock booking state machine + validation (R7/R8/R9/R10).
// State: idle -> validating -> loading -> confirmed | error. Stateless/in-memory
// (no Web Storage, F11); every value rendered via textContent (no innerHTML, F12).
// No network call anywhere — the loading beat is a local timer, the confirmation
// plainly states it is a demo and no charge was made (R7).

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOADING_MS = 950; // the "loading moment" (R10), then confirm resolves

function getFocusable(container) {
  const sel =
    'a[href], button:not([disabled]), input:not([disabled]), ' +
    'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  return Array.prototype.slice
    .call(container.querySelectorAll(sel))
    .filter((el) => el.offsetParent !== null || el === document.activeElement);
}

export function initBooking(root, { sessions, tiers }) {
  const doc = root || document;
  const dialog = doc.getElementById('booking');
  const form = doc.getElementById('booking-form');
  if (!dialog || !form) return;

  const surface = dialog.querySelector('.dialog__surface');
  const panels = {
    form: doc.getElementById('booking-form-panel'),
    loading: doc.getElementById('booking-loading-panel'),
    confirm: doc.getElementById('booking-confirm-panel'),
  };
  const title = doc.getElementById('booking-title');
  const confirmHeading = doc.getElementById('confirm-title');

  const sessionSel = doc.getElementById('bk-session');
  const tierSel = doc.getElementById('bk-tier');
  const nameInput = doc.getElementById('bk-name');
  const emailInput = doc.getElementById('bk-email');
  const summaryBox = doc.getElementById('form-error-summary');
  const summaryText = doc.getElementById('form-error-summary-text');

  const sessionById = {};
  const tierById = {};
  let lastFocused = null;
  let loadingTimer = 0;

  // ---- Populate the selects from content (single source) ----
  function addOption(sel, value, label, disabled) {
    const opt = doc.createElement('option');
    opt.value = value;
    opt.textContent = label;
    if (disabled) opt.disabled = true;
    sel.appendChild(opt);
  }

  addOption(sessionSel, '', 'Select a date & session', false);
  sessions.forEach((s) => {
    sessionById[s.id] = s;
    const soldOut = s.status === 'sold-out';
    const label = s.date + ' · ' + s.time + (soldOut ? ' — sold out' : '');
    // Sold-out sessions are rendered but disabled, so they cannot be chosen (R9).
    addOption(sessionSel, s.id, label, soldOut);
  });

  addOption(tierSel, '', 'Select a ticket tier', false);
  tiers.forEach((t) => {
    tierById[t.id] = t;
    addOption(tierSel, t.id, t.name + ' — ' + t.price, false);
  });

  // ---- Field error helpers ----
  const fields = {
    session: { field: doc.getElementById('field-session'), input: sessionSel, err: doc.getElementById('err-session-msg') },
    tier: { field: doc.getElementById('field-tier'), input: tierSel, err: doc.getElementById('err-tier-msg') },
    name: { field: doc.getElementById('field-name'), input: nameInput, err: doc.getElementById('err-name-msg') },
    email: { field: doc.getElementById('field-email'), input: emailInput, err: doc.getElementById('err-email-msg') },
  };

  function setError(key, msg) {
    const f = fields[key];
    f.field.classList.add('field--error');
    f.input.setAttribute('aria-invalid', 'true');
    if (f.err) f.err.textContent = msg;
  }
  function clearError(key) {
    const f = fields[key];
    f.field.classList.remove('field--error');
    f.input.removeAttribute('aria-invalid');
  }
  function clearAllErrors() {
    Object.keys(fields).forEach(clearError);
    summaryBox.classList.remove('is-shown');
  }

  // Clear a field's error as the visitor corrects it.
  Object.keys(fields).forEach((key) => {
    const ev = fields[key].input.tagName === 'SELECT' ? 'change' : 'input';
    fields[key].input.addEventListener(ev, () => clearError(key));
  });

  // ---- Validation (R8) ----
  function validate() {
    const errors = [];
    clearAllErrors();

    const sVal = sessionSel.value;
    if (!sVal) {
      setError('session', 'Choose a date and session.');
      errors.push({ key: 'session' });
    } else if (sessionById[sVal] && sessionById[sVal].status === 'sold-out') {
      setError('session', 'That session is sold out — please pick another.');
      errors.push({ key: 'session' });
    }

    if (!tierSel.value) {
      setError('tier', 'Choose a ticket tier.');
      errors.push({ key: 'tier' });
    }

    if (nameInput.value.trim().length < 2) {
      setError('name', 'Enter the name for the reservation.');
      errors.push({ key: 'name' });
    }

    if (!EMAIL_RE.test(emailInput.value.trim())) {
      setError('email', 'Enter a valid email so we can send your confirmation.');
      errors.push({ key: 'email' });
    }

    return errors;
  }

  // ---- Panel switching ----
  function showPanel(name) {
    Object.keys(panels).forEach((k) => {
      panels[k].hidden = k !== name;
    });
  }

  function fillSummary() {
    const s = sessionById[sessionSel.value];
    const t = tierById[tierSel.value];
    const set = (id, text) => {
      const el = doc.getElementById(id);
      if (el) el.textContent = text;
    };
    set('sum-session', s ? s.date + ' · ' + s.time : '');
    set('sum-tier', t ? t.name + ' — ' + t.price : '');
    set('sum-name', nameInput.value.trim());
    set('sum-email', emailInput.value.trim());
  }

  // ---- Submit flow: validate -> loading -> confirm ----
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = validate();
    if (errors.length) {
      summaryText.textContent =
        errors.length === 1
          ? 'One detail needs fixing before we can reserve your session.'
          : errors.length + ' details need fixing before we can reserve your session.';
      summaryBox.classList.add('is-shown');
      const first = fields[errors[0].key].input;
      first.focus();
      return;
    }
    // Valid — show the loading moment (R10), then resolve to confirmation (R7).
    showPanel('loading');
    if (panels.loading) {
      const region = panels.loading.querySelector('[role="status"]');
      if (region) region.focus?.();
    }
    window.clearTimeout(loadingTimer);
    loadingTimer = window.setTimeout(() => {
      fillSummary();
      showPanel('confirm');
      if (confirmHeading) {
        if (!confirmHeading.hasAttribute('tabindex'))
          confirmHeading.setAttribute('tabindex', '-1');
        confirmHeading.focus({ preventScroll: true });
      }
    }, LOADING_MS);
  });

  // ---- Open / close + focus management ----
  function open(trigger, presetTier) {
    lastFocused = trigger || doc.activeElement;
    window.clearTimeout(loadingTimer);
    form.reset();
    clearAllErrors();
    showPanel('form');
    if (presetTier && tierById[presetTier]) tierSel.value = presetTier;
    dialog.hidden = false;
    doc.body.classList.add('no-scroll');
    if (title) {
      if (!title.hasAttribute('tabindex')) title.setAttribute('tabindex', '-1');
      title.focus({ preventScroll: true });
    }
  }

  function close() {
    window.clearTimeout(loadingTimer);
    dialog.hidden = true;
    doc.body.classList.remove('no-scroll');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  // Any [data-book] trigger opens the dialog (hero CTA, nav, tier buttons).
  Array.prototype.slice.call(doc.querySelectorAll('[data-book]')).forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      open(btn, btn.getAttribute('data-tier'));
    });
  });

  // Any [data-close] element (scrim, close button, Done) closes it.
  Array.prototype.slice.call(dialog.querySelectorAll('[data-close]')).forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      close();
    });
  });

  // Escape closes; Tab is trapped within the surface (R14).
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusable = getFocusable(surface);
    if (!focusable.length) return;
    const firstEl = focusable[0];
    const lastEl = focusable[focusable.length - 1];
    const active = doc.activeElement;
    if (e.shiftKey && (active === firstEl || !surface.contains(active))) {
      e.preventDefault();
      lastEl.focus();
    } else if (!e.shiftKey && active === lastEl) {
      e.preventDefault();
      firstEl.focus();
    }
  });
}
