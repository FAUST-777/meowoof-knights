// 第 26 輪：新地圖的美術（亂葬岡、沙丘、城市遺跡、地牢、寶箱……全部程式畫，怪物面向右）
window.G = window.G || {};
(function () {
const A = G.A, px = A.px, sh = A.shade, hash = A.hash, cache = {};
const blob = (g, cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
const mk = (key, w, h, fn, outline = '#1d1418') => {
  if (cache[key]) return cache[key];
  const c = A.cv(w, h), g = c.getContext('2d'); fn(g, c); if (outline) A.outline(c, outline);
  return (cache[key] = c);
};
const line = (g, x0, y0, x1, y1, w, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) px(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, col); };

// ── 怪物 ─────────────────────────────────────────────────────────────
const MOB = {
  // 亂葬岡
  zombie: f => mk('zombie' + f, 22, 26, g => {
    const s = f ? 1 : 0;
    px(g, 6 - s, 19, 3, 6, '#3e4a5c'); px(g, 11 + s, 19, 3, 6, '#3e4a5c'); px(g, 5 - s, 24, 4, 2, '#2b2b33'); px(g, 11 + s, 24, 4, 2, '#2b2b33');
    px(g, 5, 11, 10, 9, '#7b6a52'); px(g, 5, 18, 10, 1, '#5d4f3c'); px(g, 7, 14, 2, 2, '#8fae6a'); px(g, 12, 12, 1, 3, '#8fae6a'); px(g, 6, 19, 2, 1, '#7b6a52');
    px(g, 6, 3, 9, 8, '#8fae6a'); px(g, 6, 9, 9, 2, '#7a9a58'); px(g, 6, 2, 3, 2, '#4e342e'); px(g, 11, 2, 3, 1, '#4e342e');
    px(g, 11, 5, 2, 2, '#fff8e1'); px(g, 12, 6, 1, 1, '#ff1744'); px(g, 8, 6, 2, 1, '#3b2a24'); px(g, 10, 9, 4, 1, '#3b2a24'); px(g, 11, 10, 1, 1, '#fff');
    px(g, 13, 12 + s, 7, 2, '#8fae6a'); px(g, 13, 15 - s, 7, 2, '#7a9a58'); px(g, 19, 11 + s, 2, 3, '#8fae6a'); px(g, 19, 14 - s, 2, 3, '#7a9a58');
  }),
  skeleton: f => mk('skel' + f, 22, 26, g => {
    const s = f ? 1 : 0, B = '#f1efe6', Dk = '#bdb8a6';
    px(g, 7 - s, 18, 2, 7, B); px(g, 12 + s, 18, 2, 7, B); px(g, 6 - s, 24, 3, 2, Dk); px(g, 12 + s, 24, 3, 2, Dk);
    px(g, 6, 16, 9, 2, Dk); px(g, 10, 9, 1, 8, B); for (let y = 10; y < 16; y += 2) px(g, 7, y, 7, 1, B);
    blob(g, 10, 5, 4, 4, B); px(g, 8, 4, 2, 2, '#2b2b33'); px(g, 11, 4, 2, 2, '#2b2b33'); px(g, 9, 5, 1, 1, '#ff5252'); px(g, 12, 5, 1, 1, '#ff5252'); px(g, 8, 8, 5, 1, '#2b2b33');
    px(g, 4, 10, 3, 1, B); px(g, 3, 10, 1, 5, B); px(g, 0, 11, 4, 6, '#6d4c41'); px(g, 1, 12, 2, 4, '#8d6e63'); // 盾
    px(g, 14, 10 + s, 4, 1, B); px(g, 17, 3 + s, 1, 9, '#b0bec5'); px(g, 16, 11 + s, 3, 1, '#8d6e63'); px(g, 17, 2 + s, 1, 1, '#eceff1'); // 劍
  }, '#2b2b33'),
  lich: f => mk('lich' + f, 32, 42, g => {
    const s = f ? 1 : 0;
    px(g, 8, 18, 14, 22, '#311b92'); px(g, 5, 32, 20, 9, '#311b92'); px(g, 9, 18, 3, 23, '#4527a0'); px(g, 8, 24, 14, 1, '#80d8ff'); px(g, 5, 39, 20, 2, '#1a1050');
    px(g, 6, 18, 18, 4, '#4527a0'); px(g, 4, 19, 3, 6, '#311b92'); px(g, 23, 19, 3, 6, '#311b92');
    blob(g, 15, 12, 5, 5, '#e8e4d8'); px(g, 12, 11, 3, 3, '#0d0d1a'); px(g, 17, 11, 3, 3, '#0d0d1a'); px(g, 13, 12, 1, 1, '#80d8ff'); px(g, 18, 12, 1, 1, '#80d8ff'); px(g, 13, 16, 5, 1, '#0d0d1a'); px(g, 14, 17, 1, 1, '#e8e4d8'); px(g, 16, 17, 1, 1, '#e8e4d8');
    px(g, 10, 5, 11, 3, '#80d8ff'); for (let x = 10; x < 21; x += 3) px(g, x, 1 - (x % 2), 2, 5, '#b3e5fc'); px(g, 14, 5, 3, 2, '#2962ff');
    px(g, 27, 6 - s, 2, 34, '#455a64'); blob(g, 28, 4 - s, 3, 3, '#80d8ff'); px(g, 27, 3 - s, 1, 1, '#fff'); px(g, 24, 22, 4, 3, '#e8e4d8');
    if (f) { px(g, 1, 8, 1, 1, '#80d8ff'); px(g, 3, 3, 1, 1, '#b3e5fc'); } else { px(g, 2, 12, 1, 1, '#b3e5fc'); px(g, 0, 5, 1, 1, '#80d8ff'); }
  }),
  // 沙丘
  worm: f => mk('worm' + f, 24, 22, g => {
    const s = f ? 1 : 0;
    blob(g, 11, 19, 10, 3, '#d8b26e'); px(g, 3, 19, 16, 1, '#c49a55');
    for (let i = 0; i < 5; i++) { const y = 16 - i * 3, x = 9 + Math.round(Math.sin(i * 0.9 + s) * 2); blob(g, x, y, 4 - (i > 3 ? 1 : 0), 2, i % 2 ? '#c98d5a' : '#b5784a'); }
    blob(g, 12 + s, 3, 4, 3, '#b5784a'); blob(g, 14 + s, 3, 2, 2, '#5d1f1f'); px(g, 13 + s, 1, 1, 1, '#fff'); px(g, 15 + s, 1, 1, 1, '#fff'); px(g, 16 + s, 3, 1, 1, '#fff'); px(g, 13 + s, 5, 1, 1, '#fff');
  }),
  antlion: f => mk('antlion' + f, 24, 14, g => {
    const s = f ? 1 : 0;
    blob(g, 8, 8, 6, 4, '#8d6e4a'); blob(g, 7, 7, 4, 2, '#a1835c'); blob(g, 15, 7, 3, 3, '#6d4c30');
    for (const x of [4, 8, 12]) { px(g, x + s, 11, 1, 3, '#4e3420'); px(g, x - 1 + s, 13, 2, 1, '#4e3420'); }
    px(g, 17, 6, 1, 1, '#ffeb3b'); line(g, 18, 5, 23, 3 - s, 1, '#3e2723'); line(g, 18, 9, 23, 11 + s, 1, '#3e2723'); px(g, 22, 4 - s, 1, 2, '#3e2723'); px(g, 22, 9 + s, 1, 2, '#3e2723');
    for (let i = 0; i < 4; i++) px(g, 4 + i * 2, 6, 1, 1, '#c8a878');
  }),
  bigworm: f => mk('bigworm' + f, 40, 46, g => {
    const s = f ? 1 : 0;
    blob(g, 20, 42, 18, 4, '#d8b26e'); px(g, 4, 41, 32, 2, '#c49a55'); for (let i = 0; i < 6; i++) px(g, 4 + i * 6, 38 + (i % 2), 3, 2, '#e8c98a');
    for (let i = 0; i < 8; i++) { const y = 38 - i * 4, x = 18 + Math.round(Math.sin(i * 0.7 + s * 0.6) * 3); blob(g, x, y, 8 - Math.floor(i / 3), 3, i % 2 ? '#c98d5a' : '#a86a3e'); px(g, x - 4, y - 1, 8, 1, '#e0a878'); }
    blob(g, 22 + s, 6, 9, 6, '#a86a3e'); blob(g, 24 + s, 6, 6, 4, '#4a1212'); blob(g, 24 + s, 6, 3, 2, '#200606');
    for (let a = 0; a < 10; a++) { const x = 24 + s + Math.round(Math.cos(a / 10 * 6.28) * 5), y = 6 + Math.round(Math.sin(a / 10 * 6.28) * 3.5); px(g, x, y, 1, 1, '#fff8e1'); }
    px(g, 13 + s, 2, 2, 2, '#ffeb3b'); px(g, 14 + s, 2, 1, 1, '#1d1d24');
  }),
  // 城市遺跡（機器）
  drone: f => mk('drone' + f, 22, 12, g => {
    px(g, 6, 5, 10, 4, '#78909c'); px(g, 7, 4, 8, 1, '#b0bec5'); px(g, 9, 9, 4, 2, '#455a64'); px(g, 10, 6, 2, 2, '#ff1744'); px(g, 10, 6, 1, 1, '#ff8a80');
    px(g, 2, 4, 5, 1, '#546e7a'); px(g, 15, 4, 5, 1, '#546e7a'); px(g, 3, 3, 1, 2, '#37474f'); px(g, 18, 3, 1, 2, '#37474f');
    if (f) { px(g, 0, 2, 7, 1, '#cfd8dc'); px(g, 15, 2, 7, 1, '#cfd8dc'); } else { px(g, 1, 1, 5, 1, '#eceff1'); px(g, 16, 1, 5, 1, '#eceff1'); }
  }, '#263238'),
  robot: f => mk('robot' + f, 22, 30, g => {
    const s = f ? 1 : 0;
    px(g, 6 - s, 21, 4, 8, '#546e7a'); px(g, 12 + s, 21, 4, 8, '#546e7a'); px(g, 5 - s, 27, 5, 3, '#37474f'); px(g, 12 + s, 27, 5, 3, '#37474f');
    px(g, 4, 11, 14, 11, '#90a4ae'); px(g, 5, 12, 12, 2, '#cfd8dc'); px(g, 8, 15, 6, 4, '#37474f'); px(g, 9, 16, 1, 1, '#76ff03'); px(g, 11, 16, 1, 1, '#ffd740'); px(g, 13, 17, 1, 1, '#ff5252');
    px(g, 6, 3, 10, 8, '#b0bec5'); px(g, 7, 6, 8, 2, '#263238'); px(g, 11, 6, 3, 2, '#ff1744'); px(g, 10, 0, 1, 3, '#78909c'); px(g, 9, 0, 3, 1, '#ff5252');
    px(g, 1, 12 + s, 3, 8, '#78909c'); px(g, 18, 12 - s, 3, 8, '#78909c'); px(g, 18, 19 - s, 4, 3, '#455a64'); px(g, 0, 19 + s, 4, 3, '#455a64');
  }, '#263238'),
  rspider: f => mk('rspider' + f, 26, 14, g => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 4; i++) { const x = 5 + i * 4; line(g, x + 2, 7, x - 1 + (i % 2 ? s : -s), 13, 1, '#37474f'); line(g, x + 2, 7, x + 4 + (i % 2 ? -s : s), 13, 1, '#546e7a'); }
    blob(g, 10, 6, 6, 4, '#607d8b'); blob(g, 9, 5, 4, 2, '#90a4ae'); blob(g, 18, 6, 3, 3, '#455a64'); px(g, 19, 5, 1, 1, '#ff1744'); px(g, 20, 6, 1, 1, '#ff1744'); px(g, 21, 7, 2, 1, '#b0bec5');
    px(g, 8, 4, 1, 1, '#76ff03');
  }, '#1c262b'),
  // 機器雷神機甲：兩條粗腿、厚胸甲、雙肩巨砲
  thor: f => mk('thor' + f, 46, 52, g => {
    const s = f ? 1 : 0, M = '#7d8b99', Dk = '#4b5663', Lt = '#b0bec5';
    px(g, 11 - s, 32, 7, 14, Dk); px(g, 26 + s, 32, 7, 14, Dk); px(g, 12 - s, 34, 5, 4, M); px(g, 27 + s, 34, 5, 4, M);
    px(g, 8 - s, 45, 12, 6, '#37474f'); px(g, 24 + s, 45, 12, 6, '#37474f'); px(g, 8 - s, 45, 12, 1, Lt); px(g, 24 + s, 45, 12, 1, Lt);
    px(g, 9, 18, 26, 16, M); px(g, 10, 19, 24, 3, Lt); px(g, 9, 30, 26, 4, Dk); px(g, 17, 23, 10, 6, '#263238'); px(g, 19, 24, 6, 3, '#ffd740'); px(g, 20, 25, 4, 1, '#fff59d');
    px(g, 16, 13, 12, 6, Dk); px(g, 18, 14, 8, 3, '#263238'); px(g, 22, 15, 3, 1, '#ff1744');
    // 雙肩巨砲
    px(g, 1, 10, 12, 10, M); px(g, 31, 10, 12, 10, M); px(g, 2, 11, 10, 2, Lt); px(g, 32, 11, 10, 2, Lt);
    px(g, 3, 4 + s, 3, 8, Dk); px(g, 8, 4 + s, 3, 8, Dk); px(g, 33, 4 - s, 3, 8, Dk); px(g, 38, 4 - s, 3, 8, Dk);
    px(g, 3, 3 + s, 3, 1, '#ffd740'); px(g, 8, 3 + s, 3, 1, '#ffd740'); px(g, 33, 3 - s, 3, 1, '#ffd740'); px(g, 38, 3 - s, 3, 1, '#ffd740');
    px(g, 4, 20, 6, 12, Dk); px(g, 34, 20, 6, 12, Dk); px(g, 3, 30, 8, 4, '#37474f'); px(g, 33, 30, 8, 4, '#37474f');
    px(g, 12, 31, 20, 1, '#ff6d00'); px(g, 11, 22, 1, 6, '#ff6d00'); px(g, 32, 22, 1, 6, '#ff6d00');
  }, '#1a2026'),
  // 機械大蜘蛛：紅眼複眼
  mspider: f => mk('mspider' + f, 46, 28, g => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 4; i++) { const x = 9 + i * 7, k = i % 2 ? s : -s; line(g, x + 3, 12, x - 2 + k, 4, 2, '#455a64'); line(g, x - 2 + k, 4, x - 5 + k, 26, 2, '#37474f'); line(g, x + 3, 12, x + 8 - k, 5, 2, '#546e7a'); line(g, x + 8 - k, 5, x + 10 - k, 26, 2, '#455a64'); }
    blob(g, 16, 14, 11, 7, '#546e7a'); blob(g, 15, 12, 8, 4, '#78909c'); px(g, 8, 13, 16, 1, '#ff6d00'); for (let x = 9; x < 24; x += 4) px(g, x, 17, 2, 1, '#263238');
    blob(g, 33, 14, 7, 6, '#455a64'); blob(g, 33, 13, 5, 4, '#607d8b');
    for (const [x, y, r] of [[35, 11, 2], [38, 13, 1], [35, 15, 1], [32, 12, 1], [38, 10, 1], [31, 15, 1]]) blob(g, x, y, r, r, '#ff1744');
    px(g, 35, 11, 1, 1, '#ff8a80'); px(g, 39, 17, 3, 1, '#b0bec5'); px(g, 39, 19, 3, 1, '#b0bec5');
  }, '#151c20'),
  // 機械地獄三頭犬
  cerberus: f => mk('cerb' + f, 46, 30, g => {
    const s = f ? 1 : 0, M = '#546e7a', Dk = '#37474f', Lt = '#90a4ae';
    px(g, 1, 12, 5, 2, Dk); px(g, 0, 10, 2, 3, '#ff6d00');
    px(g, 5, 13, 24, 9, M); px(g, 6, 13, 22, 2, Lt); px(g, 6, 20, 22, 2, Dk); for (let x = 8; x < 27; x += 5) px(g, x, 16, 3, 2, '#ff6d00');
    px(g, 6 + s, 22, 4, 8, Dk); px(g, 12 - s, 22, 4, 8, M); px(g, 21 + s, 22, 4, 8, Dk); px(g, 26 - s, 22, 4, 8, M);
    for (const [hx, hy] of [[27, 6], [33, 10], [28, 15]]) {
      const yy = hy + (hx === 33 ? s : -s);
      px(g, hx, yy, 10, 6, M); px(g, hx + 1, yy, 8, 2, Lt); px(g, hx + 9, yy + 2, 4, 4, M); px(g, hx + 10, yy + 5, 3, 1, '#eceff1');
      px(g, hx + 1, yy - 2, 2, 3, Dk); px(g, hx + 5, yy - 2, 2, 3, Dk); px(g, hx + 6, yy + 2, 2, 1, '#ff1744'); px(g, hx + 7, yy + 1, 1, 1, '#ff8a80');
    }
  }, '#151c20'),
};
A.registerMobArt(MOB);

// ── 地面貼圖 ─────────────────────────────────────────────────────────
const ground = (key, base, dots, extra) => mk(key, 32, 32, g => {
  px(g, 0, 0, 32, 32, base);
  for (let i = 0; i < 80; i++) px(g, Math.floor(hash(i, key.length * 7 + 1) * 32), Math.floor(hash(i, key.length * 7 + 2) * 32), 2, 1, dots[i % dots.length]);
  if (extra) extra(g);
}, null);
A.desert = () => ground('desert', '#e6c88c', ['#d8b676', '#f1d9a6', '#cfa865'], g => { for (let y = 4; y < 32; y += 9) for (let x = 0; x < 32; x += 2) px(g, x, y + Math.round(Math.sin(x / 4) * 1.5), 2, 1, '#d4ae6e'); });
A.asphalt = () => ground('asphalt', '#5b5f66', ['#4d5157', '#686c73', '#53575d'], g => { line(g, 3, 4, 12, 13, 1, '#3d4046'); line(g, 12, 13, 15, 22, 1, '#3d4046'); px(g, 20, 27, 6, 2, '#c8a83a'); px(g, 24, 2, 2, 2, '#7a7e86'); });
A.graveGround = () => ground('graveg', '#3d3741', ['#332e38', '#4a4350', '#3f4a38'], g => { for (let i = 0; i < 5; i++) px(g, Math.floor(hash(i, 81) * 28), Math.floor(hash(i, 82) * 28), 3, 2, '#55473a'); });
A.dojoFloor = () => ground('dojofl', '#b08452', ['#a07644', '#bf9462'], g => { for (let y = 0; y < 32; y += 8) px(g, 0, y, 32, 1, '#7d5a34'); for (let y = 0; y < 32; y += 8) px(g, (y * 3) % 32, y, 1, 8, '#7d5a34'); }); // 第 48 輪：武道訓練場木地板
A.dungeonFloor = () => ground('dgfloor', '#4a4650', ['#3c3842', '#57525e'], g => { for (let y = 0; y < 32; y += 8) { px(g, 0, y, 32, 1, '#2e2b33'); for (let x = (y / 8) % 2 ? 4 : 0; x < 32; x += 8) px(g, x, y, 1, 8, '#2e2b33'); } });

// ── 道具、建築物（sprite）──────────────────────────────────────────────
A.cactus = v => mk('cactus' + v, 16, 26, g => {
  const C = '#5a9a4a', Dk = '#3f7a35';
  px(g, 6, 3, 5, 23, C); px(g, 7, 3, 1, 23, '#79b866'); px(g, 6, 2, 5, 1, Dk);
  if (v % 2) { px(g, 1, 9, 4, 3, C); px(g, 1, 4, 3, 6, C); px(g, 11, 13, 4, 3, C); px(g, 12, 8, 3, 6, C); } else { px(g, 11, 7, 4, 3, C); px(g, 12, 2, 3, 6, C); }
  px(g, 8, 1, 1, 1, '#ff80ab');
}, '#24401e');
A.rock = v => mk('rock' + v, 20, 12, g => { blob(g, 10, 7, 9, 5, v ? '#a1887f' : '#8d7b6a'); blob(g, 8, 5, 5, 3, v ? '#bcaaa4' : '#a1917f'); px(g, 12, 9, 4, 1, '#6d5c4c'); }, '#3e2f24');
A.tomb = v => mk('tomb' + v, 14, 16, g => {
  if (v % 3 === 2) { px(g, 6, 1, 2, 14, '#8d6e63'); px(g, 2, 4, 10, 2, '#8d6e63'); px(g, 3, 14, 8, 2, '#5d4037'); return; }
  px(g, 2, 4, 10, 11, '#90939b'); blob(g, 7, 4, 5, 3, '#90939b'); px(g, 3, 4, 3, 10, '#a9acb4'); px(g, 5, 6, 4, 1, '#5f626a'); px(g, 6, 5, 2, 4, '#5f626a'); px(g, 1, 14, 12, 2, '#4a4f3a');
  if (v % 3 === 1) px(g, 9, 9, 2, 4, '#4f6b3a');
}, '#24222a');
A.streetlight = () => mk('slight', 12, 34, g => { px(g, 5, 4, 2, 30, '#455a64'); px(g, 5, 3, 6, 2, '#455a64'); px(g, 8, 5, 3, 2, '#fff59d'); px(g, 3, 32, 6, 2, '#37474f'); }, '#1c2226');
A.wreck = () => mk('wreck', 34, 16, g => { px(g, 2, 7, 30, 6, '#8d3b2f'); px(g, 8, 2, 16, 6, '#6d2e25'); px(g, 10, 3, 5, 4, '#37474f'); px(g, 17, 3, 5, 4, '#37474f'); blob(g, 8, 13, 3, 3, '#212121'); blob(g, 26, 13, 3, 3, '#212121'); px(g, 3, 8, 2, 2, '#ffd740'); for (let i = 0; i < 6; i++) px(g, 4 + i * 5, 10, 2, 1, '#5d2a22'); }, '#1c1416');
A.barrel = () => mk('barrel', 12, 14, g => { px(g, 1, 1, 10, 13, '#8d5a34'); px(g, 1, 3, 10, 1, '#4e342e'); px(g, 1, 10, 10, 1, '#4e342e'); px(g, 3, 1, 1, 13, '#a87444'); }, '#2e1e14');
A.cross = () => mk('cross', 10, 14, g => { px(g, 4, 0, 2, 14, '#ffd54f'); px(g, 1, 3, 8, 2, '#ffd54f'); px(g, 4, 0, 1, 14, '#fff59d'); }, '#6d4c1a');
A.torch = f => mk('torch' + f, 8, 20, g => { px(g, 3, 8, 2, 12, '#6d4c41'); blob(g, 4, 5, 2, 3, '#ff9100'); px(g, 3 + (f ? 1 : 0), 2, 2, 3, '#ffea00'); px(g, 4, 0 + (f ? 1 : 0), 1, 2, '#fff59d'); }, null);
// 寶箱：open＝打開了
A.chest = open => mk('chest' + (open ? 1 : 0), 22, 18, g => {
  px(g, 2, 8, 18, 10, '#8d5a34'); px(g, 2, 8, 18, 2, '#6d4026'); px(g, 2, 13, 18, 1, '#c79a2c'); px(g, 3, 9, 1, 9, '#c79a2c'); px(g, 18, 9, 1, 9, '#c79a2c');
  if (open) { px(g, 2, 1, 18, 5, '#6d4026'); px(g, 2, 1, 18, 1, '#c79a2c'); px(g, 4, 6, 14, 3, '#3b2416'); }
  else { px(g, 2, 3, 18, 6, '#a0663a'); px(g, 2, 3, 18, 1, '#c79a2c'); px(g, 9, 6, 4, 5, '#ffd54f'); px(g, 10, 8, 2, 2, '#6d4c1a'); px(g, 5, 4, 3, 1, '#d79b5e'); }
}, '#2e1e14');
A.crate = () => mk('crate', 20, 18, g => { px(g, 1, 2, 18, 16, '#b07a46'); px(g, 1, 2, 18, 2, '#8d5a34'); px(g, 1, 9, 18, 1, '#8d5a34'); px(g, 1, 16, 18, 2, '#8d5a34'); line(g, 2, 4, 17, 15, 1, '#8d5a34'); px(g, 8, 6, 2, 2, '#ffb74d'); px(g, 12, 11, 1, 1, '#ffb74d'); }, '#3b2416');
// 沙丘
A.dune = v => mk('dune' + v, 48, 14, g => { blob(g, 24, 13, 23, 10, v ? '#e2c084' : '#dab676'); blob(g, 20, 11, 15, 6, '#efd6a2'); for (let x = 6; x < 42; x += 5) px(g, x, 9 + Math.round(Math.sin(x) * 1), 3, 1, '#c9a463'); }, null);

// ── 地標（城市遺跡）：大張 sprite ──────────────────────────────────────
A.landmark = function (kind) {
  // 細小風化只落在地標內，留住拱門、鳥居和塔尖的輪廓。
  function weather(g, w, h, material) {
    const image = g.getImageData(0, 0, w, h), data = image.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      if (!data[p + 3]) continue;
      const cluster = hash(Math.floor(x / 3), Math.floor(y / 2), 114);
      const grain = hash(x, y, 115);
      const moss = material !== 'copper' && y > h * 0.6 && cluster > 0.80 && grain > 0.42;
      const shift = (grain - 0.5) * 10 + (cluster > 0.82 ? 8 : cluster < 0.19 ? -12 : 0);
      for (let k = 0; k < 3; k++) {
        const soft = data[p + k] * 0.88 + [118, 120, 113][k] * 0.12;
        data[p + k] = moss ? soft * 0.56 + [107, 124, 87][k] * 0.44 : soft + shift;
      }
    }
    g.putImageData(image, 0, 0);
  }
  if (kind === 'tp101') return mk('lm101', 34, 144, g => {
    const glass = ['#62948b', '#4f7d77', '#385954'];
    const ledge = '#bcceb3', metal = '#758b7d', shadow = '#2e4945';
    const cx = 17;

    // 細尖塔、塔冠，再接到八節上寬下窄的竹節塔身。
    px(g, 16, 1, 2, 14, '#b5b6a2');
    px(g, 16, 1, 1, 11, '#e0d8b8');
    px(g, 15, 10, 4, 5, shadow);
    px(g, 14, 14, 6, 5, glass[1]); px(g, 14, 14, 6, 1, ledge);
    px(g, 12, 18, 10, 6, glass[1]); px(g, 12, 18, 10, 2, metal);
    px(g, 11, 23, 12, 3, shadow); px(g, 12, 24, 10, 1, glass[0]);

    for (let tier = 0; tier < 8; tier++) {
      const y = 26 + tier * 10, half = tier < 3 ? 11 : tier < 6 ? 12 : 13;
      for (let row = 0; row < 9; row++) {
        const inset = Math.floor(row / 2), left = cx - half + inset, right = cx + half - inset;
        px(g, left, y + row, cx + 3 - left, 1, row === 0 ? ledge : glass[0]);
        px(g, cx + 3, y + row, right - cx - 3, 1, row === 0 ? metal : glass[1]);
        if (row > 0) {
          px(g, left, y + row, 1, 1, metal);
          px(g, right - 1, y + row, 1, 1, shadow);
        }
        if (row >= 2 && row <= 7) {
          for (const x of [cx - 5, cx - 2, cx + 2, cx + 5]) {
            if (x > left && x < right - 1) px(g, x, y + row, 1, 1,
              row % 3 === 0 ? glass[2] : x < cx ? '#97b5a3' : '#6b9789');
          }
        }
      }
      const neck = half - 5;
      px(g, cx - neck, y + 9, neck * 2, 1, shadow);
    }

    // 收腰後往下放寬的長底座，底邊留出入口和裙樓。
    for (let row = 0; row < 29; row++) {
      const half = 7 + Math.floor(row / 5), y = 106 + row;
      px(g, cx - half, y, half * 2, 1, glass[1]);
      px(g, cx - half, y, 2, 1, metal);
      px(g, cx + 5, y, half - 5, 1, glass[2]);
      for (const x of [cx - 5, cx - 2, cx + 1, cx + 4]) {
        px(g, x, y, 1, 1, row % 4 === 3 ? glass[2] : '#83a297');
      }
    }
    px(g, 4, 134, 26, 10, '#526b62');
    px(g, 4, 134, 26, 2, ledge);
    px(g, 7, 138, 20, 2, metal);
    for (const x of [8, 12, 20, 24]) px(g, x, 140, 2, 4, glass[2]);
    px(g, 15, 138, 4, 6, '#31413d');
    weather(g, 34, 144, 'glass');
  }, '#2e4945');
  if (kind === 'cks') return mk('lmcks', 70, 46, g => {
    px(g, 2, 38, 66, 8, '#e8e4da'); for (let x = 2; x < 68; x += 3) px(g, x, 40 + (x % 2), 2, 1, '#c8c3b6');
    px(g, 26, 36, 18, 10, '#d8d3c6'); for (let y = 36; y < 46; y += 2) px(g, 26, y, 18, 1, '#bdb7a8');
    px(g, 12, 18, 46, 20, '#f5f2ea'); px(g, 12, 18, 46, 2, '#d8d3c6'); px(g, 30, 24, 10, 14, '#3a5f9e'); px(g, 32, 26, 6, 12, '#24467e');
    for (const x of [16, 22, 46, 52]) px(g, x, 22, 3, 16, '#e4e0d6');
    px(g, 8, 13, 54, 6, '#2f56a8'); px(g, 6, 17, 58, 2, '#24467e'); px(g, 16, 7, 38, 6, '#2f56a8'); px(g, 14, 11, 42, 2, '#24467e');
    px(g, 33, 2, 4, 5, '#ffd54f'); px(g, 34, 0, 2, 2, '#ffd54f'); px(g, 20, 8, 30, 1, '#4f74c4'); px(g, 12, 14, 46, 1, '#4f74c4');
    px(g, 56, 20, 6, 6, '#c8c3b6'); px(g, 58, 14, 3, 5, '#526c88');
    for (const [x0, x1, y] of [[17, 53, 9], [9, 59, 15]]) {
      for (let x = x0; x < x1; x += 3) px(g, x, y, 1, 2, '#728da3');
    }
    for (const x of [16, 22, 46, 52]) px(g, x + 2, 24, 1, 12, '#a9a89d');
    for (let x = 6; x < 65; x += 4) px(g, x, 43, 2, 1, '#9d9a8b');
    weather(g, 70, 46, 'stone');
  }, '#2a2a30');
  if (kind === 'torii') return mk('lmtorii', 44, 36, g => {
    const R = '#d7372b', Dk = '#a3241b';
    px(g, 8, 8, 4, 28, R); px(g, 32, 8, 4, 28, R); px(g, 8, 8, 1, 28, '#ef6a5e'); px(g, 32, 8, 1, 28, '#ef6a5e');
    px(g, 6, 33, 8, 3, '#2b2b2b'); px(g, 30, 33, 8, 3, '#2b2b2b');
    px(g, 3, 13, 38, 3, R); px(g, 20, 8, 4, 6, R);
    px(g, 0, 3, 44, 3, '#2b2b2b'); px(g, 0, 2, 4, 2, '#2b2b2b'); px(g, 40, 2, 4, 2, '#2b2b2b'); px(g, 2, 6, 40, 3, R); px(g, 2, 8, 40, 1, Dk);
    px(g, 19, 9, 6, 4, '#373738'); px(g, 20, 10, 4, 2, '#d9b777');
    for (const x of [8, 32]) {
      px(g, x + 2, 17, 2, 16, '#943d33');
      for (const y of [18, 25, 30]) px(g, x, y, 2, 1, '#c88670');
    }
    for (let x = 4; x < 42; x += 5) px(g, x, 4, 2, 1, '#6c6760');
    weather(g, 44, 36, 'wood');
  }, '#3a120e');
  if (kind === 'colo') return mk('lmcolo', 88, 40, g => {
    const S = '#d9b98a', Dk = '#a88457', Lt = '#ead2a8';
    // 右邊坍塌
    for (let x = 0; x < 88; x++) { const top = x < 58 ? 2 : Math.min(30, 2 + (x - 58) * 0.9 + Math.sin(x) * 2); px(g, x, Math.round(top), 1, 40 - Math.round(top), S); }
    for (let row = 0; row < 3; row++) {
      const y = 6 + row * 11;
      g.globalCompositeOperation = 'source-atop';
      px(g, 0, y - 2, 88, 1, Dk);
      g.globalCompositeOperation = 'source-over';
      for (let x = 3; x < 86; x += 8) { const top = x < 58 ? 2 : 2 + (x - 58) * 0.9; if (y < top + 2) continue; px(g, x, y, 5, 8, '#5a4128'); px(g, x + 1, y - 1, 3, 1, '#5a4128'); px(g, x, y, 1, 8, Dk); }
    }
    px(g, 0, 2, 58, 2, Lt); for (let i = 0; i < 8; i++) px(g, 60 + i * 3, 36 - (i % 3), 3, 4, Dk);
    g.globalCompositeOperation = 'source-atop';
    for (let y = 4; y < 39; y += 5) {
      for (let x = (y % 2) * 3; x < 88; x += 7) {
        px(g, x, y, 2 + x % 3, 1, 'rgba(131,104,78,.32)');
      }
    }
    g.globalCompositeOperation = 'source-over';
    for (let y = 7; y <= 29; y += 11) for (let x = 8; x <= 56; x += 8) px(g, x, y, 1, 6, '#d7bc92');
    weather(g, 88, 40, 'stone');
  }, '#3e2c18');
  if (kind === 'liberty') return mk('lmlib', 30, 76, g => {
    const C = '#6f9d8e', Dk = '#426d65', Lt = '#a7c6ae';
    px(g, 6, 56, 18, 20, '#a8a293'); px(g, 4, 54, 22, 3, '#8d877a'); px(g, 8, 60, 14, 2, '#8d877a'); px(g, 10, 66, 10, 8, '#7d776b');
    px(g, 9, 28, 12, 27, C); px(g, 8, 44, 14, 11, C); px(g, 10, 30, 2, 24, Lt); px(g, 16, 34, 1, 20, Dk); px(g, 19, 40, 1, 14, Dk);
    px(g, 5, 34, 5, 6, C); px(g, 4, 36, 3, 8, Dk); // 抱著石板
    px(g, 19, 12, 3, 18, C); px(g, 20, 12, 1, 18, Lt); px(g, 18, 9, 5, 4, '#c79a2c'); blob(g, 20, 6, 2, 3, '#ffab00'); px(g, 20, 3, 1, 2, '#fff59d');
    blob(g, 14, 23, 4, 4, C); px(g, 13, 22, 1, 1, Dk); px(g, 16, 22, 1, 1, Dk);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + i * 0.8 / 6); px(g, 14 + Math.round(Math.cos(a) * -6), 19 - Math.round(Math.sin(a) * 6), 2, 2, Lt); }
    px(g, 10, 19, 9, 2, Dk);
    line(g, 11, 27, 15, 34, 1, Lt);
    line(g, 13, 34, 11, 49, 1, '#91b29f');
    line(g, 16, 37, 18, 52, 1, Dk);
    line(g, 12, 48, 9, 53, 1, Dk);
    px(g, 18, 9, 5, 2, '#b99a66');
    px(g, 19, 5, 2, 3, '#e8c889');
    px(g, 7, 57, 16, 1, '#c5bba3'); px(g, 7, 71, 16, 1, '#898472');
    px(g, 8, 63, 2, 7, '#beb5a0'); px(g, 20, 63, 2, 7, '#8b8779');
    weather(g, 30, 76, 'copper');
  }, '#1f3d34');
  return A.rock(0);
};
// 廢墟大樓牆面（box 用的貼圖）
A.ruinWall = function (v, w, h) {
  return mk('ruin' + v + '_' + w + '_' + h, w * 8, h * 8, g => {
    const base = ['#8a8f98', '#9c8f84', '#7f8a86'][v % 3];
    px(g, 0, 0, w * 8, h * 8, base);
    for (let y = 2; y < h * 8 - 4; y += 8) for (let x = 2; x < w * 8 - 3; x += 6) { const broken = hash(x, y + v * 13) < 0.2; px(g, x, y, 3, 4, broken ? '#2b2b2b' : '#4b6070'); if (!broken) px(g, x, y, 1, 1, '#7fa0b3'); }
    for (let i = 0; i < w * h / 3; i++) px(g, Math.floor(hash(i, v + 31) * w * 8), Math.floor(hash(i, v + 32) * h * 8), 1, 3, sh(base, -0.3));
    for (let x = 0; x < w * 8; x += 3) px(g, x, h * 8 - 2, 2, 2, '#4f7a3a');
  }, null);
};

// ── 新的 NPC：修女、神槍手威斯特（18×26，面向玩家）──────────────────────────
const NPCS = {
  nun: f => mk('npcnun' + f, 18, 26, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(5, 22, 3, 3, '#2b2b33'); p(10, 22, 3, 3, '#2b2b33');
    p(3, 13 + b, 12, 10 - b, '#25232c'); p(6, 14 + b, 6, 3, '#f5f5f5'); p(8, 16 + b, 2, 5, '#ffd54f'); p(7, 17 + b, 4, 1, '#ffd54f');
    p(3, 2 + b, 12, 12, '#25232c'); p(5, 4 + b, 8, 8, '#f6d2b0'); p(4, 3 + b, 10, 2, '#f5f5f5');
    p(6, 7 + b, 2, 2, '#2b1d1a'); p(10, 7 + b, 2, 2, '#2b1d1a'); p(5, 9 + b, 1, 1, '#ff9eb5'); p(12, 9 + b, 1, 1, '#ff9eb5'); p(8, 10 + b, 2, 1, '#a0523d');
    p(1, 15 + b, 2, 6, '#25232c'); p(15, 15 + b, 2, 6, '#25232c'); p(1, 20, 2, 2, '#f6d2b0'); p(15, 20, 2, 2, '#f6d2b0');
  }, '#120f16'),
  wes: f => mk('npcwes' + f, 22, 28, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(7, 24, 3, 4, '#4e342e'); p(12, 24, 3, 4, '#4e342e'); p(6, 26, 4, 2, '#3e2723'); p(12, 26, 4, 2, '#3e2723');
    p(6, 15 + b, 10, 10 - b, '#5d6b7a'); p(5, 14 + b, 12, 6, '#b5462f'); for (let x = 5; x < 17; x += 3) p(x, 16 + b, 2, 1, '#f2c14e'); p(6, 21, 10, 1, '#6d4c41'); p(10, 21, 2, 1, '#ffd54f');
    p(6, 6 + b, 10, 9, '#d9a066'); p(6, 11 + b, 10, 2, '#6d4c41'); p(8, 13 + b, 6, 1, '#6d4c41'); p(10, 12 + b, 2, 1, '#d9a066');
    p(8, 8 + b, 2, 2, '#2b1d1a'); p(12, 8 + b, 2, 2, '#2b1d1a');
    p(2, 5 + b, 18, 2, '#6d4c41'); p(6, 1 + b, 10, 5, '#8d6e4a'); p(6, 4 + b, 10, 1, '#4e342e'); p(1, 4 + b, 2, 1, '#6d4c41'); p(19, 4 + b, 2, 1, '#6d4c41');
    p(17, 17 + b, 4, 2, '#37474f'); p(19, 19 + b, 2, 3, '#6d4c41'); p(3, 16 + b, 2, 6, '#b5462f'); p(3, 21, 2, 2, '#d9a066');
  }, '#2b1d1a'),
};
const oldNpc = A.npc;
A.npc = (kind, f = 0) => (NPCS[kind === 'church' ? 'nun' : kind === 'cabin' ? 'wes' : kind] ? NPCS[kind === 'church' ? 'nun' : kind === 'cabin' ? 'wes' : kind](f % 2) : oldNpc(kind, f));
})();
