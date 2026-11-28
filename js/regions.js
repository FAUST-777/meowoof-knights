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
  edges(); dunes(); volcano(); ice(); city(); reef(); ruins(); graveyard(); church(); dojo(); dungeonRoom(); tent();
};

// 村子／森林兩側：樹牆，只留小路接到新地圖
function edges() {
  for (const s of [-1, 1]) {
    for (let z = -44; z < 36; z += 2.1) {
      if (Math.abs(z) < 4.2) continue;
      const x = s * (41 + R(Math.round(z * 3), 7, 3) * 6);
      W.spr(A.tree(Math.abs(Math.round(z)) % 3), 4.2 + R(Math.round(z * 5), 2, 3) * 1.2, x, z);
    }
    for (let z = 36; z < D.WORLD_Z; z += 2.4) {
      const i = Math.round(z), mixTrees = (z - D.SWAMP_Z + 8) / 16;
      const tree = R(i, 7, 4) < mixTrees ? A.deadTree(i % 2) : A.darkTree(i % 4);
      W.spr(tree, 3.5 + R(i, 8, 4) * 1.6, s * (40 + R(i, 9, 4) * 7), z);
    }
  }
}
// ── 沙丘 ─────────────────────────────────────────────────────────────
function dunes() {
  const S = D.SIDE;
  const P = D.PLACES.cabin, wb = D.FOREST.bosses.find(b => b.id === 'bigworm');
  W.house({ k: 'cabin', x: P.x, z: P.z, w: 6, d: 5, h: 3, wall: 'wood', roof: '#8d5a34', door: 0.3, win: [0.75] });
  W.patch(A.dirt(), P.npc[0], P.door[1] - 0.6, 2.8, 3, [1, 1], 0.015);
  for (const [x, z] of [[P.x - 3.8, P.z + 2.2], [P.x - 4.6, P.z + 1.2]]) { W.spr(A.barrel(), 0.9, x, z); W.solid({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.3, z1: z + 0.3 }); }
  const horse = W.spr(A.horse('pony', 0), 1.7, P.x + 5.2, P.z + 1.5); W.solid({ x0: P.x + 4.3, x1: P.x + 6.1, z0: P.z + 1, z1: P.z + 2 }); // 威斯特的老馬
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
}
// 火山池：岩殼、熔岩流紋和少量亮點共用一張有不規則邊緣的像素貼圖。
function lavaSurface(variant) {
  const c = A.cv(64, 48), g = c.getContext('2d');
  const palette = ['#61534e', '#786056', '#9c624e', '#c67554', '#d98c61', '#e9aa73', '#f4be84'];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const dx = (x - 31.5) / 30, dy = (y - 23.5) / 22;
    const angle = Math.atan2(dy, dx);
    const edge = Math.hypot(dx, dy) + 0.045 * Math.sin(angle * 7 + variant) + 0.025 * Math.sin(angle * 13);
    if (edge > 1) continue;
    const fleck = R(x, y, 96 + variant);
    const current = Math.sin(y * 0.62 + Math.sin(x * 0.20 + variant) * 2.3 + x * 0.11);
    let tone = edge > 0.87 ? (fleck > 0.59 ? 1 : 0) :
      edge > 0.75 ? (fleck > 0.67 ? 3 : 2) :
      Math.max(2, Math.min(6, Math.round(4.6 - edge + current * 1.25 + (fleck - 0.5) * 1.4)));
    if (edge < 0.65 && fleck > 0.986) tone = 6;
    g.fillStyle = palette[tone];
    g.fillRect(x, y, 1, 1);
  }
  return new T.MeshBasicMaterial({ map: W.tex(c), alphaTest: 0.45 });
}

// 同一種池岸輪廓，冰面是薄霜和裂紋，礁池則有礁砂、淺灘和水波。
function poolSurface(frozen, variant) {
  const c = A.cv(72, 54), g = c.getContext('2d');
  const palette = frozen
    ? ['#aab8b4', '#c7d4ce', '#dce4dd', '#abc9ce', '#9ebcc4', '#b8d4d8']
    : ['#998f7c', '#b9ad93', '#9eb9ac', '#81a9a6', '#699897', '#afd0bf'];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const dx = (x - 35.5) / 35, dy = (y - 26.5) / 26;
    const angle = Math.atan2(dy, dx);
    const edge = Math.hypot(dx, dy) + Math.sin(angle * 5 + variant) * 0.045 +
      Math.sin(angle * 9 - variant) * 0.025;
    if (edge > 1) continue;
    const grain = R(x, y, 130 + variant), clump = R(x >> 2, y >> 2, 135 + variant);
    let tone;
    if (edge > 0.91) tone = grain > 0.55 ? 1 : 0;
    else if (edge > 0.77 + (clump - 0.5) * 0.11) tone = grain > 0.35 ? 2 : 1;
    else {
      const ripple = Math.sin(y * 0.86 + Math.sin(x * 0.20 + variant) * 1.15);
      tone = ripple > 0.72 && clump > 0.46 ? 5 : clump > 0.5 ? 3 : 4;
    }
    g.fillStyle = palette[tone];
    g.fillRect(x, y, 1, 1);
  }

  // 裂紋各自分支，礁池用不連續的水面反光；全部限制在水面內。
  g.globalCompositeOperation = 'source-atop';
  if (frozen) {
    const paths = [[[15,20],[25,23],[32,20],[41,24],[57,21]], [[32,20],[28,13],[30,9]],
      [[41,24],[44,31],[52,37],[57,36]], [[44,31],[39,35],[38,42]], [[25,23],[22,29],[16,34]]];
    for (const path of paths) {
      for (let i = 1; i < path.length; i++) {
        const [x0, y0] = path[i - 1], [x1, y1] = path[i];
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let n = 0; n <= steps; n++) {
          const x = Math.round(x0 + (x1 - x0) * n / steps) + variant - 1;
          const y = Math.round(y0 + (y1 - y0) * n / steps);
          g.fillStyle = '#88a6b0'; g.fillRect(x, y, 1, 1);
          g.fillStyle = '#deebea'; g.fillRect(x, y - 1, 1, 1);
        }
      }
    }
  } else {
    for (let i = 0; i < 18; i++) {
      const x = 12 + Math.floor(R(i, 1, 140 + variant) * 43), y = 11 + Math.floor(R(i, 2, 140 + variant) * 31);
      g.fillStyle = i % 3 ? '#b4d0bf' : '#d2d4b5';
      g.fillRect(x, y, 2 + i % 4, 1);
    }
  }
  return new T.MeshBasicMaterial({ map: W.tex(c), alphaTest: 0.45 });
}

function addSurfacePool(name, x, z, r, aspect, height, material) {
  const pool = new T.Mesh(new T.PlaneGeometry(r * 2 * aspect, r * 2), material);
  pool.name = name;
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(x, height, z);
  W.scene.add(pool);
}

// 冰雪遺跡的金屬殘片：保留原本的形體，在每個面上畫接縫、鉚釘、霜和褪色的導光條。
function wreckPanel(kind) {
  const top = kind === 'top', end = kind === 'end';
  const c = A.cv(end ? 24 : 64, top ? 28 : 30), g = c.getContext('2d');
  const w = c.width, h = c.height;
  const rect = (color, x, y, width, height) => { g.fillStyle = color; g.fillRect(x, y, width, height); };
  rect(top ? '#7b8990' : '#596770', 0, 0, w, h);
  for (let i = 0; i < w * 3; i++) {
    const x = Math.floor(R(i, 1, 99) * w), y = Math.floor(R(i, 2, 99) * h);
    rect(R(i, 3, 99) < 0.5 ? '#71818a' : '#64747b', x, y, 1 + i % 3, 1);
  }
  rect('#a0aeb1', 1, 1, w - 2, 1);
  rect('#424f58', 0, h - 3, w, 3);
  for (const x of [2, Math.round(w * 0.65), w - 4]) {
    rect('#4b5961', x, 3, 1, h - 6);
    rect('#acb6b7', x + 1, 5, 2, 2);
    rect('#849498', x + 1, h - 7, 2, 2);
  }
  if (!end) {
    const x = Math.round(w * 0.22), y = top ? 3 : 0;
    rect('#3c5860', x - 2, y, 8, top ? h - 5 : 11);
    rect('#659c9f', x, y, 4, top ? h - 6 : 9);
    rect('#aed7cc', x + 1, y + 1, 1, top ? h - 9 : 7);
  }
  for (let x = 1; x < w - 1; x++) {
    if (R(x >> 2, 5, 99) < 0.34) continue;
    const frost = 1 + Math.floor(R(x, 6, 99) * (top ? 5 : 3));
    rect('#a5b9ba', x, 0, 1, frost + 1);
    rect('#cedbd8', x, 0, 1, frost);
  }
  return new T.MeshLambertMaterial({ map: W.tex(c) });
}

// ── 第 27 輪：火山地帶（沙丘南邊）────────────────────────────────────
function volcano() {
  const V = D.VOLC;
  ridge(V.z0, V.x0, V.x1, V.pass, A.lavaRock, 71, A.rock);
  // 大火山（遠遠的就看得到）
  const volcano = W.spr(A.volcanoBig(), 15, 99, V.z0 + 9);
  volcano.name = 'volcano-landmark';
  const hit = D.SECRET_SCENES.volcanoHit;
  G.SC.hitVolume('craterEntrance', hit.x, hit.z, hit.width, hit.height, hit.depth);
  W.pickable(volcano, 'craterEntrance');
  W.solid({ x0: 90, x1: 108, z0: V.z0 + 4, z1: V.z0 + 11 }); // 東北角（放在南邊會擋住鏡頭）
  const bosses = D.FOREST.bosses.filter(b => b.x > V.x0 && b.z > V.z0 && b.z < V.z1);
  const FE = D.PLACES.felyne, IP = D.ICE.pass;
  const busy = (x, z, r) => Math.abs(x - (V.pass[0] + V.pass[1]) / 2) < 7 && z < V.z0 + 8 || bosses.some(b => Math.hypot(x - b.x, z - b.z) < 10 + r) || z < V.z0 + 14 && x > 86 || x < V.x0 + 2
    || Math.hypot(x - FE.x + 1, z - FE.z) < 5 + r || (x > IP[0] - 3 && x < IP[1] + 3 && z > V.z1 - 9);
  // 岩漿池（踩不進去）
  const lava = Array.from({ length: 3 }, (_, i) => lavaSurface(i));
  for (let i = 0, n = 0; i < 300 && n < 9; i++) {
    const x = V.x0 + 6 + R(i, 1, 72) * (V.x1 - V.x0 - 12), z = V.z0 + 8 + R(i, 2, 72) * (V.z1 - V.z0 - 18), r = 1.6 + R(i, 3, 72) * 1.8;
    if (busy(x, z, r)) continue; n++;
    const pool = new T.Mesh(new T.PlaneGeometry(r * 2.6, r * 2), lava[n % lava.length]);
    pool.name = 'lava-pool';
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, 0.02, z);
    W.scene.add(pool);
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
function ridge(Z, x0, x1, pass, art, seed, foothill) { // 山口保留原本的碰撞範圍
  for (let x = x0 - 2; x < x1 + 2; x += 2.2) {
    if (x > pass[0] && x < pass[1]) continue;
    const i = Math.round(x), variant = Math.abs(i) % 3;
    const z = Z + (R(i, 3, seed) - 0.5) * 1.6;
    const height = 2.3 + R(i, 4, seed) * 1.35;
    W.spr(art(variant), height, x, z + (R(i, 5, seed) - 0.5) * 2.4);
    if ((x < pass[0] - 2 || x > pass[1] + 2) && R(i, 6, seed) < 0.48) {
      W.spr(foothill(variant % 2), height * 0.37, x + 0.6, z - 1.5 - R(i, 7, seed) * 2);
    }
    W.solid({ x0: x - 1.3, x1: x + 1.3, z0: z - 0.9, z1: z + 0.9 });
  }
}
function ice() {
  const I = D.ICE;
  ridge(I.z0, I.x0, I.x1, I.pass, A.iceRock, 81, A.lavaRock);
  const bosses = D.FOREST.bosses.filter(b => b.x > I.x0 && b.z > I.z0);
  const stop = D.PLACES.shuya.door;
  const busy = (x, z, r) => Math.hypot(x - stop[0], z - stop[1]) < 4 + r || (x > I.pass[0] - 4 && x < I.pass[1] + 4 && z < I.z0 + 8) || bosses.some(b => Math.hypot(x - b.x, z - b.z) < 10 + r) || x < I.x0 + 2;
  // 結冰的湖（滑滑的、可以走）
  const icePools = Array.from({ length: 3 }, (_, i) => poolSurface(true, i));
  for (let i = 0, n = 0; i < 200 && n < 6; i++) {
    const x = I.x0 + 8 + R(i, 1, 82) * (I.x1 - I.x0 - 16), z = I.z0 + 10 + R(i, 2, 82) * (I.z1 - I.z0 - 16), r = 3 + R(i, 3, 82) * 3;
    if (busy(x, z, r)) continue; n++;
    addSurfacePool('ice-pool', x, z, r, 1.35, 0.012 + n * 0.0004, icePools[n % icePools.length]);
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
  const top = wreckPanel('top'), side = wreckPanel('side'), end = wreckPanel('end');
  const panels = [end, end, top, side, side, side];
  for (let i = 0; i < 5; i++) {
    const x = I.x0 + 10 + R(i, 7, 84) * (I.x1 - I.x0 - 20), z = I.z0 + 12 + R(i, 8, 84) * (I.z1 - I.z0 - 20);
    if (busy(x, z, 3) || W.blocked(x, z)) continue;
    const w = 3 + R(i, 9, 84) * 3, h = 1.2 + R(i, 10, 84) * 1.6;
    const wreck = new T.Mesh(new T.BoxGeometry(w, h, 1.6), panels);
    wreck.name = 'frozen-wreck';
    wreck.position.set(x, h / 2, z);
    W.scene.add(wreck);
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
  const Rf = D.REEF;
  ridge(Rf.z0, Rf.x0, Rf.x1, Rf.pass, v => A.coral(v * 2 + 1), 91, A.rock);
  // 薇歐拉的飛船（星際貨運最強配件組合）
  const SH = D.VIOLA_SHIP, sh = W.spr(A.violaShip(), SH.h, SH.x, SH.z, 0.4); sh.userData.k = 'violaShip'; W.pickable(sh, 'cargoEntrance');
  W.solid({ x0: SH.x - 6.2, x1: SH.x + 6.2, z0: SH.z - 1.2, z1: SH.z + 0.8 });
  const sw = new T.Mesh(new T.CircleGeometry(5, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false })); sw.rotation.x = -Math.PI / 2; sw.scale.set(1.5, 0.5, 1); sw.position.set(SH.x, 0.03, SH.z); W.scene.add(sw);
  const VI = D.PLACES.viola;
  const bosses = D.FOREST.bosses.filter(b => b.x < -Rf.x0 && b.z > Rf.z0);
  const busy = (x, z, r) => (x > Rf.pass[0] - 4 && x < Rf.pass[1] + 4 && z < Rf.z0 + 7) || bosses.some(b => Math.hypot(x - b.x, z - b.z) < 10 + r) || x > -Rf.x0 - 2 || Math.hypot(x - VI.x, z - VI.z) < 5 + r || (Math.abs(x - SH.x) < 9 && Math.abs(z - SH.z) < 4 + r);
  // 退潮留下的水窪
  const reefPools = Array.from({ length: 3 }, (_, i) => poolSurface(false, i));
  for (let i = 0, n = 0; i < 200 && n < 7; i++) {
    const x = Rf.x1 - 6 - R(i, 1, 92) * (Rf.x1 - Rf.x0 - 12), z = Rf.z0 + 8 + R(i, 2, 92) * (Rf.z1 - Rf.z0 - 16), r = 1.4 + R(i, 3, 92) * 1.6;
    if (busy(x, z, r)) continue; n++;
    addSurfacePool('reef-pool', x, z, r, 1.3, 0.02 + n * 0.0002, reefPools[n % reefPools.length]);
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
}
// ── 第 84 輪：遠古遺跡（珊瑚礁南邊）：羅馬白石柱、拱門、骨骸；西邊圓形石磚廣場（魔像）、東邊淺水遺跡（腐化鯨魚）──
function plazaTex(r) {
  const S = 8, n = Math.round(r * 2 * S), c = A.cv(n, n), g = c.getContext('2d');
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (x + 0.5) / S - r, dz = (y + 0.5) / S - r, d = Math.hypot(dx, dz); if (d > r) continue;
    const ring = Math.floor(d / 1.6), seg = Math.floor((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2) * (8 + ring * 6));
    const joint = d % 1.6 < 0.14 || ((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2) * (8 + ring * 6)) % 1 < 0.06;
    const h = R(seg, ring, 61), edge = d > r - 0.6;
    g.fillStyle = joint ? '#9c9384' : edge ? '#b9b0a0' : h < 0.15 ? '#9fb174' : h < 0.55 ? '#d6cebf' : '#cbc2b1';
    g.fillRect(x, y, 1, 1);
  }
  // 中央的圓形浮雕（月桂葉環）
  g.strokeStyle = '#a89c86'; g.lineWidth = 2; g.beginPath(); g.arc(n / 2, n / 2, S * 2.2, 0, Math.PI * 2); g.stroke();
  const m = new T.MeshLambertMaterial({ map: W.tex(c), transparent: true, depthWrite: false }); return m;
}
function ruins() {
  const Rn = D.RUINS, PZ = Rn.plaza, WA = Rn.water;
  ridge(Rn.z0, Rn.x0, Rn.x1, Rn.pass, v => A.coral(v * 2), 101, A.rock);
  // 西邊圓形石磚廣場
  const plaza = new T.Mesh(new T.PlaneGeometry(PZ.r * 2, PZ.r * 2), plazaTex(PZ.r)); plaza.name = 'ruins-plaza';
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(PZ.x, 0.025, PZ.z); W.scene.add(plaza);
  for (let i = 0; i < 10; i++) { // 廣場外圈的柱子（留北邊的入口）
    const a = -Math.PI / 2 + 0.55 + i / 10 * (Math.PI * 2 - 1.1), x = PZ.x + Math.cos(a) * (PZ.r + 1.2), z = PZ.z + Math.sin(a) * (PZ.r + 1.2) * 0.9;
    if (i % 3 === 2) { W.spr(A.smallBones(2), 0.6, x, z); continue; }
    W.spr(A.romanPillar(i % 3), 4.4, x, z); W.solid({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.35, z1: z + 0.35 });
  }
  // 東邊淺水遺跡（可以走進去）
  addSurfacePool('ruins-water', WA.x, WA.z, WA.rz, WA.rx / WA.rz, 0.02, poolSurface(false, 2));
  for (const [dx, dz, v] of [[-10, -6, 0], [-11, 2, 2], [9, -7, 1], [11, 3, 0], [3, 9, 1], [-5, 9, 2]]) {
    const x = WA.x + dx, z = WA.z + dz; W.spr(A.romanPillar(v), 3.8 + (v === 1 ? -0.8 : 0), x, z); W.solid({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.35, z1: z + 0.35 });
  }
  const arch = (x, z, v, h) => { W.spr(A.ruinArch(v), h, x, z); for (const s of [-1, 1]) W.solid({ x0: x + s * h * 0.34 - 0.5, x1: x + s * h * 0.34 + 0.5, z0: z - 0.35, z1: z + 0.35 }); };
  arch(WA.x + 4, WA.z + 12, 1, 5.5); arch(-80, 126, 0, 5.5); arch(-104, 163, 1, 5);
  // 巨型骨骸：半埋的頭骨、肋骨＋脊椎
  const skull = W.spr(A.giantSkull(), 4.2, -76, 160); skull.name = 'giant-skull'; W.solid({ x0: -82, x1: -70, z0: 159, z1: 161 });
  W.spr(A.ribBones(), 3.6, -70, 128); W.solid({ x0: -77, x1: -63, z0: 127.4, z1: 128.6 });
  const busy = (x, z, r) => (x > Rn.pass[0] - 4 && x < Rn.pass[1] + 4 && z < Rn.z0 + 8) || Math.hypot(x - PZ.x, z - PZ.z) < PZ.r + 2.5 + r
    || Math.hypot((x - WA.x) / (WA.rx + 3), (z - WA.z) / (WA.rz + 3)) < 1 || x > Rn.x1 - 2 || Math.abs(x + 76) < 8 && Math.abs(z - 160) < 4 || Math.abs(x + 70) < 9 && Math.abs(z - 128) < 3
    || [[-80, 126], [-104, 163]].some(([ax, az]) => Math.hypot(x - ax, z - az) < 4 + r);
  for (let i = 0, n = 0; i < 700 && n < 80; i++) {
    const x = Rn.x1 - 2 - R(i, 1, 102) * (Rn.x1 - Rn.x0 - 3), z = Rn.z0 + 3 + R(i, 2, 102) * (Rn.z1 - Rn.z0 - 5);
    if (busy(x, z, 0) || W.blocked(x, z)) continue; n++;
    const k = i % 6;
    if (k === 0) { W.spr(A.romanPillar(i % 3), 3.4 + R(i, 3, 102) * 1.2, x, z); W.solid({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.35, z1: z + 0.35 }); }
    else if (k === 1) { W.spr(A.fallenColumn(i), 1.1, x, z); W.solid({ x0: x - 1.3, x1: x + 1.3, z0: z - 0.3, z1: z + 0.3 }); }
    else if (k === 2 || k === 3) W.spr(A.smallBones(i), 0.5, x, z);
    else if (k === 4) W.spr(A.mossTile(i), 0.45, x, z);
    else if (z < Rn.z0 + 14) { W.spr(A.coral(i), 1.2 + R(i, 4, 102), x, z); W.solid({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.3, z1: z + 0.3 }); } // 北邊靠珊瑚礁：稀疏珊瑚過渡
    else W.spr(A.rock(i % 2), 0.7, x, z);
  }
}
// ── 城市遺跡 ─────────────────────────────────────────────────────────
function city() {
  const S = D.SIDE;
  // 地標
  const LM = [['tp101', -58, -30, 22, 1.6], ['cks', -90, 2, 10, 7], ['torii', -66, 8, 6.5, 0], ['colo', -80, -13, 8.5, 9], ['liberty', -102, -6, 15, 1.6]];
  for (const [k, x, z, h, r] of LM) {
    const landmark = W.spr(A.landmark(k), h, x, z);
    landmark.name = `landmark-${k}`;
    if (k === 'tp101') W.pickable(landmark, 'observatory');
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
}
// ── 亂葬岡 ───────────────────────────────────────────────────────────
function graveyard() {
  const z0 = D.GRAVE_Z, z1 = D.WORLD_Z + 4, F = D.FOREST, L = F.bosses.find(b => b.id === 'lich');
  for (let i = 0, n = 0; i < 1400 && n < 150; i++) {
    const x = (R(i, 1, 55) - 0.5) * 80, z = z0 + 1 + R(i, 2, 55) * (z1 - z0 - 6);
    if (Math.abs(x - F.pathX(z)) < 4 || Math.hypot(x - L.x, z - L.z) < 10) continue; n++;
    if (i % 4 === 0) { W.spr(A.deadTree(i % 2), 4 + R(i, 3, 55) * 1.5, x, z); W.solid({ x0: x - 0.45, x1: x + 0.45, z0: z - 0.35, z1: z + 0.35 }); }
    else { W.spr(A.tomb(i), 1 + R(i, 4, 55) * 0.4, x, z); W.solid({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.25, z1: z + 0.25 }); }
  }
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
  for (const [txt, x, z, wx, wz] of [['🌋 ' + G.t('火山地帶'), vx, D.VOLC.z0 + 1, vx, D.VOLC.z0 + 3], ['❄️ ' + G.t('冰雪遺跡'), ix, D.ICE.z0 + 1, ix, D.ICE.z0 + 3], ['🐚 ' + G.t('陸生珊瑚礁'), rx, D.REEF.z0 + 1, rx, D.REEF.z0 + 3], ['🏛 ' + G.t('遠古遺跡'), (D.RUINS.pass[0] + D.RUINS.pass[1]) / 2, D.RUINS.z0 + 1, (D.RUINS.pass[0] + D.RUINS.pass[1]) / 2, D.RUINS.z0 + 3], ['🏜 ' + G.t('沙丘'), 47, -1.6, 50, 1.4], ['🏙 ' + G.t('城市遺跡'), -47, -1.6, -50, 1.2], ['⚰️ ' + G.t('亂葬岡'), D.FOREST.pathX(D.GRAVE_Z), D.GRAVE_Z, D.FOREST.pathX(D.GRAVE_Z + 3), D.GRAVE_Z + 3]]) {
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
