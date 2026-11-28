// 第 37 輪：冰雪遺跡、陸生珊瑚礁的美術（怪物、王、地面、道具）、新 NPC（皮衣老黃、愛嚕嚕貓、獵人、薇歐拉、V）、
//   薇歐拉的飛船（星際貨運最強配件組合的圖，js/ship-pixels.js）、飛彈（照星際貨運的飛彈造型）
window.G = window.G || {};
(function () {
const A = G.A, px = A.px, hash = A.hash, cache = {};
const blob = (g, cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
const mk = (key, w, h, fn, outline = '#141820') => {
  if (cache[key]) return cache[key];
  const c = A.cv(w, h), g = c.getContext('2d'); fn(g, c); if (outline) A.outline(c, outline);
  return (cache[key] = c);
};
const line = (g, x0, y0, x1, y1, w, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) px(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, col); };
const ICE = '#b3e5fc', ICE2 = '#e1f5fe', ICED = '#4f8fb3';

// ── 飛彈（朝右；跟星際貨運的飛彈同一套造型）────────────────────────────
A.missile = kind => mk('msl' + kind, 16, 9, g => {
  const F = (c, x, y, w, h) => px(g, x + 7, y + 4, w, h, c);
  if (kind === 's_bio') { F('#d6ffb8', -5, -1, 9, 3); F('#ff3b3b', -2, -1, 2, 3); F('#7cff4f', 4, -1, 3, 3); F('#3c8a2a', -6, -3, 3, 2); F('#3c8a2a', -6, 2, 3, 2); }
  else if (kind === 's_tri') { F('#ffd23f', -6, -1, 10, 2); F('#fff7b0', 4, -1, 2, 2); F('#c89a1a', -7, -2, 2, 1); F('#c89a1a', -7, 1, 2, 1); }
  else if (kind === 's_fat') { blob(g, 7, 4, 6, 3, '#4a4f5a'); F('#7a808c', -5, -2, 8, 1); F('#d2283a', 4, -2, 3, 5); F('#ffd23f', -2, -3, 1, 7); F('#ffd23f', 0, -3, 1, 7); F('#2b2f36', -8, -4, 2, 2); F('#2b2f36', -8, 3, 2, 2); }
  else if (kind === 's_drill') { F('#8f9aa6', -6, -2, 8, 4); F('#ff9a3c', -6, -2, 2, 4); for (let i = 0; i < 6; i++) F('#c9d2db', 2 + i, -2 + (i >> 1), 1, 4 - (i >> 1) * 2 || 1); F('#55606c', -7, -3, 3, 1); F('#55606c', -7, 2, 3, 1); }
  else if (kind === 'cruise') { F('#cfd8dc', -6, -1, 10, 3); F('#90a4ae', -6, 1, 10, 1); F('#ff5252', 4, -1, 2, 3); F('#40c4ff', -1, -1, 2, 1); F('#546e7a', -4, -3, 3, 2); F('#546e7a', -4, 2, 3, 2); F('#546e7a', -7, -2, 2, 1); F('#546e7a', -7, 2, 2, 1); } // 第 40 輪：無人機的巡弋飛彈
  else if (kind === 'auto') { F('#1d5fd6', -5, -1, 9, 3); F('#7fd8ff', -3, -1, 1, 3); F('#7fd8ff', 0, -1, 1, 3); F('#e6f6ff', 4, -1, 2, 2); F('#2fb8ff', -6, -2, 2, 1); F('#2fb8ff', -6, 2, 2, 1); }
  else { F('#dfe6ee', -3, -1, 6, 2); F('#ff3b3b', 3, -1, 2, 2); F('#8f9aa6', -4, -2, 2, 1); F('#8f9aa6', -4, 1, 2, 1); }
}, '#05080a');
// ── 第 40 輪：煉金術師：地上的魔法陣、燃燒區、燃燒瓶 ───────────────────
A.circle = kind => mk('circle' + kind, 48, 48, g => {
  const C = 23.5, ring = (r, w, col) => { for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x + 0.5 - C - 0.5, y + 0.5 - C - 0.5); if (d >= r - w && d < r) px(g, x, y, 1, 1, col); } };
  if (kind === 'fire') {
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      const d = Math.hypot(x - C, y - C), n = hash(x * 7 + y * 13) % 100;
      if (d < 21 + (n % 4)) px(g, x, y, 1, 1, d < 9 ? (n < 50 ? '#fff59d' : '#ffca28') : d < 16 ? (n < 45 ? '#ff9800' : '#ffb300') : (n < 55 ? '#e64a19' : '#ff7043'));
    }
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 8 + (hash(i * 31) % 12); px(g, Math.round(C + Math.cos(a) * r), Math.round(C + Math.sin(a) * r), 2, 2, '#fffde7'); }
    return;
  }
  const main = kind === 'btc' ? '#ffb300' : '#7cf7c9', dark = kind === 'btc' ? '#e65100' : '#1de9b6', soft = kind === 'btc' ? '#ffe082' : '#b9fbe0';
  ring(24, 2, main); ring(21, 1, dark); ring(13, 1, main);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; px(g, Math.round(C + Math.cos(a) * 19.5), Math.round(C + Math.sin(a) * 19.5), i % 3 ? 1 : 2, i % 3 ? 2 : 1, soft); } // 符文
  const pt = (k, r, off) => [Math.round(C + Math.cos(k / 3 * Math.PI * 2 + off) * r), Math.round(C + Math.sin(k / 3 * Math.PI * 2 + off) * r)];
  for (const off of [-Math.PI / 2, Math.PI / 2]) for (let k = 0; k < 3; k++) { const [x0, y0] = pt(k, 20, off), [x1, y1] = pt(k + 1, 20, off); line(g, x0, y0, x1, y1, 1, dark); }
  if (kind === 'btc') { // ₿
    px(g, 20, 15, 2, 18, '#fff8e1'); px(g, 22, 15, 6, 2, '#fff8e1'); px(g, 22, 23, 6, 2, '#fff8e1'); px(g, 22, 31, 7, 2, '#fff8e1');
    px(g, 27, 17, 2, 6, '#fff8e1'); px(g, 28, 25, 2, 6, '#fff8e1'); px(g, 22, 13, 1, 2, '#fff8e1'); px(g, 25, 13, 1, 2, '#fff8e1'); px(g, 22, 33, 1, 2, '#fff8e1'); px(g, 25, 33, 1, 2, '#fff8e1');
  } else { // 國土煉成陣：中間一個方塊＋十字
    ring(6, 1, soft); line(g, 24, 11, 24, 37, 1, soft); line(g, 11, 24, 37, 24, 1, soft); px(g, 22, 22, 4, 4, main);
  }
}, null);
A.bottle = () => mk('bottle', 7, 11, g => {
  px(g, 3, 0, 2, 2, '#f5f5f5'); px(g, 2, 2, 3, 2, '#a1887f'); px(g, 1, 4, 5, 6, '#8d6e63'); px(g, 2, 5, 3, 3, '#d7a86e'); px(g, 2, 5, 1, 2, '#fff3e0'); px(g, 3, 0, 1, 1, '#ff9800');
});
A.puff = col => mk('puff' + col, 6, 6, g => { blob(g, 3, 3, 2, 2, col); px(g, 2, 2, 1, 1, '#ffffff'); }, null);

// ── 冰雪遺跡、陸生珊瑚礁的怪物（面向右）──────────────────────────────
const MOB = {
  // 雪女：白色和服、長黑髮、冰藍色光
  yukionna: f => mk('yuki' + f, 18, 30, g => {
    const b = f ? 1 : 0;
    for (let y = 14; y < 29; y++) px(g, 4 - ((y - 14) >> 2), y, 10 + ((y - 14) >> 1), 1, y % 5 ? '#f4f9ff' : '#cfe8f7');
    px(g, 7, 14, 4, 14, '#dcefff'); px(g, 4, 18, 10, 2, '#7fb3d9');
    blob(g, 9, 8 + b, 4, 5, '#1d1b26'); px(g, 6, 6 + b, 6, 6, '#f6f3f8'); px(g, 5, 4 + b, 8, 3, '#1d1b26'); px(g, 4, 6 + b, 2, 12, '#1d1b26');
    px(g, 8, 8 + b, 1, 1, '#4fc3f7'); px(g, 10, 8 + b, 1, 1, '#4fc3f7'); px(g, 9, 10 + b, 1, 1, '#b0456a');
    px(g, 13, 15 + b, 3, 2, '#f4f9ff'); blob(g, 16, 14 + b, 1, 1, ICE); px(g, 16, 12 - b, 1, 1, '#ffffff');
  }, '#1a2330'),
  // 飄毒水母：紫色傘、垂著發光觸手
  pjelly: f => mk('pjelly' + f, 18, 22, g => {
    const s = f ? 1 : 0;
    blob(g, 9, 6, 7, 5, '#ab47bc'); blob(g, 9, 5, 5, 3, '#ce93d8'); px(g, 6, 3, 2, 1, '#f3e5f5');
    px(g, 3, 10, 13, 1, '#7b1fa2');
    for (let i = 0; i < 5; i++) { const x = 4 + i * 2.5 | 0; for (let y = 11; y < 20; y++) px(g, x + (((y + i + s) >> 1) % 2), y, 1, 1, y % 3 ? '#e040fb' : '#76ff03'); }
    px(g, 7, 6, 1, 1, '#1d1b26'); px(g, 11, 6, 1, 1, '#1d1b26');
  }, '#2a0f30'),
  // 冰烏龜：冰晶龜殼
  iceturtle: f => mk('iturt' + f, 26, 16, g => {
    const s = f ? 1 : 0;
    px(g, 5 + s, 11, 3, 4, '#7c9a74'); px(g, 15 - s, 11, 3, 4, '#7c9a74');
    blob(g, 12, 8, 9, 5, ICED); blob(g, 12, 7, 7, 4, ICE); for (const [x, y] of [[8, 5], [12, 4], [16, 6], [10, 8], [14, 9]]) px(g, x, y, 2, 2, ICE2);
    px(g, 9, 1, 1, 3, ICE2); px(g, 14, 0, 1, 4, ICE2); px(g, 17, 2, 1, 2, ICE2);
    blob(g, 22, 9 - s, 3, 2, '#8bab82'); px(g, 23, 8 - s, 1, 1, '#14202a'); px(g, 3, 10, 2, 1, '#7c9a74');
  }, '#14202a'),
  // 愛穿羽絨外套的變種人：鼓鼓的橘色羽絨外套、綠色皮膚
  puffer: f => mk('puffer' + f, 20, 28, g => {
    const b = f ? 1 : 0;
    px(g, 6, 22, 3, 6 - b, '#37474f'); px(g, 11, 22, 3, 5 + b, '#37474f');
    for (let y = 11; y < 23; y += 3) blob(g, 10, y + 1, 7, 2, y % 2 ? '#ff7043' : '#ff8a50');
    px(g, 9, 11, 2, 11, '#e0e0e0'); px(g, 1, 13 + b, 3, 7, '#ff7043'); px(g, 16, 13 - b, 3, 7, '#ff7043'); px(g, 1, 20 + b, 3, 2, '#8bc34a'); px(g, 16, 20 - b, 3, 2, '#8bc34a');
    blob(g, 10, 6, 5, 5, '#8bc34a'); px(g, 5, 8, 10, 3, '#ff7043'); px(g, 7, 4, 2, 2, '#ffeb3b'); px(g, 12, 4, 2, 2, '#ffeb3b'); px(g, 8, 4, 1, 1, '#1b1b1b'); px(g, 13, 4, 1, 1, '#1b1b1b');
    px(g, 9, 0, 2, 2, '#8bc34a'); px(g, 5, 1, 1, 2, '#8bc34a');
  }, '#1b1b1b'),
  // 冰原大菊石（王）：巨大螺旋殼、觸手
  amm: f => mk('amm' + f, 40, 34, g => {
    const s = f ? 1 : 0;
    blob(g, 17, 15, 14, 13, '#5c8fb0'); for (let a = 0; a < 60; a++) { const r = 2 + a * 0.2, an = a * 0.42; px(g, 17 + Math.round(Math.cos(an) * r), 15 + Math.round(Math.sin(an) * r), 1, 1, a % 4 ? '#e1f5fe' : '#26557a'); }
    for (let y = 4; y < 27; y += 4) px(g, 6, y, 22, 1, 'rgba(255,255,255,.18)');
    blob(g, 32, 22, 6, 6, '#9ec7df'); px(g, 33, 19, 2, 2, '#14202a'); px(g, 34, 19, 1, 1, '#80deea');
    for (let i = 0; i < 5; i++) line(g, 30 + i, 27, 27 + i * 3 + s * (i % 2 ? 1 : -1), 33, 1, '#c7e3f2');
    for (const [x, y] of [[8, 2], [22, 1], [29, 6]]) { px(g, x, y, 2, 3, ICE2); px(g, x, y + 3, 1, 1, ICE); }
  }, '#0e1a26'),
  // 寒帶大王具足蟲（王）：灰白分節甲殼
  isopod: f => mk('isopod' + f, 44, 22, g => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 8; i++) { const x = 6 + i * 4; blob(g, x, 11, 3, 8 - Math.abs(3.5 - i) * 0.6 | 0, i % 2 ? '#b0bec5' : '#cfd8dc'); px(g, x - 2, 4 + (Math.abs(3.5 - i) * 0.6 | 0), 4, 1, '#eceff1'); }
    for (let i = 0; i < 7; i++) line(g, 7 + i * 4, 17, 6 + i * 4 + ((i + s) % 2 ? 1 : -1), 21, 1, '#78909c');
    blob(g, 38, 12, 5, 6, '#b0bec5'); px(g, 39, 9, 2, 2, '#1b1b1b'); px(g, 40, 9, 1, 1, '#90caf9');
    line(g, 41, 8, 43, 2 - s, 1, '#78909c'); line(g, 41, 15, 43, 20, 1, '#78909c'); px(g, 1, 9, 3, 4, '#90a4ae');
    for (const x of [10, 18, 26, 34]) px(g, x, 2 + (x === 18 || x === 26 ? 0 : 1), 1, 2, ICE2);
  }, '#141c22'),
  // 死亡騎士（王）：黑鎧甲、骷髏頭盔、紅眼、大黑劍、骨馬鬃毛般的披風
  dknight: f => mk('dkn' + f, 34, 40, g => {
    const b = f ? 1 : 0, M = '#37323e', M2 = '#4e4758', Dk = '#1d1a22';
    px(g, 9, 30, 5, 10 - b, Dk); px(g, 18, 30, 5, 9 + b, Dk); px(g, 8, 37, 6, 3, M); px(g, 18, 37, 6, 3, M);
    for (let y = 14; y < 34; y++) px(g, 4 - ((y - 14) >> 3), y, 4, 1, '#4a148c');
    px(g, 7, 14 + b, 18, 17, M); px(g, 9, 15 + b, 14, 3, M2); px(g, 15, 18 + b, 2, 11, '#6a1b9a'); px(g, 8, 26 + b, 16, 2, Dk);
    blob(g, 16, 8 + b, 6, 6, M); px(g, 11, 5 + b, 10, 3, M2); px(g, 12, 9 + b, 8, 4, '#e8e2d0'); px(g, 13, 10 + b, 2, 2, '#ff1744'); px(g, 17, 10 + b, 2, 2, '#ff1744');
    px(g, 13, 0 + b, 2, 4, M2); px(g, 18, 0 + b, 2, 4, M2);
    px(g, 4, 16 + b, 4, 10, M2); px(g, 24, 16 - b, 4, 9, M2);
    line(g, 27, 26 - b, 33, 0, 2, '#263238'); line(g, 28, 25 - b, 33, 3, 1, '#7e57c2'); px(g, 25, 24 - b, 6, 2, '#5d4037');
  }, '#0c0a10'),
  // 章魚怪
  octo: f => mk('octo' + f, 22, 20, g => {
    const s = f ? 1 : 0;
    blob(g, 11, 7, 7, 6, '#ec407a'); blob(g, 10, 5, 4, 3, '#f48fb1'); px(g, 8, 8, 2, 2, '#fff'); px(g, 13, 8, 2, 2, '#fff'); px(g, 9, 9, 1, 1, '#1b1b1b'); px(g, 14, 9, 1, 1, '#1b1b1b');
    for (let i = 0; i < 6; i++) { const x = 4 + i * 3; for (let y = 13; y < 19; y++) px(g, x + ((y + i + s) % 3 === 0 ? 1 : 0), y, 2, 1, y % 2 ? '#d81b60' : '#ec407a'); }
    px(g, 17, 9, 3, 1, '#f8bbd0');
  }, '#3a0a1c'),
  // 菊石怪
  ammo: f => mk('ammo' + f, 22, 18, g => {
    const s = f ? 1 : 0;
    blob(g, 9, 9, 8, 8, '#c8a26b'); for (let a = 0; a < 34; a++) { const r = 1.5 + a * 0.2, an = a * 0.5; px(g, 9 + Math.round(Math.cos(an) * r), 9 + Math.round(Math.sin(an) * r), 1, 1, a % 3 ? '#f3e0b5' : '#7a5a2e'); }
    blob(g, 18, 12, 3, 3, '#d9b98a'); px(g, 18, 11, 1, 1, '#1b1b1b');
    for (let i = 0; i < 4; i++) line(g, 17 + i, 15, 16 + i * 2 + s, 17, 1, '#e8cfa0');
  }, '#2e2010'),
  // 刺刺海膽
  urchin: f => mk('urchin' + f, 18, 16, g => {
    const s = f ? 1 : 0;
    for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; line(g, 9, 9, 9 + Math.round(Math.cos(an) * (7 + (a + s) % 2)), 9 + Math.round(Math.sin(an) * (6 + (a + s) % 2)), 1, a % 2 ? '#7e57c2' : '#5e35b1'); }
    blob(g, 9, 9, 4, 4, '#4527a0'); px(g, 7, 8, 1, 1, '#ffeb3b'); px(g, 11, 8, 1, 1, '#ffeb3b'); px(g, 8, 6, 2, 1, '#9575cd');
  }, '#1a0f30'),
  // 寄居蟹：背著螺殼
  crabby: f => mk('crabby' + f, 22, 18, g => {
    const s = f ? 1 : 0;
    blob(g, 8, 7, 7, 6, '#f5d6c6'); for (let a = 0; a < 20; a++) { const r = 1 + a * 0.28, an = a * 0.55; px(g, 8 + Math.round(Math.cos(an) * r), 7 + Math.round(Math.sin(an) * r), 1, 1, '#c98f7a'); }
    blob(g, 15, 12, 5, 3, '#ef5350'); px(g, 16, 8, 1, 3, '#ef5350'); px(g, 18, 8, 1, 3, '#ef5350'); px(g, 16, 7, 1, 1, '#1b1b1b'); px(g, 18, 7, 1, 1, '#1b1b1b');
    blob(g, 20, 13 - s, 2, 2, '#e53935'); for (let i = 0; i < 3; i++) px(g, 11 + i * 3 + (i % 2 ? s : -s), 15, 1, 3, '#c62828');
  }, '#2e0e0a'),
  // 巨大鸚鵡螺（王）：橘白條紋殼、觸手
  nautilus: f => mk('naut' + f, 40, 32, g => {
    const s = f ? 1 : 0;
    blob(g, 15, 15, 14, 13, '#fff3e0'); for (let i = 0; i < 9; i++) { const an = -1.2 + i * 0.32; line(g, 15 + Math.round(Math.cos(an) * 5), 15 + Math.round(Math.sin(an) * 5), 15 + Math.round(Math.cos(an) * 13), 15 + Math.round(Math.sin(an) * 12), 1, '#e65100'); }
    for (let a = 0; a < 30; a++) { const r = 1 + a * 0.16, an = a * 0.5; px(g, 15 + Math.round(Math.cos(an) * r), 15 + Math.round(Math.sin(an) * r), 1, 1, '#bf6a2a'); }
    blob(g, 30, 18, 6, 7, '#d7a27a'); px(g, 30, 14, 3, 3, '#ffffff'); px(g, 31, 15, 2, 2, '#1b1b1b');
    for (let i = 0; i < 6; i++) line(g, 33, 18 + i, 39, 20 + i * 2 + (i % 2 ? s : -s), 1, '#c98a62');
  }, '#2e1608'),
  // 巨大彩色水母（王）
  rjelly: f => mk('rjel' + f, 34, 40, g => {
    const s = f ? 1 : 0, rb = ['#ff5252', '#ffab40', '#ffeb3b', '#69f0ae', '#40c4ff', '#7c4dff', '#ff4081'];
    blob(g, 17, 9, 15, 9, '#f8bbd0'); for (let y = 1; y < 17; y += 2) px(g, 3, y, 29, 1, 'rgba(255,255,255,.25)');
    for (let i = 0; i < 7; i++) blob(g, 6 + i * 3.6 | 0, 8, 1, 3, rb[i]);
    px(g, 3, 17, 29, 2, '#ec407a'); px(g, 12, 10, 2, 2, '#1b1b1b'); px(g, 20, 10, 2, 2, '#1b1b1b');
    for (let i = 0; i < 9; i++) { const x = 4 + i * 3.2 | 0; for (let y = 19; y < 39 - (i % 3) * 3; y++) px(g, x + (((y >> 2) + i + s) % 2), y, 1, 1, rb[(i + (y >> 2)) % 7]); }
  }, '#3a0a28'),
  // 巨大安康魚（王）：大嘴利牙、頭上的燈籠
  angler: f => mk('angl' + f, 44, 30, g => {
    const s = f ? 1 : 0;
    blob(g, 20, 17, 17, 11, '#37474f'); blob(g, 18, 20, 13, 7, '#455a64'); for (let i = 0; i < 10; i++) px(g, 6 + i * 3, 9 + (i % 3), 1, 1, '#546e7a');
    px(g, 24, 19, 14, 6 - s, '#1b0f12'); for (let x = 25; x < 38; x += 2) { px(g, x, 19, 1, 2, '#eceff1'); px(g, x + 1, 24 - s, 1, 2, '#eceff1'); }
    px(g, 27, 12, 4, 4, '#eceff1'); px(g, 28, 13, 2, 2, '#ff1744');
    line(g, 26, 7, 33, 1, 1, '#546e7a'); line(g, 33, 1, 38, 4, 1, '#546e7a'); blob(g, 39, 6, 2 + s, 2 + s, '#fff59d'); px(g, 39, 6, 1, 1, '#ffffff');
    px(g, 1, 12, 4, 10, '#263238'); px(g, 12, 26, 6, 3, '#263238');
  }, '#0c1216'),
};
A.registerMobArt(MOB);

// ── 地面、道具 ───────────────────────────────────────────────────────
const ground = (key, base, dots, extra) => mk(key, 32, 32, g => {
  px(g, 0, 0, 32, 32, base);
  for (let i = 0; i < 80; i++) px(g, Math.floor(hash(i, key.length * 7 + 5) * 32), Math.floor(hash(i, key.length * 7 + 6) * 32), 2, 1, dots[i % dots.length]);
  if (extra) extra(g);
}, null);
A.snowGround = () => ground('snowg', '#e8f1f7', ['#d5e4ee', '#ffffff', '#cfdde8'], g => { px(g, 4, 20, 6, 1, '#bcd3e3'); px(g, 20, 6, 5, 1, '#bcd3e3'); });
A.iceFloor = () => ground('icefl', '#9fcde6', ['#b9def0', '#8ac0dd', '#d8f0fb'], g => { line(g, 3, 4, 12, 13, 1, '#e1f5fe'); line(g, 18, 22, 28, 18, 1, '#e1f5fe'); });
A.reefGround = () => ground('reefg', '#e7c9b0', ['#d9b79c', '#f3dcc8', '#e0b8a8', '#f1c6c6'], g => { px(g, 6, 9, 2, 2, '#ff8a80'); px(g, 22, 24, 2, 1, '#80cbc4'); px(g, 14, 17, 1, 1, '#fff'); });
A.iceRock = v => mk('icerock' + v, 22, 18, g => { blob(g, 11, 11, 10, 6, v % 2 ? '#7fa9c4' : '#8fb7d0'); blob(g, 9, 8, 6, 3, '#d5ecf8'); px(g, 5, 9, 3, 1, '#ffffff'); if (v === 2) { px(g, 14, 2, 2, 7, ICE); px(g, 15, 1, 1, 2, ICE2); } }, '#1d3344');
A.iceCrystal = v => mk('icecr' + v, 14, 24, g => {
  px(g, 5, 3, 4, 20, '#81d4fa'); px(g, 6, 1, 2, 3, ICE2); px(g, 6, 4, 1, 18, '#e1f5fe');
  px(g, 1, 11, 3, 12, '#4fc3f7'); px(g, 2, 9, 1, 2, ICE2); if (v % 2) { px(g, 10, 13, 3, 10, '#4fc3f7'); px(g, 11, 11, 1, 2, ICE2); }
}, '#123248');
// 高科技遺跡：半埋在雪裡的機械柱、發光面板
A.techPillar = v => mk('tech' + v, 16, 30, g => {
  px(g, 3, 4, 10, 26, '#5b6774'); px(g, 4, 5, 3, 24, '#7d8b99'); px(g, 10, 5, 2, 24, '#46505c');
  px(g, 5, 10, 6, 4, '#0e1a26'); px(g, 6, 11, 4, 2, v % 2 ? '#00e5ff' : '#69f0ae'); px(g, 6, 18, 4, 1, '#ff3d00'); px(g, 6, 21, 4, 1, '#00e5ff');
  if (v % 3 === 0) { px(g, 3, 0, 4, 5, '#5b6774'); px(g, 9, 2, 4, 3, '#5b6774'); } else px(g, 2, 3, 12, 2, '#3a434d');
  px(g, 1, 26, 14, 4, '#eef6fb'); px(g, 2, 25, 4, 1, '#eef6fb');
}, '#141c24');
A.snowPine = v => mk('spine' + v, 22, 34, g => {
  px(g, 10, 26, 3, 8, '#5d4037');
  for (let i = 0; i < 4; i++) { const y = 3 + i * 6, w = 6 + i * 4; px(g, 11 - (w >> 1), y + 4, w, 4, '#2e5d4b'); px(g, 11 - (w >> 2), y + 2, w >> 1, 3, '#2e5d4b'); px(g, 11 - (w >> 1), y + 4, w, 1, '#f5fbff'); px(g, 11 - (w >> 2), y + 2, w >> 1, 1, '#ffffff'); }
  px(g, 10, 1, 2, 3, '#f5fbff');
}, '#13261f');
A.coral = v => mk('coral' + v, 20, 22, g => {
  const C = ['#ff7043', '#ec407a', '#ab47bc', '#ffca28'][v % 4], C2 = ['#ffab91', '#f48fb1', '#ce93d8', '#fff176'][v % 4];
  if (v % 2) { line(g, 10, 21, 10, 6, 2, C); line(g, 10, 14, 4, 6, 2, C); line(g, 10, 12, 16, 4, 2, C); line(g, 4, 8, 3, 2, 1, C); for (const [x, y] of [[10, 5], [3, 1], [16, 3]]) px(g, x, y, 2, 2, C2); }
  else { blob(g, 10, 15, 8, 6, C); blob(g, 10, 13, 6, 4, C2); for (let y = 10; y < 20; y += 2) for (let x = 3; x < 18; x++) if (Math.sin(x * 1.3 + y) > 0.3) px(g, x, y, 1, 1, C); px(g, 9, 21, 3, 1, '#8d6e63'); } // 腦珊瑚
}, '#2a1012');
A.kelp = v => mk('kelp' + v, 10, 26, g => { for (let y = 0; y < 26; y++) { const x = 4 + Math.round(Math.sin(y / 3 + v) * 2); px(g, x, y, 2, 1, y % 4 ? '#43a047' : '#66bb6a'); if (y % 5 === 2) px(g, x + 2, y, 2, 1, '#81c784'); } }, '#0f2a12');
A.shell = () => mk('shell', 12, 9, g => { blob(g, 6, 5, 5, 3, '#ffe0d6'); for (let i = 0; i < 5; i++) line(g, 6, 8, 2 + i * 2, 2, 1, '#f4a99a'); }, '#4a2a24');

// ── 新的 NPC（面向玩家）─────────────────────────────────────────────
const NPCS = {
  // 第 50 輪：納斯達克交易所門口的西裝經理人：深藍西裝、白襯衫、紅領帶、油頭、拿著平板
  exchange: f => mk('npcexch' + f, 18, 28, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(5, 23, 3, 5, '#1a237e'); p(10, 23, 3, 5, '#1a237e'); p(4, 27, 4, 1, '#111'); p(10, 27, 4, 1, '#111');
    p(3, 12 + b, 12, 12 - b, '#283593'); p(7, 12 + b, 4, 6, '#fafafa'); p(8, 13 + b, 2, 5, '#d32f2f'); p(5, 12 + b, 2, 4, '#1a237e'); p(11, 12 + b, 2, 4, '#1a237e');
    p(1, 13 + b, 2, 9, '#283593'); p(15, 13 + b, 2, 8, '#283593'); p(1, 21, 2, 2, '#f1c9a0'); p(15, 20, 3, 4, '#37474f'); p(15, 20, 3, 1, '#80deea');
    p(5, 3 + b, 8, 9, '#f1c9a0'); p(4, 1 + b, 10, 3, '#3e2723'); p(4, 3 + b, 1, 2, '#3e2723'); p(10, 1 + b, 4, 2, '#5d4037');
    p(6, 6 + b, 2, 2, '#212121'); p(10, 6 + b, 2, 2, '#212121'); p(7, 10 + b, 4, 1, '#8d4a3a'); p(6, 9 + b, 1, 1, '#e0a080');
  }, '#0c0c18'),
  // 第 50 輪：武道訓練場門口的光頭教練：黃色連身衣、紅披風、白手套、紅靴子
  dojo: f => mk('npcdojo' + f, 20, 28, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(2, 12 + b, 16, 13 - b, '#c62828'); p(2, 12 + b, 2, 12, '#e53935');                       // 紅披風（在身體後面）
    p(6, 23, 3, 4, '#ffd600'); p(11, 23, 3, 4, '#ffd600'); p(5, 26, 4, 2, '#c62828'); p(11, 26, 4, 2, '#c62828');
    p(5, 12 + b, 10, 12 - b, '#ffd600'); p(5, 18, 10, 1, '#212121'); p(9, 18, 2, 1, '#ffd600');
    p(3, 13 + b, 2, 8, '#ffd600'); p(15, 13 + b, 2, 8, '#ffd600'); p(3, 21, 2, 2, '#fafafa'); p(15, 21, 2, 2, '#fafafa');
    p(6, 3 + b, 8, 9, '#f6d2b0'); p(7, 2 + b, 6, 1, '#f6d2b0'); p(8, 2 + b, 2, 1, '#ffffff');
    p(7, 7 + b, 2, 1, '#212121'); p(11, 7 + b, 2, 1, '#212121'); p(9, 10 + b, 3, 1, '#a0705a'); p(5, 7 + b, 1, 2, '#f0c09a'); p(14, 7 + b, 1, 2, '#f0c09a');
  }, '#120c08'),
  // 皮衣老黃：黑色皮衣、灰白短髮、眼鏡
  huang: f => mk('npchuang' + f, 18, 28, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(5, 23, 3, 5, '#263238'); p(10, 23, 3, 5, '#263238'); p(4, 27, 4, 1, '#111'); p(10, 27, 4, 1, '#111');
    p(3, 12 + b, 12, 12 - b, '#1b1b1f'); p(4, 13 + b, 2, 9, '#3a3a42'); p(7, 12 + b, 4, 5, '#2b2b30'); p(8, 12 + b, 2, 3, '#e0e0e0'); p(3, 18, 12, 1, '#000');
    p(1, 13 + b, 2, 9, '#1b1b1f'); p(15, 13 + b, 2, 9, '#1b1b1f'); p(1, 21, 2, 2, '#e8c39e'); p(15, 21, 2, 2, '#e8c39e');
    p(5, 3 + b, 8, 9, '#e8c39e'); p(4, 1 + b, 10, 3, '#bdbdbd'); p(4, 3 + b, 1, 3, '#bdbdbd'); p(13, 3 + b, 1, 3, '#bdbdbd'); p(6, 1 + b, 6, 1, '#e0e0e0');
    p(5, 6 + b, 3, 2, '#111'); p(10, 6 + b, 3, 2, '#111'); p(8, 6 + b, 2, 1, '#111'); p(6, 6 + b, 1, 1, '#90caf9'); p(11, 6 + b, 1, 1, '#90caf9');
    p(7, 10 + b, 4, 1, '#8d4a3a');
  }, '#0c0c10'),
  // 愛嚕嚕貓：橘白貓、背著橡果包、拿著小鎬
  felyne: f => mk('npcfelyne' + f, 16, 18, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(4, 14, 3, 4, '#f0e6d8'); p(9, 14, 3, 4, '#f0e6d8');
    blob(g, 8, 11, 5, 4, '#f6a04d'); p(6, 9, 4, 6, '#fff3e0'); p(11, 8 + b, 4, 5, '#a1662f'); p(12, 7 + b, 2, 1, '#6d4c41');
    blob(g, 8, 5 + b, 5, 4, '#f6a04d'); p(3, 0 + b, 2, 3, '#f6a04d'); p(11, 0 + b, 2, 3, '#f6a04d'); p(4, 1 + b, 1, 1, '#ffab91'); p(11, 1 + b, 1, 1, '#ffab91');
    p(6, 7 + b, 4, 2, '#fff3e0'); p(5, 5 + b, 2, 2, '#2b2b33'); p(9, 5 + b, 2, 2, '#2b2b33'); p(5, 5 + b, 1, 1, '#fff'); p(9, 5 + b, 1, 1, '#fff'); p(7, 8 + b, 2, 1, '#ff8a80');
    line(g, 1, 14, 3, 8 + b, 1, '#8d6e63'); p(0, 7 + b, 4, 2, '#9e9e9e');
    p(13, 13, 3, 1, '#f6a04d'); p(15, 11, 1, 2, '#f6a04d');
  }, '#2a1a10'),
  // 獵人：鱗片鎧甲、背後一把大劍
  hunter: f => mk('npchunter' + f, 20, 30, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c), Ar = '#6d7b5a', Ar2 = '#8f9e74';
    line(g, 15, 2, 4, 24, 2, '#b0bec5'); p(14, 1, 3, 3, '#cfd8dc'); p(13, 4, 4, 2, '#5d4037');
    p(6, 24, 3, 6, '#4e342e'); p(11, 24, 3, 6, '#4e342e'); p(5, 28, 4, 2, '#3e2723'); p(11, 28, 4, 2, '#3e2723');
    p(4, 12 + b, 12, 13 - b, Ar); for (let y = 13; y < 24; y += 2) for (let x = 5; x < 15; x += 3) p(x + (y % 4 ? 1 : 0), y + b, 2, 1, Ar2); p(4, 20, 12, 2, '#5d4037'); p(9, 20, 2, 2, '#c79a2c');
    p(1, 12 + b, 3, 4, Ar2); p(16, 12 + b, 3, 4, Ar2); p(2, 16 + b, 2, 6, Ar); p(16, 16 + b, 2, 6, Ar); p(2, 22, 2, 2, '#e8c39e'); p(16, 22, 2, 2, '#e8c39e');
    p(6, 3 + b, 8, 9, '#e8c39e'); p(5, 1 + b, 10, 4, '#4e342e'); p(5, 4 + b, 1, 4, '#4e342e'); p(14, 4 + b, 1, 4, '#4e342e');
    p(7, 6 + b, 2, 2, '#2b2b33'); p(11, 6 + b, 2, 2, '#2b2b33'); p(8, 10 + b, 4, 1, '#8d4a3a'); p(7, 9 + b, 1, 1, '#c98a62');
  }, '#14120c'),
  // 第 72 輪：惡魔獵人傑克特：白色長髮、灰色鎖子甲、背後交叉兩把劍（銀劍＋鋼劍）、黃色貓眼、臉上一道疤
  jakt: f => mk('npcjakt' + f, 22, 31, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c), CM = '#8a9099', CM2 = '#b4bac2', CM3 = '#5f656e', HR = '#eceff1', HR2 = '#cfd8dc';
    line(g, 3, 6, 20, 27, 1, '#dfe6ee'); line(g, 18, 6, 1, 27, 1, '#a7adb5');                                                    // 劍身（交叉在背後，只露出劍尖）
    p(3, 0, 1, 1, '#c0a060'); p(3, 1, 1, 4, '#6d4c41'); p(2, 5, 3, 1, '#e0e0e0');                                                  // 銀劍握把＋護手（左肩）
    p(18, 0, 1, 1, '#9e9e9e'); p(18, 1, 1, 4, '#3e2723'); p(17, 5, 3, 1, '#9aa5b1');                                               // 鋼劍握把＋護手（右肩）
    p(7, 25, 3, 6, '#3b3027'); p(12, 25, 3, 6, '#3b3027'); p(6, 29, 4, 2, '#211a14'); p(12, 29, 4, 2, '#211a14');
    p(5, 13 + b, 12, 13 - b, CM); for (let y = 13; y < 25; y++) for (let x = 5 + (y % 2); x < 17; x += 2) p(x, y + b > 25 ? 25 : y + b, 1, 1, (x + y) % 4 ? CM2 : CM3);
    p(5, 20, 12, 2, '#3e2723'); p(10, 20, 2, 2, '#b0bec5'); line(g, 6, 13 + b, 15, 19, 1, '#4e342e');                              // 腰帶、斜背帶
    p(2, 13 + b, 3, 4, CM3); p(17, 13 + b, 3, 4, CM3); p(3, 17 + b, 2, 6, CM); p(17, 17 + b, 2, 6, CM); p(3, 23, 2, 2, '#3e2723'); p(17, 23, 2, 2, '#3e2723');
    p(7, 3 + b, 8, 9, '#e3c4a2');
    p(6, 1 + b, 10, 3, HR); p(6, 3 + b, 2, 10, HR); p(14, 3 + b, 2, 10, HR); p(5, 5 + b, 1, 8, HR2); p(16, 5 + b, 1, 8, HR2); p(8, 1 + b, 6, 1, '#ffffff'); p(10, 0 + b, 3, 2, HR2); // 白色長髮、綁馬尾
    p(8, 6 + b, 2, 2, '#ffca28'); p(12, 6 + b, 2, 2, '#ffca28'); p(9, 6 + b, 1, 2, '#1b1b1b'); p(13, 6 + b, 1, 2, '#1b1b1b');        // 黃色貓眼（直瞳）
    p(8, 4 + b, 1, 2, '#b56b5c'); p(8, 8 + b, 1, 1, '#b56b5c'); p(9, 10 + b, 4, 1, '#8d4a3a'); p(8, 9 + b, 6, 1, '#d2b090');                                      // 疤、嘴、鬍渣
    p(10, 12 + b, 2, 2, '#cfd8dc'); p(10, 13 + b, 2, 1, '#78909c');                                                                 // 貓學派項鏈
  }, '#0f1114'),
  // 薇歐拉：星際快遞船長（深藍短髮、橘色飛行夾克、護目鏡）
  viola: f => mk('npcviola' + f, 18, 28, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(5, 23, 3, 5, '#263238'); p(10, 23, 3, 5, '#263238'); p(4, 27, 4, 1, '#ff6d00'); p(10, 27, 4, 1, '#ff6d00');
    p(3, 12 + b, 12, 12 - b, '#ff8f00'); p(4, 13 + b, 10, 2, '#ffb74d'); p(8, 12 + b, 2, 11, '#455a64'); p(3, 19, 12, 2, '#37474f'); p(11, 14 + b, 3, 2, '#2fe6ff');
    p(1, 13 + b, 2, 9, '#ff8f00'); p(15, 13 + b, 2, 9, '#ff8f00'); p(1, 21, 2, 2, '#f1c9a0'); p(15, 21, 2, 2, '#f1c9a0');
    p(5, 3 + b, 8, 9, '#f1c9a0'); p(4, 1 + b, 10, 3, '#1e3a8a'); p(4, 3 + b, 2, 6, '#1e3a8a'); p(12, 3 + b, 2, 5, '#1e3a8a'); p(9, 2 + b, 4, 2, '#2f55c8');
    p(5, 2 + b, 8, 1, '#455a64'); p(6, 1 + b, 2, 2, '#80deea'); p(10, 1 + b, 2, 2, '#80deea');
    p(6, 6 + b, 2, 2, '#2b2b33'); p(10, 6 + b, 2, 2, '#2b2b33'); p(6, 6 + b, 1, 1, '#fff'); p(10, 6 + b, 1, 1, '#fff'); p(8, 10 + b, 3, 1, '#c0605a');
  }, '#0c1020'),
  // V：粉紅短髮、義眼發藍光、黃色外套
  vgirl: f => mk('npcv' + f, 18, 28, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(5, 23, 3, 5, '#212121'); p(10, 23, 3, 5, '#212121'); p(4, 27, 4, 1, '#000'); p(10, 27, 4, 1, '#000');
    p(3, 12 + b, 12, 12 - b, '#ffd23f'); p(7, 12 + b, 4, 6, '#1a1a1a'); p(3, 19, 12, 1, '#c79a1a'); p(4, 14 + b, 1, 5, '#ff2bd6');
    p(1, 13 + b, 2, 9, '#ffd23f'); p(15, 13 + b, 2, 9, '#9e9e9e'); p(15, 15 + b, 2, 1, '#2fe6ff'); p(1, 21, 2, 2, '#f1c9a0'); p(15, 21, 2, 2, '#bdbdbd');
    p(5, 3 + b, 8, 9, '#f1c9a0'); p(4, 1 + b, 10, 3, '#ff2bd6'); p(4, 3 + b, 2, 3, '#ff2bd6'); p(11, 1 + b, 3, 6, '#ff2bd6'); p(3, 2 + b, 2, 2, '#ff6be6');
    p(6, 6 + b, 2, 2, '#2b2b33'); p(10, 6 + b, 2, 2, '#2fe6ff'); p(10, 6 + b, 1, 1, '#ffffff'); p(12, 7 + b, 1, 3, '#2fe6ff'); p(8, 10 + b, 3, 1, '#a0405a');
  }, '#120c18'),
};
const oldNpc = A.npc;
A.npc = (kind, f = 0) => (NPCS[kind] ? NPCS[kind](f % 2) : oldNpc(kind, f));

// ── 薇歐拉的飛船：星際貨運的最強配件組合（堡壘重裝船殼＋AI 艦橋＋護盾艦首＋三聯引擎＋巨型貨倉＋最強武器）──
A.violaShip = function () {
  if (cache.ship) return cache.ship;
  const [w, h] = G.SHIP_PIXELS.size, c = A.cv(w, h), im = new Image();
  im.onload = () => { c.getContext('2d').drawImage(im, 0, 0); if (G.W && G.W.tex) G.W.tex(c).needsUpdate = true; };
  im.src = G.SHIP_PIXELS.src;
  return (cache.ship = c);
};

// ── 第 48 輪：武道訓練場的大木頭人（稻草頭、木頭身體、橫木手臂、胸口靶心）──
A.dummy = () => mk('dummy', 26, 40, g => {
  const W1 = '#a1744a', W2 = '#7b5232', W3 = '#c89466', ST = '#e8c86a', ST2 = '#c9a440', RP = '#d7ccc8';
  px(g, 11, 30, 4, 10, W2); px(g, 6, 37, 14, 3, W2); px(g, 7, 37, 12, 1, W1);            // 柱子、底座
  px(g, 8, 13, 10, 18, W1); px(g, 8, 13, 2, 18, W3); px(g, 16, 13, 2, 18, W2);          // 身體（圓木）
  for (const y of [17, 23, 28]) px(g, 8, y, 10, 1, W2);                                   // 木紋
  px(g, 1, 15, 24, 3, W1); px(g, 1, 15, 24, 1, W3); px(g, 0, 14, 2, 5, W2); px(g, 24, 14, 2, 5, W2); // 橫木手臂
  px(g, 8, 18, 10, 2, RP); px(g, 8, 26, 10, 2, RP);                                       // 綁繩
  blob(g, 13, 22, 3, 3, '#f5f5f5'); blob(g, 13, 22, 2, 2, '#e53935'); px(g, 13, 22, 1, 1, '#ffffff'); // 靶心
  blob(g, 13, 7, 6, 6, ST); for (let x = 8; x < 19; x += 2) px(g, x, 1 + (x % 4 ? 1 : 0), 1, 3, ST2); // 稻草頭
  px(g, 7, 9, 12, 1, ST2); px(g, 10, 6, 2, 2, '#3e2723'); px(g, 15, 6, 2, 2, '#3e2723'); px(g, 11, 10, 5, 1, '#5d4037'); // 臉
});
})();
