// Close-up panels: the two keypads, the safe dial, the gardener's
// note, plus the title and escape screens.

import { rr, W, H } from './room.js';

const PANEL = { x: 440, y: 88, w: 400, h: 556 };

export function panelButtons(state) {
  const buttons = [];
  if (state.panel === 'drawer' || state.panel === 'door') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    keys.forEach((key, i) => {
      buttons.push({
        id: `key:${key}`,
        label: key,
        x: PANEL.x + 70 + (i % 3) * 92,
        y: PANEL.y + 190 + Math.floor(i / 3) * 66,
        w: 80,
        h: 56,
      });
    });
  }
  if (state.panel === 'safe') {
    for (let slot = 0; slot < 3; slot++) {
      const x = PANEL.x + 62 + slot * 104;
      buttons.push({ id: `dialUp:${slot}`, label: '▲', x, y: PANEL.y + 196, w: 84, h: 46 });
      buttons.push({ id: `dialDown:${slot}`, label: '▼', x, y: PANEL.y + 330, w: 84, h: 46 });
    }
    buttons.push({ id: 'dialTry', label: 'Turn the handle', x: PANEL.x + 90, y: PANEL.y + 398, w: 220, h: 50 });
  }
  if (state.panel) {
    buttons.push({ id: 'close', label: 'Step back', x: PANEL.x + 130, y: PANEL.y + PANEL.h - 58, w: 140, h: 42 });
  }
  return buttons;
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(5,10,18,0.62)';
  ctx.fillRect(0, 0, W, H);
}

function panelBox(ctx, title, subtitle) {
  ctx.fillStyle = '#14222f';
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16); ctx.fill();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 3;
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16); ctx.stroke();
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, PANEL.x + PANEL.w / 2, PANEL.y + 52);
  ctx.fillStyle = '#9fb4c4';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(subtitle, PANEL.x + PANEL.w / 2, PANEL.y + 82);
  ctx.textAlign = 'left';
}

function drawButtons(ctx, state) {
  panelButtons(state).forEach((b) => {
    const isClose = b.id === 'close';
    ctx.fillStyle = b.id === 'key:OK' || b.id === 'dialTry' ? '#2e6f4a' : isClose ? '#24344a' : '#1d2f42';
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = '#55708c';
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    ctx.fillStyle = '#eef4f8';
    ctx.font = `bold ${b.label.length > 2 ? 17 : 24}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 8);
    ctx.textAlign = 'left';
  });
}

function paintKeypad(ctx, state) {
  const isDoor = state.panel === 'door';
  panelBox(
    ctx,
    isDoor ? 'Door keypad' : 'Drawer keypad',
    isDoor ? 'Four digits. The room is older than it looks.' : 'Three digits. Something in here stopped at the right time.',
  );
  const need = isDoor ? 4 : 3;
  ctx.fillStyle = '#0a121c';
  rr(ctx, PANEL.x + 90, PANEL.y + 108, 220, 58, 10); ctx.fill();
  ctx.strokeStyle = '#33475c';
  ctx.lineWidth = 2;
  rr(ctx, PANEL.x + 90, PANEL.y + 108, 220, 58, 10); ctx.stroke();
  ctx.fillStyle = '#7df0a8';
  ctx.font = 'bold 38px "Courier New", monospace';
  ctx.textAlign = 'center';
  const shown = state.entry.padEnd(need, '·');
  ctx.fillText(shown.split('').join(' '), PANEL.x + PANEL.w / 2, PANEL.y + 150);
  ctx.textAlign = 'left';
  drawButtons(ctx, state);
}

function paintSafe(ctx, state) {
  panelBox(ctx, 'Wall safe', 'Three numbers, in the order the painting tells them.');
  // big dial
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath(); ctx.arc(PANEL.x + PANEL.w / 2, PANEL.y + 150, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d24';
  ctx.beginPath(); ctx.arc(PANEL.x + PANEL.w / 2, PANEL.y + 150, 31, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f3e2ac';
  ctx.lineWidth = 3;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + state.dial[0] * 0.628;
    ctx.beginPath();
    ctx.moveTo(PANEL.x + PANEL.w / 2 + Math.cos(a) * 33, PANEL.y + 150 + Math.sin(a) * 33);
    ctx.lineTo(PANEL.x + PANEL.w / 2 + Math.cos(a) * 40, PANEL.y + 150 + Math.sin(a) * 40);
    ctx.stroke();
  }
  ctx.fillStyle = '#14222f';
  ctx.beginPath(); ctx.arc(PANEL.x + PANEL.w / 2, PANEL.y + 150, 8, 0, Math.PI * 2); ctx.fill();
  for (let slot = 0; slot < 3; slot++) {
    const x = PANEL.x + 62 + slot * 104;
    ctx.fillStyle = '#0a121c';
    rr(ctx, x, PANEL.y + 252, 84, 68, 10); ctx.fill();
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 2;
    rr(ctx, x, PANEL.y + 252, 84, 68, 10); ctx.stroke();
    ctx.fillStyle = '#ffe9a3';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(state.dial[slot]), x + 42, PANEL.y + 300);
    ctx.textAlign = 'left';
  }
  drawButtons(ctx, state);
}

function paintNote(ctx, state) {
  panelBox(ctx, 'Gardener’s note', 'Pencil, hurried, slightly damp.');
  ctx.fillStyle = '#f0e3c0';
  rr(ctx, PANEL.x + 52, PANEL.y + 116, 296, 252, 6); ctx.fill();
  ctx.fillStyle = '#4a3d24';
  ctx.font = 'italic 20px Georgia, serif';
  const lines = [
    'If you are reading this,',
    'the door has done it again.',
    '',
    'Count what shines in the',
    'painting, then what flies.',
    'The safe remembers the rest.',
    '',
    'And the door code? This',
    'place has worn its birthday',
    'in brass since forever.',
    '',
    '— M., head gardener',
  ];
  lines.forEach((line, i) => ctx.fillText(line, PANEL.x + 78, PANEL.y + 152 + i * 21));
  drawButtons(ctx, state);
}

export function paintPanel(ctx, state) {
  if (!state.panel) return;
  dim(ctx);
  if (state.panel === 'drawer' || state.panel === 'door') paintKeypad(ctx, state);
  else if (state.panel === 'safe') paintSafe(ctx, state);
  else if (state.panel === 'note') paintNote(ctx, state);
}

export function paintTitle(ctx, t) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('The Midnight', W / 2, 238);
  ctx.fillText('Conservatory', W / 2, 302);
  ctx.fillStyle = '#cfe8d8';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('One room. Three locks. Every clue is already in plain sight.', W / 2, 352);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#9fb4c4';
  ctx.fillText('Click objects to search them · click an item, then a lock · H for a hint', W / 2, 396);
  const pulse = 1 + Math.sin(t / 420) * 0.03;
  ctx.save();
  ctx.translate(W / 2, 478);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#2e6f4a';
  rr(ctx, -130, -32, 260, 64, 14); ctx.fill();
  ctx.strokeStyle = '#ffe28c';
  ctx.lineWidth = 3;
  rr(ctx, -130, -32, 260, 64, 14); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('Step inside', 0, 9);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function paintEscaped(ctx, state, t) {
  dim(ctx);
  // falling leaves
  for (let i = 0; i < 26; i++) {
    const x = (i * 137 + Math.sin(t / 600 + i) * 30) % W;
    const y = ((t / 14 + i * 83) % (H + 60)) - 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t / 500 + i);
    ctx.fillStyle = i % 2 ? '#45a468' : '#c9a44a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 62px Georgia, serif';
  ctx.fillText('You escaped!', W / 2, 252);
  const secs = Math.floor(state.elapsed / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  ctx.fillStyle = '#cfe8d8';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`Out in ${mm}:${ss} · ${state.clicks} clicks · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}`, W / 2, 308);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#9fb4c4';
  ctx.fillText('The fern waves a frond. The clock, smugly, stays at 11:47.', W / 2, 348);
  ctx.fillStyle = '#2e6f4a';
  rr(ctx, W / 2 - 130, 398, 260, 60, 14); ctx.fill();
  ctx.strokeStyle = '#ffe28c';
  ctx.lineWidth = 3;
  rr(ctx, W / 2 - 130, 398, 260, 60, 14); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('Play again', W / 2, 437);
  ctx.textAlign = 'left';
}
