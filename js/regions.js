// 第 26 輪：新地圖（G.RG）— 沙丘（自己的家右邊）、城市遺跡（公會左邊）、亂葬岡（沼澤南邊）、教堂＋地牢房間、王的寶箱、帳篷、接任務後的地上引導線
window.G = window.G || {};
(function () {
const D = G.D, A = G.A, T = window.THREE, RG = G.RG = {};
let W, guideDots = [], guideT = 0, guideKey = '', torchT = 0, torchF = 0;
const torches = [], drops = [], embers = [], flakes = [];
let dropN = 0, emberT = 0, flakesOn = false;
const R = (i, k, s) => A.hash(i, k, s);

RG.build = function () {
  W = G.W;
  edges(); dunes(); volcano(); ice(); city(); reef(); graveyard(); church(); dojo(); dungeonRoom(); tent();
};

// 村子／森林兩側：樹牆，只留小路接到新地圖
function edges() {
  for (const s of [-1, 1]) {
    for (let z = -44; z < 36; z += 1.6) {
      if (Math.abs(z) < 4.2) continue;
      const x = s * (42.5 + R(Math.round(z * 3), 7, 3) * 2.5);
      W.spr(A.tree(Math.abs(Math.round(z)) % 3), 4.2 + R(Math.round(z * 5), 2, 3) * 1.2, x, z);
    }
    for (let z = 36; z < D.WORLD_Z; z += 1.8) W.spr(z > D.SWAMP_Z ? A.deadTree(Math.round(z) % 2) : A.darkTree(Math.round(z) % 4), 4.6, s * (42.6 + R(Math.round(z), 9, 4) * 2), z);
  }
}
// ── 沙丘 ─────────────────────────────────────────────────────────────
function dunes() {
  const S = D.SIDE, cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2;
  W.patch(A.desert(), cx - 2, cz, S.x1 - S.x0 + 8, S.z1 - S.z0 + 6, [22, 26], 0.009);
  W.patch(A.dirt(), 39.5, 1.4, 14, 2.4, [5, 1], 0.013);           // 從家旁邊接過去的小路
  W.patch(A.sand(), 58, 1.4, 22, 2.6, [7, 1], 0.014);
  const P = D.PLACES.cabin, wb = D.FOREST.bosses.find(b => b.id === 'bigworm');
  W.house({ k: 'cabin', x: P.x, z: P.z, w: 6, d: 5, h: 3, wall: 'wood', roof: '#8d5a34', door: 0.3, win: [0.75] });
  W.patch(A.dirt(), P.npc[0], P.door[1] - 0.6, 2.8, 3, [1, 1], 0.015);
  for (const [x, z] of [[P.x - 3.8, P.z + 2.2], [P.x - 4.6, P.z + 1.2]]) { W.spr(A.barrel(), 0.9, x, z); W.solid({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.3, z1: z + 0.3 }); }
  const horse = W.spr(A.horse('pony', 0), 1.7, P.x + 5.2, P.z + 1.5); W.solid({ x0: P.x + 4.3, x1: P.x + 6.1, z0: P.z + 1, z1: P.z + 2 }); // 威席的老馬
  horse.userData.k = 'wesHorse';
  W.fenceLine(P.x + 3.6, P.z + 3.2, P.x + 7, P.z + 3.2);
  const PL = D.PLACES.paul, VP = D.VOLC.pass;
  const busy = (x, z) => Math.abs(z - 1.4) < 4 || Math.hypot(x - P.x, z - P.z) < 11 || Math.hypot(x - wb.x, z - wb.z) < 10 || x < S.x0 + 2 || Math.hypot(x - PL.x, z - PL.z) < 5 || (x > VP[0] - 2 && x < VP[1] + 2 && z > 26);
  for (let i = 0, n = 0; i < 600 && n < 70; i++) {
    const x = S.x0 + R(i, 1, 21) * (S.x1 - S.x0 - 2), z = S.z0 + 2 + R(i, 2, 21) * (S.z1 - S.z0 - 4);
    if (busy(x, z)) continue; n++;
    if (i % 3 === 0) { W.spr(A.cactus(i), 1.6 + R(i, 3, 21), x, z); W.solid({ x0: x - 0.35, x1: x + 0.35, z0: z - 0.3, z1: z + 0.3 }); }
    else if (i % 3 === 1) { W.spr(A.rock(i % 2), 0.9 + R(i, 4, 21) * 0.8, x, z); W.solid({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.35, z1: z + 0.35 }); }
    else W.spr(A.dune(i % 2), 1.4 + R(i, 5, 21), x, z);
  }
  const clr = new T.Mesh(new T.CircleGeometry(8, 24), new T.MeshLambertMaterial({ color: 0xc9a463 })); clr.rotation.x = -Math.PI / 2; clr.position.set(wb.x, 0.016, wb.z); W.scene.add(clr);
}
// ── 第 27 輪：火山地帶（沙丘南邊）────────────────────────────────────
function volcano() {
  const V = D.VOLC, cx = (V.x0 + V.x1) / 2, cz = (V.z0 + V.z1) / 2;
  W.patch(A.lavaGround(), cx - 2, cz + 1, V.x1 - V.x0 + 8, V.z1 - V.z0 + 2, [22, 26], 0.0095);
  // 沙丘和火山中間的岩石山脊，只留一個山口
  for (let x = V.x0 - 2; x < V.x1 + 2; x += 2.2) {
    if (x > V.pass[0] && x < V.pass[1]) continue;
    const z = V.z0 + (R(Math.round(x), 3, 71) - 0.5) * 1.6;
    W.spr(A.lavaRock(Math.round(x) % 3), 2.4 + R(Math.round(x), 4, 71) * 1.2, x, z);
    W.solid({ x0: x - 1.3, x1: x + 1.3, z0: z - 0.9, z1: z + 0.9 });
  }
  W.patch(A.ash(), (V.pass[0] + V.pass[1]) / 2, V.z0 + 1, V.pass[1] - V.pass[0], 6, [4, 2], 0.013);
  // 大火山（遠遠的就看得到）
  W.spr(A.volcanoBig(), 15, 99, V.z0 + 9); W.solid({ x0: 90, x1: 108, z0: V.z0 + 4, z1: V.z0 + 11 }); // 東北角（放在南邊會擋住鏡頭）
  const bosses = D.FOREST.bosses.filter(b => b.x > V.x0 && b.z > V.z0 && b.z < V.z1);
  const FE = D.PLACES.felyne, IP = D.ICE.pass;
  const busy = (x, z, r) => Math.abs(x - (V.pass[0] + V.pass[1]) / 2) < 7 && z < V.z0 + 8 || bosses.some(b => Math.hypot(x - b.x, z - b.z) < 10 + r) || z < V.z0 + 14 && x > 86 || x < V.x0 + 2
    || Math.hypot(x - FE.x + 1, z - FE.z) < 5 + r || (x > IP[0] - 3 && x < IP[1] + 3 && z > V.z1 - 9);
  // 岩漿池（踩不進去）
  for (let i = 0, n = 0; i < 300 && n < 9; i++) {
    const x = V.x0 + 6 + R(i, 1, 72) * (V.x1 - V.x0 - 12), z = V.z0 + 8 + R(i, 2, 72) * (V.z1 - V.z0 - 18), r = 1.6 + R(i, 3, 72) * 1.8;
    if (busy(x, z, r)) continue; n++;
    const m = new T.Mesh(new T.CircleGeometry(r, 18), new T.MeshBasicMaterial({ color: 0xff6d00 })); m.rotation.x = -Math.PI / 2; m.scale.set(1.3, 1, 1); m.position.set(x, 0.02, z); W.scene.add(m);
    const m2 = new T.Mesh(new T.CircleGeometry(r * 0.55, 14), new T.MeshBasicMaterial({ color: 0xffd54f })); m2.rotation.x = -Math.PI / 2; m2.scale.set(1.3, 1, 1); m2.position.set(x + 0.3, 0.025, z); W.scene.add(m2);
    W.solid({ circle: true, x, z, rx: r * 1.3 + 0.3, rz: r + 0.3 });
    embers.push({ x, z, r });
  }
  for (let i = 0, n = 0; i < 500 && n < 55; i++) {
    const x = V.x0 + 2 + R(i, 1, 73) * (V.x1 - V.x0 - 3), z = V.z0 + 3 + R(i, 2, 73) * (V.z1 - V.z0 - 6);
    if (busy(x, z, 0) || W.blocked(x, z)) continue; n++;
    if (i % 3 === 0) { W.spr(A.lavaRock(i % 3), 1.2 + R(i, 3, 73) * 1.2, x, z); W.solid({ x0: x - 0.7, x1: x + 0.7, z0: z - 0.45, z1: z + 0.45 }); }
    else if (i % 3 === 1) { W.spr(A.deadTree(i % 2), 3.2, x, z); W.solid({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.3, z1: z + 0.3 }); }
    else W.spr(A.vent(), 1.1, x, z);
  }
  for (const b of bosses) { const clr = new T.Mesh(new T.CircleGeometry(8, 24), new T.MeshLambertMaterial({ color: 0x3a2622 })); clr.rotation.x = -Math.PI / 2; clr.position.set(b.x, 0.016, b.z); W.scene.add(clr); }
  // 火星（從岩漿池飄起來）
  for (let i = 0; i < 26; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.16, 0.16), new T.MeshBasicMaterial({ color: 0xffab40, transparent: true, depthWrite: false })); m.visible = false; W.scene.add(m); embers.push({ m, t: 0 }); }
}
function emberTick(dt, p) {
  if (!(p.x > 40 && p.z > D.VOLC.z0 - 10 && p.z < D.VOLC.z1 + 10)) return;
  const pools = embers.filter(e => !e.m), sp = embers.filter(e => e.m);
  for (const e of sp) {
    e.t -= dt;
    if (e.t <= 0) { const q = pools[Math.floor(Math.random() * pools.length)]; if (!q) continue; e.t = 1.5 + Math.random() * 1.5; e.life = e.t; e.x = q.x + (Math.random() - 0.5) * q.r * 2; e.z = q.z + (Math.random() - 0.5) * q.r; e.m.visible = true; }
    const k = 1 - e.t / e.life; e.m.position.set(e.x + Math.sin(k * 6 + e.z) * 0.3, 0.2 + k * 3, e.z); e.m.material.opacity = 1 - k; e.m.lookAt(W.camera.position);
  }
}
// ── 第 37 輪：冰雪遺跡（火山南邊：冰山雪地＋高科技遺跡）─────────────────────
function ridge(Z, x0, x1, pass, art, seed) { // 兩個地圖中間的山脊，只留一個山口
  for (let x = x0 - 2; x < x1 + 2; x += 2.2) {
    if (x > pass[0] && x < pass[1]) continue;
    const z = Z + (R(Math.round(x), 3, seed) - 0.5) * 1.6;
    W.spr(art(Math.round(Math.abs(x)) % 3), 2.4 + R(Math.round(x), 4, seed) * 1.2, x, z);
    W.solid({ x0: x - 1.3, x1: x + 1.3, z0: z - 0.9, z1: z + 0.9 });
  }
}
function ice() {
  const I = D.ICE, cx = (I.x0 + I.x1) / 2, cz = (I.z0 + I.z1) / 2;
  W.patch(A.snowGround(), cx - 2, cz + 1, I.x1 - I.x0 + 8, I.z1 - I.z0 + 2, [22, 20], 0.0097);
  ridge(I.z0, I.x0, I.x1, I.pass, v => A.iceRock(v), 81);
  W.patch(A.snowGround(), (I.pass[0] + I.pass[1]) / 2, I.z0 - 3, I.pass[1] - I.pass[0], 6, [4, 2], 0.0135);
  const bosses = D.FOREST.bosses.filter(b => b.x > I.x0 && b.z > I.z0);
  const busy = (x, z, r) => (x > I.pass[0] - 4 && x < I.pass[1] + 4 && z < I.z0 + 8) || bosses.some(b => Math.hypot(x - b.x, z - b.z) < 10 + r) || x < I.x0 + 2;
  // 結冰的湖（滑滑的、可以走）
  for (let i = 0, n = 0; i < 200 && n < 6; i++) {
    const x = I.x0 + 8 + R(i, 1, 82) * (I.x1 - I.x0 - 16), z = I.z0 + 10 + R(i, 2, 82) * (I.z1 - I.z0 - 16), r = 3 + R(i, 3, 82) * 3;
    if (busy(x, z, r)) continue; n++;
    const m = new T.Mesh(new T.CircleGeometry(r, 22), new T.MeshBasicMaterial({ color: 0xa9d6ee })); m.rotation.x = -Math.PI / 2; m.scale.set(1.35, 1, 1); m.position.set(x, 0.012 + n * 0.0004, z); W.scene.add(m);
    for (let k = 0; k < 3; k++) { const c = new T.Mesh(new T.PlaneGeometry(r * 0.9, 0.08), new T.MeshBasicMaterial({ color: 0xe8f6ff })); c.rotation.x = -Math.PI / 2; c.rotation.z = 0.5 + k * 0.9; c.position.set(x + (k - 1) * r * 0.35, 0.02 + n * 0.0004, z + (k - 1) * 0.3); W.scene.add(c); }
  }
  for (let i = 0, n = 0; i < 600 && n < 70; i++) {
    const x = I.x0 + 2 + R(i, 1, 83) * (I.x1 - I.x0 - 3), z = I.z0 + 3 + R(i, 2, 83) * (I.z1 - I.z0 - 5);
    if (busy(x, z, 0) || W.blocked(x, z)) continue; n++;
    const k = i % 4;
    if (k === 0) { W.spr(A.snowPine(i % 2), 3.6 + R(i, 3, 83), x, z); W.solid({ x0: x - 0.45, x1: x + 0.45, z0: z - 0.35, z1: z + 0.35 }); }
    else if (k === 1) { W.spr(A.iceCrystal(i), 1.6 + R(i, 4, 83) * 1.4, x, z); W.solid({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.35, z1: z + 0.35 }); }
    else if (k === 2) { W.spr(A.techPillar(i), 2.4 + R(i, 5, 83) * 1.6, x, z); W.solid({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.4, z1: z + 0.4 }); }
    else { W.spr(A.iceRock(i % 3), 1 + R(i, 6, 83) * 0.8, x, z); W.solid({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.35, z1: z + 0.35 }); }
  }
  // 倒下的高科技遺跡（大塊金屬）
  for (let i = 0; i < 5; i++) {
    const x = I.x0 + 10 + R(i, 7, 84) * (I.x1 - I.x0 - 20), z = I.z0 + 12 + R(i, 8, 84) * (I.z1 - I.z0 - 20);
    if (busy(x, z, 3) || W.blocked(x, z)) continue;
    const w = 3 + R(i, 9, 84) * 3, h = 1.2 + R(i, 10, 84) * 1.6; W.box(x, 0, z, w, h, 1.6, 0x5b6774); W.box(x - w / 4, h, z, 0.8, 0.25, 1.62, 0x00e5ff);
    W.solid({ x0: x - w / 2 - 0.2, x1: x + w / 2 + 0.2, z0: z - 1, z1: z + 1 });
  }
  // 飄雪
  for (let i = 0; i < 40; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.14, 0.14), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.visible = false; W.scene.add(m); flakes.push({ m, t: 0 }); }
}
function flakeTick(dt, p) {
  if (!(p.x > 40 && p.z > D.ICE.z0 - 6)) { if (flakesOn) { flakesOn = false; for (const f of flakes) { f.m.visible = false; f.t = 0; } } return; }
  flakesOn = true;
  for (const f of flakes) {
    f.t -= dt;
    if (f.t <= 0) { f.life = f.t = 2.5 + Math.random() * 2; f.x = p.x + (Math.random() - 0.5) * 30; f.z = p.z + (Math.random() - 0.6) * 22; f.m.visible = true; }
    const k = 1 - f.t / f.life; f.m.position.set(f.x + Math.sin(k * 5 + f.z) * 0.6, 7 - k * 7, f.z); f.m.material.opacity = Math.min(1, f.t); f.m.lookAt(W.camera.position);
  }
}
// ── 第 37 輪：陸生珊瑚礁（城市遺跡南邊）＋星際快遞的薇歐拉和她的飛船 ──────
function reef() {
  const Rf = D.REEF, cx = (Rf.x0 + Rf.x1) / 2, cz = (Rf.z0 + Rf.z1) / 2;
  W.patch(A.reefGround(), cx + 2, cz + 1, Rf.x1 - Rf.x0 + 8, Rf.z1 - Rf.z0 + 2, [22, 26], 0.0096);
  ridge(Rf.z0, Rf.x0, Rf.x1, Rf.pass, v => A.coral(v * 2 + 1), 91);
  W.patch(A.reefGround(), (Rf.pass[0] + Rf.pass[1]) / 2, Rf.z0 - 2, Rf.pass[1] - Rf.pass[0], 5, [4, 2], 0.0135);
  // 薇歐拉的飛船（星際貨運最強配件組合）
  const SH = D.VIOLA_SHIP, sh = W.spr(A.violaShip(), SH.h, SH.x, SH.z, 0.4); sh.userData.k = 'violaShip';
  W.solid({ x0: SH.x - 6.2, x1: SH.x + 6.2, z0: SH.z - 1.2, z1: SH.z + 0.8 });
  const sw = new T.Mesh(new T.CircleGeometry(5, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false })); sw.rotation.x = -Math.PI / 2; sw.scale.set(1.5, 0.5, 1); sw.position.set(SH.x, 0.03, SH.z); W.scene.add(sw);
  const VI = D.PLACES.viola;
  const bosses = D.FOREST.bosses.filter(b => b.x < -Rf.x0 && b.z > Rf.z0);
  const busy = (x, z, r) => (x > Rf.pass[0] - 4 && x < Rf.pass[1] + 4 && z < Rf.z0 + 7) || bosses.some(b => Math.hypot(x - b.x, z - b.z) < 10 + r) || x > -Rf.x0 - 2 || Math.hypot(x - VI.x, z - VI.z) < 5 + r || (Math.abs(x - SH.x) < 9 && Math.abs(z - SH.z) < 4 + r);
  // 退潮留下的水窪
  for (let i = 0, n = 0; i < 200 && n < 7; i++) {
    const x = Rf.x1 - 6 - R(i, 1, 92) * (Rf.x1 - Rf.x0 - 12), z = Rf.z0 + 8 + R(i, 2, 92) * (Rf.z1 - Rf.z0 - 16), r = 1.4 + R(i, 3, 92) * 1.6;
    if (busy(x, z, r)) continue; n++;
    const m = new T.Mesh(new T.CircleGeometry(r, 18), new T.MeshBasicMaterial({ color: 0x4fc3f7 })); m.rotation.x = -Math.PI / 2; m.scale.set(1.3, 1, 1); m.position.set(x, 0.02, z); W.scene.add(m);
    const m2 = new T.Mesh(new T.CircleGeometry(r * 0.5, 14), new T.MeshBasicMaterial({ color: 0xb3e5fc })); m2.rotation.x = -Math.PI / 2; m2.scale.set(1.3, 1, 1); m2.position.set(x - 0.3, 0.025, z - 0.2); W.scene.add(m2);
    W.solid({ circle: true, x, z, rx: r * 1.3 + 0.2, rz: r + 0.2 });
  }
  for (let i = 0, n = 0; i < 600 && n < 80; i++) {
    const x = Rf.x1 - 2 - R(i, 1, 93) * (Rf.x1 - Rf.x0 - 3), z = Rf.z0 + 3 + R(i, 2, 93) * (Rf.z1 - Rf.z0 - 5);
    if (busy(x, z, 0) || W.blocked(x, z)) continue; n++;
    const k = i % 4;
    if (k === 0 || k === 1) { W.spr(A.coral(i), 1.4 + R(i, 3, 93) * 1.6, x, z); W.solid({ x0: x - 0.55, x1: x + 0.55, z0: z - 0.35, z1: z + 0.35 }); }
    else if (k === 2) W.spr(A.kelp(i % 3), 2.2 + R(i, 4, 93), x, z);
    else W.spr(A.shell(), 0.45, x, z);
  }
  for (const b of bosses) { const clr = new T.Mesh(new T.CircleGeometry(8, 24), new T.MeshLambertMaterial({ color: 0xd9b6a0 })); clr.rotation.x = -Math.PI / 2; clr.position.set(b.x, 0.016, b.z); W.scene.add(clr); }
}
// ── 城市遺跡 ─────────────────────────────────────────────────────────
function city() {
  const S = D.SIDE, cx = -(S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2;
  W.patch(A.asphalt(), cx + 2, cz, S.x1 - S.x0 + 8, S.z1 - S.z0 + 6, [20, 24], 0.009);
  W.patch(A.dirt(), -39.5, 1.2, 14, 2.4, [5, 1], 0.013);
  // 地標
  const LM = [['tp101', -58, -30, 22, 1.6], ['cks', -90, 2, 10, 7], ['torii', -66, 8, 6.5, 0], ['colo', -80, -13, 8.5, 9], ['liberty', -102, -6, 15, 1.6]];
  for (const [k, x, z, h, r] of LM) {
    W.spr(A.landmark(k), h, x, z);
    if (r) W.solid({ x0: x - r, x1: x + r, z0: z - 1.2, z1: z + 0.6 });
    if (k === 'torii') for (const s of [-1, 1]) W.solid({ x0: x + s * 2.5 - 0.35, x1: x + s * 2.5 + 0.35, z0: z - 0.3, z1: z + 0.3 });
  }
  const bosses = D.FOREST.bosses.filter(b => b.x < -S.x0 && b.z < S.z1);
  const HU = D.PLACES.huang;
  const busy = (x, z, r) => Math.abs(z - 1.2) < 3.5 + r || x > -S.x0 - 3 - r || Math.hypot(x - HU.x, z - HU.z) < 4 + r || (x > D.REEF.pass[0] - 3 - r && x < D.REEF.pass[1] + 3 + r && z > S.z1 - 8 - r) || LM.some(([, lx, lz]) => Math.hypot(x - lx, z - lz) < 9 + r) || bosses.some(b => Math.hypot(x - b.x, z - b.z) < 10 + r);
  // 廢墟大樓
  for (let i = 0, n = 0; i < 300 && n < 16; i++) {
    const w = 4 + Math.floor(R(i, 1, 33) * 5), d = 3 + Math.floor(R(i, 2, 33) * 4), h = 3 + Math.floor(R(i, 3, 33) * 7);
    const x = -S.x1 + 4 + R(i, 4, 33) * (S.x1 - S.x0 - 8), z = S.z0 + 3 + R(i, 5, 33) * (S.z1 - S.z0 - 6);
    if (busy(x, z, Math.max(w, d) / 2)) continue; n++;
    const mat = new T.MeshLambertMaterial({ map: W.tex(A.ruinWall(i % 3, w, h)) });
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, h / 2, z); W.scene.add(m);
    // 斷掉的頂（幾塊碎片）
    for (let k = 0; k < 3; k++) { const bx = x - w / 2 + 0.6 + R(i, 6 + k, 33) * (w - 1.2); W.box(bx, h, z + (R(i, 9 + k, 33) - 0.5) * d * 0.6, 0.8, 0.4 + R(i, 12 + k, 33) * 1.2, 0.8, 0x7d838c); }
    W.solid({ x0: x - w / 2 - 0.3, x1: x + w / 2 + 0.3, z0: z - d / 2 - 0.3, z1: z + d / 2 + 0.3 });
  }
  for (let i = 0, n = 0; i < 400 && n < 26; i++) {
    const x = -S.x1 + 3 + R(i, 1, 44) * (S.x1 - S.x0 - 5), z = S.z0 + 2 + R(i, 2, 44) * (S.z1 - S.z0 - 4);
    if (busy(x, z, 0) || W.blocked(x, z)) continue; n++;
    if (i % 3 === 0) W.spr(A.streetlight(), 3.2, x, z);
    else if (i % 3 === 1) { W.spr(A.wreck(), 1.5, x, z); W.solid({ x0: x - 1.4, x1: x + 1.4, z0: z - 0.4, z1: z + 0.4 }); }
    else W.spr(A.rock(1), 0.8, x, z);
  }
  for (const b of bosses) { const clr = new T.Mesh(new T.CircleGeometry(8, 24), new T.MeshLambertMaterial({ color: 0x3f4247 })); clr.rotation.x = -Math.PI / 2; clr.position.set(b.x, 0.016, b.z); W.scene.add(clr); }
}
// ── 亂葬岡 ───────────────────────────────────────────────────────────
function graveyard() {
  const z0 = D.GRAVE_Z, z1 = D.WORLD_Z + 4, F = D.FOREST, L = F.bosses.find(b => b.id === 'lich');
  W.patch(A.graveGround(), 0, (z0 + z1) / 2, 124, z1 - z0, [42, 20], 0.0085);
  for (let i = 0, n = 0; i < 1400 && n < 150; i++) {
    const x = (R(i, 1, 55) - 0.5) * 80, z = z0 + 1 + R(i, 2, 55) * (z1 - z0 - 6);
    if (Math.abs(x - F.pathX(z)) < 4 || Math.hypot(x - L.x, z - L.z) < 10) continue; n++;
    if (i % 4 === 0) { W.spr(A.deadTree(i % 2), 4 + R(i, 3, 55) * 1.5, x, z); W.solid({ x0: x - 0.45, x1: x + 0.45, z0: z - 0.35, z1: z + 0.35 }); }
    else { W.spr(A.tomb(i), 1 + R(i, 4, 55) * 0.4, x, z); W.solid({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.25, z1: z + 0.25 }); }
  }
  const clr = new T.Mesh(new T.CircleGeometry(8, 24), new T.MeshLambertMaterial({ color: 0x241f2b })); clr.rotation.x = -Math.PI / 2; clr.position.set(L.x, 0.016, L.z); W.scene.add(clr);
  W.spr(A.sign('forest'), 1.8, F.pathX(z0) + 3, z0 + 1);
}
// ── 教堂（浪浪動物之家左邊）───────────────────────────────────────────
function church() {
  const P = D.PLACES.church;
  W.house({ k: 'church', x: P.x, z: P.z, w: 6, d: 5, h: 3.6, wall: 'stone', roof: '#5e35b1', door: 0.5, win: [0.18, 0.82] });
  W.box(P.x, 3.6, P.z + 0.2, 1.5, 3.4, 1.5, 0xe8e4da);
  const bell = new T.Mesh(new T.ConeGeometry(1.15, 1.4, 4), new T.MeshLambertMaterial({ color: 0x5e35b1 })); bell.position.set(P.x, 7.7, P.z + 0.2); bell.rotation.y = Math.PI / 4; W.scene.add(bell);
  W.spr(A.cross(), 1.2, P.x, P.z + 0.2, 8.3);
  W.patch(A.dirt(), (P.npc[0] - 2) / 2 - 1, P.door[1] + 0.2, 13, 2.2, [4, 1], 0.012);
}
// ── 第 48 輪：武道訓練場（教堂左邊）＋裡面的房間（地圖外面）──────────────
function dojo() {
  const P = D.PLACES.dojo;
  W.house({ k: 'dojo', x: P.x, z: P.z, w: 6.5, d: 5, h: 3.2, wall: 'timber', roof: '#3e2723', door: 0.5, win: [0.18, 0.82] });
  W.patch(A.dirt(), P.x, P.door[1] - 0.6, 3, 2.4, [1, 1], 0.012);
  const Rm = D.DOJO.room, cx = (Rm.x0 + Rm.x1) / 2, cz = (Rm.z0 + Rm.z1) / 2, w = Rm.x1 - Rm.x0, d = Rm.z1 - Rm.z0;
  W.patch(A.dojoFloor(), cx, cz, w + 2, d + 2, [w / 2, d / 2], 0.01);
  const wall = 0x6d4c41;
  W.box(cx, 0, Rm.z0, w + 2, 4, 1, wall); W.box(Rm.x0, 0, cz, 1, 4, d + 2, wall); W.box(Rm.x1, 0, cz, 1, 4, d + 2, wall); W.box(cx, 0, Rm.z1 + 0.4, w + 2, 0.8, 0.4, wall);
  for (let x = Rm.x0 + 2; x < Rm.x1; x += 5) torches.push(W.spr(A.torch(0), 1.3, x, Rm.z0 + 0.8, 1));
  for (let z = Rm.z0 + 4; z < Rm.z1; z += 6) for (const x of [Rm.x0 + 0.8, Rm.x1 - 0.8]) torches.push(W.spr(A.torch(0), 1.3, x, z, 1));
}
// ── 地牢房間（地圖外面；修女帶你傳送下去）───────────────────────────────
function dungeonRoom() {
  const Rm = D.DUNGEON.room, cx = (Rm.x0 + Rm.x1) / 2, cz = (Rm.z0 + Rm.z1) / 2, w = Rm.x1 - Rm.x0, d = Rm.z1 - Rm.z0;
  W.patch(A.dungeonFloor(), cx, cz, w + 2, d + 2, [w / 2, d / 2], 0.01);
  const wall = 0x3a3640;
  W.box(cx, 0, Rm.z0, w + 2, 4, 1, wall); W.box(Rm.x0, 0, cz, 1, 4, d + 2, wall); W.box(Rm.x1, 0, cz, 1, 4, d + 2, wall); W.box(cx, 0, Rm.z1 + 0.4, w + 2, 0.8, 0.4, wall);
  for (const [x, z] of [[Rm.x0 + 4, Rm.z0 + 6], [Rm.x1 - 4, Rm.z0 + 6], [Rm.x0 + 4, Rm.z1 - 6], [Rm.x1 - 4, Rm.z1 - 6]]) { W.box(x, 0, z, 1.2, 3.4, 1.2, 0x55505c); W.solid({ x0: x - 0.8, x1: x + 0.8, z0: z - 0.8, z1: z + 0.8 }); }
  for (let x = Rm.x0 + 2; x < Rm.x1; x += 5) torches.push(W.spr(A.torch(0), 1.3, x, Rm.z0 + 0.8, 1));
  for (let z = Rm.z0 + 4; z < Rm.z1; z += 6) for (const x of [Rm.x0 + 0.8, Rm.x1 - 0.8]) torches.push(W.spr(A.torch(0), 1.3, x, z, 1));
  for (let i = 0; i < 18; i++) W.spr(A.tomb(2 + i * 3), 0.6, Rm.x0 + 1.5 + R(i, 1, 66) * (w - 3), Rm.z0 + 2 + R(i, 2, 66) * (d - 4));
}
// ── 第 27 輪：王死掉噴出寶箱（飛出來落地彈一下；走過去打開；一段時間沒開就消失）──
RG.spawnChest = function (boss, lv, x, z) {
  const k = 'drop_' + (++dropN), a = Math.random() * Math.PI * 2;
  let tx = x + Math.cos(a) * 2.6, tz = z + Math.sin(a) * 2 + 1.2;
  for (let i = 0; i < 8 && W.blocked(tx, tz); i++) { tx = x + (Math.random() - 0.5) * 5; tz = z + 1 + Math.random() * 3; }
  const s = W.spr(A.chest(false), 1, x, z);
  D.PLACES[k] = { n: '寶箱', x: tx, z: tz, door: [tx, tz + 1.3], small: true, nolabel: true, chest: boss, lv };
  W.pickable(s, k);
  drops.push({ k, s, x0: x, z0: z, x: tx, z: tz, t: 0, life: D.CHEST_LIFE });
  G.UI.toast('🎁 ' + G.t('「{n}」噴出了一個寶箱！', { n: G.t(D.MOBS[boss].n) }));
};
RG.openChest = function (k) {
  const d = drops.find(o => o.k === k); if (!d || d.open) return null;
  d.open = true; d.life = Math.min(d.life, 4); W.setSpr(d.s, A.chest(true));
  return D.PLACES[k];
};
function dropTick(dt) {
  for (const d of drops.slice()) {
    d.t += dt; d.life -= dt;
    const k = Math.min(1, d.t / 0.7), hop = d.t < 0.7 ? Math.sin(k * Math.PI) * 3 : d.t < 0.95 ? Math.sin((d.t - 0.7) / 0.25 * Math.PI) * 0.4 : 0;
    d.s.position.set(d.x0 + (d.x - d.x0) * k, hop, d.z0 + (d.z - d.z0) * k);
    if (d.life < 5 && !d.open) d.s.visible = Math.floor(d.life * 4) % 2 === 0;
    if (d.life <= 0) { W.unspr(d.s); W.unpick(d.s); delete D.PLACES[d.k]; drops.splice(drops.indexOf(d), 1); }
  }
}
RG.clearDrops = () => { for (const d of drops) d.life = Math.min(d.life, 0); };
// 比武大會最上面的帳篷：看不見的點擊範圍
function tent() {
  const P = D.PLACES.tent, m = new T.Mesh(new T.BoxGeometry(3.4, 3.2, 3.4), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  m.position.set(P.x, 1.6, P.z); W.scene.add(m); W.pickable(m, 'tent');
}
// 入口的名字（點了會走過去）
RG.labels = function (box, push, walkTo) {
  const VP = D.VOLC.pass, vx = (VP[0] + VP[1]) / 2;
  const ix = (D.ICE.pass[0] + D.ICE.pass[1]) / 2, rx = (D.REEF.pass[0] + D.REEF.pass[1]) / 2;
  for (const [txt, x, z, wx, wz] of [['🌋 ' + G.t('火山地帶'), vx, D.VOLC.z0 + 1, vx, D.VOLC.z0 + 3], ['❄️ ' + G.t('冰雪遺跡'), ix, D.ICE.z0 + 1, ix, D.ICE.z0 + 3], ['🐚 ' + G.t('陸生珊瑚礁'), rx, D.REEF.z0 + 1, rx, D.REEF.z0 + 3], ['🏜 ' + G.t('沙丘'), 47, -1.6, 50, 1.4], ['🏙 ' + G.t('城市遺跡'), -47, -1.6, -50, 1.2], ['⚰️ ' + G.t('亂葬岡'), D.FOREST.pathX(D.GRAVE_Z), D.GRAVE_Z, D.FOREST.pathX(D.GRAVE_Z + 3), D.GRAVE_Z + 3]]) {
    const el = document.createElement('div'); el.className = 'wlabel dark'; el.textContent = txt; box.appendChild(el);
    el.addEventListener('pointerdown', e => { if (G.UI && G.UI.busy()) return; e.stopPropagation(); walkTo(wx, wz, 0.6); });
    push(el, x, 3.4, z);
  }
};

// ── 地上引導線：接了懸賞就畫一條線到要去的地方；打倒第一隻怪就消失 ──────────
RG.guideFor = function (mob) {
  const F = D.FOREST, B = F.bosses.find(b => b.id === mob);
  let tg = null;
  if (B) tg = { x: B.x, z: B.z - 6 };
  else {
    const q = F.zones.find(z => z.mobs.includes(mob)); if (!q) return;
    if (q.gate) tg = { x: q.gate[0], z: q.gate[1] };
    else if (q.x0 != null) tg = q.x0 > 0 ? { x: 50, z: 1.4 } : { x: -50, z: 1.2 };
    else tg = { x: F.pathX(q.z0 + 2), z: q.z0 + 2 };
  }
  G.S.guide = tg; guideKey = ''; guideT = 0;
};
RG.guideOff = function () { if (!G.S.guide) return; G.S.guide = null; clearGuide(); };
function clearGuide() { for (const m of guideDots) m.visible = false; }
const dotGeo = () => new T.CircleGeometry(0.2, 8);
function guideTick(dt, p) {
  const tg = G.S.guide; if (!tg) { if (guideDots.length && guideDots[0].visible) clearGuide(); return; }
  guideT -= dt;
  if (guideT <= 0) {
    guideT = 1;
    const d = Math.hypot(tg.x - p.x, tg.z - p.z);
    if (d < 3 || p.z < -60) { clearGuide(); return; }
    const path = W.findPath(p.x, p.z, tg.x, tg.z, 1.2) || [{ x: tg.x, z: tg.z }];
    const pts = []; let ax = p.x, az = p.z, carry = 1.2;
    for (const q of path) {
      const len = Math.hypot(q.x - ax, q.z - az); let s = carry;
      while (s < len && pts.length < 70) { pts.push([ax + (q.x - ax) * s / len, az + (q.z - az) * s / len]); s += 1.3; }
      carry = s - len; ax = q.x; az = q.z;
    }
    while (guideDots.length < pts.length) { const m = new T.Mesh(dotGeo(), new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; W.scene.add(m); guideDots.push(m); }
    guideDots.forEach((m, i) => { const q = pts[i]; m.visible = !!q; if (q) { m.position.set(q[0], 0.05, q[1]); m.userData.i = i; } });
  }
  const now = performance.now() / 1000;
  for (const m of guideDots) if (m.visible) { const k = (Math.sin(now * 5 - m.userData.i * 0.6) + 1) / 2; m.material.opacity = 0.35 + k * 0.6; m.scale.setScalar(0.8 + k * 0.5); }
}

RG.tick = function (dt, p) {
  torchT -= dt; if (torchT <= 0 && p.z < -60) { torchT = 0.18; torchF = 1 - torchF; for (const s of torches) W.setSpr(s, A.torch(torchF)); }
  guideTick(dt, p); dropTick(dt); emberTick(dt, p); flakeTick(dt, p);
};
})();
