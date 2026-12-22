// Canvas art: tropical track, fruit karts, dense race HUD, menus, podium.
import { KARTS, TRACKS, ITEMS, TROPHIES } from './data.js';
import { standings } from './race.js';
const TAU = Math.PI * 2;
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function txt(c, s, x, y, size, color = '#fff', align = 'left', weight = 900) {
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`; c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = Math.max(2, size / 7); c.strokeStyle = 'rgba(40,16,0,.55)'; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
}
export function drawFruitKart(c, r, scale = 1, t = 0) {
  const k = r.kart || r; c.save(); c.scale(scale, scale);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(3, 8, 34, 20, 0, 0, TAU); c.fill();
  // wheels
  c.fillStyle = '#263238';
  [[-20, -19], [20, -19], [-20, 19], [20, 19]].forEach(([x, y]) => { rr(c, x - 9, y - 7, 18, 14, 5); c.fill(); c.fillStyle = '#eceff1'; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); c.fillStyle = '#263238'; });
  // fruit body
  const g = c.createRadialGradient(-8, -10, 4, 0, 0, 38); g.addColorStop(0, k.skin); g.addColorStop(0.55, k.color); g.addColorStop(1, k.dark);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 34, 25, 0, 0, TAU); c.fill();
  c.lineWidth = 3; c.strokeStyle = k.dark; c.stroke();
  if (k.id === 'melon') { c.strokeStyle = '#1b5e20'; c.lineWidth = 5; [-18, -6, 6, 18].forEach(x => { c.beginPath(); c.moveTo(x, -21); c.quadraticCurveTo(x + 5, 0, x, 21); c.stroke(); }); }
  if (k.id === 'pine') { c.strokeStyle = 'rgba(46,125,50,.7)'; c.lineWidth = 2; for (let x = -24; x <= 24; x += 10) { c.beginPath(); c.moveTo(x, -22); c.lineTo(x + 12, 22); c.stroke(); c.beginPath(); c.moveTo(x + 12, -22); c.lineTo(x, 22); c.stroke(); } }
  if (k.id === 'berry') { c.fillStyle = '#fff'; [[-16, -10], [2, -15], [16, -6], [-8, 12], [12, 12]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 3, 4.5, 0, 0, TAU); c.fill(); }); }
  if (k.id === 'grape') { c.fillStyle = 'rgba(255,255,255,.35)'; [[-14, -10], [0, -14], [14, -8], [-10, 8], [8, 10]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); }); }
  // leaf + driver face
  c.fillStyle = '#43a047'; c.save(); c.translate(-24, -14); c.rotate(-0.7 + Math.sin(t * 6) * 0.08); c.beginPath(); c.ellipse(0, 0, 15, 7, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = '#fff3e0'; c.beginPath(); c.arc(6, 0, 14, 0, TAU); c.fill(); c.lineWidth = 2.5; c.strokeStyle = k.dark; c.stroke();
  c.fillStyle = k.dark; c.beginPath(); c.arc(6, -3, 14, Math.PI, TAU); c.fill(); // helmet
  c.fillStyle = '#263238'; c.beginPath(); c.arc(11, 2, 2.4, 0, TAU); c.arc(2, 2, 2.4, 0, TAU); c.fill();
  c.strokeStyle = '#263238'; c.lineWidth = 2; c.beginPath(); c.arc(7, 6, 5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  c.fillStyle = '#ff8a80'; c.beginPath(); c.arc(14, 6, 3, 0, TAU); c.arc(-1, 6, 3, 0, TAU); c.fill();
  c.restore();
}
function decor(c, track, cam, W, H, t) {
  const def = track.def;
  for (let i = 0; i < 190; i++) {
    const seed = i * 137.5, x = ((seed * 7.3) % 2400) - 1200, y = ((seed * 11.7) % 2200) - 1100;
    const sx = (x - cam.x) * cam.z + W / 2, sy = (y - cam.y) * cam.z + H / 2;
    if (sx < -70 || sx > W + 70 || sy < -70 || sy > H + 70) continue;
    // skip decor on the road
    let onRoad = false;
    for (let j = 0; j < track.samples.length; j += 12) { const s = track.samples[j]; if ((s.x - x) ** 2 + (s.y - y) ** 2 < (track.width * 0.72) ** 2) { onRoad = true; break; } }
    if (onRoad) continue;
    c.save(); c.translate(sx, sy); c.scale(cam.z, cam.z);
    if (def.decor === 'palm' || def.decor === 'tree') {
      c.strokeStyle = '#6d4c41'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(6, 0, 2, -16); c.stroke();
      c.fillStyle = i % 3 ? '#2e9e4f' : '#43c465';
      for (let a = 0; a < 6; a++) { c.save(); c.translate(2, -18); c.rotate(a / 6 * TAU + Math.sin(t + i) * 0.03); c.beginPath(); c.ellipse(20, 0, 22, 8, 0, 0, TAU); c.fill(); c.restore(); }
      if (def.decor === 'tree') { c.fillStyle = '#ffb300'; [[-14, -8], [12, -20], [16, 2]].forEach(([x2, y2]) => { c.beginPath(); c.arc(x2, y2, 6, 0, TAU); c.fill(); }); }
    } else if (def.decor === 'lantern' || def.decor === 'neon') {
      const cols = ['#ff4081', '#ffd54f', '#69f0ae', '#40c4ff'];
      c.fillStyle = 'rgba(255,213,79,.25)'; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill();
      c.fillStyle = cols[i % 4]; rr(c, -11, -15, 22, 30, 9); c.fill(); c.fillStyle = '#fff8e1'; rr(c, -6, -9, 12, 18, 6); c.fill();
    } else if (def.decor === 'rock') {
      c.fillStyle = '#4e342e'; c.beginPath(); c.moveTo(-24, 16); c.lineTo(-8, -20); c.lineTo(14, -12); c.lineTo(26, 16); c.closePath(); c.fill();
      c.fillStyle = '#ff5722'; c.beginPath(); c.ellipse(0, 14, 16, 5, 0, 0, TAU); c.fill();
    } else {
      c.fillStyle = ['#ff8a80', '#80deea', '#fff59d'][i % 3]; c.beginPath(); c.arc(0, 0, 13, Math.PI, TAU); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; [-8, 0, 8].forEach(x2 => { c.beginPath(); c.moveTo(x2, 0); c.lineTo(x2 * 0.4, -12); c.stroke(); });
    }
    c.restore();
  }
}
function drawTrack(c, track, cam, W, H, t) {
  const def = track.def;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, def.ground); g.addColorStop(1, def.ground2);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // mown stripes in world space
  c.save(); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  c.fillStyle = 'rgba(255,255,255,.06)';
  for (let x = -1600; x < 1600; x += 160) if ((x / 160) % 2 === 0) c.fillRect(x, -1400, 80, 2800);
  const path = (w, style) => { c.beginPath(); track.samples.forEach((s, i) => i ? c.lineTo(s.x, s.y) : c.moveTo(s.x, s.y)); c.closePath(); c.lineWidth = w; c.strokeStyle = style; c.lineJoin = 'round'; c.stroke(); };
  path(track.width + 34, def.kerb); path(track.width + 16, def.edge); path(track.width, def.road);
  c.setLineDash([46, 40]); path(7, 'rgba(255,255,255,.85)'); c.setLineDash([]);
  // start/finish chequers
  const s0 = track.samples[0];
  c.save(); c.translate(s0.x, s0.y); c.rotate(s0.ang);
  for (let row = 0; row < 3; row++) for (let col = 0; col < 10; col++) { c.fillStyle = (row + col) % 2 ? '#212121' : '#fff'; c.fillRect(-18 + row * 13, -track.width / 2 + col * track.width / 10, 13, track.width / 10); }
  c.restore();
  c.restore();
  decor(c, track, cam, W, H, t);
}
export function drawRace(c, W, H, st) {
  const { track, racers, player, cam, time } = st;
  drawTrack(c, track, cam, W, H, time);
  const toScreen = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];
  // skid marks + peels + item boxes
  c.save();
  st.skids.forEach(s => { const [x, y] = toScreen(s.x, s.y); c.fillStyle = `rgba(20,20,20,${s.a})`; c.beginPath(); c.arc(x, y, 5 * cam.z, 0, TAU); c.fill(); });
  st.peels.forEach(p => { const [x, y] = toScreen(p.x, p.y); c.font = `${34 * cam.z}px serif`; c.textAlign = 'center'; c.fillText('🍌', x, y); });
  st.boxes.forEach(b => {
    if (b.taken > time) return; const [x, y] = toScreen(b.x, b.y), bob = Math.sin(time * 4 + b.phase) * 4;
    c.save(); c.translate(x, y + bob); c.rotate(Math.sin(time * 2 + b.phase) * 0.18); c.scale(cam.z, cam.z);
    const g = c.createLinearGradient(-20, -20, 20, 20); g.addColorStop(0, '#ffee58'); g.addColorStop(1, '#ff8f00');
    c.fillStyle = g; rr(c, -20, -20, 40, 40, 9); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    txt(c, '?', 0, 2, 30, '#6d4c00', 'center'); c.restore();
  });
  // boost flames + karts (player last, biggest ring)
  [...racers].sort((a, b) => (a.isPlayer - b.isPlayer)).forEach(r => {
    const [x, y] = toScreen(r.x, r.y);
    c.save(); c.translate(x, y); c.rotate(r.ang);
    if (r.boost > 0 || r.star > 0) {
      const fl = (74 + Math.random() * 36) * cam.z;
      const g = c.createLinearGradient(-30 * cam.z, 0, -30 * cam.z - fl, 0);
      g.addColorStop(0, '#fff59d'); g.addColorStop(0.4, '#ff9800'); g.addColorStop(1, 'rgba(244,67,54,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(-28 * cam.z, -13 * cam.z); c.lineTo(-30 * cam.z - fl, 0); c.lineTo(-28 * cam.z, 13 * cam.z); c.closePath(); c.fill();
    }
    if (r.drift > 0.1) { c.fillStyle = r.drift > 0.9 ? '#40c4ff' : '#ffd54f'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc((-24 - Math.random() * 16) * cam.z, (Math.random() * 30 - 15) * cam.z, 3.5 * cam.z, 0, TAU); c.fill(); } }
    drawFruitKart(c, r, cam.z * 1.12, time);
    c.restore();
    if (r.shield > 0) { c.strokeStyle = 'rgba(105,240,174,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 48 * cam.z, 0, TAU); c.stroke(); }
    if (r.star > 0) txt(c, '⭐', x, y - 52 * cam.z, 26, '#fff', 'center');
    if (r.isPlayer) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.arc(x, y, 54 * cam.z, time * 2, time * 2 + TAU); c.stroke(); c.setLineDash([]); txt(c, '▼ YOU', x, y - 72 * cam.z, 19, '#ffee58', 'center'); }
    else txt(c, r.kart.name, x, y - 46 * cam.z, 13, '#fff', 'center', 800);
  });
  st.particles.forEach(p => { const [x, y] = toScreen(p.x, p.y); c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.color; c.beginPath(); c.arc(x, y, p.r * cam.z, 0, TAU); c.fill(); c.globalAlpha = 1; });
  c.restore();
  drawHud(c, W, H, st);
}
function panel(c, x, y, w, h, fill = 'rgba(24,32,24,.82)') { c.fillStyle = fill; rr(c, x, y, w, h, 16); c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); }
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor((s % 1) * 10)}`;
function drawHud(c, W, H, st) {
  const order = standings(st.racers), pos = order.indexOf(st.player) + 1, p = st.player;
  // title banner
  panel(c, W / 2 - 330, 10, 660, 58, 'rgba(230,81,0,.92)');
  txt(c, '🥭 MANGO DRIFT GRAND PRIX', W / 2, 40, 34, '#fff', 'center');
  // standings left
  panel(c, 12, 82, 196, 268);
  txt(c, '🏁 STANDINGS', 110, 104, 17, '#ffee58', 'center');
  order.forEach((r, i) => {
    const y = 132 + i * 27;
    if (r.isPlayer) { c.fillStyle = 'rgba(255,213,79,.35)'; rr(c, 20, y - 12, 180, 24, 8); c.fill(); }
    c.fillStyle = r.kart.color; c.beginPath(); c.arc(38, y, 9, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    txt(c, `${i + 1}. ${r.kart.name}`, 54, y, 15, r.isPlayer ? '#ffee58' : '#fff');
    txt(c, r.finished ? 'FIN' : `L${Math.min(3, r.lap)}`, 196, y, 13, '#b9f6ca', 'right', 800);
  });
  // race info right: pos/lap/time/item/minimap
  panel(c, W - 232, 82, 220, 268);
  txt(c, `POS ${pos}/8`, W - 122, 112, 38, pos === 1 ? '#ffee58' : '#fff', 'center');
  txt(c, `LAP ${Math.min(3, p.lap)}/3   ⏱ ${fmt(st.time)}`, W - 122, 148, 19, '#b9f6ca', 'center');
  txt(c, p.bestLap ? `BEST LAP ${fmt(p.bestLap)}` : st.track.def.name, W - 122, 174, 14, '#ffe0b2', 'center', 800);
  // minimap
  const mx = W - 122, my = 258, sc = 0.085;
  c.beginPath(); st.track.samples.forEach((s, i) => i ? c.lineTo(mx + s.x * sc, my + s.y * sc) : c.moveTo(mx + s.x * sc, my + s.y * sc)); c.closePath();
  c.lineWidth = 13; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#546e7a'; c.stroke();
  st.racers.forEach(r => { c.fillStyle = r.isPlayer ? '#ffee58' : r.kart.color; c.beginPath(); c.arc(mx + r.x * sc, my + r.y * sc, r.isPlayer ? 6 : 4.5, 0, TAU); c.fill(); c.strokeStyle = '#263238'; c.lineWidth = 1.5; c.stroke(); });
  // item slot + speed + drift meter bottom
  panel(c, 12, H - 118, 196, 106);
  txt(c, 'ITEM  [E]', 110, H - 96, 15, '#ffee58', 'center');
  if (p.item) { txt(c, p.item.icon, 62, H - 52, 44, '#fff', 'center'); txt(c, p.item.name, 138, H - 52, 15, '#fff', 'center'); }
  else txt(c, '— grab a ? box —', 110, H - 52, 15, '#cfd8dc', 'center', 700);
  panel(c, W - 232, H - 118, 220, 106);
  txt(c, `${Math.round(p.speedo * 0.32)} km/h`, W - 122, H - 88, 34, p.boost > 0 ? '#ff9800' : '#fff', 'center');
  txt(c, p.boost > 0 ? '🔥 BOOST!' : p.drift > 0.1 ? '💨 DRIFTING…' : 'DRIFT BOOST', W - 122, H - 56, 15, '#ffe0b2', 'center', 800);
  c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, W - 212, H - 40, 180, 14, 7); c.fill();
  c.fillStyle = p.drift > 0.9 ? '#40c4ff' : '#ffd54f'; rr(c, W - 212, H - 40, 180 * Math.min(1, p.drift / 1.1), 14, 7); c.fill();
  if (st.banner && st.time < st.bannerUntil) {
    panel(c, W / 2 - 260, 92, 520, 74, 'rgba(230,81,0,.94)');
    txt(c, st.banner, W / 2, 130, 40, '#fff', 'center');
  }
  if (st.countdown > 0) txt(c, st.countdown > 0.4 ? String(Math.ceil(st.countdown)) : 'GO! 🏁', W / 2, H / 2 - 60, 110, '#ffee58', 'center');
}
function backdrop(c, W, H, trackIdx = 0) {
  const def = TRACKS[trackIdx];
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, def.sky); g.addColorStop(0.55, def.ground); g.addColorStop(1, def.ground2);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(W - 130, 92, 52, 0, TAU); c.fill();
  c.fillStyle = '#fff59d'; c.beginPath(); c.arc(W - 130, 92, 42, 0, TAU); c.fill();
}
export function drawMenu(c, W, H, st) {
  backdrop(c, W, H, 0);
  // chequer strip
  for (let i = 0; i < 40; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#212121' : '#fff'; c.fillRect(i * 32, H - 64 + j * 32, 32, 32); }
  txt(c, '🥭 MANGO DRIFT', W / 2, 104, 86, '#fff', 'center');
  txt(c, 'GRAND PRIX 🏁', W / 2, 182, 86, '#ffee58', 'center');
  txt(c, '8 fruit karts · 6 tracks · drift boosts · item boxes · 3 laps', W / 2, 240, 27, '#fff', 'center', 800);
  KARTS.forEach((k, i) => { c.save(); c.translate(150 + i * 142, 348 + Math.sin(st.time * 3 + i) * 7); c.rotate(Math.sin(st.time * 2 + i) * 0.08); drawFruitKart(c, k, 1.55, st.time); c.restore(); txt(c, k.name, 150 + i * 142, 416, 16, '#fff', 'center'); });
  panel(c, W / 2 - 300, 452, 600, 150, 'rgba(24,32,24,.85)');
  txt(c, '▶  CLICK / TAP TO RACE', W / 2, 492, 36, '#ffee58', 'center');
  txt(c, 'Arrows / WASD drive · SPACE drift · E item · M mute', W / 2, 536, 20, '#fff', 'center', 700);
  txt(c, 'Touch buttons on phone · finish 1st of 8 to lift the cup 🏆', W / 2, 570, 20, '#b9f6ca', 'center', 700);
}
export function drawKartSelect(c, W, H, st) {
  backdrop(c, W, H, 2);
  txt(c, '🍓 CHOOSE YOUR FRUIT KART', W / 2, 58, 46, '#fff', 'center');
  txt(c, 'Click a kart (or ← → + ENTER) — every kart drifts differently', W / 2, 102, 21, '#fff', 'center', 700);
  KARTS.forEach((k, i) => {
    const x = 70 + (i % 4) * 292, y = 132 + Math.floor(i / 4) * 268, sel = i === st.selKart;
    panel(c, x, y, 272, 248, sel ? 'rgba(255,143,0,.95)' : 'rgba(24,32,24,.85)');
    c.save(); c.translate(x + 136, y + 78); drawFruitKart(c, k, 1.7, st.time + i); c.restore();
    txt(c, k.name, x + 136, y + 140, 25, '#fff', 'center');
    txt(c, k.driver, x + 136, y + 166, 16, '#ffe0b2', 'center', 700);
    [['SPD', k.speed], ['GRP', k.grip], ['BST', k.boost]].forEach(([label, v], j) => {
      const by = y + 192 + j * 19;
      txt(c, label, x + 22, by, 13, '#fff', 'left', 800);
      c.fillStyle = 'rgba(255,255,255,.3)'; rr(c, x + 66, by - 6, 180, 12, 6); c.fill();
      c.fillStyle = ['#ff5252', '#69f0ae', '#40c4ff'][j]; rr(c, x + 66, by - 6, 18 * v, 12, 6); c.fill();
    });
  });
}
export function drawTrackSelect(c, W, H, st) {
  backdrop(c, W, H, st.selTrack);
  txt(c, '🗺️ CHOOSE YOUR TRACK', W / 2, 58, 46, '#fff', 'center');
  txt(c, `${KARTS[st.selKart].name} ready · 3 laps · 8 racers · item boxes on every straight`, W / 2, 102, 21, '#fff', 'center', 700);
  TRACKS.forEach((def, i) => {
    const x = 70 + (i % 3) * 392, y = 132 + Math.floor(i / 3) * 268, sel = i === st.selTrack, locked = i > st.unlocked && !st.demo;
    panel(c, x, y, 372, 248, sel ? 'rgba(255,143,0,.95)' : 'rgba(24,32,24,.85)');
    // mini track outline
    const cx = x + 186, cy = y + 96, sc = 0.105;
    c.beginPath(); def.pts.forEach(([px, py], j) => j ? c.lineTo(cx + px * sc, cy + py * sc) : c.moveTo(cx + px * sc, cy + py * sc)); c.closePath();
    c.lineWidth = 17; c.strokeStyle = def.kerb; c.lineJoin = 'round'; c.stroke();
    c.lineWidth = 12; c.strokeStyle = def.road; c.stroke();
    c.setLineDash([8, 7]); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([]);
    txt(c, `${i + 1}. ${def.name}`, cx, y + 192, 24, '#fff', 'center');
    txt(c, locked ? `🔒 Win ${TROPHIES[i - 1]} to unlock` : `${def.sub} · ${TROPHIES[i]}`, cx, y + 222, 16, '#ffe0b2', 'center', 700);
  });
}
export function drawResults(c, W, H, st) {
  backdrop(c, W, H, st.trackIdx);
  const order = standings(st.racers), pos = order.indexOf(st.player) + 1;
  txt(c, pos === 1 ? '🏆 YOU WIN THE CUP!' : `🏁 FINISHED ${pos}${['st', 'nd', 'rd'][pos - 1] || 'th'} OF 8`, W / 2, 72, 56, pos === 1 ? '#ffee58' : '#fff', 'center');
  txt(c, `${st.track.def.name} · ${TROPHIES[st.trackIdx]} · time ${fmt(st.time)}${st.player.bestLap ? ` · best lap ${fmt(st.player.bestLap)}` : ''}`, W / 2, 122, 22, '#fff', 'center', 700);
  // podium top 3
  [1, 0, 2].forEach((rank, col) => {
    const r = order[rank], x = W / 2 + (col - 1) * 250, baseY = 470, hgt = [150, 210, 110][col];
    c.fillStyle = ['#cfd8dc', '#ffd54f', '#ffab91'][col]; rr(c, x - 105, baseY - hgt, 210, hgt, 12); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.stroke();
    txt(c, String(rank + 1), x, baseY - hgt / 2, 64, '#4e342e', 'center');
    c.save(); c.translate(x, baseY - hgt - 58); drawFruitKart(c, r, 1.6, st.time); c.restore();
    txt(c, r.kart.name + (r.isPlayer ? ' (YOU)' : ''), x, baseY - hgt - 118, 20, '#fff', 'center');
  });
  panel(c, W / 2 - 330, 492, 660, 132, 'rgba(24,32,24,.88)');
  order.forEach((r, i) => txt(c, `${i + 1}. ${r.kart.name}${r.isPlayer ? ' ★' : ''}`, W / 2 - 300 + (i % 4) * 165, 526 + Math.floor(i / 4) * 38, 19, r.isPlayer ? '#ffee58' : '#fff'));
  txt(c, 'ENTER / TAP — race again · T — track select', W / 2, 598, 19, '#b9f6ca', 'center', 800);
}
export { ITEMS };
