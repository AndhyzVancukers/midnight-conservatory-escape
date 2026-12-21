// Painting the conservatory: one room, one frame. Everything is drawn
// with canvas paths — moonlight, glass, brass and too many leaves.

import { HOTSPOTS, ITEMS, locksOpen } from './puzzles.js';

export const W = 1280;
export const H = 800;
export const ROOM_H = 648;

export const BUTTONS = [
  { id: 'hint', label: 'Hint', x: 1088, y: 712, w: 82, h: 44 },
  { id: 'restart', label: 'Restart', x: 1182, y: 712, w: 82, h: 44 },
];

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.22, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.22, 0, 0);
  ctx.fill();
  ctx.restore();
}

function vine(ctx, x, y, len, sway) {
  ctx.strokeStyle = 'rgba(46,110,74,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway, y + len * 0.5, x + sway * 0.4, y + len);
  ctx.stroke();
  for (let i = 1; i <= 5; i++) {
    const t = i / 5;
    leaf(ctx, x + sway * Math.sin(t * 2.4), y + len * t, 26, i % 2 ? 0.5 : 2.6, i % 2 ? '#2f7d52' : '#3f9a64');
  }
}

function paintWalls(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, ROOM_H);
  g.addColorStop(0, '#12283a');
  g.addColorStop(0.62, '#17384a');
  g.addColorStop(1, '#0e2233');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, ROOM_H);
  // glasshouse arches
  ctx.strokeStyle = 'rgba(150,210,220,0.16)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 215;
    ctx.beginPath();
    ctx.moveTo(x, ROOM_H - 92);
    ctx.lineTo(x, 150);
    ctx.quadraticCurveTo(x + 95, 18, x + 190, 150);
    ctx.lineTo(x + 190, ROOM_H - 92);
    ctx.stroke();
  }
  // moon glow, top right of the glass
  const moon = ctx.createRadialGradient(972, 66, 8, 972, 66, 240);
  moon.addColorStop(0, 'rgba(255,244,196,0.5)');
  moon.addColorStop(1, 'rgba(255,244,196,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(700, 0, 560, 320);
  ctx.fillStyle = '#f7ecc4';
  ctx.beginPath(); ctx.arc(972, 66, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d3a4e';
  ctx.beginPath(); ctx.arc(984, 59, 22, 0, Math.PI * 2); ctx.fill();
  // fireflies
  ctx.fillStyle = 'rgba(255,226,140,0.8)';
  for (let i = 0; i < 16; i++) {
    const fx = (i * 173 + Math.sin(t / 900 + i) * 22) % W;
    const fy = 90 + ((i * 97) % 420) + Math.cos(t / 700 + i * 2) * 10;
    ctx.beginPath(); ctx.arc(fx, fy, 2, 0, Math.PI * 2); ctx.fill();
  }
  // floorboards
  ctx.fillStyle = '#2a1d16';
  ctx.fillRect(0, ROOM_H - 92, W, 92);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 86) {
    ctx.beginPath(); ctx.moveTo(x, ROOM_H - 92); ctx.lineTo(x - 26, ROOM_H); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,214,150,0.07)';
  ctx.fillRect(0, ROOM_H - 92, W, 5);
  vine(ctx, 26, 0, 210, 26);
  vine(ctx, 1252, 0, 250, -30);
  vine(ctx, 640, 0, 120, 18);
}

function paintClock(ctx) {
  ctx.fillStyle = '#3b2a1c';
  ctx.beginPath(); ctx.arc(154, 142, 60, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath(); ctx.arc(154, 142, 50, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33414f';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('12', 154, 108);
  ctx.fillText('6', 154, 188);
  ctx.fillText('3', 192, 148);
  ctx.fillText('9', 116, 148);
  // stopped at 11:47 — the drawer code hides in plain sight
  const hand = (ang, len, wdt) => {
    ctx.strokeStyle = '#22303e';
    ctx.lineWidth = wdt;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(154, 142);
    ctx.lineTo(154 + Math.sin(ang) * len, 142 - Math.cos(ang) * len);
    ctx.stroke();
  };
  hand(((11 + 47 / 60) / 12) * Math.PI * 2, 27, 6);
  hand((47 / 60) * Math.PI * 2, 40, 4);
  ctx.fillStyle = '#b8862e';
  ctx.beginPath(); ctx.arc(154, 142, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(243,230,200,0.85)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('stopped', 154, 222);
}

function paintPainting(ctx) {
  ctx.fillStyle = '#6d4c22';
  rr(ctx, 262, 92, 208, 150, 6); ctx.fill();
  const sky = ctx.createLinearGradient(0, 102, 0, 232);
  sky.addColorStop(0, '#1b2f5e');
  sky.addColorStop(1, '#3c5a7a');
  ctx.fillStyle = sky;
  ctx.fillRect(274, 104, 184, 126);
  // 3 stars, 1 moon, 4 birds: the safe combination
  ctx.fillStyle = '#ffe9a3';
  [[306, 128], [356, 116], [420, 134]].forEach(([x, y]) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 3.4 : 8;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  });
  ctx.fillStyle = '#f7ecc4';
  ctx.beginPath(); ctx.arc(388, 150, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#27436e';
  ctx.beginPath(); ctx.arc(397, 144, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#101c2c';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  [[300, 196], [348, 208], [398, 198], [436, 212]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.quadraticCurveTo(x - 4, y - 8, x, y);
    ctx.quadraticCurveTo(x + 4, y - 8, x + 13, y);
    ctx.stroke();
  });
  ctx.fillStyle = '#173d2a';
  ctx.beginPath();
  ctx.moveTo(274, 230);
  ctx.quadraticCurveTo(350, 196, 458, 230);
  ctx.closePath(); ctx.fill();
}

function paintBooks(ctx) {
  ctx.fillStyle = '#33241a';
  rr(ctx, 512, 108, 168, 252, 6); ctx.fill();
  const colors = ['#8c3b34', '#2e6f6a', '#c19a3f', '#4a5d8f', '#7a4a72', '#3f7a44', '#a35d2c'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 138 + shelf * 76;
    let x = 526;
    for (let i = 0; x < 640; i++) {
      const w = 15 + ((i * 7 + shelf * 3) % 9);
      const h = 48 + ((i * 11 + shelf) % 14);
      ctx.fillStyle = colors[(i + shelf * 2) % colors.length];
      rr(ctx, x, y + 56 - h, w, h, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,0.55)';
      ctx.fillRect(x + 2, y + 62 - h, w - 4, 3);
      x += w + 3;
    }
    ctx.fillStyle = '#241811';
    ctx.fillRect(520, y + 56, 152, 7);
  }
  // one book leans, as if pulled often
  ctx.save();
  ctx.translate(650, 330);
  ctx.rotate(0.24);
  ctx.fillStyle = '#8c3b34';
  rr(ctx, -9, -52, 18, 52, 2); ctx.fill();
  ctx.restore();
}

function paintSafe(ctx, state) {
  ctx.fillStyle = '#2c3540';
  rr(ctx, 716, 150, 132, 132, 10); ctx.fill();
  ctx.strokeStyle = '#4b5a68';
  ctx.lineWidth = 3;
  rr(ctx, 726, 160, 112, 112, 8); ctx.stroke();
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#10161d';
    rr(ctx, 734, 168, 96, 96, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,120,0.16)';
    ctx.fillRect(734, 168, 96, 30);
    if (!state.inventory.includes('ironKey') && !state.flags.padlockOpen) drawKey(ctx, 782, 216, '#c8ccd4', 1.15);
    ctx.fillStyle = '#9fb4c4';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('open', 782, 256);
  } else {
    ctx.fillStyle = '#c9a44a';
    ctx.beginPath(); ctx.arc(782, 210, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6d24';
    ctx.beginPath(); ctx.arc(782, 210, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f3e2ac';
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(782 + Math.cos(a) * 24, 210 + Math.sin(a) * 24);
      ctx.lineTo(782 + Math.cos(a) * 29, 210 + Math.sin(a) * 29);
      ctx.stroke();
    }
    ctx.fillStyle = '#2c3540';
    ctx.beginPath(); ctx.arc(782, 210, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d7e3ec';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('dial safe', 782, 264);
  }
}

function paintPlaque(ctx) {
  ctx.fillStyle = '#8a6d24';
  rr(ctx, 884, 116, 150, 58, 6); ctx.fill();
  ctx.fillStyle = '#c9a44a';
  rr(ctx, 890, 122, 138, 46, 4); ctx.fill();
  ctx.fillStyle = '#3a2c0e';
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('CONSERVATORY', 959, 142);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('EST. 1874', 959, 163);
}

export function drawKey(ctx, x, y, color, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-14, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 0); ctx.lineTo(26, 0);
  ctx.moveTo(18, 0); ctx.lineTo(18, 10);
  ctx.moveTo(26, 0); ctx.lineTo(26, 13);
  ctx.stroke();
  ctx.restore();
}

function paintDoor(ctx, state, t) {
  const f = state.flags;
  const open = f.padlockOpen && f.keypadOpen && f.boltOpen;
  ctx.fillStyle = '#241a12';
  rr(ctx, 1056, 100, 184, 468, 8); ctx.fill();
  if (open) {
    const g = ctx.createLinearGradient(0, 108, 0, 560);
    g.addColorStop(0, '#cfe8ff');
    g.addColorStop(0.55, '#7fb08a');
    g.addColorStop(1, '#2e5d43');
    ctx.fillStyle = g;
    ctx.fillRect(1072, 116, 152, 444);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(1176, 176, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e5d43';
    for (let i = 0; i < 7; i++) leaf(ctx, 1084 + i * 20, 548, 44, -1.2 + i * 0.3, i % 2 ? '#2f7d52' : '#3f9a64');
    ctx.save();
    ctx.translate(1072, 116);
    ctx.transform(0.32, 0.06, 0, 1, 0, 0);
    ctx.fillStyle = '#3d2b1a';
    ctx.fillRect(0, 0, 152, 444);
    ctx.restore();
  } else {
    ctx.fillStyle = '#43301e';
    ctx.fillRect(1072, 116, 152, 444);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 3;
    [150, 320].forEach((y) => { rr(ctx, 1092, y, 112, 140, 6); ctx.stroke(); });
    // keypad beside the handle
    ctx.fillStyle = '#1c242e';
    rr(ctx, 1188, 286, 30, 52, 4); ctx.fill();
    ctx.fillStyle = f.keypadOpen ? '#57d98a' : '#e05a4e';
    ctx.beginPath(); ctx.arc(1203, 298, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfe0ea';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.fillRect(1194 + c * 8, 310 + r * 8, 5, 5);
    // padlock and chain
    ctx.strokeStyle = '#5a646e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(1078, 268);
    ctx.quadraticCurveTo(1148, 300 + Math.sin(t / 800) * 2, 1224, 268);
    ctx.stroke();
    if (!f.padlockOpen) {
      ctx.strokeStyle = '#c8ccd4';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(1148, 292, 15, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#c9a44a';
      rr(ctx, 1126, 292, 44, 40, 6); ctx.fill();
      ctx.fillStyle = '#3a2c0e';
      ctx.beginPath(); ctx.arc(1148, 308, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(1145, 308, 6, 12);
    } else {
      ctx.fillStyle = '#57d98a';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('padlock open', 1148, 322);
    }
    // sliding bolt
    ctx.fillStyle = '#39434e';
    rr(ctx, 1090, 392, 116, 20, 5); ctx.fill();
    ctx.fillStyle = f.boltOpen ? '#57d98a' : '#c8ccd4';
    rr(ctx, f.boltOpen ? 1146 : 1102, 396, 44, 12, 5); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.boltOpen ? 'bolt slid' : 'bolt', 1148, 432);
  }
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(open ? 'THE WAY OUT' : 'EXIT · 3 LOCKS', 1148, 92);
}

function paintDesk(ctx, state) {
  ctx.fillStyle = '#4a3421';
  rr(ctx, 110, 438, 272, 16, 4); ctx.fill();
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(126, 454, 240, 112);
  ctx.fillStyle = '#2c1e11';
  ctx.fillRect(138, 566, 18, 44);
  ctx.fillRect(336, 566, 18, 44);
  // lamp and papers on top
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(168, 438); ctx.quadraticCurveTo(176, 392, 206, 388); ctx.stroke();
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.moveTo(188, 388); ctx.lineTo(228, 388); ctx.lineTo(218, 366); ctx.lineTo(198, 366);
  ctx.closePath(); ctx.fill();
  const glow = ctx.createRadialGradient(208, 396, 4, 208, 396, 110);
  glow.addColorStop(0, 'rgba(255,220,150,0.4)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(90, 290, 240, 200);
  ctx.fillStyle = '#e9dfc6';
  ctx.save(); ctx.translate(292, 430); ctx.rotate(-0.08); ctx.fillRect(-34, -8, 68, 16); ctx.restore();
  // drawer front with its little keypad
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#17100a';
    rr(ctx, 146, 470, 200, 62, 5); ctx.fill();
    ctx.fillStyle = '#5a4128';
    rr(ctx, 146, 516, 200, 26, 5); ctx.fill();
    if (!state.inventory.includes('screwdriver')) {
      ctx.strokeStyle = '#c8ccd4';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(196, 500); ctx.lineTo(252, 492); ctx.stroke();
      ctx.strokeStyle = '#c0392b';
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(252, 492); ctx.lineTo(292, 488); ctx.stroke();
    }
    ctx.fillStyle = '#9fd8ae';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('drawer open', 246, 462);
  } else {
    ctx.fillStyle = '#543c24';
    rr(ctx, 146, 466, 200, 78, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    rr(ctx, 156, 476, 180, 58, 4); ctx.stroke();
    ctx.fillStyle = '#1c242e';
    rr(ctx, 300, 484, 36, 44, 4); ctx.fill();
    ctx.fillStyle = '#e05a4e';
    ctx.beginPath(); ctx.arc(318, 494, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfe0ea';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) ctx.fillRect(306 + c * 9, 504 + r * 9, 6, 6);
    ctx.fillStyle = '#c9a44a';
    rr(ctx, 206, 498, 52, 9, 4); ctx.fill();
  }
}

function paintVent(ctx, state) {
  ctx.fillStyle = '#39434e';
  rr(ctx, 436, 452, 118, 92, 6); ctx.fill();
  if (state.flags.ventOpen) {
    ctx.fillStyle = '#0c1117';
    rr(ctx, 446, 462, 98, 72, 4); ctx.fill();
    if (!state.inventory.includes('brassKey') && !state.flags.cabinetOpen) drawKey(ctx, 495, 498, '#e3b94e', 1.05);
    ctx.save();
    ctx.translate(436, 544);
    ctx.rotate(0.5);
    ctx.fillStyle = '#2c3540';
    rr(ctx, 0, 0, 118, 14, 4); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#20272f';
    for (let i = 0; i < 5; i++) ctx.fillRect(450, 466 + i * 15, 90, 7);
    ctx.fillStyle = '#c8ccd4';
    [[446, 462], [544, 462], [446, 534], [544, 534]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    });
  }
}

function paintCabinet(ctx, state) {
  ctx.fillStyle = '#23483a';
  rr(ctx, 606, 392, 150, 188, 8); ctx.fill();
  ctx.fillStyle = state.flags.cabinetOpen ? '#122a20' : 'rgba(170,225,205,0.28)';
  rr(ctx, 620, 406, 122, 128, 5); ctx.fill();
  // little pots inside
  for (let i = 0; i < 3; i++) {
    const x = 644 + i * 38;
    ctx.fillStyle = '#a35d2c';
    ctx.beginPath();
    ctx.moveTo(x - 11, 512); ctx.lineTo(x + 11, 512); ctx.lineTo(x + 8, 532); ctx.lineTo(x - 8, 532);
    ctx.closePath(); ctx.fill();
    for (let j = 0; j < 4; j++) leaf(ctx, x, 512, 26, -1.9 + j * 0.55, j % 2 ? '#2f7d52' : '#57b877');
  }
  if (!state.inventory.includes('note')) {
    ctx.fillStyle = '#f0e3c0';
    ctx.save();
    ctx.translate(681, 448);
    ctx.rotate(-0.06);
    ctx.fillRect(-26, -18, 52, 36);
    ctx.strokeStyle = '#8a7a52';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-19, -8 + i * 9); ctx.lineTo(19, -8 + i * 9); ctx.stroke();
    }
    ctx.restore();
  }
  if (!state.flags.cabinetOpen) {
    ctx.fillStyle = '#e3b94e';
    ctx.beginPath(); ctx.arc(681, 552, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2c0e';
    ctx.beginPath(); ctx.arc(681, 549, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(679.4, 549, 3.2, 8);
  }
  ctx.fillStyle = '#cfe8d8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.cabinetOpen ? 'cabinet open' : 'glass cabinet', 681, 598);
}

function paintFern(ctx, t) {
  ctx.fillStyle = '#8a4f2a';
  ctx.beginPath();
  ctx.moveTo(838, 520); ctx.lineTo(918, 520); ctx.lineTo(904, 580); ctx.lineTo(852, 580);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a35d2c';
  rr(ctx, 832, 508, 92, 18, 5); ctx.fill();
  for (let i = 0; i < 11; i++) {
    const ang = -2.75 + i * 0.24 + Math.sin(t / 1100 + i) * 0.02;
    leaf(ctx, 878, 512, 92 - Math.abs(i - 5) * 7, ang, i % 2 ? '#2f7d52' : '#45a468');
  }
  // watering can
  ctx.fillStyle = '#2e6f6a';
  rr(ctx, 936, 536, 46, 36, 6); ctx.fill();
  ctx.strokeStyle = '#2e6f6a';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(936, 548); ctx.lineTo(908, 530); ctx.stroke();
  ctx.beginPath(); ctx.arc(959, 534, 15, Math.PI, 0); ctx.stroke();
}

function paintRug(ctx) {
  ctx.fillStyle = '#5e2f3a';
  rr(ctx, 330, 584, 420, 52, 24); ctx.fill();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 3;
  rr(ctx, 346, 592, 388, 36, 18); ctx.stroke();
  ctx.fillStyle = 'rgba(201,164,74,0.7)';
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(392 + i * 50, 610);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
}

export function paintRoom(ctx, state, t) {
  const shakeX = state.shake > 0 ? Math.sin(t / 24) * 4 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  paintWalls(ctx, t);
  paintRug(ctx);
  paintPainting(ctx);
  paintBooks(ctx);
  paintSafe(ctx, state);
  paintPlaque(ctx);
  paintClock(ctx);
  paintDoor(ctx, state, t);
  paintDesk(ctx, state);
  paintVent(ctx, state);
  paintCabinet(ctx, state);
  paintFern(ctx, t);
  ctx.restore();
  // hover ring + label
  if (state.mode === 'play' && !state.panel && state.hover) {
    const spot = HOTSPOTS.find((s) => s.id === state.hover);
    if (spot) {
      ctx.strokeStyle = 'rgba(255,226,140,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 16px Georgia, serif';
      const tw = ctx.measureText(spot.label).width + 22;
      const lx = Math.min(Math.max(spot.x + spot.w / 2 - tw / 2, 8), W - tw - 8);
      const ly = Math.max(spot.y - 40, 8);
      ctx.fillStyle = 'rgba(10,18,28,0.88)';
      rr(ctx, lx, ly, tw, 28, 8); ctx.fill();
      ctx.fillStyle = '#ffe9a3';
      ctx.textAlign = 'center';
      ctx.fillText(spot.label, lx + tw / 2, ly + 20);
    }
  }
  if (state.sparkle) {
    const age = (t - state.sparkle.at) / 700;
    if (age < 1) {
      ctx.fillStyle = `rgba(255,230,150,${1 - age})`;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const d = 14 + age * 54;
        ctx.beginPath();
        ctx.arc(state.sparkle.x + Math.cos(a) * d, state.sparkle.y + Math.sin(a) * d, 3.4 - age * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawItemIcon(ctx, id, x, y) {
  if (id === 'screwdriver') {
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 20, y + 8); ctx.lineTo(x + 2, y - 2); ctx.stroke();
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(x + 2, y - 2); ctx.lineTo(x + 20, y - 10); ctx.stroke();
  } else if (id === 'brassKey') drawKey(ctx, x, y, '#e3b94e', 0.95);
  else if (id === 'ironKey') drawKey(ctx, x, y, '#c8ccd4', 0.95);
  else if (id === 'note') {
    ctx.fillStyle = '#f0e3c0';
    rr(ctx, x - 15, y - 19, 30, 38, 3); ctx.fill();
    ctx.strokeStyle = '#8a7a52';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x - 9, y - 10 + i * 8); ctx.lineTo(x + 9, y - 10 + i * 8); ctx.stroke();
    }
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

export function paintBar(ctx, state) {
  ctx.fillStyle = '#0d1622';
  ctx.fillRect(0, ROOM_H, W, H - ROOM_H);
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(0, ROOM_H, W, 3);
  // message
  ctx.fillStyle = '#e9dfc6';
  ctx.font = '19px Georgia, serif';
  ctx.textAlign = 'left';
  wrapText(ctx, state.message, 26, ROOM_H + 36, 520, 25, 3);
  // locks progress
  const open = locksOpen(state);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#9fb4c4';
  ctx.fillText('DOOR LOCKS', 26, ROOM_H + 128);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < open ? '#57d98a' : '#39434e';
    rr(ctx, 156 + i * 34, ROOM_H + 112, 26, 20, 5); ctx.fill();
    ctx.strokeStyle = i < open ? '#57d98a' : '#8a97a3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(169 + i * 34, ROOM_H + 112, 8, Math.PI, i < open ? Math.PI * 1.7 : 0);
    ctx.stroke();
  }
  // inventory
  ctx.fillStyle = '#9fb4c4';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('INVENTORY', 580, ROOM_H + 30);
  const ids = Object.keys(ITEMS);
  ids.forEach((id, i) => {
    const x = 580 + i * 92;
    const y = ROOM_H + 42;
    const held = state.inventory.includes(id);
    ctx.fillStyle = state.selected === id ? '#3d3418' : '#16222f';
    rr(ctx, x, y, 80, 78, 9); ctx.fill();
    ctx.strokeStyle = state.selected === id ? '#ffe28c' : '#33475c';
    ctx.lineWidth = state.selected === id ? 3 : 2;
    rr(ctx, x, y, 80, 78, 9); ctx.stroke();
    if (held) {
      drawItemIcon(ctx, id, x + 40, y + 32);
      ctx.fillStyle = '#e9dfc6';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, x + 40, y + 68);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = 'rgba(159,180,196,0.35)';
      ctx.font = '20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('·', x + 40, y + 44);
      ctx.textAlign = 'left';
    }
  });
  ctx.fillStyle = '#7e93a6';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(state.selected ? `Using: ${ITEMS[state.selected].name} — click a lock` : 'Click an item, then a lock', 580, ROOM_H + 140);
  // timer + buttons
  const secs = Math.floor(state.elapsed / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  ctx.fillStyle = '#e9dfc6';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${mm}:${ss}`, 1264, ROOM_H + 36);
  ctx.textAlign = 'left';
  BUTTONS.forEach((b) => {
    ctx.fillStyle = '#1d2f42';
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
    ctx.fillStyle = '#ffe9a3';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 29);
    ctx.textAlign = 'left';
  });
}
