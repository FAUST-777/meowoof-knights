// 第 123 輪：凱莫堡（G.KM）——飛空艇大地圖運河之都左下方的新地圖
//   要「學院學生證」才能過去：集齊貓學派、狗學派兩條項鏈，飛行船長才肯載你（不要再翹課）
//   場景：冰天雪地＋年久失修的破敗城牆與塔樓＋正上方中間的大城堡＋城門入口；安全區，沒有怪
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, KM = G.KM = {}, t = (s, p) => G.t(s, p), px = A.px, R = (i, k) => A.hash(i, k, 123);
const CZ = -1175, room = { x0: -50, x1: 50, z0: CZ - 45, z1: CZ + 45 }, arrival = [0, CZ + 39];
KM.room = room; KM.arrival = arrival;
D.SECRET_SCENES.rooms.kaer = { room, spawn: arrival };
Object.assign(D.PLACES, {
  kmDock: { n: '飛空艇碼頭', x: -7, z: CZ + 40.5, npc: [-7, CZ + 40.5], door: [-7, CZ + 41.8], small: true, talk: true, icon: '⚓', h: 1.8, labelH: 2.3 },
  kmGate: { n: '凱莫堡城門', x: 0, z: CZ - 16.6, door: [0, CZ - 15.2], small: true, talk: true, icon: '🏰', labelH: 7.4 },
});
KM.here = () => { const p = W.pos(); return G.SC.roomAt(p.x, p.z) === 'kaer'; };
KM.pass = (S = G.S) => !!(S?.seen?.kaerPass || S?.seen?.kaerTp || (S?.qitems?.catMedal && S?.qitems?.dogMedal)); // 第 134 輪：校長開啟回村傳送點後永久開通航線

// ── 材質 ─────────────────────────────────────────────────────────────
const cache = {};
const cv = (key, w, h, fn) => cache[key] || (cache[key] = (() => { const c = A.cv(w, h), g = c.getContext('2d'); fn(g, w, h); return c; })());
// 年久失修的石牆：灰藍石塊、裂縫、青苔、上緣積雪
const stone = k => cv('stone' + k, 32, 32, g => {
  px(g, 0, 0, 32, 32, k ? '#6f7680' : '#7d848c');
  for (let y = 0; y < 32; y += 8) for (let x = -8; x < 32; x += 16) {
    const u = x + (y % 16 ? 8 : 0);
    px(g, u, y, 16, 1, '#4f555e'); px(g, u, y, 1, 8, '#4f555e');
    px(g, u + 1, y + 1, 14, 1, k ? '#8a919a' : '#99a0a8');
  }
  for (let i = 0; i < 14; i++) px(g, Math.floor(R(i, 1 + k) * 30), Math.floor(R(i, 2 + k) * 30), 2, 1, i % 3 ? '#5c636c' : '#6f8a6a');
  for (let i = 0; i < 4; i++) { let x = Math.floor(R(i, 5 + k) * 28), y = Math.floor(R(i, 6 + k) * 20); for (let j = 0; j < 7; j++) { px(g, x, y, 1, 1, '#3c4148'); x += R(i * 9 + j, 7) < 0.5 ? 1 : 0; y++; } }
});
const cobble = () => cv('cobble', 32, 32, g => {
  px(g, 0, 0, 32, 32, '#8e8f93');
  for (let i = 0; i < 26; i++) { const x = Math.floor(R(i, 11) * 30), y = Math.floor(R(i, 12) * 30); px(g, x, y, 4, 3, i % 2 ? '#a3a5aa' : '#7b7d83'); px(g, x, y + 3, 4, 1, '#5d5f64'); }
  for (let i = 0; i < 30; i++) px(g, Math.floor(R(i, 13) * 31), Math.floor(R(i, 14) * 31), 3, 2, '#eef5fa');
});
const portcullis = () => cv('portc', 24, 30, g => {
  px(g, 0, 0, 24, 30, '#14161c');
  for (let x = 2; x < 24; x += 5) px(g, x, 0, 2, 30, '#4b4f57');
  for (let y = 4; y < 30; y += 6) px(g, 0, y, 24, 2, '#3c4048');
  for (let x = 2; x < 24; x += 5) px(g, x, 28, 2, 2, '#8d9099');
});
const banner = v => cv('banner' + v, 10, 22, g => {
  px(g, 0, 0, 10, 2, '#4a3b2c');
  px(g, 1, 2, 8, 14 - v * 3, v ? '#6e1f26' : '#7c2630'); px(g, 1, 16 - v * 3, 3, 3, '#7c2630'); px(g, 6, 16 - v * 3, 3, 5 - v * 2, '#6e1f26');
  px(g, 3, 5, 4, 4, '#c9b27a'); px(g, 4, 6, 2, 2, '#7c2630'); // 狼頭徽章（簡化）
  if (v) { px(g, 2, 9, 2, 1, '#14161c'); px(g, 6, 11, 1, 2, '#14161c'); }
});
const mountain = v => cv('mtn' + v, 64, 36, g => {
  g.fillStyle = v ? '#5d6a7b' : '#6b7889'; g.beginPath(); g.moveTo(0, 36); g.lineTo(22 + v * 6, 3); g.lineTo(34 + v * 4, 12); g.lineTo(44, 5); g.lineTo(64, 36); g.fill();
  g.fillStyle = '#f2f7fb'; g.beginPath(); g.moveTo(15 + v * 4, 14); g.lineTo(22 + v * 6, 3); g.lineTo(31 + v * 4, 11); g.lineTo(27, 15); g.lineTo(22, 12); g.fill();
  g.beginPath(); g.moveTo(39, 11); g.lineTo(44, 5); g.lineTo(52, 15); g.lineTo(46, 13); g.fill();
});

// ── 建造用小工具 ─────────────────────────────────────────────────────
const mats = {};
const stoneMat = (w, h, k = 0) => { const key = k + ':' + Math.round(w) + ':' + Math.round(h); return mats[key] || (mats[key] = new T.MeshLambertMaterial({ map: W.tex(stone(k), [Math.max(1, w / 3), Math.max(1, h / 3)]) })); };
function block(x, y, z, w, h, d, k = 0, solid = true) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), stoneMat(Math.max(w, d), h, k)); m.position.set(x, y + h / 2, z); W.scene.add(m);
  if (solid && y < 1) W.solid({ x0: x - w / 2 - 0.2, x1: x + w / 2 + 0.2, z0: z - d / 2 - 0.2, z1: z + d / 2 + 0.2 });
  return m;
}
const snowCap = (x, y, z, w, d) => W.box(x, y, z, w + 0.15, 0.22, d + 0.15, 0xf4f8fc);
function crenels(x, y, z, w, d, k = 0, broken = 0) { // 城垛：沿 x 方向一排
  const n = Math.max(2, Math.round(w / 1.6));
  for (let i = 0; i < n; i++) { if (broken && R(i + x * 7, 31) < broken) continue; const cx = x - w / 2 + (i + 0.5) * w / n; block(cx, y, z, w / n * 0.55, 0.9, d, k, false); snowCap(cx, y + 0.9, z, w / n * 0.55, d); }
}
function cone(x, y, z, r, h, color = 0x3b4352) {
  const m = new T.Mesh(new T.ConeGeometry(r, h, 10), new T.MeshLambertMaterial({ color })); m.position.set(x, y + h / 2, z); W.scene.add(m);
  const s = new T.Mesh(new T.ConeGeometry(r * 0.45, h * 0.45, 10), new T.MeshLambertMaterial({ color: 0xf4f8fc })); s.position.set(x, y + h * 0.78, z); W.scene.add(s);
}
function tower(x, z, r, h, k = 0, roof = true) {
  const m = new T.Mesh(new T.CylinderGeometry(r, r * 1.08, h, 14), stoneMat(r * 6, h, k)); m.position.set(x, h / 2, z); W.scene.add(m);
  W.solid({ x0: x - r - 0.2, x1: x + r + 0.2, z0: z - r - 0.2, z1: z + r + 0.2 });
  const ring = new T.Mesh(new T.CylinderGeometry(r * 1.18, r * 1.18, 0.6, 14), stoneMat(r * 6, 1, 1)); ring.position.set(x, h + 0.3, z); W.scene.add(ring);
  if (roof) cone(x, h + 0.6, z, r * 1.3, r * 2.4); else W.box(x, h + 0.6, z, r * 1.7, 0.25, r * 1.7, 0xf4f8fc);
  return m;
}
const windowLit = (x, y, z, lit = true) => { W.box(x, y, z, 0.7, 1.1, 0.12, lit ? 0xffcf6a : 0x1a1c22); W.box(x, y + 0.62, z, 0.9, 0.16, 0.16, 0x4f555e); };
// 破牆：上緣參差不齊、有的地方塌成一堆碎石
function ruinWall(x0, x1, z, h, seed) {
  const n = Math.ceil((x1 - x0) / 2.2);
  for (let i = 0; i < n; i++) {
    const w = (x1 - x0) / n, cx = x0 + (i + 0.5) * w, hh = h * (0.35 + R(i, seed) * 0.65);
    if (R(i, seed + 1) < 0.18) { rubble(cx, z, 1.3, seed + i); continue; }
    block(cx, 0, z, w, hh, 1.4, (i + seed) % 2); snowCap(cx, hh, z, w, 1.4);
  }
}
function ruinWallZ(x, z0, z1, h, seed) {
  const n = Math.ceil((z1 - z0) / 2.2);
  for (let i = 0; i < n; i++) {
    const d = (z1 - z0) / n, cz = z0 + (i + 0.5) * d, hh = h * (0.35 + R(i, seed) * 0.65);
    if (R(i, seed + 1) < 0.2) { rubble(x, cz, 1.3, seed + i); continue; }
    block(x, 0, cz, 1.4, hh, d, (i + seed) % 2); snowCap(x, hh, cz, 1.4, d);
  }
}
function rubble(x, z, r, seed) {
  for (let i = 0; i < 6; i++) {
    const a = R(i, seed) * Math.PI * 2, q = R(i, seed + 3) * r, s = 0.35 + R(i, seed + 5) * 0.55;
    const m = block(x + Math.cos(a) * q, 0, z + Math.sin(a) * q, s, s * 0.8, s, i % 2, false); m.rotation.set(R(i, seed + 7) * 0.6, R(i, seed + 8) * 3, R(i, seed + 9) * 0.6);
  }
  W.box(x, 0, z, r * 1.6, 0.18, r * 1.4, 0xf4f8fc);
  W.solid({ x0: x - r * 0.6, x1: x + r * 0.6, z0: z - r * 0.5, z1: z + r * 0.5 });
}

// ── 地圖 ─────────────────────────────────────────────────────────────
KM.build = () => {
  const w = room.x1 - room.x0, d = room.z1 - room.z0;
  W.patch(A.snowGround(), 0, CZ, w + 30, d + 30, [(w + 30) / 4, (d + 30) / 4], 0.005);
  W.patch(cobble(), 0, CZ + 12, 6, 54, [2, 18], 0.012);              // 碼頭一路通到城門的石板路（被雪蓋了一半）
  W.patch(cobble(), 0, CZ - 12.5, 14, 6, [5, 2], 0.012);              // 城門前的小廣場
  // 地圖邊界
  // 第 129 輪：左、右、下各留一個缺口，通往 G.KF 的三塊怪物地圖
  const GT = G.KF ? G.KF.GATE : null, gw = GT ? GT.w / 2 : 0;
  for (const x of [[room.x0 - 2, room.x0 + 1, GT && GT.west.z], [room.x1 - 1, room.x1 + 2, GT && GT.east.z]]) {
    if (x[2] == null) W.solid({ x0: x[0], x1: x[1], z0: room.z0, z1: room.z1 });
    else { W.solid({ x0: x[0], x1: x[1], z0: room.z0, z1: x[2] - gw }); W.solid({ x0: x[0], x1: x[1], z0: x[2] + gw, z1: room.z1 }); }
  }
  W.solid({ x0: room.x0, x1: room.x1, z0: room.z0 - 2, z1: room.z0 + 1 });
  if (!GT) W.solid({ x0: room.x0, x1: room.x1, z0: room.z1 - 0.6, z1: room.z1 + 2 });
  else { W.solid({ x0: room.x0, x1: GT.south.x - gw, z0: room.z1 - 0.6, z1: room.z1 + 2 }); W.solid({ x0: GT.south.x + gw, x1: room.x1, z0: room.z1 - 0.6, z1: room.z1 + 2 }); }
  const nearGate = (x, z) => GT && (Math.hypot(x - room.x0, z - GT.west.z) < 9 || Math.hypot(x - room.x1, z - GT.east.z) < 9 || Math.hypot(x - GT.south.x, z - room.z1) < 9);
  // 第 130 輪：安全區外圍改成完整可見的城牆，只在三個戰鬥區入口留城門。
  const borderH = 4.8;
  const borderWallX = (x, z0, z1) => {
    for (let z = z0 + 2; z < z1; z += 4) {
      const d0 = Math.min(4.1, z1 - z + 2);
      block(x, 0, z, 1.7, borderH, d0, 1, false); snowCap(x, borderH, z, 1.7, d0);
    }
  };
  const borderWallZ = (z, x0, x1) => {
    for (let x = x0 + 2; x < x1; x += 4) {
      const w0 = Math.min(4.1, x1 - x + 2);
      block(x, 0, z, w0, borderH, 1.7, 1, false); snowCap(x, borderH, z, w0, 1.7);
    }
    crenels((x0 + x1) / 2, borderH, z, x1 - x0, 0.65, 1, 0.08);
  };
  const gateTower = (x, z) => tower(x, z, 1.8, 7.2, 1, false);
  if (GT) {
    borderWallX(room.x0 + 0.8, room.z0, GT.west.z - gw); borderWallX(room.x0 + 0.8, GT.west.z + gw, room.z1);
    borderWallX(room.x1 - 0.8, room.z0, GT.east.z - gw); borderWallX(room.x1 - 0.8, GT.east.z + gw, room.z1);
    borderWallZ(room.z1 - 0.8, room.x0, GT.south.x - gw); borderWallZ(room.z1 - 0.8, GT.south.x + gw, room.x1);
    gateTower(room.x0 + 1.4, GT.west.z - gw - 1.8); gateTower(room.x0 + 1.4, GT.west.z + gw + 1.8);
    gateTower(room.x1 - 1.4, GT.east.z - gw - 1.8); gateTower(room.x1 - 1.4, GT.east.z + gw + 1.8);
    gateTower(GT.south.x - gw - 1.8, room.z1 - 1.4); gateTower(GT.south.x + gw + 1.8, room.z1 - 1.4);
  } else {
    borderWallX(room.x0 + 0.8, room.z0, room.z1); borderWallX(room.x1 - 0.8, room.z0, room.z1); borderWallZ(room.z1 - 0.8, room.x0, room.x1);
  }
  // 遠方雪山
  for (let i = 0; i < 7; i++) W.spr(mountain(i % 2), 22 + R(i, 41) * 10, -60 + i * 20, room.z0 - 22 - R(i, 42) * 8);

  // ── 正上方中間的大城堡 ──
  const wallZ = CZ - 18, wallH = 7;
  block(-15.5, 0, wallZ, 21, wallH, 2.2); block(15.5, 0, wallZ, 21, wallH, 2.2);         // 外城牆（中間留城門）
  block(0, 5.2, wallZ, 10, wallH - 5.2, 2.2, 1, false);                                    // 城門上方的拱
  crenels(-15.5, wallH, wallZ + 0.6, 21, 0.6, 0, 0.25); crenels(15.5, wallH, wallZ + 0.6, 21, 0.6, 0, 0.25); crenels(0, wallH, wallZ + 0.6, 10, 0.6, 1);
  snowCap(-15.5, wallH, wallZ, 21, 2.2); snowCap(15.5, wallH, wallZ, 21, 2.2); snowCap(0, wallH, wallZ, 10, 2.2);
  // 城門：黑色門洞＋鐵柵門＋兩側火把
  W.box(0, 0, wallZ + 0.2, 4.6, 5.2, 1.9, 0x111318);
  const gate = new T.Mesh(new T.PlaneGeometry(4.4, 5), new T.MeshLambertMaterial({ map: W.tex(portcullis()), transparent: true, alphaTest: 0.3 }));
  gate.position.set(0, 2.5, wallZ + 1.16); W.scene.add(gate); W.pickable(gate, 'kmGate');
  W.solid({ x0: -2.4, x1: 2.4, z0: wallZ - 1.2, z1: wallZ + 1.2 });
  for (const s of [-1, 1]) { W.box(s * 3.3, 2.6, wallZ + 1.3, 0.18, 0.9, 0.18, 0x4a3b2c); torches.push(W.box(s * 3.3, 3.5, wallZ + 1.3, 0.34, 0.42, 0.34, 0xffa53c)); }
  // 城門兩側的門塔
  for (const s of [-1, 1]) { block(s * 6.5, 0, wallZ + 0.4, 3.6, 10.5, 3.6, 1); crenels(s * 6.5, 10.5, wallZ + 2, 3.6, 0.5); snowCap(s * 6.5, 10.5, wallZ + 0.4, 3.6, 3.6); windowLit(s * 6.5, 7.2, wallZ + 2.25); W.spr(banner(s > 0 ? 1 : 0), 3.4, s * 6.5, wallZ + 2.4, 2.6); }
  // 城牆兩端的圓塔（右邊那座塔頂塌了）
  tower(-27, wallZ, 3, 12, 0); tower(27, wallZ, 3, 9.5, 1, false);
  rubble(29.5, wallZ + 4, 2.2, 61);
  // 主堡：城牆後面高高的城堡本體＋三座尖塔
  const keepZ = CZ - 30;
  block(0, 0, keepZ, 24, 15, 11, 1);
  crenels(0, 15, keepZ + 5.3, 24, 0.6, 1, 0.2); snowCap(0, 15, keepZ, 24, 11);
  for (const x of [-8, -4, 4, 8]) { windowLit(x, 9.5, keepZ + 5.56, (x + 8) % 8 !== 4); windowLit(x, 12.4, keepZ + 5.56, x > 0); }
  W.box(0, 9.2, keepZ + 5.6, 3.2, 3.6, 0.12, 0x2a2d35); W.box(0, 12.6, keepZ + 5.6, 1.4, 1.4, 0.14, 0x9fd3ff); // 大玻璃窗
  tower(0, keepZ - 2, 4.2, 26, 0); tower(-12.5, keepZ + 1, 3, 21, 1); tower(12.5, keepZ + 1, 3, 19, 0);
  for (const [x, y] of [[0, 20], [0, 23], [-12.5, 17], [12.5, 15]]) windowLit(x, y, keepZ + (x ? 4.05 : 2.25), true);
  W.spr(banner(0), 4.2, -4.5, keepZ + 5.7, 3.4); W.spr(banner(1), 4.2, 4.5, keepZ + 5.7, 3.4);

  // ── 年久失修的外圍：破牆、倒塌的塔、碎石 ──
  ruinWall(-46, -24, CZ - 4, 4.5, 70); ruinWall(24, 46, CZ - 6, 4.2, 80);
  ruinWallZ(-36, CZ + 2, CZ + 24, 3.8, 90); ruinWallZ(36, CZ - 2, CZ + 18, 3.6, 100);
  tower(-36, CZ - 4, 2.6, 6.5, 1, false); rubble(-31, CZ + 0.5, 2, 110);
  tower(36, CZ + 21, 2.4, 4.2, 0, false); rubble(32, CZ + 24, 1.8, 120);
  tower(-24, CZ + 30, 2.2, 7.5, 0, true);
  for (const [x, z, s] of [[-22, CZ - 8, 130], [20, CZ - 9, 140], [-24, CZ + 22, 150], [22, CZ + 28, 160], [14, CZ - 11, 170]]) rubble(x, z, 1.6, s); // 第 124 輪：讓出中間的廣場
  // 倒下的石柱
  for (const [x, z, a] of [[-26, CZ + 12, 0.3], [27, CZ + 16, -0.5], [-27, CZ - 12, 1.2]]) {
    const m = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 5, 10), stoneMat(3, 5, 1)); m.rotation.set(0, a, Math.PI / 2); m.position.set(x, 0.5, z); W.scene.add(m);
    W.solid({ x0: x - 2.4, x1: x + 2.4, z0: z - 0.7, z1: z + 0.7 });
  }
  if (KM.extra) KM.extra(); // 第 138 輪：珍珠奶茶飲料店（js/kaer-boba.js），要在種樹之前蓋好
  // 雪松、冰岩、結冰的小池塘
  W.patch(A.iceFloor(), 27, CZ + 6, 7, 5, [3, 2], 0.014);
  for (let i = 0, n = 0; i < 300 && n < 44; i++) {
    const x = room.x0 + 3 + R(i, 51) * (w - 6), z = room.z0 + 26 + R(i, 52) * (d - 34);
    if (Math.abs(x) < 6 || nearGate(x, z) || (KM.keepOut && KM.keepOut(x, z)) || Math.hypot(x / 1.25, z - CZ - 8) < 17 || (Math.abs(x + 7) < 6 && z > CZ + 34) || W.blocked(x, z) || (Math.abs(x - 27) < 5 && Math.abs(z - CZ - 6) < 4)) continue;
    n++;
    if (i % 3) { W.spr(A.snowPine(i % 2), 3.4 + R(i, 53) * 1.6, x, z); W.solid({ x0: x - 0.45, x1: x + 0.45, z0: z - 0.35, z1: z + 0.35 }); }
    else { W.spr(A.iceRock(i % 3), 1 + R(i, 54) * 0.8, x, z); W.solid({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.35, z1: z + 0.35 }); }
  }
  for (let i = 0; i < 18; i++) { const x = room.x0 + 4 + R(i, 55) * (w - 8), z = room.z0 + 4 + R(i, 56) * 18; if (Math.abs(x) > 30) W.spr(A.snowPine(i % 2), 4.5 + R(i, 57) * 2, x, z); }
  // 雪堆
  for (let i = 0; i < 16; i++) { const x = room.x0 + 4 + R(i, 58) * (w - 8), z = CZ - 10 + R(i, 59) * 48; if (Math.abs(x) < 5 || Math.hypot(x / 1.25, z - CZ - 8) < 16 || (KM.keepOut && KM.keepOut(x, z))) continue; const m = new T.Mesh(new T.SphereGeometry(1, 10, 6), new T.MeshLambertMaterial({ color: 0xf1f6fb })); m.scale.set(1.2 + R(i, 60) * 1.4, 0.35, 0.9 + R(i, 61)); m.position.set(x, 0, z); W.scene.add(m); }
  plaza();
  // 碼頭：停著一台飛空艇
  W.box(-7, 0, CZ + 40, 8, 0.4, 4, 0x777b70); W.solid({ x0: -11, x1: -3, z0: CZ + 38, z1: CZ + 41.2 });
  ship = W.spr(G.AIR.zeppelin(), 3.6, -15, CZ + 39.5, 3.4); W.pickable(ship, 'kmDock');
};
let ship = null, time = 0;
const torches = [];
KM.tick = dt => {
  if (!ship || !KM.here()) return;
  time += dt;
  ship.position.y = 3.4 + Math.sin(time * 1.2) * 0.3;
  for (const [i, m] of torches.entries()) m.scale.y = 0.85 + Math.sin(time * 11 + i * 2) * 0.18;
};

// ── 第 124 輪：中間的廣場＋雕像（騎馬騎士對戰飛龍，上面積雪）─────────────────
const PZ = CZ + 8; KM.plazaZ = PZ;
function plaza() {
  const g = A.cv(64, 64), c = g.getContext('2d');
  c.fillStyle = '#8f8a86'; c.beginPath(); c.arc(32, 32, 32, 0, Math.PI * 2); c.fill();
  for (let r = 6; r < 32; r += 6) { c.strokeStyle = r % 12 ? '#7a7571' : '#a09b96'; c.lineWidth = 2; c.beginPath(); c.arc(32, 32, r, 0, Math.PI * 2); c.stroke(); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; c.strokeStyle = '#7a7571'; c.lineWidth = 1; c.beginPath(); c.moveTo(32 + Math.cos(a) * 6, 32 + Math.sin(a) * 6); c.lineTo(32 + Math.cos(a) * 31, 32 + Math.sin(a) * 31); c.stroke(); }
  for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(244,248,252,.85)'; c.fillRect(Math.floor(R(i, 81) * 62), Math.floor(R(i, 82) * 62), 3, 2); } // 薄雪
  const m = new T.Mesh(new T.CircleGeometry(15, 48), new T.MeshLambertMaterial({ map: W.tex(g), transparent: true }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.013, PZ); W.scene.add(m);
  statue(0, PZ);
}
// 雕像：石座＋騎士騎著前腳揚起的戰馬、舉長矛刺向撲過來的飛龍；整座青銅（綠鏽）色，上面積了雪
function statue(x, z) {
  const bronze = new T.MeshLambertMaterial({ color: 0x6f8f7e }), dark = new T.MeshLambertMaterial({ color: 0x4c6658 }), snow = new T.MeshLambertMaterial({ color: 0xf4f8fc });
  const wingM = new T.MeshLambertMaterial({ color: 0x587a69, side: T.DoubleSide });
  const grp = new T.Group(); grp.position.set(x, 0, z); W.scene.add(grp);
  const add = (geo, mat, a, b, c, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(a, b, c); m.rotation.set(rx, ry, rz); grp.add(m); return m; };
  const limb = (a, b, r, mat = bronze) => { const A_ = new T.Vector3(...a), B_ = new T.Vector3(...b), v = B_.clone().sub(A_), m = new T.Mesh(new T.CylinderGeometry(r, r * .85, v.length(), 8), mat); m.position.copy(A_).lerp(B_, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); grp.add(m); add(new T.SphereGeometry(r, 8, 6), mat, ...b); return m; };
  const blob = (p, sx, sy, sz, mat = snow) => { const m = add(new T.SphereGeometry(.5, 10, 6), mat, ...p); m.scale.set(sx, sy, sz); return m; };
  // 石座（兩層＋積雪＋銅牌）
  add(new T.BoxGeometry(6.4, .8, 4.6), stoneMat(6, 1, 1), 0, .4, 0); add(new T.BoxGeometry(5.4, 1.6, 3.6), stoneMat(5, 2, 0), 0, 1.6, 0);
  add(new T.BoxGeometry(6.6, .22, 4.8), snow, 0, .84, 0); add(new T.BoxGeometry(5.5, .22, 3.7), snow, 0, 2.48, 0);
  add(new T.BoxGeometry(2.2, .7, .08), new T.MeshLambertMaterial({ color: 0xc9a24e }), 0, 1.6, 1.82);
  W.solid({ x0: x - 3.3, x1: x + 3.3, z0: z - 2.4, z1: z + 2.4 });
  const y = 2.6;
  // 戰馬：朝右、只用後腳站、前腳揚起
  limb([-2.1, y + 1.5, 0], [-.6, y + 2.5, 0], .62);                                                         // 身體（斜的）
  limb([-1.9, y + 1.4, -.35], [-2.2, y + .7, -.35], .22, dark); limb([-2.2, y + .7, -.35], [-1.9, y, -.35], .18, dark); // 後腳
  limb([-1.9, y + 1.4, .35], [-1.6, y + .7, .35], .22, dark); limb([-1.6, y + .7, .35], [-1.9, y, .35], .18, dark);
  limb([-.6, y + 2.3, -.3], [.1, y + 2, -.3], .18, dark); limb([.1, y + 2, -.3], [.2, y + 2.6, -.3], .15, dark); // 前腳彎起來
  limb([-.5, y + 2.3, .3], [.3, y + 2.5, .3], .18, dark); limb([.3, y + 2.5, .3], [.3, y + 3, .3], .15, dark);
  limb([-.5, y + 2.6, 0], [-.1, y + 3.6, 0], .38);                                                         // 脖子
  limb([-.1, y + 3.6, 0], [.75, y + 3.35, 0], .26);                                                        // 頭（長臉）
  add(new T.ConeGeometry(.1, .3, 5), dark, -.15, y + 3.95, .12); add(new T.ConeGeometry(.1, .3, 5), dark, -.15, y + 3.95, -.12); // 耳朵
  limb([-2.2, y + 1.6, 0], [-2.9, y + .6, 0], .14, dark);                                                   // 尾巴
  // 騎士：盾牌朝向鏡頭，長矛從身側往右上刺
  limb([-1.4, y + 2.3, 0], [-1.25, y + 3.4, 0], .36);                                                       // 身體
  add(new T.SphereGeometry(.3, 10, 8), bronze, -1.2, y + 3.75, 0); add(new T.ConeGeometry(.08, .5, 6), dark, -1.25, y + 4.2, 0, 0, 0, .3); // 頭盔＋羽飾
  limb([-1.5, y + 2.4, .35], [-1.3, y + 1.6, .55], .14); limb([-1.5, y + 2.4, -.35], [-1.3, y + 1.6, -.55], .14); // 腳跨在馬身兩側
  limb([-1.2, y + 3.2, .35], [-.5, y + 3.5, .45], .12);                                                     // 拿矛的手
  limb([-1.9, y + 3.1, .45], [2.1, y + 4.9, .45], .07, dark); add(new T.ConeGeometry(.16, .6, 8), bronze, 2.35, y + 5.02, .45, 0, 0, -Math.PI / 2 + .42); // 長矛
  add(new T.CylinderGeometry(.55, .55, .1, 14), dark, -1.3, y + 2.95, .52, Math.PI / 2); add(new T.CylinderGeometry(.2, .2, .12, 10), bronze, -1.3, y + 2.95, .58, Math.PI / 2); // 盾
  limb([-1.4, y + 3.4, -.25], [-2.3, y + 2.2, -.45], .1, dark);                                             // 披風
  // 飛龍：從右邊撲過來，長脖子伸向騎士，兩片張開的翅膀
  limb([2.3, y + .4, 0], [1.9, y + 1.9, 0], .58);                                                          // 身體（直立）
  limb([1.9, y + 1.9, 0], [1.7, y + 3.2, 0], .32); limb([1.7, y + 3.2, 0], [1.25, y + 3.9, 0], .27);        // 脖子
  limb([1.25, y + 3.9, 0], [.65, y + 3.8, 0], .22, dark);                                                   // 頭（嘴朝騎士）
  for (const s2 of [-1, 1]) add(new T.ConeGeometry(.07, .45, 5), dark, 1.35, y + 4.25, s2 * .14, 0, 0, .7); // 角
  const wing = new T.Shape(); wing.moveTo(0, 0); wing.lineTo(.6, 2.6); wing.lineTo(1.4, 1.5); wing.lineTo(2.3, 1.9); wing.lineTo(2.1, .7); wing.lineTo(2.9, .6); wing.lineTo(1.6, -.4); wing.lineTo(.4, -.5);
  for (const s2 of [-1, 1]) { const w = add(new T.ShapeGeometry(wing), wingM, 2.1, y + 1.9, s2 * .25, 0, s2 * .55, 0); w.scale.set(1.05, 1.05, 1); limb([2.1, y + 1.9, s2 * .25], [2.1 + .6 * Math.cos(s2 * .55), y + 4.5, s2 * .25 - .6 * Math.sin(s2 * .55)], .07, dark); }
  limb([2.3, y + .5, .4], [2.6, y, .7], .18, dark); limb([2.3, y + .5, -.4], [2.6, y, -.7], .18, dark);       // 腳抓著石座
  limb([2.4, y + .4, 0], [2.6, y + .05, 1.4], .2); limb([2.6, y + .05, 1.4], [1.2, y + .05, 1.65], .14); limb([1.2, y + .05, 1.65], [.6, y + .2, 1.4], .09); // 尾巴捲在石座上
  // 積雪：馬背、騎士頭盔與肩膀、龍頭、翅膀上緣、龍背
  blob([-1.5, y + 2.2, 0], 1.4, .25, .9); blob([-1.2, y + 3.98, 0], .55, .22, .55); blob([-1.25, y + 3.42, 0], .8, .2, .7);
  blob([.2, y + 3.62, 0], .8, .2, .5); blob([1.5, y + 4.05, 0], .5, .18, .45); blob([1.95, y + 2.15, 0], .9, .2, .8);
  for (const s2 of [-1, 1]) blob([2.6 + .25, y + 4.35, s2 * .1], .9, .18, .5);
}
// ── 對話與地圖 ───────────────────────────────────────────────────────
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
KM.enter = id => {
  if (id === 'kmDock') { G.AT.open(); return true; }
  if (id === 'kmGate') { // 第 124 輪：城堡被怪物佔領了，可以進去奪回來
    const met = (G.S.seen || {}).kmStory;
    G.UI.modal(`<h2>🏰 ${t('凱莫堡城門')}</h2><div class="story talk"><p>${t('（厚重的鐵柵門結滿了冰，門後傳來奇怪的尖叫聲和狼嚎。牆上的狼頭旗被風雪撕得破破爛爛。）')}</p>
      <p class="dim small">${met ? t('⚠ 城堡裡的怪物非常強（Lv 96～106），裡面很暗，房間一間一間打過去。') : t('廣場雕像下面的校長好像有話要跟你說……')}</p></div>
      <div class="mbtns">${close()}${met ? `<button class="btn gold" data-km-in="1">🚪 ${t('進入城堡')}</button>` : ''}</div>`);
    return true;
  }
  return false;
};
KM.map = () => {
  G.UI.modal(`<h2>${t('凱莫堡')}</h2><div class="km-map-wrap"><canvas class="canal-local-map" width="300" height="270" aria-label="${t('凱莫堡地圖')}"></canvas>
    ${D.TOWN_TP.kaer.ok(G.S) ? `<button class="mmtp km-map-tp" data-mm-town="kaer" title="${t('傳送到「{n}」', { n: t(D.TOWN_TP.kaer.n) })}" style="left:50%;top:65.1%">🧙<small>${t(D.TOWN_TP.kaer.n)}</small></button>` : ''}</div>
    <p class="dim small">🏰 ${t('凱莫堡城門')}　⚓ ${t('飛空艇碼頭')}　● ${t('目前位置')}</p><div class="mbtns">${close()}${G.AT.mapBtn()}</div>`);
  const g = document.querySelector('.canal-local-map').getContext('2d'), x = v => (v - room.x0) * 3, z = v => (v - room.z0) * 3;
  g.fillStyle = '#e4edf3'; g.fillRect(0, 0, 300, 270);
  g.fillStyle = '#7d848c'; g.fillRect(x(-26), z(CZ - 19.1), 156, 7); g.fillRect(x(-12), z(CZ - 35.5), 72, 33);
  g.fillStyle = '#9a9a9e'; g.fillRect(x(-3), z(CZ - 15), 18, 162);
  g.fillStyle = '#a2b0bb'; for (const [a, b, c, e] of [[-46, CZ - 5, 22, 1.4], [24, CZ - 7, 22, 1.4], [-36.7, CZ + 2, 1.4, 22], [35.3, CZ - 2, 1.4, 20]]) g.fillRect(x(a), z(b), c * 3, e * 3);
  g.fillStyle = '#9fcde6'; g.fillRect(x(19.5), z(CZ + 5), 27, 18);
  g.font = '16px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#b9b3ad'; g.beginPath(); g.arc(x(0), z(PZ), 45, 0, Math.PI * 2); g.fill(); g.fillStyle = '#000';
  g.fillText('🏰', x(0), z(CZ - 24)); g.fillText('⚓', x(-7), z(CZ + 40)); g.fillText('🗿', x(0), z(PZ));
  if (G.KF) { const GT = G.KF.GATE; g.font = '13px sans-serif'; g.fillStyle = '#5a2a20'; g.textAlign = 'left'; g.fillText('← 🪦', 2, z(GT.west.z)); g.textAlign = 'right'; g.fillText('🐺 →', 298, z(GT.east.z)); g.textAlign = 'center'; g.fillText('🧊 ↓', x(GT.south.x), 262); } // 第 129 輪：三個缺口
  const p = W.pos(); g.beginPath(); g.fillStyle = '#b94f31'; g.arc(x(p.x), z(p.z), 5, 0, Math.PI * 2); g.fill();
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-km-dock]')) G.AT.open();
  if (e.target.closest('[data-km-in]') && G.KC) G.KC.go();
});
const at0 = G.AT.enter;
G.AT.enter = id => KM.enter(id) || at0(id);
})();
