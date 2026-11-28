// 像素美術：全部用程式在 canvas 上畫（不用外部圖片）
window.G = window.G || {};
(function () {
const D = G.D, A = G.A = {};
const cache = {};
A.cv = function (w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
A.px = px;
// 顏色加深（k<0）／變淡（k>0）
A.shade = function (hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
  if (k < 0) { r *= 1 + k; gg *= 1 + k; b *= 1 + k; } else { r += (255 - r) * k; gg += (255 - gg) * k; b += (255 - b) * k; }
  return '#' + [r, gg, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
};
const sh = A.shade;
// 幫不透明像素外圍加 1px 描邊
A.outline = function (c, color) {
  const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data;
  const solid = i => d[i * 4 + 3] > 40, add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (solid(i)) continue;
    if ((x > 0 && solid(i - 1)) || (x < w - 1 && solid(i + 1)) || (y > 0 && solid(i - w)) || (y < h - 1 && solid(i + w))) add.push(i);
  }
  const n = parseInt(color.slice(1), 16);
  for (const i of add) { d[i * 4] = n >> 16; d[i * 4 + 1] = (n >> 8) & 255; d[i * 4 + 2] = n & 255; d[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); return c;
};
A.flip = function (src) { const c = A.cv(src.width, src.height), g = c.getContext('2d'); g.translate(src.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0); return c; };
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
A.hash = hash;

// ── 盔甲格子裡的貓狗（每格 16 像素）──────────────────────────────────
// 照用戶的手繪指示：頭和尾巴「固定大小」、頭永遠正立不跟著轉；凹姿勢時只有身體沿著格子延伸（直線＋直角轉彎）。
// 畫風照參考圖：黑色粗描邊、奶油色肚子、白腳掌、腮紅、方塊眼睛。
A.CELL = 16;
const OUTL = '#2b1d1a';
// 每種貓狗的頭（ear 耳朵、face 臉部花紋、eye 眼睛顏色）和尾巴（tail）樣式
const PET_STYLE = {
  kitten:   { ear: 'cat', face: 'plain', tail: 'cat' },
  siam:     { ear: 'cat', face: 'point', tail: 'cat', darkTail: true, darkLeg: true, eye: '#5ab0ff' },
  pug:      { ear: 'flop', face: 'pug', tail: 'curl' },
  shiba:    { ear: 'dog', face: 'shiba', tail: 'curl', tip: true },
  loaf:     { ear: 'cat', face: 'tabby', tail: 'cat', ringTail: true },
  dachs:    { ear: 'flop', face: 'plain', tail: 'thin' },
  calico:   { ear: 'cat', face: 'calico', tail: 'cat', ringTail: true },
  corgi:    { ear: 'dog', face: 'shiba', tail: 'stub' },
  blackcat: { ear: 'cat', face: 'plain', tail: 'cat', eye: '#ffd54f' },
  husky:    { ear: 'dog', face: 'husky', tail: 'curl', tip: true, eye: '#5ab0ff' },
  golden:   { ear: 'flop', face: 'plain', tail: 'feather', tip: true },
  persian:  { ear: 'cat', face: 'plain', tail: 'fluff' },
  tabby:    { ear: 'cat', face: 'tabby', tail: 'cat', ringTail: true },
  pyr:      { ear: 'flop', face: 'plain', tail: 'feather' },
};
A.PET_STYLE = PET_STYLE;
// 頭：16×16（含耳朵），永遠正立
A.petHead = function (sp) {
  const key = 'phead' + sp; if (cache[key]) return cache[key];
  const P = D.PETS[sp], L = P.look, st = PET_STYLE[sp] || P.style || { ear: 'cat', face: 'plain' };
  const c = A.cv(16, 16), g = c.getContext('2d'), F = L.fur, Dk = L.dark, B = L.belly;
  const p = (x, y, w, h, col) => px(g, x, y, w, h, col);
  // 耳朵（尖耳）
  const earCol = st.face === 'point' || st.face === 'pug' ? Dk : st.face === 'calico' ? null : F;
  if (st.ear === 'cat' || st.ear === 'dog') {
    const rows = st.ear === 'cat' ? [[2, 2], [2, 3], [2, 4], [2, 5]] : [[2, 3], [2, 4], [2, 5], [2, 5]];
    rows.forEach(([x, w], i) => { const y = 1 + i; p(x, y, w, 1, earCol || '#4a4a4a'); p(16 - x - w, y, w, 1, earCol || L.dark); });
    const inner = st.ear === 'cat' ? '#ffb3c6' : B;
    p(3, 3, 1, 2, inner); p(4, 4, 1, 1, inner); p(12, 3, 1, 2, inner); p(11, 4, 1, 1, inner);
  }
  // 臉
  p(1, 5, 14, 10, F); p(2, 15, 12, 1, F); p(2, 4, 12, 1, F);
  if (st.face === 'calico') { p(1, 4, 6, 5, '#4a4a4a'); p(2, 4, 5, 1, '#4a4a4a'); p(10, 4, 5, 4, Dk); p(1, 5, 14, 0, F); }
  if (st.face === 'jack') { p(1, 4, 5, 7, Dk); p(2, 4, 4, 1, Dk); p(11, 4, 4, 5, Dk); p(7, 4, 2, 5, F); }
  if (st.face === 'tabby') { p(6, 4, 1, 3, Dk); p(9, 4, 1, 3, Dk); p(7, 4, 2, 1, Dk); p(1, 9, 2, 1, Dk); p(13, 9, 2, 1, Dk); p(1, 11, 2, 1, Dk); p(13, 11, 2, 1, Dk); }
  if (st.face === 'shiba') { p(2, 11, 12, 4, B); p(3, 15, 10, 1, B); p(1, 10, 3, 3, B); p(12, 10, 3, 3, B); p(4, 7, 2, 1, B); p(10, 7, 2, 1, B); }
  if (st.face === 'point') { p(4, 8, 8, 7, Dk); p(5, 15, 6, 1, Dk); p(3, 10, 1, 3, Dk); p(12, 10, 1, 3, Dk); }
  if (st.face === 'pug') { p(4, 10, 8, 5, Dk); p(5, 15, 6, 1, Dk); }
  if (st.face === 'husky') { p(1, 4, 14, 5, F); p(2, 9, 12, 6, B); p(7, 4, 2, 6, B); p(3, 15, 10, 1, B); p(1, 9, 2, 2, F); p(13, 9, 2, 2, F); }
  if (st.face === 'plain' && P.kind === 'dog') { p(4, 11, 8, 4, B); p(5, 15, 6, 1, B); }
  // 垂耳（畫在臉上面）
  if (st.ear === 'flop') { const ec = sh(Dk, -0.05); p(1, 4, 3, 8, ec); p(12, 4, 3, 8, ec); p(1, 4, 3, 1, sh(ec, 0.2)); p(12, 4, 3, 1, sh(ec, 0.2)); }
  // 眼睛、腮紅、鼻子、嘴
  const eye = st.eye || '#1b1416';
  p(4, 9, 2, 2, eye); p(10, 9, 2, 2, eye);
  if (st.eye) { p(5, 9, 1, 2, '#1b1416'); p(11, 9, 1, 2, '#1b1416'); }
  p(2, 11, 2, 1, '#ff9eb5'); p(12, 11, 2, 1, '#ff9eb5');
  const nose = P.kind === 'cat' ? (st.face === 'point' ? '#1b1416' : '#4a2a2a') : '#1b1416';
  p(7, 11, 2, 1, nose);
  const mouth = st.face === 'point' || st.face === 'pug' || sp === 'blackcat' ? '#e0d0d0' : '#4a2a2a';
  p(6, 12, 1, 1, mouth); p(9, 12, 1, 1, mouth); p(7, 13, 2, 1, mouth);
  if (P.kind === 'dog') p(7, 13, 2, 1, '#ff6f8e');
  A.outline(c, OUTL);
  return (cache[key] = c);
};
// 尾巴路徑（基準方向：往右長、往上翹），單位像素；th 粗細
const TAIL = {
  cat:     { th: 3, pts: [[0, 0], [5, 0], [7, -2], [7, -6], [5, -7], [4, -6]] },
  curl:    { th: 4, pts: [[0, 0], [4, 0], [6, -2], [6, -5], [3, -6], [2, -4]] },
  thin:    { th: 3, pts: [[0, 0], [6, 0], [7, -5]] },
  stub:    { th: 4, pts: [[0, 0], [3, 0], [4, -2]] },
  feather: { th: 4, pts: [[0, 0], [6, -1], [8, -5]] },
  fluff:   { th: 5, pts: [[0, 0], [5, -1], [7, -4]] },
};
A.pet = function (sp, r) {
  const key = 'pet' + sp + r; if (cache[key]) return cache[key];
  const P = D.PETS[sp], L = P.look, st = PET_STYLE[sp] || P.style || {}, R = G.K.rot(sp, r), C = A.CELL, W = R.w * C, H = R.h * C;
  if (A.isBlock(R)) return (cache[key] = petBlock(sp, R));
  const has = {}; R.cells.forEach(c => { has[c.x + ',' + c.y] = c.role; });
  const nb = (c, dx, dy) => has[(c.x + dx) + ',' + (c.y + dy)];
  const m = new Uint8Array(W * H); // 1 身體 2 尾巴 4 腳掌
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = v; };
  const fill = (x0, y0, w, h, v = 1) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && y >= 0 && x < W && y < H && !m[y * W + x]) m[y * W + x] = v; };
  const I = 2; // 身體離格子邊的距離（身體寬 12）
  const tails = [], paws = [];
  for (const c of R.cells) {
    const ox = c.x * C, oy = c.y * C, up = nb(c, 0, -1), dn = nb(c, 0, 1), lf = nb(c, -1, 0), rt = nb(c, 1, 0);
    if (c.role === 'T') {
      const d = rt ? [1, 0] : lf ? [-1, 0] : dn ? [0, 1] : [0, -1]; // 指向身體
      if (d[0] === 1) fill(ox + 8, oy + I, 8, C - 2 * I); if (d[0] === -1) fill(ox, oy + I, 8, C - 2 * I);
      if (d[1] === 1) fill(ox + I, oy + 8, C - 2 * I, 8); if (d[1] === -1) fill(ox + I, oy, C - 2 * I, 8);
      tails.push({ c, d });
      continue;
    }
    // 腳那一格：身體在沒有鄰居的那一邊縮短，留位置給兩條短腿
    const free = c.role === 'L' ? (!dn ? 'd' : !lf ? 'l' : !rt ? 'r' : !up ? 'u' : null) : null, LEG = 6;
    const x0 = lf ? ox : ox + (free === 'l' ? LEG : I), x1 = rt ? ox + C : ox + C - (free === 'r' ? LEG : I);
    const y0 = up ? oy : oy + (free === 'u' ? LEG : I), y1 = dn ? oy + C : oy + C - (free === 'd' ? LEG : I);
    fill(x0, y0, x1 - x0, y1 - y0);
    if (!up && !lf) set(x0, y0, 0); if (!up && !rt) set(x1 - 1, y0, 0); if (!dn && !lf) set(x0, y1 - 1, 0); if (!dn && !rt) set(x1 - 1, y1 - 1, 0);
    if (free) paws.push({ c, free });
  }
  // 腳掌：從身體邊緣冒出來
  for (const { c, free } of paws) {
    const ox = c.x * C, oy = c.y * C;
    // 兩條短腿（5＝腿、4＝白腳掌），寬 4、長 6，最外 2 格是腳掌
    const leg = (x, y, w, h, pawAt) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) set(xx, yy, pawAt(xx, yy) ? 4 : 5); };
    if (free === 'd') for (const lx of [2, 9]) leg(ox + lx, oy + C - 7, 5, 7, (x, y) => y >= oy + C - 4);
    if (free === 'u') for (const lx of [2, 9]) leg(ox + lx, oy, 5, 7, (x, y) => y < oy + 4);
    if (free === 'l') for (const ly of [2, 9]) leg(ox, oy + ly, 7, 5, (x, y) => x < ox + 4);
    if (free === 'r') for (const ly of [2, 9]) leg(ox + C - 7, oy + ly, 7, 5, (x, y) => x >= ox + C - 4);
  }
  // 尾巴：固定大小，從身體末端往外長、往上翹
  const tailPx = [];
  for (const { c, d } of tails) {
    const ox = c.x * C, oy = c.y * C, out = [-d[0], -d[1]], perp = out[1] === 0 ? [0, -1] : [out[1] > 0 ? 1 : -1, 0];
    const bx = out[0] === 1 ? ox + 7 : out[0] === -1 ? ox + 8 : ox + 8, by = out[1] === 1 ? oy + 7 : out[1] === -1 ? oy + 8 : oy + 7;
    const T = TAIL[st.tail] || TAIL.cat, pts = T.pts.map(([a, b]) => [bx + out[0] * a + perp[0] * -b, by + out[1] * a + perp[1] * -b]);
    const flipX = out[0] === -1; // 往左長時尾巴還是往上翹
    let k = 0;
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, ay] = pts[s], [ex, ey] = pts[s + 1], n = Math.max(Math.abs(ex - ax), Math.abs(ey - ay)) || 1;
      for (let i = 0; i <= n; i++, k++) {
        const x = Math.round(ax + (ex - ax) * i / n), y = Math.round(ay + (ey - ay) * i / n), h = T.th >> 1;
        for (let yy = y - h; yy < y - h + T.th; yy++) for (let xx = x - h; xx < x - h + T.th; xx++) {
          if (xx < ox || yy < oy || xx >= ox + C || yy >= oy + C) continue;
          if (!m[yy * W + xx]) { set(xx, yy, 2); tailPx.push([xx, yy, k]); }
        }
      }
    }
    void flipX;
  }
  // 上色
  const c = A.cv(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const O = rgb(OUTL), fur = rgb(L.fur), dark = rgb(L.dark), belly = rgb(L.belly), hi = rgb(sh(L.fur, 0.3)), grey = rgb('#4a4a4a'), white = rgb('#fffaf0');
  const put = (i, col) => { d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255; };
  const tailK = {}; for (const [x, y, k] of tailPx) tailK[y * W + x] = k;
  const tailLen = tailPx.length ? Math.max(...tailPx.map(t => t[2])) : 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, v = m[i]; if (!v) continue;
    const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1 || !m[i - 1] || !m[i + 1] || !m[i - W] || !m[i + W];
    if (edge) { put(i, O); continue; }
    const cx = Math.floor(x / C), cy = Math.floor(y / C), role = has[cx + ',' + cy], lx = x % C, ly = y % C;
    const cell = { x: cx, y: cy }, horiz = nb(cell, -1, 0) || nb(cell, 1, 0), vert = nb(cell, 0, -1) || nb(cell, 0, 1);
    let col = fur;
    if (v === 4) col = st.darkLeg ? dark : sp === 'blackcat' ? sh2(fur) : white;
    else if (v === 5) col = st.darkLeg ? dark : L.pat === 'calico' ? fur : L.pat === 'tabby' && (x + y) % 4 === 0 ? dark : fur;
    else if (v === 2) {
      const k = tailK[i] || 0;
      col = st.darkTail ? dark : st.ringTail && (k % 4 < 2) ? dark : st.tip && k > tailLen * 0.7 ? white : fur;
      if (sp === 'calico') col = k % 4 < 2 ? rgb('#ff9800') : white;
    } else {
      // 身體花紋
      const bottomFree = !nb(cell, 0, 1);
      if (L.pat === 'calico') { const n = hash(Math.floor(x / 6), Math.floor(y / 6), 11); col = n < 0.28 ? rgb('#ff9800') : n < 0.42 ? grey : fur; }
      else if (L.pat === 'patch') { if (hash(Math.floor(x / 7), Math.floor(y / 6), 13) < 0.33) col = dark; }
      else if (L.pat === 'tabby') { const s = horiz && !vert ? (x % 4 === 0 && ly < 9) : vert && !horiz ? (y % 4 === 0 && lx > 3 && lx < 13) : false; if (s) col = dark; }
      if ((L.pat === 'tux' || sp === 'husky' || P.kind === 'dog' && L.pat === 'plain' && sp !== 'dachs') && bottomFree && ly >= C - I - 4 && role !== 'H') col = belly;
      if (st.darkLeg && role === 'L') col = dark;
      if (sp === 'dachs' && bottomFree && ly >= C - I - 3) col = belly;
      if (col === fur && m[i - W - W] === 0) col = hi; // 上緣亮邊
    }
    put(i, col);
  }
  g.putImageData(im, 0, 0);
  // 腳趾（白腳掌中間一條縫）
  for (const { c: cl, free } of paws) {
    const ox = cl.x * C, oy = cl.y * C, t2 = (x, y) => px(g, x, y, 1, 1, OUTL);
    if (free === 'd') for (const lx of [2, 9]) t2(ox + lx + 2, oy + C - 2);
    if (free === 'u') for (const lx of [2, 9]) t2(ox + lx + 2, oy + 1);
    if (free === 'l') for (const ly of [2, 9]) t2(ox + 1, oy + ly + 2);
    if (free === 'r') for (const ly of [2, 9]) t2(ox + C - 2, oy + ly + 2);
  }
  // 頭：固定 16×16，永遠正立
  for (const cl of R.cells) if (cl.role === 'H') g.drawImage(A.petHead(sp), cl.x * C, cl.y * C);
  return (cache[key] = c);
};
// 整塊方形的版型（麵包、乖乖坐好、大隻站立…）：畫成「一整隻」正常姿勢，不照格子拆成好幾段身體
//   頭在 H 那一格、永遠正立；橫的長方形＝四隻腳站著，方形／直的＝坐著（前腳收在臉下面）
//   頭在下排（轉過來）＝趴著睡；貓的尾巴繞在身體下緣，狗的尾巴從背後翹起來
A.isBlock = function (R) { return R.cells.length >= 4 && R.cells.length === R.w * R.h && R.w > 1 && R.h > 1; };
function petBlock(sp, R) {
  const P = D.PETS[sp], L = P.look, st = PET_STYLE[sp] || P.style || {}, C = A.CELL, W = R.w * C, H = R.h * C;
  const h = R.cells.find(c => c.role === 'H'), hx = h.x, top = h.y === 0;
  const tailRight = hx * C + 8 <= W / 2, sgn = tailRight ? 1 : -1;
  const standing = top && R.w > R.h, upTail = top && (P.kind === 'dog' || standing), legH = standing ? 6 : 0;
  const m = new Uint8Array(W * H); // 1 身體 2 尾巴 4 腳掌 5 腿
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = v; };
  // 身體：圓角長方形（狗的尾巴要翹起來，背後留 5 像素）
  const bx0 = 1 + (upTail && !tailRight ? 5 : 0), bx1 = W - 2 - (upTail && tailRight ? 5 : 0);
  const by0 = top ? 5 : 2, by1 = top ? H - 4 - legH : H - 2, rad = Math.min(7, (by1 - by0) >> 1);
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
    const dx = x < bx0 + rad ? bx0 + rad - x : x > bx1 - rad ? x - (bx1 - rad) : 0, dy = y < by0 + rad ? by0 + rad - y : y > by1 - rad ? y - (by1 - rad) : 0;
    if (dx * dx + dy * dy <= rad * rad + 2) set(x, y, 1);
  }
  // 腳
  const toes = [];
  const leg = (x0, y0, y1, pawRows) => { for (let y = y0; y <= y1; y++) for (let x = x0; x < x0 + 5; x++) set(x, y, y > y1 - pawRows ? 4 : 5); toes.push([x0 + 2, y1 - 1]); };
  if (standing) {
    const front = hx * C, back = tailRight ? bx1 - 13 : bx0 + 1;
    for (const x0 of [front + 2, front + 9, back, back + 7]) leg(Math.max(bx0 + 1, Math.min(bx1 - 5, x0)), by1 - 2, H - 2, 3);
  } else if (top) for (const lx of [3, 9]) leg(hx * C + lx, by1 - 2, by1 + 2, 5);
  // 尾巴
  const tailK = {}; let k = 0;
  const path = (pts, th) => {
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, ay] = pts[s], [ex, ey] = pts[s + 1], n = Math.max(Math.abs(ex - ax), Math.abs(ey - ay)) || 1;
      for (let i = 0; i <= n; i++, k++) {
        const x = Math.round(ax + (ex - ax) * i / n), y = Math.round(ay + (ey - ay) * i / n), o = th >> 1;
        for (let yy = y - o; yy < y - o + th; yy++) for (let xx = x - o; xx < x - o + th; xx++) {
          if (xx < 1 || yy < 1 || xx > W - 2 || yy > H - 2) continue;
          const q = yy * W + xx; if (upTail ? m[q] === 0 || m[q] === 1 : m[q] === 1) { if (m[q] !== 2) tailK[q] = k; m[q] = 2; }
        }
      }
    }
  };
  if (upTail) {
    const ex = tailRight ? bx1 : bx0, curl = st.tail === 'curl' || st.tail === 'cat';
    const pts = [[ex - sgn * 2, by0 + 7], [ex + sgn * 2, by0 + 3], [ex + sgn * 3, by0 - 1]];
    if (curl) pts.push([ex + sgn * 1, by0 - 3], [ex - sgn * 1, by0 - 2]);
    path(pts, st.tail === 'stub' ? 4 : st.tail === 'thin' ? 3 : 4);
    if (st.tail === 'stub') for (const q of Object.keys(tailK)) if (tailK[q] > 6) { m[q] = 0; delete tailK[q]; }
  } else {
    const cx = tailRight ? W - 5 : 3;
    path([[cx, Math.max(by0 + 9, by1 - 16)], [cx, by1 - 4], [cx - sgn * 2, by1 - 2], [cx - sgn * 10, by1 - 2], [cx - sgn * 12, by1 - 4], [cx - sgn * 12, by1 - 7]], 4);
  }
  const tailLen = k;
  // 上色
  const c = A.cv(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const O = rgb(OUTL), fur = rgb(L.fur), dark = rgb(L.dark), belly = rgb(L.belly), hi = rgb(sh(L.fur, 0.3)), white = rgb('#fffaf0'), grey = rgb('#4a4a4a');
  const put = (i, col) => { d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255; };
  const darkPt = st.darkLeg || L.pat === 'point';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, v = m[i]; if (!v) continue;
    const ns = [m[i - 1], m[i + 1], m[i - W], m[i + W]];
    const body = n => n === 1 || n === 5;
    if (ns.some(n => !n) || (v === 2 && ns.some(body)) || (v === 4 && ns.some(n => n === 1))) { put(i, O); continue; }
    let col = fur;
    if (v === 4) col = darkPt ? dark : white;
    else if (v === 5) col = darkPt ? dark : fur;
    else if (v === 2) { const kk = tailK[i] || 0; col = st.darkTail || darkPt ? dark : (st.ringTail || L.pat === 'tabby' && P.kind === 'cat') && kk % 6 < 3 ? dark : st.tip && kk > tailLen * 0.7 ? white : fur; if (L.pat === 'calico') col = kk % 6 < 3 ? rgb('#ff9800') : white; }
    else {
      const ly = y - by0, underHead = Math.abs(x - (hx * C + 8)) < 7;
      if (L.pat === 'calico') { const n = hash(Math.floor(x / 6), Math.floor(y / 6), 11); col = n < 0.28 ? rgb('#ff9800') : n < 0.42 ? grey : fur; }
      if (L.pat === 'patch') { const n = hash(Math.floor(x / 7), Math.floor(y / 6), 13); if (n < 0.33) col = dark; }
      if (L.pat === 'tabby' && ly >= 2 && ly < 8 && x % 5 === 0 && !underHead) col = dark;          // 背上的條紋
      if (top && ly >= by1 - by0 - 7 && underHead && L.pat !== 'calico') col = belly;              // 胸口
      if (L.pat === 'tux' && y >= by1 - 4) col = belly;                                             // 白肚子
      if (col === fur && m[i - W - W] === 0) col = hi;
    }
    put(i, col);
  }
  g.putImageData(im, 0, 0);
  for (const [x, y] of toes) px(g, x, y, 1, 2, OUTL); // 腳趾縫
  g.drawImage(A.petHead(sp), hx * C, h.y * C);
  return c;
}
function sh2(col) { return col.map(v => Math.min(255, v + 40)); }

// ── 騎士（村莊裡走路用，24×34，面向右）─────────────────────────────
// look：{body, trim, ears, tail, plume, tabard}；human＝人類對手（沒有耳朵尾巴）
// ── 騎士紙娃娃 ──────────────────────────────────────────────────────
// ImageGen 的騎士圖（48×40）依顏色分區：1 盔甲鋼鐵 2 罩衫（身體）3 胸口 logo 4 頭頂羽飾 5 披風
//   每一區用「亮度比例」換成玩家選的顏色，保留原圖的明暗；logo 可以換圖案；頭頂加頭飾
const KR = {};
function knightRegions(kind) {
  if (KR[kind]) return KR[kind];
  const W = 48, H = 40, d = Uint8ClampedArray.from(atob(G.KNIGHT_PIXELS[kind]), ch => ch.charCodeAt(0));
  const lab = new Uint8Array(W * H), raw = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if (!d[i * 4 + 3]) continue;
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (r > g + 50 && r > b + 20 && r > 90) raw[i] = 4;                       // 紅（羽飾或披風）
    else if (b > r + 35 && b > g + 15 && b > 90) raw[i] = 2;                  // 藍色罩衫
    else if (r > 200 && g > 170 && r > b + 25 && r - g < 45) raw[i] = 3;      // 米色（logo 或盾牌十字）
    else if (mx - mn < 40 && mx > 70 && b >= r) raw[i] = 1;                    // 鋼鐵
  }
  // 連通區塊
  const comps = t => { const seen = new Uint8Array(W * H), out = [];
    for (let i = 0; i < W * H; i++) { if (raw[i] !== t || seen[i]) continue; const st = [i], px_ = []; seen[i] = 1;
      while (st.length) { const j = st.pop(); px_.push(j); const x = j % W, y = (j / W) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const q = yy * W + xx; if (raw[q] === t && !seen[q]) { seen[q] = 1; st.push(q); } } }
      const xs = px_.map(j => j % W), ys = px_.map(j => (j / W) | 0);
      out.push({ px: px_, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }); }
    return out; };
  for (let i = 0; i < W * H; i++) if (raw[i] === 1 || raw[i] === 2) lab[i] = raw[i];
  const reds = comps(4).filter(c => c.px.length >= 5);
  const plume = kind === 'down' ? reds.reduce((a, c) => (c.x1 > a.x1 ? c : a), reds[0]) : reds.reduce((a, c) => (c.y0 < a.y0 ? c : a), reds[0]);
  for (const c of reds) for (const j of c.px) lab[j] = c === plume ? 4 : 5;
  // logo：貼著藍色罩衫的米色區塊（盾牌上的十字不算）
  let logo = null;
  for (const c of comps(3)) {
    const near = c.px.some(j => [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1].some(o => raw[j + o] === 2));
    if (near && c.px.length >= 3 && (!logo || c.px.length > logo.px.length)) logo = c;
  }
  if (logo) for (const j of logo.px) lab[j] = 3;
  // 各區平均亮度
  const lum = i => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11, sum = [0, 0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < W * H; i++) if (lab[i]) { sum[lab[i]] += lum(i); n[lab[i]]++; }
  const ref = sum.map((v, k) => (n[k] ? v / n[k] : 128));
  // 頭的位置（頭飾用）：羽飾下面那幾列的頭盔寬度
  let head = null;
  if (plume && kind !== 'down') {
    const yy = plume.y1 + 4; let x0 = 99, x1 = -1;
    for (let x = 0; x < W; x++) { const i = yy * W + x; if (d[i * 4 + 3] && lab[i] !== 5) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } }
    head = { x0, x1, top: plume.y1 + 1, ptop: plume.y0, cx: (x0 + x1) >> 1 };
  }
  const lc = logo ? { x: Math.round(logo.px.reduce((a, j) => a + j % W, 0) / logo.px.length), y: Math.round(logo.px.reduce((a, j) => a + ((j / W) | 0), 0) / logo.px.length) } : null;
  // 原圖內建的小盾牌（最大塊的棕色＋米色十字）：換成玩家裝備的新盾牌貼圖
  let shield = null;
  { const sl = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) { if (!d[i * 4 + 3]) continue; const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      if (r > g + 8 && g > b + 8 && Math.max(r, g, b) < 215 && !(r > g + 50)) sl[i] = 1; else if (raw[i] === 3 && lab[i] !== 3) sl[i] = 2; }
    const seen = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) { if (!sl[i] || seen[i]) continue; const st = [i], px_ = []; seen[i] = 1; let nw = 0;
      while (st.length) { const j = st.pop(); px_.push(j); if (sl[j] === 1) nw++; const x = j % W, y = (j / W) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const q = yy * W + xx; if (sl[q] && !seen[q]) { seen[q] = 1; st.push(q); } } }
      if (nw >= 12 && (!shield || px_.length > shield.px.length)) { const xs = px_.map(j => j % W), ys = px_.map(j => (j / W) | 0); shield = { px: px_, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; } } }
  return (KR[kind] = { d, lab, ref, head, lc, shield });
}
// logo 圖案（x＝上色）
const LOGO_PX = {
  paw:   ['.x.x.', 'x...x', '.xxx.', '.xxx.'],
  heart: ['xx.xx', 'xxxxx', '.xxx.', '..x..'],
  star:  ['..x..', 'xxxxx', '.xxx.', '.x.x.'],
  crown: ['x.x.x', 'xxxxx', 'xxxxx'],
  fish:  ['.xx.x', 'xxxxx', '.xx.x'],
  bone:  ['x...x', '.xxx.', 'x...x'],
};
// 頭飾（o 描邊、a 主色、b 內側、k 深色）；左右成對的只畫左邊，右邊鏡像
const HAT_PX = {
  cat:   { pair: true, at: 'top', col: { a: '#fafafa', b: '#ffb3c6' }, px: ['..o..', '.oao.', '.obo.', 'oabao', 'oaaao'] },
  dog:   { pair: true, at: 'side', col: { a: '#a1662f', b: '#7a4a20' }, px: ['ooo.', 'oaao', 'oabo', 'oabo', 'oaao', '.oo.'] },
  fox:   { pair: true, at: 'top', col: { a: '#ff8a3d', b: '#fff3e0', k: '#3b2a24' }, px: ['...o...', '..oko..', '..oao..', '.oabao.', '.oabao.', 'oaabaao', 'oaaaaao'] },
  bunny: { pair: true, at: 'top', col: { a: '#ffffff', b: '#ffb3c6' }, px: ['.oo.', 'oabo', 'oabo', 'oabo', 'oabo', 'oabo', 'oabo', 'oaao', 'oaao'] },
  ram:   { pair: true, at: 'side', col: { a: '#efe2c4', b: '#b89f7a' }, px: ['.oooo.', 'oaaaao', 'oaobbo', 'oaoaao', '.oaao.', '..oo..'] },
  devil: { pair: true, at: 'top', col: { a: '#c62842', b: '#7d1428' }, px: ['o...', 'ao..', 'bao.', 'baao', '.bao'] },
  // 天使環：橢圓形、離頭高一點（在 A.knight 裁切後才畫，畫布上方多留空間）
  halo:  { pair: false, at: 'halo', col: { a: '#ffe066', b: '#fff6c2' }, px: ['...oooooooo...', '.ooaabbbbaaoo.', 'oab........bao', '.ooaabbbbaaoo.', '...oooooooo...'] },
  lich:  { pair: false, at: 'crown', col: { a: '#4a4458', b: '#7e57c2', g: '#76ff03', c: '#d7ccc8' }, px: ['.o...o...o.', 'oco.ogo.oco', 'oaaoaaaoaao', 'obbbbgbbbbo', 'oaaaaaaaaao', '.ooooooooo.'] },
  bull:  { pair: true, at: 'bigside', col: { a: '#c62828', b: '#7f0000', c: '#ff8a80' }, px: ['...o......', '...oo.....', '...oco....', '...oaco...', '...oaco...', '...obaao..', '...obaaao.', '...obbaaco', '....obbbao', '.....ooooo'] },
  frog:  { pair: true, at: 'frog', col: { a: '#ffffff', k: '#111111', g: '#43a047' }, px: ['.ggg.', 'gaaag', 'gakag', 'gaaag', '.ggg.'] },
  skullCrown: { at:'crown', col:{a:'#cdaa66',b:'#73502e',w:'#f5ead7',k:'#403542'}, px:['.o....ooo....o.', 'oao..owwwo..oao', 'oaaoowkwkwooaao', 'obaaowwwwoaaabo', 'obaaaokwkoaaabo', 'oaaaaaaaaaaaaao', '.ooooooooooooo.'] },
  longDevil: { at:'extended', col:{a:'#e73d51',b:'#8f1631',c:'#ff9a8c'}, px:['..o..','..ao.','..co.','..bao','..bao','.obco','.obco','.oaco','.obao','.obaco','obbaoo','obbaoo','.oooo.'].map(row=>row.padEnd(6,'.')) },
  cloudHat: { at:'halo', col:{a:'#f7fbff',b:'#a9c3dd',c:'#e0edf7'}, px:['......ooo.......','...oooaaaooo....','..oaaaaaaaaaoo..','.oaaacaaaaaaaao.','oaccaaaccccacaao','obccccccccccccbo','.oobbbbbbbbbboo.','...oooooooooo...'] },
  goldLaurel: { at:'crown', col:{a:'#efae42',b:'#a06325',c:'#ffe9a1'}, px:['.o...........o.','oco.........oco','oaoo.......ooao','.obao.....oabo.','..oao.....oao..','...obo...obo...','....oaboaoo....','.....ooooo.....'] },
  doubleHalo: { at: 'halo', col: { a: '#ffe184', b: '#fff8d7' }, px: ['...oobbbbbboo...', '..oba......abo..', '...oobaaaaaoo...', '................', '...oobbbbbboo...', '.obba......abbo.', 'oba..........abo', '.oaabaaaaaabbao.', '...oooooooooo...'] },
  berserker: { at: 'bigside', col: { a: '#d1aa76', b: '#79524c', c: '#fbe7bb', k: '#aa4d3d' }, px: ['...o......', '...oo.....', '...oco....', '...oaco...', '...oaco...', '...obaao..', '...obaaao.', '...okbaaco', '....okbbao', '.....ooooo'] },
  foxHead: { at: 'hood', col: { a: '#e98140', b: '#754f52', c: '#fff1d8', k: '#372938' }, px: ['.oo...........oo.', '.obao.......oabo.', '.obaao.....oaabo.', '.oaaaoooooaaaoo..', 'oaaaaaaaaaaaaaao.', 'oaacaaaaaaaaacaao', 'occcakaaaaakaccco', '.occcccckcccccco.', '..occcccccccco...', '....ooooooooo....'] },
  dogHead: { at: 'hood', col: { a: '#ce9763', b: '#916043', c: '#ffe5ba', k: '#3b2b30', d: '#eaa0a0' }, px: ['....ooooooooo....', '..ooaaaaaaaaaoo..', '.obaacccccaaaboo.', 'obbaaccccccaaabbo', 'obbaaccccccaaabbo', 'obbaakcccckaaabbo', '.obaaacccccaaabo.', '.ooaccckbcccaoo..', '...oacccdcccao...', '....ooooooooo....'] },
  catHead: { at: 'hood', col: { a: '#e7d5ce', b: '#ee9ea9', c: '#fff0e7', k: '#40313b' }, px: ['..oo.........oo..', '.oaao.......oaao.', '.obaaaooooaaabao.', '.oaaaaccccaaaaoo.', 'oaaaacccccccaaaao', 'oaaccccccccccaaco', 'oaacckcccckcccaao', 'oaabcccccccccbaao', '.oaaccckbcccaaoo.', '..ooacckkccaooo..', '....ooooooooo....'] },
};
function drawSprite(g, rows, col, x, y, flip) {
  const w = rows[0].length;
  rows.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch === '.') return; px(g, x + (flip ? w - 1 - xx : xx), y + yy, 1, 1, ch === 'o' ? '#1d2230' : col[ch] || col.a); }));
}
function drawHat(g, id, hd) {
  const H = HAT_PX[id]; if (!H || !hd) return;
  const w = H.px[0].length, h = H.px.length;
  if (H.at === 'halo' || H.at === 'extended') return; // 飄浮頭飾在有留白的輸出畫布繪製
  if (H.at === 'hood') { drawSprite(g, H.px, H.col, hd.cx - (w >> 1), Math.max(2, hd.top - 4), false); return; }
  if (H.at === 'crown') { drawSprite(g, H.px, H.col, hd.cx - (w >> 1), Math.max(0, hd.ptop - 1), false); return; }
  if (H.at === 'bigside') { const y = Math.max(0, hd.top - 4); drawSprite(g, H.px, H.col, hd.x0 - w + 3, y, false); drawSprite(g, H.px, H.col, hd.x1 - 2, y, true); return; }
  if (H.at === 'frog') { px(g, hd.x0 + 1, hd.top, hd.x1 - hd.x0 - 1, 2, '#66bb6a'); const y = Math.max(0, hd.top - 4); drawSprite(g, H.px, H.col, hd.x0 + 1, y, false); drawSprite(g, H.px, H.col, hd.x1 - w, y, true); return; }
  if (H.at === 'top') { const y = hd.top + 3 - h; drawSprite(g, H.px, H.col, hd.x0 + 1, y, false); drawSprite(g, H.px, H.col, hd.x1 - w, y, true); return; }
  const y = hd.top + 2; drawSprite(g, H.px, H.col, hd.x0 - w + 3, y, false); drawSprite(g, H.px, H.col, hd.x1 - 2, y, true);
}
A.LOGO_PX = LOGO_PX;
function bitmapPose(look, pose, frame, sword) {
  if(look.human||!G.KNIGHT_PIXELS)return null;
  const kind=pose==='walk'?(['walkA','idle','walkB','idle'][frame%4]):pose==='idle'&&frame%4===2?'breathe':
    ['attack','cast','down','charge'].includes(pose)?pose:'idle';
  const key='imagegen-knight'+kind+(pose==='block'?'B':'')+JSON.stringify(look)+(sword||'');
  if(cache[key])return cache[key];
  const c=A.cv(48,40), g=c.getContext('2d'), RG=knightRegions(kind);
  const data=Uint8ClampedArray.from(RG.d);
  const hood = HAT_PX[look.hat]?.at === 'hood';
  const rgb=hex=>{const n=parseInt(hex.slice(1),16);return [n>>16,n>>8&255,n&255];};
  const armor=rgb(look.body), shield=look.shield?rgb(look.shield):null, blade=sword?rgb(sword):null;
  const want={1:look.armorCol?rgb(look.armorCol):null,2:look.tabard?rgb(look.tabard):null,3:look.logoCol?rgb(look.logoCol):null,4:look.plume?rgb(look.plume):null,5:look.cape?rgb(look.cape):null};
  const relum=(i,t,ref)=>{const l=(data[i]*.3+data[i+1]*.59+data[i+2]*.11)/ref;for(let k=0;k<3;k++)data[i+k]=Math.max(0,Math.min(255,Math.round(t[k]*(l<1?l:1+(l-1)*.8)+(l>1?(l-1)*60:0))));};
  for(let i=0;i<data.length;i+=4){
    if(!data[i+3])continue;
    const p=i/4, L=RG.lab[p], x=p%48, y=Math.floor(p/48);
    if (hood && L === 4 && kind !== 'down') { data[i+3] = 0; continue; }
    const [r,gg,b]=data.subarray(i,i+3);
    const steel=b>=r+4&&Math.abs(gg-b)<26&&gg>65&&Math.max(r,gg,b)-Math.min(r,gg,b)<63;
    const weapon=blade&&steel&&((kind==='attack'&&x>=29&&y>=20&&y<=26)||(kind==='cast'&&x>=28&&y<=18));
    const plate=shield&&r>gg+5&&gg>b+10&&r<210&&y>=22&&y<=36&&
      (kind==='attack'||kind==='charge'?x<17:kind==='cast'?x<20:kind==='down'?x<20:x>26);
    if(weapon||plate){const tint=weapon?blade:shield,blend=weapon?.42:.5;for(let k=0;k<3;k++)data[i+k]=Math.round(data[i+k]*(1-blend)+tint[k]*blend);continue;}
    if(L===3&&look.logo&&look.logo!=="sun"){ if(want[2])for(let k=0;k<3;k++)data[i+k]=want[2][k]; else for(let k=0;k<3;k++)data[i+k]=[51,100,192][k]; continue; }
    if(L&&want[L]){relum(i,want[L],RG.ref[L]);continue;}
    if(steel){for(let k=0;k<3;k++)data[i+k]=Math.round(data[i+k]*.82+armor[k]*.18);}
  }
  if (look.swordId && kind === 'attack') {
    // The original horizontal blade starts immediately after the glove.
    for (let y = 24; y <= 27; y++) for (let x = 30; x < 48; x++) data[(y * 48 + x) * 4 + 3] = 0;
  }
  // 擦掉原圖的小盾牌（連外框），擦掉後在身體範圍內的洞補成深色，再把新盾牌貼上去
  const SB=RG.shield, newShield=SB&&(look.shieldId||look.noShield);
  if(newShield){
    const del=new Uint8Array(48*40);for(const j of SB.px)del[j]=1;
    for(let y=SB.y0-1;y<=SB.y1+1;y++)for(let x=SB.x0-1;x<=SB.x1+1;x++){const j=y*48+x;if(x<0||y<0||x>=48||y>=40||del[j]||!data[j*4+3])continue;
      const dk=data[j*4]+data[j*4+1]+data[j*4+2]<170;if(dk&&[-1,1,-48,48].some(o=>del[j+o]===1))del[j]=2;}
    for(let j=0;j<48*40;j++)if(del[j])data[j*4+3]=0;
    for(let y=SB.y0-1;y<=SB.y1+1;y++){let l=-1,r=-1;for(let x=0;x<48;x++)if(data[(y*48+x)*4+3]){if(l<0)l=x;r=x;}
      // 補洞：沿用同一列左邊最近的身體顏色（沒有就用深色），看起來像身體延伸過去
      let src=null;for(let x=SB.x0-2;x>=Math.max(0,SB.x0-6);x--){const q=(y*48+x)*4;if(data[q+3]&&data[q]+data[q+1]+data[q+2]>170){src=[data[q],data[q+1],data[q+2]];break;}}
      for(let x=SB.x0-1;x<=SB.x1+1;x++){const j=y*48+x;if(del[j]&&x>l&&x<r){const c2=src||[29,34,48];data[j*4]=c2[0];data[j*4+1]=c2[1];data[j*4+2]=c2[2];data[j*4+3]=255;}}
      if(src){const x=Math.min(r-1,SB.x1+1),j=(y*48+x)*4;if(del[y*48+x]){data[j]=29;data[j+1]=34;data[j+2]=48;}}}
  }
  g.putImageData(new ImageData(data,48,40),0,0);
  if(newShield&&!look.noShield){
    const up=pose==='block'?6:0, h=pose==='block'?17:15, cx=((SB.x0+SB.x1)>>1)+(pose==='block'?2:0);
    drawShield(g,look.shieldId,cx,Math.min(40-h,SB.y1+2-h)-up,h);
  }
  // 換 logo 圖案（只畫在罩衫範圍內）
  const lp=LOGO_PX[look.logo];
  if(lp&&RG.lc){const w=lp[0].length,h=lp.length,x0=RG.lc.x-(w>>1),y0=RG.lc.y-(h>>1);
    lp.forEach((row,yy)=>[...row].forEach((ch,xx)=>{const x=x0+xx,y=y0+yy,L=RG.lab[y*48+x];if(ch==='x'&&(L===2||L===3))px(g,x,y,1,1,look.logoCol||'#fbe8c0');}));}
  const hd=RG.head;
  if(kind!=='down'&&look.hat&&hd) drawHat(g,look.hat,hd);
  else if(kind!=='down'&&look.ears&&hd){
    const e=look.ears;
    for(const x of [hd.x0+2,hd.x1-4]){
      px(g,x,hd.top-1,3,4,e.dark);px(g,x+1,hd.top-2,1,4,e.fur);
      if(e.kind==='flop')px(g,x,hd.top+2,2,3,e.fur);
    }
  }
  if(kind!=='down'&&look.tail){
    const x=kind==='attack'||kind==='charge'?4:8;
    px(g,x,29,4,2,look.tail.dark);px(g,x,27,2,2,look.tail.fur);
  }
  if (look.swordId && kind === 'attack') {
    const weapon = A.sword(look.swordId);
    const width = Math.min(21, Math.round(weapon.width * .64));
    g.imageSmoothingEnabled = false;
    g.drawImage(weapon, 25, 21, width, 9);
  }
  c.hd=hd&&kind!=='down'?hd:null;
  return cache[key]=c;
}
function haloPad(id) {
  return { doubleHalo:14, halo:8, cloudHat:13, longDevil:10 }[id] || 0;
}
function drawHalo(g, id, hd) {
  const H = HAT_PX[id];
  const w = H.px[0].length;
  if (H.at === 'extended') {
    const y = hd.top + 3 - H.px.length;
    drawSprite(g, H.px, H.col, hd.x0 + 1, y, false);
    drawSprite(g, H.px, H.col, hd.x1 - w, y, true);
  } else drawSprite(g, H.px, H.col, hd.cx - (w >> 1), Math.max(0, hd.ptop - haloPad(id) - 1), false);
}
A.hatPad = haloPad;
A.drawHeadwear = function (g,id,hd) {
  if (!HAT_PX[id]) return;
  if (haloPad(id)) drawHalo(g,id,hd);
  else drawHat(g,id,hd);
};
A.knight = function (look, frame = 0, pose = 'idle') {
  frame = ((frame % 4) + 4) % 4;
  const key = 'kn' + JSON.stringify(look) + frame + pose;
  if (cache[key]) return cache[key];
  const bitmap=bitmapPose(look,pose,frame);
  const PAD = pose === 'down' ? 0 : haloPad(look.hat);
  const width = bitmap && pose === 'attack' && look.swordId ? 44 : 28;
  const c = A.cv(width, 36 + PAD), g = c.getContext('2d');
  if(bitmap){
    const x = pose === 'charge' ? 3 : (48 - width) / 2;
    g.drawImage(bitmap, x, 2, width, 36, 0, PAD, width, 36);
    const hd = bitmap.hd;
    c.hd = hd ? { x0: hd.x0 - x, x1: hd.x1 - x, top: hd.top - 2 + PAD, ptop: hd.ptop - 2 + PAD, cx: hd.cx - x } : null;
    if (PAD && c.hd) drawHalo(g, look.hat, c.hd);
    return cache[key]=c;
  }
  const tint=parseInt(look.body.slice(1),16);
  const metal=look.human?look.body:'#'+[170,194,205].map((base,i)=>
    Math.round(base*.7+((tint>>((2-i)*8))&255)*.3).toString(16).padStart(2,'0')).join('');
  const shadow=sh(metal,-.45), mid=sh(metal,-.18);
  const glint=sh(metal,.61), light=sh(metal,.36), ink='#233039', cape=look.plume||'#df404e';
  const b=(x,y,w,h,color)=>px(g,x,y,w,h,color);
  const walking=pose==='walk', charging=pose==='charge', casting=pose==='cast', attacking=pose==='attack';
  const raised=charging||attacking||casting;
  const shift=charging?3:attacking?2:pose==='hurt'?-2:0;
  const lift=walking?([0,1,0,-1][frame]):pose==='idle'?(frame===2?-1:0):0;
  const billow=charging?4:walking?(frame%2?2:0):0;
  // Cape, behind the armor.
  b(6,17+lift,8,11,ink);b(4,22+lift,11,9,ink);b(3,26+lift,11,5,ink);
  b(6,18+lift,7,10,sh(cape,-.22));b(5,22+lift,9,7,cape);
  b(Math.max(1,5-billow),27+lift,9+billow,3,sh(cape,-.32));b(7,21+lift,3,6,sh(cape,.24));
  if(look.tail){
    const tail=look.tail.pat==='point'||look.tail.pat==='tabby'?look.tail.dark:look.tail.fur;
    b(1,21+lift,2,5,tail);b(2,25+lift,4,2,tail);b(1,20+lift,2,1,sh(tail,.22));
  }
  for(const [i,x] of [9,16].entries()){
    const stride=walking||charging?[-2,0,2,0][(frame+i*2)%4]:0;
    const knee=i?Math.max(0,-stride):Math.max(0,stride);
    b(x+stride,26-knee,5,7,ink);b(x+stride+1,27-knee,3,5,mid);
    b(x+stride+1,29-knee,3,1,light);b(x+stride-1,32-knee,7,2,ink);
    b(x+stride,32-knee,4,1,light);
  }
  b(8,17+lift,13,11,ink);b(9,18+lift,11,8,mid);b(10,18+lift,9,2,light);
  b(10,21+lift,8,4,look.tabard||cape);b(10,25+lift,10,2,ink);
  b(11,25+lift,4,1,'#d75b4d');b(16,25+lift,2,1,'#f4cc82');
  if(!look.human){b(12,22+lift,1,1,'#fff1d3');b(15,22+lift,1,1,'#fff1d3');b(13,23+lift,2,1,'#fff1d3');}
  b(6,18+lift,4,7,ink);b(7,19+lift,2,3,light);b(7,23+lift,2,1,metal);
  const fistX=raised?22:20,fistY=(casting?14:raised?19:22)+lift;
  b(fistX-2,fistY,5,5,ink);b(fistX-1,fistY+1,3,2,light);b(fistX,fistY+3,2,1,metal);
  if(!raised){
    const shield=look.shield||metal;
    b(16,20+lift,9,10,ink);b(17,21+lift,7,8,sh(shield,-.18));
    b(17,21+lift,7,1,glint);b(17,22+lift,1,6,light);b(20,23+lift,2,4,sh(shield,.26));
    b(18,27+lift,1,1,glint);b(22,27+lift,1,1,glint);b(19,30+lift,3,1,ink);
  }
  g.save();g.translate(shift,lift);
  // Layered dome and projecting visor make the helmet larger than the torso.
  for(const [x,y,w,h] of [[10,3,9,1],[7,4,14,2],[5,6,18,3],[4,9,20,5],[5,14,19,4],[8,18,14,2]])b(x,y,w,h,ink);
  b(10,4,8,1,glint);b(8,5,12,1,light);b(6,6,15,2,light);
  b(5,9,17,4,metal);b(6,13,16,4,mid);b(8,17,13,1,shadow);
  b(17,6,4,2,mid);b(19,8,3,3,mid);b(20,11,2,4,shadow);
  b(7,7,4,1,glint);b(6,8,2,2,glint);b(9,6,4,1,glint);
  b(6,11,15,2,ink);b(7,13,15,2,light);b(8,15,13,2,metal);
  b(9,14,1,2,ink);b(13,14,1,3,ink);b(17,14,1,3,ink);b(20,14,1,2,ink);
  b(21,11,2,2,shadow);b(22,11,1,1,glint);
  b(11,11,2,1,look.human?'#929b99':'#ffd580');b(16,11,2,1,look.human?'#929b99':'#ffd580');
  b(12,0,7,2,ink);b(10,1,7,2,sh(cape,-.24));b(13,0,5,1,sh(cape,.27));b(10,3,3,1,cape);
  if(look.ears){
    const e=look.ears;
    if(e.kind==='flop'){b(4,6,3,5,e.dark);b(21,6,3,5,e.dark);}
    else{b(5,2,3,4,ink);b(20,2,3,4,ink);b(6,2,1,3,e.fur);b(21,2,1,3,e.fur);}
  }
  g.restore();
  A.outline(c,'#1b252a');
  return cache[key]=c;
};

// ── 馬（側面 44×32，面向右）──────────────────────────────────────────
// 騎乘裝備各自獨立，商店和比武共用像素素材。
const mountIds = {
  shield: ['wood', 'iron', 'tower', 'royal'],
  lance: ['wood', 'iron', 'knight', 'solar'],
};
function mountPixels(group, index) {
  const key = 'mounted/' + group + '/' + index;
  if (cache[key]) return cache[key];
  const [w, h, raw] = G.MOUNTED_PIXELS[group][index];
  const c = A.cv(w, h);
  const rgba = Uint8ClampedArray.from(atob(raw), ch => ch.charCodeAt(0));
  c.getContext('2d').putImageData(new ImageData(rgba, w, h), 0, 0);
  return (cache[key] = c);
}
const mountAlias = { aegis: 'royal' }; // 傳說裝備沿用最接近的圖
function davinciShield() {
  if (cache.davinciShield) return cache.davinciShield;
  const c = A.cv(31, 43), g = c.getContext('2d');
  const plate = (coords, col) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(...coords[0]);
    coords.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.fill();
  };
  plate([[1,5],[8,4],[15,1],[22,4],[30,5],[28,22],[24,31],[15,42],[6,32],[2,22]], '#201823');
  plate([[3,7],[9,6],[15,3],[22,6],[28,7],[26,22],[22,30],[15,39],[8,30],[4,21]], '#9e612f');
  plate([[4,8],[15,4],[27,8],[24,23],[21,29],[15,37],[9,28],[6,21]], '#efbd68');
  plate([[6,10],[15,7],[25,10],[23,21],[20,28],[15,34],[10,27],[8,21]], '#183d4e');
  plate([[15,7],[25,10],[23,21],[20,28],[15,34]], '#254f58');
  plate([[8,13],[13,16],[15,13],[18,16],[23,13],[21,22],[17,25],[15,29],[13,25],[9,22]], '#d99651');
  plate([[9,15],[15,18],[22,15],[20,20],[17,21],[15,26],[13,21],[10,20]], '#f2ce86');
  for (const [x,y] of [[5,9],[24,9],[7,22],[23,22],[15,33]]) px(g,x,y,2,2,'#fff0b4');
  px(g,11,18,2,2,'#27414c'); px(g,18,18,2,2,'#27414c'); px(g,14,22,3,2,'#553721');
  return (cache.davinciShield = c);
}
const swordStyles = {
  moonlight: { width: 35, half: 4, edge: '#283d52', light: '#d6f5ff', face: '#78b8f1', dark: '#456bc0', guard: '#dfae5c', grip: '#445578' },
  wood: { width: 26, half: 2, edge: '#38231e', light: '#f1c989', face: '#c58d50', dark: '#855435', guard: '#ab7547', grip: '#634038' },
  iron: { width: 29, half: 2, edge: '#27313a', light: '#d6e6e9', face: '#9bafb9', dark: '#637584', guard: '#9a795c', grip: '#523d35' },
  steel: { width: 32, half: 3, edge: '#243148', light: '#f3fcff', face: '#a9d2e4', dark: '#6587ad', guard: '#a5bdd3', grip: '#283952' },
  excal: { width: 34, half: 3, edge: '#534035', light: '#fff7d8', face: '#f4de8f', dark: '#bc9650', guard: '#eea844', grip: '#654875' },
  chain: { width: 33, half: 4, edge: '#281f28', light: '#fdd79d', face: '#a4a3a5', dark: '#514957', guard: '#c66c3b', grip: '#583645' },
};
function swordSprite(id) {
  const key = 'sword/' + id;
  if (cache[key]) return cache[key];
  const s = swordStyles[id], c = A.cv(s.width, 15), g = c.getContext('2d');
  const mid = 7;
  for (let x = 8; x < s.width; x++) {
    const half = Math.min(s.half, Math.floor((s.width - 1 - x) / 2));
    const y = mid - half;
    px(g, x, y, 1, 2 * half + 1, s.edge);
    if (half < 1) continue;
    px(g, x, y + 1, 1, half, s.face);
    px(g, x, mid, 1, 1, s.light);
    if (half > 1) px(g, x, mid + 1, 1, half - 1, s.dark);
    if (id === 'chain' && half === s.half && x % 3 === 0) {
      px(g, x, y - 1, 2, 1, s.edge);
      px(g, x, y, 1, 1, '#ded3c7');
      px(g, x, mid + half, 1, 2, '#e59658');
    }
  }
  if (id === 'wood') {
    px(g, 12, 7, 5, 1, '#a36c40'); px(g, 18, 7, 3, 1, '#dbab6b');
  } else if (id === 'steel') {
    px(g, 12, 6, 10, 1, '#d8eff8'); px(g, 11, 8, 6, 1, '#496483');
  } else if (id === 'excal') {
    px(g, 11, 6, 14, 1, '#fff2b7'); px(g, 12, 7, 2, 2, '#6ac9d6'); px(g, 16, 7, 2, 1, '#6ac9d6');
  } else if (id === 'chain') {
    px(g, 10, 6, 16, 2, '#493740'); px(g, 11, 7, 14, 1, '#fa8e45');
    for (let x = 12; x < 26; x += 4) px(g, x, 8, 2, 1, '#c06b48');
  }
  const guard = id === 'excal' || id === 'chain' ? 12 : 8;
  px(g, 6, mid - (guard >> 1), 4, guard + 1, s.edge);
  px(g, 7, mid - (guard >> 1) + 1, 2, guard - 1, s.guard);
  px(g, 4, 5, 7, 5, s.edge); px(g, 4, 6, 5, 3, s.grip);
  px(g, 1, 5, 3, 5, s.edge); px(g, 2, 6, 2, 3, s.guard);
  px(g, 5, 6, 1, 2, s.guard);
  if (id === 'excal') {
    px(g, 8, 4, 3, 7, s.guard); px(g, 8, 6, 2, 3, '#56b8c7'); px(g, 8, 6, 1, 1, '#e1fcf8');
  }
  if (id === 'chain') px(g, 8, 6, 3, 3, '#fb9351');
  if (id === 'moonlight') {
    px(g, 7, 3, 3, 2, s.edge); px(g, 7, 10, 3, 2, s.edge);
    px(g, 8, 3, 2, 2, '#edc67e'); px(g, 8, 10, 2, 2, '#b88445');
    px(g, 7, 5, 4, 5, '#674534'); px(g, 8, 5, 2, 5, '#e4b664');
    px(g, 8, 6, 3, 3, '#a33647'); px(g, 8, 6, 1, 1, '#ff9d94');
    px(g, 12, 4, 16, 1, '#aadaff'); px(g, 12, 10, 16, 1, '#578eed'); px(g, 20, 3, 6, 1, '#426399'); px(g, 21, 11, 5, 1, '#395891');
    px(g, 13, 5, 1, 4, '#ebffed'); px(g, 14, 5, 2, 1, '#ebffed'); px(g, 14, 8, 2, 1, '#ebffed');
    px(g, 22, 6, 6, 1, '#c3f4e5');
  }
  return (cache[key] = c);
}
A.sword = id => swordSprite(swordStyles[id] ? id : 'wood');

const gearArt = { shield: { davinci: davinciShield } };
A.registerGearArt = (group, drawings) => Object.assign(gearArt[group] ||= {}, drawings);
A.mountGear = function (group, id) {
  if (gearArt[group]?.[id]) return gearArt[group][id]();
  return mountPixels(group, Math.max(0, mountIds[group].indexOf(mountAlias[id] || id)));
};

const mountCoats = {
  redhare: [189, 86, 68],
  donkey: [132, 128, 132],
  white: [207, 204, 188],
  black: [69, 66, 76],
  pegasus: [236, 244, 255],
};
function drawShield(g, id, x, y, height) {
  const shield = A.mountGear('shield', id);
  const width = Math.round(height * shield.width / shield.height);
  g.drawImage(shield, x - (width >> 1), y, width, height);
}

A.horse = function (hid, frame = 0) {
  frame %= 4;
  const base = mountPixels('horse', frame), coat = mountCoats[hid];
  if (!coat) return base;
  const key = 'horse/' + hid + '/' + frame;
  if (cache[key]) return cache[key];
  const c = A.cv(base.width, base.height), g = c.getContext('2d');
  g.drawImage(base, 0, 0);
  const image = g.getImageData(0, 0, c.width, c.height), data = image.data;
  let earX = 0, earY = c.height;
  for (let i = 0; i < data.length; i += 4) {
    const [r, green, b, alpha] = data.subarray(i, i + 4);
    if (!alpha || r < green * 1.18 || green < b * 1.12 || r < b + 29) continue;
    const x = (i / 4) % c.width, y = Math.floor(i / 4 / c.width);
    if (x > c.width / 2 && y < earY) { earX = x; earY = y; }
    // 馬衣的金色肉球和紅色滾邊保留原色。
    if (x >= 19 && x <= 35 && y >= 21 && y <= 35) continue;
    const light = (r * .3 + green * .59 + b * .11) / 130;
    coat.forEach((channel, offset) => { data[i + offset] = Math.round(channel * light); });
  }
  g.putImageData(image, 0, 0);
  if (hid === 'donkey' && earY < c.height) {
    px(g, earX - 1, earY - 3, 3, 6, '#27242c');
    px(g, earX, earY - 2, 1, 4, '#a49aa0');
  }
  return (cache[key] = c);
};

// 每一格馬的馬鞍位置（從馬的圖找出深棕色馬鞍的範圍），騎士跟著馬鞍一起起伏
const seatCache = {};
function horseSeat(frame) {
  if (seatCache[frame]) return seatCache[frame];
  const [w, h, raw] = G.MOUNTED_PIXELS.horse[frame % 4], d = Uint8ClampedArray.from(atob(raw), ch => ch.charCodeAt(0));
  // 座位＝第一列有 5 格以上深棕色的（在馬背 x 20~35、y 16 以下；更上面的棕色是鬃毛）
  let seat = null;
  for (let y = 16; y < 34 && !seat; y++) { const xs = [];
    for (let x = 20; x <= 35; x++) { const i = (y * w + x) * 4; if (!d[i + 3]) continue; const r = d[i], g = d[i + 1], b = d[i + 2]; if (r > g + 15 && g > b && r > 70 && r < 150 && g < 110) xs.push(x); }
    if (xs.length >= 5) seat = { x: (xs[0] + xs[xs.length - 1]) >> 1, y }; }
  return (seatCache[frame] = seat || { x: 29, y: 22 });
}
A.rider = function (look, hid, frame, lanceId, opt = {}) {
  const key = 'rider/' + JSON.stringify([look, hid, frame, lanceId, opt]);
  if (cache[key]) return cache[key];
  const pad = haloPad(look.hat);
  const c = A.cv(90, 59 + pad), g = c.getContext('2d');
  g.translate(0, pad);
  g.imageSmoothingEnabled = false;
  g.drawImage(A.horse(hid, frame), 7, 12);
  const shift = opt.recoil ? -3 : opt.charge ? 1 : 0;
  // 騎士坐在馬鞍正中間；高度跟著這一格馬鞍的高低走（馬跳起來騎士也跟著跳）
  const seat = A.mountSeat?.(hid, frame) || horseSeat(frame), bob = 0;
  const kn = A.knight(Object.assign({}, look, { noShield: true }), 0, 'ride');
  const kx = 7 + seat.x - 13 + shift, ky = 12 + seat.y + 3 - 31;
  px(g, kx + 12, ky + 27, 5, 9, sh(look.body, -0.25)); px(g, kx + 12, ky + 35, 7, 2, '#3b2a24'); // 垂在馬側的腿＋馬靴
  g.drawImage(kn, 0, 0, 28, 31 + pad, kx, ky - pad, 28, 31 + pad);
  if (lanceId) {
    const lance = A.mountGear('lance', lanceId), x = kx + 14;
    const y = ky + (opt.charge ? 21 : 23) + bob;
    const sourceWidth = opt.broken ? Math.round(lance.width * .34) : lance.width;
    const width = Math.round(46 * sourceWidth / lance.width);
    g.save();
    g.translate(x, y);
    if (!opt.charge || opt.broken) g.rotate(opt.broken ? .16 : -.22);
    const height = lanceId === 'f91' || lanceId === 'spiralLance' ? 18 : lanceId === 'longinus' ? 10 : 7;
    const shaftColor = (D.LANCES[lanceId] || D.LANCES.wood).color;
    px(g, 4, 0, width - 6, 1, sh(shaftColor, -.35));
    g.drawImage(lance, 0, 0, sourceWidth, lance.height, 0, -(height >> 1), width, height);
    g.restore();
  }
  const raised = opt.guard ? 4 : 0;
  drawShield(g, look.shieldId || 'iron', kx + 10 + raised, ky + 19 - raised, 17);
  return (cache[key] = c);
};

// 劍術比武的騎士（面向右 40×38）：pose idle/attack/block/heavy/hurt
A.fighter = function (look, pose, sword, frame = 0) {
  const key = 'ft' + JSON.stringify(look) + pose + sword + frame; if (cache[key]) return cache[key];
  const bitmap=bitmapPose(look,pose,frame,sword);
  if (bitmap) {
    const pad = bitmap.hd ? haloPad(look.hat) : 0;
    if (!pad) return (cache[key] = bitmap);
    const c = A.cv(bitmap.width, bitmap.height + pad), g = c.getContext('2d');
    g.drawImage(bitmap, 0, pad);
    drawHalo(g, look.hat, { ...bitmap.hd, top: bitmap.hd.top + pad, ptop: bitmap.hd.ptop + pad });
    return (cache[key] = c);
  }
  const c = A.cv(48, 40), g = c.getContext('2d'), kn = A.knight(look, frame, pose);
  const lean = pose === 'attack' ? 3 : pose === 'hurt' ? -3 : 0;
  if(pose==='down'){
    g.translate(37,37);g.rotate(Math.PI/2);g.drawImage(kn,-28,0);
    return cache[key]=c;
  }
  g.drawImage(kn, 6 + lean, 4);
  const S = sword || '#cfd8dc';
  const blade = (x, y, w, h) => { px(g, x, y, w, h, S); };
  if (pose === 'attack') { blade(30 + lean, 20, 16, 2); px(g, 27 + lean, 18, 2, 6, '#8d6e63'); }
  else if (pose === 'cast') {
    blade(29,5,3,15);px(g,26,18,9,2,'#d3a56b');
    for(const [x,y] of [[35,5],[41,14],[34,25]]){px(g,x-2,y,5,1,'#8ff2ff');px(g,x,y-2,1,5,'#c2ffff');}
  }
  else if (pose === 'heavy') { blade(26, 0, 2, 16); px(g, 24, 15, 6, 2, '#8d6e63'); }
  else if (pose === 'block') { px(g, 26, 12, 8, 14, look.shield || look.tabard); px(g, 26, 12, 8, 1, '#ffd54f'); px(g, 29, 16, 2, 5, '#fff'); blade(22, 4, 2, 12); }
  else if (pose === 'hurt') { blade(28 + lean, 26, 12, 2); }
  else { blade(28, 8, 2, 16); px(g, 26, 22, 6, 2, '#8d6e63'); }
  A.outline(c, '#2a1d2e');
  return (cache[key] = c);
};

// ── 商店門口的 NPC（18×26，面向玩家）：交易時找 NPC，不用貼著房子 ─────────────
const NPC_LOOK = {
  airshipStation: { skin: '#e7b99a', hair: '#52434a', beard: '#52434a', shirt: '#425970', apron: '#587084', hat: '#354951', prop: 'scroll' },
  smith:   { skin: '#f1c7a0', hair: '#6d4c41', beard: '#6d4c41', shirt: '#90a4ae', apron: '#8d5524', bald: true, prop: 'hammer' },
  stable:  { skin: '#f6d2b0', hair: '#c46a1d', shirt: '#7cb342', apron: '#f5f0e1', hat: '#e8c66a', prop: 'carrot' },
  home:    { skin: '#f3cfae', hair: '#3e2723', shirt: '#ffb3c6', apron: '#ffffff', prop: 'kitten' },
  arena:   { skin: '#eec39a', hair: '#ffd54f', shirt: '#e53935', apron: '#ffd54f', cap: '#1e88e5', prop: 'horn' },
  egg:     { skin: '#f6d2b0', hair: '#f6d2b0', shirt: '#8d6e63', apron: '#a1887f', bald: true, prop: 'none' },
  guild:   { skin: '#f3cfae', hair: '#5d4037', shirt: '#3949ab', apron: '#e8eaf6', hat: '#283593', prop: 'scroll' },
};
A.npc = function (kind, frame = 0) {
  const key = 'npc' + kind + (frame % 2); if (cache[key]) return cache[key];
  const L = NPC_LOOK[kind] || NPC_LOOK.smith, c = A.cv(18, 26), g = c.getContext('2d'), p = (x, y, w, h, col) => px(g, x, y, w, h, col);
  const b = frame % 2 ? 1 : 0; // 呼吸
  // 腳、身體
  p(5, 22, 3, 3, '#4e342e'); p(10, 22, 3, 3, '#4e342e');
  p(4, 13 + b, 10, 10 - b, L.shirt); p(5, 15 + b, 8, 8 - b, L.apron);
  p(2, 14 + b, 2, 6, L.shirt); p(14, 14 + b, 2, 6, L.shirt); p(2, 20, 2, 2, L.skin); p(14, 20, 2, 2, L.skin);
  // 頭
  p(4, 3 + b, 10, 10, L.skin);
  if (!L.bald) { p(4, 2 + b, 10, 3, L.hair); p(3, 4 + b, 2, 6, L.hair); p(13, 4 + b, 2, 6, L.hair); }
  else p(5, 3 + b, 8, 1, sh(L.skin, -0.12));
  if (L.beard) { p(4, 9 + b, 10, 4, L.beard); p(6, 13 + b, 6, 2, L.beard); p(7, 10 + b, 4, 1, L.skin); }
  if (L.hat) { p(1, 3 + b, 16, 2, L.hat); p(4, 0 + b, 10, 3, L.hat); p(4, 2 + b, 10, 1, sh(L.hat, -0.25)); }
  if (L.cap) { p(4, 1 + b, 10, 3, L.cap); p(11, 0 + b, 2, 2, '#fff'); }
  p(6, 7 + b, 2, 2, '#2b1d1a'); p(10, 7 + b, 2, 2, '#2b1d1a'); p(5, 9 + b, 1, 1, '#ff9eb5'); p(12, 9 + b, 1, 1, '#ff9eb5');
  if (!L.beard) p(8, 10 + b, 2, 1, '#a0523d');
  // 手上的東西
  if (L.prop === 'hammer') { p(15, 13, 1, 8, '#8d6e63'); p(13, 11, 5, 3, '#78909c'); }
  if (L.prop === 'carrot') { p(15, 17, 2, 5, '#ff8f00'); p(15, 15, 2, 2, '#43a047'); }
  if (L.prop === 'kitten') { p(6, 16 + b, 6, 5, '#ffab40'); p(6, 14 + b, 2, 2, '#ffab40'); p(10, 14 + b, 2, 2, '#ffab40'); p(7, 17 + b, 1, 1, '#2b1d1a'); p(10, 17 + b, 1, 1, '#2b1d1a'); }
  if (L.prop === 'scroll') { p(13, 14 + b, 4, 6, '#fff3c4'); p(13, 14 + b, 4, 1, '#c79a2c'); p(13, 19 + b, 4, 1, '#c79a2c'); }
  if (L.prop === 'horn') { p(13, 9 + b, 5, 2, '#ffd54f'); p(16, 8 + b, 2, 4, '#ffd54f'); p(14, 11 + b, 1, 4, '#c79a2c'); }
  if (kind === 'airshipStation') {
    p(3, 3+b, 12, 1, '#cba674'); p(8, 1+b, 2, 2, '#e8c884');
    p(5, 14+b, 2, 1, '#dcba7b'); p(11, 14+b, 2, 1, '#dcba7b');
    p(7, 17+b, 1, 5, '#cab17b'); p(10, 17+b, 1, 5, '#cab17b');
  }
  A.outline(c, '#2b1d1a');
  return (cache[key] = c);
};

// 村莊裡走來走去的流浪貓狗（側面 20×16，面向右）
A.stray = function (sp, frame) {
  const key = 'st' + sp + frame; if (cache[key]) return cache[key];
  const P = D.PETS[sp], L = P.look, c = A.cv(22, 18), g = c.getContext('2d'), long = sp === 'dachs' ? 4 : sp === 'pyr' || sp === 'golden' ? 2 : 0;
  const B = L.fur, Dk = L.pat === 'point' || L.pat === 'calico' ? L.dark : sh(L.fur, -0.2);
  const lg = frame % 2 ? 1 : 0;
  // 尾巴
  if (P.kind === 'cat') { px(g, 1, 4, 2, 6, L.pat === 'point' || L.pat === 'tabby' ? L.dark : B); px(g, 2, 9, 2, 2, B); }
  else { px(g, 1, 5, 3, 3, B); px(g, 2, 7, 2, 2, B); }
  px(g, 3, 8, 11 + long, 5, B);
  if (L.pat === 'calico') { px(g, 5, 8, 3, 2, L.dark); px(g, 10, 9, 2, 2, '#3a3a3a'); }
  if (L.pat === 'tabby') for (let x = 5; x < 13 + long; x += 3) px(g, x, 8, 1, 3, L.dark);
  if (L.pat === 'tux') px(g, 5, 11, 8 + long, 2, L.belly);
  px(g, 4 + lg, 13, 2, 3, Dk); px(g, 11 + long - lg, 13, 2, 3, Dk); px(g, 6 - lg, 13, 2, 3, B); px(g, 13 + long + lg - 1, 13, 2, 2, B);
  // 頭
  const hx = 12 + long;
  px(g, hx, 4, 7, 7, B);
  if (L.ear === 'flop') { px(g, hx, 5, 2, 4, L.dark); px(g, hx + 5, 5, 2, 4, L.dark); }
  else { px(g, hx, 2, 2, 2, L.pat === 'point' ? L.dark : B); px(g, hx + 5, 2, 2, 2, L.pat === 'point' ? L.dark : B); }
  if (L.pat === 'mask' || L.pat === 'point') px(g, hx + 2, 7, 5, 3, L.dark);
  px(g, hx + 4, 6, 1, 1, '#1d1d24'); px(g, hx + 6, 8, 1, 1, P.kind === 'cat' ? '#ff7a9c' : '#222'); px(g, hx + 2, 8, 1, 1, '#ff9eb5');
  A.outline(c, sh(L.dark, -0.55));
  return (cache[key] = c);
};

// ── 村莊貼圖 ─────────────────────────────────────────────────────────
A.tex = {};
A.grass = function () {
  const c = A.cv(32, 32), g = c.getContext('2d'); px(g, 0, 0, 32, 32, '#8fd36a');
  for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 1) * 32), y = Math.floor(hash(i, 2) * 32); px(g, x, y, 1, 2, hash(i, 3) < 0.5 ? '#7cc45a' : '#a6e07e'); }
  for (let i = 0; i < 3; i++) { const x = Math.floor(hash(i, 9) * 30), y = Math.floor(hash(i, 8) * 30); px(g, x, y, 2, 2, ['#fff59d', '#ffffff', '#ffb3c6'][i]); }
  return c;
};
A.dirt = function () {
  const c = A.cv(32, 32), g = c.getContext('2d'); px(g, 0, 0, 32, 32, '#e9c98f');
  for (let i = 0; i < 60; i++) px(g, Math.floor(hash(i, 4) * 32), Math.floor(hash(i, 5) * 32), 2, 1, hash(i, 6) < 0.5 ? '#d9b57a' : '#f3d9a5');
  for (let i = 0; i < 6; i++) px(g, Math.floor(hash(i, 7) * 30), Math.floor(hash(i, 8) * 30), 2, 2, '#c9a26a');
  return c;
};
A.sand = function () {
  const c = A.cv(32, 32), g = c.getContext('2d'); px(g, 0, 0, 32, 32, '#f2dfae');
  for (let i = 0; i < 70; i++) px(g, Math.floor(hash(i, 14) * 32), Math.floor(hash(i, 15) * 32), 1, 1, hash(i, 16) < 0.5 ? '#e5cd93' : '#fff0c8');
  return c;
};
// 牆面：kind timber/stone/wood；door/win 畫門窗（正面才有）
A.wall = function (kind, w, h, opt = {}) {
  const S = 16, c = A.cv(w * S, h * S), g = c.getContext('2d'), W = c.width, H = c.height;
  if (kind === 'stone') {
    px(g, 0, 0, W, H, '#c5c9d3');
    for (let y = 0; y < H; y += 6) for (let x = (y / 6) % 2 ? -5 : 0; x < W; x += 10) { px(g, x, y, 10, 1, '#9aa0ad'); px(g, x, y, 1, 6, '#9aa0ad'); px(g, x + 1, y + 1, 8, 1, '#d8dbe3'); }
  } else if (kind === 'wood') {
    px(g, 0, 0, W, H, '#c98b52');
    for (let x = 0; x < W; x += 6) { px(g, x, 0, 1, H, '#9c6436'); px(g, x + 1, 0, 1, H, '#dba26b'); }
    for (let i = 0; i < W * H / 60; i++) px(g, Math.floor(hash(i, 21) * W), Math.floor(hash(i, 22) * H), 1, 2, '#a86f3e');
  } else {
    px(g, 0, 0, W, H, '#fbf1dc');
    const beam = '#8a5a3b';
    px(g, 0, 0, W, 3, beam); px(g, 0, H - 4, W, 4, beam); px(g, 0, Math.floor(H * 0.48), W, 3, beam);
    for (let x = 0; x < W; x += 24) px(g, x, 0, 3, H, beam);
    for (let x = 0; x + 24 <= W; x += 48) { for (let i = 0; i < 20; i++) px(g, x + 3 + i, Math.floor(H * 0.48) - Math.floor(i * 0.9), 2, 2, beam); }
  }
  if (opt.win) for (const wx of opt.win) {
    const x = Math.floor(wx * W) - 7, y = Math.floor(H * 0.2);
    px(g, x - 1, y - 1, 16, 14, '#6d4c41'); px(g, x, y, 14, 12, '#8ed1fc'); px(g, x + 6, y, 2, 12, '#6d4c41'); px(g, x, y + 5, 14, 2, '#6d4c41'); px(g, x + 1, y + 1, 3, 2, '#e3f6ff');
    px(g, x - 2, y + 12, 18, 3, '#8a5a3b'); px(g, x, y + 10, 3, 3, '#ff6f91'); px(g, x + 5, y + 10, 3, 3, '#ffd54f'); px(g, x + 10, y + 10, 3, 3, '#ff6f91');
  }
  if (opt.door != null) {
    const dw = 22, dh = Math.min(30, H - 6), x = Math.floor(opt.door * W) - dw / 2, y = H - dh;
    px(g, x - 2, y - 3, dw + 4, dh + 3, '#6d4c41'); px(g, x, y, dw, dh, '#a0663a');
    for (let i = 4; i < dw; i += 5) px(g, x + i, y, 1, dh, '#7c4a26');
    px(g, x + dw - 5, y + dh / 2, 2, 2, '#ffd54f');
    if (opt.open) { px(g, x, y, dw, dh, '#3b2a24'); }
  }
  if (opt.sign) { const s = A.icon(opt.sign), x = Math.floor((opt.signX || 0.5) * W) - 12, y = 4; g.drawImage(s, x, y); }
  return c;
};
A.roof = function (color, w) {
  const c = A.cv(w * 16, 32), g = c.getContext('2d'), W = c.width;
  px(g, 0, 0, W, 32, color);
  for (let y = 0; y < 32; y += 6) for (let x = (y / 6) % 2 ? -4 : 0; x < W; x += 8) { px(g, x, y + 4, 8, 2, sh(color, -0.22)); px(g, x + 1, y, 6, 1, sh(color, 0.25)); px(g, x, y, 1, 6, sh(color, -0.12)); }
  return c;
};
// 招牌圖示 24×20
A.icon = function (kind) {
  const key = 'ic' + kind; if (cache[key]) return cache[key];
  const c = A.cv(24, 20), g = c.getContext('2d');
  px(g, 0, 0, 24, 20, '#6d4c41'); px(g, 1, 1, 22, 18, '#ffe9b8');
  if (kind === 'smith') { px(g, 5, 11, 14, 3, '#546e7a'); px(g, 8, 14, 8, 4, '#546e7a'); px(g, 3, 10, 4, 2, '#546e7a'); px(g, 11, 2, 2, 9, '#90a4ae'); px(g, 9, 8, 6, 1, '#8d6e63'); }
  if (kind === 'stable') { for (let i = 0; i < 7; i++) { px(g, 6 + i * 2, 4 + Math.round(Math.abs(i - 3) ** 1.6), 2, 2, '#8d6e63'); } px(g, 5, 9, 2, 7, '#8d6e63'); px(g, 17, 9, 2, 7, '#8d6e63'); }
  if (kind === 'arena') { for (let i = 0; i < 12; i++) { px(g, 4 + i, 4 + i, 2, 2, '#c0392b'); px(g, 18 - i, 4 + i, 2, 2, '#2980b9'); } }
  if (kind === 'guild') { px(g, 5, 4, 2, 12, '#90a4ae'); px(g, 17, 4, 2, 12, '#90a4ae'); for (let i = 0; i < 10; i++) { px(g, 5 + i, 4 + i, 2, 2, '#78909c'); px(g, 17 - i, 4 + i, 2, 2, '#78909c'); } px(g, 9, 14, 6, 3, '#c0392b'); }
  if (kind === 'home') { px(g, 9, 9, 6, 6, '#ff8fab'); px(g, 6, 5, 3, 3, '#ff8fab'); px(g, 10, 3, 3, 3, '#ff8fab'); px(g, 14, 3, 3, 3, '#ff8fab'); px(g, 17, 6, 3, 3, '#ff8fab'); }
  return (cache[key] = c);
};
A.tree = function (v = 0) {
  const key = 'tr' + v; if (cache[key]) return cache[key];
  const c = A.cv(34, 44), g = c.getContext('2d');
  px(g, 14, 28, 6, 14, '#8a5a3b'); px(g, 15, 28, 2, 14, '#a8744c');
  const leaf = ['#5fbf5a', '#4fae6a', '#8ccf4d'][v % 3], dk = sh(leaf, -0.2), lt = sh(leaf, 0.25);
  const blob = (x, y, r, col) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) px(g, x + xx, y + yy, 1, 1, col); };
  blob(17, 18, 13, dk); blob(15, 15, 11, leaf); blob(12, 11, 5, lt);
  if (v % 3 === 0) { px(g, 9, 20, 2, 2, '#ff5a5f'); px(g, 22, 14, 2, 2, '#ff5a5f'); px(g, 18, 23, 2, 2, '#ff5a5f'); }
  A.outline(c, '#2d4a2b');
  return (cache[key] = c);
};
A.flower = function (v) {
  const c = A.cv(10, 10), g = c.getContext('2d'), col = ['#ff6f91', '#ffd54f', '#ffffff', '#b39ddb'][v % 4];
  px(g, 4, 5, 1, 5, '#4caf50'); px(g, 3, 2, 3, 3, col); px(g, 2, 3, 5, 1, col); px(g, 4, 1, 1, 5, col); px(g, 4, 3, 1, 1, '#ff9800');
  return c;
};
// 旗子（2 格飄動）
A.banner = function (col, frame) {
  const key = 'bn' + col + frame; if (cache[key]) return cache[key];
  const c = A.cv(18, 40), g = c.getContext('2d');
  px(g, 1, 0, 2, 40, '#8a5a3b'); px(g, 0, 0, 4, 2, '#ffd54f');
  for (let x = 0; x < 13; x++) { const dy = Math.round(Math.sin((x + frame * 3) * 0.6) * 1.2); px(g, 3 + x, 3 + dy, 1, 10, col); px(g, 3 + x, 3 + dy, 1, 1, sh(col, 0.3)); }
  px(g, 8, 6, 3, 3, '#fff');
  return (cache[key] = c);
};
// 帳篷條紋
A.stripes = function (a, b) { const c = A.cv(32, 16), g = c.getContext('2d'); for (let x = 0; x < 32; x += 8) { px(g, x, 0, 4, 16, a); px(g, x + 4, 0, 4, 16, b); } return c; };
// 看台上的觀眾（一排頭）
A.crowd = function (seed, frame) {
  const c = A.cv(64, 16), g = c.getContext('2d');
  for (let i = 0; i < 9; i++) {
    const x = 2 + i * 7, j = (frame + i) % 2, col = ['#ff8a80', '#ffd180', '#80d8ff', '#b9f6ca', '#ea80fc', '#ffff8d'][Math.floor(hash(i, seed) * 6)];
    px(g, x, 6 - j, 6, 10, col); px(g, x + 1, 1 - j + 1, 4, 4, '#ffd7b5'); px(g, x + 1, 1 - j, 4, 2, ['#5d4037', '#212121', '#ffb300', '#8d6e63'][Math.floor(hash(i, seed + 1) * 4)]);
  }
  return c;
};
A.fence = function () { const c = A.cv(32, 16), g = c.getContext('2d'); px(g, 0, 4, 32, 3, '#a8744c'); px(g, 0, 10, 32, 3, '#a8744c'); px(g, 2, 1, 4, 15, '#c98b52'); px(g, 18, 1, 4, 15, '#c98b52'); px(g, 0, 4, 32, 1, '#d6a06b'); return c; };
// 告示牌
A.board = function () { const c = A.cv(28, 30), g = c.getContext('2d'); px(g, 3, 12, 3, 18, '#8a5a3b'); px(g, 22, 12, 3, 18, '#8a5a3b'); px(g, 0, 0, 28, 18, '#8a5a3b'); px(g, 2, 2, 24, 14, '#f3d9a5'); for (let y = 4; y < 14; y += 3) px(g, 5, y, 18 - (y % 2) * 4, 1, '#8a5a3b'); return c; };
// 水井
A.well = function () { const c = A.cv(30, 32), g = c.getContext('2d'); px(g, 3, 18, 24, 12, '#b0b6c3'); for (let x = 3; x < 27; x += 6) px(g, x, 18, 1, 12, '#8a90a0'); px(g, 3, 23, 24, 1, '#8a90a0'); px(g, 4, 4, 2, 15, '#8a5a3b'); px(g, 24, 4, 2, 15, '#8a5a3b'); px(g, 1, 1, 28, 4, '#c0392b'); px(g, 12, 8, 6, 6, '#8a5a3b'); A.outline(c, '#3b2a24'); return c; };
// 乾草堆
A.hay = function () { const c = A.cv(24, 16), g = c.getContext('2d'); px(g, 1, 3, 22, 12, '#f2c94c'); for (let i = 0; i < 30; i++) px(g, 1 + Math.floor(hash(i, 31) * 21), 3 + Math.floor(hash(i, 32) * 11), 1, 2, i % 2 ? '#d9a92e' : '#ffe082'); px(g, 1, 8, 22, 1, '#c48a20'); A.outline(c, '#7a5a1a'); return c; };
})();
