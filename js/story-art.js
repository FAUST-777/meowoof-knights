// 開場四幕，沿用遊戲裡的貓狗和騎士像素圖。
window.G = window.G || {};
(function () {
const { A } = G;
const W = 216, H = 112;
const cache = new Map();
const ground = ['#969c71', '#a3a67b', '#b1af83', '#858e67'];
const wood = ['#6f5144', '#906755', '#b38964'];

function shape(g, color, points) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(...points[0]);
  for (const point of points.slice(1)) g.lineTo(...point);
  g.closePath(); g.fill();
}

function masonry(g, x, y, w, h, shade = false) {
  const px = A.px, stone = shade ? ['#8e8d80', '#777d73', '#a2a191'] : ['#bcb6a1', '#96998a', '#d4c9ac'];
  px(g, x, y, w, h, stone[0]);
  for (let row = 0; row * 5 < h; row++) {
    const yy = y + row * 5;
    px(g, x, yy, w, 1, stone[2]);
    for (let col = row % 2 ? 3 : 7; col < w - 1; col += 9) {
      px(g, x + col, yy + 1, 1, Math.min(4, y + h - yy - 1), stone[1]);
      if (A.hash(col, yy, 164) > 0.57) px(g, x + col + 1, yy + 2, Math.min(3, w - col - 1), 1, stone[1]);
    }
  }
  px(g, x + w - 2, y, 2, h, stone[1]);
}

function drawPet(g, kind, x, foot, frame = 0) {
  const pet = A.stray(kind, frame);
  A.px(g, x + 2, foot - 1, pet.width * 2 - 4, 2, '#747b5e');
  g.drawImage(pet, x, foot - pet.height * 2, pet.width * 2, pet.height * 2);
}

function outdoors(g, pathX, evening = false) {
  const px = A.px;
  px(g, 0, 0, W, H, evening ? '#dfc6a0' : '#d5e3d7');
  px(g, 0, 49, W, 18, evening ? '#ecd4a9' : '#e8e5ce');
  for (const [x, y, w] of [[19, 17, 33], [108, 11, 47], [167, 30, 31]]) {
    px(g, x, y + 2, w, 3, '#eae4cb'); px(g, x + 9, y, w - 15, 2, '#f0e9d3');
  }
  shape(g, '#bdc2a5', [[0,64],[19,45],[36,49],[65,38],[83,53],[110,43],[149,50],[171,35],[195,49],[216,45],[216,80],[0,80]]);
  shape(g, '#a6ac87', [[0,70],[23,58],[54,63],[74,52],[98,66],[123,56],[149,61],[177,50],[196,62],[216,57],[216,88],[0,88]]);
  px(g, 0, 76, W, 36, ground[0]);
  shape(g, '#b9a787', [[pathX-9,70],[pathX+8,71],[pathX+16,89],[pathX+40,112],[pathX-32,112],[pathX-15,90]]);
  for (let i = 0; i < 510; i++) {
    const x = Math.floor(A.hash(i, 7, 171) * W), y = 76 + Math.floor(A.hash(i, 8, 171) * 36);
    const path = Math.abs(x - pathX) < 7 + (y - 73) * 0.66;
    const colors = path ? ['#b09d80','#ccba98','#bfc39a'] : ground;
    px(g, x, y, 1 + i % 4, 1, colors[i % colors.length]);
  }
  for (const [x, y, v] of [[2, 78, 2], [20, 72, 1], [180, 70, 1], [195, 78, 0]]) {
    const tree = A.tree(v); g.drawImage(tree, x, y - 31, 23, 31);
  }
}

function banner(g, x, y, color) {
  A.px(g, x, y, 1, 16, '#6b584a');
  shape(g, color, [[x+1,y+1],[x+13,y+1],[x+10,y+5],[x+13,y+8],[x+1,y+8]]);
  A.px(g, x + 2, y + 2, 6, 1, '#d7ae84');
}

function castle(g) {
  const px = A.px;
  outdoors(g, 108);
  masonry(g, 67, 47, 82, 30);
  for (let x = 67; x < 146; x += 9) masonry(g, x, 43, 6, 5, true);
  for (const x of [60, 138]) {
    masonry(g, x, 30, 19, 47, x > 100);
    for (let t = x; t < x + 18; t += 7) masonry(g, t, 24, 5, 7, x > 100);
    px(g, x + 8, 39, 3, 7, '#687575'); px(g, x + 8, 54, 3, 6, '#71766a');
    banner(g, x + 8, 10, x > 100 ? '#658486' : '#a75f54');
  }
  masonry(g, 90, 34, 35, 15, true);
  shape(g, '#a57461', [[88,35],[106,21],[128,35]]);
  px(g, 104, 32, 5, 7, '#e8c995');
  shape(g, '#6c6051', [[99,77],[99,65],[102,61],[108,58],[114,61],[117,65],[117,77]]);
  for (let x = 102; x < 117; x += 4) px(g, x, 65, 1, 11, '#a48968');
  px(g, 98, 77, 21, 2, '#c5b38d');
  banner(g, 38, 62, '#a75f54'); banner(g, 166, 63, '#658486');
}

function notice(g) {
  const px = A.px;
  outdoors(g, 107);
  const wall = A.wall('wood', 48, 25);
  g.drawImage(wall, 27, 40); g.drawImage(wall, 156, 36);
  for (const [x, y] of [[23, 40], [152, 36]]) {
    shape(g, '#87675a', [[x,y],[x+12,y-12],[x+43,y-12],[x+59,y]]);
    px(g, x + 9, y - 3, 42, 1, '#ad8973');
  }
  for (const x of [84, 128]) { px(g, x, 36, 5, 57, wood[0]); px(g, x + 1, 39, 1, 51, wood[2]); }
  px(g, 77, 38, 62, 33, wood[0]); px(g, 79, 40, 58, 28, wood[1]);
  px(g, 85, 43, 46, 22, '#e2cea2'); px(g, 86, 44, 44, 1, '#f0ddb5');
  for (const [x, y, w] of [[91,48,26],[91,52,33],[91,56,22]]) px(g, x, y, w, 1, '#967b61');
  px(g, 121, 57, 5, 4, '#aa6557');
  drawPet(g, 'calico', 46, 103); drawPet(g, 'shiba', 121, 104, 1); drawPet(g, 'kitten', 158, 99);
}

function armory(g) {
  const px = A.px;
  px(g, 0, 0, W, H, '#927b66'); px(g, 0, 76, W, 36, '#a7896c');
  for (let y = 7; y < 76; y += 8) {
    px(g, 0, y, W, 1, '#766555');
    for (let x = y % 3 * 7; x < W; x += 24) px(g, x, y + 2, 8, 1, '#a58b73');
  }
  for (const x of [10, 61, 151, 199]) { px(g, x, 0, 5, 77, '#6d5145'); px(g, x, 0, 1, 77, '#a08065'); }
  px(g, 24, 20, 33, 28, '#6e5b4b'); px(g, 27, 23, 27, 22, '#e4c795');
  px(g, 40, 23, 2, 23, '#927459'); px(g, 26, 34, 29, 2, '#927459');
  shape(g, '#be9f73', [[30,48],[51,48],[117,103],[50,103]]);
  for (let y = 80; y < H; y += 6) {
    px(g, 0, y, W, 1, '#8e735b');
    for (let x = y % 5 * 10; x < W; x += 26) px(g, x, y, 1, 5, '#8d735d');
  }
  g.drawImage(A.crate(), 164, 57, 32, 30); g.drawImage(A.crate(), 181, 68, 26, 23);
  px(g, 88, 89, 43, 3, '#766152');
  const suit = A.knight({ body: '#a7a498', trim: '#826a56', ears: null, tail: null,
    plume: '#9e6659', tabard: '#667e8b', human: true }, 0, 'stand');
  g.drawImage(suit, 109 - suit.width, 92 - suit.height * 2, suit.width * 2, suit.height * 2);
  drawPet(g, 'loaf', 63, 103); drawPet(g, 'dachs', 132, 104, 1);
}

function knight(g, look) {
  outdoors(g, 110, true);
  banner(g, 58, 51, '#a75f54'); banner(g, 147, 53, '#658486');
  for (const x of [23, 38, 166, 181]) {
    A.px(g, x, 79, 3, 13, '#8b7257');
    A.px(g, x - 5, 82, 12, 2, '#a68c67');
  }
  const art = A.knight(look, 0, 'stand');
  const scale = 2;
  A.px(g, 86, 102, 46, 3, '#8c8269');
  g.drawImage(art, 108 - art.width * scale / 2, 102 - art.height * scale, art.width * scale, art.height * scale);
  for (const [x, y] of [[77, 30], [139, 37], [151, 24], [67, 45]]) {
    A.px(g, x - 1, y, 3, 1, '#f0d79d'); A.px(g, x, y - 1, 1, 3, '#f0d79d');
  }
}

const scenes = { castle, sign: notice, armor: armory, knight };
A.storyArt = function (kind, look) {
  const key = kind === 'knight' ? kind + JSON.stringify(look) : kind;
  if (cache.has(key)) return cache.get(key);
  const canvas = A.cv(W, H), g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  scenes[kind]?.(g, look);
  cache.set(key, canvas);
  return canvas;
};
})();
