// MANGO DRIFT GRAND PRIX — screens, input (keyboard/mouse/touch), race loop.
import { KARTS, TRACKS } from './data.js';
import { buildTrack, makeRacer, makeItemBoxes, stepRacer, aiInput, useItem, rollItem, standings } from './race.js';
import { drawRace, drawMenu, drawKartSelect, drawTrackSelect, drawResults } from './render.js';
import { initAudio, setEngine, sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game'), c = canvas.getContext('2d');
const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const st = {
  screen: 'menu', time: 0, selKart: 0, selTrack: 0, trackIdx: 0,
  unlocked: Number(localStorage.getItem('mango-unlocked') || 0),
  demo: params.has('demo'), track: null, racers: [], player: null,
  boxes: [], peels: [], skids: [], particles: [], events: [],
  cam: { x: 0, y: 0, z: 0.92 }, countdown: 0, banner: '', bannerUntil: 0, raceOver: 0,
};
const keys = {};
addEventListener('keydown', (e) => {
  keys[e.code] = true; initAudio();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyM') sfx.click(), toggleMute();
  if (e.code === 'KeyE' && st.screen === 'race') fireItem();
  if (st.screen === 'menu' && (e.code === 'Enter' || e.code === 'Space')) { st.screen = 'karts'; sfx.click(); }
  else if (st.screen === 'karts') {
    if (e.code === 'ArrowRight') st.selKart = (st.selKart + 1) % 8;
    if (e.code === 'ArrowLeft') st.selKart = (st.selKart + 7) % 8;
    if (e.code === 'Enter') { st.screen = 'tracks'; sfx.click(); }
  } else if (st.screen === 'tracks') {
    if (e.code === 'ArrowRight') st.selTrack = Math.min(5, st.selTrack + 1);
    if (e.code === 'ArrowLeft') st.selTrack = Math.max(0, st.selTrack - 1);
    if (e.code === 'Enter' && (st.selTrack <= st.unlocked || st.demo)) startRace(st.selTrack);
  } else if (st.screen === 'results') {
    if (e.code === 'Enter') startRace(st.trackIdx);
    if (e.code === 'KeyT') st.screen = 'tracks';
  }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
// Touch buttons (shown on small screens / touch devices via CSS class).
const touch = { left: false, right: false, gas: false, drift: false, item: false };
document.querySelectorAll('[data-touch]').forEach((btn) => {
  const name = btn.dataset.touch;
  const on = (e) => { e.preventDefault(); initAudio(); touch[name] = true; if (name === 'item' && st.screen === 'race') fireItem(); };
  const off = (e) => { e.preventDefault(); touch[name] = false; };
  btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off);
  btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
});
if ('ontouchstart' in window) document.body.classList.add('touch');
canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  if (st.screen === 'menu') { st.screen = 'karts'; sfx.click(); }
  else if (st.screen === 'karts') {
    const i = Math.floor((x - 70) / 292) + Math.floor((y - 132) / 268) * 4;
    if (i >= 0 && i < 8 && x > 70 && y > 132) { if (st.selKart === i) { st.screen = 'tracks'; } st.selKart = i; sfx.click(); }
  } else if (st.screen === 'tracks') {
    const i = Math.floor((x - 70) / 392) + Math.floor((y - 132) / 268) * 3;
    if (i >= 0 && i < 6 && x > 70 && y > 132 && (i <= st.unlocked || st.demo)) { if (st.selTrack === i) startRace(i); st.selTrack = i; sfx.click(); }
  } else if (st.screen === 'results') startRace(st.trackIdx);
});
function fireItem() {
  const item = useItem(st.player, st);
  if (!item) return;
  st.banner = `${item.icon} ${item.name}!`; st.bannerUntil = st.time + 1.4;
  if (item.id === 'chili' || item.id === 'star') sfx.boost(); else if (item.id === 'leaf') sfx.shield(); else sfx.click();
}
export function startRace(trackIdx) {
  st.trackIdx = trackIdx; st.selTrack = trackIdx;
  st.track = buildTrack(TRACKS[trackIdx]);
  const order = KARTS.map((_, i) => i).filter((i) => i !== st.selKart);
  st.racers = [];
  // Player starts 4th on the grid; rivals fill the other slots.
  let ai = 0;
  for (let slot = 0; slot < 8; slot++) {
    const isPlayer = slot === 3;
    st.racers.push(makeRacer(isPlayer ? st.selKart : order[ai++], slot, st.track, isPlayer));
  }
  st.player = st.racers.find((r) => r.isPlayer);
  st.boxes = makeItemBoxes(st.track); st.peels = []; st.skids = []; st.particles = []; st.events = [];
  st.time = 0; st.countdown = 3.2; st.raceOver = 0; st.screen = 'race';
  st.banner = `🏁 ${TRACKS[trackIdx].name} — 3 LAPS!`; st.bannerUntil = 3.4;
  st.cam.x = st.player.x; st.cam.y = st.player.y;
}
function playerInput() {
  if (st.demo) return aiInput(st.player, st.track, st, st.player.progress);
  return {
    steer: (keys.ArrowLeft || keys.KeyA || touch.left ? -1 : 0) + (keys.ArrowRight || keys.KeyD || touch.right ? 1 : 0),
    gas: !!(keys.ArrowUp || keys.KeyW || touch.gas),
    reverse: !!(keys.ArrowDown || keys.KeyS),
    drift: !!(keys.Space || keys.ShiftLeft || touch.drift),
  };
}
function burst(x, y, color, n = 14) {
  for (let i = 0; i < n; i++) st.particles.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, life: 0.7, r: 4 + Math.random() * 5, color });
}
function updateRace(dt) {
  if (st.countdown > 0) {
    const before = Math.ceil(st.countdown); st.countdown -= dt;
    if (Math.ceil(st.countdown) !== before && st.countdown > 0) sfx.count(false);
    if (st.countdown <= 0) { sfx.count(true); st.banner = 'GO! 🏁'; st.bannerUntil = st.time + 1.1; }
    return;
  }
  st.time += dt; st.events = [];
  const order = standings(st.racers);
  st.racers.forEach((r) => {
    const input = r.isPlayer ? playerInput() : aiInput(r, st.track, st, st.player.progress);
    stepRacer(r, input, st.track, dt, st);
    if (r.drift > 0.1 && Math.random() < 0.7) st.skids.push({ x: r.x - Math.cos(r.ang) * 26, y: r.y - Math.sin(r.ang) * 26, a: 0.35 });
    // item boxes
    if (!r.item) for (const b of st.boxes) {
      if (b.taken <= st.time && (b.x - r.x) ** 2 + (b.y - r.y) ** 2 < 42 ** 2) {
        b.taken = st.time + 6; r.item = rollItem(order.indexOf(r) + 1); r.itemTimer = 1.2 + Math.random() * 2.5;
        burst(b.x, b.y, '#ffd54f', 10);
        if (r.isPlayer) { sfx.pickup(); st.banner = `${r.item.icon} ${r.item.name} — press E!`; st.bannerUntil = st.time + 1.5; }
        break;
      }
    }
    if (!r.isPlayer && r.item) { r.itemTimer -= dt; if (r.itemTimer <= 0) useItem(r, st); }
    if (st.demo && r.isPlayer && r.item) { r.itemTimer -= dt; if (r.itemTimer <= 0) fireItem(); }
    // banana peels: spin exactly once (shield/star block it)
    for (const p of st.peels) {
      if (st.time - p.born > 0.8 && (p.x - r.x) ** 2 + (p.y - r.y) ** 2 < 40 ** 2) {
        p.born = -999;
        if (r.shield > 0) { r.shield = 0; burst(r.x, r.y, '#69f0ae'); if (r.isPlayer) { st.banner = '🍃 SHIELD BLOCKED IT!'; st.bannerUntil = st.time + 1.4; sfx.shield(); } }
        else if (r.star <= 0 && r.spin <= 0) { r.spin = 1.1; burst(r.x, r.y, '#ffee58'); if (r.isPlayer) { st.banner = '🍌 YOU SPUN OUT!'; st.bannerUntil = st.time + 1.4; sfx.spin(); } }
      }
    }
  });
  st.peels = st.peels.filter((p) => st.time - p.born < 25 && p.born > -100);
  // kart-vs-kart soft bumps
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const a = st.racers[i], b = st.racers[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
    if (d2 > 0 && d2 < 62 ** 2) { const d = Math.sqrt(d2), push = (62 - d) / d * 0.5; a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push; }
  }
  st.events.forEach((ev) => {
    if (ev.r.isPlayer && ev.type === 'boost') sfx.boost();
    if (ev.r.isPlayer && ev.type === 'lap' && ev.r.lap <= 3) { sfx.lap(); st.banner = ev.r.lap === 3 ? '🏁 FINAL LAP!' : `LAP ${ev.r.lap}/3`; st.bannerUntil = st.time + 1.6; }
    if (ev.r.isPlayer && ev.type === 'finish') { sfx.win(); burst(ev.r.x, ev.r.y, '#ffd54f', 40); }
  });
  st.skids = st.skids.slice(-260);
  st.particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.4; });
  st.particles = st.particles.filter((p) => p.life > 0);
  // camera follows player, slight look-ahead
  const tx = st.player.x + st.player.vx * 0.22, ty = st.player.y + st.player.vy * 0.22;
  st.cam.x += (tx - st.cam.x) * Math.min(1, dt * 5); st.cam.y += (ty - st.cam.y) * Math.min(1, dt * 5);
  setEngine(Math.min(1, st.player.speedo / 700), st.player.drift > 0.1);
  if (st.player.finished) {
    st.raceOver += dt;
    if (st.raceOver > 2.2 && st.screen === 'race') {
      const pos = standings(st.racers).indexOf(st.player) + 1;
      if (pos === 1 && st.trackIdx >= st.unlocked && st.unlocked < 5) { st.unlocked = st.trackIdx + 1; localStorage.setItem('mango-unlocked', String(st.unlocked)); }
      st.screen = 'results'; setEngine(0, false);
    }
  }
}
// Demo / screenshot staging: real race logic, pre-rolled to a hot mid-race state.
function stageDemo(shot) {
  st.demo = true;
  if (shot === 'menu') { st.screen = 'menu'; return; }
  if (shot === 'karts') { st.screen = 'karts'; st.selKart = 0; return; }
  if (shot === 'tracks') { st.screen = 'tracks'; st.unlocked = 5; return; }
  const trackIdx = shot === 'night' ? 1 : shot === 'results' ? 0 : 0;
  startRace(trackIdx); st.countdown = 0;
  const steps = shot === 'results' ? 60 * 95 : 60 * 26;
  for (let i = 0; i < steps && st.screen === 'race'; i++) updateRace(1 / 60);
  if (shot === 'cover' || shot === 'night') {
    // Cluster rivals around the player, lap 2, boost lit, item in hand.
    st.player.lap = 2; st.player.boost = 1.2; st.player.drift = 0.95;
    st.player.item = { id: 'chili', name: 'CHILI TURBO', icon: '🌶️' };
    st.banner = '💨 DRIFT BOOST!'; st.bannerUntil = st.time + 99;
    const rivals = st.racers.filter((r) => !r.isPlayer);
    const N = st.track.samples.length;
    rivals.forEach((r, i) => {
      const ahead = [14, -10, -22, 26, -36, -50, 40][i];
      const smp = st.track.samples[((st.player.idx + ahead) % N + N) % N];
      const lat = [-0.26, 0.3, -0.3, 0.22, 0.05, -0.18, -0.3][i] * st.track.width;
      r.x = smp.x + smp.nx * lat; r.y = smp.y + smp.ny * lat;
      r.ang = smp.ang + (i % 2 ? 0.14 : -0.1); r.idx = ((st.player.idx + ahead) % N + N) % N;
      r.progress = st.player.progress + (i === 0 ? 90 : -60 - i * 55); r.lap = 2;
      r.shield = 0; r.star = 0; r.spin = 0; r.boost = i === 1 ? 0.9 : 0; r.drift = i === 2 ? 0.8 : 0;
    });
    st.player.shield = 0; st.player.star = 0; st.player.spin = 0;
    st.peels.push({ x: st.player.x + Math.cos(st.player.ang + 0.4) * 210, y: st.player.y + Math.sin(st.player.ang + 0.4) * 210, born: st.time, owner: null });
    st.cam.x = st.player.x; st.cam.y = st.player.y;
  }
  if (shot === 'results') { st.screen = 'results'; }
}
if (params.has('shot')) stageDemo(params.get('shot'));
else if (st.demo) stageDemo('cover');
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (st.screen === 'race' && !params.has('shot')) updateRace(dt);
  else st.time += dt * 0.001; // gentle menu animation clock (race time untouched in shots)
  if (st.screen === 'menu') drawMenu(c, W, H, st);
  else if (st.screen === 'karts') drawKartSelect(c, W, H, st);
  else if (st.screen === 'tracks') drawTrackSelect(c, W, H, st);
  else if (st.screen === 'results') drawResults(c, W, H, st);
  else drawRace(c, W, H, st);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__mango = st; // headless test hook
