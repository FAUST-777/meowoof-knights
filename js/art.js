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

// ── 盔甲格子裡的貓狗（每格 14 像素）──────────────────────────────────
A.CELL = 14;
A.pet = function (sp, r) {
  const key = 'pet' + sp + r; if (cache[key]) return cache[key];
  const P = D.PETS[sp], L = P.look, R = G.K.rot(sp, r), C = A.CELL, W = R.w * C, H = R.h * C;
  const rows = G.PET_PIXELS?.[sp];
  if (rows) {
    const c = A.cv(W, H), g = c.getContext('2d'), rotation = ((r % 4) + 4) % 4;
    g.imageSmoothingEnabled = false;
    g.translate([0, W, W, 0][rotation], [0, 0, H, H][rotation]);
    g.rotate(rotation * Math.PI / 2);
    rows.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel !== '.') px(g, x, y, 1, 1, G.PET_PALETTE[parseInt(pixel, 16)]);
    }));
    return cache[key] = c;
  }

  const has = {}; R.cells.forEach(c => { has[c.x + ',' + c.y] = c.role; });
  const nb = (c, dx, dy) => has[(c.x + dx) + ',' + (c.y + dy)];
  const m = new Uint8Array(W * H); // 1 身體 2 尾巴 3 耳朵
  const fill = (x0, y0, w, h, v = 1) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && y >= 0 && x < W && y < H && !m[y * W + x]) m[y * W + x] = v; };
  const tails = [];
  for (const c of R.cells) {
    const ox = c.x * C, oy = c.y * C, up = nb(c, 0, -1), dn = nb(c, 0, 1), lf = nb(c, -1, 0), rt = nb(c, 1, 0);
    if (c.role === 'T') {
      // 尾巴格：只有靠近身體那一半是肉，剩下畫尾巴
      const d = rt ? [1, 0] : lf ? [-1, 0] : dn ? [0, 1] : [0, -1];
      if (d[0] === 1) fill(ox + 7, oy + 2, 7, 10); if (d[0] === -1) fill(ox, oy + 2, 7, 10);
      if (d[1] === 1) fill(ox + 2, oy + 7, 10, 7); if (d[1] === -1) fill(ox + 2, oy, 10, 7);
      tails.push({ c, d });
      continue;
    }
    const top = c.role === 'H' && !up ? 4 : 1;
    let x0 = ox + 1, y0 = oy + top, x1 = ox + 13, y1 = oy + 13;
    if (lf) x0 = ox; if (rt) x1 = ox + 14; if (up) y0 = oy; if (dn) y1 = oy + 14;
    fill(x0, y0, x1 - x0, y1 - y0);
    // 圓角
    const cut = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = 0; };
    if (!up && !lf) { cut(x0, y0); } if (!up && !rt) { cut(x1 - 1, y0); }
    if (!dn && !lf) { cut(x0, y1 - 1); } if (!dn && !rt) { cut(x1 - 1, y1 - 1); }
    if (c.role === 'H' && !up && L.ear !== 'flop') {
      // 尖耳朵
      [[3, 1], [2, 3], [2, 4], [2, 4]].forEach(([x, w], i) => { fill(ox + x, oy + i, w, 1, 3); fill(ox + 14 - x - w, oy + i, w, 1, 3); });
    }
  }
  // 尾巴：從身體往外，最後往上翹
  for (const t of tails) {
    const ox = t.c.x * C, oy = t.c.y * C, cx = ox + 7, cy = oy + 7, [dx, dy] = t.d.map(v => -v);
    const th = P.kind === 'dog' ? 3 : 2;
    const perp = dy === 0 ? [0, -1] : [1, 0];
    const pts = [[cx - dx * 2, cy - dy * 2], [cx + dx * 3, cy + dy * 3], [cx + dx * 4 + perp[0] * 4, cy + dy * 4 + perp[1] * 4]];
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, ay] = pts[s], [bx, by] = pts[s + 1], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
      for (let i = 0; i <= n; i++) { const x = Math.round(ax + (bx - ax) * i / n), y = Math.round(ay + (by - ay) * i / n); fill(x - (th >> 1), y - (th >> 1), th, th, 2); }
    }
  }
  // 上色
  const c = A.cv(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const OUT = rgb(sh(L.dark, -0.55)), set = (i, col) => { d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255; };
  const fur = rgb(L.fur), dark = rgb(L.dark), belly = rgb(L.belly), hi = rgb(sh(L.fur, 0.35)), earIn = rgb('#ffb3c6');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, v = m[i]; if (!v) continue;
    const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1 || !m[i - 1] || !m[i + 1] || !m[i - W] || !m[i + W];
    if (edge) { set(i, OUT); continue; }
    const cellRole = has[Math.floor(x / C) + ',' + Math.floor(y / C)], lx = x % C, ly = y % C;
    let col = fur;
    if (v === 2) col = (L.pat === 'point' || L.pat === 'tabby' || L.pat === 'calico' || L.pat === 'mask') ? dark : fur;
    else if (v === 3) col = (L.pat === 'point' || L.pat === 'mask' || L.pat === 'calico') ? dark : ((lx === 3 || lx === 10) && ly >= 2 ? earIn : fur);
    else if (L.pat === 'tabby' && cellRole !== 'H' && (x + (y >> 2)) % 5 === 0) col = dark;
    else if (L.pat === 'tabby' && cellRole === 'H' && ly < 6 && (lx === 5 || lx === 8)) col = dark;
    else if (L.pat === 'calico') { const n = hash(x >> 2, y >> 2, 7); col = n < 0.22 ? dark : n < 0.34 ? rgb('#3a3a3a') : fur; }
    else if (L.pat === 'tux' && cellRole !== 'H' && ly > 8) col = belly;
    else if (L.pat === 'tux' && cellRole === 'H' && ly > 7 && lx > 2 && lx < 11) col = belly;
    else if (L.pat === 'point' && cellRole === 'H' && ly > 4 && lx > 2 && lx < 11) col = dark;
    else if (L.pat === 'mask' && cellRole === 'H' && (sp === 'pug' ? ly > 7 && lx > 3 && lx < 10 : ly < 7 && (lx < 5 || lx > 8))) col = dark;
    else if (L.pat === 'spot' && hash(x >> 1, y >> 1, 3) < 0.12) col = dark;
    if (col === fur && (!m[i - W - W] || !m[i - 1 - W])) col = hi; // 上緣亮邊
    set(i, col);
  }
  g.putImageData(im, 0, 0);
  // 臉、耳朵、腳掌
  for (const cl of R.cells) {
    const ox = cl.x * C, oy = cl.y * C;
    if (cl.role === 'H') {
      const up = nb(cl, 0, -1);
      if (L.ear === 'flop') { px(g, ox + 1, oy + (up ? 2 : 4), 3, 6, sh(L.dark, -0.1)); px(g, ox + 10, oy + (up ? 2 : 4), 3, 6, sh(L.dark, -0.1)); px(g, ox + 1, oy + (up ? 7 : 9), 3, 1, sh(L.dark, -0.4)); px(g, ox + 10, oy + (up ? 7 : 9), 3, 1, sh(L.dark, -0.4)); }
      const eye = sp === 'blackcat' ? '#ffd54f' : sp === 'siam' || sp === 'husky' ? '#5ab0ff' : '#1d1d24';
      px(g, ox + 4, oy + 7, 2, 2, eye); px(g, ox + 8, oy + 7, 2, 2, eye);
      if (eye !== '#1d1d24') { px(g, ox + 5, oy + 7, 1, 2, '#111'); px(g, ox + 9, oy + 7, 1, 2, '#111'); }
      px(g, ox + 4, oy + 7, 1, 1, '#fff'); px(g, ox + 8, oy + 7, 1, 1, '#fff');
      px(g, ox + 2, oy + 9, 2, 1, '#ff9eb5'); px(g, ox + 10, oy + 9, 2, 1, '#ff9eb5');
      px(g, ox + 6, oy + 9, 2, 1, P.kind === 'cat' ? '#ff7a9c' : '#2a1f1a');
      if (P.kind === 'cat') { px(g, ox + 5, oy + 10, 1, 1, '#5a3a3a'); px(g, ox + 8, oy + 10, 1, 1, '#5a3a3a'); px(g, ox + 6, oy + 11, 2, 1, '#5a3a3a'); }
      else { px(g, ox + 6, oy + 10, 2, 2, '#ff6f8e'); }
    }
    if (cl.role === 'L') {
      // 腳掌放在沒有鄰居的那一邊（優先下面）
      const free = !nb(cl, 0, 1) ? 'd' : !nb(cl, -1, 0) ? 'l' : !nb(cl, 1, 0) ? 'r' : !nb(cl, 0, -1) ? 'u' : null;
      if (free) {
        const paw = (x, y) => { px(g, x, y, 4, 3, sh(L.belly, 0.2)); px(g, x + 1, y + 1, 2, 1, '#ff9eb5'); };
        if (free === 'd') { paw(ox + 2, oy + 9); paw(ox + 8, oy + 9); }
        if (free === 'u') { paw(ox + 2, oy + 2); paw(ox + 8, oy + 2); }
        if (free === 'l') { paw(ox + 2, oy + 3); paw(ox + 2, oy + 8); }
        if (free === 'r') { paw(ox + 8, oy + 3); paw(ox + 8, oy + 8); }
      }
    }
  }
  return (cache[key] = c);
};

// ── 騎士（村莊裡走路用，24×34，面向右）─────────────────────────────
// look：{body, trim, ears, tail, plume, tabard}；human＝人類對手（沒有耳朵尾巴）
A.knight = function (look, frame = 0, pose = 'walk') {
  const key = 'kn' + JSON.stringify(look) + frame + pose; if (cache[key]) return cache[key];
  const c = A.cv(28, 36), g = c.getContext('2d'), B = look.body, Bd = sh(B, -0.25), Bl = sh(B, 0.4), T = look.trim;
  const o = 2;
  // 尾巴（在背後，左邊）
  if (look.tail) {
    const tc = look.tail.pat === 'point' || look.tail.pat === 'tabby' ? look.tail.dark : look.tail.fur, w = look.tail.kind === 'dog' ? 3 : 2;
    const sw = frame % 2 ? 1 : 0;
    px(g, o + 3, 22, 3, w, tc); px(g, o + 1, 19 + sw, w, 4, tc); px(g, o + 0, 16 + sw, w, 4, tc);
    if (look.tail.kind === 'dog') px(g, o + 0, 15 + sw, 3, 2, sh(tc, 0.25));
  }
  // 腿
  const lg = pose === 'walk' ? (frame % 2 ? [1, -1] : [-1, 1]) : [0, 0];
  px(g, o + 7, 25 + Math.max(0, lg[0]), 4, 8 - Math.max(0, lg[0]), Bd); px(g, o + 13, 25 + Math.max(0, lg[1]), 4, 8 - Math.max(0, lg[1]), Bd);
  px(g, o + 6, 31, 5, 2, '#5d4037'); px(g, o + 13, 31, 5, 2, '#5d4037');
  px(g, o + 7, 26, 4, 1, Bl); px(g, o + 13, 26, 4, 1, Bl);
  // 身體＋罩袍
  px(g, o + 5, 14, 14, 11, B); px(g, o + 5, 14, 14, 1, Bl);
  px(g, o + 8, 15, 8, 10, look.tabard); px(g, o + 8, 15, 8, 1, sh(look.tabard, 0.3));
  // 罩袍上的肉球徽章
  if (!look.human) { px(g, o + 11, 19, 3, 3, '#fff'); px(g, o + 10, 17, 1, 1, '#fff'); px(g, o + 12, 16, 1, 1, '#fff'); px(g, o + 14, 17, 1, 1, '#fff'); }
  else { px(g, o + 11, 17, 2, 6, look.emblem || '#ffd54f'); px(g, o + 9, 19, 6, 2, look.emblem || '#ffd54f'); }
  px(g, o + 5, 24, 14, 2, T); px(g, o + 11, 24, 2, 2, '#ffd54f');
  // 手臂
  px(g, o + 3, 15, 3, 8, Bd); px(g, o + 19, 15, 3, 8, Bd); px(g, o + 3, 22, 3, 2, T); px(g, o + 19, 22, 3, 2, T);
  // 頭盔
  px(g, o + 6, 4, 12, 11, B); px(g, o + 7, 3, 10, 1, B); px(g, o + 7, 4, 9, 1, Bl); px(g, o + 6, 5, 1, 4, Bl);
  px(g, o + 7, 8, 11, 3, '#26232b');
  // 從縫裡偷看的眼睛
  if (!look.human) { px(g, o + 10, 9, 2, 1, '#ffe66d'); px(g, o + 14, 9, 2, 1, '#ffe66d'); }
  else { px(g, o + 10, 9, 1, 1, '#ccc'); px(g, o + 14, 9, 1, 1, '#ccc'); }
  px(g, o + 6, 12, 12, 1, T); px(g, o + 8, 13, 1, 1, Bd); px(g, o + 11, 13, 1, 1, Bd); px(g, o + 14, 13, 1, 1, Bd);
  // 羽毛
  px(g, o + 10, 0, 4, 3, look.plume); px(g, o + 13, 1, 3, 2, look.plume); px(g, o + 15, 2, 2, 2, sh(look.plume, -0.2)); px(g, o + 10, 0, 2, 1, sh(look.plume, 0.4));
  // 盔甲縫冒出來的耳朵
  if (look.ears) {
    const e = look.ears, ec = e.fur;
    if (e.kind === 'flop') { px(g, o + 4, 6, 2, 5, e.dark); px(g, o + 18, 6, 2, 5, e.dark); }
    else { px(g, o + 6, 1, 3, 3, ec); px(g, o + 7, 0, 1, 1, ec); px(g, o + 16, 1, 3, 3, ec); px(g, o + 16, 0, 1, 1, ec); px(g, o + 7, 2, 1, 2, '#ffb3c6'); px(g, o + 17, 2, 1, 2, '#ffb3c6'); }
  }
  if (frame % 2 && pose === 'walk') { const t = g.getImageData(0, 0, 28, 34); g.clearRect(0, 0, 28, 36); g.putImageData(t, 0, 1); }
  A.outline(c, '#2a1d2e');
  return (cache[key] = c);
};

// ── 馬（側面 44×32，面向右）──────────────────────────────────────────
A.horse = function (hid, frame = 0, cap) {
  const key = 'hs' + hid + frame + (cap || ''); if (cache[key]) return cache[key];
  const H = D.HORSES[hid] || D.HORSES.donkey, c = A.cv(46, 34), g = c.getContext('2d'), B = H.color, Bd = sh(B, -0.2), M = H.mane;
  const o = 1;
  // 腿（4 格動畫）
  const L = [[0, 0, 0, 0], [3, -2, -2, 3], [0, 0, 0, 0], [-2, 3, 3, -2]][frame % 4];
  const leg = (x, dx, col) => { px(g, o + x + dx, 20, 3, 10, col); px(g, o + x + dx, 29, 3, 2, '#3e2723'); };
  leg(9, L[0], Bd); leg(27, L[2], Bd); leg(12, L[1], B); leg(30, L[3], B);
  // 身體
  px(g, o + 7, 11, 28, 11, B); px(g, o + 9, 10, 24, 1, B); px(g, o + 8, 11, 26, 2, sh(B, 0.2));
  // 脖子、頭
  px(g, o + 30, 4, 7, 10, B); px(g, o + 33, 1, 10, 7, B); px(g, o + 39, 6, 4, 3, sh(B, -0.1)); px(g, o + 41, 5, 1, 1, '#222');
  px(g, o + 36, 3, 2, 2, '#1d1d24'); px(g, o + 36, 3, 1, 1, '#fff');
  if (H.donkey) { px(g, o + 33, -1 + 1, 2, 4, B); px(g, o + 35, -1 + 1, 2, 5, Bd); px(g, o + 41, 6, 3, 3, '#e0e0e0'); }
  else { px(g, o + 33, 0, 2, 2, B); px(g, o + 35, 0, 1, 1, Bd); }
  // 鬃毛、尾巴
  px(g, o + 29, 2, 4, 10, M); px(g, o + 31, 1, 3, 3, M);
  px(g, o + 3, 11, 5, 3, M); px(g, o + 2, 13, 4, 8, M); px(g, o + 1, 19 + (frame % 2), 3, 4, M);
  if (cap) {
    // 比武用的馬衣
    px(g, o + 6, 10, 30, 14, cap); px(g, o + 6, 22, 30, 2, '#ffd54f'); px(g, o + 6, 10, 30, 1, sh(cap, 0.3));
    for (let x = 8; x < 34; x += 6) px(g, o + x, 15, 2, 2, '#fff');
  }
  A.outline(c, '#2a1d2e');
  return (cache[key] = c);
};

// 騎在馬上的騎士（比武用，面向右，64×52）；lance＝槍的顏色
A.rider = function (look, hid, frame, lance, opt = {}) {
  const key = 'rd' + JSON.stringify(look) + hid + frame + lance + JSON.stringify(opt); if (cache[key]) return cache[key];
  const c = A.cv(76, 52), g = c.getContext('2d');
  const hs = A.horse(hid, frame, look.tabard);
  g.drawImage(hs, 8, 18);
  const kn = A.knight(look, 0, 'ride');
  // 只取上半身
  g.drawImage(kn, 0, 0, 28, 26, 16, 1 + (frame % 2), 28, 26);
  // 腳踩在馬鐙
  px(g, 27, 26, 5, 8, sh(look.body, -0.25)); px(g, 27, 33, 6, 2, '#5d4037');
  // 長槍
  if (lance) {
    const y = opt.broken ? 18 : 17;
    px(g, 30, y, opt.broken ? 14 : 46, 3, lance); px(g, 30, y, opt.broken ? 14 : 46, 1, sh(lance, 0.35));
    px(g, 28, y - 3, 4, 9, '#9e9e9e'); // 護手
    if (!opt.broken) px(g, 72, y, 4, 3, sh(lance, -0.3));
  }
  // 盾牌
  px(g, 18, 12, 9, 11, look.shield || look.tabard); px(g, 18, 12, 9, 1, '#ffd54f'); px(g, 21, 15, 3, 4, '#fff');
  A.outline(c, '#2a1d2e');
  return (cache[key] = c);
};

// 劍術比武的騎士（面向右 40×38）：pose idle/attack/block/heavy/hurt
A.fighter = function (look, pose, sword) {
  const key = 'ft' + JSON.stringify(look) + pose + sword; if (cache[key]) return cache[key];
  const c = A.cv(48, 40), g = c.getContext('2d'), kn = A.knight(look, 0, 'stand');
  const lean = pose === 'attack' ? 3 : pose === 'hurt' ? -3 : 0;
  g.drawImage(kn, 6 + lean, 4);
  const S = sword || '#cfd8dc';
  const blade = (x, y, w, h) => { px(g, x, y, w, h, S); };
  if (pose === 'attack') { blade(30 + lean, 20, 16, 2); px(g, 27 + lean, 18, 2, 6, '#8d6e63'); }
  else if (pose === 'heavy') { blade(26, 0, 2, 16); px(g, 24, 15, 6, 2, '#8d6e63'); }
  else if (pose === 'block') { px(g, 26, 12, 8, 14, look.shield || look.tabard); px(g, 26, 12, 8, 1, '#ffd54f'); px(g, 29, 16, 2, 5, '#fff'); blade(22, 4, 2, 12); }
  else if (pose === 'hurt') { blade(28 + lean, 26, 12, 2); }
  else { blade(28, 8, 2, 16); px(g, 26, 22, 6, 2, '#8d6e63'); }
  // 背上的盾（格擋姿勢時改拿在前面）
  if (pose !== 'block') { const sc = look.shield || look.tabard; px(g, 3 + lean, 17, 7, 11, sc); px(g, 3 + lean, 17, 7, 1, '#ffd54f'); px(g, 5 + lean, 20, 3, 4, '#fff'); }
  A.outline(c, '#2a1d2e');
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
