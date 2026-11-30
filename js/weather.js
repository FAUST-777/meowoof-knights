// 天氣：晴天／下雨／下雪／飄花瓣（像素粒子＋天空顏色、光線、積雪）
//   設定選「自動變化」時每 D.WEATHER.min~max 秒換一次；也可以在設定固定一種
window.G = window.G || {};
(function () {
const T = window.THREE, D = G.D, A = G.A, WX = G.WX = {};
let ready = false, cur = 'clear', timer = 0, forced = null, snowCover = null;
const sys = {};
const SKY = { clear: 0xbfe6ff, rain: 0x8ea3b6, snow: 0xdde8f3, petal: 0xffe6f0 };
const LIGHT = { clear: [2.4, 1.5], rain: [1.3, 0.3], snow: [2.6, 1.1], petal: [2.5, 1.5] };
// 整個畫面的濾色（DOM 疊一層，雨天偏暗藍、雪天偏白、花瓣偏粉）
const TINT = { clear: [0, 0, 0, 0], rain: [30, 45, 75, 0.26], snow: [225, 238, 255, 0.14], petal: [255, 170, 205, 0.08] };
let tint = [0, 0, 0, 0], tintEl = null;
// 粒子範圍（跟著主角）
const BOX = { x: 24, y0: 0, y1: 20, z0: -30, z1: 16 };
const CFG = {
  rain:  { n: 1600, fall: 26, drift: 4, sway: 0, size: 0.9, tex: () => { const c = A.cv(16, 16), g = c.getContext('2d'); A.px(g, 8, 2, 1, 12, '#cfe6ff'); A.px(g, 8, 2, 1, 3, '#ffffff'); return c; } },
  snow:  { n: 1000, fall: 2.4, drift: 0.6, sway: 0.9, size: 0.26, tex: () => { const c = A.cv(6, 6), g = c.getContext('2d'); A.px(g, 1, 0, 4, 6, '#ffffff'); A.px(g, 0, 1, 6, 4, '#ffffff'); return c; } },
  petal: { n: 520, fall: 1.5, drift: 1.4, sway: 1.6, size: 0.42, tex: () => { const c = A.cv(8, 6), g = c.getContext('2d'); A.px(g, 1, 1, 6, 4, '#ffb3cf'); A.px(g, 2, 0, 4, 1, '#ffb3cf'); A.px(g, 0, 2, 1, 2, '#ff8fb5'); A.px(g, 3, 2, 3, 2, '#ffd6e6'); return c; } },
};
function init() {
  const scene = G.W.scene; if (!scene) return;
  for (const [k, c] of Object.entries(CFG)) {
    const pos = new Float32Array(c.n * 3), seed = new Float32Array(c.n);
    for (let i = 0; i < c.n; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * BOX.x; pos[i * 3 + 1] = BOX.y0 + Math.random() * (BOX.y1 - BOX.y0); pos[i * 3 + 2] = BOX.z0 + Math.random() * (BOX.z1 - BOX.z0);
      seed[i] = Math.random() * 10;
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const tex = G.W.tex(c.tex());
    const mat = new T.PointsMaterial({ map: tex, size: c.size, sizeAttenuation: true, transparent: true, opacity: 0, alphaTest: 0.3, depthWrite: false, fog: false });
    const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 5; scene.add(pts);
    sys[k] = { pts, pos, seed, c, op: 0 };
  }
  snowCover = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0, depthWrite: false }));
  snowCover.rotation.x = -Math.PI / 2; snowCover.position.y = 0.018; snowCover.visible = false; scene.add(snowCover);
  forced = ['rain', 'snow', 'petal', 'clear'].includes(G.settings.weather) ? G.settings.weather : null;
  cur = forced || pick(); timer = rnd();
  ready = true;
}
const rnd = () => D.WEATHER.min + Math.random() * (D.WEATHER.max - D.WEATHER.min);
function pick(not) {
  const o = Object.entries(D.WEATHER.odds).filter(([k]) => k !== not), tot = o.reduce((a, [, v]) => a + v, 0);
  let r = Math.random() * tot; for (const [k, v] of o) { if ((r -= v) <= 0) return k; } return 'clear';
}
WX.set = function (mode) { forced = mode; if (mode) cur = mode; else { cur = pick(cur); timer = rnd(); } if (G.UI) G.UI.hud(); };
WX.cur = () => cur;
WX.icon = () => D.WEATHER.icon[cur] || '';
const col = new T.Color(), tmp = new T.Color(), DARK = new T.Color(0x1c2e22);
WX.tick = function (dt, p, sheltered = false) {
  if (!ready) { init(); if (!ready) return; }
  if (!forced) { timer -= dt; if (timer <= 0) { cur = pick(cur); timer = rnd(); if (G.UI) G.UI.hud(); } }
  const W = G.W, k = Math.min(1, dt * 0.6), wcur = G.KM && G.KM.here() ? 'snow' : cur, sceneWeather = sheltered ? 'clear' : wcur; // 第 123 輪：凱莫堡一直下雪
  // 天空、霧、光線慢慢變
  const dk = W.dark || 0; // 黑暗森林：天空變暗綠、光線變弱
  tmp.setHex(SKY[sceneWeather]).lerp(DARK, dk); W.scene.background.lerp(tmp, k); W.scene.fog.color.copy(W.scene.background);
  const L = LIGHT[sceneWeather]; W.hemi.intensity += (L[0] * (1 - dk * 0.5) - W.hemi.intensity) * k; W.sun.intensity += (L[1] * (1 - dk * 0.6) - W.sun.intensity) * k;
  // 積雪：下雪時慢慢變白，停了慢慢融化
  if (!tintEl) tintEl = document.getElementById('wxTint');
  const tg = TINT[sceneWeather]; tint = tint.map((v, i) => v + (tg[i] - v) * k);
  if (tintEl) tintEl.style.background = sheltered ? 'transparent' : `rgba(${tint[0] | 0},${tint[1] | 0},${tint[2] | 0},${tint[3].toFixed(3)})`;
  const sc = snowCover.material; sc.opacity += ((wcur === 'snow' ? 0.5 : 0) - sc.opacity) * dt * (wcur === 'snow' ? 0.04 : 0.08); snowCover.visible = !sheltered && sc.opacity > 0.01;
  snowCover.position.x = p.x; snowCover.position.z = p.z;
  for (const [name, s] of Object.entries(sys)) {
    if (sheltered) { s.pts.visible = false; continue; }
    const want = name === wcur ? 1 : 0; s.op += (want - s.op) * Math.min(1, dt * 0.8);
    s.pts.visible = s.op > 0.02; s.pts.material.opacity = s.op * (name === 'rain' ? 0.7 : 0.95);
    if (!s.pts.visible) continue;
    s.pts.position.set(p.x, 0, p.z);
    const pos = s.pos, c = s.c, tt = performance.now() / 1000;
    for (let i = 0; i < c.n; i++) {
      const j = i * 3, sd = s.seed[i];
      pos[j + 1] -= c.fall * (0.75 + (sd % 1) * 0.5) * dt;
      pos[j] += (c.drift + Math.sin(tt * 1.3 + sd) * c.sway) * dt;
      pos[j + 2] += Math.cos(tt * 0.9 + sd * 1.7) * c.sway * 0.5 * dt;
      if (pos[j + 1] < 0) { pos[j + 1] += BOX.y1; pos[j] = (Math.random() * 2 - 1) * BOX.x; pos[j + 2] = BOX.z0 + Math.random() * (BOX.z1 - BOX.z0); }
      if (pos[j] > BOX.x) pos[j] -= BOX.x * 2; else if (pos[j] < -BOX.x) pos[j] += BOX.x * 2;
    }
    s.pts.geometry.attributes.position.needsUpdate = true;
  }
};
})();
