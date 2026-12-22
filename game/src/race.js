// Track spline, kart physics, AI rivals, items, laps and positions.
import { KARTS, ITEMS } from './data.js';

export function buildTrack(def) {
  const pts = def.pts, n = pts.length, samples = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let j = 0; j < 24; j++) {
      const t = j / 24, t2 = t * t, t3 = t2 * t;
      samples.push({
        x: 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        y: 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      });
    }
  }
  let length = 0;
  samples.forEach((s, i) => { const q = samples[(i + 1) % samples.length]; s.dx = q.x - s.x; s.dy = q.y - s.y; const d = Math.hypot(s.dx, s.dy) || 1; s.nx = -s.dy / d; s.ny = s.dx / d; s.ang = Math.atan2(s.dy, s.dx); length += d; s.dist = length; });
  return { def, samples, length, width: def.width };
}
export function nearestIndex(track, x, y, hint) {
  const s = track.samples, N = s.length; let best = hint, bd = 1e18;
  for (let k = -40; k <= 40; k++) { const i = (hint + k + N) % N, d = (s[i].x - x) ** 2 + (s[i].y - y) ** 2; if (d < bd) { bd = d; best = i; } }
  return best;
}
export function makeRacer(kartIdx, slot, track, isPlayer) {
  const back = 60 + Math.floor(slot / 2) * 95, side = (slot % 2 ? 1 : -1) * track.width * 0.24;
  const N = track.samples.length, idx = ((N - Math.round(back / track.length * N)) % N + N) % N, s = track.samples[idx];
  return {
    kart: KARTS[kartIdx], kartIdx, isPlayer, x: s.x + s.nx * side, y: s.y + s.ny * side,
    ang: s.ang, vx: 0, vy: 0, idx, progress: -back, lap: 1, finished: false, finishTime: 0,
    drift: 0, driftDir: 0, boost: 0, spin: 0, shield: 0, star: 0, item: null, itemTimer: 0,
    aiSkill: 0.80 + ((kartIdx * 37) % 10) * 0.013, aiOffset: ((kartIdx * 53) % 7 - 3) * 22,
    wobble: kartIdx * 1.7, offroad: false, speedo: 0, bestLap: 0, lapStart: 0,
  };
}
export function makeItemBoxes(track) {
  const boxes = [], N = track.samples.length;
  for (let k = 0; k < 12; k++) {
    const idx = Math.floor((k + 0.5) / 12 * N), s = track.samples[idx];
    [-0.28, 0, 0.28].forEach((f, j) => boxes.push({ x: s.x + s.nx * track.width * f, y: s.y + s.ny * track.width * f, taken: 0, phase: k + j }));
  }
  return boxes;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function stepRacer(r, input, track, dt, race) {
  const k = r.kart, maxSpeed = 430 + k.speed * 16 + (r.boost > 0 ? 240 : 0) + (r.star > 0 ? 150 : 0);
  r.boost = Math.max(0, r.boost - dt); r.shield = Math.max(0, r.shield - dt); r.star = Math.max(0, r.star - dt);
  if (r.spin > 0) { r.spin -= dt; r.ang += dt * 11; r.vx *= 0.94; r.vy *= 0.94; }
  else {
    const steer = clamp(input.steer, -1, 1);
    const spd = Math.hypot(r.vx, r.vy);
    const drifting = input.drift && steer !== 0 && spd > 190;
    if (drifting) { if (!r.driftDir) r.driftDir = Math.sign(steer); r.drift += dt; }
    else {
      if (r.drift > 0.55) { r.boost = Math.min(1.6, 0.45 + r.drift * 0.55) * (0.7 + k.boost * 0.05); race.events.push({ type: 'boost', r }); }
      r.drift = 0; r.driftDir = 0;
    }
    const turn = (1.55 + k.grip * 0.075) * (drifting ? 1.45 : 1) * clamp(spd / 260, 0.25, 1);
    r.ang += steer * turn * dt * (input.reverse && spd < 60 ? -1 : 1);
    const fx = Math.cos(r.ang), fy = Math.sin(r.ang);
    const accel = input.gas ? 520 + k.speed * 22 : 0;
    r.vx += fx * accel * dt; r.vy += fy * accel * dt;
    if (input.reverse) { r.vx -= fx * 300 * dt; r.vy -= fy * 300 * dt; }
    if (r.boost > 0 || r.star > 0) { r.vx += fx * 780 * dt; r.vy += fy * 780 * dt; }
    // Grip: kill sideways velocity (less while drifting, so the kart slides).
    const fwd = r.vx * fx + r.vy * fy, sideX = r.vx - fx * fwd, sideY = r.vy - fy * fwd;
    const gripKeep = Math.exp(-dt * (drifting ? 1.6 : 5.5 + k.grip * 0.45));
    r.vx = fx * fwd + sideX * gripKeep; r.vy = fy * fwd + sideY * gripKeep;
  }
  const drag = r.offroad ? 1.5 : 0.32;
  r.vx *= Math.exp(-drag * dt); r.vy *= Math.exp(-drag * dt);
  const spd2 = Math.hypot(r.vx, r.vy), cap = r.offroad ? maxSpeed * 0.55 : maxSpeed;
  if (spd2 > cap) { r.vx *= cap / spd2; r.vy *= cap / spd2; }
  r.x += r.vx * dt; r.y += r.vy * dt; r.speedo = Math.hypot(r.vx, r.vy);
  const prevIdx = r.idx; r.idx = nearestIndex(track, r.x, r.y, r.idx);
  const N = track.samples.length; let dIdx = r.idx - prevIdx;
  if (dIdx > N / 2) dIdx -= N; if (dIdx < -N / 2) dIdx += N;
  r.progress += dIdx / N * track.length;
  const s = track.samples[r.idx];
  r.offroad = Math.hypot(r.x - s.x, r.y - s.y) > track.width / 2;
  const newLap = Math.floor(r.progress / track.length) + 1;
  if (newLap > r.lap && !r.finished) {
    const lt = race.time - r.lapStart; r.lapStart = race.time;
    if (r.lap >= 1 && lt > 5 && (!r.bestLap || lt < r.bestLap)) r.bestLap = lt;
    r.lap = newLap; race.events.push({ type: 'lap', r });
    if (r.lap > 3) { r.finished = true; r.finishTime = race.time; race.events.push({ type: 'finish', r }); }
  }
}
export function aiInput(r, track, race, playerProgress) {
  const N = track.samples.length, look = Math.floor(N * (0.028 + r.speedo / 26000));
  const s = track.samples[(r.idx + look) % N];
  const off = r.aiOffset + Math.sin(race.time * 0.7 + r.wobble) * 26;
  const tx = s.x + s.nx * off, ty = s.y + s.ny * off;
  let da = Math.atan2(ty - r.y, tx - r.x) - r.ang;
  while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const rubber = clamp((playerProgress - r.progress) / 2600, -0.06, 0.09);
  const target = (0.9 + Math.cos(Math.min(Math.abs(da), 1.2)) * 0.1) * (r.aiSkill + rubber);
  return { steer: clamp(da * 2.4, -1, 1), gas: r.speedo < 640 * target, reverse: false, drift: Math.abs(da) > 0.62 && r.speedo > 330 };
}
export function useItem(r, race) {
  if (!r.item) return null;
  const item = r.item; r.item = null;
  if (item.id === 'banana') race.peels.push({ x: r.x - Math.cos(r.ang) * 46, y: r.y - Math.sin(r.ang) * 46, born: race.time, owner: r });
  if (item.id === 'chili') r.boost = 1.5;
  if (item.id === 'leaf') r.shield = 9;
  if (item.id === 'star') r.star = 5;
  return item;
}
export function rollItem(position) { // comebacks: trailing racers roll stronger items
  const pool = position <= 2 ? [0, 0, 1, 2] : position <= 5 ? [0, 1, 1, 2, 3] : [1, 2, 3, 3];
  return ITEMS[pool[Math.floor(Math.random() * pool.length)]];
}
export function standings(racers) {
  return [...racers].sort((a, b) => (b.finished - a.finished) || (a.finished && b.finished ? a.finishTime - b.finishTime : b.progress - a.progress));
}
