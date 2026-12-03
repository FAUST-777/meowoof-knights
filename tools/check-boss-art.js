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
      getImageData() { return canvas.frame.image; },
      beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
      fill() { canvas.fills.push(this.fillStyle); },
      fillRect() {},
    };
    canvas.getContext = () => g;
    return canvas;
  },
};
const context = vm.createContext({
  G, window: { G }, document, atob, btoa, Uint8ClampedArray,
  ImageData: class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } },
});
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = Array.from(html.matchAll(/src="(js\/[^"?]+)(?:\?[^"]*)?"/g), m => m[1]);
const artScripts = /^(js\/)(data|art|boss-pixels|quest-boss-pixels|kaer-castle-boss-pixels|kaer-field-boss-pixels|ruins-boss-pixels|canal-boss-pixels|cyber-boss-pixels|cyber-bosses|art-mobs|art-world\d+)\.js$/;
for (const file of scripts.filter(f => artScripts.test(f))) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}
const questIds = new Set((G.D.QUEST_BOSSES || []).map(b => b.id)); // 第 73 輪：任務 Boss（隱藏場地）
const worldBossIds = new Set([...G.D.DUNGEON.bosses, ...G.D.FOREST.bosses.map(b => b.id)]);
const bossIds = new Set([...worldBossIds, ...questIds]);
const ids = [...bossIds].filter(id => G.BOSS_PIXELS[id]);
for (const id of bossIds) assert(G.BOSS_PIXELS[id] || G.BOSS_ANIMATIONS[id], id);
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
console.log(`Checked approved sprite bytes for ${ids.length} bosses at both frame indices.`);
for (const id of questIds) assert(G.BOSS_ANIMATIONS[id], id + ' quest boss art');
for (const [id, [width, height, palette, poses]] of Object.entries(G.BOSS_ANIMATIONS)) {
  assert(bossIds.has(id) || questIds.has(id) || (G.CANAL_BOSS_IDS || []).includes(id), id); // 第 101 輪：運河之都的王
  for (const pose of ['idle', 'walk', 'attack', 'hurt']) assert(poses[pose].length >= 2, id + '/' + pose);
  for (const [pose, frames] of Object.entries(poses)) {
    if (pose === 'attack') continue;
    assert.equal(new Set(frames).size, frames.length, id + '/' + pose);
    frames.forEach((raw, f) => {
      const art = G.A.mob(id, 0, pose, 1 - (f + 0.5) / frames.length);
      const colors = Buffer.from(palette, 'base64'), indexed = Buffer.from(raw, 'base64');
      const expected = Buffer.alloc(width * height * 4);
      assert.equal(indexed.length, width * height, id);
      assert(indexed.includes(0) && indexed.some(Boolean), id);
      for (let i = 0; i < indexed.length; i++) {
        if (!indexed[i]) continue;
        const slot = (indexed[i] - 1) * 3;
        colors.copy(expected, i * 4, slot, slot + 3);
        expected[i * 4 + 3] = 255;
      }
      assert.equal(art.width, width, id);
      assert.equal(art.height, height, id);
      assert.deepEqual(Buffer.from(art.frame.image.data), expected, id + '/' + pose + '/' + f);
    });
  }
}
console.log(`Checked all ${Object.keys(G.BOSS_ANIMATIONS).length} animated bosses (incl. ${questIds.size} quest bosses) through the final monster renderer.`);
for (const id of [...worldBossIds, ...[...questIds].filter(id => id.startsWith('kc'))]) {
  assert(G.A.bossAttackDuration(id) > 0, id + ' attack duration');
  const calm = G.A.mob(id, 0);
  const frames = Array.from({ length: 4 }, (_, f) => {
    const art = G.A.mob(id, 0, 'attack', 1 - (f + 0.5) / 4);
    assert.equal(art, G.A.mob(id, f, 'attack'), id + ' selects the expected frame');
    assert.equal(art.width, calm.width, id);
    assert.equal(art.height, calm.height, id);
    return Buffer.from(art.frame.image.data);
  });
  assert.equal(new Set(frames.map(f => f.toString('base64'))).size, 4, id + ' attack movement');
}
console.log(`Checked four distinct attack frames for all ${bossIds.size} bosses.`);
const davinci = G.A.mountGear('shield', 'davinci');
assert.equal(davinci.width, 31, 'Da Vinci kite shield width');
assert.equal(davinci.height, 43, 'Da Vinci kite shield height');
assert(davinci.fills.includes('#183d4e'), 'Da Vinci kite shield face');
console.log('Checked Da Vinci kite shield through the final equipment renderer.');
