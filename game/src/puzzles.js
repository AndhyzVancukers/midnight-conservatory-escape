// The Midnight Conservatory — the puzzle chain, in the order the room
// teaches it. Every code is written somewhere in the room itself:
// the stopped clock, the painting, and the brass plaque by the door.

export const CODES = {
  drawer: '147', // the clock stopped at 11:47
  safe: [3, 1, 4], // painting: 3 stars, 1 moon, 4 birds
  door: '1874', // the plaque: CONSERVATORY · EST. 1874
};

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', glyph: '🪛' },
  brassKey: { name: 'Brass key', glyph: '🗝️' },
  ironKey: { name: 'Iron key', glyph: '🔑' },
  note: { name: 'Gardener’s note', glyph: '📜' },
};

// Clickable places in the room, in canvas coordinates (1280 x 800).
// The room itself occupies the top 648 pixels; the inventory bar below.
export const HOTSPOTS = [
  { id: 'clock', label: 'Stopped clock', x: 96, y: 84, w: 116, h: 116 },
  { id: 'painting', label: 'Painting', x: 262, y: 92, w: 208, h: 150 },
  { id: 'books', label: 'Bookshelf', x: 512, y: 108, w: 168, h: 252 },
  { id: 'safe', label: 'Wall safe', x: 716, y: 150, w: 132, h: 132 },
  { id: 'plaque', label: 'Brass plaque', x: 884, y: 116, w: 150, h: 58 },
  { id: 'door', label: 'Locked door', x: 1064, y: 108, w: 168, h: 452 },
  { id: 'desk', label: 'Desk drawer', x: 120, y: 452, w: 252, h: 128 },
  { id: 'vent', label: 'Wall vent', x: 436, y: 452, w: 118, h: 92 },
  { id: 'cabinet', label: 'Glass cabinet', x: 606, y: 392, w: 150, h: 188 },
  { id: 'fern', label: 'Fern', x: 806, y: 428, w: 150, h: 152 },
  { id: 'rug', label: 'Rug', x: 330, y: 584, w: 420, h: 52 },
];

export const HINTS = [
  'The clock stopped at a very specific minute. Three of its digits might open something small.',
  'The desk drawer keypad wants three digits. The clock says 11:47 — try the last three.',
  'A screwdriver is only useful where screws are. Look low, near the floorboards.',
  'The vent hides a brass key. Brass usually opens something glassy and green.',
  'The cabinet note points at the painting: count what shines, then what flies.',
  'Three stars, one moon, four birds — the safe dial turns to 3, then 1, then 4.',
  'The iron key fits the door padlock. The keypad code is older than everyone here: read the plaque.',
  'EST. 1874. Type it, slide the bolt, and walk out into the moonlight.',
];

export function nextHint(state) {
  if (!state.flags.drawerOpen) return HINTS[state.hintStage > 0 ? 1 : 0];
  if (!state.flags.ventOpen) return HINTS[2];
  if (!state.flags.cabinetOpen) return HINTS[3];
  if (!state.flags.safeOpen) return HINTS[state.hintStage > 3 ? 5 : 4];
  if (!state.flags.padlockOpen || !state.flags.keypadOpen) return HINTS[state.hintStage > 5 ? 7 : 6];
  return HINTS[7];
}

export function freshState() {
  return {
    mode: 'title', // title | play | escaped
    panel: null, // null | drawer | safe | door | note
    entry: '',
    dial: [0, 0, 0],
    dialSlot: 0,
    inventory: [],
    selected: null,
    flags: {
      drawerOpen: false,
      ventOpen: false,
      cabinetOpen: false,
      safeOpen: false,
      padlockOpen: false,
      keypadOpen: false,
      boltOpen: false,
    },
    message: 'The conservatory door clicks shut behind you. Midnight, and the plants are listening.',
    hover: null,
    hintStage: 0,
    hintsUsed: 0,
    clicks: 0,
    startedAt: 0,
    elapsed: 0,
    shake: 0,
    sparkle: null,
  };
}

export function locksOpen(state) {
  const f = state.flags;
  return [f.padlockOpen, f.keypadOpen, f.boltOpen].filter(Boolean).length;
}
