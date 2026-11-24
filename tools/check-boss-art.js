// Run from the repository with node tools/check-boss-art.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const G = { A: {
  cv(width, height) {
    const c = { width, height };
    c.getContext = () => ({
      putImageData(image, x, y) { c.frame = { image, x, y }; },
    });
    return c;
  },
} };
const context = vm.createContext({
  G, window: { G }, atob, Uint8ClampedArray,
  ImageData: class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } },
});
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = Array.from(html.matchAll(/src="(js\/[^"?]+)(?:\?[^"]*)?"/g), m => m[1]);
const artScripts = /^(js\/)(data|boss-pixels|art-mobs|art-world\d+)\.js$/;
for (const file of scripts.filter(f => artScripts.test(f))) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}
const ids = new Set([...G.D.DUNGEON.bosses, ...G.D.FOREST.bosses.map(b => b.id)]);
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
