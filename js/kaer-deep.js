// 第 137 輪：凱莫堡隱藏迴廊（G.KD）
//   入口：城堡右上角魅魔皇后房的後牆、兩支火把正中間（KC.SECRET）——牆照樣畫，但可以直接穿過去
//   往上是 4 欄 × 3 排、跟城堡一樣格式的房間，只有一條路線：依序走過 12 間（門洞＋雕花紅框＋火把）
//   怪物密度是一般地圖的 6 倍（D.KAER_DEEP.dens，combat.js forestTick 看 zone.dens）
//   第 12 間：歐木的研究室（灰色長袍兜帽法師）→ 買「迷之湖水綠寶石」
//   寶石劇情：鸚鵡螺號的卡蒂雅「藍綠寶石之謎？」→ 湖中女神加工成「亞特蘭提斯之淚」→ 完結道具（有開關），開著進守女神就直接生效（tower-defense.js run.tear／TD.tearMul）
window.G = window.G || {};
(function () {
const { A, D, W, KC } = G, T = window.THREE, KD = G.KD = {}, t = (s, p) => G.t(s, p), px = A.px, R = (i, k) => A.hash(i, k, 137);
const COLS = 4, ROWS = 3, CW = 24, CD = 20, Z1 = KC.room.z0, X0 = 0;
const deep = { x0: X0, x1: X0 + COLS * CW, z0: Z1 - ROWS * CD, z1: Z1 + .1 };   // x 0～96、z -1390～-1330
const [SX, SW] = KC.SECRET, DOOR = KC.kit.DOOR;
// 路線：從通道進來的那間（下排第 2 欄）開始，一間接一間走到第 12 間
const PATH = [[2, 1], [2, 0], [1, 0], [0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [1, 3], [0, 3], [0, 2]];
const v = [...Array(ROWS)].map(() => Array(COLS - 1).fill(0)), h = [...Array(ROWS - 1)].map(() => Array(COLS).fill(0));
for (let i = 1; i < PATH.length; i++) { const [r0, c0] = PATH[i - 1], [r1, c1] = PATH[i]; if (r0 === r1) v[r0][Math.min(c0, c1)] = 1; else h[Math.min(r0, r1)][c0] = 1; }
const LAST = PATH[PATH.length - 1];
const colX = c => X0 + CW * c, rowZ = r => deep.z0 + CD * r;
const inDeep = (x, z) => x > deep.x0 && x < deep.x1 && z > deep.z0 && z < Z1;
const cellOf = (x, z) => [Math.min(COLS - 1, Math.max(0, Math.floor((x - X0) / CW))), Math.min(ROWS - 1, Math.max(0, Math.floor((z - deep.z0) / CD)))];
const doorV = (r, c) => [colX(c + 1), rowZ(r) + CD / 2];
const doorH = (r, c) => [colX(c) + CW / 2, rowZ(r + 1)];
const inLast = (x, z) => { const [c, r] = cellOf(x, z); return inDeep(x, z) && r === LAST[0] && c === LAST[1]; };
const OMU = [colX(LAST[1]) + CW / 2, rowZ(LAST[0]) + 6];
KD.room = deep; KD.PATH = PATH; KD.inDeep = inDeep;

D.SECRET_SCENES.rooms.kaerDeep = { room: deep, spawn: [SX, Z1 - 2], nav: true, navKey: 'kaerCastle', navRoom: { x0: KC.room.x0, x1: deep.x1, z0: deep.z0, z1: KC.room.z1 } };
Object.assign(D.SECRET_SCENES.rooms.kaerCastle, { navKey: 'kaerCastle', navRoom: D.SECRET_SCENES.rooms.kaerDeep.navRoom }); // 城堡跟迴廊一起找路（點牆後面也走得過去）
D.KC_ROOMS = ['kaerCastle', 'kaerDeep'];

// ── 怪物：城堡內部那 7 種，等級更高、數量 ×6 ─────────────────────────────
D.FOREST.zones.push({ n: '凱莫堡隱藏迴廊', icon: '🕯', ...deep, z1: Z1, zRev: true, noMap: true, lv: D.KAER_DEEP.lv, dens: D.KAER_DEEP.dens,
  mobs: ['kcBanshee', 'kcGhoul', 'kcZombie', 'kcSuccubus', 'kcWarlock', 'kcDrowner', 'kcWolf', 'kcGhoul', 'kcWolf'], skip: inLast });

// ── 歐木：灰色長袍、兜帽遮住臉只露出發光的眼睛、手拿頂端藍綠水晶的法杖 ───────────
const cache = {};
const mk = (key, w, hh, fn) => { if (cache[key]) return cache[key]; const c = A.cv(w, hh), g = c.getContext('2d'); fn((x, y, ww, h2, col) => px(g, x, y, ww, h2, col)); A.outline(c, '#0d0b12'); return (cache[key] = c); };
const omuArt = f => mk('omu' + (f % 2), 24, 32, p => {
  const b = f % 2, robe = '#7d7f86', dark = '#5d5f66', lite = '#a3a5ab';
  p(19, 3 - b, 1, 28 + b, '#5d4037'); p(18, 1 - b, 3, 3, '#2f8f8a'); p(18, 1 - b, 1, 1, '#9ff5ec'); p(19, 0 - b, 1, 1, b ? '#c8fff8' : '#6fe0d6'); // 法杖＋藍綠水晶
  p(5, 13 + b, 13, 16 - b, robe); p(4, 22, 15, 7, robe); p(4, 28, 15, 2, dark); p(6, 14 + b, 2, 14, lite); p(11, 15 + b, 1, 13, dark);    // 長袍、下擺
  p(9, 21, 5, 1, '#4a4c52'); p(10, 21, 2, 1, '#c9a24e');                                                                                   // 腰繩
  p(3, 14 + b, 3, 9, robe); p(16, 13 + b, 3, 7, robe); p(17, 19 + b, 2, 2, '#d7b89a'); p(3, 22, 3, 2, '#d7b89a');                         // 袖子、手
  p(6, 2 + b, 11, 12, robe); p(7, 1 + b, 9, 2, lite); p(5, 6 + b, 2, 8, dark); p(16, 6 + b, 2, 8, dark);                                  // 兜帽
  p(8, 5 + b, 7, 7, '#17161b'); p(9, 8 + b, 1, 1, '#7fe9df'); p(13, 8 + b, 1, 1, '#7fe9df'); p(10, 11 + b, 3, 1, '#9e9ea4');               // 陰影裡的眼睛、灰鬍子
  p(10, 12 + b, 3, 2, '#9e9ea4'); p(11, 14 + b, 1, 1, '#9e9ea4');
});
KD.omuArt = omuArt;

// ── 任務道具圖示 36×36 ──────────────────────────────────────────────
{
  // 迷之湖水綠寶石：金色鍊子吊著的菱形藍綠寶石，裡面有細細的電路紋
  const c = A.cv(36, 36), g = c.getContext('2d'), p = (x, y, w, hh, col) => px(g, x, y, w, hh, col);
  for (let i = 0; i < 9; i++) { p(9 + i, 1 + i, 1, 1, '#c9a24e'); p(26 - i, 1 + i, 1, 1, '#c9a24e'); }                       // 鍊子
  p(16, 9, 4, 3, '#8a6a2a'); p(17, 10, 2, 1, '#e8c15a');                                                                     // 扣環
  for (let y = 0; y < 22; y++) { const w = y < 11 ? y + 1 : 22 - y; p(18 - w, 12 + y, w * 2, 1, '#0f4a4a'); if (w > 1) p(19 - w, 12 + y, w * 2 - 2, 1, y < 11 ? '#2fbfb0' : '#1f9a95'); }
  for (let y = 2; y < 9; y++) { const w = y; p(19 - w, 12 + y, Math.max(1, w - 2), 1, '#7ff0e2'); }                          // 左上反光
  for (const [x, y, w, hh] of [[14, 20, 8, 1], [14, 20, 1, 5], [21, 17, 1, 4], [17, 24, 6, 1], [22, 24, 1, 3], [16, 27, 1, 3], [16, 27, 4, 1], [12, 23, 3, 1]]) p(x, y, w, hh, '#b8fff4'); // 電路紋
  for (const [x, y] of [[14, 20], [21, 17], [22, 26], [16, 29], [12, 23], [19, 27]]) p(x, y, 1, 1, '#ffffff');
  A.outline(c, '#062a2a'); G.QUEST_ITEM_ART.atlanGem = c.toDataURL();
}
{
  // 亞特蘭提斯之淚：湖水藍綠色的淚珠形寶石，內部電路發光、外面一圈光暈
  const c = A.cv(36, 36), g = c.getContext('2d'), p = (x, y, w, hh, col) => px(g, x, y, w, hh, col);
  for (let y = 0; y < 30; y++) { const w = y < 12 ? Math.round(y * .75) + 1 : Math.round(Math.sqrt(Math.max(0, 81 - (y - 21) * (y - 21))) + 1); p(18 - w, 3 + y, w * 2, 1, '#0b4f55'); if (w > 1) p(19 - w, 3 + y, w * 2 - 2, 1, y < 14 ? '#3fe0d0' : '#22b8b4'); }
  for (let y = 12; y < 26; y++) p(12 + (y > 20 ? 1 : 0), y, 2, 1, '#a6fff3');                                               // 反光
  for (const [x, y, w, hh] of [[16, 16, 6, 1], [21, 16, 1, 6], [16, 16, 1, 9], [16, 24, 5, 1], [20, 21, 4, 1], [13, 21, 3, 1]]) p(x, y, w, hh, '#e0fffb');
  for (const [x, y] of [[16, 16], [21, 21], [20, 24], [13, 21], [18, 8]]) p(x, y, 1, 1, '#ffffff');
  p(4, 6, 2, 2, '#7ff0e2'); p(30, 12, 2, 2, '#7ff0e2'); p(6, 28, 1, 1, '#b8fff4'); p(29, 27, 1, 1, '#b8fff4');               // 閃光
  A.outline(c, '#04282c'); G.QUEST_ITEM_ART.atlanTear = c.toDataURL();
}

// ── 場景 ─────────────────────────────────────────────────────────
const K = KC.kit;
function labDesk(x, z) {
  W.box(x, .85, z, 4.2, .18, 1.5, 0x5a3b26); for (const [a, b] of [[-1.9, -.6], [1.9, -.6], [-1.9, .6], [1.9, .6]]) W.box(x + a, 0, z + b, .18, .85, .18, 0x3e281a);
  W.solid({ x0: x - 2.2, x1: x + 2.2, z0: z - .85, z1: z + .85 });
  for (let i = 0; i < 5; i++) { const tx = x - 1.6 + i * .8; W.box(tx, 1.03, z - .2 + (i % 2) * .35, .28, .35 + (i % 3) * .12, .28, [0x2fbfb0, 0x7e57c2, 0x2f8f8a, 0xd4a640, 0x48c9c2][i]); }
  K.torches.push(W.box(x + 1.4, 1.03, z + .35, .22, .22, .22, 0x7ff0e2)); // 發光的實驗水晶
  W.box(x - .6, 1.03, z + .3, .9, .05, .6, 0xefe6d2); W.box(x - .3, 1.08, z + .3, .5, .04, .4, 0xd8cdb2);  // 攤開的筆記
}
function crystalRing(x, z, r) {
  const c = A.cv(64, 64), g = c.getContext('2d');
  for (const [rr, col] of [[30, '#1f6f6a'], [24, '#3fe0d0'], [14, '#1f6f6a']]) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, rr, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = '#7ff0e2'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(32 + Math.cos(a) * 14, 32 + Math.sin(a) * 14); g.lineTo(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24); g.stroke(); px(g, Math.round(32 + Math.cos(a) * 27) - 1, Math.round(32 + Math.sin(a) * 27) - 1, 3, 3, '#b8fff4'); }
  const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: W.tex(c), transparent: true, alphaTest: .5, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, .035, z); W.scene.add(m);
}
KD.build = () => {
  { const g = new T.Mesh(new T.PlaneGeometry(240, 120), new T.MeshBasicMaterial({ color: 0x0b0a0e })); g.rotation.x = -Math.PI / 2; g.position.set(48, -.025, deep.z0 + 20); W.scene.add(g); }
  W.patch(K.floorTex(), (deep.x0 + deep.x1) / 2, (deep.z0 + Z1) / 2, deep.x1 - deep.x0, Z1 - deep.z0, [24, 15], 0.012);
  // 外牆（前面靠鏡頭那段：左半邊就是城堡的後牆，右半邊自己蓋、壓低）
  K.wall(deep.x0 + .4, (deep.z0 + Z1) / 2, .8, Z1 - deep.z0); K.wall(deep.x1 - .4, (deep.z0 + Z1) / 2, .8, Z1 - deep.z0);
  K.wall((deep.x0 + deep.x1) / 2, deep.z0 + .4, deep.x1 - deep.x0, .8, 4.2);
  K.wall((KC.room.x1 + deep.x1) / 2, Z1 + .4, deep.x1 - KC.room.x1, .8, 2.2);
  // 內牆
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) {
    const x = colX(c + 1), z0 = rowZ(r), z1 = rowZ(r + 1);
    if (v[r][c]) { const [, dz] = doorV(r, c); K.wall(x, (z0 + dz - DOOR / 2) / 2, .7, dz - DOOR / 2 - z0); K.wall(x, (dz + DOOR / 2 + z1) / 2, .7, z1 - dz - DOOR / 2); K.doorFrame(x, dz, 'z'); }
    else K.wall(x, (z0 + z1) / 2, .7, z1 - z0);
  }
  for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) {
    const z = rowZ(r + 1), x0 = colX(c), x1 = colX(c + 1);
    if (h[r][c]) { const [dx] = doorH(r, c); K.wall((x0 + dx - DOOR / 2) / 2, z, dx - DOOR / 2 - x0, .7); K.wall((dx + DOOR / 2 + x1) / 2, z, x1 - dx - DOOR / 2, .7); K.doorFrame(dx, z, 'x'); }
    else K.wall((x0 + x1) / 2, z, x1 - x0, .7);
  }
  // 通道口：迴廊這一側的地上一道暗紅色的磨損痕跡（從城堡那邊看不到）
  { const m = new T.Mesh(new T.PlaneGeometry(SW * 2, 2.4), new T.MeshLambertMaterial({ color: 0x3a1a22 })); m.rotation.x = -Math.PI / 2; m.position.set(SX, .02, Z1 - 1.4); W.scene.add(m); }
  // 每間房：火把、破裝潢（跟城堡同一套），第 12 間是歐木的研究室
  PATH.forEach(([r, c], n) => {
    const cx = colX(c) + CW / 2, cz = rowZ(r) + CD / 2, sd = 200 + n * 7;
    K.torch(cx - 6, rowZ(r) + 1, 1); K.torch(cx + 6, rowZ(r) + 1, 1);
    if (n === PATH.length - 1) {
      K.shelf(cx - 7, rowZ(r) + 1.4); K.shelf(cx + 7, rowZ(r) + 1.4); K.shelf(cx - 10, rowZ(r) + 1.4);
      labDesk(cx - 5, cz + 1.5); K.candles(cx + 5, cz + 3); K.candles(cx - 9, cz + 5);
      crystalRing(cx + 2, cz + 3, 4.5);
      W.patch(K.carpet(), cx, cz + 2, 4, CD - 8, [1, 2], 0.016);
      return;
    }
    const kind = n % 4;
    if (kind === 0) { K.rubble(cx + 5, cz - 3, 2.2, sd); K.rubble(cx - 6, cz + 4, 1.6, sd + 3); }
    else if (kind === 1) { K.table(cx - 4, cz - 1, R(sd, 1) < .5, sd); K.table(cx + 4, cz + 2, true, sd + 7); }
    else if (kind === 2) { K.shelf(cx - 7, rowZ(r) + 1.4); K.shelf(cx + 7, rowZ(r) + 1.4); K.candles(cx, cz - 2); }
    else { W.patch(K.carpet(), cx, cz, 4, CD - 6, [1, 2], 0.016); K.candles(cx - 5, cz); K.candles(cx + 5, cz); }
    for (let k = 0; k < 2; k++) { const dx_ = r > 0 && h[r - 1][c] ? 5 : 3; const m = new T.Mesh(new T.PlaneGeometry(1.4, 2.3), new T.MeshLambertMaterial({ map: W.tex(K.tapestry((sd + k) % 2)), transparent: true, alphaTest: .3 })); m.position.set(cx + (k ? dx_ : -dx_), 2.1, rowZ(r) + .4); W.scene.add(m); }
  });
  buildShades();
  if (G.NC) G.NC.build('kaerDeep');
};

// ── 視線／遮罩：只看得到自己這間（門洞旁、隱藏通道旁算兩邊都看得到）─────────────
const atSecret = (x, z) => Math.abs(x - SX) < SW + .9 && Math.abs(z - Z1) < 2.2;
const START = PATH[0][0] * COLS + PATH[0][1];
function dmask(x, z) {
  if (!inDeep(x, z)) return atSecret(x, z) ? 1 << START : (KC.room && x > KC.room.x0 && x < KC.room.x1 && z > KC.room.z0 && z < KC.room.z1 ? 0 : -1);
  const [c, r] = cellOf(x, z); let m = 1 << (r * COLS + c);
  for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS - 1; cc++) if (v[rr][cc]) { const [dx, dz] = doorV(rr, cc); if (Math.abs(x - dx) < 1.8 && Math.abs(z - dz) < DOOR / 2 + .3) m |= (1 << (rr * COLS + cc)) | (1 << (rr * COLS + cc + 1)); }
  for (let rr = 0; rr < ROWS - 1; rr++) for (let cc = 0; cc < COLS; cc++) if (h[rr][cc]) { const [dx, dz] = doorH(rr, cc); if (Math.abs(z - dz) < 1.8 && Math.abs(x - dx) < DOOR / 2 + .3) m |= (1 << (rr * COLS + cc)) | (1 << ((rr + 1) * COLS + cc)); }
  return m;
}
KD.see = (a, b) => {
  const da = inDeep(a.x, a.z), db = inDeep(b.x, b.z);
  if (!da && !db) return true;                                   // 都不在迴廊：交給城堡／鸚鵡螺號判斷
  if (da && db) return (dmask(a.x, a.z) & dmask(b.x, b.z)) !== 0;
  return atSecret(a.x, a.z) && atSecret(b.x, b.z);                // 一邊在迴廊、一邊在外面：只有兩個都站在通道口才看得到
};
// 城堡的遮罩：人在迴廊裡 → 城堡全部蓋住（站在通道口 → 魅魔皇后房看得到）
KC.ext = (x, z) => inDeep(x, z) ? (atSecret(x, z) ? 1 << 3 : 0) : -1;
const shades = [];
function buildShades() {
  shades.length = 0; const geo = new T.BoxGeometry(1, 1, 1); geo.translate(0, .5, 0);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#040306', transparent: true, opacity: .92, depthWrite: false }));
    m.scale.set(CW + .6, 8, CD + .6); m.position.set(colX(c) + CW / 2, 0, rowZ(r) + CD / 2); m.renderOrder = 5; m.userData.r = r; W.scene.add(m); shades.push(m);
  }
}
KD.fog = (P, units, dt) => {
  if (!shades.length) return;
  const pm = dmask(P.x, P.z), on = pm >= 0, pr = inDeep(P.x, P.z) ? cellOf(P.x, P.z)[1] : ROWS;
  shades.forEach((m, i) => {
    const want = on && (pm & (1 << i)) ? 0 : .92; m.material.opacity += (want - m.material.opacity) * Math.min(1, dt * 6); m.visible = m.material.opacity > .01;
    m.scale.y = m.userData.r < pr ? 8 : 3.6;
  });
  if (inDeep(P.x, P.z)) for (const u of units) if (u.team === 1 && u.s && u.alive) { const vis = G.NT.see(P, u); if (u.s.visible !== vis) { u.s.visible = vis; if (u.sh) u.sh.visible = vis; } }
};
if (G.NT) {
  const see0 = G.NT.see, fog0 = G.NT.fog;
  G.NT.see = (a, b) => see0(a, b) && KD.see(a, b);
  G.NT.fog = (P, units, dt) => { if (fog0) fog0(P, units, dt); KD.fog(P, units, dt); };
}
KD.here = () => { const p = W.pos(); return G.SC.roomAt(p.x, p.z) === 'kaerDeep'; };

KD.map = () => {
  const S = 2.4, Wd = (deep.x1 - deep.x0) * S, Hd = (Z1 - deep.z0) * S;
  G.UI.modal(`<h2>${t('凱莫堡隱藏迴廊')}</h2><canvas class="canal-local-map" width="${Wd}" height="${Hd}" aria-label="${t('凱莫堡隱藏迴廊地圖')}"></canvas>
    <p class="dim small">🕳 ${t('隱藏通道')}　🔮 ${t('歐木的研究室')}　● ${t('目前位置')}</p><div class="mbtns">${G.NT ? G.NT.mapBtns() : ''}<button class="btn" data-close>${t('關閉')}</button></div>`);
  const g = document.querySelector('.canal-local-map').getContext('2d'), X = x => (x - deep.x0) * S, Z = z => (z - deep.z0) * S;
  g.fillStyle = '#4a4448'; g.fillRect(0, 0, Wd, Hd); g.fillStyle = '#231d22';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) { const x = X(colX(c + 1)) - 1; if (v[r][c]) { const [, dz] = doorV(r, c); g.fillRect(x, Z(rowZ(r)), 3, Z(dz - DOOR / 2) - Z(rowZ(r))); g.fillRect(x, Z(dz + DOOR / 2), 3, Z(rowZ(r + 1)) - Z(dz + DOOR / 2)); } else g.fillRect(x, Z(rowZ(r)), 3, CD * S); }
  for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) { const z = Z(rowZ(r + 1)) - 1; if (h[r][c]) { const [dx] = doorH(r, c); g.fillRect(X(colX(c)), z, X(dx - DOOR / 2) - X(colX(c)), 3); g.fillRect(X(dx + DOOR / 2), z, X(colX(c + 1)) - X(dx + DOOR / 2), 3); } else g.fillRect(X(colX(c)), z, CW * S, 3); }
  g.font = '12px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffdf9e';
  PATH.forEach(([r, c], n) => g.fillText(n === PATH.length - 1 ? '🔮' : String(n + 1), X(colX(c) + CW / 2), Z(rowZ(r) + CD / 2)));
  g.font = '16px sans-serif'; g.fillText('🕳', X(SX), Z(Z1) - 8);
  const p = W.pos(); g.fillStyle = '#7ff0e2'; g.beginPath(); g.arc(X(p.x), Z(p.z), 4, 0, Math.PI * 2); g.fill();
};

// ── 歐木：第 12 間 ──────────────────────────────────────────────────
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const TK = D.KAER_DEEP_TALK, owned = id => G.QI.owned(id), price = D.KAER_DEEP.gemPrice;
function omuTalk() {
  const S = G.S, seen = (S.seen ||= {}), first = !seen.omuMet;
  if (first) { seen.omuMet = 1; G.game.save(); }
  if (owned('atlanGem')) return G.NC.say('🔮 ' + t('歐木'), omuArt, TK.omuDone);
  G.NC.say('🔮 ' + t('歐木'), omuArt, first ? TK.omu : TK.omuAgain, close() + `<button class="btn gold" data-kd="gem">💠 ${t('購買 迷之湖水綠寶石')}（💰${price}）</button>`);
}
function buyGem() {
  const S = G.S; if (owned('atlanGem')) return;
  if (S.gold < price) { G.NC.say('🔮 ' + t('歐木'), omuArt, [TK.omuPoor]); G.UI.goldShort(price); return; }
  S.gold -= price; (S.qitems ||= {}).atlanGem = 1;
  G.game.save(); G.UI.hud(); G.UI.render && G.UI.render(); G.UI.rewardToast('quest', 'atlanGem');
  G.UI.modal(`<h2>💠 ${t('迷之湖水綠寶石')}</h2><div class="story talk">${G.UI.qicon('atlanGem', 72)}<p>「${t(TK.omuSell)}」</p></div><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
}
G.NC.add('kdOmu', { area: 'kaerDeep', n: '歐木', fn: '🔮', x: OMU[0], z: OMU[1], h: 1.9, labelH: 3, art: omuArt, enter: omuTalk });

// ── 卡蒂雅：藍綠寶石之謎？ ───────────────────────────────────────────
const katyaArt = f => A.npc('abKatya', f);
function katyaGem() {
  (G.S.seen ||= {}).katyaGem = 1; G.game.save();
  G.NC.say('💎 ' + t('卡蒂雅'), katyaArt, TK.katya);
}
// ── 湖中女神：加工成亞特蘭提斯之淚 ─────────────────────────────────────
const godArt = f => G.TD.goddessArt(f);
KD.godBtn = () => (G.S.qitems || {}).atlanGem > 0 ? `<button class="btn gold" data-kd="god">💠 ${t('亞特蘭提斯寶石')}</button>` : '';
KD.godTalk = () => {
  if (!((G.S.qitems || {}).atlanGem > 0)) return;
  if (!(G.S.seen || {}).katyaGem) return G.NC.say('💧 ' + t('湖中女神'), godArt, TK.godNoKatya);
  G.NC.say('💧 ' + t('湖中女神'), godArt, TK.god, close() + `<button class="btn gold" data-kd="forge">💧 ${t('請女神加工')}</button>`);
};
function forge() {
  const S = G.S, Q = (S.qitems ||= {}); if (!(Q.atlanGem > 0)) return;
  delete Q.atlanGem; Q.atlanTear = 1; (S.finalEffects ||= {}).atlanTear = true;
  G.game.save(); G.UI.hud(); G.UI.render && G.UI.render(); G.UI.rewardToast('quest', 'atlanTear');
  G.UI.modal(`<h2>💧 ${t('亞特蘭提斯之淚')}</h2><div class="story talk">${G.UI.qicon('atlanTear', 72)}<p>${t(TK.godGive)}</p></div>
    <p class="dim small">${t('效果已開啟，可到「騎士 → 任務道具」切換。')}</p><div class="mbtns"><button class="btn gold" data-close>${t('謝謝女神！')}</button></div>`);
}
// 對話視窗打開之後，把按鈕加進去（卡蒂雅、三個地方的湖中女神）
const addBtn = html => { if (!html) return; const box = document.querySelector('#modal .mbtns'); if (box && !document.getElementById('modal').hidden) box.insertAdjacentHTML('beforeend', html); };
const GODS = ['canalGoddess', 'homeGoddess', 'kmGoddess'];
const at0 = G.AT.enter;
G.AT.enter = id => {
  const r = at0(id);
  if (id === 'abKatya' && owned('atlanGem')) addBtn(`<button class="btn gold" data-kd="katya">💠 ${t('藍綠寶石之謎？')}</button>`);
  if (GODS.includes(id)) addBtn(KD.godBtn());
  return r;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-kd]'); if (!b) return;
  const a = b.dataset.kd;
  if (a === 'gem') buyGem();
  else if (a === 'katya') katyaGem();
  else if (a === 'god') KD.godTalk();
  else if (a === 'forge') forge();
});
})();
