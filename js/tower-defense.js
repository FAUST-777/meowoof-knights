// 第 90 輪：湖中女神防衛戰（G.TD）— 運河之都的市長任務
//   整備模式：地上顯示格子，花自己的錢蓋防禦塔（飛彈台／主炮／副炮，圖用星際快遞的武器零件）、雇用機殼99課、選女神的技能體系
//   開打：怪物從場地周圍的傳送門一波一波湧向中間的湖中女神，女神倒下就失敗；每 5 波有王，無限往上打
//   每波打完：拿金幣／經驗，問要不要回去整備（整備時可以選從第幾波開始打）；每波可以選一張 Boss 卡，從第 21 波以上開始可以一次選 7 張
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, t = (s, p) => G.t(s, p), TD = G.TD = {}, px = A.px;
const CZ = -770, ROOM = { x0: -32, x1: 32, z0: CZ - 32, z1: CZ + 32 };
D.SECRET_SCENES.rooms.lakeTD = { room: ROOM, spawn: [0, CZ + 9] };
const CELL = 2.5, GN = 11, GOD_R = 5.5, FOOT = 1.5;       // 格子 2.5 公尺，塔只佔 1.5 公尺 → 塔和塔之間一定有 1 公尺的走道
const PORTALS = [[-27, CZ - 27], [0, CZ - 29], [27, CZ - 27], [-29, CZ + 2], [29, CZ + 2], [-22, CZ + 28], [22, CZ + 28]];
const api = () => G.CB.api;
// 第 92 輪：防禦塔有體力會被打壞；塔和機殼99課倒下 15 秒後自動復活；每一種（飛彈台／主炮／副炮）最多蓋 5 座
const T_HP = { msl: 1.2, main: 1.6, gun: 1.0 }, T_ICON = { msl: '🚀', main: '💥', gun: '🔫' }, T_LIMIT = 2, REVIVE = 15, T_REVIVE = 60; // 第 98 輪：塔壞掉 60 秒後修好（打完一波會全部修好） // 第 94 輪：每一款塔最多 2 座（原本每一種 5 座）
// 單位掛在存檔物件上要藏起來（不可列舉），不然存檔 JSON.stringify 會碰到 three.js 的循環參照而存不進去
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, writable: true, configurable: true, enumerable: false });
const fxs = new Set(); // 第 92 輪：還在場上的特效（核彈紅圈）；離開／失敗／波次結束時一律收掉
const dropFx = m => { if (!fxs.delete(m)) return; W.scene.remove(m); m.geometry.dispose(); m.material.dispose(); };
const clearFx = () => { for (const m of [...fxs]) dropFx(m); };
const P = () => G.CB.player();

// ── 防禦塔（數值都是「你的攻擊力」的倍率；price 金幣）─────────────────────
//   msl 飛彈台：射程很遠、範圍傷害、射速慢　main 主炮：射程中等、打單體　gun 副炮：射程短、射速快、單體傷害高
D.TD_TOWERS = {
  s_swarm:  { k: 'msl',  n: '蜂群飛彈台',     price: 800,   rg: 16, cd: 3.0, shots: 3, mul: 0.35, r: 2,   mk: 's_swarm' },
  s_tri:    { k: 'msl',  n: '三聯冰霜飛彈台', price: 1600,  rg: 16, cd: 3.5, shots: 2, mul: 0.3,  r: 2.5, mk: 's_tri',   fx: { slow: [0.45, 3] } },
  s_bio:    { k: 'msl',  n: '雨傘生化飛彈台', price: 2600,  rg: 17, cd: 4.0, shots: 1, mul: 0.6,  r: 3,   mk: 's_bio',   fx: { poison: [0.15, 8] } },
  s_drill:  { k: 'msl',  n: '天空洞鑽地飛彈台', price: 4200, rg: 18, cd: 4.5, shots: 1, mul: 1.2,  r: 2.5, mk: 's_drill', fx: { brk: [30, 5] } },
  s_spiral: { k: 'msl',  n: '藍旋渦輪飛彈台', price: 7000,  rg: 20, cd: 4.0, shots: 4, mul: 0.6,  r: 3,   mk: 's_fat' },
  s_nova:   { k: 'msl',  n: '海賊女王新星飛彈台', price: 12000, rg: 22, cd: 5.0, shots: 1, mul: 3.0, r: 4, mk: 's_fat',  fx: { stun: 0.8 } },
  m_rail:   { k: 'main', n: '120mm 磁軌主炮', price: 700,   rg: 10, cd: 1.6, mul: 1.0, col: '#ff5252' },
  m_cat:    { k: 'main', n: '巨型貓掌加農',   price: 1500,  rg: 9,  cd: 1.3, mul: 0.9, col: '#7cff4f', fx: { weak: [0.25, 3] } },
  m_gold:   { k: 'main', n: '荒闆黃金加農',   price: 2400,  rg: 10, cd: 1.4, mul: 1.5, col: '#ffd23f', crit: 20 },
  m_beam:   { k: 'main', n: '2B9S 粒子主炮',  price: 4500,  rg: 11, cd: 1.8, mul: 2.6, col: '#b57bff', pierce: true },
  m_snipe:  { k: 'main', n: '長管狙擊主炮',   price: 6500,  rg: 14, cd: 2.4, mul: 4.0, col: '#80d8ff', crit: 35 },
  m_neon:   { k: 'main', n: '青環脈衝重炮',   price: 10000, rg: 11, cd: 1.5, mul: 3.6, col: '#2fe6ff', fx: { blind: [30, 3] } },
  g_pulse:  { k: 'gun',  n: '7.7mm 脈衝機砲', price: 500,   rg: 6,   cd: 0.5,  mul: 0.3,  col: '#ffd23f' },
  g_laser:  { k: 'gun',  n: '雙聯雷射副炮',   price: 1000,  rg: 6,   cd: 0.4,  mul: 0.4,  col: '#ff3b3b' },
  g_hose:   { k: 'gun',  n: '馬爾地夫高壓水砲', price: 1400, rg: 6,  cd: 0.35, mul: 0.2,  col: '#4fc3f7', fx: { slow: [0.5, 1.5] } },
  g_cat:    { k: 'gun',  n: '逗貓雷射點',     price: 2000,  rg: 6.5, cd: 0.25, mul: 0.2,  col: '#ff4fd8', fx: { blind: [20, 2] } },
  g_fab:    { k: 'gun',  n: 'TSMC 3奈米速射砲', price: 3500, rg: 6,  cd: 0.2,  mul: 0.35, col: '#ff9a3c' },
  g_mini:   { k: 'gun',  n: '霓虹轉管機砲',   price: 6000,  rg: 6.5, cd: 0.15, mul: 0.4,  col: '#ff4fd8', fx: { bleed: [0.1, 4] } },
  g_storm:  { k: 'gun',  n: '季夜離子連射砲', price: 9500,  rg: 7,   cd: 0.14, mul: 0.45, col: '#b57bff', fx: { brk: [15, 2] } },
};
D.TD_KIND = { msl: '飛彈台', main: '主炮', gun: '副炮' };
// ── 機殼99課（每趟防衛戰雇用一次；倒下就沒了，要再雇）─────────────────────
//   atk/hp/def 是你的攻擊、體力、防禦的倍率；gap 普攻間隔（秒）；rg 射程（公尺）
D.TD_SQUAD = {
  motoko:   { n: '「操線師」草刈肉子', price: 6000, atk: 0.5,  gap: 0.3, rg: 7,   hp: 2.2, def: 1.4, col: '#ffd54f', cd: 10, gun: 'P90 機槍', life: '高',
    sk: '被動：機殼99課全隊體力 ×3、傷害 ×2、防禦 ×2、技能冷卻 -25%。主動「戰術指導」：在場全體暴擊傷害 +222%，持續 5 秒（冷卻 10 秒）' },
  batou:    { n: '「遊騎兵」巴豆', price: 4500, atk: 1.0,  gap: 0.85, rg: 10, hp: 2.4, def: 1.6, col: '#ff8a65', cd: 15, gun: '重機槍', life: '高',
    sk: '主動「全彈發射」：發射滿級飛彈雨，每發飛彈隨機掛一種負面狀態（冷卻 15 秒）' },
  togusa:   { n: '「左輪」陀螺沙', price: 3000, atk: 1.1,  gap: 0.8, rg: 5,   hp: 0.8, def: 0.7, col: '#eeeeee', cd: 20, gun: '雙左輪手槍', life: '低',
    sk: '主動「要害偵查」：在場全體暴擊率 +50%、每秒回復 2% 體力，持續 8 秒（冷卻 20 秒）' },
  saito:    { n: '「看破之眼」齋鷹', price: 4000, atk: 2.4, gap: 1.2, rg: 30,  hp: 0.8, def: 0.6, col: '#80d8ff', cd: 10, gun: '狙擊槍', life: '低',
    sk: '被動：全體攻擊距離 +4 公尺。主動「跨海爆頭」：打 50 公尺內的一個敵人，傷害 +777%、必定暴擊、無視防禦（冷卻 10 秒）' },
  paz:      { n: '「暗刀」帕斯塔', price: 3500, atk: 0.75, gap: 0.4, rg: 1.6, hp: 1.4, def: 1.0, cd: 4, gun: '雙小刀（近戰）', life: '中', melee: true,
    sk: '被動：閃避 +87%、格擋 +90%。主動「背刺」：砍一下，傷害 +444%、必定暴擊（冷卻 4 秒）' },
  boma:     { n: '「爆破手」噗碰', price: 4000, atk: 0.85, gap: 0.9, rg: 5,  hp: 1.4, def: 1.0, col: '#ffab40', cd: 28, gun: '散彈槍（扇形範圍）', life: '中',
    sk: '主動「戰術核彈」：對目標發射大飛彈，直徑 12 公尺大範圍傷害，並破甲、中毒、流血（冷卻 28 秒）' },
  ishikawa: { n: '「駭客」水川', price: 3500, atk: 0.45, gap: 0.8, rg: 7,   hp: 0.8, def: 0.6, col: '#b2ff59', cd: 27, gun: 'AK 機槍', life: '低',
    sk: '主動「駭入你各位」：自己周圍 20 公尺的敵人 10 秒不能移動，並暈眩 3 秒（冷卻 27 秒）' },
};
D.TD = {
  wave: w => ({ lv: Math.round(3 + 2.5 * w), n: 5 * Math.min(48, 10 + 2 * w), hp: w > 30 ? 1 + (w - 30) * 0.1 : 1 }), // 第 92 輪：小怪數量 ×5
  alive: 120, kill: 0.2, // 場上同時最多 120 隻；小怪多 5 倍，每隻的金幣／經驗 ×0.2（一波總收入不變）
  gold: w => Math.round(120 + 100 * w + 4 * w * w),
  xp: w => Math.round(80 + 70 * w),
  godHp: 5, refund: 0.7, autoT: 2.5, downT: 4, // downT：主角倒下躺幾秒才被女神救回來（第 96 輪） // autoT：「一直打直到輸掉」每波之間的空檔（秒）
};
const TREES_OK = ['fur', 'sun'];

// ── 存檔 ───────────────────────────────────────────────────────────
const SV = () => (G.S.td ||= { max: 0, tree: 'fur', towers: [] });
// 第 93 輪：Boss 卡在整備時攤開來開／關，存「關掉的」清單 → 新拿到的卡預設啟用
const cardsOn = () => { const off = SV().cardsOff || []; return G.BC.sorted().filter(id => !off.includes(id)); };
function applyCards() { if (!run) return; G.BC.ctx = cardsOn(); G.CB.refresh(); for (const o of SV().towers) syncTower(o); resyncSquad(); }
let run = null, sel = null, tab = 'msl', panel = null, bar = null, gridMesh = null, startW = 1, fold = false;
const phone = () => matchMedia('(max-width: 760px)').matches;
TD.active = () => !!run;
TD._run = () => run;
TD._grid = () => gridMesh;
TD.goddess = () => run && run.god && run.god.alive ? run.god : null;
TD.rangeBonus = () => (run && run.squad.some(q => q.u?.alive && q.id === 'saito') ? 4 : 0);
const motoko = () => !!(run && run.squad.some(q => q.u?.alive && q.id === 'motoko'));

// ── 格子 ───────────────────────────────────────────────────────────
const cellXZ = (i, j) => ({ x: i * CELL, z: CZ + j * CELL });
function cellOk(i, j) {
  if (Math.abs(i) > GN || Math.abs(j) > GN) return false;
  const { x, z } = cellXZ(i, j);
  if (Math.hypot(x, z - CZ) < GOD_R + 1.5) return false;
  return !PORTALS.some(([px_, pz]) => Math.hypot(x - px_, z - pz) < 4.5);
}
const nearestCell = (x, z) => ({ i: Math.round(x / CELL), j: Math.round((z - CZ) / CELL) });
const taken = (i, j) => SV().towers.some(o => o.i === i && o.j === j) || (run && run.squad.some(q => q.i === i && q.j === j));

// ── 美術 ───────────────────────────────────────────────────────────
const IMG = {};
for (const id of Object.keys(D.TD_TOWERS)) { const im = new Image(); im.src = 'assets/td/' + id + '.webp'; IMG[id] = im; }
const towerCache = {};
function towerArt(id) {
  if (towerCache[id]) return towerCache[id];
  const im = IMG[id], w = D.TD_TOWERS[id];
  if (!im.complete || !im.naturalWidth) { const c = A.cv(24, 24); px(c.getContext('2d'), 6, 10, 12, 14, '#555b66'); return c; }
  const nw = im.naturalWidth, nh = im.naturalHeight;
  if (w.k === 'msl') { // 第 92 輪：飛彈台下面 20% 沈進地底，不用架子，只留一圈翻起來的土
    const sc = 40 / nh, iw = Math.round(nw * sc), ih = Math.round(nh * sc * 0.8), cw = iw + 6, c = A.cv(cw, ih + 2), g = c.getContext('2d');
    g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, nw, nh * 0.8, 3, 0, iw, ih);
    px(g, 0, ih - 1, cw, 3, '#4e3b2a'); px(g, 1, ih - 2, cw - 2, 1, '#6d5440'); px(g, 2, ih + 1, cw - 4, 1, '#3a2c1f');
    return (towerCache[id] = c);
  }
  const sc = 48 / nw, iw = 48, ih = Math.round(nh * sc);
  if (w.k === 'gun') { // 第 92 輪：副炮底座往左挪到砲身底下，炮管拉長 1.6 倍
    const cut = 0.55, L = Math.round(iw * cut), Rw = Math.round(iw * (1 - cut) * 1.6), cw = L + Rw, bx = Math.round(iw * 0.36), c = A.cv(cw, ih + 12), g = c.getContext('2d');
    px(g, bx - 11, ih + 4, 22, 8, '#5d5f6b'); px(g, bx - 12, ih + 10, 24, 2, '#3a3b44'); px(g, bx - 10, ih + 5, 20, 1, '#8a8d99');
    px(g, bx - 4, ih - 2, 8, 7, '#454753'); px(g, bx - 3, ih - 1, 6, 1, '#7c7f8c'); px(g, bx - 7, ih + 6, 2, 2, '#ffd23f'); px(g, bx + 5, ih + 6, 2, 2, '#ffd23f');
    g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, nw * cut, nh, 0, 0, L, ih); g.drawImage(im, nw * cut, 0, nw * (1 - cut), nh, L, 0, Rw, ih);
    return (towerCache[id] = c);
  }
  const c = A.cv(iw, ih), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, iw, ih);
  return (towerCache[id] = c);
}
TD.towerArt = towerArt;
const SQ_LOOK = { // hair 髮色、coat 外套、skin 膚色、gun 槍色、style
  motoko:   { hair: '#5b3f86', coat: '#34323f', pants: '#26252d', skin: '#f2cfb3', gun: '#2b2b2b', bob: 1, eye: '#c0392b' },
  batou:    { hair: '#e8e4d8', coat: '#56663a', pants: '#3d4a2a', skin: '#e9c3a0', gun: '#4a4a4a', big: 1, eye: '#cfd8dc' },
  togusa:   { hair: '#6d4c35', coat: '#bfae86', pants: '#8e805f', skin: '#f0cba9', gun: '#9e9e9e', mullet: 1, eye: '#3e2723' },
  saito:    { hair: '#2b2b2b', coat: '#6b6b4a', pants: '#4b4b33', skin: '#e3b894', gun: '#3b3b3b', lens: 1, eye: '#3e2723', long: 1 },
  paz:      { hair: '#1f1f1f', coat: '#1d1d22', pants: '#141418', skin: '#ecc9aa', gun: '#cfd8dc', coatLong: 1, eye: '#3e2723', knife: 1 },
  boma:     { hair: null,      coat: '#4e5b4f', pants: '#353f36', skin: '#c9946c', gun: '#5d4037', big: 1, goggle: 1, eye: '#3e2723' },
  ishikawa: { hair: '#4e3b2c', coat: '#7a5a3e', pants: '#4a3a2a', skin: '#e9c3a0', gun: '#6d4c41', beard: 1, eye: '#3e2723' },
};
const sqCache = {};
function squadArt(id, f = 0, pose = '') {
  const sprite = G.TDRosterArt(id, f, pose); if (sprite) return sprite;
  const k = id + (f % 2) + pose; if (sqCache[k]) return sqCache[k];
  const L = SQ_LOOK[id], c = A.cv(22, 30), g = c.getContext('2d'), p = (x, y, w, h, col) => px(g, x, y, w, h, col), b = f % 2, big = L.big ? 1 : 0;
  p(6 - big, 23, 4 + big, 7, L.pants); p(12, 23, 4 + big, 7, L.pants); p(5 - big, 28, 5 + big, 2, '#1a1a1a'); p(12, 28, 5 + big, 2, '#1a1a1a');
  p(4 - big, 13 + b, 14 + big * 2, 11 - b, L.coat); p(5 - big, 14 + b, 1, 9, '#ffffff22');
  if (L.coatLong) { p(3, 20, 3, 6, L.coat); p(16, 20, 3, 6, L.coat); }
  p(7, 4 + b, 8, 9, L.skin);
  if (L.hair) { p(6, 2 + b, 10, 3, L.hair); p(6, 4 + b, 2, L.bob ? 6 : 3, L.hair); p(14, 4 + b, 2, L.bob ? 6 : 3, L.hair); if (L.mullet) p(13, 6 + b, 3, 6, L.hair); if (L.bob) p(9, 4 + b, 4, 1, L.hair); }
  else p(7, 3 + b, 8, 2, L.skin);
  p(9, 7 + b, 1, 1, L.eye); p(12, 7 + b, 1, 1, L.eye);
  if (L.lens) { p(11, 6 + b, 3, 3, '#c62828'); p(12, 7 + b, 1, 1, '#ffeb3b'); }
  if (L.goggle) { p(7, 6 + b, 8, 2, '#263238'); p(8, 6 + b, 2, 1, '#80deea'); p(12, 6 + b, 2, 1, '#80deea'); }
  if (L.big && L.hair) { p(8, 7 + b, 2, 1, '#cfd8dc'); p(12, 7 + b, 2, 1, '#cfd8dc'); }
  if (L.beard) p(8, 10 + b, 6, 3, L.hair);
  const atk = pose === 'attack';
  if (L.knife) { p(17, 15 + b, 4, 1, L.gun); p(1, 15 + b, 4, 1, L.gun); p(16, 14 + b, 2, 3, L.skin); p(4, 14 + b, 2, 3, L.skin); }
  else { // 槍
    const gl = L.long ? 9 : L.big ? 8 : 6, gy = 15 + b;
    p(14, gy, gl, 3, L.gun); p(15, gy + 3, 2, 2, L.gun); p(14, gy - 1, 3, 1, '#00000055');
    if (atk) { p(14 + gl, gy, 2, 3, '#ffeb3b'); p(15 + gl, gy + 1, 2, 1, '#fff'); }
    if (id === 'togusa') { p(1, gy, 4, 2, L.gun); }
  }
  A.outline(c, '#0c0c12');
  return (sqCache[k] = c);
}
TD.squadArt = squadArt;
const godCache = {};
function goddessArt(f = 0, pose = '') {
  const sprite = G.TDRosterArt('goddess', f, pose); if (sprite) return sprite;
  const k = (f % 2) + pose; if (godCache[k]) return godCache[k];
  const c = A.cv(26, 38), g = c.getContext('2d'), p = (x, y, w, h, col) => px(g, x, y, w, h, col), b = f % 2;
  const HR = '#b3e5fc', HR2 = '#81d4fa', GOWN = '#e3f2fd', GOWN2 = '#90caf9';
  for (let y = 0; y < 14; y++) p(6 - Math.floor(y / 3) - (y > 10 ? b : 0), 22 + y > 37 ? 37 : 22 + y, 14 + Math.floor(y / 3) * 2 + (y > 10 ? b * 2 : 0), 1, y % 4 ? GOWN : GOWN2); // 長裙
  p(8, 13, 10, 10, GOWN); p(12, 14, 2, 8, '#bbdefb'); p(8, 21, 10, 1, '#ffd54f');
  p(5, 6 + b, 3, 16, HR); p(18, 6 + b, 3, 14, HR); p(6, 3, 14, 4, HR); p(7, 2, 12, 1, HR2); // 長髮
  p(9, 5, 8, 8, '#f7dcc7'); p(10, 8, 2, 1, '#1e88e5'); p(14, 8, 2, 1, '#1e88e5'); p(12, 11, 2, 1, '#e57373');
  p(9, 1, 8, 2, '#ffd54f'); p(12, 0, 2, 1, '#fff59d'); p(10, 2, 1, 1, '#4fc3f7'); p(15, 2, 1, 1, '#4fc3f7'); // 皇冠
  p(4, 14, 4, 2, GOWN); p(18, 14, 4, 2, GOWN); p(3, 15, 2, 6, '#f7dcc7'); p(21, 15, 2, 6, '#f7dcc7');
  const lift = pose === 'attack' ? -3 : 0; // 聖劍
  p(22, 3 + lift, 2, 14, '#e0f7fa'); p(21, 16 + lift, 4, 1, '#ffd54f'); p(22, 17 + lift, 2, 3, '#8d6e63'); p(22, 3 + lift, 1, 14, '#ffffff');
  A.outline(c, '#24435c');
  return (godCache[k] = c);
}
TD.goddessArt = goddessArt;
function portalArt(f) {
  const c = A.cv(32, 40), g = c.getContext('2d');
  for (let r = 15; r > 0; r -= 2) { g.fillStyle = ['#311b92', '#5e35b1', '#7e57c2', '#b388ff', '#ea80fc'][(r + f) % 5]; g.beginPath(); g.ellipse(16, 20, r, r * 1.2, 0, 0, Math.PI * 2); g.fill(); }
  px(g, 3, 36, 26, 4, '#424242'); px(g, 5, 36, 22, 1, '#757575');
  return c;
}

// ── 場景 ───────────────────────────────────────────────────────────
const portalSprites = [], waterMaps = [];
TD.build = () => {
  const floor = A.cv(256, 256), g = floor.getContext('2d');
  px(g, 0, 0, 256, 256, '#6f9a58');
  for (let i = 0; i < 900; i++) px(g, Math.floor(A.hash(i, 1, 90) * 256), Math.floor(A.hash(i, 2, 90) * 256), 2, 1, ['#7fae63', '#5f8a4c', '#8bbd6b'][i % 3]);
  g.strokeStyle = '#b9a88c'; g.lineWidth = 7; // 傳送門到湖邊的石子路
  for (const [x, z] of PORTALS) { g.beginPath(); g.moveTo((x + 32) * 4, (z - CZ + 32) * 4); g.lineTo(128, 128); g.stroke(); }
  g.fillStyle = '#c9b99b'; g.beginPath(); g.arc(128, 128, 30, 0, Math.PI * 2); g.fill();
  W.patch(floor, 0, CZ, 64, 64, [1, 1], 0.012);
  const water = A.cv(64, 64), wg = water.getContext('2d');
  px(wg, 0, 0, 64, 64, '#3f8fb0'); for (let i = 0; i < 40; i++) px(wg, Math.floor(A.hash(i, 3, 91) * 64), Math.floor(A.hash(i, 4, 91) * 64), 4 + i % 6, 1, i % 3 ? '#62b0cc' : '#a7dcec');
  const lake = new T.Mesh(new T.CircleGeometry(GOD_R - 1, 32), new T.MeshLambertMaterial({ map: W.tex(water, [2, 2]) }));
  lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0.02, CZ); W.scene.add(lake); waterMaps.push(lake.material.map);
  const isle = new T.Mesh(new T.CylinderGeometry(1.3, 1.5, 0.3, 16), new T.MeshLambertMaterial({ color: 0xd7ccc8 })); isle.position.set(0, 0.15, CZ); W.scene.add(isle);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; W.box(Math.cos(a) * (GOD_R - 0.6), 0, CZ + Math.sin(a) * (GOD_R - 0.6), 0.5, 0.25, 0.5, 0x9e9e9e); }
  for (const [x, z] of PORTALS) { const s = W.spr(portalArt(0), 3.2, x, z); portalSprites.push(s); }
  // 四周：樹林圍牆
  const tree = A.cv(20, 30), tg = tree.getContext('2d');
  px(tg, 8, 20, 4, 10, '#5d4037'); for (let y = 0; y < 22; y++) px(tg, 10 - Math.floor(y / 2.2), y, Math.floor(y / 1.1) + 1, 1, y % 5 ? '#2e7d32' : '#43a047'); A.outline(tree, '#173b1a');
  for (let i = 0; i < 64; i += 3) for (const [x, z] of [[-31 + i, CZ - 32], [-31 + i, CZ + 32], [-32, CZ - 31 + i], [32, CZ - 31 + i]]) W.spr(tree, 3.2, x + (A.hash(i, x, 92) - 0.5), z);
  // 整備用格子（只在整備模式顯示）
  const gc = A.cv(512, 512), gg = gc.getContext('2d'), k = 512 / 64;
  for (let i = -GN; i <= GN; i++) for (let j = -GN; j <= GN; j++) {
    if (!cellOk(i, j)) continue;
    const { x, z } = cellXZ(i, j), cx = (x + 32) * k, cz = (z - CZ + 32) * k, h = FOOT / 2 * k;
    gg.fillStyle = 'rgba(255,255,255,0.13)'; gg.fillRect(cx - h, cz - h, h * 2, h * 2);
    gg.strokeStyle = 'rgba(255,255,255,0.55)'; gg.lineWidth = 1.5; gg.strokeRect(cx - h, cz - h, h * 2, h * 2);
  }
  const gt = new T.CanvasTexture(gc); gt.magFilter = T.NearestFilter;
  gridMesh = new T.Mesh(new T.PlaneGeometry(64, 64), new T.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false }));
  gridMesh.rotation.x = -Math.PI / 2; gridMesh.position.set(0, 0.05, CZ); gridMesh.visible = false; W.scene.add(gridMesh);
};
let time = 0;
TD.tick = dt => {
  time += dt;
  if (G.SC.roomAt(W.pos().x, W.pos().z) === 'lakeTD') {
    const f = Math.floor(time * 6) % 5; portalSprites.forEach(s => W.setSpr(s, portalArtF(f)));
    for (const m of waterMaps) m.offset.x = (time * 0.05) % 1;
  }
  if (!run) return;
  if (run.state === 'fight') fightTick(dt);
  if (run.state !== 'prep') reviveTick(dt);
  if (run.state === 'clear' && run.auto && (run.autoT -= dt) <= 0) { run.wave++; startW = run.wave; fight(); }
  hudT -= dt; if (hudT <= 0) { hudT = 0.25; showBar(); }
};
let hudT = 0;
const portalFrames = [];
const portalArtF = f => portalFrames[f] || (portalFrames[f] = portalArt(f));

// ── 單位：防禦塔 ────────────────────────────────────────────────────
function towerAtk() { return Math.max(5, P().atk); }
function towerStats(w) { const pl = P(); return { atk: towerAtk(), max: Math.round(Math.max(300, pl.max) * T_HP[w.k]), def: pl.def }; } // 體力跟著主角的體力（飛彈台 ×1.2、主炮 ×1.6、副炮 ×1.0）
function mkTower(o) {
  const w = D.TD_TOWERS[o.id], { x, z } = cellXZ(o.i, o.j), st = towerStats(w);
  hide(o, 'dead', 0);
  hide(o, 'u', api().mkUnit({ team: 0, kind: 'tower', tdKind: 'tower', fixed: true, ps: {}, x, z, max: st.max, hp: st.max, atk: st.atk, def: st.def, range: w.rg, gap: w.cd, spd: 0, crit: 5 + (w.crit || 0),
    h: w.k === 'gun' ? 1.7 : w.k === 'msl' ? 1.75 : 1.9, rad: 0.6, tdBar: T_ICON[w.k], art: () => towerArt(o.id), tdAI: towerAI, tw: w, t: Math.random() }));
}
function syncTower(o, full) { // 主角變強／換卡 → 塔的攻擊、體力、防禦跟著重算（保留體力比例）
  if (!o.u?.alive) return;
  const st = towerStats(D.TD_TOWERS[o.id]), r = full ? 1 : o.u.hp / o.u.max;
  Object.assign(o.u, { atk: st.atk, def: st.def, max: st.max, hp: Math.max(1, st.max * r) });
}
function dropTower(o) { if (o.u) api().removeUnit(o.u); hide(o, 'u', null); hide(o, 'dead', 0); }
TD.nearTower = (u, r = 1e9) => { // 第 100 輪：塔不嘲諷，只有經過 r 公尺內才順手打
  if (!run) return null; let best = null, bd = r;
  for (const o of SV().towers) if (o.u?.alive) { const d = Math.hypot(o.u.x - u.x, o.u.z - u.z); if (d < bd) { bd = d; best = o.u; } }
  return best;
};
function pickTarget(u, r) { // 射程內離女神最近的敵人
  const g = run.god, list = api().foes(u).filter(e => api().dist(u, e) - (e.rad || 0) <= r);
  if (!list.length) return null;
  return list.sort((a, b) => api().dist(a, g) - api().dist(b, g))[0];
}
function applyHit(u, e, w, mul) {
  const X = api(); if (!e.alive) return;
  const r = X.hit(u, e, mul, { pierce: !!w.pierce, small: true });
  if (!r || r.miss || !e.alive) return;
  const fx = w.fx || {}, a = X.atkOf(u);
  if (fx.slow) X.addSt(e, 'slow', fx.slow[0], fx.slow[1], u);
  if (fx.poison) X.addSt(e, 'poison', a * fx.poison[0], fx.poison[1], u);
  if (fx.bleed) X.addSt(e, 'bleed', a * fx.bleed[0], fx.bleed[1], u);
  if (fx.brk) X.addSt(e, 'brk', fx.brk[0], fx.brk[1], u);
  if (fx.weak) X.addSt(e, 'weak', fx.weak[0], fx.weak[1], u);
  if (fx.blind) X.addSt(e, 'blind', fx.blind[0], fx.blind[1], u);
  if (fx.stun) e.stun = Math.max(e.stun, fx.stun);
}
function towerAI(u, dt) {
  u.t -= dt; if (u.t > 0 || !run || run.state !== 'fight') return;
  const w = u.tw, X = api(), rg = w.rg + TD.rangeBonus() + X.radarB(u), tg = pickTarget(u, rg); // 第 97 輪：衛星雷達
  if (!tg) { u.t = 0.2; return; }
  u.t = w.cd; u.pose = 'attack'; u.poseT = 0.15;
  if (w.k !== 'msl') X.face(u, tg);
  if (w.k === 'msl') {
    const pool = X.foes(u).filter(e => X.dist(u, e) <= rg);
    for (let i = 0; i < w.shots; i++) {
      const e = i ? pool[Math.floor(Math.random() * pool.length)] : tg;
      X.missile(u, e, w.mk, i * 0.15, x => { for (const o of X.foes(u)) if (X.dist(o, x) <= w.r + (o.rad || 0)) applyHit(u, o, w, w.mul); }, 0);
    }
  } else X.bolt(u, tg, w.col, () => applyHit(u, tg, w, w.mul), w.k === 'gun' ? 0.3 : 0.6, w.k === 'gun' ? 28 : 18);
}
// ── 單位：機殼99課 ─────────────────────────────────────────────────
function sqStats(q) {
  const s = D.TD_SQUAD[q.id], pl = P(), m = motoko();
  return { atk: pl.atk * s.atk * (m ? 2 : 1), max: Math.round(Math.max(300, pl.max) * s.hp * (m ? 3 : 1)), def: pl.def * s.def * (m ? 2 : 1) };
}
function mkSquad(q) {
  const s = D.TD_SQUAD[q.id], { x, z } = cellXZ(q.i, q.j), st = sqStats(q), pl = P();
  q.u = api().mkUnit({ team: 0, kind: 'squad', tdKind: 'squad', sq: q.id, spot: { x, z }, ps: {}, x, z, max: st.max, hp: st.max, atk: st.atk, def: st.def, range: s.rg, gap: s.gap, spd: 5.2,
    crit: pl.crit || 5, critDmg: pl.critDmg || 0, ranged: s.melee ? null : s.col, h: 1.55, tdBar: '🚓 ' + t(s.n), art: (f, pose) => squadArt(q.id, f, pose), tdAI: squadAI,
    dodge: q.id === 'paz' ? 87 : 5, blk: q.id === 'paz' ? 90 : 5, capD: q.id === 'paz' ? 87 : 0, capB: q.id === 'paz' ? 90 : 0, cdT: 2 });
}
function resyncSquad() { // 草刈肉子進場／倒下：全隊數值重算（保留體力比例）
  if (!run) return;
  for (const q of run.squad) { if (!q.u?.alive) continue; const st = sqStats(q), r = q.u.hp / q.u.max; Object.assign(q.u, { atk: st.atk, def: st.def, max: st.max, hp: Math.max(1, st.max * r) }); }
}
const LEASH = 6;
function squadAI(u, dt) {
  const X = api(), s = D.TD_SQUAD[u.sq];
  u.t -= dt; u.cdT -= dt;
  let tg = u.tg && u.tg.alive && X.dist(u.spot, u.tg) < LEASH + u.range + 2 ? u.tg : null;
  if (!tg) tg = X.nearestFoe(u, LEASH + u.range + TD.rangeBonus() + X.radarB(u), u.spot);
  u.tg = tg;
  if (u.cdT <= 0 && squadSkill(u, tg)) {
    u.cdT = s.cd * (motoko() ? 0.75 : 1);
    if (u.pose !== 'attack') { u.pose = 'cast'; u.poseT = 0.3; }
  }
  if (!tg) { u.moving = X.dist(u, u.spot) > 0.8 ? X.stepTo(u, u.spot.x, u.spot.z, dt, 0.5) : false; return; }
  const rr = u.range + TD.rangeBonus() + X.radarB(u) + (tg.rad || 0), d = X.dist(u, tg);
  if (d > rr) {
    const want = X.dist(u.spot, tg) - rr; // 不要跑離站點太遠
    u.moving = want < LEASH ? X.stepTo(u, tg.x, tg.z, dt, rr * 0.85) : X.stepTo(u, u.spot.x, u.spot.z, dt, 0.5);
    return;
  }
  u.moving = false;
  if (u.t > 0) return;
  X.face(u, tg); u.pose = 'attack'; u.poseT = 0.2; u.t = X.interval(u);
  if (s.melee) { X.hit(u, tg, 1, { melee: true }); return; }
  if (u.sq === 'boma') { // 散彈槍：目標和旁邊的敵人都吃到
    X.bolt(u, tg, s.col, () => { for (const e of X.foes(u)) if (e.alive && (e === tg || X.dist(e, tg) < 2.4)) X.hit(u, e, e === tg ? 1 : 0.6, { small: true }); }, 0.5, 22);
    return;
  }
  X.bolt(u, tg, s.col, () => { if (tg.alive) X.hit(u, tg, 1, { small: u.sq === 'motoko' }); }, u.sq === 'saito' ? 0.45 : 0.3, u.sq === 'saito' ? 40 : 26);
}
const BADS = ['poison', 'bleed', 'blind', 'slow', 'brk', 'weak'];
function squadSkill(u, tg) {
  const X = api(), id = u.sq, near = r => X.foes(u).filter(e => X.dist(u, e) <= r);
  const say = txt => X.float(u, t(txt), '#ffe082', true);
  if (id === 'motoko') { if (!near(16).length) return false; for (const a of X.allies(u)) X.addSt(a, 'critDmgP', 222, 5); X.fxRing(u, '#ffd54f'); say('戰術指導！'); return true; }
  if (id === 'batou') {
    const es = near(14); if (!es.length) return false;
    const n = D.SKILLS.k_ult.d(D.SKILL_MAX), v = D.SKILLS.k_ult.v(D.SKILL_MAX) / 100;
    for (let i = 0; i < n; i++) X.missile(u, es[Math.floor(Math.random() * es.length)], 's_drill', i * 0.12, x => { X.hit(u, x, v, { small: true }); if (x.alive) X.applyBad(u, x, BADS[Math.floor(Math.random() * BADS.length)], 4); }, D.MSL_SPLASH.r);
    say('全彈發射！'); return true;
  }
  if (id === 'togusa') { if (!near(14).length) return false; for (const a of X.allies(u)) { X.addSt(a, 'critP', 50, 8); X.addSt(a, 'hot', a.max * 0.02, 8); } X.fxRing(u, '#eeeeee'); say('要害偵查！'); return true; }
  if (id === 'saito') {
    const es = near(50); if (!es.length) return false;
    const e = es.sort((a, b) => b.hp - a.hp)[0]; X.face(u, e); u.pose = 'attack'; u.poseT = 0.3;
    X.bolt(u, e, '#ff1744', () => { if (e.alive) X.hit(u, e, 8.77, { crit: true, pierce: true, sure: true }); }, 0.55, 45);
    say('跨海爆頭！'); return true;
  }
  if (id === 'paz') { if (!tg || X.dist(u, tg) > u.range + (tg.rad || 0) + 0.4) return false; X.face(u, tg); u.pose = 'attack'; u.poseT = 0.25; X.hit(u, tg, 5.44, { crit: true, melee: true }); say('背刺！'); return true; }
  if (id === 'boma') {
    if (!tg || X.dist(u, tg) > 14) return false;
    const ring = X.warnRing(tg.x, tg.z, 6); fxs.add(ring); // 第 91／92 輪：紅圈落地就收掉；飛彈沒落地（目標先死）2.5 秒後也收掉；離開／失敗／波次結束全部收掉
    const unring = () => dropFx(ring);
    setTimeout(unring, 2500);
    X.missile(u, tg, 's_fat', 0, x => {
      unring(); const a = X.atkOf(u);
      for (const e of X.foes(u)) if (Math.hypot(e.x - x.x, e.z - x.z) <= 6 + (e.rad || 0)) { X.hit(u, e, 3, { small: true }); if (e.alive) { X.addSt(e, 'brk', 30, 6, u); X.addSt(e, 'poison', a * 0.2, 8, u); X.addSt(e, 'bleed', a * 0.2, 8, u); } }
      for (let i = 0; i < 10; i++) X.fxSpr(A.puff(i % 2 ? '#ff6d00' : '#ffd54f'), 1.1, [x.x + (Math.random() - 0.5) * 9, 0.6 + Math.random(), x.z + (Math.random() - 0.5) * 7], 0.7);
    }, 0);
    say('戰術核彈！'); return true;
  }
  if (id === 'ishikawa') { const es = near(20); if (!es.length) return false; for (const e of es) { X.addSt(e, 'root', 1, 10, u); e.stun = Math.max(e.stun, 3); } X.fxRing(u, '#b2ff59'); say('駭入你各位！'); return true; }
  return false;
}
// ── 單位：湖中女神 ─────────────────────────────────────────────────
function godState() { const tree = SV().tree, skills = {}; for (const [id, s] of Object.entries(D.SKILLS)) if (s.tree === tree) skills[id] = D.SKILL_MAX; return { skills, treesOn: [tree] }; }
function godStats(w) {
  const pl = P(), M = godState(), ps = G.SK.passive(M);
  return { M, ps, max: Math.round(Math.max(800, pl.max) * D.TD.godHp * (1 + (ps.hpP || 0) / 100) * (1 + 0.04 * (w - 1))), def: pl.def * 1.8 * (1 + (ps.defP || 0) / 100), atk: pl.atk * 0.6 };
}
function mkGoddess() {
  const st = godStats(startW), M = st.M;
  run.god = api().mkUnit({ team: 0, kind: 'goddess', tdKind: 'goddess', fixed: true, ps: st.ps, lvOf: id => G.SK.eff(M, id), x: 0, z: CZ, max: st.max, hp: st.max, atk: st.atk, def: st.def, range: 9, gap: 1.3,
    ranged: '#80deea', spd: 0, h: 2.6, tdBar: '💧 ' + t('湖中女神'), art: (f, pose) => goddessArt(f, pose), tdAI: goddessAI, regen: st.ps.regen || 0, thorns: st.ps.thorns || 0, blk: 5 + (st.ps.blkP || 0), crit: 10, castT: 1,
    skBar: Object.keys(M.skills).filter(id => D.SKILLS[id].type === 'active').sort((a, b) => D.SKILLS[b].row - D.SKILLS[a].row) });
}
function godRefresh(w, full) {
  const u = run.god; if (!u) return;
  const st = godStats(w), r = full ? 1 : u.hp / u.max;
  Object.assign(u, { ps: st.ps, lvOf: id => G.SK.eff(st.M, id), max: st.max, hp: Math.max(1, st.max * r), atk: st.atk, def: st.def, regen: st.ps.regen || 0, thorns: st.ps.thorns || 0, blk: 5 + (st.ps.blkP || 0),
    skBar: Object.keys(st.M.skills).filter(id => D.SKILLS[id].type === 'active').sort((a, b) => D.SKILLS[b].row - D.SKILLS[a].row) });
}
function goddessAI(u, dt) {
  const X = api(); u.t -= dt; u.castT -= dt;
  if (!run || run.state !== 'fight') return;
  if (u.castT <= 0) {
    u.castT = 0.6;
    if (X.autoCast(u, u.skBar)) { u.pose = 'cast'; u.poseT = 0.3; }
  }
  const tg = X.nearestFoe(u, u.range + TD.rangeBonus() + X.radarB(u));
  if (!tg || u.t > 0) return;
  X.face(u, tg); u.pose = 'attack'; u.poseT = 0.25; u.t = X.interval(u);
  X.bolt(u, tg, '#80deea', () => { if (tg.alive) X.hit(u, tg, 1, { small: true }); }, 0.55, 14);
}
TD.onDie = u => {
  if (!run) { api().removeUnit(u); return; }
  if (u.tdKind === 'goddess') { lose(); return; }
  if (u.tdKind === 'squad') {
    G.UI.toast('🚓 ' + t('{n} 倒下了，{s} 秒後歸隊', { n: t(D.TD_SQUAD[u.sq].n), s: REVIVE }));
    api().removeUnit(u); const q = run.squad.find(q => q.u === u); if (q) { q.u = null; q.dead = REVIVE; }
    if (u.sq === 'motoko') resyncSquad();
    return;
  }
  if (u.tdKind === 'tower') {
    const o = SV().towers.find(o => o.u === u); api().removeUnit(u);
    if (o) { hide(o, 'u', null); hide(o, 'dead', T_REVIVE); }
    api().float({ x: u.x, z: u.z, h: 1.6 }, '💥 ' + t('被打壞了（{s} 秒後修好）', { s: T_REVIVE }), '#ff8a65', true);
    return;
  }
  api().removeUnit(u);
};
function reviveTick(dt) { // 第 92 輪：壞掉的塔、倒下的隊員 15 秒後自動復活
  for (const o of SV().towers) if (o.dead > 0) { o.dead -= dt; if (o.dead <= 0) { mkTower(o); api().float(o.u, '🛠 ' + t('修好了'), '#a5d6a7', true); } }
  for (const q of run.squad) if (q.dead > 0) { q.dead -= dt; if (q.dead <= 0) { q.dead = 0; mkSquad(q); if (q.id === 'motoko') resyncSquad(); api().float(q.u, '🚓 ' + t('歸隊！'), '#a5d6a7', true); } }
}
TD.playerDown = () => {
  for (const u of G.CB.units.slice()) if (u.owner) api().removeUnit(u);
  G.UI.toast(t('你倒下了……{s} 秒後湖中女神會把你救回來', { s: D.TD.downT }));
};
TD.playerUp = () => { // 第 96 輪：躺滿 4 秒才回到女神身邊
  const g = run.god; G.W.teleport(1.6, CZ + 2.5); G.W.stop();
  G.UI.toast(t('湖中女神用湖水把你救回身邊'));
  if (g && g.alive) api().float(g, '💧', '#80deea', true);
};

// ── 流程 ───────────────────────────────────────────────────────────
TD.enter = function () {
  if (run || G.CB.duel() || (G.DG && G.DG.active()) || (G.DJ && G.DJ.active())) return;
  G.UI.closeModal(); G.W.stop(); G.CB.clearMobs();
  const S = SV(); if (!TREES_OK.includes(S.tree)) S.tree = 'fur';
  run = { state: 'prep', wave: 0, squad: [], queue: 0, spawnT: 0, boss: 0, bossDone: true, auto: false, autoT: 0 };
  startW = S.max + 1; // 第 95 輪：預設從最高的一波開始
  G.W.teleport(0, CZ + 9);
  for (const u of G.CB.units) if (u.owner || u === G.CB.mate()) { u.x = (Math.random() - 0.5) * 3; u.z = CZ + 10; }
  for (const o of S.towers) mkTower(o);
  mkGoddess(); applyCards();
  prep();
  if (!S.met) { S.met = 1; G.game.save(); story(); }
};
function story() {
  G.UI.modal(`<h2>💧 ${t('湖中女神')}</h2><div class="story talk"><img class="pxi" style="height:64px" src="${goddessArt(0).toDataURL()}" alt=""><p>「${t('你就是市長說的騎士嗎？我是守護運河之都的湖中女神。怪物海就要從四周的傳送門湧過來了，我一個人擋不住……請幫幫我！')}」</p></div>
    <p class="dim small">${t('整備模式：點下面的防禦塔或機殼99課隊員，再點地上的格子就能蓋／派駐。點已經蓋好的塔可以拆掉（退 70%）。')}</p><div class="mbtns"><button class="btn gold" data-close>${t('交給我吧')}</button></div>`);
}
function prep() {
  run.state = 'prep'; sel = null; startW = SV().max + 1; // 第 95 輪：每次整備預設最高波
  if (gridMesh) gridMesh.visible = true;
  if (!run.tear) for (const o of SV().towers) { if (!o.u?.alive) { if (o.u) api().removeUnit(o.u); mkTower(o); } syncTower(o, true); } // 第 137 輪：用了亞特蘭提斯之淚 → 這次防衛戰塔不再出現 // 整備：壞掉的塔、倒下的隊員馬上修好歸隊
  godRefresh(startW, true);
  if (!run.tear) for (const q of run.squad) if (!q.u?.alive) { q.dead = 0; mkSquad(q); }
  resyncSquad(); for (const q of run.squad) if (q.u?.alive) q.u.hp = q.u.max;
  const pl = P(); pl.hp = pl.max;
  showPanel(); showBar();
}
function begin(w) { // 第 93 輪：Boss 卡整備時就決定好，開打不再每波問
  if (!run) return;
  startW = w; run.wave = w; G.UI.closeModal();
  if (gridMesh) gridMesh.visible = false; sel = null;
  applyCards(); godRefresh(w, true);
  run.auto = !!SV().auto; // 第 95 輪：整備時就能先勾「連續打」
  fight(); showPanel();
  if (run.auto) G.UI.toast('♾ ' + t('連戰開始！女神倒下才會停（上面可以按「停止連戰」）'));
}
function fight() {
  const w = run.wave, W_ = D.TD.wave(w);
  run.state = 'fight'; run.queue = W_.n; G.UI.closeModal(); run.spawnT = 1; run.boss = w % 5 === 0 ? 1 : 0; run.bossDone = !run.boss; run.spawned = 0;
  G.UI.toast(run.boss ? '⚠ ' + t('第 {n} 波：怪物海和王來了！', { n: w }) : '🌊 ' + t('第 {n} 波：怪物海來了！', { n: w }));
  showBar();
}
function mobPool(lv) {
  const zs = D.FOREST.zones.filter(q => q.lv && q.lv[0] <= lv).sort((a, b) => a.lv[0] - b.lv[0]).slice(-3);
  const ids = [...new Set((zs.length ? zs : D.FOREST.zones.slice(0, 1)).flatMap(q => q.mobs))].filter(id => D.MOBS[id] && !D.MOBS[id].boss && D.MOBS[id].spd > 0 && !D.MOBS[id].summon);
  return ids.length ? ids : ['slime'];
}
function spawnOne(id, lv, boss, hpMul) {
  const [x, z] = PORTALS[Math.floor(Math.random() * PORTALS.length)];
  const u = G.CB.spawnMob(id, lv, x + (Math.random() - 0.5) * 2, z + (Math.random() - 0.5) * 2, boss);
  u.td = true; u.dg = true; u.aggro = boss ? 6 : 4.5; u.home = { x: u.x, z: u.z }; if (!boss) u.rw = D.TD.kill;
  u.max = u.hp = Math.round(u.max * hpMul * (boss ? D.WORLD_BOSS_HP * (1 + run.wave * 0.05) : 1));
  return u;
}
function fightTick(dt) {
  const w = run.wave, W_ = D.TD.wave(w);
  for (const u of G.CB.units) if (u.minionOf && u.minionOf.td && !u.td) { u.td = true; u.dg = true; } // 王叫出來的小怪也算這一波
  run.spawnT -= dt;
  if (run.queue > 0 && run.spawnT <= 0 && G.CB.units.filter(u => u.td && u.alive && u.team === 1).length < D.TD.alive) {
    run.spawnT = Math.max(0.25, 0.9 - w * 0.015);
    const pool = mobPool(W_.lv), n = Math.min(run.queue, 5 * (1 + Math.floor(w / 8)));
    for (let i = 0; i < n; i++) spawnOne(pool[Math.floor(Math.random() * pool.length)], W_.lv + Math.floor(Math.random() * 3) - 1, false, W_.hp);
    run.queue -= n; run.spawned += n;
  }
  if (!run.bossDone && run.spawned >= W_.n / 2) {
    const B = D.DUNGEON.bosses, id = B[(w / 5 - 1) % B.length];
    const b = spawnOne(id, W_.lv + 4, true, W_.hp); run.bossDone = true; G.CB.focus(b);
    G.UI.toast('👑 ' + t('「{n}」從傳送門出現了！', { n: t(D.MOBS[id].n) }));
  }
  if (run.queue <= 0 && run.bossDone && !G.CB.units.some(u => u.td && u.alive && u.team === 1)) clear();
}
function clear() {
  const S = G.S, w = run.wave, gold = D.TD.gold(w), xp = D.TD.xp(w);
  run.state = 'clear'; SV().max = Math.max(SV().max, w); clearFx();
  if (!run.tear) for (const o of SV().towers) if (o.dead > 0) { hide(o, 'dead', 0); mkTower(o); api().float(o.u, '🛠 ' + t('修好了'), '#a5d6a7', true); } // 第 98 輪：打完一波，壞掉的塔全部修好
  S.gold += gold; const up = G.SK.gainXp(S, xp);
  if (up) { G.CB.refresh(); G.UI.toast(t('升級！Lv {n}', { n: S.lv }) + '　' + t('技能點 +{n}', { n: up * D.SP_PER_LV })); }
  const g = run.god; if (g && g.alive) g.hp = Math.min(g.max, g.hp + g.max * 0.3);
  G.game.save(); G.UI.hud(); showBar();
  if (run.auto) { run.autoT = D.TD.autoT; G.UI.toast('🌊 ' + t('第 {n} 波守住了！', { n: w }) + `　💰+${gold}　⭐+${xp}`); return; } // 一直打：不跳視窗，幾秒後自動下一波
  clearModal(w, gold, xp);
}
function clearModal(w, gold, xp) {
  G.UI.modal(`<h2>🌊 ${t('第 {n} 波守住了！', { n: w })}</h2><p class="big"><b>💰 +${gold}　⭐ +${xp}</b></p>
    <p class="dim small">${t('女神回復了 30% 體力。下一波：Lv {l}，{m} 隻怪物{b}', { l: D.TD.wave(w + 1).lv, m: D.TD.wave(w + 1).n, b: (w + 1) % 5 === 0 ? t('＋王') : '' })}</p>
    <p>${t('要先回去整備嗎？')}</p>
    <div class="mbtns"><button class="btn" data-td="prep">🛠 ${t('整備')}</button><button class="btn gold big" data-td="next">⚔ ${t('繼續第 {n} 波', { n: w + 1 })}</button><button class="btn gold" data-td="auto">♾ ${t('一直打直到輸掉')}</button></div>`, true);
}
function lose() {
  const w = run.wave; run.auto = false;
  for (const u of G.CB.units.slice()) if (u.td) api().removeUnit(u);
  if (run.god) api().removeUnit(run.god);
  run.god = null; mkGoddess(); clearFx();
  G.UI.modal(`<h2>💧 ${t('湖中女神倒下了……')}</h2><p>${t('怪物海淹沒了湖邊。女神用最後的力量把怪物趕回傳送門，第 {n} 波失敗。', { n: w })}</p>
    <p class="dim small">${t('回去整備一下：多蓋幾座塔、雇機殼99課，或換一個女神的技能體系。')}</p><div class="mbtns"><button class="btn gold" data-td="prep">🛠 ${t('回去整備')}</button></div>`, true);
  run.state = 'lost';
}
TD.leave = function (msg) {
  if (!run) return; G.CB.hold = false;
  for (const u of G.CB.units.slice()) if (u.td) api().removeUnit(u);
  for (const o of SV().towers) dropTower(o);
  for (const q of run.squad) if (q.u) api().removeUnit(q.u);
  if (run.god) api().removeUnit(run.god);
  clearFx(); run = null; sel = null; G.BC.ctx = []; G.CB.refresh();
  if (gridMesh) gridMesh.visible = false;
  showPanel(); showBar(); G.UI.closeModal();
  const d = D.PLACES.canalMayor.door; G.W.teleport(d[0], d[1] + 1);
  for (const u of G.CB.units) if (u.owner || u === G.CB.mate()) { u.x = d[0] - 1; u.z = d[1] + 2; }
  if (G.NC) G.NC.back(); // 第 124 輪：從自宅／凱莫堡的女神進來的，回到原地
  const pl = P(); pl.hp = pl.max; G.UI.hud(); G.game.save();
  if (msg) G.UI.toast(msg);
};

// ── 整備：點地上的格子 ───────────────────────────────────────────────
TD.tap = function (x, z) {
  if (!run || run.state !== 'prep' || G.SC.roomAt(x, z) !== 'lakeTD') return false;
  const { i, j } = nearestCell(x, z), c = cellXZ(i, j), inCell = Math.abs(x - c.x) < CELL / 2 && Math.abs(z - c.z) < CELL / 2;
  if (!inCell) return false;
  const S = SV(), have = S.towers.find(o => o.i === i && o.j === j), sq = run.squad.find(q => q.i === i && q.j === j);
  if (!sel) {
    if (have) { sellAsk(have); return true; }
    if (sq) { squadAsk(sq); return true; }
    return false;
  }
  if (run.tear && sel.k !== 'move') { G.UI.toast('💧 ' + t('砲台和傭兵的力量都在亞特蘭提斯之淚裡了，這次防衛戰不能再蓋或雇用')); return true; }
  if (!cellOk(i, j)) { G.UI.toast(t('這裡不能蓋（女神的湖邊和傳送門旁邊要留空）')); return true; }
  if (have || sq) { if (!have && sel.k === 'move' && sq.id === sel.id) { sel = null; showPanel(); return true; } G.UI.toast(t('這一格已經有東西了')); return true; }
  const G_ = G.S;
  if (sel.k === 'move') { // 第 93 輪：機殼99課隊員換站崗位置
    const q = run.squad.find(q => q.id === sel.id); sel = null;
    if (q) { q.i = i; q.j = j; const c = cellXZ(i, j); if (q.u) { q.u.spot = { x: c.x, z: c.z }; q.u.x = c.x; q.u.z = c.z; q.u.tg = null; } G.UI.toast('🚓 ' + t('{n} 換到新的站崗點', { n: t(D.TD_SQUAD[q.id].n) })); }
    showPanel(); return true;
  }
  if (sel.k === 'tower') {
    const w = D.TD_TOWERS[sel.id], cnt = S.towers.filter(o => o.id === sel.id).length;
    if (cnt >= T_LIMIT) { G.UI.toast(t('「{k}」最多只能蓋 {n} 座（拆掉一座才能再蓋）', { k: t(w.n), n: T_LIMIT })); return true; }
    if (G_.gold < w.price) { G.UI.toast(t('金幣不夠（需要 💰{n}）', { n: w.price })); return true; }
    G_.gold -= w.price; const o = { i, j, id: sel.id }; S.towers.push(o); mkTower(o);
    if (cnt + 1 >= T_LIMIT) sel = null; // 第 95 輪：這款蓋滿 2/2 → 自動離開擺放模式，點地上又可以走路
    G.UI.toast('🛠 ' + t('蓋好了「{n}」', { n: t(w.n) }) + '　💰-' + w.price);
  } else {
    const s = D.TD_SQUAD[sel.id];
    if (run.squad.some(q => q.id === sel.id)) { G.UI.toast(t('{n} 已經在隊上了', { n: t(s.n) })); return true; }
    if (G_.gold < s.price) { G.UI.toast(t('金幣不夠（需要 💰{n}）', { n: s.price })); return true; }
    G_.gold -= s.price; const q = { id: sel.id, i, j }; run.squad.push(q); mkSquad(q);
    if (sel.id === 'motoko') resyncSquad();
    G.UI.toast('🚓 ' + t('{n} 到崗！', { n: t(s.n) }) + '　💰-' + s.price); sel = null;
  }
  G.game.save(); G.UI.hud(); showPanel();
  return true;
};
function squadAsk(q) { // 第 93 輪：點已派駐的隊員 → 換位置／撤回（退 70%）
  const s = D.TD_SQUAD[q.id], back = Math.round(s.price * D.TD.refund);
  G.UI.modal(`<h2>🚓 ${t(s.n)}</h2><div class="story talk"><img class="pxi" style="height:60px" src="${squadArt(q.id).toDataURL()}" alt=""><p>${sqDesc(q.id)}</p></div>
    <div class="mbtns"><button class="btn" data-close>${t('留著')}</button><button class="btn" data-td="sqmove:${q.id}">↔ ${t('換位置')}</button><button class="btn gold" data-td="sqback:${q.id}">${t('撤回（退 💰{n}）', { n: back })}</button></div>`);
}
function sellAsk(o) {
  const w = D.TD_TOWERS[o.id], back = Math.round(w.price * D.TD.refund);
  G.UI.modal(`<h2>🛠 ${t(w.n)}</h2><div class="story talk"><img class="pxi" style="height:60px" src="${towerArt(o.id).toDataURL()}" alt=""><p>${towerDesc(o.id)}</p></div>
    <div class="mbtns"><button class="btn" data-close>${t('留著')}</button><button class="btn gold" data-td="sell:${o.i},${o.j}">${t('拆掉（退 💰{n}）', { n: back })}</button></div>`);
}
function towerDesc(id) {
  const w = D.TD_TOWERS[id], fx = w.fx || {}, ef = [];
  if (fx.slow) ef.push(t('冰凍緩速 {v}%（{s} 秒）', { v: Math.round(fx.slow[0] * 100), s: fx.slow[1] }));
  if (fx.poison) ef.push(t('中毒 {s} 秒', { s: fx.poison[1] }));
  if (fx.bleed) ef.push(t('流血 {s} 秒', { s: fx.bleed[1] }));
  if (fx.brk) ef.push(t('破甲 -{v}%', { v: fx.brk[0] }));
  if (fx.weak) ef.push(t('虛弱 -{v}% 攻擊', { v: Math.round(fx.weak[0] * 100) }));
  if (fx.blind) ef.push(t('致盲 +{v}% 落空', { v: fx.blind[0] }));
  if (fx.stun) ef.push(t('暈眩 {s} 秒', { s: fx.stun }));
  if (w.pierce) ef.push(t('無視防禦'));
  if (w.crit) ef.push(t('暴擊率 +{v}%', { v: w.crit }));
  return `${t(D.TD_KIND[w.k])}｜${t('射程 {r} 公尺', { r: w.rg })}｜${t('每 {s} 秒', { s: w.cd })}｜${w.shots > 1 ? w.shots + ' × ' : ''}${Math.round(w.mul * 100)}% ${t('你的攻擊力')}${w.r ? '｜' + t('爆炸半徑 {r} 公尺', { r: w.r }) : ''}${ef.length ? '<br>✨ ' + ef.join('、') : ''}`;
}
TD.towerDesc = towerDesc;
const sqDesc = id => { const s = D.TD_SQUAD[id]; return `${t(s.gun)}｜${t('射程 {r} 公尺', { r: s.rg })}｜${t('生存')}：${t(s.life)}<br>✨ ${t(s.sk)}`; };

// ── 介面 ───────────────────────────────────────────────────────────
// 第 137 輪：亞特蘭提斯之淚——全部砲台＋機殼99課被吸進寶石（這次防衛戰不再出現），主角 ×5、夥伴 ×7、召喚物 ×17
function tearBtn() {
  if (!run) return '';
  const Q = G.S.qitems || {};
  if (Q.atlanTear > 0) return run.tear ? `<span class="small" title="${t('亞特蘭提斯之淚')}">💧×${D.KAER_DEEP.tear.hero}</span>` : `<button class="btn sm gold" data-tdbar="tear">💧 ${t('亞特蘭提斯之淚')}</button>`;
  if (Q.atlanGem > 0 && (G.S.seen || {}).katyaGem) return `<button class="btn sm gold" data-tdbar="forge">💠 ${t('交給女神加工')}</button>`;
  return '';
}
TD.tear = () => {
  if (!run || run.tear || !((G.S.qitems || {}).atlanTear > 0)) return;
  run.tear = true; sel = null;
  const pl = P();
  for (const o of SV().towers) { if (o.u) api().float({ x: o.u.x, z: o.u.z, h: 1.8 }, '💧', '#7ff0e2', true); dropTower(o); }
  for (const q of run.squad) { if (q.u) { api().float({ x: q.u.x, z: q.u.z, h: 1.8 }, '💧', '#7ff0e2', true); api().removeUnit(q.u); } q.u = null; q.dead = 0; }
  if (pl) api().float(pl, '💧 ' + t('亞特蘭提斯之淚！'), '#7ff0e2', true);
  G.UI.toast('💧 ' + t('砲台和傭兵的力量被吸進了寶石！主角傷害 ×{a}、夥伴 ×{b}、召喚物 ×{c}', { a: D.KAER_DEEP.tear.hero, b: D.KAER_DEEP.tear.mate, c: D.KAER_DEEP.tear.summon }));
  showBar(); showPanel();
};
TD.tearMul = src => {
  if (!run || !run.tear) return 1;
  const M = D.KAER_DEEP.tear;
  if (src === P()) return M.hero;
  if (src.kind === 'summon') return M.summon;
  if (src.companion) return M.mate;
  return 1;
};
function stopAuto() { // 停止連戰：這一波打完會照常問要不要整備
  if (!run || !run.auto) return; run.auto = false; G.UI.toast('⏸ ' + t('這一波打完就停下來'));
  if (run.state === 'clear') clearModal(run.wave, D.TD.gold(run.wave), D.TD.xp(run.wave));
  showBar();
}
function showBar() {
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'tdbar'; document.getElementById('app').appendChild(bar);
    bar.addEventListener('click', e => { const b = e.target.closest('[data-tdbar]'); if (!b) return; e.stopPropagation(); if (b.dataset.tdbar === 'stop') { stopAuto(); return; } if (b.dataset.tdbar === 'tear') { if (G.UI.confirm(t('使用亞特蘭提斯之淚？全部砲台和機殼99課會被吸進寶石（這次防衛戰不再出現），主角傷害 ×{a}、夥伴 ×{b}、召喚物 ×{c}。', { a: D.KAER_DEEP.tear.hero, b: D.KAER_DEEP.tear.mate, c: D.KAER_DEEP.tear.summon }), b)) TD.tear(); return; } if (b.dataset.tdbar === 'forge') { G.KD && G.KD.godTalk(); return; } if (b.dataset.tdbar === 'out' && G.UI.confirm(t('要離開防衛戰回運河之都嗎？（防禦塔會保留）'), b)) TD.leave(t('回到運河之都了')); });
  }
  bar.hidden = !run; if (!run) return;
  const g = run.god, hp = g ? Math.max(0, g.hp / g.max * 100) : 0, left = run.queue + G.CB.units.filter(u => u.td && u.alive && u.team === 1).length;
  const st = run.state === 'prep' ? '🛠 ' + t('整備中') : run.state === 'fight' ? '⚔ ' + t('第 {n} 波', { n: run.wave }) + ` · 👾${left}` : '🌊 ' + t('第 {n} 波', { n: run.wave });
  // 第 96 輪：以前每 0.25 秒整條重畫，按鈕在手指按下／放開之間被換掉 → 點「離開」常常沒反應。現在按鈕只在有變化時才重畫，其他只改文字
  const tb = tearBtn(), key = (run.auto ? 1 : 0) + G.lang + tb;
  if (bar.dataset.k !== key) {
    bar.dataset.k = key;
    bar.innerHTML = `<b class="tdst"></b><span class="tdhpw"><span class="tdhl">💧${t('女神HP')}</span><span class="tdhp" title="${t('湖中女神')}"><i></i></span><small></small></span><span class="tdgold"></span>${run.auto ? `<button class="btn sm gold" data-tdbar="stop">⏸ ${t('停止連戰')}</button>` : ''}${tb}<button class="btn sm" data-tdbar="out">${t('離開')}</button>`;
  }
  bar.querySelector('.tdst').textContent = st;
  bar.querySelector('.tdhp i').style.width = hp + '%';
  bar.querySelector('.tdhpw small').textContent = g ? Math.round(g.hp) + '/' + Math.round(g.max) : '';
  bar.querySelector('.tdgold').textContent = '💰' + G.S.gold;
}
function showPanel() {
  if (!panel) {
    panel = document.createElement('div'); panel.id = 'tdpanel'; document.getElementById('app').appendChild(panel);
    panel.addEventListener('click', onPanel); panel.addEventListener('pointerdown', e => e.stopPropagation());
  }
  panel.hidden = !run || run.state !== 'prep'; if (panel.hidden) return;
  const S = SV(), n = k => S.towers.filter(o => D.TD_TOWERS[o.id].k === k).length;
  const tabs = [['msl', `🚀 ${t('飛彈台')} ${n('msl')}`], ['main', `💥 ${t('主炮')} ${n('main')}`], ['gun', `🔫 ${t('副炮')} ${n('gun')}`], ['squad', '🚓 ' + t('機殼99課')], ['cards', `🃏 ${t('Boss 卡')} ${cardsOn().length}/${G.BC.list().length}`], ['god', '💧 ' + t('女神')]];
  panel.classList.toggle('fold', fold);
  if (fold) { // 第 92 輪：收起來只剩一條，手機才看得到下面的地圖、走得過去
    const cur = sel ? (sel.k === 'tower' ? t(D.TD_TOWERS[sel.id].n) : t(D.TD_SQUAD[sel.id].n)) : '';
    panel.innerHTML = `<div class="tdgo"><button class="btn sm" data-tdfold="0">▲ ${t('建造')}</button>${cur ? `<span class="small">👉 ${t('點格子放「{n}」', { n: cur })}</span>` : ''}<span class="sp"></span><b>${t('第 {n} 波', { n: startW })}</b><button class="btn sm ${SV().auto ? 'gold' : ''}" data-tdauto>♾ ${t('連續打')}：${SV().auto ? t('開') : t('關')}</button><button class="btn gold" data-td="go">⚔ ${t('開打')}</button></div>`;
    return;
  }
  let list = '';
  if (tab === 'squad') list = Object.entries(D.TD_SQUAD).map(([id, s]) => { const on = run.squad.some(q => q.id === id); return `<button class="tditem ${sel && sel.id === id ? 'on' : ''} ${on ? 'have' : ''}" data-tdsel="squad:${id}"><img class="pxi" src="${squadArt(id).toDataURL()}" alt=""><b>${t(s.n)}</b><small>${on ? '✅ ' + t('已到崗') : '💰' + s.price}</small></button>`; }).join('');
  else if (tab === 'cards') list = G.BC.sorted().map(id => { const on = cardsOn().includes(id); return `<button class="tditem ${on ? 'on' : 'have'}" data-tdcard="${id}">${G.BC.mini(id, 40)}<b>${t(D.MOBS[id].n)}</b><small>${on ? '✅ ' : '⬜ '}${G.BC.effText(id, G.S.cards[id].lv)}</small></button>`; }).join('') || `<p class="dim small">${t('你還沒有 Boss 卡。')}</p>`;
  else if (tab === 'god') list = TREES_OK.map(tr => { const T_ = D.TREES.find(x => x.id === tr); return `<button class="tditem ${S.tree === tr ? 'on' : ''}" data-tdtree="${tr}"><span class="big">${T_.icon}</span><b>${t(T_.n)}</b><small>${S.tree === tr ? '✅' : ''}</small></button>`; }).join('');
  else list = Object.entries(D.TD_TOWERS).filter(([, w]) => w.k === tab).map(([id, w]) => `<button class="tditem ${sel && sel.id === id ? 'on' : ''}" data-tdsel="tower:${id}"><img class="pxi" src="${towerArt(id).toDataURL()}" alt=""><b>${t(w.n)}</b><small>💰${w.price}　${S.towers.filter(o => o.id === id).length}/${T_LIMIT}</small></button>`).join('');
  const info = sel ? (sel.k === 'tower' ? towerDesc(sel.id) : sqDesc(sel.id)) + '<br><b>👉 ' + (sel.k === 'move' ? t('點一個空格子，把 {n} 移過去', { n: t(D.TD_SQUAD[sel.id].n) }) : t('點地上的格子放下去')) + '</b>'
    : tab === 'cards' ? t('打勾的 Boss 卡在防衛戰全程有效（可以全部啟用），整備時隨時開關，開打後不會每波再問。') + ` <button class="btn sm" data-tdcards="all">${t('全部啟用')}</button> <button class="btn sm" data-tdcards="none">${t('全部關閉')}</button>`
    : tab === 'god' ? t('湖中女神會自動放這個體系的全部技能（滿級）；補血、護盾一律先補自己。目前體力 {h}。', { h: run.god ? Math.round(run.god.max) : 0 })
    : tab === 'squad' ? t('隊員在站崗點附近 6 公尺內自己移動、自己打；被打倒 15 秒後自動歸隊。每次進防衛戰要重新雇用。') + ' ' + t('點已到崗的隊員（這裡或地上）可以換位置或撤回。')
    : t('選一座塔，再點地上的格子蓋下去；點已經蓋好的塔可以拆掉（退 70%）。每一款最多 {m} 座；塔會被怪打壞，60 秒後自動修好（打完一波會全部修好）。', { m: T_LIMIT });
  const max = S.max + 1;
  panel.innerHTML = `<div class="tdtabs">${tabs.map(([k, n]) => `<button class="chip2 ${tab === k ? 'on' : ''}" data-tdtab="${k}">${n}</button>`).join('')}<button class="btn sm tdfold" data-tdfold="1">▼ ${t('收起')}</button></div>
    <div class="tdlist">${list}</div><p class="small tdinfo">${info}</p>
    <div class="tdgo"><button class="btn sm" data-tdw="-1" ${startW <= 1 ? 'disabled' : ''}>◀</button><b>${t('從第 {n} 波開始', { n: startW })}</b><small>（${t('最高 {n}', { n: S.max })}）</small><button class="btn sm" data-tdw="1" ${startW >= max ? 'disabled' : ''}>▶</button><button class="btn sm ${SV().auto ? 'gold' : ''}" data-tdauto>♾ ${t('連續打')}：${SV().auto ? t('開') : t('關')}</button>
    <button class="btn sm" data-tdclearall ${S.towers.length || run.squad.length ? '' : 'disabled'}>🧹 ${t('清掉全部')}</button><button class="btn gold" data-td="go">⚔ ${t('開打')}</button></div>`;
}
function onPanel(e) {
  e.stopPropagation();
  const b = e.target.closest('button'); if (!b || !run) return;
  if (b.dataset.tdtab) { tab = b.dataset.tdtab; sel = null; showPanel(); return; }
  if (b.dataset.tdfold) { fold = b.dataset.tdfold === '1'; showPanel(); return; }
  if (b.dataset.tdcard) { const S = SV(), off = (S.cardsOff ||= []), id = b.dataset.tdcard; if (off.includes(id)) off.splice(off.indexOf(id), 1); else off.push(id); applyCards(); godRefresh(startW, true); G.game.save(); showPanel(); return; }
  if (b.dataset.tdcards) { SV().cardsOff = b.dataset.tdcards === 'all' ? [] : G.BC.list().slice(); applyCards(); godRefresh(startW, true); G.game.save(); showPanel(); return; }
  if (b.dataset.tdsel && b.dataset.tdsel.startsWith('squad:')) { const q = run.squad.find(q => 'squad:' + q.id === b.dataset.tdsel); if (q) { squadAsk(q); return; } }
  if (b.dataset.tdsel) { const [k, id] = b.dataset.tdsel.split(':'); sel = sel && sel.id === id ? null : { k, id }; if (sel && phone()) fold = true; showPanel(); return; } // 手機：選好就自動收起來，直接點地上
  if (b.dataset.tdtree) { SV().tree = b.dataset.tdtree; godRefresh(startW, true); G.game.save(); showPanel(); return; }
  if (b.dataset.tdclearall != null) { if (!G.UI.confirm(t('要拆掉全部防禦塔、撤回全部機殼99課隊員嗎？（退回 70%）'), b)) return; clearAll(); return; } // 第 100 輪
  if (b.dataset.tdauto != null) { const S = SV(); S.auto = !S.auto; G.game.save(); showPanel(); return; } // 第 95 輪
  if (b.dataset.td === 'go') { begin(startW); return; }
  if (b.dataset.tdw) { startW = Math.max(1, Math.min(SV().max + 1, startW + +b.dataset.tdw)); godRefresh(startW, true); showPanel(); return; }
}
// 第 100 輪：整備「清掉全部」：拆掉全部塔＋撤回全部隊員（退 70%）
function clearAll() {
  if (!run || run.state !== 'prep') return;
  const S = SV(); let back = 0;
  for (const o of S.towers) { back += Math.round(D.TD_TOWERS[o.id].price * D.TD.refund); dropTower(o); }
  S.towers.length = 0;
  for (const q of run.squad) { back += Math.round(D.TD_SQUAD[q.id].price * D.TD.refund); if (q.u) api().removeUnit(q.u); }
  run.squad.length = 0; sel = null;
  G.S.gold += back; G.UI.toast('🧹 ' + t('全部清掉了，退回 💰{n}', { n: back })); G.game.save(); G.UI.hud(); showPanel();
}
// 第 93 輪：手機上手指稍微滑一下 click 就不會觸發（要按好幾下）→ pointerup 也算，之後 0.6 秒內的 click 不重複
let lastAct = 0;
function act(b) {
  if (!run) return;
  const [k, v] = b.dataset.td.split(':');
  if (k === 'go') begin(startW);
  if (k === 'next' && run.state === 'clear') { run.wave++; startW = run.wave; fight(); }
  if (k === 'auto' && run.state === 'clear') { run.auto = true; run.wave++; startW = run.wave; fight(); G.UI.toast('♾ ' + t('連戰開始！女神倒下才會停（上面可以按「停止連戰」）')); }
  if (k === 'prep') { G.UI.closeModal(); run.auto = false; prep(); }
  if (k === 'sell') {
    const [i, j] = v.split(',').map(Number), S = SV(), o = S.towers.find(x => x.i === i && x.j === j); if (!o) return;
    const back = Math.round(D.TD_TOWERS[o.id].price * D.TD.refund); dropTower(o); S.towers.splice(S.towers.indexOf(o), 1); G.S.gold += back;
    G.UI.closeModal(); G.UI.toast(t('拆掉了，退回 💰{n}', { n: back })); G.game.save(); G.UI.hud(); showPanel();
  }
  if (k === 'sqmove' || k === 'sqback') {
    const q = run.squad.find(q => q.id === v); G.UI.closeModal(); if (!q || run.state !== 'prep') return;
    if (k === 'sqmove') { sel = { k: 'move', id: q.id }; tab = 'squad'; if (phone()) fold = true; G.UI.toast('👉 ' + t('點一個空格子，把 {n} 移過去', { n: t(D.TD_SQUAD[q.id].n) })); showPanel(); return; }
    const back = Math.round(D.TD_SQUAD[q.id].price * D.TD.refund);
    if (q.u) api().removeUnit(q.u); run.squad.splice(run.squad.indexOf(q), 1); G.S.gold += back;
    if (q.id === 'motoko') resyncSquad();
    G.UI.toast('🚓 ' + t('{n} 撤回了，退回 💰{b}', { n: t(D.TD_SQUAD[q.id].n), b: back })); G.game.save(); G.UI.hud(); showPanel();
  }
}
document.addEventListener('pointerup', e => { const b = e.target.closest('#modal [data-td]'); if (!b || b.disabled) return; lastAct = Date.now(); act(b); });
document.addEventListener('click', e => { const b = e.target.closest('[data-td]'); if (!b || b.closest('#tdpanel')) return; if (b.closest('#modal') && Date.now() - lastAct < 600) return; act(b); });
// 讀檔時人在防衛戰場地裡（重新整理）→ 送回運河之都
addEventListener('load', () => setTimeout(() => TD.onLoad(), 2500));
TD.onLoad = () => { const p = W.pos(); if (!run && G.SC.roomAt(p.x, p.z) === 'lakeTD') { const d = D.PLACES.canalMayor.door; W.teleport(d[0], d[1] + 1); } };
})();
