import * as THREE from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { MODELS } from './models.js';

const PI = Math.PI;
const qs = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);

/* ---------- 구간 정의 ---------- */
const Z_CHIP = -10.8, Z_EX = -21.6, Z_JW = -32.4, Z_SEE = -39.6, Z_PEN = -46.8, Z_END = -54.1;
const SHOP_X = -3.05, SHOP_Y = 0.1;
// hero:[x,z,ry]  cam:[x,y,z]  look:[x,y,z]  w:날씨
const HQ = [0.9, -8.5, -PI * 0.62], HX = [-1.1, -17.9, PI], HS = [-1.2, -37.0, -PI * 0.86], HP = [0.2, -45.0, -PI * 0.68], HE = [0.5, -52.4, PI], HF = [0.5, -52.4, PI * 0.4];
const STEPS = [
  { id: 'chat1',    hero: [0.5, 3.0, PI * 0.42], cam: [3.6, 1.75, 6.0],  look: [0.4, 1.2, 3.0],    w: 'dawn' },
  { id: 'title',    hero: [0.6, 0.2, PI],        cam: [6.8, 2.7, 7.0],   look: [-0.4, 1.5, -3.5],  w: 'morning' },
  { id: 'chipwalk', hero: [0.7, -7.6, PI],       cam: [6.8, 2.5, -3.6],  look: [-0.8, 1.3, -10.0], w: 'sunny' },
  { id: 'receipt',  hero: HQ, cam: [6.2, 2.4, -8.2],   look: [-1.7, 1.2, -10.2], w: 'sunny' },
  { id: 'pick',     hero: HQ, cam: [3.9, 1.9, -10.0],  look: [-2.4, 1.2, -11.3], w: 'sunny' },
  { id: 'profit',   hero: HQ, cam: [5.2, 2.7, -13.2],  look: [-1.6, 1.1, -10.6], w: 'sunny' },
  { id: 'count',    hero: HQ, cam: [7.0, 4.0, -10.6],  look: [-1.0, 0.9, -10.8], w: 'sunny' },
  { id: 'move',     hero: HQ, cam: [4.3, 2.0, -12.0],  look: [-2.5, 1.2, -10.9], w: 'sunny' },
  { id: 'exwalk',   hero: [0.5, -16.4, PI], cam: [6.8, 2.5, -13.8], look: [-0.8, 1.3, -20.4], w: 'cloudy' },
  { id: 'exq',      hero: HX, cam: [5.0, 2.2, -17.6],  look: [-1.3, 1.2, -19.9], w: 'cloudy' },
  { id: 'deposit',  hero: HX, cam: [4.4, 2.0, -19.0],  look: [-1.5, 1.2, -20.6], w: 'cloudy' },
  { id: 'hold',     hero: HX, cam: [4.6, 2.1, -23.8],  look: [-1.5, 1.2, -22.2], w: 'cloudy' },
  { id: 'yen',      hero: HX, cam: [5.4, 2.4, -21.4],  look: [-1.6, 1.3, -21.0], w: 'cloudy' },
  { id: 'yen2',     hero: HX, cam: [5.8, 2.6, -22.6],  look: [-1.6, 1.3, -21.0], w: 'cloudy' },
  { id: 'board',    hero: HX, cam: [4.4, 2.3, -20.6],  look: [-2.3, 1.6, -21.5], w: 'cloudy' },
  { id: 'jwwalk',   hero: [0.4, -30.4, PI], cam: [6.4, 2.4, -26.6], look: [-0.9, 1.3, -32.0], w: 'clearing' },
  { id: 'gsr',      hero: [0.1, -30.6, -PI * 0.6], cam: [4.6, 2.1, -30.2], look: [-2.2, 1.2, -32.2], w: 'clearing' },
  { id: 'tag',      hero: [-0.3, -30.3, -PI * 0.7], cam: [3.5, 1.8, -31.9], look: [-2.2, 1.2, -32.4], w: 'clearing' },
  { id: 'swintro',  hero: [0.3, -34.6, PI], cam: [6.4, 2.4, -31.8], look: [-0.4, 1.1, -37.6], w: 'clearing' },
  { id: 'seesaw',   hero: HS, cam: [6.6, 2.2, -39.6],  look: [0.1, 0.95, -39.7], w: 'seesaw' },
  { id: 'rate',     hero: HS, cam: [5.8, 2.9, -38.1],  look: [0.2, 0.9, -39.8],  w: 'seesaw' },
  { id: 'solar',    hero: HS, cam: [5.0, 1.8, -39.1],  look: [0.3, 0.95, -39.4], w: 'seesaw' },
  { id: 'supply',   hero: HS, cam: [6.4, 2.1, -41.7],  look: [0.1, 0.95, -40.0], w: 'seesaw' },
  { id: 'deficit',  hero: HS, cam: [6.0, 2.6, -37.3],  look: [0.2, 0.95, -40.1], w: 'seesaw' },
  { id: 'penwalk',  hero: [0.5, -43.6, PI], cam: [6.4, 2.4, -41.8], look: [-0.9, 1.2, -46.6], w: 'clearing' },
  { id: 'corr',     hero: HP, cam: [4.6, 2.1, -45.2],  look: [-1.7, 1.1, -46.8], w: 'clearing' },
  { id: 'items',    hero: HP, cam: [2.2, 1.75, -46.8], look: [-2.0, 0.95, -46.8], w: 'clearing' },
  { id: 'goldc',    hero: HP, cam: [2.6, 1.6, -48.2],  look: [-2.0, 0.95, -47.5], w: 'clearing' },
  { id: 'end',      hero: HE, cam: [5.2, 2.0, -52.2],  look: [0.0, 1.2, -53.4],  w: 'golden' },
  { id: 'cash',     hero: HE, cam: [3.4, 1.75, -53.1], look: [-0.1, 1.1, -54.1], w: 'golden' },
  { id: 'peak',     hero: HE, cam: [6.2, 2.8, -50.8],  look: [-0.5, 1.2, -54.4], w: 'golden' },
  { id: 'estate',   hero: HE, cam: [6.8, 3.6, -57.7],  look: [-1.8, 1.8, -50.2], w: 'golden' },
  { id: 'chat2',    hero: HF, cam: [3.6, 1.75, -50.4], look: [0.4, 1.2, -52.5],  w: 'golden' },
  { id: 'out',      hero: HF, cam: [8.0, 5.2, -45.7],  look: [-0.5, 1.0, -54.7], w: 'dusk' },
  { id: 'rel',      hero: HF, cam: [8.0, 5.2, -45.7],  look: [-0.5, 1.0, -54.7], w: 'dusk' },
];
// 챕터 구분 화면: 앞 구간의 자세를 그대로 두고 화면 전체를 이미지로 덮는다
const CHAPS = [
  ['chat1', 'cover0-phone', '비주얼뉴스', '나 혼자<ins class="ins"><i>안</i><svg viewBox="0 0 30 20" aria-hidden="true"><path d="M2 2 L15 18 L28 2" fill="none" stroke="#ff4d3d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></ins>산다'],
  ['chipwalk', 'cover1-chip', '1장', '먼저 온 사람들', '72%', 'tup'],
  ['exwalk', 'cover2-dollar', '2장', '줄의 방향'],
  ['jwwalk', 'cover3-silver', '3장', '날짜가 붙은 가격표'],
  ['swintro', 'cover4-seesaw', '4장', '은값 예보'],
  ['penwalk', 'cover5-pension', '5장', '오래 묵힐 장바구니'],
  ['end', 'cover6-basket', '6장', '꼭 뭘 사야 돼?'],
];
for (let c = 0; c < CHAPS.length; c++) {
  let at = 0; for (let i = 0; i < STEPS.length; i++) if (STEPS[i].id === CHAPS[c][0]) at = i;
  const src = STEPS[at > 0 ? at - 1 : at];
  STEPS.splice(at, 0, { id: 'ch' + c, chap: c, hero: src.hero, cam: src.cam, look: src.look, w: src.w });
}
for (let i = 0; i < STEPS.length; i++) STEPS[i].hero0 = STEPS[i].hero;
const N = STEPS.length;
const I = {}; for (let i = 0; i < N; i++) I[STEPS[i].id] = i;
const span = (a, b) => U > I[a] - 0.25 && U < I[b || a] + 0.7;

const WX = {
  dawn:     { sky: '#9fb2cc', hemi: 1.0,  sun: 0.9, sunc: '#e8eeff', cloud: 0.12, cc: '#dfe5ee', rain: 0 },
  morning:  { sky: '#a7cdf0', hemi: 1.15, sun: 1.7, sunc: '#ffffff', cloud: 0.05, cc: '#ffffff', rain: 0 },
  sunny:    { sky: '#8cc8f2', hemi: 1.25, sun: 2.4, sunc: '#ffffff', cloud: 0.0,  cc: '#ffffff', rain: 0 },
  cloudy:   { sky: '#c2cbd4', hemi: 1.25, sun: 0.8, sunc: '#f2f6fa', cloud: 0.95, cc: '#e1e6eb', rain: 0 },
  clearing: { sky: '#a9d3f2', hemi: 1.2,  sun: 1.8, sunc: '#ffffff', cloud: 0.5,  cc: '#f4f6f8', rain: 0 },
  rain:     { sky: '#8f9aa5', hemi: 1.05, sun: 0.35, sunc: '#e4ebf2', cloud: 1.0, cc: '#a4adb6', rain: 1 },
  sun2:     { sky: '#94cdf4', hemi: 1.25, sun: 2.5, sunc: '#ffffff', cloud: 0.1,  cc: '#ffffff', rain: 0 },
  golden:   { sky: '#b9d6f0', hemi: 1.2,  sun: 2.0, sunc: '#fff4e6', cloud: 0.2,  cc: '#ffffff', rain: 0 },
  dusk:     { sky: '#aebfe0', hemi: 1.1,  sun: 1.5, sunc: '#ffe9d6', cloud: 0.3,  cc: '#eef1f7', rain: 0 },
};

/* ---------- 상태 ---------- */
const S = { chat1: false, receipt: false, tag: false, chat2: false, sun: false, item: 0, gsr: false };

/* ---------- 렌더러 ---------- */
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: qs.has('shot') });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(WX.dawn.sky);
scene.fog = new THREE.Fog(WX.dawn.sky, 22, 62);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 160);

const hemi = new THREE.HemisphereLight(0xffffff, 0x8e959c, 1.0);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.castShadow = true;
const small = Math.min(window.innerWidth, window.innerHeight) < 760;
sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 50;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);

/* ---------- 유틸 ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (cur, tgt, k, dt) => cur + (tgt - cur) * (1 - Math.exp(-k * dt));
function angDamp(cur, tgt, k, dt) {
  let d = (tgt - cur) % (PI * 2);
  if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2;
  return cur + d * (1 - Math.exp(-k * dt));
}
function shadowify(o) {
  const list = [];
  o.traverse((m) => { if (m.isMesh) list.push(m); });
  for (let i = 0; i < list.length; i++) { list[i].castShadow = true; list[i].receiveShadow = true; }
  return o;
}
const SKIN = { '#c99072': 1, '#d6a184': 1, '#ac765f': 1, '#a76557': 1, '#e7dfce': 1, '#773f3e': 1, '#263037': 1 };
function cloneTint(src, hue, light) {
  const o = src.clone(true);
  const list = [];
  o.traverse((m) => { if (m.isMesh) list.push(m); });
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    const mat = m.material.clone();
    if (!SKIN[mat.name]) {
      const hsl = {}; mat.color.getHSL(hsl);
      mat.color.setHSL((hsl.h + hue + 1) % 1, clamp(hsl.s * 1.05, 0, 1), clamp(hsl.l + (light || 0), 0.05, 0.9));
    }
    m.material = mat;
  }
  return o;
}
function textPlane(text, w, h, o) {
  o = o || {};
  const c = document.createElement('canvas');
  const px = 256; c.width = Math.round(px * w / h); c.height = px;
  const g = c.getContext('2d');
  g.fillStyle = o.bg || '#f1e6cf'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = o.fg || '#2a2f31';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 ' + Math.round(px * (o.size || 0.62)) + 'px "Pretendard Variable","Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';
  g.fillText(text, c.width / 2, c.height / 2 + px * 0.03);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
}

/* ---------- 모델 불러오기 ---------- */
const NAMES = ['market_alley', 'shop_chip', 'shop_exchange', 'shop_jewelry', 'hero_walk', 'hero_phone', 'grandma_sit', 'grandma_basket', 'crowd_a', 'crowd_b', 'crowd_c', 'seesaw', 'weights', 'umbrella', 'sunglasses_silver', 'shop_pension', 'item_staples', 'item_dividend', 'item_tips', 'item_gold'];
const M = {};
const loader = new GLTFLoader();
let loaded = 0;
async function loadAll() {
  // GLB는 base64로 묶어 두고 atob -> parse (아이폰 사파리의 큰 파일 fetch 문제 회피)
  for (let i = 0; i < NAMES.length; i++) {
    const n = NAMES[i], bin = atob(MODELS[n]), buf = new Uint8Array(bin.length);
    for (let j = 0; j < bin.length; j++) buf[j] = bin.charCodeAt(j);
    const g = await new Promise((res, rej) => loader.parse(buf.buffer, '', res, rej));
    M[n] = shadowify(g.scene);
    loaded++; $('#lp').style.width = Math.round(loaded / NAMES.length * 100) + '%';
  }
  try { await Promise.race([document.fonts.load('800 40px "Pretendard Variable"', '반도체환전소금은방원달러'), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
}

/* ---------- 세계 만들기 ---------- */
const W = {};
function place(o, x, y, z, ry, s) { o.position.set(x, y, z); if (ry !== undefined) o.rotation.y = ry; if (s) o.scale.setScalar(s); scene.add(o); return o; }

function recolor(o, map) {
  const list = []; o.traverse((m) => { if (m.isMesh) list.push(m); });
  for (let i = 0; i < list.length; i++) { const c = map[list[i].material.name]; if (c) list[i].material.color.set(c); }
}
function cleanUp(o) {
  // 누런 벽·바닥색을 흰빛·회색으로: 밝은 무채색 계열만 채도를 덜어 낸다 (나무·기와는 그대로)
  const list = []; o.traverse((m) => { if (m.isMesh) list.push(m); });
  const hsl = {};
  for (let i = 0; i < list.length; i++) {
    const mat = list[i].material; mat.color.getHSL(hsl);
    if (hsl.l > 0.42 && hsl.s < 0.35) mat.color.setHSL(hsl.h, hsl.s * 0.3, Math.min(0.92, hsl.l + (hsl.l > 0.6 ? 0.07 : 0.02)));
  }
}
function build() {
  // 식별색: 주인공 벽돌색 점퍼, 할머니 자주색 정장, 초록 우산
  const heroC = { '#567d78': '#a4513d', '#608781': '#b45d47', '#394c61': '#3b3e44' };
  cleanUp(M.market_alley);
  recolor(M.hero_walk, heroC); recolor(M.hero_phone, heroC);
  const granC = { '#393d45': '#6a3350', '#41444b': '#77405d' };
  recolor(M.grandma_sit, granC); recolor(M.grandma_basket, granC);
  recolor(M.umbrella, { '#394b65': '#2f5f49', '#2e3d54': '#285240', '#28374e': '#214636' });

  // 바닥
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 200), new THREE.MeshLambertMaterial({ color: 0x9aa0a6 }));
  ground.rotation.x = -PI / 2; ground.position.set(20, -0.105, -30); ground.receiveShadow = true; scene.add(ground);

  // 골목 (동쪽 건물은 걷어내고 서쪽만 남긴 단면)
  for (let i = -1; i < 8; i++) {
    const seg = M.market_alley.clone(true);
    const east = seg.getObjectByName('East_market_buildings');
    if (east) east.visible = false;
    place(seg, 0, 0, -10.8 * i);
  }

  // 가게 세 곳
  const sign = (shop, txt, bg, fg) => { const p = textPlane(txt, 2.36, 0.24, { bg, fg }); p.position.set(0, 2.217, 0.81); shop.add(p); };
  W.chip = place(M.shop_chip, SHOP_X, SHOP_Y, Z_CHIP, PI / 2);
  sign(W.chip, '반도체 상회', '#ffffff', '#13294b');
  const ch = W.chip.getObjectByName('Chair'); if (ch) ch.visible = false;
  W.gSit = M.grandma_sit; W.gSit.position.set(0.55, 0.09, 0.0); W.gSit.rotation.y = -0.35; W.chip.add(W.gSit);

  W.ex = place(M.shop_exchange, SHOP_X, SHOP_Y, Z_EX, PI / 2);
  sign(W.ex, '환전소', '#ffffff', '#13294b');
  const rb = textPlane('키움증권 단기 전망  ▼', 1.62, 0.19, { bg: '#1a2226', fg: '#ffb44a', size: 0.56 });
  rb.position.set(-0.35, 1.968, 0.71); W.ex.add(rb);

  W.jw = place(M.shop_jewelry, SHOP_X, SHOP_Y, Z_JW, PI / 2);
  sign(W.jw, '금은방', '#ffffff', '#13294b');
  W.sg = M.sunglasses_silver.clone(true);
  W.sg.scale.setScalar(2.6); W.sg.position.set(0.0, 0.92, 0.62); W.sg.rotation.x = -0.25; W.jw.add(W.sg);

  // 우산 몇 개
  const ux = [[-1.9, Z_EX + 1.75, 0.2], [-1.92, Z_EX + 1.95, -0.25]];
  for (let i = 0; i < ux.length; i++) { const u = M.umbrella.clone(true); place(u, ux[i][0], 0.02, ux[i][1]); u.rotation.z = ux[i][2]; u.rotation.x = 0.12; W.umb = u; }

  // 반도체 가게 앞 사람들
  const P = (src, hue, x, z, ry, li) => place(cloneTint(M[src], hue, li), x, 0, z, ry);
  W.door = P('crowd_b', 0.0, -1.0, Z_CHIP + 1.85, -PI * 0.62);
  P('crowd_a', 0.0, 0.0, Z_CHIP - 1.25, -PI * 0.42);
  P('crowd_c', 0.08, 0.45, Z_CHIP - 2.05, -PI * 0.38, 0.04);
  P('crowd_b', 0.55, -0.55, Z_CHIP - 2.2, -PI * 0.3);
  P('crowd_a', 0.4, -0.7, Z_CHIP + 1.9, -PI * 0.62, 0.05);
  W.lateAnchor = new THREE.Vector3(0.0, 1.95, Z_CHIP - 1.75);

  // 환전소 줄
  P('crowd_a', 0.3, -1.2, Z_EX + 0.35, -PI / 2);
  P('crowd_b', 0.72, -1.15, Z_EX + 1.25, PI);
  P('crowd_a', 0.62, -1.2, Z_EX + 2.05, PI, 0.06);
  W.exporter = place(M.crowd_c, -1.15, 0, Z_EX + 2.9, PI * 0.82);

  // 시소
  W.see = place(M.seesaw, 0.35, 0, Z_SEE, PI / 2);
  W.plank = W.see.getObjectByName('Seesaw_moving_plank');
  W.silver = M.sunglasses_silver.clone(true); W.silver.scale.setScalar(1.7); W.silver.position.set(-1.37, 0.0, 0); W.plank.add(W.silver);
  const wsrc = M.weights;
  const pick = (name) => { const o = wsrc.getObjectByName(name).clone(true); o.position.set(0, 0, 0); return o; };
  W.wRate = pick('Large_cast_iron_weight'); W.wRate.position.set(1.0, 0.045, 0); W.plank.add(W.wRate);
  W.wUsd = pick('Medium_cast_iron_weight'); W.wUsd.position.set(1.36, 0.045, 0); W.plank.add(W.wUsd);
  W.wCu = pick('Small_cast_iron_weight'); W.wCu.position.set(0.66, 0.045, 0); W.plank.add(W.wCu);

  const lean = M.umbrella.clone(true); place(lean, -1.75, 0.02, Z_SEE + 2.9); lean.rotation.z = 0.2;

  // 연금 좌판
  W.pen = place(M.shop_pension, -1.55, 0, Z_PEN, PI / 2);
  { const p = textPlane('연금 좌판', 1.1, 0.2, { bg: '#ffffff', fg: '#13294b', size: 0.6 }); p.position.set(0, 0.56, 0.47); W.pen.add(p); }
  W.items = [M.item_staples, M.item_dividend, M.item_tips, M.item_gold];
  for (let i = 0; i < 4; i++) {
    const spot = W.pen.getObjectByName('Display_spot_' + (i + 1));
    const it = W.items[i]; it.scale.setScalar(i === 3 ? 1.5 : 1.15);
    if (spot) spot.add(it); else { it.position.set(-0.94 + i * 0.63, 0.77, 0.06); W.pen.add(it); }
  }

  // 주인공, 할머니
  W.walk = place(M.hero_walk, 0.5, 0, 3, PI);
  W.phone = place(M.hero_phone, 0.5, 0, 3, PI);
  W.gEx = place(M.grandma_basket.clone(true), -1.25, 0, Z_EX - 1.75, PI * 0.25);
  W.gJw = place(M.grandma_basket.clone(true), -1.2, 0, Z_JW - 1.45, -PI * 0.3);
  W.gEnd = place(M.grandma_basket, -0.15, 0, Z_END, PI * 0.12);

  // 구름
  W.clouds = new THREE.Group(); scene.add(W.clouds);
  W.cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0, flatShading: true, depthWrite: false, fog: false });
  const ico = new THREE.IcosahedronGeometry(1, 1);
  const cp = [[-6, 8.6, -6, 2.2], [-3, 9.4, 3, 1.8], [-8, 9.8, 9, 2.6], [-5, 8.9, -14, 2.0], [-9, 10.5, -3, 3.0], [-2.5, 10.2, 12, 1.7], [-7, 9.2, 18, 2.3], [-4, 9.9, -20, 2.4]];
  for (let i = 0; i < cp.length; i++) {
    const g = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const b = new THREE.Mesh(ico, W.cloudMat);
      b.position.set((j - 1.5) * 0.95, Math.sin(j * 2.1 + i) * 0.22, Math.cos(j * 1.7 + i) * 0.4);
      b.scale.set(1, 0.62, 0.9).multiplyScalar(0.75 + ((i * 3 + j * 5) % 4) * 0.12);
      g.add(b);
    }
    g.position.set(cp[i][0], cp[i][1], cp[i][2]); g.scale.setScalar(cp[i][3]); g.rotation.y = PI / 2 + i * 0.3;
    g.userData.z0 = cp[i][2];
    W.clouds.add(g);
  }

  // 비
  const RN = 520, pos = new Float32Array(RN * 6);
  W.rainSeed = [];
  for (let i = 0; i < RN; i++) W.rainSeed.push([Math.random() * 16 - 9, Math.random() * 9, Math.random() * 22 - 11, 9 + Math.random() * 4]);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  W.rainMat = new THREE.LineBasicMaterial({ color: 0xe8f1f5, transparent: true, opacity: 0, fog: false });
  W.rain = new THREE.LineSegments(rg, W.rainMat); W.rain.frustumCulled = false; scene.add(W.rain);
}

/* ---------- 3D 위 라벨 ---------- */
const L = [];
function label(cls, html, anchor, show) {
  const el = document.createElement('div'); el.className = 'lb ' + cls; el.innerHTML = html;
  $('#labels').appendChild(el); const it = { el, anchor, show }; L.push(it); return it;
}
const tmp = new THREE.Vector3();
function wp(obj, dy) { return () => { obj.getWorldPosition(tmp); tmp.y += dy; return tmp; }; }
function buildLabels() {
  const in3 = () => span('receipt', 'pick') && S.receipt;
  label('rc', '<span>오르기 전부터 보유</span><b>44.4%</b>', wp(W.gSit, 1.5), in3);
  label('rc', '<span>상승 초기에 매수</span><b>45.7%</b>', wp(W.door, 1.78), in3);
  label('rc late', '<span>오른 뒤에 매수</span><b>9.9%</b>', () => tmp.copy(W.lateAnchor), in3);
  label('tg', '달러', wp(W.umb, 1.05), () => span('exwalk', 'board'));
  label('sp', '어? 사러 오신 거 아니에요?', wp(W.walk, 1.9), () => U > I.exq - 0.12 && U < I.exq + 0.22);
  label('sp', '저는 달러가 있어요. 수출하고 받은 건데,<br>오늘 원화로 바꿀까 해서요.', wp(W.exporter, 1.92), () => U > I.exq + 0.22 && U < I.deposit + 0.7);
  W.tagLb = label('tg', '54달러', wp(W.sg, 0.62), () => span('jwwalk', 'tag'));
  const inS = () => span('seesaw', 'deficit');
  label('wt', '미국 금리', wp(W.wRate, 0.66), inS);
  label('wt', '달러', wp(W.wUsd, 0.36), inS);
  label('wt', '은 대신 구리', wp(W.wCu, 0.36), () => span('solar', 'deficit'));
  W.priceLb = label('pr', '은값 ▼', wp(W.silver, 0.62), inS);

  const IN = ['필수소비재', '배당주', '물가채', '금'];
  W.itemLb = [];
  for (let i = 0; i < 4; i++) W.itemLb.push(label('tg', IN[i], wp(W.items[i], 0.62), () => U > I.corr - 0.25 && U < (i === 3 ? I.goldc : I.items) + 0.7));
  label('sp', '물가가 계속 오르면 연금엔 뭘 담아 둬야 할지…', wp(W.walk, 1.9), () => U > I.penwalk - 0.1 && U < I.penwalk + 0.6);
  label('sp', '그래서 오늘은 뭐 사셨어요?', wp(W.walk, 1.9), () => U > I.end - 0.15 && U < I.end + 0.2);
  // A씨 혼잣말: 가게마다 '좀 더 보고' 미루다 마지막에 마음을 정한다
  const hh = (dy) => () => { (W.phone.visible ? W.phone : W.walk).getWorldPosition(tmp); tmp.y += dy; return tmp; };
  const TH = [
    ['move', '다들 벌써 탔다는데…<br>지금 타도 되나'],
    ['yen2', '엔화는 더 떨어진다며.<br>그때 바꾸지 뭐'],
    ['board', '연말엔 더 싸진다며.<br>좀 더 기다려보자'],
    ['tag', '1분기가 제일 싸다며.<br>내년 1분기에 다시 와보자'],
    ['goldc', '물가랑 금리<br>좀 더 보고 정하자'],
  ];
  for (let i = 0; i < TH.length; i++) { const id = TH[i][0]; label('th', '<i>A씨</i>' + TH[i][1], hh(1.95), () => U > I[id] - 0.08 && U < I[id] + 0.5).pin = true; }
  label('th last', '<i>A씨</i>장바구니는 다 짰다.<br><b>이제 슬슬 사볼까</b>', hh(1.95), () => U > I.out - 0.08 && U < I.out + 0.75).pin = true;
  label('sp', '꼭 뭘 사야 돼?', wp(W.gEnd, 1.9), () => U > I.end + 0.2 && U < I.cash + 0.7);
}
function updateLabels() {
  const w = window.innerWidth, h = window.innerHeight;
  for (let i = 0; i < L.length; i++) {
    const it = L[i]; const on = it.show();
    if (on) {
      const v = it.anchor(); v.project(camera);
      let ok = v.z < 1 && v.z > -1;
      if (it.pin) {
        // 주인공이 화면 밖이면 혼잣말을 화면 위쪽 가운데에 띄운다
        const off = !ok || v.x < -0.85 || v.x > 0.85 || v.y > 0.9 || v.y < -0.6;
        it.el.classList.toggle('pin', off);
        if (off) { v.set(0, portrait ? 0.62 : 0.55, 0); ok = true; }
      }
      const hw = it.el.offsetWidth / 2 + 8;
      const sx = hw * 2 < w ? clamp((v.x * 0.5 + 0.5) * w, hw, w - hw) : (v.x * 0.5 + 0.5) * w;
      it.el.style.transform = 'translate(-50%,-100%) translate(' + sx.toFixed(1) + 'px,' + ((-v.y * 0.5 + 0.5) * h - 6).toFixed(1) + 'px)';
      it.el.classList.toggle('on', ok);
    } else it.el.classList.remove('on');
  }
}

/* ---------- 스크롤 ---------- */
let U = 0, vh = 1, portrait = false;
const cards = STEPS.map((st) => document.getElementById('c-' + st.id));
const covers = [];
let curCard = -1;
function layout() {
  const w = window.innerWidth, h = window.innerHeight; vh = h;
  $('#scroller').style.height = (N * h) + 'px';
  renderer.setSize(w, h, false);
  portrait = w / h < 0.9;
  camera.aspect = w / h; camera.fov = portrait ? 52 : 38;
  if (portrait) camera.setViewOffset(w, h, 0, Math.round(h * 0.17), w, h);
  else if (w > 900) camera.setViewOffset(w, h, -Math.round(Math.min(w * 0.16, 290)), 0, w, h);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  placeHeroes();
}
/* 주인공이 글판에 가려지거나 화면 밖이면, 그 장면에서 보이는 자리로 옮겨 세운다 */
const camT = new THREE.PerspectiveCamera();
const rayT = new THREE.Raycaster(), ndcT = new THREE.Vector2(), planeT = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitT = new THREE.Vector3();
const pA = new THREE.Vector3(), pB = new THREE.Vector3();
function stagePose(st) {
  const ca = new THREE.Vector3(st.cam[0], st.cam[1], st.cam[2]), lo = new THREE.Vector3(st.look[0], st.look[1], st.look[2]);
  if (portrait) { lo.x = lerp(lo.x, st.hero0[0], 0.3); lo.z = lerp(lo.z, st.hero0[1], 0.3); ca.sub(lo).multiplyScalar(1.28).add(lo); ca.y += 0.25; }
  camT.copy(camera); camT.position.copy(ca); camT.lookAt(lo); camT.updateMatrixWorld(); camT.matrixWorldInverse.copy(camT.matrixWorld).invert();
  return ca;
}
function heroBox(x, z, w, h) {
  pA.set(x, 0.02, z).project(camT); pB.set(x, 1.85, z).project(camT);
  if (pA.z > 1 || pB.z > 1 || pA.z < -1) return null;
  const fx = (pA.x * 0.5 + 0.5) * w, fy = (-pA.y * 0.5 + 0.5) * h, hy = (-pB.y * 0.5 + 0.5) * h;
  const hw = Math.max(10, (fy - hy) * 0.22);
  return { l: fx - hw, r: fx + hw, t: hy - 86, b: fy, hgt: fy - hy };
}
function heroFits(bx, w, h, cr, loose) {
  if (!bx || bx.hgt < (portrait ? 46 : 70) || bx.hgt > h * (loose ? (portrait ? 0.5 : 0.85) : (portrait ? 0.3 : 0.46))) return false;
  if (bx.l < 6 || bx.r > w - 6 || bx.t < (portrait ? 8 : 6) || bx.b > h - 6 + (loose && !portrait ? bx.hgt * 0.4 : 0)) return false;
  if (cr && bx.r > cr.left - 12 && bx.l < cr.right + 12 && bx.b > cr.top - 12 && bx.t < cr.bottom + 12) return false;
  return true;
}
function placeHeroes() {
  const w = window.innerWidth, h = window.innerHeight;
  for (let i = 0; i < N; i++) {
    const st = STEPS[i];
    if (st.chap !== undefined) continue;
    const card = cards[i]; let cr = null;
    if (card) { const r = card.getBoundingClientRect(); cr = { left: r.left, right: r.right, top: r.top - (card.classList.contains('on') ? 0 : -14), bottom: r.bottom }; if (r.height < 2) cr = null; }
    const ca = stagePose(st);
    if (heroFits(heroBox(st.hero0[0], st.hero0[1], w, h), w, h, cr)) { st.hero = st.hero0; continue; }
    const xs = [], ys = [];
    for (let a = 0; a < 11; a++) xs.push(0.1 + a * 0.08);
    const top = cr ? cr.top : h;
    for (let b = 0; b < 9; b++) ys.push(portrait ? top - 14 - b * 32 : h * (1.25 - b * 0.08));
    let best = null, bd = 1e9;
    for (let pass = 0; pass < 2 && !best; pass++)
    for (let a = 0; a < xs.length; a++) for (let b = 0; b < ys.length; b++) {
      ndcT.set(xs[a] * 2 - 1, -(ys[b] / h) * 2 + 1);
      rayT.setFromCamera(ndcT, camT);
      if (!rayT.ray.intersectPlane(planeT, hitT)) continue;
      const x = clamp(hitT.x, -0.9, 2.1), z = hitT.z;
      const d = Math.hypot(x - ca.x, z - ca.z); if (d < 1.6 || d > 13) continue;
      const bx = heroBox(x, z, w, h);
      if (!heroFits(bx, w, h, cr, pass === 1)) continue;
      // 장면의 주인공(가게·물건)이 있는 화면 가운데는 비워 둔다
      pA.set(st.look[0], st.look[1], st.look[2]).project(camT);
      const lx = (pA.x * 0.5 + 0.5) * w, cx = (bx.l + bx.r) / 2;
      const dd = Math.hypot(x - st.hero0[0], z - st.hero0[1]) + Math.max(0, w * 0.22 - Math.abs(cx - lx)) / 40;
      if (dd < bd) { bd = dd; best = [x, z]; }
    }
    if (best) st.hero = [best[0], best[1], Math.atan2(st.look[0] - best[0], st.look[2] - best[1])];
    else st.hero = st.hero0;
  }
  for (let i = 0; i < N; i++) if (STEPS[i].chap !== undefined) STEPS[i].hero = STEPS[i > 0 ? i - 1 : i + 1].hero;
}
function readScroll() {
  U = clamp(window.scrollY / vh, 0, N - 1);
  $('#bar').style.width = (U / (N - 1) * 100).toFixed(2) + '%';
  const i = clamp(Math.floor(U + 0.5), 0, N - 1);
  if (i !== curCard) {
    // 지나친 구간의 인터랙션은 자동으로 열어 둔다
    if (curCard >= 0 && i > curCard) autoDone(i);
    if (curCard >= 0 && W.setSun) resetCard(STEPS[i]);
    for (let k = 0; k < cards.length; k++) if (cards[k]) cards[k].classList.toggle('on', k === i);
    countUp(cards[i]);
    curCard = i;
    placeHeroes();
  }
}
// 숫자 차르르: 카드가 뜰 때 숫자를 0부터 세어 올린다
function countUp(card) {
  if (!card) return;
  const els = card.querySelectorAll('.tiles b, .cols b, .hb b, .rc b, .q4 b');
  for (let i = 0; i < els.length; i++) {
    const el = els[i];
    if (!el.dataset.orig) el.dataset.orig = el.textContent;
    const orig = el.dataset.orig, m = orig.match(/^([^0-9-]*)(-?[0-9][0-9,]*\.?[0-9]*)(.*)$/);
    if (!m) continue;
    const target = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, comma = m[2].indexOf(',') >= 0;
    const t0 = performance.now(), dur = 900;
    if (el._cu) cancelAnimationFrame(el._cu);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = target * e;
      let str = v.toFixed(dec); if (comma) str = Number(str).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      el.textContent = m[1] + str + m[3];
      if (k < 1) el._cu = requestAnimationFrame(step); else el.textContent = orig;
    };
    el._cu = requestAnimationFrame(step);
  }
}
function done(key) { if (S[key]) return; S[key] = true; if (key === 'gsr') $('#gnum').textContent = '87'; const c = $('#c-' + key); if (c) { c.classList.add('done'); if (c.classList.contains('on')) countUp(c); } }
// 다시 돌아온 카드는 누르기 전 상태로 되돌린다
const DRAFT = '지금이라도 뭐 좀 사야 하나?';
function resetCard(st) {
  if (!st) return;
  const id = st.id, c = $('#c-' + id);
  if (id === 'chat1') { clearInterval(W.delIv); S.chat1 = false; c.classList.remove('done'); document.querySelector('#c-chat1 .draft em').textContent = DRAFT; }
  else if (id === 'gsr') { S.gsr = false; c.classList.remove('done'); cancelAnimationFrame(W.gIv); $('#gnum').textContent = '0'; }
  else if (id === 'receipt') { S.receipt = false; c.classList.remove('done'); }
  else if (id === 'tag') { S.tag = false; c.classList.remove('done'); $('#tag').classList.remove('flip', 'hold'); W.tagLb.el.textContent = '54달러'; }
  else if (id === 'chat2') { S.chat2 = false; c.classList.remove('done'); $('#myans').textContent = ''; $('#myafter').textContent = ''; }
  else if (id === 'seesaw') { W.setSun(false); }
  else if (id === 'items') { W.setItem(0); }
}
function autoDone(i) {
  if (i > I.chat1 && I.chat1 !== undefined) done('chat1');
  if (i > I.receipt) done('receipt');
  if (i > I.gsr) done('gsr');
  if (i > I.tag) { $('#tag').classList.add('flip'); W.tagLb.el.textContent = '2027년 4분기 예상'; done('tag'); }
}

/* ---------- 인터랙션 ---------- */
function bindUI() {
  $('#b-del').addEventListener('click', () => {
    const em = document.querySelector('#c-chat1 .draft em'); let t = em.textContent;
    clearInterval(W.delIv); const iv = W.delIv = setInterval(() => { t = t.slice(0, -1); em.textContent = t; if (!t) { clearInterval(iv); done('chat1'); } }, 50);
  });
  $('#b-rc').addEventListener('click', () => done('receipt'));
  $('#b-gold').addEventListener('click', () => {
    if (S.gsr) return; done('gsr');
    const t0 = performance.now(), el = $('#gnum');
    const step = (now) => { const k = Math.min(1, (now - t0) / 2200); el.textContent = Math.round(87 * k); if (k < 1) W.gIv = requestAnimationFrame(step); };
    W.gIv = requestAnimationFrame(step);
  });

  // 가격표: 길게 눌러 뒤집기 (짧은 탭 대체 버튼 '뒤집기')
  const tag = $('#tag'); let tm = 0;
  const flip = () => {
    if (tag.classList.contains('flip')) return;
    tag.classList.remove('hold'); tag.classList.add('flip');
    W.tagLb.el.textContent = '2027년 4분기 예상';
    setTimeout(() => done('tag'), 900);
  };
  const cancel = () => { clearTimeout(tm); tag.classList.remove('hold'); };
  tag.addEventListener('pointerdown', (e) => { e.preventDefault(); if (tag.classList.contains('flip')) return; tag.classList.add('hold'); tm = setTimeout(flip, 450); });
  tag.addEventListener('pointerup', cancel); tag.addEventListener('pointerleave', cancel); tag.addEventListener('pointercancel', cancel);
  tag.addEventListener('contextmenu', (e) => e.preventDefault());
  tag.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  $('#b-flip').addEventListener('click', flip);
  tag.addEventListener('click', flip);

  // 날씨: 길게 누르면 한 번 바뀌고 유지, 다시 누르면 되돌아감 (탭 버튼 '비 예보 / 갬 예보')
  const hold = $('#hold'); let hm = 0;
  const setSun = (v) => {
    S.sun = v;
    $('#b-rain').classList.toggle('act', !v); $('#b-sun').classList.toggle('act', v);
    $('#wxr').classList.toggle('off', v); $('#wxs').classList.toggle('off', !v);
  };
  const hcancel = () => { clearTimeout(hm); hold.classList.remove('down'); };
  hold.addEventListener('pointerdown', (e) => { e.preventDefault(); hold.classList.add('down'); hm = setTimeout(() => { hold.classList.remove('down'); setSun(!S.sun); }, 450); });
  hold.addEventListener('pointerup', hcancel); hold.addEventListener('pointerleave', hcancel); hold.addEventListener('pointercancel', hcancel);
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  hold.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); setSun(!S.sun); } });
  $('#b-rain').addEventListener('click', () => setSun(false));
  $('#b-sun').addEventListener('click', () => setSun(true));
  W.setSun = setSun;

  // 좌판 물건 고르기
  const ib = document.querySelectorAll('#c-items .seg4 button'), ip = document.querySelectorAll('#c-items .ipane');
  const setItem = (k) => {
    S.item = k; cur.pop = 1;
    for (let i = 0; i < 4; i++) { ib[i].classList.toggle('act', i === k); ip[i].classList.toggle('off', i !== k); W.itemLb[i].el.classList.toggle('sel', i === k); }
  };
  for (let i = 0; i < ib.length; i++) ib[i].addEventListener('click', () => setItem(i));
  W.setItem = setItem; setItem(0);

  // 마지막 답장: 고른 글자 그대로 말풍선이 된다
  const ob = document.querySelectorAll('#c-chat2 .opts button');
  for (let i = 0; i < ob.length; i++) ob[i].addEventListener('click', (e) => { const t = e.currentTarget; $('#myans').textContent = t.textContent; $('#myafter').textContent = t.getAttribute('data-after'); done('chat2'); });
}

/* ---------- 매 프레임 ---------- */
const cur = { cam: new THREE.Vector3(), look: new THREE.Vector3(), hx: 0.5, hz: 3, hry: PI * 0.42, tilt: -0.15, wS: 1, gz: Z_END, first: true };
const wx = { sky: new THREE.Color(WX.dawn.sky), sunc: new THREE.Color(WX.dawn.sunc), cc: new THREE.Color(WX.dawn.cc), hemi: 0.95, sun: 0.9, cloud: 0.25, rain: 0 };
const tc = new THREE.Color(), va = new THREE.Vector3(), vb = new THREE.Vector3();
let last = performance.now(), clock = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
  const i = clamp(Math.floor(U), 0, N - 2), f = U - i;
  const k = sstep(0.42, 1.0, f);
  const A = STEPS[i], B = STEPS[i + 1];

  // 카메라
  va.set(lerp(A.cam[0], B.cam[0], k), lerp(A.cam[1], B.cam[1], k), lerp(A.cam[2], B.cam[2], k));
  vb.set(lerp(A.look[0], B.look[0], k), lerp(A.look[1], B.look[1], k), lerp(A.look[2], B.look[2], k));
  if (portrait) {
    // 모바일: 시선을 주인공 쪽으로 당겨 화면 끝에서 잘리지 않게
    const hx0 = lerp(A.hero0[0], B.hero0[0], k), hz0 = lerp(A.hero0[1], B.hero0[1], k);
    vb.x = lerp(vb.x, hx0, 0.3); vb.z = lerp(vb.z, hz0, 0.3);
    va.sub(vb).multiplyScalar(1.28).add(vb); va.y += 0.25;
  }
  if (cur.first) { cur.cam.copy(va); cur.look.copy(vb); }
  cur.cam.x = damp(cur.cam.x, va.x, 5, dt); cur.cam.y = damp(cur.cam.y, va.y, 5, dt); cur.cam.z = damp(cur.cam.z, va.z, 5, dt);
  cur.look.x = damp(cur.look.x, vb.x, 5, dt); cur.look.y = damp(cur.look.y, vb.y, 5, dt); cur.look.z = damp(cur.look.z, vb.z, 5, dt);
  camera.position.copy(cur.cam); camera.lookAt(cur.look);

  // 주인공
  const tx = lerp(A.hero[0], B.hero[0], k), tz = lerp(A.hero[1], B.hero[1], k);
  const pz = cur.hz, px = cur.hx;
  cur.hx = cur.first ? tx : damp(cur.hx, tx, 6, dt); cur.hz = cur.first ? tz : damp(cur.hz, tz, 6, dt);
  const speed = Math.hypot(cur.hx - px, cur.hz - pz) / Math.max(dt, 0.001);
  const moving = speed > 0.25;
  let try_ = lerp(A.hero[2], B.hero[2], k);
  if (moving) try_ = Math.atan2(cur.hx - px, cur.hz - pz);
  cur.hry = cur.first ? try_ : angDamp(cur.hry, try_, 8, dt);
  const phoneMode = (U < I.chat1 + 0.5 && !S.chat1) || U > I.chat2 - 0.28;
  const hero = phoneMode ? W.phone : W.walk;
  W.phone.visible = phoneMode; W.walk.visible = !phoneMode;
  const bob = moving ? Math.abs(Math.sin(clock * 9)) * 0.045 : 0;
  hero.position.set(cur.hx, bob, cur.hz); hero.rotation.y = cur.hry;
  hero.rotation.z = moving ? Math.sin(clock * 9) * 0.035 : 0;

  // 할머니는 마지막에 골목 끝으로 걸어 나간다
  const gzT = U > I.chat2 - 0.25 ? Z_END - 7.5 : Z_END;
  const gp = cur.gz; cur.gz = damp(cur.gz, gzT, 0.9, dt);
  const gMove = Math.abs(cur.gz - gp) / Math.max(dt, 0.001) > 0.2;
  W.gEnd.position.z = cur.gz; W.gEnd.position.y = gMove ? Math.abs(Math.sin(clock * 7)) * 0.03 : 0;
  W.gEnd.rotation.y = angDamp(W.gEnd.rotation.y, gMove ? PI : PI * 0.12, 5, dt);
  W.gEnd.visible = U > I.supply + 0.3;
  W.gEx.visible = U < I.jwwalk + 0.6; W.gJw.visible = U > I.board + 0.3 && U < I.seesaw + 0.6;

  // 날씨
  let name = f < 0.5 ? A.w : B.w;
  if (name === 'seesaw') name = S.sun ? 'sun2' : 'rain';
  const T = WX[name], wk = 1 - Math.exp(-2.6 * dt);
  wx.sky.lerp(tc.set(T.sky), wk); wx.sunc.lerp(tc.set(T.sunc), wk); wx.cc.lerp(tc.set(T.cc), wk);
  wx.hemi = lerp(wx.hemi, T.hemi, wk); wx.sun = lerp(wx.sun, T.sun, wk); wx.cloud = lerp(wx.cloud, T.cloud, wk); wx.rain = lerp(wx.rain, T.rain, wk);
  scene.background.copy(wx.sky); scene.fog.color.copy(wx.sky);
  hemi.intensity = wx.hemi; sun.intensity = wx.sun; sun.color.copy(wx.sunc);
  sun.target.position.set(cur.look.x, 0, cur.look.z); sun.position.set(cur.look.x + 7, 11, cur.look.z + 5);
  W.cloudMat.opacity = wx.cloud * 0.92; W.cloudMat.color.copy(wx.cc); W.clouds.visible = wx.cloud > 0.02;
  W.clouds.position.z = cur.look.z;
  for (let c = 0; c < W.clouds.children.length; c++) { const g = W.clouds.children[c]; g.position.z = g.userData.z0 + Math.sin(clock * 0.08 + c) * 1.2; }
  W.rain.visible = wx.rain > 0.02; W.rainMat.opacity = wx.rain * 0.55;
  if (W.rain.visible) {
    const a = W.rain.geometry.attributes.position.array;
    for (let r = 0; r < W.rainSeed.length; r++) {
      const s = W.rainSeed[r]; s[1] -= s[3] * dt; if (s[1] < 0) s[1] = 9;
      const o = r * 6; a[o] = cur.look.x + s[0]; a[o + 1] = s[1]; a[o + 2] = cur.look.z + s[2];
      a[o + 3] = a[o] - 0.03; a[o + 4] = s[1] + 0.32; a[o + 5] = a[o + 2];
    }
    W.rain.geometry.attributes.position.needsUpdate = true;
  }

  // 시소
  const cu = U > I.solar - 0.25;
  const tiltT = S.sun ? (cu ? 0.07 : 0.14) : -0.15;
  cur.tilt = damp(cur.tilt === undefined ? -0.15 : cur.tilt, tiltT, 3.2, dt);
  W.plank.rotation.z = cur.tilt + Math.sin(clock * 1.7) * 0.004;
  cur.wS = damp(cur.wS, S.sun ? 0.5 : 1.3, 4, dt);
  cur.wY = damp(cur.wY || 0, S.sun ? 0.55 : 0, 4, dt);
  W.wRate.position.y = 0.045 + cur.wY; W.wUsd.position.y = 0.045 + cur.wY;
  W.wRate.scale.setScalar(cur.wS); W.wUsd.scale.setScalar(cur.wS);
  cur.sg = damp(cur.sg || 1, S.sun ? 1.45 : 0.85, 4, dt); W.silver.scale.setScalar(1.7 * cur.sg);
  W.wCu.visible = cu;
  const up = cur.tilt > 0.02;
  if (W.priceLb.up !== up) { W.priceLb.up = up; W.priceLb.el.textContent = up ? '은값 ▲' : '은값 ▼'; }

  // 좌판에서 고른 물건이 살짝 떠오른다
  cur.pop = damp(cur.pop || 0, 0, 3, dt);
  const selOn = span('items', 'goldc');
  for (let q = 0; q < 4; q++) {
    const on = selOn && (U > I.goldc - 0.3 ? q === 3 : q === S.item);
    W.items[q].position.y = damp(W.items[q].position.y, on ? 0.09 + cur.pop * 0.06 : 0, 8, dt);
    W.items[q].rotation.y = on ? W.items[q].rotation.y + dt * 0.9 : damp(W.items[q].rotation.y, 0, 5, dt);
  }

  // 챕터 구분 화면
  let cov = 0;
  for (let c = 0; c < covers.length; c++) {
    const d = Math.abs(U - I['ch' + c]);
    const o = c === 0 && U < I.ch0 ? 1 : 1 - sstep(0.36, 0.5, d);
    if (covers[c].o !== o) { covers[c].o = o; covers[c].el.classList.toggle('show', o > 0.5); covers[c].el.style.opacity = o.toFixed(3); covers[c].el.style.visibility = o > 0.001 ? 'visible' : 'hidden'; }
    if (o > cov) cov = o;
  }
  if (cur.cov !== cov) { cur.cov = cov; $('#labels').style.opacity = (1 - cov).toFixed(3); $('#bar').style.opacity = cov > 0.5 ? 0 : 1; }

  cur.first = false;
  renderer.render(scene, camera);
  updateLabels();
  requestAnimationFrame(frame);
}

/* ---------- 시작 ---------- */
(async function start() {
  layout();
  await loadAll();
  build(); buildLabels(); bindUI();
  for (let c = 0; c < CHAPS.length; c++) {
    const el = document.createElement('div'); el.className = 'cv' + (c === 0 ? ' first' : '');
    el.style.backgroundImage = 'url(./img/' + CHAPS[c][1] + '.jpg)';
    if (CHAPS[c][4]) el.style.setProperty('--mpos', CHAPS[c][4]);
    if (CHAPS[c][5]) el.classList.add(CHAPS[c][5]);
    el.innerHTML = '<div class="cvt"><em>' + CHAPS[c][2] + '</em><b>' + CHAPS[c][3] + '</b>' + (c === 0 ? '<span>아래로 스크롤</span>' : '') + '</div><i>AI 생성 이미지</i>';
    $('#covers').appendChild(el); covers.push({ el, o: -1 });
  }
  window.addEventListener('resize', () => { layout(); readScroll(); });
  window.addEventListener('scroll', readScroll, { passive: true });
  if (qs.has('t')) { window.scrollTo(0, parseFloat(qs.get('t')) * vh); }
  readScroll();
  if (qs.has('all')) { autoDone(N); if (qs.get('all') === '2') { $('#myans').textContent = '시장조사 좀 하고 왔어'; $('#myafter').textContent = 'A씨의 장바구니는 비었지만, 시장조사 메모는 가득 찼습니다.'; done('chat2'); } }
  if (qs.has('sun')) W.setSun(true);
  if (qs.has('item')) W.setItem(parseInt(qs.get('item'), 10));
  $('#loading').classList.add('off');
  requestAnimationFrame((t) => { last = t; frame(t); });
  setTimeout(() => { window.DONE = true; }, qs.has('shot') ? 1800 : 0);
})();
