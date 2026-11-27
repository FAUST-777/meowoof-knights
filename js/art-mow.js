// 第 97 輪：無雙割草的像素圖：圓鋸、圓鋸砲台、特價無人機
window.G = window.G || {};
(function () {
const A = G.A, px = A.px, cache = {};
const mk = (key, w, h, fn, outline = '#0a0a10') => {
  if (cache[key]) return cache[key];
  const c = A.cv(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn((x, y, ww, hh, col) => px(g, x, y, ww, hh, col)); if (outline) A.outline(c, outline);
  return (cache[key] = c);
};
const disc = (p, cx, cy, r, col) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) p(cx + x, cy + y, 1, 1, col); };
// 圓鋸片：鋸齒＋紅色中心（飛行時整張圖旋轉）
function blade(p, cx, cy, r) {
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; p(Math.round(cx + Math.cos(a) * (r + 1)), Math.round(cy + Math.sin(a) * (r + 1)), 1, 1, '#eceff1'); }
  disc(p, cx, cy, r, '#b0bec5'); disc(p, cx, cy, r - 1, '#cfd8dc');
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; p(Math.round(cx + Math.cos(a) * (r - 1)), Math.round(cy + Math.sin(a) * (r - 1)), 1, 1, '#78909c'); }
  disc(p, cx, cy, 1, '#e53935'); p(cx, cy, 1, 1, '#ffcdd2');
}
// 第 98 輪：寄生子母飛彈（藍色）
const msl0 = A.missile;
A.missile = kind => kind !== 'para' ? msl0(kind) : mk('mslpara', 16, 9, p => {
  const F = (c, x, y, w, h) => p(x + 7, y + 4, w, h, c);
  F('#1e88e5', -5, -1, 9, 3); F('#90caf9', -4, -1, 7, 1); F('#e3f2fd', 4, -1, 2, 3); F('#00e5ff', 6, 0, 1, 1); F('#0d47a1', -7, -3, 3, 2); F('#0d47a1', -7, 2, 3, 2); F('#80deea', -1, 0, 2, 1);
}, '#05080a');
A.mowSaw = () => mk('mowsaw', 13, 13, p => blade(p, 6, 6, 4));
// 圓鋸砲台：三腳架＋機身＋前面一片圓鋸
A.mowTurret = (f = 0, pose, v = 0) => mk('mowtur' + (f % 2) + (pose === 'attack' ? 'a' : ''), 22, 22, p => {
  const a = pose === 'attack';
  p(4, 19, 3, 2, '#37474f'); p(15, 19, 3, 2, '#37474f'); p(9, 20, 4, 1, '#37474f');
  p(6, 16, 2, 4, '#546e7a'); p(14, 16, 2, 4, '#546e7a'); p(10, 15, 2, 5, '#546e7a');
  p(4, 9, 13, 7, '#5d6b3a'); p(5, 10, 11, 1, '#7c8b4e'); p(4, 15, 13, 1, '#3e4826'); p(6, 12, 2, 2, '#ffb300'); p(9, 12, 5, 1, '#2e3519');
  p(7, 6, 6, 3, '#455a64'); p(8, 7, 2, 1, a ? '#ff5252' : '#80deea');
  blade(p, 16, 11 - (a ? 1 : 0), 4 + (f % 2 && !a ? 0 : 0));
});
// 特價無人機：黃色機身、紅色「特價」牌、上面兩個螺旋槳（f 切換）、下面一支機槍
A.mowDrone = (f = 0) => mk('mowdrone' + (f % 2), 24, 15, p => {
  const r = f % 2 ? [1, 7, 15, 22] : [3, 5, 17, 20];
  p(r[0], 1, r[1] - r[0] + 1, 1, '#cfd8dc'); p(r[2], 1, r[3] - r[2] + 1, 1, '#cfd8dc');
  p(4, 2, 1, 2, '#607d8b'); p(19, 2, 1, 2, '#607d8b'); p(3, 3, 18, 2, '#546e7a');
  p(5, 5, 14, 6, '#fdd835'); p(6, 5, 12, 1, '#fff59d'); p(5, 10, 14, 1, '#c6a700');
  p(7, 6, 7, 3, '#e53935'); p(8, 7, 5, 1, '#ffffff'); p(15, 7, 2, 2, '#212121'); p(15, 7, 1, 1, '#80deea');
  p(9, 11, 3, 2, '#37474f'); p(11, 12, 7, 1, '#263238'); p(18, 12, 1, 1, f % 2 ? '#ffeb3b' : '#263238');
});
})();
