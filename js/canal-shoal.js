// 第 100 輪：運河之都左右兩邊的「怪物大世界地圖」：半淹水的淺水池地形，住著熱帶魚、獅子魚、河豚、腔棘魚……（等級比鬼島全部小怪都高）
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, SH = G.SH = {}, px = A.px, hash = A.hash;
const CZ = -645, Z0 = CZ - 49, Z1 = CZ + 49, IN = 34.9, OUT = 107;
D.SHOAL = { CZ, Z0, Z1, IN, OUT, gate: 3 };
D.SECRET_SCENES.rooms.canalWest = { room: { x0: -OUT, x1: -IN, z0: Z0, z1: Z1 }, spawn: [-40, CZ] };
D.SECRET_SCENES.rooms.canalEast = { room: { x0: IN, x1: OUT, z0: Z0, z1: Z1 }, spawn: [40, CZ] };
D.CANAL_ROOMS = ['canalTown', 'canalWest', 'canalEast'];

// ── 怪物：全部是水裡的魚（base 數值跟遠古遺跡同級，等級 62～78 會再放大）─────────
Object.assign(D.MOBS, {
  tropfish: { n: '熱帶魚', hp: 300, atk: 46, def: 18, spd: 5.6, range: 1.4, gap: 0.9, h: 1.0, dodge: 20, fly: true },
  archer:   { n: '射水魚', hp: 340, atk: 48, def: 18, spd: 3.6, range: 6, gap: 1.4, h: 1.1, ranged: '#4fc3f7', blindHit: 15 },
  lionfish: { n: '獅子魚', hp: 430, atk: 52, def: 26, spd: 3.8, range: 1.6, gap: 1.2, h: 1.3, poison: 0.18, thorns: 15 },
  blowfish: { n: '河豚', hp: 540, atk: 46, def: 36, spd: 2.8, range: 1.5, gap: 1.4, h: 1.2, thorns: 25, poison: 0.12 },
  coela:    { n: '腔棘魚', hp: 780, atk: 58, def: 46, spd: 3, range: 1.8, gap: 1.5, h: 1.5, rescue: 0.08 },
  moray:    { n: '海鱔', hp: 480, atk: 60, def: 24, spd: 4.8, range: 2.2, gap: 1.0, h: 1.2, dodge: 10 },
});
D.FOREST.zones.push(
  { n: '淹水的熱帶淺灘', icon: '🐠', x0: -OUT, x1: -IN, z0: Z0, z1: Z1, lv: [62, 70], dx: [IN, OUT], noMap: true, mobs: ['tropfish', 'tropfish', 'archer', 'blowfish', 'lionfish'] },
  { n: '腔棘魚的古老淺沼', icon: '🐡', x0: IN, x1: OUT, z0: Z0, z1: Z1, lv: [68, 78], dx: [IN, OUT], noMap: true, mobs: ['coela', 'coela', 'moray', 'lionfish', 'blowfish', 'archer'] },
);
// 運河之都左右兩邊的出口名牌（點了會走到出口）
Object.assign(D.PLACES, {
  shoalWestGate: { n: '← 淹水的熱帶淺灘', x: -33.4, z: CZ, door: [-33.6, CZ], small: true, labelH: 3.4 },
  shoalEastGate: { n: '腔棘魚的古老淺沼 →', x: 33.4, z: CZ, door: [33.6, CZ], small: true, labelH: 3.4 },
});
const enter0 = G.AT.enter;
G.AT.enter = id => id === 'shoalWestGate' || id === 'shoalEastGate' ? true : enter0(id);

// ── 魚的像素圖（朝右）───────────────────────────────────────────────
const cache = {};
const mk = (key, w, h, fn, outline = '#0b1a24') => { if (cache[key]) return cache[key]; const c = A.cv(w, h), g = c.getContext('2d'); fn(g); if (outline) A.outline(c, outline); return (cache[key] = c); };
const blob = (g, cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
const tail = (g, x, cy, len, half, col, s) => { for (let i = 0; i < len; i++) { const hh = Math.round(1 + (half - 1) * i / (len - 1)); px(g, x - i, cy - hh + s, 1, hh * 2 + 1, col); } };
const eye = (g, x, y, big) => { px(g, x, y, big ? 3 : 2, big ? 3 : 2, '#ffffff'); px(g, x + 1, y + (big ? 1 : 0), 1, 1, '#111'); };
A.registerMobArt({
  // 熱帶魚：橘色身體、白色條紋（黑邊）、黃色鰭
  tropfish: f => mk('tropfish' + f, 22, 16, g => {
    const s = f ? 1 : 0;
    tail(g, 5, 8, 5, 4, '#ff9800', s);
    blob(g, 12, 8, 7, 5, '#ff7a1a'); blob(g, 12, 6, 5, 2, '#ffa040');
    for (const x of [9, 14]) { px(g, x - 1, 3, 1, 10, '#222'); px(g, x, 3, 2, 10, '#ffffff'); px(g, x + 2, 3, 1, 10, '#222'); }
    px(g, 10, 1 - s, 5, 2, '#ffd54f'); px(g, 11, 13 + s, 4, 2, '#ffd54f');
    eye(g, 16, 6); px(g, 19, 9, 1, 1, '#c43c00');
  }),
  // 射水魚：銀綠身體、黑色斑點、往前噴水
  archer: f => mk('archer' + f, 24, 16, g => {
    const s = f ? 1 : 0;
    tail(g, 6, 8, 5, 4, '#9ccc65', s);
    blob(g, 13, 8, 8, 5, '#c5e1a5'); blob(g, 13, 10, 7, 3, '#e8f5e9');
    for (const [x, y] of [[9, 5], [13, 4], [17, 5], [11, 8]]) px(g, x, y, 2, 3, '#263238');
    px(g, 11, 2, 6, 2, '#8bc34a'); eye(g, 18, 6); px(g, 21, 8, 2, 1, '#558b2f');
    if (s) { px(g, 23, 7, 1, 1, '#4fc3f7'); }
  }),
  // 獅子魚：紅白條紋、長長的毒棘鰭
  lionfish: f => mk('lionfish' + f, 26, 22, g => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 7; i++) { const x = 7 + i * 2; for (let y = 0; y < 8 - Math.abs(3 - i); y++) px(g, x + (y % 3 === 2 ? s : 0), 3 + y, 1, 1, y % 2 ? '#ffffff' : '#c62828'); }
    for (let i = 0; i < 6; i++) { const x = 8 + i * 2; for (let y = 0; y < 6; y++) px(g, x - (y >> 1), 15 + y, 1, 1, y % 2 ? '#ffccbc' : '#d84315'); }
    tail(g, 6, 12, 4, 3, '#ef9a9a', s);
    blob(g, 14, 12, 8, 4, '#e64a19');
    for (const x of [9, 12, 15, 18]) px(g, x, 8, 1, 8, '#fff3e0');
    eye(g, 19, 10); px(g, 22, 12, 2, 1, '#8d2a10');
  }, '#2a0a06'),
  // 河豚：脹成一顆球、滿身刺
  blowfish: f => mk('blowfish' + f, 22, 20, g => {
    const s = f ? 1 : 0, r = 7 + s;
    for (let a = 0; a < 18; a++) { const an = a / 18 * Math.PI * 2; px(g, 11 + Math.round(Math.cos(an) * (r + 2)), 10 + Math.round(Math.sin(an) * (r + 2)), 1, 1, '#a1887f'); }
    blob(g, 11, 10, r, r, '#f0d27a'); blob(g, 11, 13, r - 1, r - 3, '#fff8e1');
    for (const [x, y] of [[7, 6], [12, 5], [9, 9], [15, 8]]) px(g, x, y, 2, 1, '#8d6e63');
    eye(g, 14, 7, true); px(g, 17, 11, 2, 2, '#e57373'); px(g, 2, 9, 2, 3, '#ffe082');
  }, '#3e2a10'),
  // 腔棘魚：活化石，深藍色身體、白色斑點、肉鰭像腳
  coela: f => mk('coela' + f, 32, 18, g => {
    const s = f ? 1 : 0;
    px(g, 1, 7 - s, 3, 5, '#37538a'); px(g, 3, 8, 3, 3, '#2b4170');
    blob(g, 16, 9, 12, 5, '#2f4f86'); blob(g, 16, 7, 10, 2, '#4669a8');
    for (let i = 0; i < 9; i++) px(g, 8 + Math.floor(hash(i, 1, 51) * 16), 6 + Math.floor(hash(i, 2, 51) * 6), 1, 1, '#e3f2fd');
    for (const x of [10, 16, 21]) { px(g, x, 14, 2, 2, '#22396a'); px(g, x + (x === 16 ? s : -s), 16, 2, 2, '#22396a'); }
    px(g, 13, 2, 5, 2, '#22396a'); px(g, 9, 3, 2, 2, '#22396a');
    eye(g, 25, 7, true); px(g, 28, 10, 3, 1, '#16264a');
  }, '#0a1222'),
  // 海鱔：長長的身體、張大嘴
  moray: f => mk('moray' + f, 30, 14, g => {
    const s = f ? 1 : 0;
    for (let x = 1; x < 22; x++) { const y = 7 + Math.round(Math.sin(x * 0.45 + s * 1.5) * 2); px(g, x, y - 2, 1, 5, x % 4 ? '#6d7f3a' : '#55652a'); px(g, x, y - 3, 1, 1, '#9aa65a'); }
    blob(g, 24, 7, 5, 4, '#7c8f42'); px(g, 25, 9, 5, 2, '#3b1010'); px(g, 26, 9, 1, 1, '#fff'); px(g, 28, 9, 1, 1, '#fff');
    eye(g, 24, 4); for (let i = 0; i < 6; i++) px(g, 3 + i * 3, 9 + Math.round(Math.sin((3 + i * 3) * 0.45 + s * 1.5) * 2), 1, 1, '#c0ca33');
  }, '#151a08'),
});

// ── 地形：半淹水的淺水池 ───────────────────────────────────────────────
function ground(side) {
  const W_ = OUT - IN, H_ = Z1 - Z0, S = 3, c = A.cv(W_ * S, H_ * S), g = c.getContext('2d');
  const east = side > 0, sand = east ? ['#b9b48a', '#aba57c', '#c7c197'] : ['#dcc896', '#cfb987', '#e6d6a8'];
  const wet = east ? '#8f9c74' : '#b5a97c', shallow = east ? '#5f9b8e' : '#73b9b2', deep = east ? '#467f78' : '#4f9ea6', foam = east ? '#9cc9b6' : '#b9e6dc';
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
    const wx = IN + x / S, wz = Z0 + y / S, ax = wx; // ax：離運河之都的距離
    let f = Math.sin(wx * 0.13 + side) * Math.cos(wz * 0.11) + 0.65 * Math.sin((wx + wz) * 0.06 + 2) + 0.4 * Math.sin(wx * 0.29 - wz * 0.21) + (hash(x >> 1, y >> 1, 77) - 0.5) * 0.25;
    if (Math.abs(wz - CZ) < 3.5 && ax < 52) f -= 2; // 入口的沙路
    if (ax < IN + 5) f -= 1.2;
    const grain = hash(x >> 1, y >> 1, 78), edge = f + (grain - .5) * .26;
    const col = edge > 0.7 ? deep : edge > -0.035 ? shallow : edge > -.24 ? wet : sand[Math.floor(grain * 3)];
    const drawX = side > 0 ? x : c.width - 2 - x;
    px(g, drawX, y, 2, 2, col);
    if (grain > .84) px(g, drawX+1, y, 1, 1, edge > -.035 ? foam+'55' : east ? '#716b5260' : '#ac936060');
    if (Math.abs(wz - CZ) < 3.3 && ax < IN + 6 && grain > .75) px(g, drawX, y, 2, 1, '#b3aa9b');
  }
  for (let i = 0; i < 260; i++) { // 水波、亮點
    const x = Math.floor(hash(i, 5, 79) * c.width), y = Math.floor(hash(i, 6, 79) * c.height), d = g.getImageData(x, y, 1, 1).data;
    if (d[2] > d[0] + 20) px(g, x, y, 3 + (i % 4), 1, foam);
    else if (i % 3 === 0) px(g, x, y, 1, 2, east ? '#6f8f45' : '#8fae5a');
  }
  const m = W.patch(c, side * (IN + OUT) / 2, CZ, W_, H_, null, 0.012);
  return m;
}
// 紅樹林（根泡在水裡）、睡蓮葉、浮木
A.mangrove = v => mk('mangrove' + v, 30, 38, g => {
  for (let i = 0; i < 6; i++) { const x0 = 6 + i * 3.6 | 0; for (let y = 28; y < 38; y++) px(g, x0 + Math.round((y - 28) * (i < 3 ? -0.3 : 0.3)), y, 1, 1, '#5d4632'); }
  px(g, 13, 14, 4, 16, '#6d5238'); px(g, 14, 14, 1, 16, '#8a6a4a');
  blob(g, 15, 10, 13, 8, v ? '#3f7a3a' : '#2f6b35'); blob(g, 11, 7, 7, 4, v ? '#5a9a48' : '#4b8a44'); blob(g, 20, 9, 6, 4, v ? '#5a9a48' : '#4b8a44');
  for (let i = 0; i < 10; i++) px(g, 4 + Math.floor(hash(i, v, 81) * 22), 3 + Math.floor(hash(i, 3, 81) * 12), 2, 1, '#7cb95c');
}, '#16240f');
A.lily = v => mk('lily' + v, 16, 8, g => {
  blob(g, 8, 4, 7, 3, '#4c9a4a'); px(g, 8, 1, 6, 1, '#73b866'); px(g, 8, 4, 1, 3, '#2e6b2e');
  if (v) { blob(g, 5, 3, 2, 1, '#f8bbd0'); px(g, 5, 2, 1, 1, '#ffffff'); }
}, '#1e4a20');
A.driftwood = () => mk('driftwood', 26, 8, g => { px(g, 1, 3, 24, 4, '#8d7457'); px(g, 2, 3, 22, 1, '#b39a78'); px(g, 18, 0, 2, 4, '#7b6348'); px(g, 6, 6, 8, 1, '#6d5840'); }, '#2e2216');

function flat(canvas, x, z, w, d, y) { // 平放在水面上（透明的地方不畫）
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map: W.tex(canvas), alphaTest: 0.5, transparent: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); W.scene.add(m); return m;
}
function build(side) {
  ground(side);
  const R = (i, k) => hash(i, k, side > 0 ? 91 : 92), sx = x => side * x;
  const busy = (x, z) => (Math.abs(z - CZ) < 4.5 && x < 58) || x < IN + 3 || (side > 0 && x > 74 && z > CZ+30);
  const hiddenEntrance = (x, z) => side < 0 && x > OUT - 5.5 && z > Z1 - 7;
  // 外圍：紅樹林和石頭圍起來
  for (let z = Z0 + 1; z < Z1; z += 3.2) { if (hiddenEntrance(OUT, z)) continue; const i = Math.round(z); W.spr(G.CX.tree(side), 4 + R(i, 1) * 1.4, sx(OUT - 1.5 - R(i, 2) * 2), z); }
  for (let x = IN + 2; x < OUT; x += 3.4) for (const z of [Z0 + 1.2, Z1 - 1.5]) { if (hiddenEntrance(x, z)) continue; const i = Math.round(x * 7 + z); W.spr(R(i, 3) < 0.6 ? G.CX.tree(side) : A.rock(i % 2), R(i, 3) < 0.6 ? 3.6 + R(i, 4) : 1.6, sx(x), z); }
  // 中間：紅樹林、珊瑚、睡蓮、蘆葦、浮木
  for (let i = 0, n = 0; i < 900 && n < 150; i++) {
    const x = IN + 3 + R(i, 5) * (OUT - IN - 6), z = Z0 + 3 + R(i, 6) * (Z1 - Z0 - 6); if (busy(x, z) || hiddenEntrance(x, z)) continue; n++;
    const k = i % 7, X = sx(x);
    if (k === 0) { W.spr(G.CX.tree(side), 3.4 + R(i, 7) * 1.5, X, z); W.solid({ x0: X - 0.7, x1: X + 0.7, z0: z - 0.4, z1: z + 0.4 }); }
    else if (k === 1) { W.spr(A.coral(i % 4), 1.2 + R(i, 8) * 1.2, X, z); W.solid({ x0: X - 0.45, x1: X + 0.45, z0: z - 0.3, z1: z + 0.3 }); }
    else if (k === 2 || k === 3) flat(A.lily(i % 3 === 0 ? 1 : 0), X, z, 1.4 + R(i, 9), 0.75, 0.02 + (i % 5) * 0.001);
    else if (k === 4) W.spr(A.reed(i % 2), 1 + R(i, 10) * 0.6, X, z);
    else if (k === 5) { W.spr(A.rock(i % 2), 1 + R(i, 11) * 0.8, X, z); W.solid({ x0: X - 0.6, x1: X + 0.6, z0: z - 0.35, z1: z + 0.35 }); }
    else if (side > 0) W.spr(A.kelp(i % 3), 1.8 + R(i, 12), X, z); else flat(A.driftwood(), X, z, 2.4, 0.75, 0.025);
  }
  G.CX.shoalDecor(side);
  if(side>0) G.CX.wreck();
  // 入口的石拱門
  const gx = sx(IN + 1.2);
  for (const dz of [-3.3, 3.3]) { W.box(gx, 0, CZ + dz, 0.7, 3.2, 0.7, '#9c8f7e', true); W.box(gx, 3.2, CZ + dz, 0.9, 0.25, 0.9, '#c4b69e'); }
  W.box(gx, 3.35, CZ, 0.6, 0.35, 7.4, '#b3a48c');
}
SH.build = build;

// 運河之都左右兩邊：矮石牆＋中間留門
SH.canalWalls = function () {
  for (const s of [-1, 1]) {
    const x = s * 34.6;
    for (const [a, b] of [[Z0 + 20, CZ - 3], [CZ + 3, Z1 - 20]]) {
      W.box(x, 0, (a + b) / 2, 0.5, 0.9, b - a, '#8f8273', true);
      W.box(x, 0.9, (a + b) / 2, 0.62, 0.14, b - a, '#b5a690');
    }
    for (const dz of [-3, 3]) { W.box(x, 0, CZ + dz, 0.8, 2.4, 0.8, '#a39482', true); W.box(x, 2.4, CZ + dz, 0.5, 0.4, 0.5, '#5fb4c6'); }
  }
};
})();
