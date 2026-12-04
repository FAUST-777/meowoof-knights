// 3D 村莊（three.js）：地面、建築用方塊＋像素貼圖，人物／樹／貓狗都是 2D 看板 sprite
window.G = window.G || {};
(function () {
const T = window.THREE, D = G.D, A = G.A, W = G.W = {};
let renderer, scene, camera, ground, player, playerShadow;
const sprites = [], anim = [], strays = [], picks = [];
// 碰撞物：圓形的放 circles，長方形的依 4×4 格子分桶（森林很多樹，查詢才快）
const circles = [], buckets = new Map(), BK = 4;
const solids = { push(o) { if (o.circle) { circles.push(o); return; } for (let i = Math.floor(o.x0 / BK); i <= Math.floor(o.x1 / BK); i++) for (let j = Math.floor(o.z0 / BK); j <= Math.floor(o.z1 / BK); j++) { const k = i + ',' + j; if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(o); } } };
W.pix = 3;
const texCache = new Map();
function tex(canvas, repeat) {
  if (!repeat && texCache.has(canvas)) return texCache.get(canvas);
  const t = new T.CanvasTexture(canvas);
  t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); } else texCache.set(canvas, t);
  return t;
}
W.tex = tex;
// 看板 sprite：底部中心對齊地面；h＝世界高度
function spr(canvas, h, x, z, y = 0) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex(canvas), alphaTest: 0.5, transparent: false }));
  s.center.set(0.5, 0); s.scale.set(h * canvas.width / canvas.height, h, 1); s.position.set(x, y, z);
  s.userData.h = h; scene.add(s); sprites.push(s); return s;
}
W.spr = spr;
function setSpr(s, canvas) { if (s.material.map !== tex(canvas)) s.material.map = tex(canvas); s.scale.set(s.userData.h * canvas.width / canvas.height, s.userData.h, 1); }
W.setSpr = setSpr;
W.unspr = function (s) { if (!s) return; scene.remove(s); const i = sprites.indexOf(s); if (i >= 0) sprites.splice(i, 1); s.material.dispose(); };
function shadow(x, z, r) {
  const m = new T.Mesh(new T.CircleGeometry(r, 12), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z); scene.add(m); return m;
}
W.shadow = shadow;
W.unshadow = m => { if (m) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); } };
const lam = map => new T.MeshLambertMaterial({ map });
// 房子：w 寬（x）、d 深（z）、h 牆高；front 朝 +z
function house(o) {
  const g = new T.Group(); g.position.set(o.x, 0, o.z);
  const front = lam(tex(A.wall(o.wall, o.w, o.h, { door: o.door, win: o.win, sign: o.sign, signX: o.signX })));
  const side = lam(tex(A.wall(o.wall, o.d, o.h, { win: o.d > 3 ? [0.5] : [] })));
  const back = lam(tex(A.wall(o.wall, o.w, o.h, {})));
  const box = new T.Mesh(new T.BoxGeometry(o.w, o.h, o.d), [side, side, back, back, front, back]);
  box.position.y = o.h / 2; g.add(box);
  // 三角屋頂（沿 x 方向的屋脊）
  const rh = o.rh || o.d * 0.45, ov = 0.4, hw = o.d / 2 + ov;
  const roofTex = tex(A.roof(o.roof, Math.ceil(o.w)));
  const slope = Math.hypot(hw, rh);
  for (const s of [-1, 1]) {
    const p = new T.Mesh(new T.PlaneGeometry(o.w + ov * 2, slope), new T.MeshLambertMaterial({ map: roofTex, side: T.DoubleSide }));
    p.position.set(0, o.h + rh / 2, s * hw / 2); p.rotation.x = -s * (Math.PI / 2 - Math.atan2(hw, rh)); g.add(p);
  }
  const gable = new T.Shape(); gable.moveTo(-o.d / 2, 0); gable.lineTo(o.d / 2, 0); gable.lineTo(0, rh); gable.lineTo(-o.d / 2, 0);
  const gm = new T.MeshLambertMaterial({ color: 0xfbf1dc });
  for (const s of [-1, 1]) { const m = new T.Mesh(new T.ShapeGeometry(gable), gm); m.rotation.y = Math.PI / 2; m.position.set(s * o.w / 2 * 0.999, o.h, 0); g.add(m); }
  scene.add(g);
  if (o.k) picks.push({ obj: g, place: o.k });
  solids.push({ x0: o.x - o.w / 2 - 0.3, x1: o.x + o.w / 2 + 0.3, z0: o.z - o.d / 2 - 0.3, z1: o.z + o.d / 2 + 0.3 });
  return g;
}
W.house = o => house(o);
function box(x, y, z, w, h, d, color, solid) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color })); m.position.set(x, y + h / 2, z); scene.add(m);
  if (solid) solids.push({ x0: x - w / 2 - 0.2, x1: x + w / 2 + 0.2, z0: z - d / 2 - 0.2, z1: z + d / 2 + 0.2 });
  return m;
}
W.box = (...a) => box(...a);
W.solid = o => solids.push(o);
W.pickable = (obj, place) => picks.push({ obj, place });
W.unpick = obj => { const i = picks.findIndex(p => p.obj === obj); if (i >= 0) picks.splice(i, 1); };
W.patch = (...a) => patch(...a);
W.label = (...a) => label(...a);
W.fenceLine = (...a) => fenceLine(...a);
function patch(canvas, x, z, w, d, rep, y = 0.01) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map: tex(canvas, rep) }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m;
}
function fenceLine(x0, z0, x1, z1) {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.4));
  for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, 0.18, 0.9, 0.18, 0xc98b52);
  const rail = new T.Mesh(new T.BoxGeometry(len, 0.12, 0.08), new T.MeshLambertMaterial({ color: 0xa8744c }));
  for (const y of [0.4, 0.75]) { const r = rail.clone(); r.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(r); }
}
function label(text, x, y, z, color = '#fff') {
  const c = A.cv(256, 48), g = c.getContext('2d');
  g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.min(250, g.measureText(text).width + 24);
  g.fillStyle = 'rgba(60,40,30,.75)'; g.beginPath(); g.roundRect(128 - w / 2, 6, w, 36, 12); g.fill();
  g.fillStyle = color; g.fillText(text, 128, 25);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  s.scale.set(5.3, 1, 1); s.position.set(x, y, z); s.renderOrder = 10; scene.add(s); return s;
}

W.init = function (el) {
  renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1 / W.pix);
  el.appendChild(renderer.domElement); renderer.domElement.style.imageRendering = 'pixelated';
  scene = W.scene = new T.Scene(); scene.background = new T.Color(0xd5e4df); scene.fog = new T.Fog(0xd5e4df, 45, 85);
  camera = new T.PerspectiveCamera(38, 1, 0.5, 200);
  W.hemi = new T.HemisphereLight(0xffffff, 0xe3e5ca, 2.4); scene.add(W.hemi);
  const sun = W.sun = new T.DirectionalLight(0xfff2d6, 1.5); sun.position.set(-10, 20, 12); scene.add(sun);
  build();
  Object.assign(W, { scene, camera, hemi: W.hemi, sun: W.sun });
  W.resize(); window.addEventListener('resize', W.resize);
  input(renderer.domElement);
};
W.setPix = function (p) { W.pix = p; if (renderer) { renderer.setPixelRatio(1 / p); W.resize(); } };
W.resize = function () {
  const el = renderer.domElement.parentElement, w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
  renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
  camera.aspect = w / h; camera.fov = w < h ? 62 : 38; camera.updateProjectionMatrix();
};

function build() {
  const edgeX = D.SIDE.x1 + 10, north = -60, south = D.WORLD_Z + 7;
  W.ground = patch(A.overworldGround(-edgeX, north, edgeX * 2, south - north),
    0, (north + south) / 2, edgeX * 2, south - north, [1, 1], 0);
  // 道路
  patch(A.dirt(), 0, -1, 3, 32, [1, 10]);
  patch(A.dirt(), 0.5, 0, 26, 3, [9, 1], 0.012);
  patch(A.dirt(), -2, 12.5, 3, 4, [1, 1.3], 0.011);
  // 廣場
  const plaza = new T.Mesh(new T.CircleGeometry(4.2, 24), new T.MeshLambertMaterial({ map: tex(A.dirt(), [3, 3]) }));
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.014, 0); scene.add(plaza);
  const P = D.PLACES;
  // 武器盔甲店（石頭＋木頭）
  house({ k: 'smith', x: P.smith.x, z: P.smith.z, w: 7, d: 5, h: 3.4, wall: 'stone', roof: '#5c7cfa', door: 0.5, win: [0.18, 0.82], sign: 'smith', signX: 0.5 });
  // 第 26 輪：鐵匠右邊的小木箱（點了會找到特殊貓狗）
  const crate = spr(A.crate(), 0.95, P.crate.x, P.crate.z); solids.push({ x0: P.crate.x - 0.6, x1: P.crate.x + 0.6, z0: P.crate.z - 0.45, z1: P.crate.z + 0.45 }); picks.push({ obj: crate, place: 'crate' });
  spr(A.hay(), 0.8, P.smith.x - 4.3, P.smith.z + 2.2);
  // 馬廄（木頭）＋圍欄
  house({ k: 'stable', x: P.stable.x, z: P.stable.z, w: 6, d: 5, h: 3, wall: 'wood', roof: '#e57373', door: 0.12, win: [0.6], sign: 'stable', signX: 0.62 });
  fenceLine(16.5, 1.6, 16.5, 5.5); fenceLine(16.5, 5.5, 10, 5.5); fenceLine(10, 5.5, 10, 2.5);
  solids.push({ x0: 10.2, x1: 16.8, z0: 1.4, z1: 5.8 });
  spr(A.hay(), 0.9, 15.2, 4.4); spr(A.hay(), 0.8, 11.6, 4.6);
  W.stableHorses = [];
  // 貓狗小屋
  house({ k: 'home', x: P.home.x, z: P.home.z, w: 5, d: 4, h: 2.8, wall: 'timber', roof: '#ff8fab', door: 0.5, win: [0.18, 0.82], sign: 'home', signX: 0.5 });
  const E = P.exchange;
  patch(A.dirt(), 3, 16, 10, 2, [4, 1], 0.013);
  house({ k: 'exchange', x: E.x, z: E.z, w: 6, d: 4.4, h: 2.8, wall: 'stone', roof: '#315469', door: .5, win: [.18, .82] });
  const dish = new T.Mesh(new T.SphereGeometry(1.36, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new T.MeshLambertMaterial({ color: 0xb5d8df, side: T.DoubleSide }));
  dish.rotation.x = 2.2; dish.rotation.z = -.32; dish.position.set(E.x, 5.1, E.z); scene.add(dish);
  box(E.x, 4.6, E.z, .25, 1.3, .25, '#456477');
  box(E.x, 5.5, E.z + .52, .14, .75, .14, '#dcad51');
  // 門口的 NPC（點 NPC 也能進商店）
  W.npcs = [];
  for (const [k, pl] of Object.entries(P)) {
    if (!pl.npc) continue;
    const n = spr(A.npc(k, 0), pl.h || 1.55, pl.npc[0], pl.npc[1]); n.userData.k = k; shadow(pl.npc[0], pl.npc[1], 0.4);
    picks.push({ obj: n, place: k }); W.npcs.push(n);
    solids.push({ x0: pl.npc[0] - 0.35, x1: pl.npc[0] + 0.35, z0: pl.npc[1] - 0.3, z1: pl.npc[1] + 0.3 });
  }
  // 廣場水井、告示牌
  const wl = spr(A.well(), 2, 3.3, 3); solids.push({ x0: 2.6, x1: 4, z0: 2.6, z1: 3.5 }); picks.push({ obj: wl, place: 'well' });
  spr(A.board(), 1.8, 2.4, -13.6);
  buildArena();
  buildHouse();
  G.AIR.build();
  buildGuild();
  buildForest();
  if (G.RG) G.RG.build();
  G.SC.capture('observatory', G.OBS.build);
  G.SC.capture('cyberBase', G.CY.build);
  G.SC.build();
  G.SC.capture('canalTown', () => { G.AC.buildSea(); G.AT.build(); G.SH.canalWalls(); });
  G.SC.capture('canalShrine', G.AC.buildShrine);
  G.SC.capture('nautilusShip', G.NT.interior); // 第 101 輪：鸚鵡螺號內部
  G.SC.capture('abyssShip', G.NA.build); // 第 109 輪：新鸚鵡螺號（下潛 2 萬海里深淵）
  if (G.KM) G.SC.capture('kaer', G.KM.build); // 第 123 輪：凱莫堡
  if (G.KC) G.SC.capture('kaerCastle', G.KC.build); // 第 124 輪：凱莫堡城堡內部
  if (G.KD) G.SC.capture('kaerDeep', G.KD.build); // 第 137 輪：凱莫堡隱藏迴廊
  if (G.KF) for (const [k, b] of Object.entries(G.KF.build)) G.SC.capture(k, b); // 第 129 輪：凱莫堡左右下三塊怪物地圖
  G.SC.capture('canalWest', () => G.SH.build(-1)); G.SC.capture('canalEast', () => G.SH.build(1)); // 第 100 輪：運河之都左右兩邊的淹水淺灘
  G.SC.capture('lakeTD', G.TD.build); // 第 90 輪：湖中女神防衛戰
  // 樹、花
  const R = (i, k) => A.hash(i, k, 42);
  for (let i = 0, n = 0; i < 400 && n < 85; i++) {
    const x = (R(i, 1) - 0.5) * 92, z = (R(i, 2) - 0.5) * 92;
    const inVillage = Math.abs(x) < 22 && z > -42 && z < 20;
    if (inVillage && !(Math.abs(x) > 18)) continue;
    if (Math.hypot(x, z + 27) < 17) continue;
    if (Math.hypot(x - P.exchange.x, z - P.exchange.z) < 5) continue;
    if (Math.abs(x-P.airshipStation.x) < 8 && z > P.airshipStation.z-5 && z < P.airshipStation.z+7.5) continue;
    if (Math.hypot(x - D.PLACES.house.x, z - D.PLACES.house.z) < 8 || (x > 12 && Math.abs(z) < 3)) continue; // 自己的家、往家的路
    if (Math.hypot(x - D.PLACES.guild.x, z - D.PLACES.guild.z) < 8.5 || (x < -12 && Math.abs(z) < 3)) continue; // 冒險者公會、往公會的路
    if (z > 16 && Math.abs(x + 2) < 4) continue; // 往森林的路
    if (Math.hypot(x - D.PLACES.church.x, z - D.PLACES.church.z) < 7.5) continue; // 教堂
    if (Math.hypot(x - D.PLACES.dojo.x, z - D.PLACES.dojo.z) < 7) continue; // 第 48 輪：武道訓練場
    if (z > D.FOREST.z0 - 4) continue;
    spr(A.tree(i % 3), 3.6 + R(i, 3) * 1.4, x, z); n++;
    if (Math.abs(x) < 40 && Math.abs(z) < 40) solids.push({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.4, z1: z + 0.4 });
  }
  for (const [x, z, v] of [[-7, 8], [7, 9], [-6.5, -11], [6, -10], [17, 9], [-17, 6], [-9, 15], [5, 15]].map((p, i) => [...p, i])) spr(A.tree(v), 4, x, z), solids.push({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.4, z1: z + 0.4 });
  for (let i = 0; i < 70; i++) { const x = (R(i, 5) - 0.5) * 40, z = (R(i, 6) - 0.5) * 40 + 2; if (Math.abs(x) < 2 || Math.abs(z) < 2 || Math.hypot(x, z) < 5 || blocked(x, z)) continue; spr(A.flower(i), 0.45, x, z); }
  // 主角
  playerShadow = shadow(0, 6, 0.55);
  player = spr(A.knight(G.K.look(G.S)), 2.6, 0, 6);
  player.userData.pos = new T.Vector3(G.S.pos ? G.S.pos.x : 0, 0, G.S.pos ? G.S.pos.z : 6);
  // 建築名稱
  W.relabel();
}
// ── 冒險者公會（村子左邊）──────────────────────────────────────────
function buildGuild() {
  const P = D.PLACES.guild;
  patch(A.dirt(), -19.6, 0, 14.5, 2.6, [5, 1], 0.012);
  patch(A.dirt(), P.npc[0], P.door[1] - 0.8, 2.6, 3, [1, 1], 0.013);
  house({ k: 'guild', x: P.x, z: P.z, w: 7, d: 5, h: 3.6, wall: 'stone', roof: '#3949ab', door: 0.68, win: [0.2, 0.42], sign: 'guild', signX: 0.3 });
  for (const s2 of [-1, 1]) { const b = spr(A.banner(s2 < 0 ? '#3949ab' : '#ffb300', 0), 2.4, P.x + s2 * 4.1, P.z + 2.7); anim.push({ s: b, col: s2 < 0 ? '#3949ab' : '#ffb300', f: 0 }); }
  spr(A.board(), 1.7, P.x - 2.2, P.z + 3.4);
}
// ── 自己的家（村子右邊；買下來之前掛著「待售」牌子）─────────────────
function buildHouse() {
  const P = D.PLACES.house;
  patch(A.dirt(), 20, 0, 13.5, 2.6, [4.5, 1], 0.012);
  patch(A.dirt(), P.x, P.door[1] - 0.6, 2.6, 2.6, [1, 1], 0.013);
  house({ k: 'house', x: P.x, z: P.z, w: 6, d: 5, h: 3, wall: 'timber', roof: '#7a5cff', door: 0.5, win: [0.18, 0.82] });
  W.saleSign = spr(A.sign('sale'), 1.6, P.x - 3.8, P.door[1] - 0.2);
  for (const [x, z] of [[P.x - 4.5, P.z - 1], [P.x + 4.5, P.z + 1.5]]) { spr(A.flower(3), 0.45, x, z + 2.5); }
  fenceLine(P.x - 4.5, P.z + 4.5, P.x - 1.6, P.z + 4.5); fenceLine(P.x + 1.6, P.z + 4.5, P.x + 4.5, P.z + 4.5);
  W.syncHouse();
}
W.syncHouse = function () {
  if (W.saleSign) W.saleSign.visible = !G.S.house;
  // 第 50 輪：買了房子之後，門口有一隻貓、一隻狗
  if (!W.housePets) { const d = D.PLACES.house.door; W.housePets = [['kitten', d[0] - 1.5, d[1] - 0.6], ['shiba', d[0] + 1.5, d[1] - 0.5]].map(([sp, x, z]) => { const s = spr(A.stray(sp, 0), 0.8, x, z); s.userData.sp = sp; return s; }); }
  for (const s of W.housePets) s.visible = !!G.S.house;
};
// ── 黑暗森林（村子南邊，無縫接上；樹很密，中間有一條彎彎的小路）──────
function buildForest() {
  const F = D.FOREST, z0 = F.z0;
  // 入口：兩根柱子＋牌子
  for (const s of [-1, 1]) box(-2 + s * 2.4, 0, z0 - 1, 0.5, 2.6, 0.5, 0x4e342e, true);
  spr(A.sign('forest'), 1.8, 1.4, z0 - 2.2);
  const B = F.bosses[0];
  // 樹：小路和空地不長樹
  const R = (i, k) => A.hash(i, k, 77);
  for (let i = 0, n = 0; i < 2200 && n < 330; i++) {
    const x = (R(i, 1) - 0.5) * 82, z = z0 + 2 + R(i, 2) * (124 - z0);
    if (Math.abs(x - F.pathX(z)) < 4.5 || Math.hypot(x - B.x, z - B.z) < 9) continue;
    if (Math.hypot(x - D.PLACES.jakt.x, z - D.PLACES.jakt.z) < 4) continue; // 第 72 輪：傑克特站的空地
    // 每隔一段留一塊空地讓怪物站
    if (Math.abs(x - F.pathX(z)) < 12 && (Math.floor(z / 9) % 2) && Math.abs(x - F.pathX(z)) > 7) continue;
    spr(A.darkTree(i % 4), 4.2 + R(i, 3) * 1.8, x, z); n++;
    solids.push({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.4, z1: z + 0.4 });
  }
  for (let i = 0; i < 60; i++) { const z = z0 + R(i, 7) * (124 - z0), x = F.pathX(z) + (R(i, 8) - 0.5) * 18; spr(A.flower(i % 2 ? 3 : 2), 0.4, x, z); }
  buildSwamp();
}
// ── 迷霧沼澤（森林再往南）：泥地、水窪、枯樹、蘆葦，有兩隻王 ──────────
function buildSwamp() {
  const F = D.FOREST, z0 = D.SWAMP_Z, z1 = D.GRAVE_Z + 1;
  const R = (i, k) => A.hash(i, k, 91);
  const pool = new T.MeshLambertMaterial({ color: 0x2f5650, transparent: true, opacity: 0.85 });
  for (let i = 0, n = 0; i < 200 && n < 26; i++) {
    const x = (R(i, 1) - 0.5) * 76, z = z0 + 3 + R(i, 2) * (z1 - z0 - 6), r = 1.5 + R(i, 3) * 2.5;
    if (Math.hypot(x - 36, z - 127) < r + 3 || Math.abs(x - F.pathX(z)) < r + 2 || F.bosses.some(B => Math.hypot(x - B.x, z - B.z) < 9)) continue;
    const m = new T.Mesh(new T.CircleGeometry(r, 16), pool); m.rotation.x = -Math.PI / 2; m.scale.set(1.4, 1, 1); m.position.set(x, 0.016, z); scene.add(m); n++;
  }
  for (let i = 0, n = 0; i < 1200 && n < 120; i++) {
    const x = (R(i, 4) - 0.5) * 82, z = z0 + 1 + R(i, 5) * (z1 - z0 - 3);
    if (Math.hypot(x - 36, z - 127) < 4 || Math.abs(x - F.pathX(z)) < 4.5 || F.bosses.some(B => Math.hypot(x - B.x, z - B.z) < 9)) continue;
    if (Math.hypot(x - D.PLACES.kali.x, z - D.PLACES.kali.z) < 4) continue; // 第 73 輪：卡莉站的地方
    if (i % 3) { spr(A.reed(i % 2), 0.9 + R(i, 6) * 0.5, x, z); continue; }
    spr(A.deadTree(i % 2), 4 + R(i, 6) * 1.5, x, z); n++;
    solids.push({ x0: x - 0.45, x1: x + 0.45, z0: z - 0.35, z1: z + 0.35 });
  }
}
function buildArena() {
  const P = D.PLACES.arena, cx = P.x, cz = P.z, R = 11;
  const sand = new T.Mesh(new T.CircleGeometry(R, 40), new T.MeshLambertMaterial({ map: tex(A.sand(), [8, 8]) }));
  sand.rotation.x = -Math.PI / 2; sand.scale.set(1.35, 1, 1); sand.position.set(cx, 0.015, cz); scene.add(sand);
  // 圍欄（大門在南邊）
  const N = 40;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, x = cx + Math.cos(a) * R * 1.35, z = cz + Math.sin(a) * R;
    if (Math.sin(a) > 0.97) continue;
    box(x, 0, z, 0.25, 1.1, 0.25, 0xffffff);
    const a2 = (i + 1) / N * Math.PI * 2; if (Math.sin(a2) > 0.97) continue;
    const x2 = cx + Math.cos(a2) * R * 1.35, z2 = cz + Math.sin(a2) * R, len = Math.hypot(x2 - x, z2 - z);
    const rail = new T.Mesh(new T.BoxGeometry(len, 0.18, 0.1), new T.MeshLambertMaterial({ color: i % 2 ? 0xe53935 : 0xffffff }));
    rail.position.set((x + x2) / 2, 0.8, (z + z2) / 2); rail.rotation.y = -Math.atan2(z2 - z, x2 - x); scene.add(rail);
  }
  solids.push({ circle: true, x: cx, z: cz, rx: R * 1.35 + 0.6, rz: R + 0.6 });
  // 中間的隔欄（比武用）
  box(cx, 0, cz, 16, 1.1, 0.35, 0xc98b52);
  for (let x = -8; x <= 8; x += 2) box(cx + x, 0, cz, 0.3, 1.3, 0.45, 0x8a5a3b);
  // 看台＋觀眾
  for (const s of [-1, 1]) {
    const sx = cx + s * 9.5;
    box(sx, 0, cz - 6.5, 6, 1.2, 2.2, 0x8a5a3b); box(sx, 1.2, cz - 7.2, 6, 1, 1.2, 0x9c6436);
    W.crowd = W.crowd || [];
    W.crowd.push(spr(A.crowd(s + 3, 0), 0.9, sx - 1.5, cz - 6.2, 1.2), spr(A.crowd(s + 5, 1), 0.9, sx + 1.5, cz - 6.2, 1.2), spr(A.crowd(s + 7, 0), 0.9, sx, cz - 7.1, 2.2));
  }
  // 帳篷
  const red = D.PLACES.redTent;
  const tents = [[red.x, red.z, '#e53935', 'redTent'], [15, -17, '#1e88e5'], [-14, -38, '#8e24aa'], [14, -38, '#43a047'], [0, -40, '#ffb300']];
  for (const [x, z, col, place] of tents) {
    const t = new T.Mesh(new T.ConeGeometry(2, 3, 8, 1, true), new T.MeshLambertMaterial({ map: tex(A.stripes(col, '#ffffff'), [2, 1]), side: T.DoubleSide }));
    t.position.set(x, 1.5, z); scene.add(t); solids.push({ x0: x - 1.6, x1: x + 1.6, z0: z - 1.6, z1: z + 1.6 });
    if (place) { t.name = place; W.pickable(t, place); }
    const top = spr(A.banner(col, 0), 1.6, x, z, 2.9); anim.push({ s: top, col, f: 0 });
  }
  // 大門＋旗子
  for (const s of [-1, 1]) { box(cx + s * 2.2, 0, cz + R + 0.3, 0.6, 3.2, 0.6, 0xbcaaa4, true); const b = spr(A.banner(s < 0 ? '#e53935' : '#1e88e5', 0), 2.4, cx + s * 2.2, cz + R + 0.3, 3.2); anim.push({ s: b, col: s < 0 ? '#e53935' : '#1e88e5', f: 0 }); }
  box(cx, 3.2, cz + R + 0.3, 5, 0.5, 0.6, 0xa1887f);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, col = ['#e53935', '#1e88e5', '#ffb300', '#43a047'][i % 4]; const b = spr(A.banner(col, 0), 2.6, cx + Math.cos(a) * R * 1.5, cz + Math.sin(a) * (R + 2)); anim.push({ s: b, col, f: 0 }); }
}

// ── 馬廄裡的馬（擁有的馬會站在圍欄）────────────────────────────────
W.syncStable = function () {
  for (const s of W.stableHorses) scene.remove(s);
  W.stableHorses = [];
  Object.keys(D.HORSES).filter(id => G.S.horses?.includes(id)).slice(-9).forEach((h, i) => {
    const s = spr(A.horse(h, 0), 1.7, 11.5 + (i % 3) * 1.8, 3.2 + Math.floor(i / 3) * 1.2);
    W.stableHorses.push(s);
  });
};
W.playerSpriteHeight = () => player?.userData.h || 2.6;
W.refreshPlayer = function () { W._look = null; };
// 建築名稱：用 DOM 疊在畫面上（字才清楚）
W.relabel = function () {
  const box = document.getElementById('labels'); box.innerHTML = ''; W.labels = [];
  for (const [k, p] of Object.entries(D.PLACES)) {
    if (p.nolabel) continue; // 第 26 輪：許願井、EGG、帳篷、小木箱、寶箱不標名字（要自己點才發現）
    const el = document.createElement('div'); el.className = 'wlabel' + (k === 'arena' && !(G.S.seen || {}).arena ? ' blink' : ''); box.appendChild(el);
    el.textContent = k === 'house' ? (G.S.house ? G.t('{n} 的家', { n: G.S.name || '???' }) : G.t('待售的房子') + ' 💰' + D.HOUSE_PRICE) : G.t(p.n);
    if (p.fn) { el.classList.add('fn-npc'); el.textContent = p.fn + ' ' + el.textContent; } // 第 124 輪：有功能（買賣、強化）的 NPC 名字前面加圖示
    if (k === 'canalMayor') {
      el.classList.add('mayor-label');
      const name = document.createElement('span');
      name.className = 'mayor-name';
      name.textContent = el.textContent;
      name.classList.toggle('blink', !G.S.seen?.canalMayor);
      const icon = document.createElement('span');
      icon.className = 'mayor-tower-icon';
      icon.textContent = '♜';
      icon.title = G.t('湖中女神防衛戰');
      el.replaceChildren(icon, name);
    }
    el.addEventListener('pointerdown', e => { if (G.UI && G.UI.busy()) return; e.stopPropagation(); goPlace(k); });
    // 第 104 輪：名牌就在 NPC 頭上的（NPC 跟地點同一個位置），名牌至少要比頭高 1.6 公尺，不要擋到 NPC 的臉
    const onNpc = p.npc && Math.hypot(p.npc[0] - p.x, p.npc[1] - p.z) < 0.8, lh = p.labelH ?? (k === 'arena' ? 6 : p.small ? 2.6 : 5.4);
    W.labels.push({ el, place: k, room: G.SC && G.SC.roomAt(p.x, p.z), v: new T.Vector3(p.x, onNpc ? Math.max(lh, (p.h || 1.55) + 1.6) : lh, p.z + (k === 'arena' ? 9 : onNpc ? 0 : 0.5)) }); // 第 73 輪：隱藏場地的出口名牌只在那個場地裡顯示
  }
  for (const [id, p] of Object.entries(D.PLACES)) {
    const el = document.createElement('div');
    if (!G.questMarker?.known(id)) continue;
    el.className = 'quest-marker'; el.textContent = '!';
    el.setAttribute('aria-hidden', 'true'); box.appendChild(el);
    W.labels.push({ el, quest: id, v: new T.Vector3() });
  }
  const fl = document.createElement('div'); fl.className = 'wlabel dark'; fl.textContent = '🌲 ' + G.t('黑暗森林'); box.appendChild(fl);
  fl.addEventListener('pointerdown', e => { if (G.UI && G.UI.busy()) return; e.stopPropagation(); walkTo(-2, D.FOREST.z0 + 3, 0.5); pending = null; });
  W.labels.push({ el: fl, v: new T.Vector3(-2, 3.6, D.FOREST.z0 - 1) });
  if (G.RG) G.RG.labels(box, (el, x, y, z) => W.labels.push({ el, v: new T.Vector3(x, y, z) }), walkTo);
};
const tmpV = new T.Vector3();
// 世界座標 → 螢幕座標（戰鬥血條、傷害數字用）
W.toScreen = function (x, y, z) {
  tmpV.set(x, y, z).project(camera);
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  return { x: (tmpV.x * 0.5 + 0.5) * w, y: (-tmpV.y * 0.5 + 0.5) * h, ok: tmpV.z < 1 && Math.abs(tmpV.x) < 1.15 && Math.abs(tmpV.y) < 1.15 };
};
function placeLabels() {
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight, pp = W.pos(), here = G.SC && G.SC.roomAt(pp.x, pp.z);
  for (const l of W.labels) {
    if (l.quest) {
      const p = D.PLACES[l.quest], [x, z] = p.npc || [p.x, p.z];
      const room = G.SC.roomAt(x, z);
      if (!G.questMarker(l.quest) || (p.nolabel && l.quest !== 'egg') || Math.hypot(pp.x - x, pp.z - z) > 28 || (room && room !== here && !G.SC.linked(room, here))) {
        l.el.style.display = 'none'; continue;
      }
      l.v.set(x, Math.max((p.h || 1.7) + 1.2, (p.labelH || 0) + .65), z);
    } else if (l.place === 'nanamiEscort') {
      const p = D.PLACES[l.place]; l.v.set(p.x, p.labelH, p.z);
    }
    tmpV.copy(l.v).project(camera);
    const ok = (!l.room || l.room === here || G.SC.linked(l.room, here)) && tmpV.z < 1 && Math.abs(tmpV.x) < 1.2 && Math.abs(tmpV.y) < 1.2;
    l.el.style.display = ok ? '' : 'none';
    if (ok) l.el.style.transform = `translate(${(tmpV.x * 0.5 + 0.5) * w}px, ${(-tmpV.y * 0.5 + 0.5) * h}px) translate(-50%, -50%)`;
  }
}

// ── 流浪貓狗 ─────────────────────────────────────────────────────────
W.addStray = function (sp) {
  const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 8;
  const st = { sp, x: Math.cos(a) * r, z: Math.sin(a) * r * 0.8 + 2, tx: 0, tz: 0, t: 0, f: 0, dir: 1 };
  if (blocked(st.x, st.z)) { st.x = 6; st.z = 6; }
  st.s = spr(A.stray(sp, 0), 0.75, st.x, st.z); st.sh = shadow(st.x, st.z, 0.35);
  strays.push(st); return st;
};
W.removeStray = function (st) { const i = strays.indexOf(st); if (i >= 0) strays.splice(i, 1); scene.remove(st.s); scene.remove(st.sh); };
W.strays = strays;

// ── 碰撞 ─────────────────────────────────────────────────────────────
function blocked(x, z) {
  const ax = Math.abs(x), SD = D.SIDE, DR = D.DUNGEON.room;
  const inSecretRoom = G.SC.roomAt(x, z);
  if (z < -46) { const JR = D.DOJO.room, inR = R_ => x > R_.x0 && x < R_.x1 && z > R_.z0 && z < R_.z1; if (!inSecretRoom && !inR(DR) && !inR(JR)) return true; } // 地牢房間、武道訓練場（地圖外面）
  else if (ax > 42) { if (ax > SD.x1 || z < SD.z0 || z > (x > 0 ? D.ICE.z1 : D.RUINS.z1) || (ax < SD.x0 && Math.abs(z) > SD.gate)) return true; } // 左右兩邊的新地圖，只有小路接過去（右邊沙丘再往南是火山地帶）
  else if (z > D.WORLD_Z || (ax > 40 && Math.abs(z) > SD.gate)) return true;
  if (inSecretRoom === 'cyberBase' && G.CY.water(x,z)) return true;
  for (const s of circles) { const dx = (x - s.x) / s.rx, dz = (z - s.z) / s.rz; if (dx * dx + dz * dz < 1) return true; }
  const b = buckets.get(Math.floor(x / BK) + ',' + Math.floor(z / BK));
  if (b) for (const s of b) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) return true;
  return false;
}
W.blocked = blocked;
// 最近的空地（由近到遠一圈一圈找）
W.freeNear = function (x, z, max = 6) {
  for (let r = 0.3; r <= max; r += 0.3) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (!blocked(nx, nz)) return { x: nx, z: nz }; }
  return null;
};

// ── 操作：鍵盤、點地面走過去 ─────────────────────────────────────────
const keys = {};
// target＝要走去的點；pending＝走到之後要自動做的事（進商店／收養）
let target = null, pending = null;
W.markMayorSeen = () => {
  const seen = (G.S.seen ||= {});
  if (seen.canalMayor) return;
  seen.canalMayor = 1;
  document.querySelector('#labels .mayor-name')?.classList.remove('blink');
  G.game.save();
};
function goPlace(k) { if (k === 'canalMayor') W.markMayorSeen(); const d = D.PLACES[k].door; walkTo(d[0], d[1], 1.4); pending = { type: 'place', k }; }
// 走到 (x, z)：先用格子找路（繞過房子、圍欄、比武場），找不到就直線走
function walkTo(x, z, reach) {
  const p = player.userData.pos, path = W.findPath(p.x, p.z, x, z, reach);
  target = { x, z, path: path || null };
  W._side = Math.random() < 0.5 ? 1 : -1; W._stuck = 0; W._flip = false;
}
// ── 找路（0.5 格的格子，BFS 八方向，不切角；再用視線檢查把路徑拉直）──
const GR = 0.5, GX0 = -(D.SIDE.x1 + 1), GZ0 = -46, GW = Math.ceil((D.SIDE.x1 + 1) * 2 / 0.5), GH = Math.ceil((D.WORLD_Z + 46) / 0.5) + 2;
const grids = new Map();
function navigationGrid(sx, sz) {
  const rid = G.SC.roomAt(sx, sz), own = rid && D.SECRET_SCENES.rooms[rid].nav; // 第 101 輪：房間標 nav 就用自己的格子找路（鸚鵡螺號有隔艙牆）
  const canal = D.CANAL_ROOMS.includes(rid), RR = own && D.SECRET_SCENES.rooms[rid], key = canal ? 'canalTown' : own ? (RR.navKey || rid) : 'world'; // 第 137 輪：navKey／navRoom＝幾個房間共用一張找路格子 // 第 100 輪：運河之都＋左右淺灘一起找路
  if (grids.has(key)) return grids.get(key);
  const shrine = D.SECRET_SCENES.rooms.canalShrine.room;
  const room = canal ? { x0: shrine.x0, x1: D.SHOAL.OUT, z0: D.SHOAL.Z0, z1: Math.max(D.SHOAL.Z1, shrine.z1) }
    : own ? (RR.navRoom || RR.room) : null;
  const x0 = room?.x0 ?? GX0, z0 = room?.z0 ?? GZ0;
  const w = room ? Math.ceil((room.x1 - room.x0) / GR) : GW, h = room ? Math.ceil((room.z1 - room.z0) / GR) : GH;
  const cells = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cells[j * w + i] = blocked(x0 + (i + 0.5) * GR, z0 + (j + 0.5) * GR) ? 1 : 0;
  const result = { x0, z0, w, h, cells };
  grids.set(key, result);
  return result;
}
W.rebuildGrid = () => { grids.clear(); };
function lineFree(ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2); for (let k = 1; k <= n; k++) if (blocked(ax + (bx - ax) * k / n, az + (bz - az) * k / n)) return false; return true; }
// 第 163 輪：大型車輛用的找路。障礙物向外加寬 clear 公尺（方形膨脹），車身才不會擦進建築或圍牆。
function wideCells(grid, clear) {
  const key = 'wide' + clear;
  if (grid[key]) return grid[key];
  const { w, h, cells } = grid, k = Math.ceil(clear / GR), row = new Uint8Array(w * h), out = new Uint8Array(w * h);
  const pre = new Int32Array(Math.max(w, h) + 1);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) pre[i + 1] = pre[i] + cells[j * w + i];
    for (let i = 0; i < w; i++) row[j * w + i] = pre[Math.min(w, i + k + 1)] - pre[Math.max(0, i - k)] > 0 ? 1 : 0;
  }
  for (let i = 0; i < w; i++) {
    for (let j = 0; j < h; j++) pre[j + 1] = pre[j] + row[j * w + i];
    for (let j = 0; j < h; j++) out[j * w + i] = pre[Math.min(h, j + k + 1)] - pre[Math.max(0, j - k)] > 0 ? 1 : 0;
  }
  return (grid[key] = out);
}
function widePath(sx, sz, tx, tz, clear) {
  const grid = navigationGrid(sx, sz), { x0, z0, w, h } = grid, cells = wideCells(grid, clear);
  const ci = x => Math.floor((x - x0) / GR), cj = z => Math.floor((z - z0) / GR);
  const open = (x, z) => { const i = ci(x), j = cj(z); return i >= 0 && j >= 0 && i < w && j < h && !cells[j * w + i]; };
  const free = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.25); for (let k = 0; k <= n; k++) if (!open(ax + (bx - ax) * k / n, az + (bz - az) * k / n)) return false; return true; };
  if (!open(sx, sz) || !open(tx, tz)) return null;
  if (free(sx, sz, tx, tz)) return [{ x: tx, z: tz }];
  const si = ci(sx), sj = cj(sz), gi = ci(tx), gj = cj(tz), start = sj * w + si, goal = gj * w + gi;
  const prev = new Int32Array(w * h).fill(-1), q = new Int32Array(w * h); let qh = 0, qt = 0;
  prev[start] = start; q[qt++] = start;
  while (qh < qt && prev[goal] < 0) {
    const c = q[qh++], i = c % w, j = (c / w) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= w || nj >= h) continue;
      const n = nj * w + ni; if (prev[n] >= 0 || cells[n]) continue;
      if (di && dj && (cells[j * w + ni] || cells[nj * w + i])) continue;
      prev[n] = c; q[qt++] = n;
    }
  }
  if (prev[goal] < 0) return null;
  const pts = [{ x: tx, z: tz }]; for (let c = prev[goal]; c !== start; c = prev[c]) pts.push({ x: x0 + (c % w + 0.5) * GR, z: z0 + (((c / w) | 0) + 0.5) * GR });
  pts.reverse();
  const out = []; let ax = sx, az = sz, k = 0;
  while (k < pts.length) { let far = k; for (let m = pts.length - 1; m > k; m--) if (free(ax, az, pts[m].x, pts[m].z)) { far = m; break; } out.push(pts[far]); ax = pts[far].x; az = pts[far].z; k = far + 1; }
  return out;
}
W.widePath = widePath;
W.findPath = function (sx, sz, tx, tz, reach = 0.35, clear = 0) {
  for (const c of [].concat(clear || [])) { const wide = widePath(sx, sz, tx, tz, c); if (wide) return wide; } // clear 可給陣列：由寬到窄依序試
  if (lineFree(sx, sz, tx, tz)) return [{ x: tx, z: tz }];
  const { x0, z0, w, h, cells } = navigationGrid(sx, sz);
  const ci = x => Math.floor((x - x0) / GR), cj = z => Math.floor((z - z0) / GR);
  const si = ci(sx), sj = cj(sz); if (si < 0 || sj < 0 || si >= w || sj >= h) return null;
  const prev = new Int32Array(w * h).fill(-1), q = new Int32Array(w * h); let qh = 0, qt = 0, goal = -1;
  const start = sj * w + si; prev[start] = start; q[qt++] = start;
  const cx = i => x0 + (i + 0.5) * GR, cz = j => z0 + (j + 0.5) * GR;
  const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (qh < qt) {
    const c = q[qh++], i = c % w, j = (c / w) | 0;
    if (Math.hypot(cx(i) - tx, cz(j) - tz) <= Math.max(reach, GR * 0.75)) { goal = c; break; }
    for (const [di, dj] of DIR) {
      const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= w || nj >= h) continue;
      const n = nj * w + ni; if (prev[n] >= 0 || cells[n]) continue;
      if (di && dj && (cells[j * w + ni] || cells[nj * w + i])) continue;
      prev[n] = c; q[qt++] = n;
    }
  }
  if (goal < 0) return null;
  const pts = []; for (let c = goal; c !== start; c = prev[c]) pts.push({ x: cx(c % w), z: cz((c / w) | 0) });
  pts.reverse();
  if (!blocked(tx, tz) && pts.length && lineFree(pts[pts.length - 1].x, pts[pts.length - 1].z, tx, tz)) pts.push({ x: tx, z: tz });
  // 拉直：從目前點直接看得到的最遠點
  const out = []; let ax = sx, az = sz, k = 0;
  while (k < pts.length) { let far = k; for (let m = pts.length - 1; m > k; m--) if (lineFree(ax, az, pts[m].x, pts[m].z)) { far = m; break; } out.push(pts[far]); ax = pts[far].x; az = pts[far].z; k = far + 1; }
  return out;
};
function goStray(st) { target = { x: st.x, z: st.z, st }; pending = { type: 'stray', st }; W._stuck = 0; W._flip = false; }
// 第 129 輪：騎士模式左下角移動搖桿（跟新鸚鵡螺號一樣：手機／窄螢幕才出現）
let joy = null, joyMul = 1, joyEl = null;
const touchUI = () => innerWidth <= 700 || matchMedia('(pointer: coarse)').matches;
function joyInit() {
  joyEl = document.createElement('div'); joyEl.id = 'kJoy'; joyEl.className = 'k-joy'; joyEl.hidden = true; joyEl.innerHTML = '<i></i>';
  document.getElementById('app').appendChild(joyEl);
  const knob = joyEl.firstChild;
  const jmove = e => { const r = joyEl.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy = { x, y }; knob.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
  joyEl.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); joyEl.setPointerCapture(e.pointerId); jmove(e); };
  joyEl.onpointermove = e => { if (joy) jmove(e); };
  joyEl.onpointerup = joyEl.onpointercancel = () => { joy = null; knob.style.transform = ''; };
}
function joyShow() {
  if (!joyEl) return;
  const show = touchUI() && G.S && G.S.story && !document.getElementById('hudL').hidden && !(G.J && G.J.active());
  if (joyEl.hidden === show) { joyEl.hidden = !show; if (!show) { joy = null; joyEl.firstChild.style.transform = ''; } }
}
W.joy = () => joy;
function input(cv) {
  joyInit();
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; keys[e.key.toLowerCase()] = true; });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const ray = new T.Raycaster(), v = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
  cv.addEventListener('pointerdown', e => {
    if (G.UI && G.UI.busy()) return;
    const r = cv.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(v, camera); ray._sx = v.x; ray._sy = v.y;
    if (G.TD && G.TD.active() && ray.ray.intersectPlane(plane, hit) && G.TD.tap(hit.x, hit.z)) { target = null; pending = null; return; } // 第 90 輪：防衛戰整備：點格子蓋塔
    // 0) 點到怪物 → 打牠
    if (G.CB && G.CB.pick(ray)) { target = null; pending = null; return; }
    // 1) 點到流浪貓狗（sprite 本身）
    const sh = ray.intersectObjects(strays.map(st => st.s), false)[0];
    if (sh) { goStray(strays.find(st => st.s === sh.object)); return; }
    // 2) 點到建築物
    const bh = ray.intersectObjects(picks.map(p => p.obj), true).find(hit => {
      for (let o = hit.object; o; o = o.parent) if (!o.visible) return false;
      return true;
    });
    if (bh) { let o = bh.object; while (o && !picks.some(p => p.obj === o)) o = o.parent; const pk = picks.find(p => p.obj === o); if (pk) { goPlace(pk.place); return; } }
    if (!ray.ray.intersectPlane(plane, hit)) return;
    // 3) 點在貓狗旁邊（手機手指比較粗）
    const near = strays.map(st => ({ st, d: Math.hypot(st.x - hit.x, st.z - hit.z) })).sort((a, b) => a.d - b.d)[0];
    if (near && near.d < 1.3) { goStray(near.st); return; }
    // 4) 點比武場的沙地／大門
    const A_ = D.PLACES.arena, ex = (hit.x - A_.x) / 16, ez = (hit.z - A_.z) / 12.5;
    if (ex * ex + ez * ez < 1) { goPlace('arena'); return; }
    // 5) 一般地板
    if (G.CB && G.CB.pickAt(hit.x, hit.z)) { target = null; pending = null; return; }
    walkTo(hit.x, hit.z, 0.35); pending = null;
    W.marker(hit.x, hit.z);
    if (G.CB) G.CB.manual();
  });
}
W.stop = () => { target = null; pending = null; for (const k in keys) keys[k] = false; };
// 點地板的小圈圈
let mark = null;
W.marker = function (x, z) {
  if (!mark) { mark = new T.Mesh(new T.RingGeometry(0.25, 0.4, 16), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })); mark.rotation.x = -Math.PI / 2; scene.add(mark); }
  mark.position.set(x, 0.04, z); mark.userData.t = 0.6; mark.visible = true;
};

// ── 每格更新 ─────────────────────────────────────────────────────────
W.inRidingTown = (x,z) => (z >= -60 && z <= D.FOREST.z0-4 && Math.abs(x) <= 44) || ['canalTown', 'abyssShip', 'kaer'].includes(G.SC.roomAt(x,z)) || G.CY.safe(x,z); // 第 123 輪：凱莫堡也是安全區 // 第 114 輪：新鸚鵡螺號是安全區，也能騎馬
W.travelHeading = { x:0, z:-1 };
let walkT = 0, frame = 0, faceL = false, animT = 0;
W.tick = function (dt) {
  // NPC 呼吸動畫
  W.npcT = (W.npcT || 0) + dt; if (W.npcs && W.npcT > 0.7) { W.npcT = 0; W.npcF = 1 - (W.npcF || 0); for (const n of W.npcs) setSpr(n, A.npc(n.userData.k, W.npcF)); for (const s of W.housePets || []) setSpr(s, A.stray(s.userData.sp, W.npcF)); }
  const p = player.userData.pos;
  let mx = 0, mz = 0, rem = Infinity; // rem＝離這一步要去的點還有多遠（第 75 輪：最後一步不會走過頭）
  const ctrl = G.CB && G.CB.ctrl();
  // 第 38 輪：卡在建築物裡面（舊存檔位置、傳送點、被推進去）→ 移到最近的空地
  if (!ctrl && blocked(p.x, p.z)) { const f = W.freeNear(p.x, p.z); if (f) { p.x = f.x; p.z = f.z; } }
  if (!(G.UI && G.UI.busy()) && !ctrl) {
    if (keys.arrowleft || keys.a) mx -= 1; if (keys.arrowright || keys.d) mx += 1;
    if (keys.arrowup || keys.w) mz -= 1; if (keys.arrowdown || keys.s) mz += 1;
    if (!mx && !mz && joy && Math.hypot(joy.x, joy.y) > .15) { mx = joy.x; mz = joy.y; joyMul = Math.min(1, Math.hypot(joy.x, joy.y) * 1.2); } // 第 129 輪：左下角搖桿
  }
  joyShow();
  if (mx || mz) { target = null; pending = null; if (G.CB) G.CB.manual(); }
  else if (target) {
    if (target.st) { if (!strays.includes(target.st)) { target = null; pending = null; } else { target.x = target.st.x; target.z = target.st.z; } }
  }
  if (target && !(mx || mz)) {
    // 有路徑就照路徑點走
    while (target.path && target.path.length > 1 && Math.hypot(target.path[0].x - p.x, target.path[0].z - p.z) < 0.3) target.path.shift();
    const wp = target.path && target.path.length ? target.path[0] : target;
    const dx = wp.x - p.x, dz = wp.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.15) target = null; else { mx = dx / d; mz = dz / d; rem = d; }
  }
  // 自動戰鬥：沒在操作的時候，走向要打的怪
  let auto = false;
  if (!mx && !mz && !target && G.CB && !ctrl && !(G.UI && G.UI.busy())) { const m = G.CB.wantMove(p.x, p.z); if (m) { const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz); if (d > 0.05) { mx = dx / d; mz = dz / d; auto = true; rem = d; } } }
  const len = ctrl ? 0 : Math.hypot(mx, mz), jm = joyMul; joyMul = 1;
  // 第 75 輪：一步最多只走到目標點。以前速度快（赤兔馬、靈氣）或畫面卡（dt 大）時，一步就超過 0.15 公尺的到達範圍，
  // 會走過頭→轉身→又走過頭，主角在目的地左右狂抖、鏡頭跟著晃
  const canRide = !ctrl && !G.J?.active() && !G.TD?.active() && !G.DG?.active() && !G.DJ?.active();
  const ox = p.x, oz = p.z;
  const sp = Math.min(6 * jm * (G.CB ? G.CB.speedMul() : 1) * (canRide && W.inRidingTown(p.x,p.z) ? 2 : 1), rem / Math.max(dt, 1e-4));
  if (len > 0) {
    mx /= len; mz /= len;
    let moved = false;
    // 擋住時試著往左右轉（點建築背面也能繞到門口）；同一次目標固定往同一邊繞，才不會左右抖
    const angs = target || auto ? [0, 0.6, 1.2, 1.57, 2.2].map(a => a * (W._side || 1)) : [0];
    for (const a of angs) {
      const c = Math.cos(a), s2 = Math.sin(a), dx = mx * c - mz * s2, dz = mx * s2 + mz * c;
      const nx = p.x + dx * sp * dt, nz = p.z + dz * sp * dt;
      if (!blocked(nx, nz)) { p.x = nx; p.z = nz; moved = true; break; }
    }
    if (!moved && !target) { const nx = p.x + mx * sp * dt, nz = p.z + mz * sp * dt; if (!blocked(nx, p.z)) { p.x = nx; moved = true; } else if (!blocked(p.x, nz)) { p.z = nz; moved = true; } }
    if (!moved && auto) { // 第 38 輪：自動走向怪物被建築擋住 → 改用找路繞過去
      W._autoStuck = (W._autoStuck || 0) + dt;
      if (W._autoStuck > 0.25) { W._autoStuck = 0; const m = G.CB.wantMove(p.x, p.z); const path = m && W.findPath(p.x, p.z, m.x, m.z, 1.2); if (path) { target = { x: m.x, z: m.z, path }; W._stuck = 0; W._flip = false; } }
    } else if (moved) W._autoStuck = 0;
    if (!moved) { if (target) { W._stuck = (W._stuck || 0) + dt; if (W._stuck > 0.2 && !W._flip) { W._flip = true; W._side = -(W._side || 1); } if (W._stuck > 0.7) target = null; } }
    else W._stuck = 0;
    if (Math.abs(mx) > 0.2 && sp * dt > 0.02) faceL = mx < 0;
    walkT += dt; if (walkT > 0.16) { walkT = 0; frame++; }
  } else frame = 0;
  const movedDist = Math.hypot(p.x-ox,p.z-oz);
  W.partyMoving = movedDist > .01;
  if (movedDist > .01) { W.travelHeading.x = (p.x-ox)/movedDist; W.travelHeading.z = (p.z-oz)/movedDist; }
  const cp = G.CB ? G.CB.pose() : null;
  if (ctrl && cp) { faceL = cp.faceL; }
  const moving = ctrl ? !!(cp && cp.moving) : Boolean(mx || mz);
  if (ctrl && moving) { walkT += dt; if (walkT > 0.16) { walkT = 0; frame++; } }
  const pose = cp && cp.pose ? cp.pose : moving ? 'walk' : 'idle';
  if (cp && cp.face != null && !moving) faceL = cp.face < 0;
  const animFrame = moving ? frame % 4 : Math.floor(performance.now() / 260) % 4;
  const look = G.K.look(G.S), horse = canRide && pose !== 'down' && W.inRidingTown(p.x,p.z) ? G.K.vis(G.S,'horse') : '';
  const riderFrame = horse && !moving ? 0 : animFrame;
  const lance = horse ? G.K.vis(G.S,'lance') : '';
  const key = JSON.stringify([look,riderFrame,pose,faceL,horse,lance]);
  if (W._look !== key) {
    W._look = key;
    let c = horse ? A.rider(look,horse,riderFrame,lance) : A.knight(look,animFrame,pose);
    if (faceL) c = flipC(c);
    player.userData.h = (horse ? 3.55 / 59 : 2.6 / 36) * c.height;
    setSpr(player,c);
  }
  player.position.set(p.x, 0, p.z); playerShadow.position.set(p.x, 0.03, p.z);
  { const inCar = !!G.CAR?.place(p, dt); player.visible = !inCar; playerShadow.visible = !inCar; } // 第 166 輪：開戰鬥車時藏主角
  G.S.pos = { x: +p.x.toFixed(2), z: +p.z.toFixed(2) };
  // 相機
  const currentRoom = G.SC.roomAt(p.x, p.z);
  G.SC.visibleRoom(currentRoom);
  const onDeck = currentRoom === 'observatory' || currentRoom === 'crater';
  if (onDeck) {
    camera.position.set(p.x, 16, p.z + 27);
    camera.lookAt(p.x, 2.8, p.z - 12);
  } else { camera.position.set(p.x, 21, p.z + 19); camera.lookAt(p.x, 0.5, p.z - 1.5); }
  G.CY.updateOcclusion(camera,p);
  G.AIR.tick(dt); G.CY.tick(dt); G.FUEL.tick(dt); G.JAY.tick(dt);
  G.AT.tick(dt); if (G.KM) G.KM.tick(dt); if (G.KC) G.KC.tick(dt, performance.now() / 1000); if (G.NC) G.NC.tick(dt); if (G.KF) G.KF.tick(dt); G.CRYO.tick(dt); // 第 124 輪
  G.TD.tick(dt);
  // 旗子、觀眾
  animT += dt;
  if (animT > 0.25) {
    animT = 0;
    for (const a of anim) { a.f = (a.f + 1) % 2; setSpr(a.s, A.banner(a.col, a.f)); }
    (W.crowd || []).forEach((c, i) => { c.position.y = (c.userData.y0 ??= c.position.y) + (Math.random() < 0.5 ? 0.06 : 0); });
  }
  // 流浪貓狗閒晃
  for (const st of strays) {
    st.t -= dt;
    if (st.t <= 0) { st.t = 2 + Math.random() * 3; const a = Math.random() * Math.PI * 2; st.tx = st.x + Math.cos(a) * 4; st.tz = st.z + Math.sin(a) * 4; if (Math.random() < 0.35) { st.tx = st.x; st.tz = st.z; } }
    const dx = st.tx - st.x, dz = st.tz - st.z, d = Math.hypot(dx, dz);
    if (d > 0.1) {
      const nx = st.x + dx / d * 1.6 * dt, nz = st.z + dz / d * 1.6 * dt;
      if (!blocked(nx, nz) && Math.hypot(nx, nz) < 22) { st.x = nx; st.z = nz; } else st.t = 0;
      st.f += dt * 6; st.dir = dx < 0 ? -1 : 1;
    }
    let c = A.stray(st.sp, Math.floor(st.f) % 2); if (st.dir < 0) c = flipC(c);
    setSpr(st.s, c); st.s.position.set(st.x, 0, st.z); st.sh.position.set(st.x, 0.03, st.z);
  }
  // 走到目的地 → 自動進商店／收養
  if (pending) {
    const hidden = pending.type === 'place' && D.PLACES[pending.k]?.hiddenEntry ? D.PLACES[pending.k] : null;
    const inReach = hidden && Math.hypot(p.x-hidden.door[0],p.z-hidden.door[1]) < 2.4;
    const n = hidden ? (inReach ? pending : null) : W.nearby();
    if (n && ((pending.type === 'place' && n.type === 'place' && n.k === pending.k) || (pending.type === 'stray' && n.type === 'stray' && n.st === pending.st))) {
      const pd = pending; pending = null; target = null; if (G.UI) G.UI.autoAct(pd);
    } else if (!target) pending = null;
  }
  if (mark && mark.visible) { mark.userData.t -= dt; mark.material.opacity = Math.max(0, mark.userData.t / 0.6) * 0.8; mark.scale.setScalar(1 + (0.6 - mark.userData.t)); if (mark.userData.t <= 0) mark.visible = false; }
  const indoors = currentRoom === 'cargo' || currentRoom === 'lab' || currentRoom === 'nautilusShip' || currentRoom === 'abyssShip' || currentRoom === 'kaerCastle' || currentRoom === 'kaerDeep'; // 第 109 輪：船艙裡不下雪
  const dk = onDeck ? 0.06 : currentRoom === 'cyberBase' ? 0 : indoors ? 0.16 : A.terrainAtmosphere(p.x, p.z);
  if (G.RG) G.RG.tick(dt, p);
  W.dark = dk;
  const tintEl = W._dt || (W._dt = document.getElementById('darkTint')); if (tintEl) tintEl.style.opacity = (dk * 0.55).toFixed(2);
  scene.fog.near = 45 - dk * 25; scene.fog.far = 85 - dk * 35;
  if (G.WX) G.WX.tick(dt, p, indoors);
  renderer.render(scene, camera);
  placeLabels();
};
const flipCache = new WeakMap();
function flipC(c) { if (!flipCache.has(c)) flipCache.set(c, A.flip(c)); return flipCache.get(c); }

// 離主角最近的互動點
W.nearby = function () {
  const p = player.userData.pos;
  for (const [k, pl] of Object.entries(D.PLACES)) if (!pl.hiddenEntry && pl.available?.() !== false && Math.hypot(p.x - pl.door[0], p.z - pl.door[1]) < 2.4) return { type: 'place', k };
  if (pending && pending.type === 'stray' && Math.hypot(p.x - pending.st.x, p.z - pending.st.z) < 1.8) return { type: 'stray', st: pending.st };
  for (const st of strays) if (Math.hypot(p.x - st.x, p.z - st.z) < 1.8) return { type: 'stray', st };
  return null;
};
W.teleport = function (x, z) { player.userData.pos.set(x, 0, z); target = null; pending = null; };
W.pos = () => player.userData.pos;
W.walkTo = (x, z, r) => { walkTo(x, z, r || 0.4); pending = null; };
W.walking = () => !!target;
W.render = () => renderer && renderer.render(scene, camera);
})();
