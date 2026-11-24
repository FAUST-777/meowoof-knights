// Run from the repository with node tools/check-boss-art.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const G = {};
const document = {
  createElement() {
    const canvas = { fills: [] };
    const g = {
      putImageData(image, x, y) { canvas.frame = { image, x, y }; },
      beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
      fill() { canvas.fills.push(this.fillStyle); },
      fillRect() {},
    };
    canvas.getContext = () => g;
    return canvas;
  },
};
const context = vm.createContext({
  G, window: { G }, document, atob, Uint8ClampedArray,
  ImageData: class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } },
});
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = Array.from(html.matchAll(/src="(js\/[^"?]+)(?:\?[^"]*)?"/g), m => m[1]);
const artScripts = /^(js\/)(data|art|boss-pixels|art-mobs|art-world\d+)\.js$/;
for (const file of scripts.filter(f => artScripts.test(f))) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}
const ids = new Set([...G.D.DUNGEON.bosses, ...G.D.FOREST.bosses.map(b => b.id)].filter(id => G.BOSS_PIXELS[id])); // 第 37 輪：新王先用程式畫的圖（還沒有核准的 ImageGen 貼圖）
for (const id of ids) {
  const [width, height, raw] = G.BOSS_PIXELS[id];
  for (const frame of [0, 1]) {
    const art = G.A.mob(id, frame);
    assert.equal(art.width, width, id);
    assert.equal(art.height, height, id);
    assert.equal(art.frame.y, frame, id);
    assert.deepEqual(Buffer.from(art.frame.image.data), Buffer.from(raw, 'base64'), id);
  }
}
console.log(`Checked approved sprite bytes for ${ids.size} bosses at both frame indices.`);
const davinci = G.A.mountGear('shield', 'davinci');
assert.equal(davinci.width, 31, 'Da Vinci kite shield width');
assert.equal(davinci.height, 43, 'Da Vinci kite shield height');
assert(davinci.fills.includes('#183d4e'), 'Da Vinci kite shield face');
console.log('Checked Da Vinci kite shield through the final equipment renderer.');
