// 家園的像素材質、窗景與家具。背景和家具影格只在需要時繪製一次。
window.G = window.G || {};
(function () {
const { A, D } = G, px = A.px, shade = A.shade, random = A.hash;
const roomCache = new Map(), windowCache = new Map(), furniture = new Map();

function polygon(g, color, points) {
  g.fillStyle = color;
  g.beginPath(); g.moveTo(...points[0]);
  for (const p of points.slice(1)) g.lineTo(...p);
  g.closePath(); g.fill();
}
function line(g, x0, y0, x1, y1, color) {
  const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) px(g, Math.round(x0 + (x1 - x0) * i / steps),
    Math.round(y0 + (y1 - y0) * i / steps), 1, 1, color);
}

function windowView(g, x, y, w, h, view) {
  const evening = view === 'twilight', forest = view === 'forest';
  px(g, x, y, w, h, evening ? '#ceb9bd' : '#c6dbd9');
  px(g, x, y + 8, w, 5, evening ? '#e4bbab' : '#e5e3c9');
  px(g, x + 5, y + 5, 8, 1, '#eae5d2');
  if (evening) { px(g, x + w - 11, y + 4, 5, 4, '#f3d6ad'); px(g, x + w - 10, y + 3, 3, 6, '#f3d6ad'); }
  polygon(g, evening ? '#a39caa' : '#a8b8a7', [[x,y+15],[x+10,y+8],[x+18,y+13],[x+28,y+7],[x+w,y+14],[x+w,y+h],[x,y+h]]);
  polygon(g, evening ? '#85938a' : '#8fa890', [[x,y+17],[x+10,y+12],[x+19,y+16],[x+31,y+11],[x+w,y+16],[x+w,y+h],[x,y+h]]);
  px(g, x, y + 18, w, h - 18, evening ? '#778779' : '#9eaa7a');
  if (forest || evening) {
    for (const [tx, ty, v] of [[2,11,2],[10,14,1],[w-13,12,0],[w-8,15,2]]) {
      g.drawImage(A.tree(v), x + tx, y + ty, 7, 12);
    }
    polygon(g, '#bdb093', [[x+19,y+19],[x+22,y+19],[x+27,y+h],[x+14,y+h]]);
  } else {
    for (const [hx, hy, color] of [[8,17,'#ac7969'],[20,15,'#a08774'],[31,18,'#8a7b75']]) {
      px(g, x + hx, y + hy, 7, 6, '#d8c6a6');
      polygon(g, color, [[x+hx-1,y+hy],[x+hx+3,y+hy-4],[x+hx+8,y+hy]]);
      px(g, x + hx + 3, y + hy + 2, 2, 2, '#877a66');
    }
    for (let i = 0; i < 12; i++) px(g, x + 2 + (i * 7) % (w - 3), y + 23 + i % 5, 2, 1, '#bdc28f');
  }
}

A.homeWindow = function (id, view) {
  const key = id + ':' + view;
  if (windowCache.has(key)) return windowCache.get(key);
  const c = A.cv(48, 32), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const round = id === 'round', arch = id === 'arch', bay = id === 'bay';
  // 整數像素遮罩讓弧形窗框在縮放時仍保持清楚。
  for (let y = 2; y < 28; y++) for (let x = 2; x < 46; x++) {
    const inside = round ? ((x - 24) / 14) ** 2 + ((y - 15) / 13) ** 2 <= 1 :
      arch ? x >= 6 && x < 42 && (y >= 13 || ((x - 24) / 18) ** 2 + ((y - 13) / 11) ** 2 <= 1) :
      x >= (bay ? 2 : 5) && x < (bay ? 46 : 43) && y >= 3;
    if (inside) px(g, x, y, 1, 1, '#fff');
  }
  const landscape = A.cv(c.width, c.height), viewContext = landscape.getContext('2d');
  viewContext.imageSmoothingEnabled = false;
  windowView(viewContext, 2, 2, 44, 26, view);
  g.globalCompositeOperation = 'source-in';
  g.drawImage(landscape, 0, 0);
  g.globalCompositeOperation = 'source-over';
  A.outline(c, '#70584a');
  g.globalCompositeOperation = 'source-atop';
  const frame = id === 'bay' ? '#81938b' : '#94755b';
  if (bay) for (const x of [15,32]) px(g, x, 3, 2, 25, frame);
  else {
    px(g, 23, 2, 2, 26, frame);
    if (!arch) px(g, 3, 14, 42, 2, frame);
  }
  px(g, 9, 9, 4, 1, '#ecebd5');
  px(g, 29, 7, 3, 1, '#e2e9d9');
  g.globalCompositeOperation = 'source-over';
  const x = round ? 9 : bay ? 1 : 4;
  px(g, x, 27, 48 - x * 2, 3, '#775d4d');
  px(g, x, 27, 48 - x * 2, 1, '#c4a37e');
  windowCache.set(key, c);
  return c;
};

function wall(g, width, height, color, style) {
  px(g, 0, 0, width, height, color);
  const lo = shade(color, -0.12), hi = shade(color, 0.12);
  if (style === 'stone' || style === 'brick') {
    const h = style === 'stone' ? 8 : 5, w = style === 'stone' ? 18 : 12;
    for (let y = 0; y < height - 5; y += h) {
      for (let x = (y / h % 2) * w / 2 - w; x < width; x += w) {
        px(g, x, y, w - 1, h - 1, shade(color, (random(x, y, 18) - 0.5) * 0.15));
        px(g, x, y + h - 1, w, 1, lo);
        px(g, x + 1, y, w - 2, 1, hi);
      }
    }
  } else if (style === 'panel' || style === 'linen' || style === 'stripe') {
    for (let x = 0; x < width; x += style === 'linen' ? 3 : 10) {
      px(g, x, 0, style === 'stripe' ? 4 : 1, height - 7, hi);
      if (style !== 'linen') px(g, x + 5, 0, 1, height - 7, lo);
    }
  } else if (style === 'botanical') {
    for (let y = 3; y < height - 8; y += 10) for (let x = 4 + (y % 4) * 3; x < width; x += 13) {
      line(g, x, y + 5, x + 3, y, '#899b79');
      px(g, x + 1, y + 1, 2, 1, '#a7b08a'); px(g, x + 2, y + 2, 3, 1, '#879a76');
      px(g, x + 3, y, 1, 1, '#d2bca0');
    }
  }
  for (let i = 0; i < width * 2; i++) {
    const x = Math.floor(random(i, 1, 63) * width), y = Math.floor(random(i, 2, 63) * (height - 7));
    px(g, x, y, 1 + i % 2, 1, i % 3 ? shade(color, 0.033) : shade(color, -0.035));
  }
  const rail = style === 'panel' ? 15 : 7;
  px(g, 0, height - rail, width, rail, shade(color, -0.19));
  if (style === 'panel') for (let x = 0; x < width; x += 16) {
    px(g, x, height - rail + 2, 1, rail - 3, shade(color, -0.29));
  }
  px(g, 0, height - rail, width, 1, shade(color, 0.22));
  px(g, 0, height - 2, width, 2, shade(color, -0.34));
}

function floor(g, width, top, bottom, color, style) {
  px(g, 0, top, width, bottom - top, color);
  const hi = shade(color, 0.11), lo = shade(color, -0.14);
  if (style === 'wood') {
    for (let y = top; y < bottom; y += 8) {
      px(g, 0, y + 1, width, 1, hi); px(g, 0, y, width, 1, lo);
      for (let x = (y * 3) % 34; x < width; x += 34) px(g, x, y, 1, 8, lo);
    }
  } else if (style === 'herringbone') {
    for (let y = top - 12; y < bottom; y += 6) for (let x = -12; x < width; x += 12) {
      const first = Math.max(0, top - y);
      for (let row = first; row < 6 && y + row < bottom; row++) {
        px(g, x + row, y + row, 6, 1, hi);
        px(g, x + row, y + row, 1, 1, lo);
        px(g, x + 12 - row, y + row, 1, 1, lo);
      }
    }
  } else if (style === 'fabric') {
    for (let y = top + 1; y < bottom; y += 3) {
      for (let x = (y % 2) * 2; x < width; x += 4) px(g, x, y, 2, 1, shade(color, -0.042));
    }
  } else if (style === 'tile' || style === 'mosaic') {
    const step = style === 'mosaic' ? 12 : 16;
    for (let y = top; y < bottom; y += step) for (let x = 0; x < width; x += step) {
      const dark = (x / step + (y - top) / step) % 2;
      px(g, x, y, step, step, dark ? shade(color, -0.075) : color);
      px(g, x, y, step, 1, lo); px(g, x, y, 1, step, lo);
      if (style === 'mosaic') polygon(g, dark ? '#99a69b' : '#cbbba3',
        [[x+6,y+2],[x+10,y+6],[x+6,y+10],[x+2,y+6]]);
    }
  }
  for (let i = 0; i < width * 5; i++) {
    const x = Math.floor(random(i, 1, 71) * width), y = top + Math.floor(random(i, 2, 71) * (bottom - top));
    px(g, x, y, 1 + (style === 'wood' ? i % 5 : i % 3), 1, shade(color, i % 3 ? 0.045 : -0.045));
  }
  px(g, 0, top, width, 1, lo);
}

A.homeRoom = function (width, height, wallHeight, home) {
  const floorId = Object.hasOwn(D.HOME_FLOORS, home.floor) ? home.floor : 'wood';
  const wallId = Object.hasOwn(D.HOME_WALLS, home.wall) ? home.wall : 'cream';
  const windowId = Object.hasOwn(D.HOME_WINDOWS, home.window) ? home.window : 'classic';
  const view = Object.hasOwn(D.HOME_VIEWS, home.view) ? home.view : 'village';
  const key = [width, height, wallHeight, floorId, wallId, windowId, view].join(':');
  if (roomCache.has(key)) return roomCache.get(key);
  const c = A.cv(width, height), g = c.getContext('2d');
  const [, wc, ws] = D.HOME_WALLS[wallId], [, fc, fs] = D.HOME_FLOORS[floorId];
  wall(g, width, wallHeight, wc, ws);
  floor(g, width, wallHeight, height, fc, fs);
  const window = A.homeWindow(windowId, view);
  for (const center of [Math.round(width * 0.27), Math.round(width * 0.73)]) {
    g.drawImage(window, center - 24, 1);
    if (view !== 'twilight') {
      polygon(g, 'rgba(247,224,174,.15)', [[center-14,wallHeight],[center+12,wallHeight],
        [center+18,wallHeight+31],[center-23,wallHeight+31]]);
    }
  }
  if (roomCache.size >= 8) roomCache.delete(roomCache.keys().next().value);
  roomCache.set(key, c);
  return c;
};

function fireplace(g, frame) {
  px(g, 1, 4, 30, 23, '#9c8475');
  for (let y = 5; y < 26; y += 4) for (let x = 2 + y % 3; x < 30; x += 6) {
    px(g, x, y, 4, 1, '#c1ab93'); px(g, x + 4, y + 1, 1, 2, '#786456');
  }
  px(g, 0, 2, 32, 4, '#715446'); px(g, 0, 2, 32, 1, '#bd9875');
  polygon(g, '#59463f', [[6,25],[6,15],[9,11],[13,9],[19,9],[23,11],[26,15],[26,25]]);
  polygon(g, '#332e30', [[8,25],[8,16],[12,12],[20,12],[24,16],[24,25]]);
  px(g, 9, 22, 14, 2, '#8a5440'); px(g, 11, 23, 10, 2, '#ad7655');
  const tip = [13,16,14,15][frame];
  polygon(g, '#c97453', [[10,23],[11,18],[13,20],[tip,14],[18,20],[20,16],[22,23]]);
  polygon(g, '#edac6d', [[12,23],[13,20],[15,17+frame%2],[18,22],[20,20],[20,23]]);
  px(g, 15, 21, 3, 2, '#f7d294'); px(g, 19+frame%2, 16-frame%3, 1, 1, '#edb472');
  px(g, 1, 25, 30, 3, '#74655c'); px(g, 1, 25, 30, 1, '#b49a83');
}

function aquarium(g, frame) {
  px(g, 0, 2, 32, 20, '#645449');
  px(g, 2, 4, 28, 14, '#709b98'); px(g, 2, 5, 28, 2, '#a4c6b6');
  px(g, 2, 14, 28, 4, '#638782');
  for (let i = 0; i < 22; i++) px(g, 3 + (i * 7) % 26, 16 + i % 3, 1, 1, i % 2 ? '#b9af90' : '#8b9376');
  for (const x of [5, 24, 26]) {
    line(g, x, 17, x + frame % 2 - 1, 10 + x % 3, '#4f7467');
    px(g, x - 1, 12 + x % 2, 3, 1, '#87a080');
  }
  const fx = 9 + [0,2,4,2][frame];
  px(g, fx, 9, 5, 3, '#d79a76'); px(g, fx + 1, 8, 3, 1, '#f0bd91');
  px(g, fx - 1, 9, 1, 2, '#bc765f'); px(g, fx + 4, 10, 1, 1, '#55494a');
  const sx = 21 - frame;
  px(g, sx, 12, 4, 2, '#dfc489'); px(g, sx + 4, 11, 1, 3, '#c4a674');
  for (const [x, y] of [[8,7],[19,7],[25,8]]) px(g, x, y + frame % 2, 1, 1, '#cbe2d1');
  px(g, 3, 6, 1, 7, '#bbd7c9');
  px(g, 0, 2, 32, 2, '#8f7760'); px(g, 0, 19, 32, 3, '#775e4d'); px(g, 1, 19, 30, 1, '#b69979');
}

A.homeFurniture = function (id, frame = 0) {
  const animated = id === 'fire' || id === 'tank';
  const key = id + ':' + (animated ? frame : 0);
  if (furniture.has(key)) return furniture.get(key);
  const base = A.furn(id), c = A.cv(base.width, id === 'fire' ? 28 : id === 'tank' ? 22 : base.height);
  const g = c.getContext('2d');
  if (id === 'fire') fireplace(g, frame);
  else if (id === 'tank') aquarium(g, frame);
  else {
    g.drawImage(base, 0, 0);
    const image = g.getImageData(0, 0, c.width, c.height), data = image.data;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const i = (y * c.width + x) * 4;
      if (!data[i+3]) continue;
      const speck = (random(x, y, 74) - 0.5) * 14 + (y % 4 === 1 ? 5 : 0);
      for (let k = 0; k < 3; k++) data[i+k] = data[i+k] * 0.81 + [133,112,95][k] * 0.19 + speck;
    }
    g.putImageData(image, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    if (id === 'sofa') {
      for (const x of [5, 10, 20, 25]) px(g, x, 5, 1, 1, '#ccb5b6');
      px(g, 4, 10, 24, 1, '#bb9ba4');
      px(g, 4, 14, 24, 1, '#725c74');
    } else if (id === 'rug') {
      for (let y = 5; y < 27; y += 3) for (let x = 5; x < 28; x += 3) {
        const d = ((x - 16) / 14) ** 2 + ((y - 16) / 12) ** 2;
        if (d > 0.54 && d < 0.92) px(g, x, y, 1, 1, '#b77879');
      }
      for (let x = 14; x <= 18; x++) px(g, x, 16, 1, 1, '#eee0bd');
      px(g, 16, 14, 1, 5, '#eee0bd');
    } else if (id === 'shelf') {
      for (const y of [8, 16, 24]) px(g, 1, y, 30, 1, '#b39170');
      for (const x of [4, 12, 22, 28]) px(g, x, 5 + x % 2 * 8, 1, 2, '#d9c3a1');
    } else if (id === 'table') {
      for (const x of [4, 9, 18, 23]) px(g, x, 6, 4, 1, '#bc9672');
    } else if (id === 'lamp') {
      px(g, 5, 2, 6, 1, '#fff0c3'); px(g, 6, 4, 1, 2, '#a98966');
      px(g, 7, 9, 1, 15, '#c0a079');
    } else if (id === 'plant') {
      line(g, 5, 11, 9, 6, '#9ab475'); px(g, 5, 16, 6, 1, '#d49d79');
    } else if (id === 'catbed' || id === 'dogbed') {
      for (let x = 4; x < c.width - 4; x += 3) px(g, x, 12, 1, 1, '#e1c6b4');
    }
    g.globalCompositeOperation = 'source-over';
  }
  furniture.set(key, c);
  return c;
};
})();
