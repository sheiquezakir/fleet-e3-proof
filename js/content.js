// content.js — the single source of invented, real-feeling data (ADR-002, R15).
// Ships as one frozen ES-module export; imported statically by main.js. No runtime
// fetch anywhere, so the page stays network-clean under `connect-src 'none'` (R13).
//
// Shape (per ARCHITECTURE §2):
//   identity, chapters[3-5], story{studio, collaborators[]}, venue{address, hours},
//   sessions[]{id, date, time, status}  (>=1 sold-out),
//   tiers[]{name, priceUSD, price, ...}, footer{contact, credits, legal}

export const content = Object.freeze({
  identity: Object.freeze({
    name: 'First Light',
    tagline: 'A Cosmos Exhibition',
    brandmark: 'First Light · A Cosmos Exhibition',
    // Hero (R1): <=2-line headline, <=20-word subtext, one primary CTA.
    headline: Object.freeze(['An hour spent', 'learning to see the dark.']),
    // Word count checked = 19 (<= 20, R1).
    subtext:
      'An immersive walk through the night sky, built from real survey light — from full dark to a slow dawn.',
    ctaLabel: 'Book a session',
  }),

  // R3 — 3-5 named acts, each its own visual + evocative description.
  chapters: Object.freeze([
    Object.freeze({
      line: 'Room I · O III 500.7 nm',
      title: 'Dark Adaptation',
      body:
        'The lights leave you. Over four minutes your pupils widen and a fainter sky arrives — the first trick every observer learns.',
      rail: 'oiii',
    }),
    Object.freeze({
      line: 'Room II · H-alpha 656 nm',
      title: 'The Local Group',
      body:
        'A floor-map of the galaxies nearest ours, plotted to scale. Walk the Milky Way to Andromeda in thirty paces.',
      rail: 'halpha',
    }),
    Object.freeze({
      line: 'Room III · sodium 589 nm',
      title: 'Deep Field',
      body:
        'Long-exposure survey light, projected room-scale. Each faint smudge is a galaxy older than the Sun.',
      rail: 'sodium',
    }),
    Object.freeze({
      line: 'Room IV · sunrise',
      title: 'Return',
      body:
        'A dawn engineered slowly, so the eyes forgive it — you leave into light having spent an hour nearly without it.',
      rail: 'oiii-deep',
    }),
  ]),

  // R4 — editorial concept + real-sounding studio & collaborators.
  story: Object.freeze({
    eyebrow: 'The story behind it',
    heading: 'A room built from the light itself',
    lead:
      'First Light began as a stubborn question: what would the night sky feel like if we stopped illustrating it and simply let its own light into the room?',
    paragraphs: Object.freeze([
      'Every surface you walk past is driven by real measurement — emission-line colour from nebulae, brightness from long-exposure survey plates, the geometry of the Local Group set to true scale. Nothing here is an artist’s impression of space. It is space, slowed down and made large enough to stand inside.',
      'The fusion is deliberate. Astronomy gives us the data and the honesty; the installation craft gives us the darkness, the pacing, and the patience your eyes need to actually see. An hour in, most visitors notice colour in stars they had always read as white.',
    ]),
    studio: 'Perigee Studio',
    studioNote: 'a Brooklyn practice for spatial and light-based work',
    collaborators: Object.freeze([
      Object.freeze({ name: 'Dr. Ana Sørensen', role: 'Astronomy & survey data' }),
      Object.freeze({ name: 'Wren Okafor', role: 'Sound & score' }),
      Object.freeze({ name: 'Marisol Vega', role: 'Lighting & projection design' }),
    ]),
  }),

  // R5 — venue + real-sounding address, run dates, session times, duration, a11y note.
  venue: Object.freeze({
    name: 'Hangar 7, Brooklyn Navy Yard',
    address: '63 Flushing Ave, Brooklyn, NY 11205',
    season: 'Evenings, October through December 2025',
    days: 'Wednesday – Sunday',
    times: '6:30, 7:45 and 9:00 PM',
    duration: '50 minutes, timed entry',
    accessibility:
      'Step-free throughout; large-print star maps and assistive-listening loops available at the door. Companion tickets are free — ask at booking.',
  }),

  // R9 — several dated sessions; at least one marked sold-out and unbookable.
  sessions: Object.freeze([
    Object.freeze({ id: 's-1017-1830', date: 'Fri, Oct 17', time: '6:30 PM', status: 'available' }),
    Object.freeze({ id: 's-1017-1945', date: 'Fri, Oct 17', time: '7:45 PM', status: 'available' }),
    Object.freeze({ id: 's-1018-2100', date: 'Sat, Oct 18', time: '9:00 PM', status: 'sold-out' }),
    Object.freeze({ id: 's-1019-1830', date: 'Sun, Oct 19', time: '6:30 PM', status: 'available' }),
    Object.freeze({ id: 's-1105-1945', date: 'Wed, Nov 5', time: '7:45 PM', status: 'available' }),
    Object.freeze({ id: 's-1122-2100', date: 'Sat, Nov 22', time: '9:00 PM', status: 'sold-out' }),
    Object.freeze({ id: 's-1212-1830', date: 'Fri, Dec 12', time: '6:30 PM', status: 'available' }),
    Object.freeze({ id: 's-1221-1945', date: 'Sun, Dec 21', time: '7:45 PM', status: 'available' }),
  ]),

  // R5 — 2-3 ticket tiers, USD, shown with a `$` prefix (F14). `price` is the
  // display string so the `$`-price appears in a static source file too.
  tiers: Object.freeze([
    Object.freeze({
      id: 'standard',
      name: 'Standard',
      priceUSD: 32,
      price: '$32',
      desc: 'Timed entry to all four rooms.',
      featured: false,
    }),
    Object.freeze({
      id: 'twilight',
      name: 'Twilight',
      priceUSD: 48,
      price: '$48',
      desc: 'Early entry before the crowd, plus a printed pocket star map.',
      featured: true,
      flag: 'Most chosen',
    }),
    Object.freeze({
      id: 'patron',
      name: 'Patron',
      priceUSD: 85,
      price: '$85',
      desc: 'A private ten-minute Deep Field window and the exhibition catalogue.',
      featured: false,
    }),
  ]),

  // R6 — gallery frames are self-contained vector/gradient art (never fake photos).
  gallery: Object.freeze([
    Object.freeze({
      id: 'orion',
      kind: 'constellation',
      title: 'Orion, redrawn from the room floor',
      caption: 'A vector constellation traced in O III teal — the shape Room I teaches your eyes to find.',
    }),
    Object.freeze({
      id: 'nebula',
      kind: 'nebula',
      title: 'Emission field · H-alpha & sodium',
      caption: 'Layered CSS gradients in real emission-line colour — the wash that fills Deep Field wall to wall.',
    }),
    Object.freeze({
      id: 'orbits',
      kind: 'orbits',
      title: 'The Local Group, to scale',
      caption: 'Concentric survey rings, the floor-map from Room II rendered as pure geometry.',
    }),
  ]),

  // R12 — footer: venue, hours, contact, credits, legal/consent.
  footer: Object.freeze({
    contact: Object.freeze({
      email: 'hello@firstlight.exhibit',
      phone: '(718) 555-0147',
    }),
    hours: Object.freeze(['Wed – Sun, 6:00 – 10:30 PM', 'Closed Mon & Tue']),
    credits:
      'A First Light / Perigee Studio production. Astronomy: Dr. Ana Sørensen · Sound: Wren Okafor · Lighting: Marisol Vega.',
    legal:
      'Timed entry; latecomers are seated at the next available session. By booking you agree to the house photography and safety policy. This site is a demonstration — no payment is processed and no ticket is issued.',
  }),
});
