// Continuous overworld ground in world coordinates, independent of gameplay zone boundaries.
window.G = window.G || {};
(function () {
const { A, D } = G;
const mix = (a, b, t) => a + (b - a) * t;
function smooth(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
function hash(x, z, seed) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263) + seed * 144269;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function noise(x, z, size, seed) {
  const sx = x / size, sz = z / size, i = Math.floor(sx), j = Math.floor(sz);
  const u = smooth(0, 1, sx - i), v = smooth(0, 1, sz - j);
  return mix(mix(hash(i, j, seed), hash(i + 1, j, seed), u),
    mix(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), u), v);
}

A.terrainNoise = noise;

// Each material has a soil/base color, a secondary surface and a detail color.
const grass = [[139, 158, 95], [168, 176, 113], [106, 129, 73]];
const forest = [[109, 128, 87], [131, 115, 85], [155, 139, 97]];
const marsh = [[112, 129, 105], [112, 144, 135], [159, 154, 108]];
const grave = [[133, 137, 108], [153, 148, 128], [101, 114, 88]];
const city = [[141, 144, 136], [166, 156, 141], [110, 125, 102]];
const reef = [[164, 167, 142], [183, 168, 146], [193, 138, 123]];
const sand = [[206, 173, 117], [223, 191, 139], [181, 144, 96]];
const basalt = [[130, 121, 116], [152, 137, 129], [162, 116, 97]];
const snow = [[163, 175, 177], [213, 222, 219], [144, 158, 162]];
const ruin = [[182, 176, 150], [204, 196, 176], [132, 150, 96]]; // 第 84 輪：遠古遺跡（白石＋苔蘚）
const road = [[165, 143, 111], [183, 164, 135], [124, 113, 94]];

function paint(palette, patch, grain) {
  const [base, surface, detail] = palette;
  const primary = (1 - patch) * (1 - grain), secondary = patch * (1 - grain);
  return [
    base[0] * primary + surface[0] * secondary + detail[0] * grain,
    base[1] * primary + surface[1] * secondary + detail[1] * grain,
    base[2] * primary + surface[2] * secondary + detail[2] * grain,
  ];
}
function blend(color, other, weight) {
  for (let i = 0; i < 3; i++) color[i] = mix(color[i], other[i], weight);
}

function biomeWeights(x, z) {
  // A low-frequency warp lets the neighboring surfaces interleave in uneven patches.
  const dx = (noise(x, z, 9, 5) - 0.5) * 13;
  const dz = (noise(x, z, 7, 11) - 0.5) * 11;
  return {
    west: smooth(36, 55, -x + dx) * (1 - smooth(D.RUINS.z1 - 6, D.RUINS.z1 + 7, z + dz)),
    east: smooth(36, 55, x + dx) * (1 - smooth(D.ICE.z1 - 6, D.ICE.z1 + 7, z + dz)),
    forest: smooth(D.FOREST.z0 - 11, D.FOREST.z0 + 13, z + dz),
    marsh: smooth(D.SWAMP_Z - 12, D.SWAMP_Z + 13, z + dz),
    grave: smooth(D.GRAVE_Z - 11, D.GRAVE_Z + 12, z + dz),
    coral: smooth(D.REEF.z0 - 12, D.REEF.z0 + 14, z + dz),
    lava: smooth(D.VOLC.z0 - 11, D.VOLC.z0 + 14, z + dz),
    frost: smooth(D.ICE.z0 - 13, D.ICE.z0 + 17, z + dz),
    ruin: smooth(D.RUINS.z0 - 13, D.RUINS.z0 + 17, z + dz), // 第 84 輪：遠古遺跡
  };
}

const passes = [D.VOLC, D.ICE, D.REEF, D.RUINS];
function roadWeight(x, z, edge) {
  const forestX = mix(-2, D.FOREST.pathX(z), smooth(D.FOREST.z0 - 6, D.FOREST.z0 + 4, z));
  const trail = (1 - smooth(0.78, 1.65, Math.abs(x - forestX) + edge)) *
    smooth(14, 19, z) * (1 - smooth(D.WORLD_Z - 5, D.WORLD_Z - 1, z));
  const gateZ = x < 0 ? 1.2 : 1.4;
  const gate = (1 - smooth(0.83, 1.6, Math.abs(z - gateZ) + edge)) *
    smooth(30, 34, Math.abs(x)) * (1 - smooth(x < 0 ? 49 : 64, x < 0 ? 55 : 71, Math.abs(x)));
  let passTrail = 0;
  for (const region of passes) {
    const offset = z - region.z0;
    if (Math.abs(offset) >= 14) continue;
    const center = (region.pass[0] + region.pass[1]) / 2 + Math.sin(offset / 6) * 1.8;
    const path = (1 - smooth(1.2, 2.5, Math.abs(x - center) + edge)) *
      (1 - smooth(7, 14, Math.abs(offset)));
    passTrail = Math.max(passTrail, path);
  }
  return Math.max(trail, gate, passTrail);
}

A.terrainAtmosphere = function (x, z) {
  if (z < -60) return 0.6;
  const b = biomeWeights(x, z);
  const center = mix(mix(b.forest * 0.44, 0.35, b.marsh), 0.4, b.grave);
  return mix(mix(center, mix(0.25, 0.15, b.coral), b.west),
    mix(b.lava * 0.29, 0.12, b.frost), b.east);
};

A.overworldGround = function (x0, z0, width, depth) {
  const scale = 8;
  const canvas = A.cv(width * scale, depth * scale);
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(canvas.width, canvas.height);
  for (let j = 0; j < canvas.height; j++) {
    const z = z0 + (j + 0.5) / scale;
    for (let i = 0; i < canvas.width; i++) {
      const x = x0 + (i + 0.5) / scale, b = biomeWeights(x, z);
      const clump = noise(x, z, 1.65, 17);
      const flow = noise(x, z, 4, 29);
      const speck = hash(i, j, 23);
      const detail = smooth(0.52, 0.86, clump * 0.65 + speck * 0.35);
      const color = paint(grass, clump, detail);
      if (b.forest) blend(color, paint(forest, clump, detail), b.forest);
      if (b.marsh) blend(color, paint(marsh, smooth(0.28, 0.7, flow), detail), b.marsh);
      if (b.grave) blend(color, paint(grave, clump, detail), b.grave);
      if (b.west) {
        const row = Math.floor(z / 0.85);
        const jointX = (x / 1.35 + (row % 2) * 0.5 + 1000) % 1;
        const jointZ = z / 0.85 - row;
        const joint = (jointX < 0.10 || jointZ < 0.14) ? smooth(0.24, 0.65, flow) * 0.56 : 0;
        const masonry = paint(city, clump, Math.max(detail, joint));
        blend(masonry, paint(reef, flow, detail), b.coral);
        if (b.ruin) blend(masonry, paint(ruin, clump, Math.max(detail * 0.7, joint)), b.ruin); // 第 84 輪：苔蘚石磚
        blend(color, masonry, b.west);
      }
      if (b.east) {
        const ripple = 0.5 + 0.5 * Math.sin(z * 6 + x * 1.5 + flow * 7);
        const scree = paint(sand, 0.25 + 0.45 * ripple, detail * 0.6);
        const stone = smooth(0.22, 0.68, noise(x + z * 0.3, z, 0.76, 43));
        blend(scree, paint(basalt, stone, detail), b.lava);
        blend(scree, paint(snow, smooth(0.21, 0.68, flow), detail * 0.55), b.frost);
        blend(color, scree, b.east);
      }

      const trail = roadWeight(x, z, (clump - 0.5) * 0.85);
      if (trail) {
        const paving = paint(road, clump, detail);
        blend(paving, color, 0.27);
        blend(color, paving, trail);
      }

      const pixel = (j * canvas.width + i) * 4;
      const grain = (speck - 0.5) * 10 + (clump - 0.5) * 10;
      for (let channel = 0; channel < 3; channel++) image.data[pixel + channel] = color[channel] + grain;
      image.data[pixel + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};
})();
