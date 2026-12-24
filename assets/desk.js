/* The desk: a live 3D scene. Every object with an id opens a project; the person types, turns round and waves; the lamp switches the page to night.
   Without WebGL this module throws on the renderer line and the page still works as plain HTML. */
import * as T from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
import { RoomEnvironment } from './RoomEnvironment.js';

const stage = document.getElementById('stage'), hero = document.getElementById('top'), tip = document.getElementById('tip');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const r = new T.WebGLRenderer({ antialias: true, alpha: true });
r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
stage.prepend(r.domElement);
const scene = new T.Scene(); scene.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;

const C = { navy: '#23264d', navy2: '#3b3f78', white: '#ffffff', key: '#dfe3f7', wood: '#e9b98a', coral: '#ff6a4d', yellow: '#ffc83d', leaf: '#2f8f5b', leaf2: '#3da76c',
  skin: '#d9a078', skin2: '#c98c64', hair: '#17141a', hood: '#34363f', hood2: '#282a32', jean: '#4a5f9e' };

/* ---------- helpers: everything is added to the current group G ---------- */
let G = scene; const mats = [];
const mat = (color, x) => { const m = new T.MeshStandardMaterial({ color, roughness: .55, envMapIntensity: .6, ...x }); mats.push(m); return m; };
const add = (geo, color, p, x) => { const m = new T.Mesh(geo, color.isMaterial ? color : mat(color, x)); m.position.set(...p); m.castShadow = m.receiveShadow = true; G.add(m); return m; };
const box = (x, y, z, w, h, d, c, R = .06) => add(new RoundedBoxGeometry(w, h, d, 4, Math.min(R, w / 2.1, h / 2.1, d / 2.1)), c, [x, y + h / 2, z]);
const cyl = (x, y, z, R, h, c, R2 = R) => add(new T.CylinderGeometry(R2, R, h, 40), c, [x, y + h / 2, z]);
const ball = (x, y, z, R, c, s = [1, 1, 1]) => { const m = add(new T.SphereGeometry(R, 36, 28), c, [x, y, z]); m.scale.set(...s); return m; };
const group = (parent = scene, p = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...p); parent.add(g); G = g; return g; };
const hot = {}; const object = (id, label, focus, zoom) => { const g = group(); hot[id] = { g, label, focus: new T.Vector3(...focus), zoom, lift: 0 }; return g; };

/* ---------- lights ---------- */
const hemi = new T.HemisphereLight('#ffffff', '#dcdcff', .8); scene.add(hemi);
const sun = new T.DirectionalLight('#ffffff', 1.7); sun.position.set(-8, 26, 16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 }); scene.add(sun);
const bulb = new T.PointLight('#ffd27a', 0, 14, 1.3); bulb.position.set(-3.2, 5.05, -1.9); scene.add(bulb);
const glow = new T.PointLight('#9db4ff', 0, 9, 1.4); glow.position.set(-.7, 4.6, -.6); scene.add(glow);

/* ---------- room ---------- */
const floor = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .18, color: '#1b1d5a' })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
G = scene; const rug = box(0, 0, .4, 12.4, .1, 8.6, '#c9d0f2', .05);
box(0, 2.7, -.6, 9.6, .24, 4.2, C.wood, .08);
for (const x of [-4.5, 4.5]) for (const z of [-2.4, 1.2]) box(x, .1, z, .2, 2.6, .2, C.navy, .04);
const tex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; };

/* monitor */
object('qa', 'Codebase Q&A agent', [-.7, 4.8, -1.8], 2.1);
box(-.7, 2.94, -1.9, 1.6, .08, 1, C.navy, .03); box(-.7, 2.94, -2, .25, .9, .16, C.navy, .03); box(-.7, 3.6, -1.9, 4.6, 2.7, .16, C.navy, .08);
const scr = tex(1120, 640); { const m = new T.Mesh(new T.PlaneGeometry(4.34, 2.46), new T.MeshBasicMaterial({ map: scr.t, toneMapped: false })); m.position.set(-.7, 4.95, -1.808); G.add(m); }
G = scene; box(-.75, 2.94, .55, 2.6, .1, .85, C.white, .04);
{ const keys = new T.InstancedMesh(new RoundedBoxGeometry(.165, .05, .15, 2, .02), mat('#ffffff'), 48), m = new T.Matrix4(); for (let i = 0; i < 48; i++) { m.setPosition(-1.9 + (i % 12) * .209, 3.06, .27 + (i / 12 | 0) * .188); keys.setMatrixAt(i, m); keys.setColorAt(i, new T.Color(i === 23 ? C.coral : C.key)); } keys.castShadow = keys.receiveShadow = true; scene.add(keys); }
box(1.05, 2.94, .6, .4, .14, .62, C.white, .07);

/* server */
object('serving', 'Team-scale model serving', [3.6, 4.1, -.8], 2.5);
box(3.6, 2.94, -1.35, 1.5, 2.1, 1.9, C.navy, .08); const leds = [];
for (let i = 0; i < 5; i++) { box(3.6, 3.08 + i * .38, -.39, 1.28, .28, .04, C.navy2, .02); for (let j = 0; j < 4; j++) { const m = add(new T.BoxGeometry(.13, .08, .03), new T.MeshBasicMaterial({ color: C.yellow }), [3.32 + j * .2, 3.22 + i * .38, -.36]); m.castShadow = false; leds.push(m); } }

/* drawers with config files */
object('config', 'Config-upgrade agent', [3.3, 1.7, 1.1], 2.4);
box(3.3, .9, -.6, 2.1, 1.8, 3.4, C.white, .08);
const drawers = [0, 1, 2].map(i => { const g = group(hot.config.g, [3.3, 1 + i * .57, 1.14]); box(0, 0, 0, 1.8, .48, .08, '#eef0fb', .03); box(0, .24, .06, .5, .06, .06, C.navy, .02); if (i === 2) { box(0, .04, -.9, 1.6, .3, 1.7, '#d5daf3', .02); for (let k = 0; k < 7; k++) box(0, .12, -.25 - k * .2, 1.4, k === 2 ? .52 : .36, .04, k === 2 ? C.yellow : C.white, .01); } return g; });

/* books */
object('minirag', 'MiniRAG', [-3.7, 3.4, -1.3], 2.8);
[[C.coral, 1.5], [C.white, 1.35], [C.navy, 1.45], [C.yellow, 1.2]].forEach(([c, w], i) => { box(-3.55, 2.94 + i * .2, -1.05, w, .19, 1, c, .03).rotation.y = .1 * i - .1; });

/* laptop */
object('pytestgen', 'PyTestGen', [2.1, 3.5, .1], 2.8);
const lap = tex(560, 350); { const g = group(hot.pytestgen.g, [2.25, 2.94, .1]); g.rotation.y = -.12; box(0, 0, .2, 1.5, .07, 1, '#cfd4ea', .03); box(0, .07, .15, 1.25, .015, .5, C.navy2, .005); const s = group(g, [0, .06, -.3]); s.rotation.x = -.25; box(0, 0, 0, 1.5, 1, .06, '#cfd4ea', .03); const m = new T.Mesh(new T.PlaneGeometry(1.4, .88), new T.MeshBasicMaterial({ map: lap.t, toneMapped: false })); m.position.set(0, .5, .034); s.add(m); }

/* yarn and crochet */
object('bunaai', 'Bunaai Ghar', [3.55, 3.2, .75], 3);
for (const [x, z, R, c] of [[3.45, .75, .36, C.coral], [4.1, .95, .27, C.yellow], [4.05, .3, .22, '#f7a9b8']]) { ball(x, 2.94 + R, z, R, c); for (let i = 0; i < 7; i++) add(new T.TorusGeometry(R * 1.004, .017, 8, 60), c, [x, 2.94 + R, z]).rotation.set(i * .45, i * .8, 0); }
{ const n = cyl(3.5, 3.15, .72, .025, 1.1, '#f2d7b0'); n.rotation.set(.5, 0, .75); }

/* mug, lamp, plant */
object('contact', 'Email me', [-3.5, 3.3, .6], 3);
cyl(-3.6, 2.94, .55, .27, .54, C.coral); add(new T.CylinderGeometry(.22, .22, .02, 30), '#4b2a1c', [-3.6, 3.475, .55]); add(new T.TorusGeometry(.17, .05, 12, 30), C.coral, [-3.9, 3.2, .55]);
const steam = [0, 1, 2].map(() => { const m = add(new T.SphereGeometry(.09, 16, 12), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5, depthWrite: false }), [-3.6, 3.6, .55]); m.castShadow = m.receiveShadow = false; return m; });
object('lamp', 'Day or night', [-3.7, 4.4, -2], 2.6);
cyl(-4.2, 2.94, -2.1, .42, .09, C.yellow); box(-4.2, 3, -2.1, .08, 2.6, .08, C.yellow, .03); box(-3.75, 5.55, -2.1, 1.1, .08, .08, C.yellow, .03); cyl(-3.2, 5.2, -2.1, .46, .45, C.yellow, .2);
const lampBulb = ball(-3.2, 5.2, -2.1, .2, new T.MeshBasicMaterial({ color: '#fff3d0' })); lampBulb.castShadow = false;
const plant = group(scene, [5.35, .1, 2.6]); cyl(0, 0, 0, .42, .85, C.white, .55); cyl(0, .8, 0, .5, .06, '#5a4030');
const leaves = [...Array(11)].map((_, i) => { const a = i * 2.4, m = ball(Math.cos(a) * .42, 1.5 + (i % 4) * .28, Math.sin(a) * .42, .5, i % 2 ? C.leaf : C.leaf2, [.3, 1.2, .1]); m.rotation.set(Math.sin(a) * .6, -a, -Math.cos(a) * .6); return m; });

/* ---------- the person, on a swivel chair. Local +z is where he faces. ---------- */
const me = object('me', 'Say hi', [-1.3, 3.6, 3], 2.2); me.position.set(-1, 0, 3); me.scale.setScalar(1.24);
for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4, m = box(Math.sin(a) * .45, .22, Math.cos(a) * .45, .13, .1, .95, C.navy, .03); m.rotation.y = a; ball(Math.sin(a) * .9, .2, Math.cos(a) * .9, .1, C.navy); }
cyl(0, .3, 0, .09, 1.2, C.navy);
const seat = group(me); box(0, 1.45, 0, 1.6, .24, 1.5, C.coral, .11); box(0, 1.95, -.82, 1.5, 1.5, .18, C.coral, .09); box(0, 1.5, -.85, .2, .8, .08, C.navy, .03);
const limb = (p, at, R, len, c) => { const g = group(p, at); add(new T.CapsuleGeometry(R, len, 8, 20), c, [0, -len / 2, 0]); return g; };
for (const s of [-1, 1]) { const hip = limb(seat, [s * .27, 1.9, .1], .21, .72, C.jean); hip.rotation.x = -1.5; const knee = limb(hip, [0, -.8, 0], .17, .85, C.jean); knee.rotation.x = 1.45; const ft = group(knee, [0, -1.03, .12]); ft.rotation.x = .05; box(0, -.1, .06, .32, .2, .62, C.white, .09); box(0, -.15, .06, .34, .09, .64, C.coral, .04); }
const body = group(seat, [0, 1.75, -.08]);
{ const t = add(new T.CapsuleGeometry(.5, .72, 12, 32), C.hood, [0, .72, 0]); t.scale.set(1.08, 1, .78); const h = add(new T.CapsuleGeometry(.49, .1, 10, 30), C.hood2, [0, .25, 0]); h.scale.set(1.08, .6, .8);
  const zip = cyl(0, .42, .385, .014, .85, C.white); zip.rotation.x = -.02;   // zipped hoodie
  const hd = add(new T.TorusGeometry(.34, .13, 16, 36), C.hood2, [0, 1.42, -.06]); hd.rotation.x = 1.25; const back = ball(0, 1.28, -.34, .34, C.hood2, [1.05, .9, .6]);
  for (const s of [-1, 1]) { const c = cyl(s * .16, .9, .4, .018, .36, C.white); c.rotation.x = -.05; } cyl(0, 1.3, 0, .17, .4, C.skin2); }
const head = group(body, [0, 2.14, .03]); head.scale.setScalar(1.16);
ball(0, 0, 0, .56, C.skin, [.93, 1.02, .93]); ball(0, -.24, .08, .4, C.skin, [1, .9, .95]);
for (const s of [-1, 1]) { ball(s * .52, -.04, 0, .13, C.skin2, [.5, 1, .8]); }
const eyes = [-1, 1].map(s => { const g = group(head, [s * .195, .03, .485]); ball(0, 0, 0, .068, '#1d1210', [.88, 1.15, .5]); ball(.02, .03, .032, .017, new T.MeshBasicMaterial({ color: '#fff' })); return g; }); G = head;
const brows = [-1, 1].map(s => { const m = add(new T.CapsuleGeometry(.03, .16, 6, 12), C.hair, [s * .2, .2, .5]); m.rotation.z = Math.PI / 2 - s * .14; return m; });
ball(0, -.08, .55, .075, C.skin2, [.85, 1, .9]);
for (const s of [-1, 1]) { const m = add(new T.CapsuleGeometry(.032, .13, 6, 12), C.hair, [s * .085, -.2, .53]); m.rotation.z = Math.PI / 2 + s * .28; }   // moustache
{ const m = add(new T.TorusGeometry(.12, .02, 8, 24, Math.PI * .8), '#7c3b33', [0, -.21, .495]); m.rotation.z = Math.PI * 1.1; }
// hair: short faded sides under a smooth quiff swept up and back
{ const cap = add(new T.SphereGeometry(.57, 40, 24, 0, Math.PI * 2, 0, Math.PI * .5), C.hair, [0, .03, -.05]); cap.scale.set(.97, 1.04, 1); cap.rotation.x = -.5; ball(0, .08, -.17, .5, C.hair, [1.02, 1, .9]);
  ball(.02, .5, .02, .42, C.hair, [1.12, .62, 1.12]).rotation.x = -.22;
  [[-.33, .5, .22], [-.19, .59, .27], [-.03, .65, .29], [.14, .66, .28], [.29, .59, .24]].forEach(([x, y, z], i) => { const m = ball(x, y, z, .24, C.hair, [.62, .72, 1.35]); m.rotation.set(-.75, .16, -.12 - i * .05); }); }
// arms
const arm = s => { const up = limb(body, [s * .55, 1.12, 0], .165, .52, C.hood), lo = limb(up, [0, -.6, 0], .145, .46, C.hood); cyl(0, -.62, 0, .15, .12, C.hood2); const hand = group(lo, [0, -.7, 0]); ball(0, 0, 0, .135, C.skin, [1, 1.1, .75]); for (let i = 0; i < 4; i++) add(new T.CapsuleGeometry(.03, .1, 4, 8), C.skin, [-.075 + i * .05, -.15 + Math.abs(i - 1.4) * .012, 0]); const th = add(new T.CapsuleGeometry(.032, .09, 4, 8), C.skin, [-s * .13, -.03, .02]); th.rotation.z = -s * .8; return { up, lo, hand, s }; };
const L = arm(1), R = arm(-1);

/* ---------- screens ---------- */
const chats = [['Which service calls this endpoint?', 'The billing client calls it from two places.', 'BillingClient.java, line 88'], ['Can I rename this config key?', 'Not yet. One environment still overrides it.', 'values.yaml, line 212'], ['Where is the retry limit set?', 'In the shared HTTP client, not the service.', 'HttpConfig.java, line 41']];
let screenKey = '', codeKey = -1;
const drawScreen = t => {
  const T0 = 9, i = Math.floor(t / T0) % chats.length, k = reduce ? 8 : t % T0, [q, a, src] = chats[i], n = Math.min(q.length, k * 16 | 0), m = Math.max(0, Math.min(a.length, (k - 3) * 26 | 0)), key = [i, n, m, k > 5.3].join(); if (key === screenKey) return; screenKey = key;
  const g = scr.g; g.fillStyle = '#f7f8ff'; g.fillRect(0, 0, 1120, 640); g.fillStyle = C.navy; g.font = '600 50px Figtree, sans-serif'; g.fillText(q.slice(0, n) + (n < q.length ? '|' : ''), 64, 130); g.fillStyle = '#c7cdf0'; g.fillRect(64, 172, 992, 4);
  g.font = '400 43px Figtree, sans-serif'; g.fillStyle = C.navy; g.fillText(a.slice(0, m), 64, 272);
  if (k > 5.3) { g.font = '600 38px Figtree, sans-serif'; const w = g.measureText(src).width; g.fillStyle = C.yellow; g.fillRect(64, 330, w + 48, 70); g.fillStyle = C.navy; g.fillText(src, 88, 378); g.font = '400 32px Figtree, sans-serif'; g.fillText('Source checked. Answer sent.', 64, 470); }
  g.font = '400 26px Figtree, sans-serif'; g.fillStyle = '#6a6e9c'; g.fillText('Illustration with made-up files', 64, 590); scr.t.needsUpdate = true; };
const drawCode = t => { const k = reduce ? 5 : Math.floor(t * 1.2) % 9; if (k === codeKey) return; codeKey = k; const g = lap.g; g.fillStyle = '#171936'; g.fillRect(0, 0, 560, 350); g.font = '500 30px "Spline Sans Mono", monospace'; ['$ pytestgen utils.py', 'reading functions', 'writing tests', 'saved test_utils.py'].slice(0, k + 1).forEach((s, i) => { g.fillStyle = i === 3 ? C.yellow : i ? '#b9c0ef' : '#fff'; g.fillText(s, 34, 70 + i * 62); }); lap.t.needsUpdate = true; };

/* ---------- camera: slow parallax at rest, glides to an object when one is opened ---------- */
const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 200), home = new T.Vector3(.1, 2.75, .3), look = home.clone(), lookTo = home.clone(); let zoom = 1, zoomTo = 1, W = 1, H = 1, wide = true, half = 7;
const size = () => { const b = stage.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; wide = innerWidth > 900; r.setSize(W, H); const A = W / H; half = wide ? Math.max(6.5, 8 / (.62 * A)) : Math.max(5.6, 7.7 / A); cam.left = -half * A; cam.right = half * A; cam.top = half; cam.bottom = -half; if (wide) cam.setViewOffset(W, H, -W * .19, 0, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); need = true; };
let need = true, px = 0, py = 0, ax = 0, ay = 0;

/* ---------- interaction ---------- */
const ray = new T.Raycaster(), ptr = new T.Vector2(); let over = null, open = null;
const pick = e => { const b = r.domElement.getBoundingClientRect(); ptr.set((e.clientX - b.left) / W * 2 - 1, -(e.clientY - b.top) / H * 2 + 1); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(scene.children, true).find(x => x.object !== floor); let o = h && h.object; while (o) { for (const id in hot) if (hot[id].g === o) return id; o = o.parent; } return null; };
const setOver = (id, e) => { over = id; r.domElement.style.cursor = id ? 'pointer' : ''; tip.hidden = !id || !e; if (id && e) { tip.textContent = id === 'lamp' ? (night ? 'Switch to day' : 'Switch to night') : hot[id].label; const b = hero.getBoundingClientRect(); tip.style.transform = `translate(${Math.min(e.clientX - b.left + 16, b.width - 230)}px,${e.clientY - b.top + 18}px)`; } need = true; };
let night = false, nightMix = 0, hello = reduce ? 1e9 : 5.5, turn = .62, slide = 1, waveT = reduce ? 0 : 3.6, clock = 0;
const greet = () => { hello = clock + 6; waveT = clock + 3; need = true; };
const act = id => { if (id === 'me') return greet(); if (id === 'lamp') return desk.night(!night); if (id === 'contact') return document.getElementById('contact').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); dispatchEvent(new CustomEvent('desk:open', { detail: id })); };
let down = null; const cv = r.domElement;
hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = hero.getBoundingClientRect(); px = (e.clientX - b.left) / b.width - .5; py = (e.clientY - b.top) / b.height - .5; if (e.target === cv) setOver(pick(e), e); else if (over && !tip.hidden) setOver(null); need = true; });
hero.addEventListener('pointerleave', () => { px = py = 0; setOver(null); });
cv.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
cv.addEventListener('click', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return; const id = pick(e); if (id) act(id); else dispatchEvent(new CustomEvent('desk:close')); });
const desk = window.desk = { hint: id => setOver(id), focus: id => { open = id; const h = hot[id]; lookTo.copy(h ? h.focus : home); zoomTo = h ? h.zoom : 1; tip.hidden = true; if (h && id !== 'me') hello = 0; hero.classList.toggle('open', !!h); need = true; }, greet,
  night: v => { night = v; document.documentElement.classList.toggle('night', v); need = true; } };

/* ---------- animation ---------- */
const ease = (a, b, k) => a + (b - a) * k, day = new T.Color('#c9d0f2'), dark = new T.Color('#2a2e63');
const pose = (dt, t) => {
  const f = reduce ? 1 : 1 - Math.exp(-dt * 5), greeting = t < hello || over === 'me', waving = t < waveT || (over === 'me' && !reduce);
  turn = ease(turn, greeting ? .62 : Math.PI, f * .75); slide = ease(slide, greeting ? 1 : 0, f * .75);
  me.position.z = 2.3 + slide * 1.15; me.position.x = -.8 - slide * .5; seat.rotation.y = turn;
  const w = greeting ? 0 : 1, br = Math.sin(t * 1.9) * .012; body.scale.y = 1 + br; body.rotation.x = ease(body.rotation.x, w * .06, f);
  // head follows the pointer while greeting, reads the screen while working
  head.rotation.y = ease(head.rotation.y, greeting ? px * .7 : Math.sin(t * .5) * .16, f); head.rotation.x = ease(head.rotation.x, greeting ? py * .4 + .02 : -.1 + Math.sin(t * .8) * .04, f); head.rotation.z = ease(head.rotation.z, waving ? .1 : 0, f);
  const bl = !reduce && t % 3.7 < .13 ? .08 : 1; eyes.forEach(e => e.scale.y = bl); brows.forEach(b => b.position.y = ease(b.position.y, waving ? .245 : .205, f));
  for (const a of [L, R]) { const ty = w ? Math.sin(t * 15 + a.s * 1.4) * .05 * (Math.sin(t * 1.1) > -.55 ? 1 : 0) : 0, wv = a === R && waving && greeting;
    a.up.rotation.x = ease(a.up.rotation.x, w ? -.75 : wv ? -.15 : -.32, f); a.up.rotation.z = ease(a.up.rotation.z, wv ? -2.05 : w ? a.s * .05 : a.s * .2, f);
    a.lo.rotation.x = ease(a.lo.rotation.x, w ? -.95 + ty : wv ? 0 : -1.05, wv ? f : Math.max(f, w * .5)); a.lo.rotation.z = ease(a.lo.rotation.z, wv ? -.72 + Math.sin(t * 9) * .38 : w ? -a.s * .22 : -a.s * .42, wv ? .35 : f); }
};
const frame = dt => {
  const t = clock, f = reduce ? 1 : 1 - Math.exp(-dt * 4.2);
  pose(dt, t); drawScreen(t); drawCode(t);
  for (const id in hot) { const h = hot[id]; if (id === 'me') continue; h.lift = ease(h.lift, over === id && open !== id ? 1 : 0, reduce ? 1 : Math.min(1, dt * 12)); if (id !== 'config' && id !== 'lamp') h.g.position.y = h.lift * .16; else if (id === 'lamp') h.g.rotation.y = 0; }
  const dz = open === 'config' ? 1.15 : hot.config.lift * .35; drawers[2].position.z = ease(drawers[2].position.z, 1.14 + dz, f);
  leds.forEach((m, i) => m.material.color.set(reduce || Math.sin(t * (3 + i % 5) + i * 1.9) > -.2 ? (i % 7 === 3 ? C.coral : C.yellow) : '#565b9c'));
  steam.forEach((m, i) => { const k = (t * .35 + i / 3) % 1; m.position.set(-3.6 + Math.sin(k * 6 + i) * .06, 3.55 + k * .8, .55); m.scale.setScalar(.5 + k); m.material.opacity = (1 - k) * .45; });
  leaves.forEach((m, i) => m.rotation.z += Math.cos(t * 1.1 + i) * .0006);
  nightMix = ease(nightMix, night ? 1 : 0, f); const n = nightMix; hemi.intensity = ease(.8, .12, n); sun.intensity = ease(1.7, .3, n); bulb.intensity = n * 42; glow.intensity = n * 16; mats.forEach(m => m.envMapIntensity = ease(.6, .16, n)); rug.material.color.lerpColors(day, dark, n); floor.material.opacity = ease(.18, .4, n);
  ax = ease(ax, px, f * .6); ay = ease(ay, py, f * .6); look.lerp(lookTo, f * .8); zoom = ease(zoom, wide ? zoomTo : 1 + (zoomTo - 1) * .75, f * .8);
  const yaw = .71 - ax * .16, pit = .47 + ay * .08; cam.position.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(45).add(look); cam.lookAt(look); cam.zoom = zoom; cam.updateProjectionMatrix(); r.render(scene, cam);
};
let visible = true, last = performance.now(), next = 20;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
const loop = now => { requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; if (!visible || document.hidden) return; if (reduce && !need) return; need = false; clock += dt; if (clock > next) { next = clock + 20; if (!open) greet(); } frame(dt); };   // every 20 s he looks up again
new ResizeObserver(size).observe(stage); size();
document.fonts.load('600 50px Figtree').finally(() => { screenKey = ''; codeKey = -1; need = true; });
requestAnimationFrame(loop); stage.classList.add('on'); hero.classList.add('live');
