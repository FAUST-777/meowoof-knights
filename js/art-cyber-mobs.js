// 第 167 輪：賽博大地圖小怪的像素圖。每個物種一套畫法，用自然配色＋地區螢光點綴，最後自動描黑邊。
(function () {
const { A } = G, INK = '#27212d';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
// 名字 → [主色, 亮色, 特徵色]
const PAL = {
  冰晶角羊: ['#d5e0e6', '#ffffff', '#8fa2ad'], 裂脊雪豹: ['#d9dde0', '#f6f7f7', '#5e6872'], 霜翼雪鴞: ['#e6edf1', '#ffffff', '#f2b33d'], 凍甲雪兔: ['#e3eaee', '#ffffff', '#9ec4d6'],
  荒寒麝牛: ['#5a4535', '#d8c7a8', '#3a2c22'], 螢腱冰蟻: ['#4a576b', '#8095b0', '#2e3644'], 鑽冰旅鼠: ['#a07a52', '#e6d3b4', '#3b2d24'], 白噪雷鳥: ['#d6d5cc', '#f6f6f0', '#d24a3f'],
  電角草鹿: ['#a86e3c', '#ead0a6', '#5e3c22'], 菌背野豬: ['#5c4434', '#94735a', '#e6b8a8'], 裂皮野兔: ['#a68562', '#ddc8aa', '#6d553e'], 螢翅草蜢: ['#6b9e3e', '#b4dc74', '#3f6224'],
  纜線鼠: ['#6c6767', '#aaa3a0', '#e3a8a8'], 玻璃翅鴿: ['#8890a0', '#c8ced9', '#f0b040'], 接合工蟻: ['#8a4a38', '#c48262', '#4b2a22'], 合金裂背蟑螂: ['#6a4430', '#b4875e', '#3a241a'],
  灰燼巨鴉: ['#30303a', '#5e5e70', '#20202a'], 螢囊輻鼠: ['#7c795a', '#bdb88e', '#e3a8a8'], 熔甲蠍: ['#6e3524', '#c8683c', '#3e1c14'], 雙尾塵蜥: ['#9e8866', '#d6c297', '#6a5a44'],
  磁瘤羚羊: ['#c08a55', '#f2dcb4', '#5a3a22'], 砾甲角蜥: ['#a8744c', '#dcb07e', '#6c4a30'], 砂晶毒蠍: ['#c4a05c', '#f2d896', '#7a6030'], 鏡翼禿鷹: ['#4c3c32', '#8a7462', '#d9a08a'],
  根脈水蛙: ['#4e8a3a', '#a6d27a', '#2e5a22'], 苔囊水蛇: ['#4a6a38', '#a2bc6c', '#26381e'], 共生水龜: ['#5a6c3e', '#9aa86a', '#7a8a5a'], 光冠白鷺: ['#f0f0ea', '#ffffff', '#e8c040'],
  珊瑚寄居蟹: ['#d9583e', '#ff9e7a', '#e8cba2'], 電刺潮汐鰩: ['#577a8a', '#a8c8d2', '#2e4652'], 塑膜海鷗: ['#e8ebee', '#ffffff', '#f0c040'], 銅殼海龜: ['#b8733a', '#e6a868', '#7c8a5a'],
};
// 把半透明邊抹乾淨（保持像素感），再描一圈黑邊
function finish(c) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] < 110 ? 0 : 255;
  g.putImageData(d, 0, 0);
  const sil = A.cv(c.width, c.height), sg = sil.getContext('2d');
  sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = INK; sg.fillRect(0, 0, c.width, c.height);
  const o = A.cv(c.width, c.height), og = o.getContext('2d');
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) og.drawImage(sil, dx, dy);
  og.drawImage(c, 0, 0);
  return o;
}
function pen(g) {
  const fill = c => { g.fillStyle = c; g.fill(); };
  return {
    R: (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); },
    P: (c, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); fill(c); },
    E: (c, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fill(c); },
    L: (c, w, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); },
  };
}

const DRAW = {};
// 有蹄類：角羊／草鹿／羚羊
DRAW.hoof = (d, kind) => {
  const { R, P, E, L, m, lt, dk, sp, gl, a, atk, f, has } = d;
  const hx = atk ? 3 : 0, hy = atk ? 4 : 0;
  const leg = (x, o, c) => { L(c, 2.2, [[x, 23], [x + o * .6, 28], [x + o, 32]]); R(INK, x + o - 1, 32, 3, 2); };
  leg(15, -a, dk); leg(28, a, dk);
  E(m, 8, 15, 2, 3); E(m, 19, 19, 11, 6.5); E(lt, 20, 22.5, 8, 2.8);
  leg(12, a, m); leg(25, -a, m);
  P(m, [[25, 15], [30 + hx, 6 + hy], [35 + hx, 8 + hy], [31, 20]]);
  E(m, 34 + hx, 8 + hy, 4, 3.2); E(lt, 38 + hx, 10 + hy, 3, 2); R(INK, 40 + hx, 9 + hy, 1, 1); R(INK, 35 + hx, 7 + hy, 1, 1);
  P(dk, [[31 + hx, 7 + hy], [27 + hx, 5 + hy], [30 + hx, 9 + hy]]);
  if (kind === 'goat') {
    L(sp, 2.2, [[33 + hx, 5 + hy], [31 + hx, 1 + hy], [27 + hx, 1 + hy], [26 + hx, 4 + hy]]);
    P(lt, [[37 + hx, 12 + hy], [39 + hx, 12 + hy], [38 + hx, 16 + hy]]); // 鬍子
    for (const x of [13, 18, 23]) P(gl, [[x, 14], [x + 1.5, 9 + (x % 2)], [x + 3, 14]]); // 冰晶
  } else if (kind === 'deer') {
    for (const s of [0, 3]) { L(sp, 1.4, [[33 + hx - s, 5 + hy], [32 + hx - s, 0], [30 + hx - s, 0]]); L(sp, 1.2, [[32.5 + hx - s, 2], [35 + hx - s, 0]]); }
    R(gl, 29 + hx + (f ? 3 : 0), 0, 2, 1); R(gl, 35 + hx - (f ? 3 : 0), 0, 1, 2); // 電火花
    for (const x of [12, 17, 22, 27]) R(lt, x, 15, 2, 1);
  } else {
    L(INK, 1.6, [[32 + hx, 6 + hy], [26 + hx, 0]]); L(sp, 1.6, [[34 + hx, 6 + hy], [29 + hx, 0]]);
    for (const [x, y] of [[14, 16], [20, 15], [25, 18]]) { E(gl, x, y, 1.8, 1.6); R(lt, x - 1, y - 1, 1, 1); } // 磁瘤
    R(INK, 9, 19, 20, 1);
  }
};
DRAW.cat = d => {
  const { R, P, E, L, m, lt, sp, gl, a, atk } = d;
  L(m, 3.6, [[10, 21], [5, 21], [2, 16], [4, 10]]); E(sp, 4, 10, 2, 2);
  for (const [x, o] of [[16, -a], [29, a]]) L(mix(m, INK, .25), 3, [[x, 24], [x + o, 32]]);
  E(m, 20, 22, 12, 5.2); E(lt, 21, 25, 9, 2);
  for (const [x, o] of [[13, a], [26, -a]]) { L(m, 3.2, [[x, 24], [x + o, 32]]); R(lt, x + o - 1, 31, 3, 2); }
  const hx = atk ? 2 : 0;
  E(m, 35 + hx, 18, 5, 4.5); E(lt, 38 + hx, 20, 2.6, 2);
  P(m, [[31 + hx, 15], [32 + hx, 10], [35 + hx, 14]]); P(m, [[35 + hx, 14], [37 + hx, 10], [39 + hx, 15]]);
  R(INK, 40 + hx, 19, 1, 1); R(gl, 36 + hx, 16, 2, 1);
  if (atk) R(INK, 37 + hx, 21, 3, 2);
  for (const [x, y] of [[11, 20], [15, 18], [19, 21], [23, 18], [27, 20], [31, 22], [17, 24], [25, 23]]) { R(sp, x, y, 2, 1); R(sp, x, y + 1, 1, 1); }
  L(gl, 1, [[10, 17.5], [20, 16.8], [29, 18]]);
};
DRAW.ox = d => {
  const { R, P, E, L, m, lt, dk, gl, a, atk } = d;
  for (const [x, o] of [[12, a], [17, -a], [25, a], [30, -a]]) R(lt, x + o, 28, 3, 5);
  E(m, 20, 17, 13, 9);
  P(dk, [[7, 17], [34, 17], [34, 26], [31, 29], [28, 27], [25, 30], [22, 27], [19, 30], [16, 27], [13, 30], [10, 27], [7, 25]]);
  R(INK, 10, 33, 23, 1);
  const hx = atk ? 3 : 0;
  E(m, 36 + hx, 21, 5, 5.5); E(dk, 39 + hx, 24, 3, 3); R(lt, 41 + hx, 24, 1, 1);
  P(lt, [[30 + hx, 15], [39 + hx, 15], [40 + hx, 17], [31 + hx, 18]]);
  L(lt, 2.4, [[32 + hx, 17], [30 + hx, 21], [32 + hx, 24]]); L(lt, 2.4, [[38 + hx, 17], [42 + hx, 20], [41 + hx, 23]]);
  R(gl, 37 + hx, 20, 1, 1);
  for (const [x, y] of [[12, 12], [20, 9], [27, 12]]) R(gl, x, y, 1, 1);
};
DRAW.boar = d => {
  const { R, P, E, L, m, lt, dk, sp, gl, a, atk } = d;
  L(dk, 1, [[8, 20], [5, 22], [6, 25]]);
  for (const [x, o] of [[13, a], [18, -a], [25, a], [29, -a]]) { R(dk, x + o, 26, 3, 6); R(INK, x + o, 32, 3, 1); }
  E(m, 19, 21, 12, 7);
  P(dk, [[8, 17], [12, 13], [16, 15], [20, 12], [24, 15], [28, 13], [31, 18], [9, 20]]);
  const hx = atk ? 3 : 0;
  P(m, [[27 + hx, 15], [37 + hx, 19], [42 + hx, 22], [42 + hx, 26], [30 + hx, 28]]);
  E(sp, 42 + hx, 24, 1.6, 2.6); R(INK, 42 + hx, 23, 1, 1); R(INK, 42 + hx, 25, 1, 1);
  P('#f4efe0', [[37 + hx, 26], [40 + hx, 21], [39 + hx, 27]]);
  P(dk, [[30 + hx, 16], [29 + hx, 11], [33 + hx, 16]]); R(INK, 35 + hx, 19, 1, 1);
  for (const [x, h] of [[13, 3], [19, 4], [25, 3]]) { R(lt, x, 12 - h, 1, h + 1); E(gl, x + .5, 11 - h, 2.6, 1.5); R('#ffffff', x - 1, 10 - h, 1, 1); } // 菌菇
};
DRAW.hare = (d) => {
  const { R, P, E, L, m, lt, dk, sp, gl, f, moving, has } = d;
  const hop = moving && f ? -2 : 0;
  d.g.translate(0, hop);
  E(lt, 9, 22, 3, 3);
  E(m, 17, 24, 8, 6.5); E(m, 22, 21, 8, 6); E(lt, 27, 25, 4, 4.5);
  E(lt, 15, 31.5, 6.5, 1.6); R(lt, 27, 28, 2, 5); R(lt, 30, 28, 2, 5);
  P(dk, [[29, 13], [30, 1], [33, 2], [32, 13]]);
  P(m, [[26, 13], [23, 1], [27, 0], [30, 12]]); P(sp, [[26, 11], [24.5, 3], [27, 2.5], [28.5, 11]]);
  E(m, 31, 16, 5, 4.4); E(lt, 34, 18, 2.2, 1.6); R(INK, 36, 17, 1, 1); R(INK, 32, 14, 1, 2); R(gl, 32, 14, 1, 1);
  if (has('凍甲')) for (const [x, y] of [[13, 19], [18, 17], [23, 17]]) P(sp, [[x, y + 3], [x + 2, y], [x + 4, y + 3]]);
  else L(gl, 1, [[12, 21], [16, 23], [19, 20], [23, 22]]);
};
DRAW.rat = d => {
  const { R, P, E, L, m, lt, sp, gl, a, atk, has } = d;
  const tail = has('纜線') ? gl : sp;
  L(tail, has('纜線') ? 1.6 : 1.2, [[10, 26], [4, 28], [1, 24], [3, has('旅鼠') ? 22 : 19]]);
  if (has('纜線')) for (const [x, y] of [[4, 28], [1, 24]]) R(INK, x, y - 1, 1, 2);
  for (const [x, o] of [[13, a], [18, -a], [26, a], [30, -a]]) R(sp, x + o, 29, 2, 4);
  E(m, 20, 25, has('旅鼠') ? 11 : 10, has('旅鼠') ? 7 : 6); E(lt, 21, 28.5, 7, 2.5);
  const hx = atk ? 2 : 0;
  P(m, [[27 + hx, 20], [34 + hx, 22], [40 + hx, 26], [34 + hx, 29], [27 + hx, 29]]);
  R(sp, 40 + hx, 25, 2, 2); R(INK, 34 + hx, 23, 1, 1); R(gl, 34 + hx, 22, 1, 1);
  E(INK, 30 + hx, 20, 3, 3.4); E(sp, 30 + hx, 20, 2, 2.4);
  L(lt, .6, [[38 + hx, 26], [43 + hx, 24]]); L(lt, .6, [[38 + hx, 27], [43 + hx, 28]]);
  if (atk) R('#ffffff', 38 + hx, 28, 2, 2);
  if (has('螢囊')) for (const [x, y] of [[14, 20], [19, 19], [24, 21]]) { E(gl, x, y, 2.2, 2); R('#ffffff', x - 1, y - 1, 1, 1); }
  if (has('鑽冰')) P(gl, [[39 + hx, 23], [45, 25.5], [39 + hx, 28]]);
};
DRAW.ant = d => {
  const { R, P, E, L, m, lt, dk, gl, f, a, atk, has } = d;
  const legs = (c, s) => {
    L(c, 1.4, [[22, 22], [17 + s, 17], [12 + s, 32]]); L(c, 1.4, [[23, 22], [24 - s, 16], [26 - s, 32]]); L(c, 1.4, [[24, 22], [31 + s, 18], [35 + s, 32]]);
  };
  legs(dk, -a / 2);
  E(m, 10, 21, 7.5, 5.8); E(lt, 8, 18.5, 3, 1.6);
  for (const x of [8, 11, 14]) L(gl, 1, [[x, 16.5], [x - 1, 26]]);
  E(m, 17.5, 21, 2, 2); E(m, 22.5, 20, 4.8, 3.2);
  legs(INK, a / 2);
  const hx = atk ? 2 : 0;
  E(m, 31 + hx, 18, 5, 4.5); E(INK, 33 + hx, 16.5, 1.7, 1.7); R(gl, 33 + hx, 16, 1, 1);
  const open = atk ? 3 : 0;
  P(lt, [[35 + hx, 19 - open / 2], [41 + hx, 18 - open], [40 + hx, 20 - open], [35 + hx, 21]]); P(lt, [[35 + hx, 21], [40 + hx, 22 + open], [39 + hx, 24 + open], [34 + hx, 23]]);
  const w = f ? 1 : 0;
  L(INK, 1, [[32 + hx, 14], [34 + hx, 7], [40 + hx, 4 + w]]); L(INK, 1, [[30 + hx, 14], [29 + hx, 6], [34 + hx, 2 - w]]);
  if (has('接合')) { R(lt, 20, 18, 5, 2); R(INK, 21, 18, 1, 1); R(INK, 23, 18, 1, 1); }
};
DRAW.hopper = d => {
  const { R, P, E, L, m, lt, dk, gl, f, a, atk, moving } = d;
  if (moving && f) d.g.translate(0, -2);
  L(dk, 1, [[26, 24], [25 + a, 32]]); L(dk, 1, [[31, 24], [33 - a, 32]]);
  E(m, 22, 22, 12, 4.2);
  for (const x of [13, 17, 21]) L(dk, .8, [[x, 19], [x, 25]]);
  P(lt, [[12, 18], [33, 17], [30, 20.5], [11, 21]]); L(gl, 1, [[13, 19.5], [31, 18.5]]);
  P(lt, [[22, 21], [12, 10], [8, 11], [15, 22]]); P(dk, [[14, 13], [11, 11], [13, 18]]);
  const k = atk ? 3 : 0;
  L(dk, 1.6, [[9, 11], [5 - k, 31]]); for (const y of [15, 20, 25]) R(INK, 6 - k * y / 31, y, 1, 1);
  R(INK, 2 - k, 31, 5, 1);
  L(INK, 1, [[29, 23], [30, 30]]);
  E(m, 36, 20, 4.5, 5); E(INK, 37.5, 18, 1.8, 2.1); R(gl, 37, 17, 1, 1); R(dk, 38, 23, 3, 2);
  L(INK, .9, [[36, 15], [30, 4], [23, 1]]); L(INK, .9, [[37, 15], [35, 4], [31, 0]]);
};
DRAW.roach = d => {
  const { R, P, E, L, m, lt, dk, gl, f, a } = d;
  for (const [x, ex] of [[14, 8], [21, 19], [28, 32]]) { L(INK, 1.2, [[x, 26], [ex + a, 33]]); R(INK, (x + ex) / 2, 29, 1, 1); }
  E(m, 21, 24, 14, 6); P(lt, [[8, 24], [21, 19], [35, 23], [21, 25]]);
  L(INK, .8, [[8, 25], [34, 24]]);
  L(gl, 1, [[10, 24.5], [14, 23], [18, 25], [22, 23], [26, 25], [30, 23.5]]);
  R('#ffffff', 15, 20, 7, 1);
  E(dk, 34, 23, 4, 4); R(lt, 33, 21, 2, 1);
  E(m, 38, 26, 2.6, 2.1); R(gl, 39, 25, 1, 1);
  const w = f ? 2 : 0;
  L(d.dk, .6, [[39, 24], [42, 19 + w], [41, 13 + w]]); L(d.dk, .6, [[40, 25], [44, 21 - w], [45, 16 - w]]);
};
DRAW.scorpion = d => {
  const { R, P, E, L, m, lt, dk, gl, a, atk, has } = d;
  for (let i = 0; i < 4; i++) { const x = 13 + i * 4, s = i % 2 ? a : -a; L(INK, 1.1, [[x, 26], [x - 3 + s, 29], [x - 4 + s, 33]]); }
  const k = atk ? 5 : 0;
  L(m, 3.6, [[11, 25], [5, 20], [5, 12], [10 + k * .6, 6], [17 + k, 5 + k]]);
  for (const [x, y] of [[6, 20], [5, 14], [9, 8]]) R(dk, x, y, 2, 1);
  P(gl, [[17 + k, 3 + k], [23 + k, 6 + k], [17 + k, 8 + k]]); R('#ffffff', 18 + k, 5 + k, 1, 1);
  E(m, 19, 26, 10, 4.3);
  for (const x of [14, 18, 22]) L(dk, .8, [[x, 22.5], [x, 29]]);
  E(m, 29, 26, 3, 3); R(INK, 30, 24, 1, 1);
  const o = atk ? 3 : 0;
  L(m, 2.6, [[29, 25], [34, 21], [37, 21]]);
  P(lt, [[36, 18], [43, 18 - o], [44, 20 - o], [39, 21], [43, 22 + o], [42, 24 + o], [36, 24]]);
  L(m, 2.6, [[29, 28], [34, 28], [37, 28]]); P(dk, [[36, 26], [42, 26], [42, 28], [38, 28.5], [42, 30], [36, 30.5]]);
  if (has('熔甲')) { L(gl, 1, [[13, 25], [16, 23], [20, 26], [24, 24]]); }
  else for (const x of [13, 18, 23]) P(gl, [[x, 23], [x + 1.5, 19], [x + 3, 23]]);
};
DRAW.crab = d => {
  const { R, P, E, L, m, lt, sp, gl, a, atk } = d;
  for (const [x, ex] of [[26, 23], [29, 30], [32, 36]]) L(m, 1.6, [[x, 26], [ex + a, 29], [ex + a - 1, 33]]);
  E(sp, 16, 19, 10.5, 9.5); E(mix(sp, INK, .2), 17, 21, 6, 5.5); E(sp, 18, 20.5, 3.5, 3); E(mix(sp, INK, .3), 19, 21, 1.5, 1.4);
  for (const [x, h] of [[10, 6], [14, 8], [18, 5]]) { L(gl, 1.8, [[x, 11], [x - 1, 11 - h]]); L(gl, 1.2, [[x - .5, 9 - h / 2], [x + 2, 7 - h / 2]]); }
  E(m, 29, 24, 5, 4);
  L(INK, 1, [[28, 21], [27, 15]]); L(INK, 1, [[31, 21], [32, 15]]); R(INK, 26, 13, 2, 2); R(INK, 31, 13, 2, 2); R(gl, 26, 13, 1, 1); R(gl, 31, 13, 1, 1);
  const o = atk ? 3 : 0;
  E(m, 37, 23, 4.5, 4); P(lt, [[39, 19 - o], [45, 18 - o], [44, 22], [40, 22]]); P(m, [[40, 23], [45, 24 + o], [44, 26 + o], [39, 26]]);
};
DRAW.lizard = d => {
  const { R, P, E, L, m, lt, dk, gl, a, atk, has } = d;
  if (has('雙尾')) P(dk, [[11, 24], [3, 21 + a], [0, 18 + a], [11, 27]]);
  P(m, [[11, 24], [3, 28], [0, 32], [12, 28]]);
  L(dk, 2, [[17, 26], [14 - a, 29], [12 - a, 32]]); L(dk, 2, [[27, 26], [30 + a, 29], [32 + a, 32]]);
  const horned = has('角蜥');
  E(m, 20, 25, 10, horned ? 5 : 4);
  L(m, 2.2, [[15, 27], [12 + a, 30], [10 + a, 33]]); L(m, 2.2, [[25, 27], [28 - a, 30], [30 - a, 33]]);
  if (horned) for (const x of [12, 16, 20, 24]) P(lt, [[x, 21], [x + 1.5, 17], [x + 3, 21]]);
  else for (const x of [12, 16, 20, 24]) R(lt, x, 22, 2, 1);
  const hx = atk ? 2 : 0;
  P(m, [[28, 22], [36 + hx, 22], [41 + hx, 25], [36 + hx, 28], [28, 28]]);
  R(INK, 34 + hx, 23, 1, 1); R(gl, 35 + hx, 23, 1, 1);
  if (horned) { P(lt, [[31 + hx, 22], [28 + hx, 17], [33 + hx, 22]]); P(lt, [[34 + hx, 22], [34 + hx, 17], [36 + hx, 22]]); }
  if (atk) L('#e05a6a', 1, [[41 + hx, 26], [45, 26]]);
  L(gl, 1, [[11, 26.5], [28, 26]]);
};
DRAW.frog = d => {
  const { R, P, E, L, m, lt, dk, gl, f, moving, atk } = d;
  if (moving && f) d.g.translate(0, -3);
  E(dk, 14, 26, 6.5, 4.5); P(m, [[7, 31], [18, 31], [19, 33], [6, 33]]);
  E(m, 22, 24, 11, 7); E(lt, 25, 28, 7, 3);
  E(m, 27, 16.5, 3.6, 3.6); E(m, 33, 16.5, 3.6, 3.6);
  for (const x of [27, 33]) { E('#f4f0c8', x + .5, 16, 2.2, 2.2); R(INK, x + 1, 16, 1, 2); }
  L(INK, 1, [[29, 23], [38, 21.5]]);
  L(m, 2.2, [[32, 27], [34, 32]]); R(m, 33, 32, 4, 1);
  for (const [x, y] of [[18, 26], [15, 23], [21, 21]]) L(gl, 1, [[x, y], [x - 3, y - 2]]);
  R(dk, 17, 19, 2, 2); R(dk, 23, 20, 2, 1);
  if (atk) L('#e06a7a', 1.6, [[38, 22], [45, 21]]);
};
DRAW.snake = d => {
  const { R, P, E, L, m, lt, dk, gl, f, atk } = d;
  const s = f ? 1.5 : -1.5, hx = atk ? 4 : 0;
  const pts = [[3, 30 + s], [11, 27 - s], [19, 31 + s], [27, 28], [30, 22], [28 + hx / 2, 16], [32 + hx, 11]];
  L(m, 5.4, pts); L(lt, 1.4, pts.slice(1).map(([x, y]) => [x + 1, y + 2]));
  for (const [x, y] of [[11, 26 - s], [19, 30 + s], [27, 27], [29, 21]]) R(dk, x - 1, y - 1, 2, 2);
  for (const [x, y] of [[15, 27], [24, 28]]) { E(gl, x, y, 2, 1.8); R('#ffffff', x - 1, y - 1, 1, 1); }
  E(m, 35 + hx, 10, 4.6, 3.1); R(INK, 36 + hx, 9, 1, 1); R(gl, 37 + hx, 9, 1, 1);
  if (atk || f) { L('#e05a6a', .8, [[39 + hx, 11], [43 + hx, 11]]); L('#e05a6a', .8, [[43 + hx, 11], [45, 9.5]]); L('#e05a6a', .8, [[43 + hx, 11], [45, 12.5]]); }
};
DRAW.turtle = d => {
  const { R, P, E, L, m, lt, sp, gl, a, atk, has } = d;
  for (const [x, o] of [[12, a], [17, -a], [26, a], [30, -a]]) E(sp, x + o, 29.5, 2.6, 3.2);
  P(sp, [[6, 25], [2, 27], [7, 27]]);
  const hx = atk ? 3 : 0;
  P(sp, [[29, 24], [36 + hx, 21], [41 + hx, 22], [41 + hx, 26], [32, 28]]); R(INK, 38 + hx, 22, 1, 1);
  d.g.save(); d.g.beginPath(); d.g.rect(0, 0, 46, 27); d.g.clip();
  E(m, 20, 27, 13, 12);
  E(lt, 20, 19, 4.5, 3.2); E(lt, 12.5, 23, 3.2, 2.6); E(lt, 27.5, 23, 3.2, 2.6); E(lt, 16, 13, 2.6, 1.8); E(lt, 24, 13, 2.6, 1.8);
  d.g.restore();
  L(mix(m, INK, .35), 1, [[8, 21], [16, 21], [20, 16], [24, 21], [33, 21]]);
  R(mix(m, INK, .3), 7, 25, 27, 2);
  if (has('共生')) { for (const [x, h] of [[13, 4], [18, 6], [24, 5]]) { L(gl, 1.4, [[x, 16], [x, 16 - h]]); E(gl, x + 1.5, 15 - h, 2, 1); } }
  else for (const [x, y] of [[16, 16], [24, 16], [20, 23]]) { R(gl, x, y, 1, 1); }
};
DRAW.bird = d => {
  const { R, P, E, L, m, lt, sp, gl, f, atk, has } = d;
  const wy = f ? 26 : 2, dk = mix(m, INK, .3);
  const crow = has('鴉'), vul = has('禿鷹'), gull = has('鷗'), grouse = has('雷鳥');
  const wing = gull ? '#a9b2bb' : vul || crow ? dk : m;
  P(mix(wing, INK, .2), [[21, 16], [12, wy + 2], [7, wy + 4], [17, 20]]);
  P(dk, [[15, 17], [4, 14], [3, 21], [15, 21]]);
  if (gull) R(INK, 3, 15, 2, 5);
  E(m, 22, 19, 9.5, 5.2); E(lt, 23, 21.5, 6.5, 2.4);
  const hx = atk ? 3 : 0, hy = atk ? 3 : 0;
  if (vul) { E(sp, 32 + hx, 13 + hy, 3.4, 3.4); P(lt, [[26, 15], [30, 13], [31, 19], [26, 20]]); }
  else E(m, 32 + hx, 14 + hy, 4.6, 4);
  R(INK, 33 + hx, 13 + hy, 1, 1); R(gl, 34 + hx, 12 + hy, 1, 1);
  const bk = crow ? INK : gull ? sp : vul ? '#e8d8b8' : grouse ? INK : sp;
  if (crow) P(bk, [[36 + hx, 12 + hy], [43 + hx, 15 + hy], [36 + hx, 17 + hy]]);
  else if (vul || gull) { P(bk, [[35 + hx, 12 + hy], [40 + hx, 13 + hy], [41 + hx, 16 + hy], [36 + hx, 15 + hy]]); if (gull) R('#e04a3a', 39 + hx, 14 + hy, 1, 1); }
  else P(bk, [[36 + hx, 13 + hy], [40 + hx, 15 + hy], [36 + hx, 16 + hy]]);
  if (grouse) R(sp, 32 + hx, 10 + hy, 3, 1);
  if (has('鴿')) { L(gl, 1.2, [[28, 17], [30, 19]]); R(lt, 30, 17, 1, 1); }
  P(wing, [[18, 16], [29, 15], [23, wy], [9, wy + (f ? -3 : 3)]]);
  P(mix(wing, '#ffffff', .25), [[19, 16], [26, 15.5], [22, f ? 20 : 11], [15, f ? 20 : 11]]);
  if (has('鏡翼')) L('#eaf6ff', 1, [[14, f ? 23 : 7], [22, f ? 21 : 9]]);
  if (has('玻璃')) L('#d9f6ff', 1, [[13, f ? 23 : 7], [21, f ? 21 : 10]]);
  if (gull) R(INK, 9, f ? 26 : 2, 3, 2);
  L(INK, 1, [[21, 24], [19, 27]]); L(INK, 1, [[24, 24], [23, 27]]);
};
DRAW.owl = d => {
  const { R, P, E, L, m, lt, sp, gl, f, atk } = d;
  const dk = mix(m, '#7a8a96', .55), up = f ? -6 : 4;
  P(dk, [[15, 14], [4, 14 + up], [6, 24 + up / 2], [16, 26]]); P(dk, [[31, 14], [42, 14 + up], [40, 24 + up / 2], [30, 26]]);
  E(m, 23, 21, 9, 10);
  for (const [x, y] of [[19, 24], [24, 26], [28, 23], [21, 28]]) { R(dk, x, y, 2, 1); }
  P(m, [[15, 10], [16, 3], [20, 8]]); P(m, [[31, 10], [30, 3], [26, 8]]);
  E(lt, 23, 14, 7.5, 5.5);
  const o = atk ? 3 : 2.6;
  for (const x of [19.5, 26.5]) { E(sp, x, 14, o, o); E(INK, x, 14, 1.3, 1.3); R(gl, x - 1, 13, 1, 1); }
  P('#4a4a4a', [[22, 16], [24, 16], [23, 19]]);
  for (const x of [19, 26]) { L(INK, 1, [[x, 30], [x - 1, 33]]); L(INK, 1, [[x + 1, 30], [x + 2, 33]]); }
};
DRAW.egret = d => {
  const { R, P, E, L, m, lt, sp, gl, f, atk } = d;
  const up = f ? 10 : -8;
  L(INK, 1, [[16, 20], [9, 30]]); L(INK, 1, [[18, 20], [12, 31]]);
  P(mix(m, '#c8ccd0', .5), [[17, 14], [8, 14 + up], [12, 15 + up / 2], [19, 18]]);
  E(m, 18, 16, 8.5, 4.8);
  const hx = atk ? 5 : 0, hy = atk ? 4 : 0;
  L(m, 2.6, [[24, 14], [28, 9], [26 + hx / 2, 6 + hy / 2], [30 + hx, 4 + hy]]);
  E(m, 31 + hx, 4 + hy, 2.8, 2.2); R(INK, 32 + hx, 3 + hy, 1, 1);
  L(sp, 1.4, [[33 + hx, 4 + hy], [41 + hx, 6 + hy]]);
  L(gl, 1, [[29 + hx, 3 + hy], [23 + hx, 1 + hy]]); L(gl, 1, [[29 + hx, 4 + hy], [22 + hx, 4 + hy]]);
  P(lt, [[14, 14], [24, 13], [19, 14 + up], [9, 14 + up]]);
  L(gl, 1, [[11, 18], [6, 19]]);
};
DRAW.ray = d => {
  const { R, P, E, L, m, lt, dk, gl, f, atk } = d;
  const w = f ? 4 : -3;
  L(dk, 1.3, [[14, 22], [7, 28], [2, 33]]);
  for (const [x, y] of [[2, 33], [7, 28]]) R(gl, x - 1, y - 1, 2, 2);
  if (atk || f) { L(gl, .8, [[2, 33], [0, 30]]); L(gl, .8, [[2, 33], [5, 35]]); }
  P(m, [[4, 16 + w], [18, 11], [30, 10], [42, 14 - w], [32, 21], [18, 23]]);
  P(lt, [[10, 18 + w / 2], [18, 15], [30, 14], [38, 15 - w / 2], [31, 19], [18, 21]]);
  E(dk, 33, 13.5, 1.6, 1.2); E(dk, 37, 14.5, 1.6, 1.2); R(gl, 33, 13, 1, 1); R(gl, 37, 14, 1, 1);
  L(gl, 1, [[14, 15], [22, 12.5], [30, 12]]);
};

const SHAPE = { goat: 'hoof', deer: 'hoof', antelope: 'hoof' };
G.CYBER_MOB_ART = (shape, name, glow) => {
  const [m, lt, sp] = PAL[name] || ['#8a8a8a', '#cfcfcf', '#555555'];
  const frames = {};
  return (f, pose) => {
    const key = pose + f;
    if (frames[key]) return frames[key];
    const c = A.cv(46, 36), g = c.getContext('2d');
    const moving = pose === 'walk' || pose === 'attack', atk = pose === 'attack';
    g.translate(atk ? 2 : pose === 'hurt' ? -2 : 0, pose === 'hurt' ? 1 : 0);
    const d = { g, ...pen(g), m, lt, sp, gl: glow, dk: mix(m, INK, .3), f, moving, atk, a: moving ? (f ? 2 : -2) : 0, has: s => name.includes(s) };
    (DRAW[SHAPE[shape] || shape] || DRAW.rat)(d, shape);
    return (frames[key] = finish(c));
  };
};
})();
