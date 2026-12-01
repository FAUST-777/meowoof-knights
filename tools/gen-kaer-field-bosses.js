// Convert the approved 4x2 Boss-card-style source sheets into the game's
// 80x64 indexed-palette animation format. Run: node tools/gen-kaer-field-bosses.js
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const ROOT = path.join(__dirname, '..');
const W = 80, H = 64, MAX_COLORS = 60;
const assets = [
  ['kcCorpseSpider', 'corpse-spider-sheet.png'],
  ['kcTwinWolf', 'twin-wolf-sheet.png'],
  ['kcSkullCrab', 'skull-crab-sheet.png'],
];

function decodePng(file) {
  const src = fs.readFileSync(file), chunks = [];
  let p = 8, width, height, depth, colorType;
  while (p < src.length) {
    const n = src.readUInt32BE(p), type = src.toString('ascii', p + 4, p + 8), data = src.subarray(p + 8, p + 8 + n); p += 12 + n;
    if (type === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); depth = data[8]; colorType = data[9]; }
    if (type === 'IDAT') chunks.push(data);
    if (type === 'IEND') break;
  }
  if (depth !== 8 || colorType !== 6) throw new Error(`${file}: expected 8-bit RGBA PNG (got depth ${depth}, type ${colorType})`);
  const bpp = 4, stride = width * bpp, packed = zlib.inflateSync(Buffer.concat(chunks)), pixels = Buffer.alloc(height * stride);
  let at = 0;
  const paeth = (a, b, c) => { const v = a + b - c, da = Math.abs(v - a), db = Math.abs(v - b), dc = Math.abs(v - c); return da <= db && da <= dc ? a : db <= dc ? b : c; };
  for (let y = 0; y < height; y++) {
    const filter = packed[at++], row = y * stride, prev = row - stride;
    for (let x = 0; x < stride; x++) {
      const raw = packed[at++], a = x >= bpp ? pixels[row + x - bpp] : 0, b = y ? pixels[prev + x] : 0, c = y && x >= bpp ? pixels[prev + x - bpp] : 0;
      pixels[row + x] = (raw + (filter === 1 ? a : filter === 2 ? b : filter === 3 ? Math.floor((a + b) / 2) : filter === 4 ? paeth(a, b, c) : 0)) & 255;
    }
  }
  return { width, height, pixels };
}

function medianPalette(colors) {
  let boxes = [colors];
  while (boxes.length < MAX_COLORS) {
    let best = -1, score = -1, channel = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      const ranges = [0,1,2].map(c => Math.max(...box.map(x => x[c])) - Math.min(...box.map(x => x[c])));
      const c = ranges.indexOf(Math.max(...ranges)), s = ranges[c] * box.reduce((n, x) => n + x[3], 0);
      if (s > score) { score = s; best = i; channel = c; }
    });
    if (best < 0) break;
    const box = boxes.splice(best, 1)[0].sort((a, b) => a[channel] - b[channel]);
    const total = box.reduce((n, x) => n + x[3], 0); let sum = 0, split = 1;
    for (; split < box.length; split++) { sum += box[split - 1][3]; if (sum >= total / 2) break; }
    boxes.push(box.slice(0, split), box.slice(split));
  }
  return boxes.map(box => {
    const n = box.reduce((v, x) => v + x[3], 0);
    return [0,1,2].map(c => Math.round(box.reduce((v, x) => v + x[c] * x[3], 0) / n));
  });
}

function processSheet(id, file) {
  const png = decodePng(file), cw = png.width / 4, ch = png.height / 2;
  const frames = [], bounds = { x0: cw, y0: ch, x1: 0, y1: 0 };
  let alphaPixels = 0;
  for (let f = 0; f < 8; f++) {
    const col = f % 4, row = Math.floor(f / 4), ox = Math.floor(col * cw), oy = Math.floor(row * ch), xEnd = Math.floor((col + 1) * cw), yEnd = Math.floor((row + 1) * ch), fw = xEnd - ox, fh = yEnd - oy, frame = [];
    let x0 = fw, y0 = fh, x1 = 0, y1 = 0;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const i = ((oy + y) * png.width + ox + x) * 4, a = png.pixels[i + 3];
      if (a < 96) continue;
      alphaPixels++; x0 = Math.min(x0,x); y0 = Math.min(y0,y); x1 = Math.max(x1,x+1); y1 = Math.max(y1,y+1);
      frame.push([x,y,png.pixels[i],png.pixels[i+1],png.pixels[i+2],a]);
    }
    if (x1 <= x0 || y1 <= y0) throw new Error(`${id}: empty frame ${f}`);
    bounds.x0 = Math.min(bounds.x0,x0); bounds.y0 = Math.min(bounds.y0,y0); bounds.x1 = Math.max(bounds.x1,x1); bounds.y1 = Math.max(bounds.y1,y1);
    frames.push(frame);
  }
  const scale = Math.min((W - 8) / (bounds.x1 - bounds.x0), (H - 8) / (bounds.y1 - bounds.y0));
  const destW = (bounds.x1 - bounds.x0) * scale, destH = (bounds.y1 - bounds.y0) * scale, left = (W - destW) / 2, bottom = H - 2;
  const rgbFrames = frames.map(frame => {
    const out = new Uint8Array(W * H * 3), alpha = new Uint8Array(W * H);
    for (const [x,y,r,g,b,a] of frame) {
      const dx = Math.floor(left + (x - bounds.x0) * scale), dy = Math.floor(bottom - (bounds.y1 - 1 - y) * scale);
      if (dx < 0 || dx >= W || dy < 0 || dy >= H) continue;
      const k = dy * W + dx; out.set([r,g,b],k*3); alpha[k] = a;
    }
    return { out, alpha };
  });
  const histogram = new Map();
  for (const {out,alpha} of rgbFrames) for (let i=0;i<alpha.length;i++) if(alpha[i]>=96) {
    const j=i*3, key=(out[j]<<16)|(out[j+1]<<8)|out[j+2], item=histogram.get(key);
    if(item)item[3]++; else histogram.set(key,[out[j],out[j+1],out[j+2],1]);
  }
  const palette = medianPalette([...histogram.values()]);
  const indexed = rgbFrames.map(({out,alpha}) => {
    const data = Buffer.alloc(W*H);
    for(let i=0;i<alpha.length;i++) if(alpha[i]>=96) {
      const j=i*3,r=out[j],g=out[j+1],b=out[j+2]; let best=0,dist=Infinity;
      for(let p=0;p<palette.length;p++){const dr=r-palette[p][0],dg=g-palette[p][1],db=b-palette[p][2],d=dr*dr+dg*dg+db*db;if(d<dist){best=p;dist=d;}}
      data[i]=best+1;
    }
    return data.toString('base64');
  });
  const poses = { idle:indexed.slice(0,2), walk:indexed.slice(2,4), attack:indexed.slice(4,6), hurt:indexed.slice(6,8) };
  const paletteBytes = Buffer.from(palette.flat());
  console.log(`${id}: source ${png.width}x${png.height}, alpha pixels ${alphaPixels}, ${palette.length} colors, crop ${bounds.x1-bounds.x0}x${bounds.y1-bounds.y0}`);
  return [W,H,paletteBytes.toString('base64'),poses];
}

const art = {};
for (const [id,name] of assets) art[id] = processSheet(id,path.join(ROOT,'assets/kaer-field-bosses',name));
const js = `// 第 134 輪：凱莫堡周邊三王依既有 Boss 卡原畫風格重製，4x2 原畫量化成 80x64 調色盤動畫。\n//   原圖在 assets/kaer-field-bosses；重產：node tools/gen-kaer-field-bosses.js\nwindow.G=window.G||{};(function(G){G.BOSS_ANIMATIONS=G.BOSS_ANIMATIONS||{};Object.assign(G.BOSS_ANIMATIONS,${JSON.stringify(art)});})(window.G);\n`;
fs.writeFileSync(path.join(ROOT,'js/kaer-field-boss-pixels.js'),js);
