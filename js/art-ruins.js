// 第 84 輪：遠古遺跡（陸生珊瑚礁南邊）的美術：小怪（流浪騎士、巨大蚊子、食人花、小菊石）、魔像的飛斧、
//   場景（羅馬白石柱、斷柱、拱門、小骨頭、半埋的巨型頭骨、肋骨、脊椎、苔蘚石磚）。兩隻王的圖在 js/ruins-boss-pixels.js
window.G = window.G || {};
(function () {
const A = G.A, px = A.px, cache = {};
const blob = (g, cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
const line = (g, x0, y0, x1, y1, w, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) px(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, col); };
const mk = (key, w, h, fn, outline = '#2a2430') => {
  if (cache[key]) return cache[key];
  const c = A.cv(w, h), g = c.getContext('2d'); fn(g, c); if (outline) A.outline(c, outline);
  return (cache[key] = c);
};
const ST = '#ece6da', ST2 = '#d4ccbd', ST3 = '#b3aa9a', ST4 = '#8f8677', MOSS = '#8fae5a', MOSS2 = '#6d8c45', BONE = '#efe6cf', BONE2 = '#cfc2a2', BONE3 = '#a89a78';

// ── 小怪（朝右）──────────────────────────────────────────────────────
const MOB = {
  // 流浪騎士：破舊的灰鐵甲、補丁斗篷、缺口的劍、拿著小圓盾
  rknight: f => mk('rkn' + f, 26, 30, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c), M = '#9ea4ab', M2 = '#c3c8cd', Dk = '#5d636b';
    for (let y = 11; y < 27; y++) p(3 - ((y - 11) >> 3), y, 4, 1, y % 5 ? '#7b5e46' : '#8d6e52');   // 破斗篷
    p(8, 23, 4, 7 - b, Dk); p(13, 23, 4, 6 + b, Dk); p(7, 28, 5, 2, '#4e342e'); p(13, 28, 5, 2, '#4e342e');
    p(6, 12 + b, 12, 12, M); p(7, 13 + b, 4, 9, M2); p(6, 20 + b, 12, 2, '#6d4c41'); p(11, 20 + b, 2, 2, '#bfa36a');
    blob(g, 12, 7 + b, 5, 5, M); p(8, 4 + b, 8, 2, M2); p(9, 7 + b, 7, 2, '#20232a'); p(13, 7 + b, 2, 1, '#ffcc80'); p(11, 1 + b, 2, 3, '#a33b2f');
    blob(g, 5, 17 + b, 3, 4, '#8d6e52'); blob(g, 5, 17 + b, 1, 2, '#bfa36a');                          // 小圓盾
    line(g, 18, 20 - b, 25, 8 - b, 1, '#d7dde2'); line(g, 19, 20 - b, 25, 10 - b, 1, '#9aa3ab'); px(g, 22, 14 - b, 1, 1, '#1b1b1b'); // 缺口的劍
    p(16, 19 - b, 4, 2, '#5d4037');
  }),
  // 巨大蚊子：長長的口器、透明翅膀、細腳、紅肚子
  mosquito: f => mk('mosq' + f, 28, 22, g => {
    const s = f ? 1 : 0;
    blob(g, 8 + s, 6 - s * 2, 6, 3, 'rgba(220,240,255,.75)'); blob(g, 12, 5 + s, 5, 2, 'rgba(200,225,245,.75)');   // 翅膀
    blob(g, 8, 12, 6, 3, '#c62828'); for (let x = 3; x < 14; x += 3) px(g, x, 10, 1, 5, '#7f1d1d');               // 吸飽血的肚子
    blob(g, 15, 11, 3, 3, '#4e342e'); blob(g, 19, 10, 2, 2, '#3e2723'); px(g, 19, 9, 2, 2, '#ff5252'); px(g, 20, 9, 1, 1, '#ffcdd2');
    line(g, 21, 11, 27, 13, 1, '#1b1b1b');                                                                       // 口器
    for (let i = 0; i < 3; i++) { line(g, 13 + i * 2, 13, 10 + i * 3 - s, 20, 1, '#3e2723'); line(g, 14 + i * 2, 13, 17 + i * 2 + s, 20, 1, '#3e2723'); }
  }, '#1c1010'),
  // 食人花：長在地上不會動，大花瓣嘴、利牙、藤蔓、吐綠色酸液（遠程）
  maneater: f => mk('mane' + f, 28, 32, g => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 5; i++) blob(g, 4 + i * 5, 29, 3, 2, i % 2 ? '#558b2f' : '#689f38');                       // 根部葉子
    line(g, 13, 29, 14, 15, 2, '#33691e'); line(g, 13, 24, 7, 19, 1, '#558b2f'); blob(g, 6, 18, 2, 1, '#7cb342'); line(g, 14, 22, 21, 18, 1, '#558b2f'); blob(g, 22, 17, 2, 1, '#7cb342');
    for (let a = 0; a < 6; a++) { const an = a / 6 * Math.PI * 2 + 0.3; blob(g, 15 + Math.round(Math.cos(an) * 7), 9 + Math.round(Math.sin(an) * 6), 3, 3, a % 2 ? '#d81b60' : '#ec407a'); }
    blob(g, 15, 9, 6, 5, '#f8bbd0'); for (let a = 0; a < 6; a++) { const an = a / 6 * Math.PI * 2; px(g, 15 + Math.round(Math.cos(an) * 5), 9 + Math.round(Math.sin(an) * 4), 1, 1, '#fff59d'); }
    blob(g, 17, 10, 4, 2 + s, '#3b0a1a'); for (let x = 14; x < 21; x += 2) { px(g, x, 8, 1, 1, '#ffffff'); px(g, x + 1, 11 + s, 1, 1, '#ffffff'); }
    px(g, 20, 10, 2, 1, '#9ccc65'); if (s) px(g, 22, 10, 2, 1, '#c5e1a5');                                    // 酸液
  }, '#1f1410'),
  // 小菊石（腐化鯨魚叫出來的）：紫色螺殼、會從遠處噴紫色泡泡
  miniammo: f => mk('mamo' + f, 14, 12, g => {
    const s = f ? 1 : 0;
    blob(g, 6, 6, 5, 5, '#7e57c2'); for (let a = 0; a < 20; a++) { const r = 1 + a * 0.2, an = a * 0.55; px(g, 6 + Math.round(Math.cos(an) * r), 6 + Math.round(Math.sin(an) * r), 1, 1, a % 3 ? '#d1c4e9' : '#4527a0'); }
    blob(g, 11, 8, 2, 2, '#b39ddb'); px(g, 12, 7, 1, 1, '#e040fb');
    for (let i = 0; i < 3; i++) line(g, 10 + i, 10, 9 + i * 2 + s, 11, 1, '#9575cd');
  }, '#1e1036'),
};
A.registerMobArt(MOB);

// ── 魔像的飛斧（旋轉用，中心對齊）────────────────────────────────────
A.axe = () => mk('raxe', 16, 16, g => {
  line(g, 3, 13, 12, 4, 2, '#8d6e63');
  blob(g, 11, 4, 4, 3, ST2); blob(g, 13, 7, 3, 3, ST2); blob(g, 11, 4, 2, 1, ST); px(g, 13, 7, 1, 1, ST);
  line(g, 9, 1, 15, 8, 1, ST3);
});

// ── 場景 ─────────────────────────────────────────────────────────────
// 羅馬白石立柱（v：0 完整、1 斷頂、2 爬滿苔蘚）
A.romanPillar = v => mk('rpil' + v, 14, 36, g => {
  const top = v === 1 ? 7 : 4;
  if (v !== 1) { px(g, 1, 1, 12, 3, ST); px(g, 2, 0, 10, 1, ST2); px(g, 0, 3, 14, 1, ST3); }               // 柱頭
  else { px(g, 3, 5, 3, 2, ST2); px(g, 7, 4, 4, 3, ST2); }                                                   // 斷口
  px(g, 3, top, 8, 32 - top, ST2); px(g, 4, top, 2, 32 - top, ST);
  for (let x = 6; x < 11; x += 2) px(g, x, top, 1, 32 - top, ST3);                                           // 凹槽
  px(g, 1, 32, 12, 2, ST3); px(g, 0, 34, 14, 2, ST4);                                                        // 柱基
  if (v === 2) { for (let y = 14; y < 33; y += 3) px(g, 3 + (y % 4), y, 3, 2, MOSS); px(g, 2, 30, 5, 3, MOSS2); }
  else { px(g, 2, 32, 3, 1, MOSS); }
  if (v === 1) { line(g, 5, 12, 8, 18, 1, ST4); }
});
// 倒在地上的斷柱（橫的）
A.fallenColumn = v => mk('rfal' + v, 30, 12, g => {
  px(g, 1, 3, 26, 7, ST2); px(g, 1, 3, 26, 2, ST); for (let x = 4; x < 26; x += 4) px(g, x, 5, 1, 5, ST3);
  blob(g, 27, 6, 2, 4, ST3); blob(g, 27, 6, 1, 2, ST4);
  if (v % 2) { px(g, 8, 2, 5, 2, MOSS); px(g, 18, 9, 6, 2, MOSS2); } else px(g, 12, 9, 7, 2, MOSS);
  px(g, 0, 10, 30, 2, 'rgba(60,50,40,.35)');
});
// 拱門（兩根柱子＋半圓拱）
A.ruinArch = v => mk('rarch' + v, 44, 40, g => {
  for (const x0 of [3, 33]) { px(g, x0, 12, 8, 26, ST2); px(g, x0 + 1, 12, 2, 26, ST); px(g, x0 + 5, 12, 1, 26, ST3); px(g, x0 - 1, 36, 10, 4, ST3); }
  for (let a = 0; a <= 32; a++) { const an = Math.PI - a / 32 * Math.PI, x = 22 + Math.cos(an) * 15, y = 14 - Math.sin(an) * 11; blob(g, Math.round(x), Math.round(y), 3, 2, a % 4 ? ST2 : ST3); }
  for (let a = 0; a <= 16; a++) { const an = Math.PI - a / 16 * Math.PI; px(g, Math.round(22 + Math.cos(an) * 15), Math.round(12 - Math.sin(an) * 11), 1, 1, ST); }
  px(g, 20, 1, 5, 4, ST3); px(g, 21, 2, 3, 2, ST);                                                           // 拱心石
  if (v % 2) { px(g, 30, 0, 10, 8, 'rgba(0,0,0,0)'); g.clearRect(30, 0, 14, 10); px(g, 31, 7, 3, 2, ST3); } // 一邊塌了一角
  px(g, 4, 30, 4, 6, MOSS); px(g, 35, 26, 3, 5, MOSS2); px(g, 12, 6, 4, 2, MOSS);
});
// 小骨頭、碎石
A.smallBones = v => mk('rbone' + v, 14, 8, g => {
  if (v % 3 === 0) { line(g, 2, 5, 11, 3, 1, BONE); blob(g, 2, 5, 1, 1, BONE); blob(g, 11, 3, 1, 1, BONE); }
  else if (v % 3 === 1) { blob(g, 7, 4, 3, 3, BONE); px(g, 5, 4, 1, 1, '#4e3b2a'); px(g, 8, 4, 1, 1, '#4e3b2a'); px(g, 6, 6, 3, 1, BONE2); }
  else { blob(g, 3, 5, 2, 2, ST3); blob(g, 9, 6, 3, 2, ST2); px(g, 8, 5, 2, 1, ST); }
}, '#3a3226');
// 半埋的巨型頭骨（巨獸，不是人）
A.giantSkull = () => mk('rskull', 48, 32, g => {
  blob(g, 20, 15, 17, 12, BONE); blob(g, 18, 11, 12, 6, '#f7f0dd');
  blob(g, 36, 20, 10, 6, BONE2); for (let x = 30; x < 46; x += 3) { px(g, x, 24, 2, 5, BONE); }               // 長吻和牙
  blob(g, 24, 14, 4, 4, '#3a2c1f'); blob(g, 13, 16, 3, 3, '#3a2c1f');                                       // 眼窩
  line(g, 6, 8, 2, 1, 2, BONE2); line(g, 10, 5, 8, 0, 2, BONE2);                                             // 角
  px(g, 0, 26, 48, 6, '#a89272'); for (let x = 2; x < 46; x += 5) px(g, x, 25, 3, 2, '#bfa985');            // 半埋在土裡
  px(g, 6, 22, 5, 3, MOSS); px(g, 28, 7, 4, 2, MOSS2);
});
// 肋骨（一排弧形骨頭）＋脊椎
A.ribBones = () => mk('rrib', 56, 30, g => {
  line(g, 2, 26, 54, 22, 2, BONE2); for (let x = 4; x < 54; x += 4) blob(g, x, 25 - Math.round(x / 14), 1, 1, BONE);   // 脊椎
  for (let i = 0; i < 6; i++) { const x0 = 8 + i * 8, h = 18 - Math.abs(2.5 - i) * 2;
    for (let k = 0; k <= 10; k++) { const t = k / 10, x = x0 + Math.sin(t * Math.PI) * 5, y = 24 - t * h; px(g, Math.round(x), Math.round(y), 2, 1, k % 3 ? BONE : BONE2); } }
  px(g, 0, 27, 56, 3, '#a89272'); px(g, 20, 24, 6, 2, MOSS);
}, '#3a3226');
// 苔蘚石磚（地上一小塊）
A.mossTile = v => mk('rtile' + v, 16, 8, g => {
  px(g, 0, 1, 7, 6, ST2); px(g, 8, 0, 8, 7, ST3); px(g, 1, 1, 5, 1, ST); px(g, 9, 0, 6, 1, ST2);
  px(g, v % 2 ? 2 : 10, 4, 4, 2, MOSS);
}, null);
})();
