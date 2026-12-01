// 第 129 輪：凱莫堡廣場的左、右、下三塊怪物地圖（G.KF）
//   西：結冰的學院墓園　東：狼嚎雪松林　南：冰湖廢村
//   怪物跟城堡內部一樣（女妖、食屍鬼、殭屍、魅魔、邪惡術師、女水鬼、狼人），離廣場越遠越強
//   第 132 輪：三王（data.js D.QUEST_BOSSES）：西＝屍鬼怨靈集成、東＝雙頭狼人、南＝邪靈寄居蟹
//   跟廣場無縫相連（D.KAER_ROOMS 互相看得到），廣場邊界在三個方向各開一個缺口，兩邊石柱＋火把當門
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, KF = G.KF = {}, px = A.px, R = (i, k) => A.hash(i, k, 129);
const CZ = -1175, Z0 = CZ - 45, Z1 = CZ + 45;
// 廣場邊上的三個缺口（kaer-morhen.js 的邊界牆照這裡留洞）
const GATE = { west: { x: -50, z: CZ + 30 }, east: { x: 50, z: CZ + 30 }, south: { x: 20, z: Z1 }, w: 6 };
KF.GATE = GATE;
const rooms = {
  kaerWest: { room: { x0: -150, x1: -49.9, z0: Z0, z1: Z1 }, spawn: [-56, GATE.west.z] },
  kaerEast: { room: { x0: 49.9, x1: 150, z0: Z0, z1: Z1 }, spawn: [56, GATE.east.z] },
  kaerSouth: { room: { x0: -50, x1: 50, z0: Z1 - .1, z1: Z1 + 70 }, spawn: [GATE.south.x, Z1 + 6] },
};
Object.assign(D.SECRET_SCENES.rooms, rooms);
D.KAER_ROOMS = ['kaer', ...Object.keys(rooms)];
const MOBS = ['kcBanshee', 'kcGhoul', 'kcZombie', 'kcSuccubus', 'kcWarlock', 'kcDrowner', 'kcWolf'];
D.FOREST.zones.push(
  { n: '結冰的學院墓園', icon: '🪦', ...rooms.kaerWest.room, dx: [50, 150], noMap: true, lv: [96, 102], mobs: ['kcBanshee', 'kcBanshee', 'kcGhoul', 'kcZombie', 'kcZombie', 'kcWarlock'] },
  { n: '狼嚎雪松林', icon: '🐺', ...rooms.kaerEast.room, dx: [50, 150], noMap: true, lv: [98, 104], mobs: ['kcWolf', 'kcWolf', 'kcGhoul', 'kcSuccubus', 'kcBanshee'] },
  { n: '冰湖廢村', icon: '🧊', ...rooms.kaerSouth.room, depthZ: true, noMap: true, lv: [100, 106], mobs: ['kcDrowner', 'kcDrowner', 'kcZombie', 'kcWarlock', 'kcSuccubus', 'kcGhoul'] },
);
// 出口名牌（點了走過去；穿過缺口就到另一張圖）
Object.assign(D.PLACES, {
  kfWestGate: { n: '← 結冰的學院墓園', x: -47.6, z: GATE.west.z, door: [-48, GATE.west.z], small: true, labelH: 3.4 },
  kfEastGate: { n: '狼嚎雪松林 →', x: 47.6, z: GATE.east.z, door: [48, GATE.east.z], small: true, labelH: 3.4 },
  kfSouthGate: { n: '↓ 冰湖廢村', x: GATE.south.x, z: Z1 - 2.4, door: [GATE.south.x, Z1 - 2], small: true, labelH: 3.4 },
  kfWestBack: { n: '凱莫堡廣場 →', x: -52.6, z: GATE.west.z, door: [-52, GATE.west.z], small: true, labelH: 3.4 },
  kfEastBack: { n: '← 凱莫堡廣場', x: 52.6, z: GATE.east.z, door: [52, GATE.east.z], small: true, labelH: 3.4 },
  kfSouthBack: { n: '↑ 凱莫堡廣場', x: GATE.south.x, z: Z1 + 2.6, door: [GATE.south.x, Z1 + 2], small: true, labelH: 3.4 },
});
// 第 130 輪：狼嚎雪松林右下角的幽暗湖泊（克蘇魯任務：js/cthulhu-quest.js）
const LAKE = { x: 136, z: CZ + 31, r: 9 }; KF.LAKE = LAKE;
D.PLACES.kfLake = { n: '幽暗的湖', x: LAKE.x, z: LAKE.z, door: [LAKE.x - LAKE.r - 1.6, LAKE.z], small: true, talk: true, icon: '🌊', labelH: 2.2 };
const gates = ['kfWestGate', 'kfEastGate', 'kfSouthGate', 'kfWestBack', 'kfEastBack', 'kfSouthBack'];
const at0 = G.AT.enter; G.AT.enter = id => gates.includes(id) || at0(id);
KF.here = () => { const p = W.pos(); return Object.keys(rooms).includes(G.SC.roomAt(p.x, p.z)); };
KF.rooms = rooms;

// ── 小工具 ───────────────────────────────────────────────────────
const torches = [];
const mat = {};
const stoneM = c => mat[c] || (mat[c] = new T.MeshLambertMaterial({ color: c }));
function block(x, z, w, h, d, c = 0x6f7680, solid = true) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), stoneM(c)); m.position.set(x, h / 2, z); W.scene.add(m);
  W.box(x, h, z, w + .12, .2, d + .12, 0xf4f8fc); // 上緣積雪
  if (solid) W.solid({ x0: x - w / 2 - .15, x1: x + w / 2 + .15, z0: z - d / 2 - .15, z1: z + d / 2 + .15 });
  return m;
}
// 缺口兩邊的石柱＋火把（axis：缺口沿著哪個方向開）
function gatePosts(x, z, axis) {
  for (const s of [-1, 1]) {
    const gx = axis === 'z' ? x : x + s * (GATE.w / 2 + .7), gz = axis === 'z' ? z + s * (GATE.w / 2 + .7) : z;
    block(gx, gz, 1.4, 4.2, 1.4, 0x5f666f);
    W.box(gx, 4.4, gz, .2, .6, .2, 0x4a3b2c); torches.push(W.box(gx, 4.9, gz, .34, .42, .34, 0xffa53c));
    const glow = new T.Mesh(new T.CircleGeometry(2, 16), new T.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .18, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.set(gx, .04, gz); W.scene.add(glow);
  }
}
const free = (x, z, r = 1) => !W.blocked(x, z) && !W.blocked(x + r, z) && !W.blocked(x - r, z) && !W.blocked(x, z + r) && !W.blocked(x, z - r);
// 留一條從缺口往裡面的通道（不要放樹擋路）
const lane = (x, z, gx, gz, horiz) => horiz ? Math.abs(z - gz) < 4.5 && Math.abs(x - gx) < 30 : Math.abs(x - gx) < 4.5 && Math.abs(z - gz) < 30;
function edges(r, open) { // 地圖邊界（open＝跟廣場相連的那一邊，廣場那邊已經有牆）
  const { x0, x1, z0, z1 } = r;
  if (open !== 'x0') W.solid({ x0: x0 - 2, x1: x0 + 1, z0, z1 });
  if (open !== 'x1') W.solid({ x0: x1 - 1, x1: x1 + 2, z0, z1 });
  if (open !== 'z0') W.solid({ x0, x1, z0: z0 - 2, z1: z0 + 1 });
  if (open !== 'z1') W.solid({ x0, x1, z0: z1 - .6, z1: z1 + 2 });
}
function scatter(r, n, seed, skip, put) {
  for (let i = 0, k = 0; i < n * 8 && k < n; i++) {
    const x = r.x0 + 3 + R(i, seed) * (r.x1 - r.x0 - 6), z = r.z0 + 3 + R(i, seed + 1) * (r.z1 - r.z0 - 6);
    if (skip(x, z) || !free(x, z, 1.2)) continue;
    k++; put(x, z, i);
  }
}
const pine = (x, z, i) => { W.spr(A.snowPine(i % 2), 3.6 + R(i, 7) * 1.8, x, z); W.solid({ x0: x - .45, x1: x + .45, z0: z - .35, z1: z + .35 }); };
const rock = (x, z, i) => { W.spr(A.iceRock(i % 3), 1 + R(i, 8) * .8, x, z); W.solid({ x0: x - .6, x1: x + .6, z0: z - .35, z1: z + .35 }); };
const ground = r => W.patch(A.snowGround(), (r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, r.x1 - r.x0 + 8, r.z1 - r.z0 + 8, [(r.x1 - r.x0 + 8) / 4, (r.z1 - r.z0 + 8) / 4], 0.005);

// ── 西：結冰的學院墓園（墓碑、十字架、枯樹、破圍牆）────────────────────
function buildWest() {
  const r = rooms.kaerWest.room, g = GATE.west; ground(r); edges(r, 'x1'); gatePosts(g.x - 1.2, g.z, 'z');
  W.patch(A.graveGround(), -112, CZ - 4, 46, 52, [12, 13], 0.008);
  for (let i = 0; i < 4; i++) block(-136 + i * 12, CZ - 31, 8, 2.2 + R(i, 3) * 1.2, 1.2, 0x7d848c);   // 墓園的破圍牆
  for (let i = 0; i < 3; i++) block(-136 + i * 15, CZ + 23, 10, 1.8 + R(i, 4), 1.2, 0x6f7680);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) {
    const x = -132 + i * 4.6 + (R(i, j) - .5), z = CZ - 22 + j * 7 + (R(j, i) - .5) * 1.5; if (R(i * 7, j) < .2) continue;
    W.spr(A.tomb(i + j * 3), 1.2 + R(i, j + 9) * .4, x, z); W.solid({ x0: x - .45, x1: x + .45, z0: z - .2, z1: z + .2 });
  }
  scatter(r, 22, 21, (x, z) => lane(x, z, g.x, g.z, true) || (x > -136 && x < -88 && z > CZ - 30 && z < CZ + 22), (x, z, i) => i % 3 ? (W.spr(A.deadTree(i % 2), 4 + R(i, 9) * 1.5, x, z), W.solid({ x0: x - .4, x1: x + .4, z0: z - .3, z1: z + .3 })) : rock(x, z, i));
}
// ── 東：狼嚎雪松林（很密的雪松、冰岩、倒下的樹幹）─────────────────────
function buildEast() {
  const r = rooms.kaerEast.room, g = GATE.east; ground(r); edges(r, 'x0'); gatePosts(g.x + 1.2, g.z, 'z');
  for (const [x, z, a] of [[88, CZ - 12, .4], [118, CZ + 14, -.6], [104, CZ - 30, 1.1], [132, CZ + 34, .2]]) {
    const m = new T.Mesh(new T.CylinderGeometry(.55, .6, 7, 8), stoneM(0x5d4535)); m.rotation.set(0, a, Math.PI / 2); m.position.set(x, .55, z); W.scene.add(m);
    W.solid({ x0: x - 3, x1: x + 3, z0: z - .8, z1: z + .8 });
  }
  W.patch(A.iceFloor(), 126, CZ - 6, 12, 9, [4, 3], 0.012);
  scatter(r, 70, 31, (x, z) => lane(x, z, g.x, g.z, true) || (Math.abs(x - 126) < 8 && Math.abs(z - CZ + 6) < 6) || Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 4, (x, z, i) => i % 5 ? pine(x, z, i) : rock(x, z, i));
  buildLake();
}
// 幽暗的湖：黑綠色湖水（不會結冰）、湖邊冰岩、湖心冒泡；點湖面或名牌觸發對話
const bubbles = [];
function buildLake() {
  const { x, z, r } = LAKE;
  const rim = new T.Mesh(new T.CircleGeometry(r + 1.1, 40), new T.MeshLambertMaterial({ color: 0x9fb4c0 })); rim.rotation.x = -Math.PI / 2; rim.position.set(x, .02, z); W.scene.add(rim);
  const water = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshLambertMaterial({ color: 0x0f2a2c, emissive: 0x06221c, transparent: true, opacity: .96 })); water.rotation.x = -Math.PI / 2; water.position.set(x, .05, z); W.scene.add(water);
  const deep = new T.Mesh(new T.CircleGeometry(r * .55, 32), new T.MeshBasicMaterial({ color: 0x041011, transparent: true, opacity: .75, depthWrite: false })); deep.rotation.x = -Math.PI / 2; deep.position.set(x + 1, .06, z - .5); W.scene.add(deep);
  const glow = new T.Mesh(new T.RingGeometry(r * .25, r * .32, 24), new T.MeshBasicMaterial({ color: 0x47ff9a, transparent: true, opacity: .25, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.set(x + 1, .07, z - .5); W.scene.add(glow); bubbles.push({ glow });
  for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.SphereGeometry(.18 + R(i, 51) * .16, 6, 4), new T.MeshBasicMaterial({ color: 0x9dffd0, transparent: true, opacity: .7 })); b.position.set(x + (R(i, 52) - .5) * r, .1, z + (R(i, 53) - .5) * r); W.scene.add(b); bubbles.push({ b, ph: R(i, 54) * 6, x0: b.position.x, z0: b.position.z }); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + R(i, 55) * .3; if (Math.abs(Math.sin(a)) < .3 && Math.cos(a) < 0) continue; rock(x + Math.cos(a) * (r + 1.6), z + Math.sin(a) * (r + 1.6), i); } // 左邊留空讓人走到湖邊
  W.pickable(water, 'kfLake');
  for (let k = -r; k < r; k += 1.5) { const w = Math.sqrt(r * r - k * k) * .95; W.solid({ x0: x - w, x1: x + w, z0: z + k, z1: z + k + 1.5 }); }
}
// ── 南：冰湖廢村（結冰的湖、倒塌的小屋、木頭碼頭）─────────────────────
function buildSouth() {
  const r = rooms.kaerSouth.room, g = GATE.south; ground(r); edges(r, 'z0'); gatePosts(g.x, g.z + 1.2, 'x');
  W.patch(A.iceFloor(), -14, Z1 + 42, 34, 22, [10, 7], 0.012);   // 結冰的湖（走得過去）
  for (const [x, z, w, d] of [[-34, Z1 + 16, 7, 6], [32, Z1 + 22, 8, 6], [36, Z1 + 50, 6, 7], [-38, Z1 + 56, 7, 6]]) { // 倒塌的小屋：三面殘牆
    block(x, z - d / 2, w, 2.6, .6, 0x6d5a4a); block(x - w / 2, z, .6, 2 + R(x, z), d, 0x5e4d40); block(x + w / 2, z + 1, .6, 1.4, d - 2, 0x5e4d40);
    W.box(x + 1, 0, z + 1, 2.4, .2, 1.6, 0x4a3b2c);
  }
  for (let i = 0; i < 6; i++) W.box(6 + i * 1.6, .05, Z1 + 32, 1.4, .25, 3, 0x6b4a32); // 木頭碼頭
  scatter(r, 34, 41, (x, z) => lane(x, z, g.x, g.z, false) || (Math.abs(x + 14) < 19 && Math.abs(z - Z1 - 42) < 13), (x, z, i) => i % 3 ? pine(x, z, i) : rock(x, z, i));
}
// 小地圖：廣場在中間，左右下三塊怪物地圖
KF.map = () => {
  const t = (s, p) => G.t(s, p), S = 1.4, X0 = -150, ZT = Z0, w = 300 * S, h = (Z1 + 70 - Z0) * S;
  G.UI.modal(`<h2>${t('凱莫堡周邊')}</h2><canvas class="canal-local-map" width="${w}" height="${h}" style="max-width:100%" aria-label="${t('凱莫堡周邊')}"></canvas>
    <p class="dim small">🪦 ${t('結冰的學院墓園')}　🐺 ${t('狼嚎雪松林')}　🧊 ${t('冰湖廢村')}　🏰 ${t('凱莫堡廣場')}　● ${t('目前位置')}</p><div class="mbtns"><button class="btn" data-close>${t('關閉')}</button>${G.AT.mapBtn()}</div>`);
  const g = document.querySelector('.canal-local-map').getContext('2d'), X = x => (x - X0) * S, Z = z => (z - ZT) * S;
  g.fillStyle = '#15131a'; g.fillRect(0, 0, w, h);
  const fill = (r, c) => { g.fillStyle = c; g.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * S, (r.z1 - r.z0) * S); };
  fill(rooms.kaerWest.room, '#6b6875'); fill(rooms.kaerEast.room, '#4f6b5a'); fill(rooms.kaerSouth.room, '#8fb2c6'); fill({ x0: -50, x1: 50, z0: Z0, z1: Z1 }, '#e4edf3');
  g.fillStyle = '#e4edf3'; g.fillRect(X(-54), Z(GATE.west.z - 3), 8 * S, 6 * S); g.fillRect(X(46), Z(GATE.east.z - 3), 8 * S, 6 * S); g.fillRect(X(GATE.south.x - 3), Z(Z1 - 4), 6 * S, 8 * S);
  g.font = '20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('🪦', X(-100), Z(CZ)); g.fillText('🐺', X(100), Z(CZ)); g.fillText('🧊', X(0), Z(Z1 + 35)); g.fillText('🏰', X(0), Z(CZ - 22));
  const p = W.pos(); g.beginPath(); g.fillStyle = '#b94f31'; g.arc(X(p.x), Z(p.z), 5, 0, Math.PI * 2); g.fill();
};
KF.build = { kaerWest: buildWest, kaerEast: buildEast, kaerSouth: buildSouth };
let time = 0;
KF.tick = dt => { if (!torches.length) return; time += dt; for (const [i, m] of torches.entries()) m.scale.y = .85 + Math.sin(time * 11 + i * 2) * .18;
  const calm = !!(G.S && G.S.cq >= 2); // 打倒古神後湖面平靜
  for (const o of bubbles) { if (o.glow) { o.glow.material.opacity = calm ? .05 : .18 + Math.sin(time * 2) * .1; o.glow.rotation.z = time * .3; continue; } const k = (time * .5 + o.ph) % 1; o.b.visible = !calm; o.b.position.y = .1 + k * .5; o.b.scale.setScalar(1 - k * .6); } };
})();
