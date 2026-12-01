// 第 132 輪：凱莫堡周邊三王像素圖產生器（80×64、調色盤索引，朝右；idle/walk 各 2、attack 4、hurt 2）
const fs = require('fs');
const W = 80, H = 64;
function Pal() { const list = [], idx = {}; return { list, c(hex) { if (!(hex in idx)) { list.push(hex); idx[hex] = list.length; } return idx[hex]; } }; }
function Canvas(pal) {
  const a = new Uint8Array(W * H);
  const C = h => typeof h === 'number' ? h : pal.c(h);
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) a[y * W + x] = C(c); };
  const get = (x, y) => (x >= 0 && y >= 0 && x < W && y < H) ? a[y * W + x] : 0;
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  // 立體橢圓：左上亮、右下暗
  const ell = (cx, cy, rx, ry, cols, lx = -.6, ly = -.75) => {
    const [d, m, l] = Array.isArray(cols) ? cols : [cols, cols, cols];
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry, r = u * u + v * v; if (r > 1) continue;
      const s = u * lx + v * ly; set(x, y, s > .42 ? l : s < -.38 || r > .82 && s < .1 ? d : m);
    }
  };
  // 粗線（膠囊）：半徑 r，兩側明暗
  const limb = (x0, y0, x1, y1, r, cols) => {
    const [d, m, l] = Array.isArray(cols) ? cols : [cols, cols, cols], dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, nx = -dy, ny = dx, nl = Math.hypot(nx, ny) || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.max(y0, y1) + r + 1; y++) for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.max(x0, x1) + r + 1; x++) {
      const px = x + .5, py = y + .5; let t = ((px - x0) * dx + (py - y0) * dy) / L2; t = Math.max(0, Math.min(1, t));
      const qx = x0 + dx * t - px, qy = y0 + dy * t - py, dd = Math.hypot(qx, qy); if (dd > r) continue;
      const side = ((px - x0) * nx + (py - y0) * ny) / nl / Math.max(.5, r); set(x, y, side < -.35 ? l : side > .45 ? d : m);
    }
  };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
  const poly = (pts, c) => { // 掃描線填多邊形
    const ys = pts.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y + .5 && by > y + .5) || (by <= y + .5 && ay > y + .5)) xs.push(ax + (y + .5 - ay) / (by - ay) * (bx - ax)); }
      xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) set(x, y, c);
    }
  };
  const outline = oc => { const o = C(oc), add = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!a[y * W + x] && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) add.push(y * W + x); for (const i of add) a[i] = o; };
  return { a, set, get, rect, ell, limb, line, poly, outline, C };
}
const out = {};
function make(id, draw) {
  const pal = Pal(), poses = { idle: [], walk: [], attack: [], hurt: [] };
  const plan = { idle: 2, walk: 2, attack: 4, hurt: 2 };
  for (const [pose, n] of Object.entries(plan)) for (let f = 0; f < n; f++) { const cv = Canvas(pal); draw(cv, pose, f); cv.outline('#120d14'); poses[pose].push(Buffer.from(cv.a).toString('base64')); }
  if (pal.list.length > 60) throw new Error(id + ' palette ' + pal.list.length);
  const rgb = Buffer.from(pal.list.flatMap(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))));
  out[id] = [W, H, rgb.toString('base64'), poses];
  console.log(id, 'colors', pal.list.length);
}

// ── 1. 屍鬼怨靈集成：屍體縫成的蜘蛛身、腳是一條條死人的手臂、前面一張尖叫的怨靈臉 ──────────
make('kcCorpseSpider', (g, pose, f) => {
  const SK = ['#3b4a3a', '#6f8a66', '#a9c29a'], SKD = ['#263126', '#4a5c45', '#6f8a66'], PALE = '#d9e4cf', SEAM = '#2a1f24', GH = ['#5a4a8a', '#b7a8ff', '#eef0ff'], CY = '#7ff7ff', NAIL = '#e8d9b0';
  const bob = pose === 'idle' ? f : pose === 'walk' ? (f ? -1 : 1) : 0, hx = pose === 'hurt' ? -2 - f : 0, atk = pose === 'attack' ? f : -1;
  const ox = hx, oy = bob;
  // 腳（手臂）：[肩 x, 肩 y, 手肘 x, 手肘 y, 手 x]；後排先畫
  const legs = [[34, 36, 18, 18, 8], [40, 38, 28, 16, 22], [46, 38, 54, 16, 50], [52, 38, 66, 20, 66]];
  const hand = (x, y, dir, cols, open) => { g.ell(x, y - 1, 2.6, 1.8, cols); for (let k = -1; k <= 2; k++) g.line(x + k * 1.2 * dir, y, x + k * 1.6 * dir + (open ? k : 0), y + 2 + (open ? 1 : 0), cols[1]); g.set(x - 2 * dir, y + 2, NAIL); };
  const drawLegs = (back) => legs.forEach(([sx, sy, ex, ey, hxx], i) => {
    const cols = back ? SKD : SK, sh = back ? 3 : 0, lift = pose === 'walk' && (i + f + (back ? 1 : 0)) % 2 ? 3 : 0;
    let hX = hxx + (back ? -3 : 0), hY = 60 - lift, eX = ex + (back ? -2 : 0), eY = ey + sh - lift;
    if (!back && atk >= 0 && i >= 2) { // 前面兩隻手舉起來 → 往前砸
      const up = [[10, 6], [16, 50], [14, 54], [0, 0]][atk]; if (atk < 3) { eX = ex + (atk ? 6 : -2); eY = atk ? 30 : 8 + (i - 2) * 3; hX = hxx + up[0] + (i - 2) * 3; hY = atk ? up[1] + (i - 2) * 2 : 4 + (i - 2) * 3; }
    }
    g.limb(sx + ox - (back ? 2 : 0), sy + oy + sh, eX + ox, eY + oy, back ? 1.6 : 2, cols);
    g.limb(eX + ox, eY + oy, hX + ox, hY + (pose === 'walk' ? 0 : oy * 0), back ? 1.3 : 1.6, cols);
    g.ell(eX + ox, eY + oy, back ? 1.6 : 2, back ? 1.6 : 2, cols); // 手肘
    hand(hX + ox, hY, i >= 2 ? 1 : -1, cols, atk === 1 && !back && i >= 2);
  });
  drawLegs(true);
  // 腹部：屍塊縫起來的大肉團
  g.ell(28 + ox, 33 + oy, 19, 14, SK);
  for (const [x, y, s] of [[20, 28, 1], [31, 25, 1], [24, 38, 0], [36, 36, 0], [15, 35, 1]]) { // 一張張屍臉
    g.ell(x + ox, y + oy, 3.4, 4, [SK[1], PALE, '#f2f6ec']); g.rect(x - 2 + ox, y - 1 + oy, 1, 1, SEAM); g.rect(x + 1 + ox, y - 1 + oy, 1, 1, SEAM); g.rect(x - 1 + ox, y + 1 + oy + (s && pose === 'idle' && f ? 1 : 0), 2, 2, SEAM);
  }
  for (let k = 0; k < 4; k++) { const x = 12 + k * 8 + ox; for (let y = 22; y < 44; y += 3) g.set(x + (y % 2), y + oy, SEAM); } // 縫線
  for (let k = 0; k < 5; k++) g.line(26 + k * 3 + ox, 43 + oy, 25 + k * 3 + ox, 46 + oy, PALE); // 肋骨
  // 頭胸部＋怨靈臉
  g.ell(48 + ox, 36 + oy, 11, 9, SK);
  const sc = atk === 0 || atk === 1 || pose === 'hurt', fy = atk === 1 ? 2 : 0;
  g.ell(60 + ox, 31 + oy + fy, 8, 10, GH);
  g.ell(57 + ox, 28 + oy + fy, 2.2, 2.6, '#1a1030'); g.ell(63 + ox, 28 + oy + fy, 2.2, 2.6, '#1a1030');
  if (pose !== 'hurt') { g.set(57 + ox, 28 + oy + fy, CY); g.set(63 + ox, 28 + oy + fy, CY); g.set(57 + ox, 27 + oy + fy, '#ffffff'); }
  g.ell(60 + ox, 35 + oy + fy, sc ? 2.6 : 1.8, sc ? 3.6 : 2, '#1a1030'); // 尖叫的嘴
  for (let k = 0; k < 6; k++) g.set(54 + k * 2 + ox, 22 + oy + fy - (k % 2), GH[2]); // 飄起的髮絲
  drawLegs(false);
  // 怨氣：紫色、青色的鬼火
  const wisps = [[14, 14], [24, 10], [34, 13], [44, 8], [8, 22], [70, 18]];
  wisps.forEach(([x, y], i) => { const dy = ((f + i) % 3) - 1 - (pose === 'attack' ? 2 : 0); g.set(x + ox, y + dy, i % 2 ? CY : GH[1]); g.set(x + ox, y + dy - 1, GH[0]); if (i % 3 === 0) g.set(x + 1 + ox, y + dy + 1, GH[1]); });
  // 加厚屍塊與尖刺輪廓：讓多層縫合的腹部、鬼臉和蛛形八肢在縮圖中更清楚
  for (const [x,y] of [[13,25],[22,20],[33,22],[18,43],[36,42],[46,25]]) { g.ell(x+ox,y+oy,2.4,2.1,SKD); g.set(x+ox,y-1+oy,PALE); }
  for (let k=0;k<5;k++) { const x=17+k*7+ox; g.limb(x,45+oy,x+2,50+oy,1.15,k%2?SKD:SK); g.set(x+2,51+oy,NAIL); }
  for (let k=0;k<4;k++) { const x=14+k*9+ox; g.line(x,30+oy,x+5,35+oy,SEAM); g.line(x+5,35+oy,x+2,39+oy,SEAM); }
  // 怨靈臉加深眼窩和裂齒，攻擊時張口露出冷色鬼火
  g.rect(56+ox,32+oy+fy,8,2,'#7665ad'); for(let k=0;k<4;k++)g.set(57+k*2+ox,34+oy+fy,k%2?PALE:GH[2]);
  if (atk === 1 || atk === 2) for (let k = 0; k < 7; k++) g.set(58 + k * 3, 60 - (k % 2) * 2, k % 2 ? CY : GH[1]); // 砸地衝擊
  if (pose === 'hurt' && f) for (let k = 0; k < 8; k++) g.set(20 + k * 6 + ox, 30 + (k % 3) * 4, '#ffffff');
});

// ── 2. 雙頭狼人：兩顆狼頭、一手拿鋸子、一手拿左輪槍 ──────────────────────────────
make('kcTwinWolf', (g, pose, f) => {
  const FUR = ['#2e2724', '#5d4d43', '#8f7a68'], FURD = ['#1f1a18', '#3e332d', '#5d4d43'], BELLY = '#b39c84', PANT = ['#1e2438', '#33405e', '#4f5f85'];
  const STEEL = ['#5d6670', '#a7b0b9', '#e3e8ee'], WOOD = ['#3d2516', '#6e4527', '#9c6a3c'], EYE = '#ff3a2e', TOOTH = '#f4efe0';
  const atk = pose === 'attack' ? f : -1, hx = pose === 'hurt' ? -2 - f : 0, bob = pose === 'idle' ? f : pose === 'walk' ? (f ? 1 : 0) : 0, ox = hx, oy = bob;
  // 尾巴
  g.limb(26 + ox, 40 + oy, 14 + ox, 46 + oy + (f ? 1 : -1), 2.4, FURD);
  // 腿（狼腿，反關節）
  const leg = (x, back, step) => { const c = back ? FURD : FUR; g.limb(x + ox, 42 + oy, x - 3 + ox + step, 51, 3.2, c); g.limb(x - 3 + ox + step, 51, x + 1 + ox + step, 60, 2.2, c); g.rect(x - 1 + ox + step, 59, 6, 2, back ? '#2a221e' : '#3a302a'); g.set(x + 4 + ox + step, 60, TOOTH); };
  const st = pose === 'walk' ? (f ? 3 : -3) : 0;
  leg(34, true, -st); leg(44, false, st);
  // 拿鋸子的後手（左手，往後上方舉）
  const saw = [[22, 20, 12, 8], [22, 20, 14, 8], [60, 26, 72, 16], [40, 18, 32, 8]][Math.max(0, atk)] || [22, 20, 12, 8];
  const [sx, sy] = [32, 24], hand2 = atk === 1 || atk === 2 ? [56, 22] : [22, 20 + (pose === 'idle' ? f : 0)];
  g.limb(sx + ox, sy + oy, (sx + hand2[0]) / 2 - 2 + ox, (sy + hand2[1]) / 2 + 3 + oy, 3, FURD); g.limb((sx + hand2[0]) / 2 - 2 + ox, (sy + hand2[1]) / 2 + 3 + oy, hand2[0] + ox, hand2[1] + oy, 2.6, FURD);
  { // 鋸子：木柄＋梯形鋸片＋鋸齒（往上斜）
    const [hx0, hy0] = [hand2[0] + ox, hand2[1] + oy], up = atk === 1 || atk === 2;
    const dir = up ? [1, -.35] : [-.55, -1], n = Math.hypot(...dir), ux = dir[0] / n, uy = dir[1] / n, vx = -uy, vy = ux;
    g.limb(hx0 - ux * 2, hy0 - uy * 2, hx0 + ux * 3, hy0 + uy * 3, 1.6, WOOD);
    const L = 20, b0 = [hx0 + ux * 3, hy0 + uy * 3];
    g.poly([[b0[0] - vx * 2, b0[1] - vy * 2], [b0[0] + vx * 4, b0[1] + vy * 4], [b0[0] + ux * L + vx * 2.5, b0[1] + uy * L + vy * 2.5], [b0[0] + ux * L - vx * 1.5, b0[1] + uy * L - vy * 1.5]], STEEL[1]);
    for (let k = 0; k <= L; k++) { g.set(b0[0] + ux * k - vx * 1.6, b0[1] + uy * k - vy * 1.6, STEEL[2]); if (k % 2 === 0) g.set(b0[0] + ux * k + vx * (4 - k * .08), b0[1] + uy * k + vy * (4 - k * .08), STEEL[0]); }
    g.set(b0[0] + ux * 6 + vx, b0[1] + uy * 6 + vy, '#7a1e1e'); g.set(b0[0] + ux * 9 + vx * 2, b0[1] + uy * 9 + vy * 2, '#7a1e1e'); // 血跡
  }
  // 身體
  g.ell(40 + ox, 33 + oy, 12, 13, FUR); g.ell(43 + ox, 34 + oy, 6, 8, [FUR[1], BELLY, '#d2bea6']);
  for (let k = 0; k < 6; k++) g.line(30 + k * 4 + ox, 21 + oy + (k % 2), 31 + k * 4 + ox, 18 + oy, FUR[2]); // 肩上的毛
  g.ell(39 + ox, 44 + oy, 10, 5, PANT); for (let k = 0; k < 4; k++) g.set(32 + k * 4 + ox, 48 + oy, PANT[0]); // 破褲子
  g.rect(31 + ox, 41 + oy, 18, 1, WOOD[0]); g.rect(39 + ox, 41 + oy, 2, 1, '#c9a24e');
  // 兩顆狼頭：左邊往上仰、右邊朝前
  const head = (cx, cy, snX, snY, tilt, roar) => {
    g.poly([[cx - 4, cy - 3], [cx - 2, cy - 10 + tilt], [cx + 1, cy - 4]], FUR[0]); g.poly([[cx + 1, cy - 4], [cx + 3, cy - 10 + tilt], [cx + 5, cy - 3]], FUR[1]); // 耳朵
    g.ell(cx, cy, 6, 5.5, FUR);
    g.limb(cx + 2, cy + 1, snX, snY, 2.6, FUR); g.ell(snX, snY - 1, 1.4, 1.2, '#141010'); // 鼻子
    g.limb(cx + 2, cy + 3 + roar, snX - 1, snY + 2 + roar, 1.6, FURD); // 下顎
    for (let k = 1; k < 5; k++) { g.set(cx + 2 + k * (snX - cx - 2) / 5, cy + 2 + k * (snY - cy - 2) / 5 + 1, TOOTH); }
    if (roar) g.line(cx + 3, cy + 3, snX - 2, snY + 1 + roar, '#7a1e2a');
    g.set(cx + 2, cy - 1, EYE); g.set(cx + 3, cy - 1, EYE); g.set(cx + 2, cy - 2, '#ffd0c8');
  };
  const roar = atk === 1 || atk === 2 || pose === 'hurt' ? 2 : 0;
  head(33 + ox, 14 + oy, 38 + ox, 3 + oy, 1, roar);           // 左頭：仰天嚎叫
  head(49 + ox, 17 + oy, 60 + ox, 18 + oy, 0, roar ? 1 : (pose === 'idle' && f ? 1 : 0)); // 右頭：朝前
  g.ell(41 + ox, 21 + oy, 6, 3, FUR); // 兩個脖子接在一起
  // 拿左輪槍的前手（右手，往前伸）
  const aim = atk === 2 ? [64, 24] : atk === 1 ? [62, 32] : [60, 30 + (pose === 'walk' ? f : 0)];
  g.limb(48 + ox, 25 + oy, 54 + ox, 30 + oy, 3, FUR); g.limb(54 + ox, 30 + oy, aim[0] + ox, aim[1] + oy, 2.6, FUR);
  { const [x, y] = [aim[0] + ox, aim[1] + oy]; g.rect(x - 1, y - 1, 4, 4, WOOD[1]); g.rect(x, y + 1, 2, 4, WOOD[0]); // 握把
    g.ell(x + 4, y - 1, 2.4, 2.2, STEEL); g.rect(x + 6, y - 2, 9, 2, STEEL[1]); g.rect(x + 6, y - 2, 9, 1, STEEL[2]); g.set(x + 14, y - 3, STEEL[0]); g.set(x + 3, y + 1, STEEL[0]);
    if (atk === 2) { g.ell(x + 17, y - 1, 2.6, 2.2, ['#ff8f1f', '#ffd23f', '#fff6c0']); g.set(x + 20, y - 3, '#ffd23f'); g.set(x + 20, y + 1, '#ffd23f'); g.set(x + 21, y - 1, '#ff8f1f'); } }
  if (atk === 1) for (let k = 0; k < 6; k++) g.set(60 + k * 2, 8 + k * 3, k % 2 ? '#e3e8ee' : '#ffffff'); // 揮鋸的軌跡
  // 毛束高光、胸甲皮革與彈藥帶：讓雙頭、武器和軀幹層次分離
  g.ell(38+ox,32+oy,8,9,[FURD[0],FUR[1],FUR[2]]); g.ell(40+ox,31+oy,4,6,[FUR[0],BELLY,FUR[2]]);
  for(let k=0;k<6;k++){const x=20+k*5+ox;g.set(x,26+oy,k%2?FUR[2]:BELLY);g.set(x+1,27+oy,FURD[0]);}
  g.poly([[28+ox,38+oy],[38+ox,38+oy],[40+ox,45+oy],[30+ox,44+oy]],PANT[0]);
  g.line(29+ox,39+oy,38+ox,39+oy,STEEL[1]);g.set(34+ox,42+oy,WOOD[2]);
  for(let k=0;k<5;k++){const x=25+k*4+ox;g.set(x,47+oy,WOOD[1]);g.set(x+1,47+oy,STEEL[0]);}
  if(atk===3){g.set(68,14,'#ffd23f');g.set(72,11,'#ff8f1f');g.set(75,9,'#fff6c0');}
  if (pose === 'hurt' && f) for (let k = 0; k < 6; k++) g.set(32 + k * 4 + ox, 26 + (k % 3) * 5, '#ffffff');
});

// ── 3. 邪靈寄居蟹：殼是大骷髏頭、鉗子是電鋸 ─────────────────────────────────
make('kcSkullCrab', (g, pose, f) => {
  const BONE = ['#7a705c', '#c4b99e', '#efe8d2'], BONED = '#4a4236', CRAB = ['#4d1a33', '#8e2f4f', '#d0607d'], GLOW = '#6dff7a', GLOWD = '#2a9e48';
  const MOTOR = ['#7a3a10', '#d9731f', '#ffb35c'], BAR = ['#4e555c', '#8a9199', '#c8cfd6'], TOOTH = '#2a2d33', MOSS = '#4f7a3a';
  const atk = pose === 'attack' ? f : -1, hx = pose === 'hurt' ? -2 - f : 0, bob = pose === 'idle' ? f : pose === 'walk' ? (f ? 1 : 0) : 0, ox = hx - 4, oy = bob;
  // 腳（尖尖的蟹腳，從骷髏下面伸出來）
  const legs = [[30, 48, 20, 52, 16], [38, 50, 32, 54, 28], [46, 50, 46, 54, 44], [52, 50, 58, 53, 60]];
  legs.forEach(([x0, y0, x1, y1, x2], i) => { const lift = pose === 'walk' && (i + f) % 2 ? 2 : 0; g.limb(x0 + ox, y0 + oy, x1 + ox, y1 - lift, 1.5, CRAB); g.limb(x1 + ox, y1 - lift, x2 + ox, 61 - lift, 1.1, CRAB); g.set(x2 + ox, 61 - lift, CRAB[2]); });
  // 骷髏殼（朝右上，巨大）
  g.ell(30 + ox, 28 + oy, 22, 20, BONE);
  g.ell(44 + ox, 38 + oy, 10, 9, BONE); // 顴骨／上顎
  for (const [x, y] of [[22, 14], [12, 26], [34, 10], [18, 40]]) { g.line(x + ox, y + oy, x + 3 + ox, y + 4 + oy, BONED); g.line(x + 3 + ox, y + 4 + oy, x + 2 + ox, y + 7 + oy, BONED); } // 裂痕
  for (const [x, y] of [[14, 18], [16, 17], [26, 9], [27, 10], [10, 32]]) g.set(x + ox, y + oy, MOSS);
  // 眼窩：發綠光
  const glow = pose === 'hurt' ? GLOWD : GLOW, big = atk === 1 || atk === 2;
  g.ell(38 + ox, 26 + oy, 5, 5.5, '#140e12'); g.ell(50 + ox, 28 + oy, 4, 5, '#140e12');
  g.ell(38 + ox, 27 + oy, big ? 2.2 : 1.6, big ? 2.2 : 1.6, [GLOWD, glow, '#e8ffe8']); g.ell(50 + ox, 29 + oy, big ? 1.8 : 1.3, big ? 1.8 : 1.3, [GLOWD, glow, '#e8ffe8']);
  g.poly([[44 + ox, 33 + oy], [46 + ox, 37 + oy], [42 + ox, 37 + oy]], '#140e12'); // 鼻孔
  // 牙齒那一排＝寄居蟹探出來的開口
  g.rect(40 + ox, 42 + oy, 16, 6, '#140e12');
  for (let k = 0; k < 8; k++) { g.rect(40 + k * 2 + ox, 41 + oy, 1, 3, BONE[2]); g.rect(40 + k * 2 + ox, 47 + oy, 1, 2, BONE[1]); }
  // 蟹身＋眼柄
  g.ell(54 + ox, 46 + oy, 8, 6, CRAB);
  const eyeUp = pose === 'idle' && f ? 1 : 0;
  for (const [x, h] of [[55, 9], [60, 8]]) { g.limb(x + ox, 43 + oy, x + 1 + ox, 43 - h + oy - eyeUp, .9, CRAB); g.ell(x + 1 + ox, 42 - h + oy - eyeUp, 1.6, 1.6, ['#a88a10', '#ffe14a', '#fff8c0']); g.set(x + 2 + ox, 42 - h + oy - eyeUp, '#1a1010'); }
  // 電鋸：馬達外殼＋鋸條＋鏈齒（每格鏈齒錯位，看起來在轉）
  const chainsaw = (x, y, len, ang, back, rev) => {
    const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux, T = back ? 0 : 1;
    g.limb(x - 7 * ux, y - 7 * uy, x, y, back ? 2 : 2.6, CRAB); // 手臂
    g.ell(x + ux * 2, y + uy * 2, back ? 3.4 : 4.4, back ? 2.8 : 3.6, MOTOR); g.set(x + ux * 2 - vx * 2, y + uy * 2 - vy * 2, '#2a1508');
    g.limb(x + ux * 5, y + uy * 5, x + ux * len, y + uy * len, back ? 1.6 : 2.1, BAR);
    for (let k = 6; k <= len; k += 1) { if ((k + rev) % 2) continue; g.set(x + ux * k + vx * (back ? 2 : 2.6), y + uy * k + vy * (back ? 2 : 2.6), TOOTH); g.set(x + ux * k - vx * (back ? 2 : 2.6), y + uy * k - vy * (back ? 2 : 2.6), TOOTH); }
    g.ell(x + ux * len, y + uy * len, back ? 1.6 : 2.1, back ? 1.6 : 2.1, BAR);
    if (!back && (atk === 1 || atk === 2)) for (let k = 0; k < 6; k++) g.set(x + ux * (len + 2 + k % 3) + vx * (k - 3), y + uy * (len + 2 + k % 3) + vy * (k - 3), k % 2 ? '#ffd23f' : '#ff8f1f');
    return T;
  };
  const rev = f % 2, raise = atk === 0 ? -.7 : atk === 1 ? .05 : atk === 2 ? .12 : -.25;
  chainsaw(60 + ox, 52 + oy, 15, atk >= 0 ? raise + .3 : .2 + (pose === 'idle' ? f * .05 : 0), true, rev + 1);
  chainsaw(61 + ox, 41 + oy, atk === 1 || atk === 2 ? 18 : 16, atk >= 0 ? raise : -.25 - (pose === 'walk' ? f * .1 : 0), false, rev);
  // 骨殼層次、顱頂角刺與裂隙陰影；紅黑蟹身從顱骨下探出
  g.ell(25+ox,19+oy,13,5,[BONED,BONE[1],BONE[2]]);g.ell(18+ox,29+oy,5,8,[BONED,BONE[0],BONE[1]]);
  for(const [x,y] of [[18,12],[28,7],[38,13],[12,22],[31,17]]){g.poly([[x+ox,y+oy],[x+3+ox,y-7+oy],[x+5+ox,y+oy]],BONE[2]);g.line(x+3+ox,y-5+oy,x+4+ox,y-1+oy,BONED);}
  g.line(23+ox,19+oy,31+ox,25+oy,BONED);g.line(31+ox,25+oy,27+ox,32+oy,BONE[0]);g.line(19+ox,35+oy,30+ox,39+oy,BONED);
  g.ell(55+ox,48+oy,5,3,[CRAB[0],CRAB[1],CRAB[2]]);for(let k=0;k<4;k++){g.set(52+k*3+ox,45+oy,CRAB[2]);g.set(53+k*3+ox,49+oy,CRAB[0]);}
  if(atk===3){g.set(76,24,'#baff57');g.set(73,27,'#baff57');}
  // 邪靈：眼窩冒出綠色鬼火
  for (let k = 0; k < 5; k++) { const dy = (k + f) % 3; g.set(36 + k * 3 + ox, 18 - dy - k + oy, k % 2 ? GLOW : GLOWD); }
  if (pose === 'hurt' && f) for (let k = 0; k < 7; k++) g.set(14 + k * 6 + ox, 20 + (k % 3) * 6, '#ffffff');
});

const js = `// 第 133 輪：凱莫堡周邊三王精修（程式產生的 Boss 卡風格像素圖，80×64 調色盤索引；idle/walk/attack/hurt）\n//   屍鬼怨靈集成 kcCorpseSpider（西：結冰的學院墓園）、雙頭狼人 kcTwinWolf（東：狼嚎雪松林）、邪靈寄居蟹 kcSkullCrab（南：冰湖廢村）\n//   產生器：node tools/gen-kaer-field-bosses.js js/kaer-field-boss-pixels.js（改圖改產生器，不要手改這個檔）\nwindow.G=window.G||{};(function(G){G.BOSS_ANIMATIONS=G.BOSS_ANIMATIONS||{};Object.assign(G.BOSS_ANIMATIONS,${JSON.stringify(out)});})(window.G);\n`;
fs.writeFileSync(process.argv[2], js);
