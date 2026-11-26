// 第 73 輪：新 NPC 卡莉的像素圖（四隻任務 Boss 的圖用 GPT 的造型稿，在 js/quest-boss-pixels.js）
window.G = window.G || {};
(function () {
const A = G.A, px = A.px, cache = {};
const blob = (g, cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
const line = (g, x0, y0, x1, y1, w, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) px(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, col); };
const tri = (g, col, pts) => { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); };
const mk = (key, w, h, fn, outline = '#0a0a10') => {
  if (cache[key]) return cache[key];
  const c = A.cv(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn(g); if (outline) A.outline(c, outline);
  return (cache[key] = c);
};

// ── 卡莉：灰白短髮、綠眼、臉頰一道疤、白襯衫＋黑背心、背後一把劍 ──────────────
const npc0 = A.npc;
A.npc = (kind, f = 0) => kind !== 'kali' ? npc0(kind, f) : mk('npckali' + (f % 2), 20, 29, g => {
  const b = f % 2, p = (x, y, w, h, c) => px(g, x, y, w, h, c), HR = '#d9dde2', HR2 = '#b8bec6';
  line(g, 3, 1, 16, 24, 1, '#cfd8dc'); p(2, 0, 2, 2, '#5d4037'); p(1, 2, 4, 1, '#b0bec5');                              // 背後的劍
  p(6, 23, 3, 6, '#3e2c22'); p(11, 23, 3, 6, '#3e2c22'); p(5, 27, 4, 2, '#1f1712'); p(11, 27, 4, 2, '#1f1712');
  p(4, 12 + b, 12, 12 - b, '#f3efe6'); p(5, 13 + b, 10, 7, '#2b2b30'); p(9, 13 + b, 2, 7, '#f3efe6'); p(4, 20, 12, 2, '#5d4037'); p(9, 20, 2, 2, '#c0a060');
  p(1, 13 + b, 3, 8, '#f3efe6'); p(16, 13 + b, 3, 8, '#f3efe6'); p(1, 21, 3, 2, '#3e2c22'); p(16, 21, 3, 2, '#3e2c22');
  p(6, 3 + b, 8, 9, '#f0cfb0');
  p(5, 1 + b, 10, 3, HR); p(5, 3 + b, 2, 7, HR); p(13, 3 + b, 2, 6, HR); p(7, 1 + b, 4, 2, '#f5f7f9'); p(4, 4 + b, 1, 4, HR2); p(12, 2 + b, 2, 3, HR2);
  p(7, 6 + b, 2, 2, '#2e7d32'); p(11, 6 + b, 2, 2, '#2e7d32'); p(7, 6 + b, 1, 1, '#a5d6a7'); p(11, 6 + b, 1, 1, '#a5d6a7');
  p(12, 8 + b, 1, 3, '#c98a7a'); p(9, 10 + b, 2, 1, '#b5655a');
}, '#101216');
})();
