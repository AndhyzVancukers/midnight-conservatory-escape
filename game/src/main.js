// The Midnight Conservatory — a one-room escape game.
// Search the room, chain its clues, and open the door's three locks:
// padlock (iron key), keypad (the plaque's year) and the sliding bolt.

import { CODES, HOTSPOTS, ITEMS, freshState, nextHint } from './puzzles.js';
import { W, H, BUTTONS, paintRoom, paintBar } from './room.js';
import { paintPanel, paintTitle, paintEscaped, panelButtons } from './panels.js';
import {
  playClick, playKey, playDial, playDeny, playPickup,
  playUnlock, playCreak, playEscape,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = freshState();

function say(text) {
  state.message = text;
  status.textContent = text;
}

function sparkle(x, y) {
  state.sparkle = { x, y, at: performance.now() };
}

function give(item, text, x, y) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  say(text);
  playPickup();
  sparkle(x, y);
}

function deny(text) {
  say(text);
  playDeny();
  state.shake = 1;
}

function checkEscape() {
  const f = state.flags;
  if (f.padlockOpen && f.keypadOpen && f.boltOpen && state.mode === 'play') {
    state.mode = 'escaped';
    state.panel = null;
    say('The door swings open on moonlight and wet grass. You are out!');
    playCreak();
    playEscape();
  }
}

function openPanel(panel, text) {
  state.panel = panel;
  state.entry = '';
  if (text) say(text);
  playClick();
}

function clickHotspot(id) {
  const f = state.flags;
  const sel = state.selected;
  if (id === 'clock') {
    say('The clock stopped at 11:47. Its second hand trembles, pointing at the desk.');
    playClick();
  } else if (id === 'painting') {
    say('A painted night: three stars, one moon, and four birds flying home.');
    playClick();
  } else if (id === 'books') {
    say('Botany, astronomy, lock-picking for gardeners. One red book leans like it was pulled often.');
    playClick();
  } else if (id === 'plaque') {
    say('A brass plaque, polished by thumbs: CONSERVATORY · EST. 1874.');
    playClick();
  } else if (id === 'fern') {
    say('The fern is thriving and entirely innocent. The watering can is empty.');
    playClick();
  } else if (id === 'rug') {
    say('Under the rug: dust, a lost button, and a pattern of diamonds. No key. Classic misdirection.');
    playClick();
  } else if (id === 'desk') {
    if (!f.drawerOpen) openPanel('drawer', 'The desk drawer has a three-digit keypad and a very smug red light.');
    else if (!state.inventory.includes('screwdriver')) {
      give('screwdriver', 'Inside the drawer: a red-handled screwdriver. Taken.', 246, 500);
    } else say('The drawer holds pencil stubs and a smell of cedar.');
  } else if (id === 'vent') {
    if (f.ventOpen) {
      if (!state.inventory.includes('brassKey') && !f.cabinetOpen) {
        give('brassKey', 'Behind the vent grille: a small brass key, still warm from the pipes. Taken.', 495, 498);
      } else say('The vent breathes warm air. Nothing else hides here.');
    } else if (sel === 'screwdriver') {
      f.ventOpen = true;
      state.selected = null;
      say('Four screws out, and the grille swings down. Something brass glints inside — click it.');
      playUnlock();
      sparkle(495, 498);
    } else if (state.inventory.includes('screwdriver')) {
      deny('The vent is screwed shut. Select the screwdriver in your inventory, then click the vent.');
    } else deny('A wall vent, screwed shut at four corners. You need a tool.');
  } else if (id === 'cabinet') {
    if (f.cabinetOpen) {
      if (!state.inventory.includes('note')) {
        give('note', 'Among the seedlings: the head gardener’s note. Click it in your inventory to read.', 681, 448);
      } else say('Seedlings, labels in Latin, and one very smug cactus.');
    } else if (sel === 'brassKey') {
      f.cabinetOpen = true;
      state.selected = null;
      say('The brass key turns with a greenhouse click. The cabinet is open — click it again.');
      playUnlock();
      sparkle(681, 552);
    } else if (state.inventory.includes('brassKey')) {
      deny('A brass lock on the glass cabinet. Select the brass key, then click the cabinet.');
    } else deny('A locked glass cabinet of seedlings. A note is taped inside, just out of reach.');
  } else if (id === 'safe') {
    if (f.safeOpen) {
      if (!state.inventory.includes('ironKey') && !f.padlockOpen) {
        give('ironKey', 'Inside the safe: a heavy iron key. That has padlock written all over it.', 782, 216);
      } else say('The safe is empty except for a faint smell of peppermint.');
    } else openPanel('safe', 'A dial safe. Three numbers, and the painting seems to know them.');
  } else if (id === 'door') {
    if (!f.padlockOpen && sel === 'ironKey') {
      f.padlockOpen = true;
      state.selected = null;
      say('The iron key turns. The padlock drops with a clang. Two locks to go.');
      playUnlock();
      sparkle(1148, 308);
      checkEscape();
    } else if (!f.padlockOpen) {
      deny(state.inventory.includes('ironKey')
        ? 'Select the iron key in your inventory, then click the door.'
        : 'Three locks: a padlock on a chain, a keypad, and a sliding bolt. The padlock wants a heavy key.');
    } else if (!f.keypadOpen) {
      openPanel('door', 'Padlock open. The keypad blinks red, waiting for four digits.');
    } else if (!f.boltOpen) {
      f.boltOpen = true;
      say('You slide the bolt. Somewhere, a gardener nods approvingly.');
      playUnlock();
      sparkle(1148, 402);
      checkEscape();
    } else checkEscape();
  }
}

function submitEntry() {
  const isDoor = state.panel === 'door';
  const code = isDoor ? CODES.door : CODES.drawer;
  if (state.entry === code) {
    state.panel = null;
    playUnlock();
    if (isDoor) {
      state.flags.keypadOpen = true;
      say('Green light. The keypad lock clicks open. One bolt between you and the night.');
      sparkle(1203, 312);
      checkEscape();
    } else {
      state.flags.drawerOpen = true;
      say('1-4-7. The drawer pops open. Click it to see what the gardener kept inside.');
      sparkle(318, 506);
    }
  } else {
    deny(isDoor
      ? 'The keypad buzzes. Four digits, and the room has worn them in brass all along.'
      : 'The drawer buzzes. Three digits — something in here stopped at the right time.');
    state.entry = '';
  }
}

function clickPanelButton(id) {
  if (id === 'close') {
    state.panel = null;
    playClick();
    return;
  }
  if (id.startsWith('key:')) {
    const key = id.slice(4);
    const need = state.panel === 'door' ? 4 : 3;
    if (key === 'C') state.entry = '';
    else if (key === 'OK') { submitEntry(); return; }
    else if (state.entry.length < need) state.entry += key;
    playKey();
    return;
  }
  if (id.startsWith('dialUp:') || id.startsWith('dialDown:')) {
    const slot = Number(id.split(':')[1]);
    const delta = id.startsWith('dialUp') ? 1 : 9;
    state.dial[slot] = (state.dial[slot] + delta) % 10;
    playDial();
    return;
  }
  if (id === 'dialTry') {
    if (state.dial.every((n, i) => n === CODES.safe[i])) {
      state.flags.safeOpen = true;
      state.panel = null;
      say('3-1-4. The safe sighs open. Click it to take what is inside.');
      playUnlock();
      sparkle(782, 210);
    } else {
      deny('The handle refuses to turn. Stars, moon, birds — count the painting again.');
    }
  }
}

function clickInventory(x, y) {
  const ids = Object.keys(ITEMS);
  for (let i = 0; i < ids.length; i++) {
    const sx = 580 + i * 92;
    const sy = 648 + 42;
    if (x >= sx && x <= sx + 80 && y >= sy && y <= sy + 78) {
      const id = ids[i];
      if (!state.inventory.includes(id)) return false;
      if (id === 'note') {
        openPanel('note', 'The gardener’s note, in hurried pencil.');
        return true;
      }
      state.selected = state.selected === id ? null : id;
      say(state.selected ? `${ITEMS[id].name} in hand. Now click the lock it belongs to.` : `${ITEMS[id].name} put away.`);
      playClick();
      return true;
    }
  }
  return false;
}

function startGame() {
  const keepShot = state.mode;
  state = freshState();
  state.mode = 'play';
  state.startedAt = performance.now();
  if (keepShot === 'escaped') say('Again? The door clicks shut. Midnight, and the plants are listening.');
  playClick();
}

function onClick(x, y) {
  if (state.mode === 'title') {
    if (x >= W / 2 - 130 && x <= W / 2 + 130 && y >= 446 && y <= 510) startGame();
    return;
  }
  if (state.mode === 'escaped') {
    if (x >= W / 2 - 130 && x <= W / 2 + 130 && y >= 398 && y <= 458) startGame();
    return;
  }
  state.clicks++;
  if (state.panel) {
    const button = panelButtons(state).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (button) clickPanelButton(button.id);
    return;
  }
  const button = BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (button) {
    if (button.id === 'hint') {
      state.hintsUsed++;
      state.hintStage++;
      say(`Hint: ${nextHint(state)}`);
      playClick();
    } else if (button.id === 'restart') startGame();
    return;
  }
  if (clickInventory(x, y)) return;
  const spot = HOTSPOTS.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
  if (spot) clickHotspot(spot.id);
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvas(event);
  onClick(p.x, p.y);
});
canvas.addEventListener('pointermove', (event) => {
  const p = toCanvas(event);
  const spot = HOTSPOTS.find((s) => p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h);
  state.hover = spot ? spot.id : null;
});
window.addEventListener('keydown', (event) => {
  if (state.mode === 'title' && (event.key === 'Enter' || event.key === ' ')) startGame();
  else if (state.mode === 'play' && (event.key === 'h' || event.key === 'H')) {
    state.hintsUsed++;
    state.hintStage++;
    say(`Hint: ${nextHint(state)}`);
  } else if (state.panel && /^[0-9]$/.test(event.key) && (state.panel === 'drawer' || state.panel === 'door')) {
    clickPanelButton(`key:${event.key}`);
  } else if (state.panel && event.key === 'Enter' && (state.panel === 'drawer' || state.panel === 'door')) {
    submitEntry();
  } else if (state.panel && event.key === 'Escape') state.panel = null;
});

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(window.innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * scale) / 2}px`;
}
window.addEventListener('resize', resize);
resize();

// Screenshot staging: ?shot=cover|keypad|safe|escaped poses the room
// mid-story so the dossier shows the whole game at a glance.
function stageShot(name) {
  state = freshState();
  state.mode = 'play';
  state.startedAt = performance.now() - 75400;
  if (name === 'cover') {
    state.inventory = ['screwdriver', 'brassKey', 'note'];
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.cabinetOpen = true;
    state.hover = 'safe';
    say('Drawer, vent and cabinet open. The painting knows the safe’s three numbers.');
  } else if (name === 'keypad') {
    state.inventory = ['screwdriver', 'brassKey', 'note', 'ironKey'];
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.cabinetOpen = true;
    state.flags.safeOpen = true;
    state.flags.padlockOpen = true;
    state.panel = 'door';
    state.entry = '187';
    say('Padlock open. The keypad blinks red, waiting for four digits.');
  } else if (name === 'safe') {
    state.inventory = ['screwdriver', 'brassKey', 'note'];
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.cabinetOpen = true;
    state.panel = 'safe';
    state.dial = [3, 1, 4];
    say('Three stars, one moon, four birds. Turn the handle.');
  } else if (name === 'escaped') {
    state.inventory = ['screwdriver', 'brassKey', 'note', 'ironKey'];
    Object.keys(state.flags).forEach((k) => { state.flags[k] = true; });
    state.mode = 'escaped';
    state.elapsed = 75400;
    state.clicks = 23;
    state.hintsUsed = 1;
    say('The door swings open on moonlight and wet grass. You are out!');
  }
}
if (shot) stageShot(shot);

function frame(t) {
  if (state.mode === 'play') state.elapsed = t - state.startedAt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.04);
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, W, H);
  paintRoom(ctx, state, t);
  paintBar(ctx, state);
  if (state.mode === 'title') paintTitle(ctx, t);
  else if (state.mode === 'escaped') paintEscaped(ctx, state, t);
  else paintPanel(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
