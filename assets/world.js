/* A toy world on one long road. Scroll position decides where the car is; everything else runs on its own clock.
   Every pose is a pure function of (time, progress), so any moment can be rendered on demand. */
import * as T from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { Font } from './FontLoader.js';
import bold from './bold.typeface.js';
import { TextGeometry } from './TextGeometry.js';

const film = document.getElementById('film'), stage = document.getElementById('stage'), caps = [...film.querySelectorAll('.cap')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!window.__film });
r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(); scene.background = new T.Color('#ffb1cb');
const font = new Font(bold);
stage.prepend(r.domElement);

const K = { wine: '#5b0c36', cream: '#fff3e2', orange: '#ff5a1f', yellow: '#ffc928', blue: '#2f55ff', white: '#ffffff', red: '#d3142f', green: '#13a06f', pink: '#ff9dc0', skin: '#cd8c62', skin2: '#b97850', hair: '#19151a' };
const BG = ['#ffb1cb', '#7fa2ff', '#ff9a5c', '#ffd34d', '#66d3b4', '#e3b6ff', '#ff8278'].map(c => new T.Color(c)), GAP = 32, N = BG.length;

/* ---------- helpers ---------- */
let G = scene; const cache = {};
const mat = c => c.isMaterial ? c : cache[c] ||= new T.MeshStandardMaterial({ color: c, roughness: .55 });
const add = (g, c, p = [0, 0, 0]) => { const m = new T.Mesh(g, mat(c)); m.position.set(...p); m.castShadow = m.receiveShadow = true; G.add(m); return m; };
const box = (x, y, z, w, h, d, c, R = .12) => add(new RoundedBoxGeometry(w, h, d, 4, Math.min(R, w / 2.1, h / 2.1, d / 2.1)), c, [x, y + h / 2, z]);
const cyl = (x, y, z, R, h, c, R2 = R) => add(new T.CylinderGeometry(R2, R, h, 36), c, [x, y + h / 2, z]);
const ball = (x, y, z, R, c, s) => { const m = add(new T.SphereGeometry(R, 30, 22), c, [x, y, z]); if (s) m.scale.set(...s); return m; };
const group = (parent, p = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...p); (parent || scene).add(g); G = g; return g; };
const text = (s, q, c, p, depth = .06, bevel = 0) => { const g = new TextGeometry(s, { font, size: q, height: depth, curveSegments: 8, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4 }); g.computeBoundingBox(); g.translate(-(g.boundingBox.max.x + g.boundingBox.min.x) / 2, 0, 0); return add(g, c, p); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, bounce = (t, s = 1) => Math.abs(Math.sin(t * s));
const spots = BG.map((_, i) => ({ g: group(null, [i * GAP, 0, 0]), tick: () => {} })), at = i => { G = spots[i].g; return spots[i]; };

/* ---------- light, road ---------- */
scene.add(new T.HemisphereLight('#ffffff', '#ffb9c9', 2)); const sun = new T.DirectionalLight('#fff2dd', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .03; sun.shadow.bias = -.0004;
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 90 }); scene.add(sun, sun.target);
const ground = new T.Mesh(new T.PlaneGeometry(900, 300), new T.ShadowMaterial({ opacity: .2, color: '#5b0030' })); ground.rotation.x = -Math.PI / 2; ground.position.x = 100; ground.receiveShadow = true; scene.add(ground);
G = scene; box((N - 1) * GAP / 2, 0, 0, N * GAP + 60, .16, 4.4, K.wine, .06);
{ const m = new T.InstancedMesh(new T.BoxGeometry(1.1, .02, .16), mat(K.cream), 90), q = new T.Matrix4(); for (let i = 0; i < 90; i++) { q.setPosition(-30 + i * 3, .175, 0); m.setMatrixAt(i, q); } m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }

/* ---------- 0. the name, in letters as big as houses ---------- */
{ const s = at(0), C = [K.orange, K.blue, K.cream, K.wine, K.yellow, K.white, K.red], L = [...'PRATEEK'].map((c, i) => text(c, 3.9, C[i], [-10.6 + i * 3.55, .25, -5.6], 1.5, .16));
  s.tick = t => L.forEach((m, i) => { const k = Math.max(0, Math.sin(t * 2.4 - i * .55)) ** 3; m.position.y = .25 + k * 1.3; m.rotation.z = Math.sin(t * 2.4 - i * .55) * .05; m.scale.y = 1 + (k > 0 ? k * .06 : 0); }); }

/* ---------- 1. the library: a crane fetches the one page that proves the answer ---------- */
{ const s = at(1); box(0, 0, -6.6, 15, 9.4, 2.4, K.cream, .3); box(0, .7, -5.5, 13.8, 7.9, .5, K.wine, .08); const C = [K.orange, K.blue, K.white, K.red, K.pink, K.green];
  const books = []; for (let y = 0; y < 5; y++) { box(0, .75 + y * 1.55, -5.1, 13.6, .12, 1, K.cream, .03); let x = -6.6; for (let i = 0; x < 6.4; i++) { const w = .28 + ((i * 37 + y * 53) % 5) * .07, h = .9 + ((i * 17 + y * 29) % 4) * .12; books.push(box(x + w / 2, .87 + y * 1.55, -5.1, w - .03, h, .75, C[(i * 5 + y * 3) % 6], .03)); x += w; } }
  for (const x of [-7.1, 7.1]) box(x, 0, -3.6, .3, 9.3, .3, K.blue, .06); box(0, 9.1, -3.6, 14.6, .35, .5, K.blue, .08);
  const rail = group(s.g); box(0, 0, -3.6, .3, 9, .25, K.yellow, .06); const claw = group(rail); box(0, -.3, -3.6, 1.3, .6, .8, K.wine, .1); box(-.45, -1, -3.75, .12, .8, .3, K.wine, .03); box(.45, -1, -3.75, .12, .8, .3, K.wine, .03);
  const page = group(rail); box(0, 0, -3.55, 1.5, 1.05, .16, K.yellow, .05); text('SOURCE', .24, K.wine, [0, .4, -3.46], .03); const stops = [[-4.6, 6.2], [3.4, 3.2], [-1.2, 7.7], [5, 4.8], [-3, 1.8]];
  s.tick = t => { const k = t / 2.6, i = Math.floor(k), f = k - i, a = stops[((i - 1) % 5 + 5) % 5], b = stops[(i % 5 + 5) % 5], m = sm(f / .5); rail.position.x = a[0] + (b[0] - a[0]) * m; claw.position.y = a[1] + (b[1] - a[1]) * m + 1; page.position.y = claw.position.y - 1.5; const pop = sm((f - .5) / .12) * (1 - sm((f - .92) / .08)); page.scale.setScalar(Math.max(.001, pop * (1 + .18 * Math.sin(clamp((f - .5) / .25) * Math.PI)))); page.position.z = pop * .5; books.forEach((o, j) => o.position.z = -5.1 + Math.max(0, Math.sin(t * 3 - j * .13)) ** 24 * .35); }; }

/* ---------- 2. the checkpoint: broken configs get thrown in the bin ---------- */
{ const s = at(2); box(0, .9, -5.4, 17, .4, 2.6, K.wine, .1); for (const x of [-7.6, -3, 3, 7.6]) box(x, 0, -5.4, .4, 1, 2, K.wine, .05); const rollers = [...Array(17)].map((_, i) => { const m = cyl(-8 + i, .1, -5.4, .17, 2.3, '#8c2a5c'); m.rotation.x = Math.PI / 2; m.position.y = 1.28; return m; });
  box(0, .3, -7.9, 4.4, 7, 2, K.cream, .3); box(0, 5.1, -5.6, 4.4, 2.2, 4.4, K.cream, .3); for (const x of [-1.9, 1.9]) box(x, 0, -3.75, .5, 5.5, .5, K.cream, .08); text('CHECK', .82, K.wine, [0, 5.75, -3.38], .08); const lamp = ball(0, 7.75, -5.6, .55, new T.MeshStandardMaterial({ color: K.green, emissive: K.green, emissiveIntensity: .5 }));
  const beam = add(new T.BoxGeometry(.12, 3.6, 2.4), new T.MeshBasicMaterial({ color: K.yellow, transparent: true, opacity: .45 }), [0, 3.2, -5.4]); beam.castShadow = false;
  cyl(3.9, .16, -2.9, 1, 1.9, K.wine, 1.3); const arm = group(s.g, [2.9, 2.5, -7.1]); const fist = box(0, -.45, 1.0, .9, .9, .7, K.red, .2); box(0, -.12, 0, .25, .25, 1.9, K.wine, .05);
  const Q = [...Array(7)].map((_, i) => { const g = group(s.g), bad = i % 3 === 1, body = box(0, -.6, 0, 1.2, 1.2, 1.2, bad ? K.red : K.white, .14); const m = text(bad ? 'X' : '{ }', bad ? .62 : .5, bad ? K.white : K.wine, [0, -.25, .61], .03); return { g, bad }; });
  s.tick = t => { let hit = 0, now = 0; Q.forEach((q, i) => { const L = 17.5, x = ((t * 2.1 + i * 2.5) % L + L) % L - 8.7; q.g.rotation.set(0, 0, 0); q.g.position.set(x, 2.05, -5.4); q.g.scale.setScalar(clamp((x + 8.7) / .5) * clamp((8.8 - x) / .5)); if (Math.abs(x) < 1) now = q.bad ? 2 : 1; if (q.bad && x > 2.6) { const f = (x - 2.6) / 2.1; if (f < 1) { q.g.position.set(2.7 + f * 1.2, 2.05 + Math.sin(f * Math.PI) * 3.4 - f * .4, -5.4 + f * 2.5); q.g.rotation.set(f * 5, 0, -f * 4); q.g.scale.setScalar(1 - f * .25); } else q.g.scale.setScalar(.001); hit = Math.max(hit, 1 - Math.abs(f - .06) / .22); } });
    arm.position.z = -7.1 + clamp(hit) * 1.3; lamp.material.color.set(now === 2 ? K.red : K.green); lamp.material.emissive.set(now === 2 ? K.red : K.green); beam.material.opacity = .25 + .3 * bounce(t, 6); rollers.forEach(m => m.rotation.y = t * 6); }; }

/* ---------- 3. the engine: a whole crowd served at the same time ---------- */
{ const s = at(3); box(-3.6, 0, -7, 8.6, 5.6, 4, K.orange, .4); text('vLLM', 1.5, K.cream, [-3.6, 3.5, -4.98], .12); const slots = [...Array(12)].map((_, i) => box(-6.6 + (i % 6) * 1.2, 1 + Math.floor(i / 6) * .95, -4.95, .95, .7, .18, K.yellow, .06)), pist = [0, 1, 2, 3].map(i => { cyl(-6.3 + i * 1.8, 5.5, -7, .62, .8, K.wine); return cyl(-6.3 + i * 1.8, 5.9, -7, .45, 1.7, K.cream); });
  const puffs = [...Array(8)].map(() => ball(0, 0, 0, .55, K.white)); for (let i = 0; i < 3; i++) box(5.2, 0, -3.8 - i * 1.7, 8.2, .8 + i * .9, 1.7, i % 2 ? K.cream : K.pink, .1);
  const C = [K.blue, K.red, K.white, K.green, K.orange, K.wine], S = [K.skin, '#8a5637', '#e3ab82', '#6d4028'], crowd = [...Array(24)].map((_, i) => { const row = i / 8 | 0, g = group(s.g, [1.75 + (i % 8) * .98, .8 + row * .9, -3.8 - row * 1.7]); cyl(0, 0, 0, .36, .85, C[(i * 5 + row) % 6], .24); ball(0, 1.12, 0, .31, S[(i * 3 + row) % 4]); ball(0, 1.24, -.05, .3, K.hair, [1.03, .8, 1]); const card = box(0, 1.65, .1, .5, .4, .08, K.yellow, .04); return { g, card, y: g.position.y }; });
  s.tick = t => { slots.forEach((m, i) => m.material = mat((Math.floor(t * 2.4 + i * 1.7) % 4) ? K.yellow : K.wine)); pist.forEach((m, i) => m.position.y = 6.5 + Math.sin(t * 7 + i * 1.6) * .55); puffs.forEach((m, i) => { const f = ((t * .45 + i / 8) % 1); m.position.set(-6.3 + (i % 4) * 1.8 + f * 1.2, 7.6 + f * 3.6, -7); m.scale.setScalar(Math.sin(f * Math.PI) * 1.15 + .01); });
    crowd.forEach((c, i) => { c.g.position.y = c.y + bounce(t * 4.4 + (i % 5) * .5) * .32; const f = (t * .5 + i * .07) % 1; c.card.scale.setScalar(clamp(f * 7) * clamp((1 - f) * 7) + .001); c.card.position.y = 1.75 + f * .4; }); }; }

/* ---------- 4. the workshop: gears for MiniRAG, a wall of tests turning green ---------- */
{ const s = at(4); const gear = (x, y, R, n, c) => { const g = group(s.g, [x, y, -5.6]); const d = cyl(0, -.5, 0, R, 1, c); d.rotation.x = Math.PI / 2; d.position.set(0, 0, 0); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, m = box(0, 0, 0, .62, .8, 1, c, .08); m.position.set(Math.cos(a) * (R + .25), Math.sin(a) * (R + .25), 0); m.rotation.z = a + Math.PI / 2; } const h = cyl(0, 0, 0, R * .42, 1.15, K.cream); h.rotation.x = Math.PI / 2; h.position.set(0, 0, 0); return g; };
  box(-4.4, 0, -7, 8, .8, 3, K.wine, .15); const a = gear(-6.1, 3.7, 2.1, 12, K.orange), b = gear(-2.45, 5.25, 1.35, 8, K.blue), c = gear(-2.6, 1.95, 1.35, 8, K.yellow); G = s.g; box(-4.4, 6.9, -6.4, 5, 1.3, .4, K.wine, .15); box(-4.4, 0, -6.6, .3, 7.2, .3, K.wine, .05); text('MINIRAG', .74, K.cream, [-4.4, 7.18, -6.18], .06);
  box(4.7, 0, -6.6, 7.2, 7.4, 1.2, K.cream, .3); text('TESTS', .8, K.wine, [4.7, 6.15, -5.96], .06); const tiles = [...Array(20)].map((_, i) => { const g = group(s.g, [2.25 + (i % 5) * 1.22, 5.1 - (i / 5 | 0) * 1.22, -5.85]); box(0, -.5, 0, 1, 1, .2, K.pink, .08); const k = group(g); box(0, -.5, .02, 1, 1, .2, K.green, .08); k.rotation.y = Math.PI; box(-.2, -.27, .1, .17, .4, .08, K.white, .02).rotation.z = .75; box(.1, -.32, .1, .17, .72, .08, K.white, .02).rotation.z = -.6; return g; });
  s.tick = t => { a.rotation.z = t * .8; b.rotation.z = -t * 1.2 + .2; c.rotation.z = -t * 1.2 + .35; tiles.forEach((g, i) => { const f = (t * .26) % 1 * 27 - i; g.rotation.y = Math.PI * sm(f * 1.4); g.position.z = -5.85 + Math.sin(clamp(f * 1.4) * Math.PI) * .7; }); }; }

/* ---------- 5. the crochet shop ---------- */
{ const s = at(5); box(.6, 0, -7, 9, 5, 4, K.cream, .3); box(.6, 5, -7, 9.5, .4, 4.5, K.red, .12); box(.6, 5.3, -5.3, 8, 1.7, .4, K.wine, .15); box(.6, 0, -4.95, 1.7, 3, .2, K.wine, .1); ball(1.15, 1.5, -4.8, .1, K.yellow); for (const x of [-2.2, 3.4]) { box(x, 1.2, -4.95, 2, 1.8, .16, '#9fd4ff', .08); box(x, 1, -4.8, 2.3, .22, .5, K.wine, .05); }
  for (let i = 0; i < 9; i++) { const m = box(-3.4 + i, 3.25, -4.45, 1, .14, 1.5, i % 2 ? K.white : K.red, .05); m.rotation.x = .35; } text('BUNAAI GHAR', .82, K.yellow, [.6, 5.75, -5.08], .08);
  const yarn = (x, z, R, c, d) => { const g = group(s.g, [x, R, z]); ball(0, 0, 0, R, c); for (let i = 0; i < 9; i++) { const m = add(new T.TorusGeometry(R * 1.005, R * .045, 8, 50), d); m.rotation.set(i * .4, i * .75, 0); } return g; };
  const y = [yarn(-6.3, -4.6, 1.7, K.orange, '#ff7a45'), yarn(6.9, -4.4, 1.25, K.yellow, '#ffd95e'), yarn(8.8, -5.4, 1.7, K.blue, '#5777ff')], needles = [group(s.g, [-6.3, 3.1, -4.6]), group(s.g, [-6.3, 3.1, -4.6])]; needles.forEach((g, i) => { G = g; cyl(0, -1.2, 0, .1, 3.4, K.white); ball(0, 2.25, 0, .24, K.wine); g.rotation.z = i ? .55 : -.55; });
  const flags = [...Array(12)].map((_, i) => { const m = add(new T.ConeGeometry(.36, .8, 3), [K.yellow, K.blue, K.orange, K.white][i % 4], [-5 + i, 8.3 - Math.sin(i / 11 * Math.PI) * .8, -7]); m.rotation.x = Math.PI; m.scale.z = .15; return m; });
  s.tick = t => { y.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.3 + i) * .5; g.position.y = [1.7, 1.25, 1.7][i] + bounce(t * 2.2 + i) * .35; }); needles.forEach((g, i) => g.rotation.z = (i ? .55 : -.55) + Math.sin(t * 9 + i * 3) * .13); flags.forEach((m, i) => m.rotation.z = Math.sin(t * 3 + i) * .25); }; }

/* ---------- 6. the finish: a billboard ---------- */
{ const s = at(6); for (const x of [-7.4, -2.6]) box(x, 0, -6.9, .4, 2, .4, K.wine, .06); box(-5, .8, -6.9, 7, 8.4, .5, K.wine, .15); box(-5, 1.1, -6.62, 6.4, 7.8, .12, K.yellow, .06); text("LET'S", 1.35, K.wine, [-5, 5.5, -6.54], .1); text('TALK', 1.45, K.wine, [-5, 3, -6.54], .1); const L = [...'SAY HI'].map((c, i) => c === ' ' ? null : text(c, 2.5, [K.blue, K.cream, K.yellow, 0, K.white, K.wine][i], [1 + i * 2 + (i > 3 ? -.9 : 0), .2, -5.4], 1, .12)).filter(Boolean);
  const conf = [...Array(60)].map((_, i) => { const m = add(new T.BoxGeometry(.24, .24, .05), [K.yellow, K.blue, K.white, K.green, K.pink][i % 5]); m.castShadow = false; return m; });
  s.tick = t => { L.forEach((m, i) => m.position.y = .2 + bounce(t * 2.6 - i * .4) ** 2 * .9); conf.forEach((m, i) => { const f = (t * .16 + i * .618) % 1; m.position.set(-9 + (i * 7.3) % 21 + Math.sin(t * 2 + i) * .5, 13 - f * 13, -5 + (i * 3.1) % 7); m.rotation.set(t * 3 + i, t * 2 + i, 0); }); }; }

/* ---------- trees and lamps between the stops ---------- */
const trees = []; for (let i = 0; i < N - 1; i++) for (const [dx, z, k] of [[13, -5.5, 1], [16, -8, 1.4], [18.6, -5, .85], [14.6, 4.2, .7], [18.2, 4, .6]]) { const g = group(null, [i * GAP + dx, 0, z]); cyl(0, 0, 0, .2, 1.5, K.wine); ball(0, 2.3, 0, 1.1, K.green); ball(.5, 3.2, .1, .8, '#1db480'); g.scale.setScalar(k); trees.push(g); }

/* ---------- the car and its driver ---------- */
const car = group(null), body = group(car);
box(0, .55, 0, 4.4, .95, 2.3, K.yellow, .38); box(1.45, 1.2, 0, 1.4, .5, 2.05, K.yellow, .24); box(-.25, 1.3, 0, 1.9, .3, 1.8, K.wine, .1); box(.82, 1.5, 0, .12, .85, 1.75, '#bfe3ff', .05).rotation.z = .3; box(2.16, .5, 0, .25, .35, 2.2, K.white, .1); box(-2.16, .5, 0, .25, .35, 2.2, K.white, .1);
for (const z of [-.72, .72]) { const m = ball(2.12, 1.15, z, .24, K.cream); m.scale.x = .6; ball(-2.18, 1.08, z, .15, K.red); } box(0, .62, 1.13, 3.2, .16, .08, K.orange, .03); box(-1, 1.3, 0, .35, 1.2, 1.5, K.orange, .14);
const wheels = [[-1.4, 1.1], [1.4, 1.1], [-1.4, -1.1], [1.4, -1.1]].map(([x, z]) => { const w = group(car, [x, .62, z]); const a = cyl(0, 0, 0, .52, .4, '#2b1420'); a.position.set(0, 0, 0); a.rotation.x = Math.PI / 2; const h = cyl(0, 0, 0, .27, .46, K.cream); h.position.set(0, 0, 0); h.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) box(0, -.05, 0, .46, .1, .48, K.orange, .03).rotation.z = i * 1.05; return w; });
const parcel = group(body, [-1.75, 1.5, 0]); box(0, 0, 0, 1.05, 1.05, 1.05, K.white, .12); const q1 = text('?', .66, K.wine, [0, .22, .54], .03), q2 = text('!', .66, K.green, [0, .22, .54], .03);
const me = group(body, [-.25, 1.45, 0]); me.scale.setScalar(1.12); me.rotation.y = Math.PI / 2;    // his local +z is the way he faces
{ const t = add(new T.CapsuleGeometry(.44, .5, 10, 28), K.red, [0, .42, 0]); t.scale.set(1.08, 1, .8); for (const s of [-1, 1]) { const c = box(s * .15, .92, .24, .26, .1, .2, '#b80f27', .03); c.rotation.set(.5, 0, s * .5); const l = box(s * .11, .38, .36, .05, .5, .03, '#22407f', .01); l.rotation.z = -s * .2; const f = box(s * .29, .1, .31, .17, .85, .1, K.yellow, .05); f.rotation.z = s * .03; } const f = add(new T.TorusGeometry(.3, .1, 12, 32), K.yellow, [0, .97, -.03]); f.rotation.x = 1.42; }
const tail = group(me, [-.05, .95, -.28]); const tailBits = [0, 1, 2, 3].map(i => { const m = box(0, -.1, -.22 - i * .36, .2, .2, .4, K.yellow, .05); return m; });
const head = group(me, [0, 1.62, .02]); ball(0, 0, 0, .58, K.skin, [.93, 1.02, .92]); ball(0, -.25, .06, .42, K.skin, [1, .88, .95]); for (const s of [-1, 1]) ball(s * .53, -.04, -.02, .14, K.skin2, [.5, 1, .8]);
{ const beard = add(new T.SphereGeometry(.47, 36, 20, 0, Math.PI * 2, Math.PI * .56, Math.PI * .44), new T.MeshStandardMaterial({ color: '#2a1d1b', transparent: true, opacity: .5, roughness: .9 }), [0, -.19, .055]); beard.scale.set(.985, .93, .945); beard.castShadow = false; ball(0, -.07, .54, .082, K.skin2, [.85, 1.05, .9]); for (const s of [-1, 1]) { const m = add(new T.CapsuleGeometry(.036, .15, 6, 12), K.hair, [s * .095, -.2, .515]); m.rotation.z = Math.PI / 2 + s * .22; const b = add(new T.CapsuleGeometry(.032, .19, 6, 12), K.hair, [s * .21, .2, .485]); b.rotation.set(0, s * .35, Math.PI / 2 - s * .1); } const m = add(new T.TorusGeometry(.13, .024, 8, 24, Math.PI * .8), '#7a3631', [0, -.215, .485]); m.rotation.z = Math.PI * 1.1; }
const eyes = [-1, 1].map(s => { const g = group(head, [s * .2, .04, .485]); ball(0, 0, 0, .072, '#1d1210', [.88, 1.15, .5]); ball(.02, .03, .034, .018, K.white); return g; });
{ G = head; ball(0, .1, -.14, .555, K.hair, [1.0, 1.02, .93]); ball(0, .38, .02, .47, K.hair, [1.06, .62, 1.02]); let s = 7; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = rn() * Math.PI * 2, d = Math.sqrt(rn()) * .42; ball(Math.cos(a) * d * 1.05, .62 - d * d * 1.05 + rn() * .05, .06 + Math.sin(a) * d * .95, .13 + rn() * .07, K.hair, [1.15, .8, 1]).rotation.set(rn(), rn() * 3, rn()); } ball(-.27, .37, .4, .1, K.hair, [.8, 1.3, .7]); ball(-.12, .43, .44, .1, K.hair, [1.3, .8, .7]); }   // wavy top, faded sides, one loose curl
const armOf = s => { const a = group(me, [s * .47, .72, .02]); add(new T.CapsuleGeometry(.15, .2, 8, 18), K.red, [0, -.12, 0]); add(new T.CapsuleGeometry(.105, .36, 8, 18), K.skin, [0, -.42, 0]); const l = group(a, [0, -.64, 0]); add(new T.CapsuleGeometry(.1, .34, 8, 18), K.skin, [0, -.2, 0]); ball(0, -.47, 0, .135, K.skin); if (s < 0) { const b = add(new T.TorusGeometry(.105, .022, 8, 24), K.hair, [0, -.33, 0]); b.rotation.x = Math.PI / 2; } return { a, l, s }; };
const AL = armOf(1), AR = armOf(-1); { G = me; const w = add(new T.TorusGeometry(.33, .05, 10, 30), '#2b1420', [0, .42, .86]); w.rotation.x = -.5; }
const dust = [...Array(9)].map(() => { G = scene; const m = ball(0, 0, 0, .4, K.white); m.castShadow = false; return m; });

/* ---------- where the car is, for a given progress 0..1: it parks at each stop, then drives on ---------- */
const drive = p => { const s = clamp(p) * (N - 1), i = Math.min(N - 2, Math.floor(s)), f = s - i; return i + sm((f - .2) / .6); };
const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 260); let half = 9, wide = true;
const size = () => { const b = stage.getBoundingClientRect(); if (!b.width) return; r.setSize(b.width, b.height); const A = b.width / b.height; wide = b.width > 860; half = wide ? Math.max(10.8, 17 / A) : Math.max(11.5, 8.6 / A); Object.assign(cam, { left: -half * A, right: half * A, top: half, bottom: -half }); cam.setViewOffset(b.width, b.height, wide ? -b.width * .15 : 0, b.height * (wide ? -.045 : .13), b.width, b.height); cam.updateProjectionMatrix(); need = true; };
let need = true, active = -1; const bg = scene.background;
const step = (t, p) => {
  const d = drive(p), v = (drive(p + .002) - drive(p - .002)) * 60, X = d * GAP, go = clamp(v), i = Math.round(d), end = clamp((d - (N - 1.25)) * 4);
  const a = Math.floor(d), f = sm((d - a - .3) / .4); bg.copy(BG[a]).lerp(BG[Math.min(N - 1, a + 1)], f);
  spots.forEach((s, k) => { s.g.visible = Math.abs(k - d) < .95; if (s.g.visible) s.tick(t); }); trees.forEach((g, k) => { g.visible = Math.abs(g.position.x - X) < 36; g.rotation.z = Math.sin(t * 1.6 + k) * .03; });
  car.position.set(X + 1, .16, .1); body.position.y = Math.abs(Math.sin(t * 11)) * .07 * (.3 + go) + Math.sin(X * 1.1) * .05 * go; body.rotation.z = go * .035 + Math.sin(t * 9) * .008; wheels.forEach(w => w.rotation.z = -X / .52);
  q1.visible = d < 2; q2.visible = d >= 2; parcel.rotation.y = Math.max(0, 1 - Math.abs(d - 2) * 3) * Math.PI * 2; parcel.position.y = 1.5 + Math.max(0, 1 - Math.abs(d - 2) * 5) * 1.2;
  // parked: he turns to you and waves. Driving: both hands on the wheel.
  const wv = 1 - go; me.rotation.y = Math.PI / 2 - wv * .75; head.rotation.y = -wv * .12 + Math.sin(t * .9) * .1; head.rotation.x = Math.sin(t * 2.2) * .04; head.rotation.z = Math.sin(t * 3) * .05 * wv; me.position.y = 1.45 + end * bounce(t * 5) * .55;
  AL.a.rotation.set(-.95, 0, .08); AL.l.rotation.set(-.75, 0, -.35); AR.a.rotation.set(-.95 * go - .1 * wv, 0, -.08 * go - 2.3 * wv); AR.l.rotation.set(-.75 * go, 0, .35 * go + (-.35 + Math.sin(t * 10) * .4) * wv);
  const bl = t % 3.4 < .12 ? .1 : 1; eyes.forEach(e => e.scale.y = bl); tail.rotation.x = -.95 + go * 1.05; tailBits.forEach((m, k) => m.position.y = Math.sin(t * 12 - k * 1.1) * .1 * (k + 1) * (.15 + go * .6));
  dust.forEach((m, k) => { const g = (t * 1.6 + k / 9) % 1; m.position.set(X - 1.6 - g * 3.4, .35 + g * .7, (k % 3 - 1) * .9); m.scale.setScalar((Math.sin(g * Math.PI) * .9 * go) + .001); });
  sun.position.set(X - 6, 26, 15); sun.target.position.set(X, 0, -3); cam.position.set(X + 40, 34, 40 - 2.2); cam.lookAt(X, 1.9, -2.2);
  if (i !== active) { active = i; caps.forEach((c, k) => { c.classList.toggle('on', k === i); }); film.style.setProperty('--stop', i); }
  film.style.setProperty('--room', '#' + bg.getHexString()); r.render(scene, cam);
};
window.world = { step, size, scene };

/* ---------- scroll drives; until someone takes over, the page drives itself ---------- */
const prog = () => clamp(-film.getBoundingClientRect().top / (film.offsetHeight - innerHeight)); let visible = true, shown = prog(), last = performance.now(), clock = 0, auto = !reduce && scrollY < 10, wait = 3.2;
const btn = document.getElementById('auto'), setAuto = v => { auto = v; btn.textContent = v ? 'Pause the drive' : 'Drive for me'; };
for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, ev => { if (ev.target !== btn && auto) setAuto(false); }, { passive: true });
btn.addEventListener('click', () => { if (!auto && prog() > .995) scrollTo({ top: film.offsetTop }); wait = .2; setAuto(!auto); }); btn.hidden = reduce; setAuto(auto);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(film); let sy = 0;
const loop = now => { requestAnimationFrame(loop); const dt = clamp((now - last) / 1000, 0, .05); last = now; if (window.__film || !visible || document.hidden) return; clock += dt;
  if (auto) { wait -= dt; if (wait < 0) { const span = film.offsetHeight - innerHeight; if (Math.abs(sy - scrollY) > 40) sy = scrollY; sy += span / 44 * dt; scrollTo({ top: sy, behavior: 'instant' }); if (prog() >= 1) setAuto(false); } }
  const p = prog(); if (reduce && !need && Math.abs(p - shown) < .0005) return; need = false; shown += (p - shown) * (reduce ? 1 : 1 - Math.exp(-dt * 7)); step(reduce ? 1.2 : clock, shown); };
new ResizeObserver(size).observe(stage); size(); film.classList.add('live'); requestAnimationFrame(loop);
