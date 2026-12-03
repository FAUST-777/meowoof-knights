// 第 18 輪：黑暗森林的怪物、召喚物（蝙蝠／狼／骷髏貓狗）、家具、森林貼圖（全部程式畫，面向右）
window.G = window.G || {};
(function () {
const A = G.A, px = A.px, sh = A.shade, hash = A.hash, cache = {};
const blob = (g, cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
const mk = (key, w, h, fn, outline = '#1d1418') => {
  if (cache[key]) return cache[key];
  const c = A.cv(w, h), g = c.getContext('2d'); fn(g, c); if (outline) A.outline(c, outline);
  return (cache[key] = c);
};

// ── 怪物 ─────────────────────────────────────────────────────────────
const MOB = {
  slime: f => mk('slime' + f, 20, 15, g => {
    const y = f ? 1 : 0, ry = f ? 5 : 6;
    blob(g, 10, 9 + y, 8, ry, '#3f9a3a'); blob(g, 10, 8 + y, 7, ry - 1, '#6ccf5a'); blob(g, 7, 6 + y, 2, 1, '#b9f5a8');
    px(g, 12, 7 + y, 1, 2, '#1d1d24'); px(g, 15, 7 + y, 1, 2, '#1d1d24'); px(g, 13, 10 + y, 2, 1, '#1d1d24');
  }),
  shroom: f => mk('shroom' + f, 16, 19, g => {
    const y = f ? 1 : 0;
    px(g, 5, 10, 6, 8, '#f3e2c4'); px(g, 4, 17, 3, 2, '#c9b28f'); px(g, 9, 17, 3, 2, '#c9b28f');
    px(g, 6, 12, 1, 2, '#1d1d24'); px(g, 9, 12, 1, 2, '#1d1d24'); px(g, 5, 11, 2, 1, '#6d4c41'); px(g, 9, 11, 2, 1, '#6d4c41');
    for (let yy = 0; yy < 6; yy++) { const w = [6, 10, 12, 14, 14, 14][yy]; px(g, 8 - w / 2, 3 + yy - y, w, 1, yy < 5 ? '#e53935' : '#b71c1c'); }
    px(g, 4, 4 - y, 2, 2, '#fff'); px(g, 9, 3 - y, 2, 2, '#fff'); px(g, 11, 6 - y, 2, 1, '#fff'); px(g, 6, 7 - y, 2, 1, '#fff');
  }),
  goblin: f => mk('goblin' + f, 20, 22, g => {
    const st = f ? 1 : 0;
    px(g, 7 - st, 17, 3, 5, '#5d4037'); px(g, 11 + st, 17, 3, 5, '#5d4037');
    px(g, 6, 10, 9, 8, '#8d6e63'); px(g, 6, 14, 9, 1, '#5d4037');
    // 背上的籠子（裡面有貓）
    px(g, 1, 8, 6, 7, '#6d4c41'); px(g, 2, 9, 4, 5, '#ffcc80'); px(g, 3, 10, 1, 1, '#1d1d24'); px(g, 5, 10, 1, 1, '#1d1d24'); px(g, 2, 9, 1, 5, '#6d4c41'); px(g, 4, 9, 1, 5, '#6d4c41');
    blob(g, 12, 6, 5, 4, '#7cb342'); px(g, 15, 3, 4, 2, '#7cb342'); px(g, 5, 3, 3, 2, '#7cb342');
    px(g, 13, 5, 2, 2, '#ff1744'); px(g, 16, 5, 1, 2, '#ff1744'); px(g, 13, 8, 4, 1, '#33691e'); px(g, 14, 9, 1, 1, '#fff');
    px(g, 15, 11, 3, 2, '#7cb342'); px(g, 17, 9 - st, 1, 6, '#8d6e63');
  }),
  crow: f => mk('crow' + f, 20, 15, g => {
    blob(g, 9, 9, 6, 4, '#26232b'); blob(g, 15, 6, 3, 3, '#26232b'); px(g, 18, 6, 2, 1, '#ffb300'); px(g, 16, 5, 1, 1, '#ff1744');
    px(g, 2, 9, 3, 2, '#26232b'); px(g, 8, 13, 1, 2, '#ffb300'); px(g, 11, 13, 1, 2, '#ffb300');
    if (f) { px(g, 5, 2, 7, 5, '#3a3542'); px(g, 6, 1, 4, 1, '#3a3542'); } else { px(g, 4, 10, 8, 3, '#3a3542'); }
  }),
  wolf: f => wolfArt('#4a3f5c', '#ff1744', f),
  ghost: f => mk('ghost' + f, 16, 20, g => {
    blob(g, 8, 7, 6, 6, '#e0f7fa'); px(g, 2, 7, 13, 9, '#e0f7fa');
    for (let x = 2; x < 15; x += 3) px(g, x + (f ? 1 : 0), 16, 2, 2, '#e0f7fa');
    px(g, 6, 6, 2, 3, '#263238'); px(g, 10, 6, 2, 3, '#263238'); px(g, 8, 11, 2, 2, '#263238'); px(g, 3, 4, 2, 2, '#ffffff');
  }, '#4dd0e1'),
  treant: f => mk('treant' + f, 28, 38, g => {
    const s = f ? 1 : 0;
    px(g, 9, 16, 10, 20, '#6d4c41'); px(g, 10, 16, 2, 20, '#8d6e63'); px(g, 6, 34, 5, 4, '#5d4037'); px(g, 17, 34, 5, 4, '#5d4037');
    px(g, 3, 19 - s, 7, 3, '#6d4c41'); px(g, 1, 16 - s, 3, 4, '#6d4c41'); px(g, 19, 20 + s, 7, 3, '#6d4c41'); px(g, 24, 17 + s, 3, 4, '#6d4c41');
    px(g, 11, 21, 2, 2, '#ffeb3b'); px(g, 15, 21, 2, 2, '#ffeb3b'); px(g, 11, 26, 6, 2, '#3e2723');
    blob(g, 14, 10, 12, 9, '#2e5d34'); blob(g, 12, 8, 9, 6, '#3f7a44'); blob(g, 9, 5, 3, 2, '#5c9a5e');
  }),
  catcher: f => mk('catcher' + f, 22, 27, g => {
    const st = f ? 1 : 0;
    px(g, 6 - st, 20, 3, 7, '#37474f'); px(g, 10 + st, 20, 3, 7, '#37474f'); px(g, 5, 25, 4, 2, '#212121'); px(g, 10, 25, 4, 2, '#212121');
    px(g, 5, 11, 9, 10, '#455a64'); px(g, 5, 15, 9, 1, '#263238'); px(g, 8, 12, 2, 2, '#ffd54f');
    blob(g, 9, 7, 4, 4, '#ffcc80'); px(g, 4, 2, 10, 3, '#263238'); px(g, 8, 1, 4, 1, '#263238'); px(g, 11, 6, 1, 2, '#1d1d24'); px(g, 10, 9, 3, 1, '#6d4c41');
    // 捕網
    px(g, 14, 2, 1, 20, '#8d6e63'); blob(g, 17, 3, 4, 3, '#cfd8dc'); for (let i = 0; i < 6; i++) px(g, 14 + i, 1 + (i % 3) * 2, 1, 1, '#90a4ae');
    px(g, 13, 13, 3, 2, '#ffcc80');
  }),
  witch: f => mk('witch' + f, 26, 36, g => {
    const s = f ? 1 : 0;
    px(g, 5, 16, 14, 18, '#4a148c'); px(g, 3, 28, 18, 6, '#4a148c'); px(g, 6, 16, 2, 18, '#6a1b9a'); px(g, 5, 22, 14, 1, '#ce93d8');
    blob(g, 12, 13, 4, 4, '#9ccc65'); px(g, 13, 12, 1, 2, '#1d1d24'); px(g, 15, 12, 1, 2, '#1d1d24'); px(g, 15, 15, 2, 1, '#33691e'); px(g, 16, 13, 2, 2, '#9ccc65');
    px(g, 3, 9, 18, 2, '#311b92'); px(g, 7, 5, 10, 4, '#311b92'); px(g, 9, 2, 6, 3, '#311b92'); px(g, 12, 0, 3, 2, '#311b92'); px(g, 7, 8, 10, 1, '#ffd54f');
    px(g, 21, 6 - s, 2, 28, '#5d4037'); blob(g, 22, 4 - s, 3, 3, '#e040fb'); px(g, 21, 3 - s, 1, 1, '#fff');
    px(g, 18, 18, 4, 3, '#9ccc65');
  }),
  frog: f => mk('frog' + f, 18, 14, g => {
    const y = f ? -1 : 0;
    blob(g, 9, 9 + y, 7, 4, '#558b2f'); blob(g, 9, 10 + y, 5, 2, '#c5e1a5');
    blob(g, 6, 5 + y, 2, 2, '#558b2f'); blob(g, 12, 5 + y, 2, 2, '#558b2f'); px(g, 6, 5 + y, 1, 1, '#1d1d24'); px(g, 12, 5 + y, 1, 1, '#1d1d24');
    px(g, 7, 10 + y, 5, 1, '#33691e'); px(g, 2, 12, 4, 2, '#558b2f'); px(g, 12, 12, 4, 2, '#558b2f'); px(g, 8, 7 + y, 1, 1, '#ab47bc'); px(g, 11, 8 + y, 1, 1, '#ab47bc');
  }),
  croc: f => mk('croc' + f, 30, 13, g => {
    const st = f ? 1 : 0;
    px(g, 1, 5, 8, 3, '#4e6b2c'); px(g, 7, 3, 14, 6, '#4e6b2c'); for (let x = 8; x < 20; x += 3) px(g, x, 2, 2, 1, '#33691e');
    px(g, 20, 4, 9, 4, '#4e6b2c'); px(g, 20, 7, 9, 1, '#e0e0e0'); for (let x = 21; x < 29; x += 2) px(g, x, 8, 1, 1, '#fff'); px(g, 21, 3, 2, 2, '#ffeb3b'); px(g, 22, 3, 1, 1, '#1d1d24');
    px(g, 9 + st, 9, 2, 3, '#33691e'); px(g, 16 - st, 9, 2, 3, '#33691e'); px(g, 8, 8, 12, 1, '#8bc34a');
  }),
  bog: f => mk('bog' + f, 22, 26, g => {
    const s2 = f ? 1 : 0;
    blob(g, 11, 15, 8, 10, '#5d4037'); blob(g, 11, 13, 6, 7, '#6d4c41'); px(g, 3, 23, 16, 3, '#4e342e');
    px(g, 8, 10, 2, 2, '#c6ff00'); px(g, 13, 10, 2, 2, '#c6ff00'); px(g, 9, 15, 5, 2, '#3e2723');
    px(g, 1, 12 + s2, 4, 3, '#5d4037'); px(g, 17, 12 - s2, 4, 3, '#5d4037'); px(g, 10, 4, 2, 3, '#7cb342'); px(g, 12, 3, 2, 2, '#9ccc65');
  }),
  frogking: f => mk('frogking' + f, 34, 28, g => {
    const y = f ? -1 : 0;
    blob(g, 17, 18 + y, 15, 9, '#33691e'); blob(g, 17, 20 + y, 11, 5, '#dcedc8');
    blob(g, 10, 9 + y, 4, 4, '#33691e'); blob(g, 24, 9 + y, 4, 4, '#33691e'); blob(g, 10, 9 + y, 2, 2, '#ffeb3b'); blob(g, 24, 9 + y, 2, 2, '#ffeb3b'); px(g, 10, 9 + y, 1, 2, '#1d1d24'); px(g, 24, 9 + y, 1, 2, '#1d1d24');
    px(g, 11, 18 + y, 12, 1, '#1b5e20'); for (let x = 11; x < 24; x += 4) px(g, x, 14 + y, 2, 2, '#827717');
    px(g, 12, 1 + y, 10, 4, '#ffd54f'); px(g, 12, 0 + y, 2, 2, '#ffd54f'); px(g, 16, 0 + y, 2, 2, '#ffd54f'); px(g, 20, 0 + y, 2, 2, '#ffd54f'); px(g, 15, 2 + y, 3, 2, '#e53935');
    px(g, 2, 25, 8, 3, '#33691e'); px(g, 24, 25, 8, 3, '#33691e');
  }),
  hydra: f => mk('hydra' + f, 34, 38, g => {
    const s2 = f ? 1 : 0;
    blob(g, 17, 30, 13, 7, '#2e7d32'); blob(g, 17, 32, 9, 4, '#a5d6a7');
    for (const [hx, hy, k] of [[6, 8, -1], [17, 4, 0], [28, 9, 1]]) {
      const yy = hy + (k === 0 ? s2 : -s2);
      for (let i = 0; i < 6; i++) px(g, Math.round(17 + (hx - 17) * i / 6) - 2, 26 - Math.round((26 - yy) * i / 6), 5, 4, '#388e3c');
      blob(g, hx, yy, 4, 3, '#388e3c'); px(g, hx + 2, yy - 1, 1, 1, '#ff1744'); px(g, hx - 2, yy - 1, 1, 1, '#ff1744'); px(g, hx - 1, yy + 2, 3, 1, '#c6ff00');
    }
  }),
};
function wolfArt(col, eye, f) {
  return mk('wolf' + col + f, 26, 17, g => {
    const st = f ? 1 : 0, dk = sh(col, -0.3), lt = sh(col, 0.25);
    px(g, 1, 4, 3, 2, col); px(g, 2, 5, 4, 3, col);
    px(g, 5, 6, 13, 6, col); px(g, 6, 6, 11, 2, lt); px(g, 6, 11, 10, 1, dk);
    px(g, 6 + st, 12, 2, 5, dk); px(g, 9 - st, 12, 2, 5, col); px(g, 14 + st, 12, 2, 5, dk); px(g, 16 - st, 12, 2, 5, col);
    px(g, 16, 3, 7, 6, col); px(g, 22, 6, 3, 3, col); px(g, 24, 6, 1, 1, '#1d1d24'); px(g, 17, 1, 2, 3, dk); px(g, 20, 1, 2, 3, dk);
    px(g, 20, 5, 1, 1, eye); px(g, 21, 9, 3, 1, '#fff');
  });
}
function animatedBoss(id, frame, pose, poseTime) {
  const animation = G.BOSS_ANIMATIONS[id];
  if (!animation) return null;
  const [width, height, colors, poses] = animation;
  const frames = poses[pose] || poses.idle;
  const index = poseTime === undefined ? frame % frames.length
    : Math.max(0, Math.min(frames.length - 1, Math.floor((1 - poseTime) * frames.length)));
  const key = 'boss/' + id + '/' + (poses[pose] ? pose : 'idle') + '/' + index;
  if (cache[key]) return cache[key];

  const pixels = atob(frames[index]), palette = atob(colors);
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < pixels.length; i++) {
    const color = pixels.charCodeAt(i);
    if (!color) continue;
    const slot = (color - 1) * 3, offset = i * 4;
    rgba[offset] = palette.charCodeAt(slot);
    rgba[offset + 1] = palette.charCodeAt(slot + 1);
    rgba[offset + 2] = palette.charCodeAt(slot + 2);
    rgba[offset + 3] = 255;
  }
  const canvas = A.cv(width, height);
  canvas.getContext('2d').putImageData(new ImageData(rgba, width, height), 0, 0);
  return (cache[key] = canvas);
}
function paintedMob(id, frame) {
  const image = G.BOSS_PIXELS[id];
  if (!image) return null;
  const key = 'painted/' + id + '/' + frame;
  if (cache[key]) return cache[key];
  const [w, h, raw] = image;
  const c = A.cv(w, h), g = c.getContext('2d');
  const data = Uint8ClampedArray.from(atob(raw), ch => ch.charCodeAt(0));
  g.putImageData(new ImageData(data, w, h), 0, frame ? 1 : 0);
  return (cache[key] = c);
}
// Each profile sets the movement, effect, origin, size and two effect colors.
const bossAttacks = {
  treant:     ['slam',    'ground', .73, .80, 14, '#d3a261', '#ffe1a4'],
  catcher:    ['swing',   'slash',  .77, .57, 14, '#ca9a65', '#fff1d3'],
  witch:      ['cast',    'rune',   .78, .44, 10, '#b574dd', '#f3caef'],
  croc:       ['snap',    'bite',   .76, .62, 11, '#c8b286', '#fff3cb'],
  frogking:   ['hop',     'spit',   .77, .53, 12, '#a6cc51', '#e5ff85'],
  bigworm:    ['rise',    'ground', .71, .79, 15, '#c9824e', '#ffe29e'],
  hydra:      ['snap',    'spit',   .73, .39, 13, '#83d83f', '#dfff94'],
  lavacrab:   ['claw',    'slash',  .76, .56, 12, '#e45335', '#ffd578'],
  firespider: ['cast',    'spark',  .78, .57, 12, '#fa662e', '#ffe38c'],
  lich:       ['cast',    'rune',   .79, .37, 11, '#9c72d9', '#c7f6ff'],
  tortoise:   ['slam',    'ground', .70, .82, 15, '#d9753b', '#ffc75f'],
  mspider:    ['claw',    'spark',  .73, .59, 11, '#b17cec', '#ece0ff'],
  thor:       ['swing',   'bolt',   .76, .40, 15, '#659ddd', '#ffeea3'],
  cerberus:   ['snap',    'bite',   .78, .43, 13, '#e25d3c', '#ffd27d'],
  amm:        ['cast',    'ice',    .73, .58, 12, '#6fcadf', '#e6fbff'],
  isopod:     ['recoil',  'spit',   .70, .17, 11, '#7bbd48', '#e2f6a4'],
  dknight:    ['swing',   'slash',  .77, .54, 15, '#52b8b5', '#d4fff5'],
  nautilus:   ['claw',    'bubble', .74, .65, 12, '#4fbfc7', '#baf9ed'],
  rjelly:     ['pulse',   'bolt',   .69, .63, 14, '#ba76ee', '#bcfff4'],
  angler:     ['snap',    'glint',  .76, .37, 13, '#ffba4c', '#fff5a8'],
  golem:      ['swing',   'slash',  .78, .45, 15, '#d7ccc8', '#fff8e1'], // 第 84 輪：遠古遺跡
  cwhale:     ['pulse',   'bubble', .84, .50, 14, '#ab47bc', '#f3e5f5'],
  kcSuccubusQueen: ['cast', 'rune', .80, .38, 14, '#e84d9b', '#ffd0ee'],
  kcGhoulKing: ['slam', 'ground', .72, .76, 16, '#8caa67', '#eff3ad'],
  kcMountedDarkMage: ['cast', 'bolt', .83, .34, 14, '#a54bff', '#e8c7ff'],
  kcBullBoneWolf: ['claw', 'slash', .77, .52, 15, '#d65452', '#ffe3aa'],
  kcCthulhuOctopus: ['pulse', 'bubble', .80, .48, 16, '#45c9bd', '#c6fff3'],
  kcCorpseSpider: ['slam', 'ground', .78, .9, 14, '#b7a8ff', '#eef0ff'], // 第 132 輪：凱莫堡周邊三王
  kcTwinWolf: ['swing', 'slash', .75, .4, 15, '#c8cfd6', '#ffffff'],
  kcSkullCrab: ['claw', 'spark', .86, .68, 13, '#ff8f1f', '#ffd23f'],
};
const attackMotion = {
  // Forward shift, vertical shift, then movement concentrated in the upper/front section.
  slam:   [[1,-3,2],[3,2,3],[1,1,1], [0,0,0]],
  swing:  [[0,-1,2],[3,0,5],[1,1,-2],[0,0,0]],
  cast:   [[-1,0,1],[0,-1,3],[-1,0,2],[0,0,0]],
  snap:   [[2,-1,2],[4,0,4],[1,1,-1],[0,0,0]],
  hop:    [[1,-3,2],[4,-4,2],[2,1,1],[0,0,0]],
  rise:   [[0,1,1],[2,-5,3],[1,-2,1],[0,0,0]],
  claw:   [[1,-1,2],[3,0,4],[1,1,-1],[0,0,0]],
  recoil: [[1,0,0],[-2,0,-2],[0,1,1],[0,0,0]],
  pulse:  [[0,-2,1],[1,1,3],[0,-1,1],[0,0,0]],
};
// Short pixel streaks stay inside the sprite's existing canvas.
const attackMarks = {
  ground: [[-11,2,-4,2],[-2,1,4,1],[6,2,11,2],[-8,-2,-6,-4],[7,-3,9,-5]],
  slash:  [[-5,-9,3,-6],[3,-6,7,-2],[7,-2,7,2],[7,2,3,7],[3,7,-3,9]],
  rune:   [[-5,0,0,-5],[0,-5,5,0],[5,0,0,5],[0,5,-5,0],[0,-2,0,2],[8,-5,8,-3]],
  bite:   [[-4,-4,3,-2],[3,-2,6,0],[-4,5,3,3],[3,3,6,0],[7,-3,9,-4]],
  spit:   [[-2,1,2,0],[3,0,6,-1],[8,-2,9,-2],[6,3,7,3]],
  spark:  [[-3,2,2,-2],[2,-2,3,1],[3,1,8,-3],[2,4,4,3],[9,2,10,2]],
  bolt:   [[-6,-6,0,-2],[0,-2,-2,0],[-2,0,5,3],[5,3,3,5],[3,5,8,7]],
  ice:    [[-3,3,0,-5],[0,-5,3,2],[3,2,-3,3],[7,0,8,-3],[9,2,10,1]],
  bubble: [[-3,-2,0,-4],[0,-4,3,-2],[3,-2,3,1],[3,1,0,3],[0,3,-3,1],[-3,1,-3,-2],[7,-5,9,-4]],
  glint:  [[-6,0,6,0],[0,-6,0,6],[-3,-3,3,3],[3,-3,-3,3]],
};
A.bossAttackDuration = id => G.D.MOBS[id]?.cyber && G.D.MOBS[id].boss && G.BOSS_ANIMATIONS[id] ? .52 : bossAttacks[id] ? .36 : 0;
function bossAttackFrame(id, f, poseTime) {
  const profile = bossAttacks[id];
  if (!profile) return null;
  const frame = poseTime === undefined ? f % 4 : Math.max(0, Math.min(3, Math.floor((1 - poseTime) * 4)));
  const key = 'boss-attack/' + id + '/' + frame;
  if (cache[key]) return cache[key];
  const [motion, effect, originX, originY, size, color, light] = profile;
  const [dx, dy, bend] = attackMotion[motion][frame];
  const source = animatedBoss(id, [0,1,2,0][frame], frame === 3 ? 'idle' : 'attack') || paintedMob(id, 0);
  const { width, height } = source;
  const image = source.getContext('2d').getImageData(0, 0, width, height);
  const canvas = A.cv(width, height), g = canvas.getContext('2d');
  const pixels = new Uint8ClampedArray(image.data.length);
  for (let y = 0; y < height; y++) {
    const shift = dx + Math.round(bend * Math.min(1, (height - y) / (height * .8)));
    const sourceY = y - Math.round(dy * Math.min(1, y / 8, (height - 1 - y) / 8));
    for (let x = 0; x < width; x++) {
      // Ease motion at the canvas edges so teeth, paws and tails stay in frame.
      const sourceX = x - Math.round(shift * Math.min(1, x / 12, (width - 1 - x) / 12));
      const from = (sourceY * width + sourceX) * 4, to = (y * width + x) * 4;
      pixels[to] = image.data[from];
      pixels[to + 1] = image.data[from + 1];
      pixels[to + 2] = image.data[from + 2];
      pixels[to + 3] = image.data[from + 3];
    }
  }
  g.putImageData(new ImageData(pixels, width, height), 0, 0);
  if (frame < 3) {
    const spread = [0.65, 1, 0.9][frame] * size / 12;
    const x = Math.round(width * originX) + frame, y = Math.round(height * originY);
    for (const [i, [x0,y0,x1,y1]] of attackMarks[effect].entries()) {
      if (frame === 2 && i % 2 === 0) continue;
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let j = 0; j <= steps; j++) {
        const bx = Math.round(x + spread * (x0 + (x1 - x0) * j / steps));
        const by = Math.round(y + spread * (y0 + (y1 - y0) * j / steps));
        px(g, bx, by, frame === 1 ? 2 : 1, 1, i % 2 ? color : light);
      }
    }
  }
  return (cache[key] = canvas);
}

// Regional art adds fallback drawings. Approved boss sprites always take priority.
A.registerMobArt = drawings => Object.assign(MOB, drawings);
A.mob = (id, f = 0, pose = 'idle', poseTime) =>
  (pose === 'attack' && bossAttackFrame(id, f, poseTime)) || animatedBoss(id, f, pose, poseTime) || paintedMob(id, f % 2) || (MOB[id] || MOB.slime)(f % 2, pose, poseTime);

// 遠程子彈
A.orb = col => mk('orb' + col, 8, 8, g => { blob(g, 4, 4, 3, 3, col); px(g, 3, 3, 2, 2, '#fff'); }, null);

// ── 黑暗森林 ─────────────────────────────────────────────────────────
A.darkGrass = function () {
  return mk('dgrass', 32, 32, g => {
    px(g, 0, 0, 32, 32, '#3d5e36');
    for (let i = 0; i < 90; i++) px(g, Math.floor(hash(i, 41) * 32), Math.floor(hash(i, 42) * 32), 1, 2, hash(i, 43) < 0.5 ? '#2f4d2b' : '#4c7243');
    for (let i = 0; i < 4; i++) px(g, Math.floor(hash(i, 44) * 30), Math.floor(hash(i, 45) * 30), 2, 1, '#5d4a3a');
  }, null);
};
A.darkTree = function (v = 0) {
  return mk('dtree' + v, 36, 50, g => {
    px(g, 15, 30, 6, 20, '#3e2a1e'); px(g, 16, 30, 2, 20, '#5a3d2b'); px(g, 11, 46, 4, 4, '#3e2a1e'); px(g, 21, 46, 4, 4, '#3e2a1e');
    const leaf = ['#2a4a33', '#33452a', '#253f3a', '#3a3a2a'][v % 4], dk = sh(leaf, -0.3), lt = sh(leaf, 0.22);
    blob(g, 18, 20, 15, 14, dk); blob(g, 16, 17, 12, 11, leaf); blob(g, 13, 12, 5, 4, lt);
    if (v % 3 === 1) { px(g, 9, 44, 3, 2, '#ab47bc'); px(g, 10, 46, 1, 3, '#e1bee7'); px(g, 25, 45, 3, 2, '#80deea'); px(g, 26, 47, 1, 2, '#e0f7fa'); }
    if (v % 4 === 2) { px(g, 14, 16, 2, 1, '#ffeb3b'); px(g, 19, 16, 2, 1, '#ffeb3b'); }
  }, '#14221a');
};
A.swampGround = function () {
  return mk('sground', 32, 32, g => {
    px(g, 0, 0, 32, 32, '#4a4a2c');
    for (let i = 0; i < 90; i++) px(g, Math.floor(hash(i, 51) * 32), Math.floor(hash(i, 52) * 32), 2, 1, hash(i, 53) < 0.5 ? '#3b3b22' : '#5a5a36');
    for (let i = 0; i < 4; i++) px(g, Math.floor(hash(i, 54) * 28), Math.floor(hash(i, 55) * 30), 4, 2, '#36524c');
  }, null);
};
A.deadTree = function (v = 0) {
  return mk('deadtr' + v, 30, 46, g => {
    px(g, 13, 10, 5, 36, '#4e4034'); px(g, 14, 10, 1, 36, '#6b5a48');
    px(g, 6, 16, 8, 2, '#4e4034'); px(g, 4, 11, 3, 6, '#4e4034'); px(g, 17, 22, 9, 2, '#4e4034'); px(g, 24, 16, 2, 7, '#4e4034');
    px(g, 10, 4, 2, 7, '#4e4034'); px(g, 18, 2, 2, 9, '#4e4034');
    if (v) { px(g, 5, 18, 2, 5, '#7cb342'); px(g, 23, 24, 2, 6, '#7cb342'); }
  }, '#1c1712');
};
A.reed = function (v = 0) {
  return mk('reed' + v, 12, 16, g => {
    for (let i = 0; i < 5; i++) { const x = 1 + i * 2 + (v ? 1 : 0), h = 9 + ((i * 7 + v) % 5); px(g, x, 16 - h, 1, h, i % 2 ? '#7c8b3c' : '#9aa84a'); if (i % 2 === 0) px(g, x, 16 - h - 2, 1, 3, '#6d4c41'); }
  }, null);
};
// 指示牌：kind forest／sale
A.sign = function (kind) {
  return mk('sign' + kind, 28, 30, g => {
    px(g, 12, 12, 4, 18, '#6d4c41'); px(g, 0, 0, 28, 16, '#8a5a3b'); px(g, 2, 2, 24, 12, kind === 'sale' ? '#fff3e0' : '#d7ccc8');
    if (kind === 'sale') { px(g, 4, 4, 20, 3, '#e53935'); for (let x = 5; x < 23; x += 4) px(g, x, 9, 2, 3, '#e53935'); }
    else { px(g, 6, 9, 4, 4, '#2e5d34'); px(g, 7, 6, 2, 3, '#2e5d34'); px(g, 15, 8, 5, 5, '#2e5d34'); px(g, 16, 5, 3, 3, '#2e5d34'); px(g, 21, 6, 3, 2, '#5d4037'); }
  }, '#3b2a24');
};

// ── 公會夥伴：ImageGen 像素動作和可換色的裝備 ──
const mateFrames = {};
const mateRGB = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
function matePalette(r, g, b, x, y) {
  if (y < 41 && b > r + 5 && r > g + 8) return 'hairCol';
  if (y < 35 && r > g + 20 && g > b + 12 && g >= 96) return 'skin';
  if (y >= 21 && r > g * 1.43 && r > b * 1.25 && g < 112) return 'cape';
  if (y >= 28 && x < 51 && b > g + 17 && g > r + 6) return 'tabard';
  if (y >= 27 && x < 46 && r >= 65 && g >= r && b >= g && b - r <= 45) return 'armor';
  return '';
}
const mateLight = { hairCol: 66, skin: 182, cape: 78, tabard: 87, armor: 157 };
A.mate = function (m, frame = 0, pose = 'idle') {
  const phase = frame % 4;
  const shape = pose === 'walk' ? (phase % 2 ? 'walk' : 'idle') : ['attack', 'cast'].includes(pose) ? pose : 'idle';
  const frameKey = (m.gender === 'f' ? 'f' : 'm') + shape;
  const key = 'mate' + JSON.stringify([frameKey, phase, pose, m.skin, m.hairCol, m.tabard, m.cape, m.armor, m.hat]);
  if (cache[key]) return cache[key];
  const pad = pose === 'down' ? 0 : A.hatPad(m.hat);
  const c = A.cv(72, 56 + pad), g = c.getContext('2d');
  const base = mateFrames[frameKey] ||= Uint8ClampedArray.from(atob(G.MATE_PIXELS[frameKey]), ch => ch.charCodeAt(0));
  const data = Uint8ClampedArray.from(base);
  const palette = Object.fromEntries(Object.keys(mateLight).filter(k => m[k]).map(k => [k, mateRGB(m[k])]));
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const [r, green, b] = data.subarray(i, i + 3);
    const style = matePalette(r, green, b, (i / 4) % c.width, Math.floor(i / 4 / c.width));
    if (!palette[style]) continue;
    const light = (r * .3 + green * .59 + b * .11) / mateLight[style];
    palette[style].forEach((tone, channel) => {
      data[i + channel] = Math.round(light <= 1 ? tone * light : tone + (255 - tone) * Math.min(.9, (light - 1) * .62));
    });
  }
  const sprite = A.cv(c.width, 56);
  sprite.getContext('2d').putImageData(new ImageData(data, c.width, 56), 0, 0);
  g.imageSmoothingEnabled = false;
  if (pose === 'down') {
    g.translate(59, 12);
    g.rotate(Math.PI / 2);
    g.drawImage(sprite, 0, 0, 47, 40);
  } else {
    const bob = pose === 'idle' && phase === 2 || pose === 'walk' && shape === 'walk' ? -1 : 0;
    g.drawImage(sprite, 0, bob + pad);
    if (m.hat) {
      // The head is the first opaque cluster in the upper central area of each pose.
      const w = sprite.width;
      let top = 20, left = 41, right = 15;
      for (let y = 0; y < 28; y++) for (let x = 15; x <= 41; x++) {
        if (!data[(y * w + x) * 4 + 3]) continue;
        top = Math.min(top, y);
        if (y <= top + 10) { left = Math.min(left,x); right = Math.max(right,x); }
      }
      if (left < right) {
        const cy = top + bob + pad, cx = Math.round((left + right) / 2);
        A.drawHeadwear(g,m.hat,{cx,top:cy,ptop:cy,x0:cx-6,x1:cx+7});
      }
    }
  }
  return (cache[key] = c);
};
// ── 家具（家裡的房間，1 格 16px；畫在底部對齊的 canvas）──────────────
const FT = 16;
const FURN = {
  catbed: g => { blob(g, 8, 11, 7, 4, '#c2185b'); blob(g, 8, 11, 5, 2, '#f8bbd0'); },
  dogbed: g => { px(g, 1, 6, 30, 10, '#5d4037'); px(g, 3, 8, 26, 6, '#90caf9'); px(g, 3, 8, 26, 1, '#bbdefb'); },
  bowl: g => { px(g, 3, 10, 10, 4, '#e53935'); px(g, 4, 9, 8, 2, '#8d6e63'); px(g, 5, 9, 2, 1, '#a1887f'); px(g, 9, 9, 1, 1, '#6d4c41'); },
  water: g => { px(g, 3, 10, 10, 4, '#1e88e5'); px(g, 4, 9, 8, 2, '#81d4fa'); px(g, 5, 9, 2, 1, '#e1f5fe'); },
  tower: g => { px(g, 6, 4, 3, 28, '#d7ccc8'); for (let y = 6; y < 30; y += 3) px(g, 6, y, 3, 1, '#a1887f'); px(g, 1, 2, 14, 4, '#8d6e63'); px(g, 2, 16, 12, 4, '#8d6e63'); px(g, 1, 28, 14, 4, '#8d6e63'); px(g, 12, 6, 2, 4, '#ffd54f'); },
  ball: g => { blob(g, 8, 11, 4, 4, '#ff7043'); px(g, 6, 9, 5, 1, '#ffab91'); px(g, 5, 12, 6, 1, '#d84315'); px(g, 12, 13, 3, 1, '#ff7043'); },
  bone: g => { px(g, 3, 11, 10, 3, '#fff8e1'); blob(g, 3, 11, 2, 2, '#fff8e1'); blob(g, 13, 11, 2, 2, '#fff8e1'); },
  toybox: g => { px(g, 2, 6, 12, 10, '#ffb300'); px(g, 2, 6, 12, 2, '#ff8f00'); px(g, 4, 3, 3, 4, '#e53935'); px(g, 9, 4, 3, 3, '#42a5f5'); px(g, 7, 10, 2, 2, '#fff'); },
  sofa: g => { px(g, 1, 2, 30, 8, '#7e57c2'); px(g, 1, 9, 30, 7, '#9575cd'); px(g, 0, 6, 3, 10, '#5e35b1'); px(g, 29, 6, 3, 10, '#5e35b1'); px(g, 15, 9, 1, 6, '#7e57c2'); },
  rug: g => { blob(g, 16, 16, 15, 13, '#ef9a9a'); blob(g, 16, 16, 11, 9, '#fff3e0'); blob(g, 16, 16, 6, 5, '#ef9a9a'); },
  fire: g => { px(g, 0, 0, 32, 26, '#a1887f'); for (let y = 0; y < 26; y += 4) for (let x = (y / 4) % 2 ? -3 : 0; x < 32; x += 7) px(g, x, y, 1, 4, '#8d6e63'); px(g, 0, 0, 32, 3, '#6d4c41'); px(g, 7, 10, 18, 16, '#3e2723'); blob(g, 16, 21, 6, 4, '#ff6d00'); blob(g, 16, 22, 4, 3, '#ffd600'); },
  tank: g => { px(g, 1, 4, 30, 12, '#4fc3f7'); px(g, 1, 4, 30, 2, '#b3e5fc'); px(g, 0, 15, 32, 3, '#5d4037'); px(g, 6, 9, 4, 2, '#ff9800'); px(g, 10, 9, 1, 2, '#ff9800'); px(g, 19, 11, 4, 2, '#ffeb3b'); px(g, 17, 11, 1, 2, '#ffeb3b'); px(g, 26, 7, 1, 8, '#43a047'); },
  plant: g => { px(g, 4, 14, 8, 6, '#bf6c3a'); px(g, 4, 14, 8, 1, '#8d4a24'); blob(g, 8, 9, 5, 5, '#43a047'); blob(g, 6, 7, 2, 2, '#66bb6a'); },
  lamp: g => { px(g, 7, 6, 2, 20, '#5d4037'); px(g, 4, 25, 8, 3, '#5d4037'); px(g, 3, 0, 10, 7, '#ffe082'); px(g, 3, 6, 10, 1, '#ffb300'); },
  shelf: g => { px(g, 0, 0, 32, 26, '#6d4c41'); for (let y = 2; y < 24; y += 8) { px(g, 2, y, 28, 6, '#4e342e'); for (let x = 3; x < 29; x += 3) px(g, x, y + 1 + (x % 2), 2, 5 - (x % 2), ['#e53935', '#42a5f5', '#ffb300', '#66bb6a'][(x + y) % 4]); } },
  table: g => { px(g, 1, 4, 30, 4, '#a1887f'); px(g, 1, 4, 30, 1, '#d7ccc8'); px(g, 3, 8, 2, 8, '#6d4c41'); px(g, 27, 8, 2, 8, '#6d4c41'); px(g, 12, 1, 4, 3, '#fff'); px(g, 13, 0, 2, 1, '#bcaaa4'); },
};
const FURN_H = { tower: 32, fire: 26, shelf: 26, lamp: 28, plant: 20, rug: 32, sofa: 16, tank: 18 };
A.furn = function (id) {
  const F = G.D.FURN[id], w = F.w * FT, h = Math.max(F.h * FT, FURN_H[id] || FT);
  return mk('fn' + id, w, h, g => { g.translate(0, h - Math.max(F.h * FT, FURN_H[id] || FT)); (FURN[id] || FURN.plant)(g); }, id === 'rug' ? null : '#2b1d18');
};
})();
