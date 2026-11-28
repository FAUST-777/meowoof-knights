// 第 111 輪（實驗版）：鸚鵡螺號 II 深淵下潛（G.AD）
//   新鸚鵡螺號駕駛台跟黃昏卿說「開始下潛」→ 全螢幕 3D 潛艇戰鬥：無止境往深淵航行，看能活到多遠
//   潛艇造型參考星際快遞的船配件（槍鐵灰裝甲板、斜切邊、鉚釘、紅／青 LED 燈條、疊在一起的圓筒引擎、重型砲塔），
//   再加上鸚鵡螺號的黃銅飾條、鋸齒衝角、舷窗。全部用 three.js 幾何體＋程式畫的貼圖，不用圖檔。
//   操作：WASD／方向鍵（手機：在畫面上拖曳）移動；砲塔自動瞄準開火；空白鍵／🚀 按鈕發射追蹤魚雷
window.G = window.G || {};
(function () {
const T = window.THREE, AD = G.AD = {}, t = (s, p) => G.t(s, p);
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LANE = { x: 13, y0: -9, y1: 7 }, FLOOR = -15;
let on = false, R = null, scene, cam, root, ui, sub, S = null, built = false;
AD.active = () => on;

// ── 貼圖（程式畫）─────────────────────────────────────────────────────
function cv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function tex(c, rx = 1, ry = 1) { const x = new T.CanvasTexture(c); x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(rx, ry); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; }
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// 裝甲板：不規則的板塊、接縫、上緣反光、鉚釘、髒污刮痕（星際快遞那種厚重鐵板）
function plateCanvas(base, seed = 1) {
  return cv(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = hash(i, seed) * 40 - 20; g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 400})`; g.fillRect(hash(i, seed + 1) * w, hash(i, seed + 2) * h, 2, 2); }
    let y = 0;
    while (y < h) {
      const ph = 40 + Math.floor(hash(y, seed) * 3) * 12; let x = -Math.floor(hash(y, seed + 5) * 60);
      while (x < w) {
        const pw = 56 + Math.floor(hash(x, y + seed) * 4) * 18;
        const k = hash(x + 3, y + seed) * 0.16 - 0.08; g.fillStyle = k > 0 ? `rgba(255,255,255,${k})` : `rgba(0,0,0,${-k})`; g.fillRect(x + 2, y + 2, pw - 4, ph - 4);
        g.fillStyle = 'rgba(10,12,16,.85)'; g.fillRect(x, y, pw, 2); g.fillRect(x, y, 2, ph);
        g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 2, y + 2, pw - 4, 1); g.fillRect(x + 2, y + 2, 1, ph - 4);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, y + ph - 3, pw - 4, 1);
        for (const [rx, ry] of [[6, 6], [pw - 8, 6], [6, ph - 8], [pw - 8, ph - 8]]) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x + rx, y + ry + 1, 3, 3); g.fillStyle = 'rgba(220,225,230,.55)'; g.fillRect(x + rx, y + ry, 2, 2); }
        if (hash(x, y + seed * 7) > 0.82) { g.fillStyle = 'rgba(60,35,20,.35)'; g.fillRect(x + pw * 0.3, y + ph * 0.5, pw * 0.4, ph * 0.4); }
        if (hash(x + 9, y + seed) > 0.9) { for (let s = 0; s < 6; s++) { g.fillStyle = s % 2 ? 'rgba(20,20,20,.55)' : 'rgba(230,170,40,.55)'; g.fillRect(x + 8 + s * 6, y + ph - 12, 6, 6); } }
        x += pw;
      }
      y += ph;
    }
    g.strokeStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 40; i++) { g.beginPath(); const sx = hash(i, seed + 9) * w, sy = hash(i, seed + 8) * h; g.moveTo(sx, sy); g.lineTo(sx + hash(i, 4) * 30 - 15, sy + hash(i, 5) * 8 - 4); g.stroke(); }
  });
}
function glowCanvas(col) { return cv(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.25, col); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }); }
function seabedCanvas() {
  return cv(256, 256, (g, w, h) => {
    g.fillStyle = '#0b1d22'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const v = hash(i, 77); g.fillStyle = v > 0.6 ? 'rgba(80,140,140,.18)' : 'rgba(0,0,0,.28)'; g.fillRect(hash(i, 78) * w, hash(i, 79) * h, 1 + v * 3, 1 + v * 3); }
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(40,90,95,.25)'; g.beginPath(); g.ellipse(hash(i, 3) * w, hash(i, 4) * h, 6 + hash(i, 5) * 18, 3 + hash(i, 6) * 8, hash(i, 7) * 3, 0, TAU); g.fill(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(120,255,220,.35)'; g.fillRect(hash(i, 11) * w, hash(i, 12) * h, 2, 2); }
  });
}
function nameplate() {
  return cv(256, 48, g => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, 256, 48); g.font = 'bold 30px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1a08'; g.fillText('NAUTILUS  II', 129, 26); g.fillStyle = '#e6b45a'; g.fillText('NAUTILUS  II', 128, 24); });
}

// ── 材質 ─────────────────────────────────────────────────────────────
let M = null;
function mats() {
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ metalness: 0.45, roughness: 0.55 }, o));
  M = {
    hull: std({ map: tex(plateCanvas('#565c64', 1), 9, 3), color: '#c9ced4' }),
    plate: std({ map: tex(plateCanvas('#5d636b', 2), 1, 1), color: '#d6dade' }),
    armor: std({ map: tex(plateCanvas('#55615a', 3), 1, 1), color: '#c8d2c8' }),        // 砲塔的灰綠裝甲
    dark: std({ color: '#2b2f35', metalness: 0.55, roughness: 0.6 }),
    black: std({ color: '#15171b', metalness: 0.3, roughness: 0.8 }),
    brass: std({ color: '#c08a3e', metalness: 0.85, roughness: 0.32 }),
    rust: std({ color: '#7a2e2a', metalness: 0.4, roughness: 0.6 }),
    red: new T.MeshBasicMaterial({ color: '#ff3030' }),
    teal: new T.MeshBasicMaterial({ color: '#3ff3e2' }),
    amber: std({ color: '#3a2405', emissive: '#ffa53a', emissiveIntensity: 0.8 }),
    glass: std({ color: '#0a3a3e', emissive: '#2fd6c8', emissiveIntensity: 1.3, metalness: 0.1, roughness: 0.15 }),
    lamp: new T.MeshBasicMaterial({ color: '#fff4d0' }),
    flame: new T.MeshBasicMaterial({ color: '#5ff6ff', transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }),
    flameCore: new T.MeshBasicMaterial({ color: '#e8ffff', transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }),
    glowCyan: new T.SpriteMaterial({ map: new T.CanvasTexture(glowCanvas('#3ff3e2')), blending: T.AdditiveBlending, depthWrite: false, transparent: true }),
    glowWarm: new T.SpriteMaterial({ map: new T.CanvasTexture(glowCanvas('#ffd27a')), blending: T.AdditiveBlending, depthWrite: false, transparent: true }),
    glowRed: new T.SpriteMaterial({ map: new T.CanvasTexture(glowCanvas('#ff4060')), blending: T.AdditiveBlending, depthWrite: false, transparent: true }),
    glowPurple: new T.SpriteMaterial({ map: new T.CanvasTexture(glowCanvas('#b36bff')), blending: T.AdditiveBlending, depthWrite: false, transparent: true }),
    glowLure: new T.SpriteMaterial({ map: new T.CanvasTexture(glowCanvas('#fff59d')), blending: T.AdditiveBlending, depthWrite: false, transparent: true }),
  };
}
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; };
const along = geo => geo.rotateX(Math.PI / 2); // 圓柱改成沿 z 軸
const glow = (mat, s, x, y, z, parent) => { const sp = new T.Sprite(mat); sp.scale.set(s, s, s); sp.position.set(x, y, z); parent.add(sp); return sp; };
function beveled(w, h, d, bev = 0.06) { // 斜切邊的厚鐵板（中心對齊）
  const s = new T.Shape(), r = Math.min(w, h) * 0.12;
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.lineTo(w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.lineTo(w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.lineTo(-w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 1 }); g.center();
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
  return g;
}
function profileShape(pts, depth, bev = 0.05) { // 側面輪廓（z, y）擠出成寬度 depth，回傳沿 x 方向寬的幾何
  const s = new T.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 1 });
  g.translate(0, 0, -depth / 2); g.rotateY(Math.PI / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
  return g;
}

// ── 鸚鵡螺號 II（船頭朝 -z）──────────────────────────────────────────
const HULL = [[0, 7.6], [0.55, 7.35], [1.05, 6.7], [1.45, 5.2], [1.7, 3], [1.78, 0.5], [1.74, -2], [1.6, -4], [1.32, -5.6], [0.92, -6.8], [0.45, -7.6], [0.12, -8.1], [0, -8.2]];
const rAt = z => { for (let i = 1; i < HULL.length; i++) { const [r0, z0] = HULL[i - 1], [r1, z1] = HULL[i]; if (z <= z0 && z >= z1) return r0 + (r1 - r0) * (z - z0) / (z1 - z0); } return 0; };
const SY = 0.88; // 船身稍微壓扁
function turret(big) {
  const g = new T.Group(), yaw = new T.Group(); g.add(yaw);
  mesh(new T.CylinderGeometry(0.78, 0.9, 0.32, 20), M.dark, 0, 0.16, 0, g);
  mesh(new T.TorusGeometry(0.8, 0.06, 6, 24).rotateX(Math.PI / 2), M.brass, 0, 0.32, 0, g);
  const house = mesh(profileShape([[-0.95, 0], [0.9, 0], [0.9, 0.5], [0.45, 0.86], [-0.7, 0.86], [-0.95, 0.62]], 1.25), M.armor, 0, 0.32, 0, yaw);
  for (const sx of [-1, 1]) {
    mesh(new T.BoxGeometry(0.06, 0.5, 0.9), M.dark, sx * 0.66, 0.6, 0.1, yaw);
    for (let i = 0; i < 3; i++) mesh(new T.BoxGeometry(0.03, 0.3, 0.07), M.red, sx * 0.7, 0.6, -0.05 + i * 0.13, yaw);
  }
  mesh(new T.BoxGeometry(0.9, 0.08, 0.5), M.dark, 0, 1.18, 0.25, yaw);
  const gun = new T.Group(); gun.position.set(0, 0.68, -0.7); yaw.add(gun);
  const n = big ? 1 : 2;
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : (i ? 0.24 : -0.24), L = big ? 2.3 : 1.6, rr = big ? 0.15 : 0.1;
    mesh(along(new T.CylinderGeometry(rr * 1.9, rr * 2.1, 0.6, 14)), M.dark, x, 0, -0.1, gun);
    mesh(along(new T.CylinderGeometry(rr, rr, L, 12)), M.black, x, 0, -L / 2 - 0.3, gun);
    mesh(along(new T.CylinderGeometry(rr * 1.35, rr * 1.35, 0.12, 12)), M.dark, x, 0, -0.9, gun);
    const mb = mesh(new T.BoxGeometry(rr * 2.6, rr * 2.4, 0.42), M.dark, x, 0, -L - 0.42, gun);
    for (const dz of [-0.08, 0.1]) mesh(new T.BoxGeometry(rr * 2.8, rr * 0.5, 0.06), M.black, 0, 0, dz, mb);
  }
  g.userData = { yaw, gun, cd: rnd(0, 0.3), big, muzzle: new T.Vector3(0, 0, big ? -3 : -2.3) };
  return g;
}
function nozzle(parent, x, y, z, s = 1) {
  const n = new T.Group(); n.position.set(x, y, z); n.scale.setScalar(s); parent.add(n);
  mesh(along(new T.CylinderGeometry(0.42, 0.46, 0.9, 18)), M.dark, 0, 0, 0, n);
  mesh(along(new T.CylinderGeometry(0.48, 0.48, 0.22, 18)), M.rust, 0, 0, -0.18, n);
  mesh(along(new T.CylinderGeometry(0.47, 0.47, 0.05, 18)), M.black, 0, 0, -0.32, n);
  mesh(along(new T.CylinderGeometry(0.36, 0.3, 0.22, 18, 1, true)), M.black, 0, 0, 0.52, n);
  mesh(along(new T.CircleGeometry(0.3, 18).rotateX(-Math.PI / 2)), M.flameCore, 0, 0, 0.6, n);
  const f = mesh(along(new T.ConeGeometry(0.28, 1.9, 14, 1, true)), M.flame, 0, 0, 1.55, n);
  const f2 = mesh(along(new T.ConeGeometry(0.14, 1.1, 10, 1, true)), M.flameCore, 0, 0, 1.15, n);
  glow(M.glowCyan, 1.6, 0, 0, 0.8, n);
  return { f, f2 };
}
function buildSub() {
  const g = new T.Group(), body = new T.Group(); g.add(body); body.scale.set(1, SY, 1);
  const lathe = new T.LatheGeometry(HULL.map(([r, z]) => new T.Vector2(r, z)), 40); lathe.rotateX(-Math.PI / 2); lathe.rotateY(Math.PI);
  // 上面那行讓 HULL 的 z 對應到世界 -z 方向是船頭：Lathe 沿 y，rotateX(-90°) 把 +y 變成 -z，再轉 180° 讓表格裡的 z 就是世界 z
  mesh(lathe, M.hull, 0, 0, 0, body);
  // 環形黃銅飾條＋鉚釘
  const rivetGeo = new T.SphereGeometry(0.05, 6, 4), bands = [-5.8, -3.2, -0.6, 2.2, 4.8], per = 30;
  const rivets = new T.InstancedMesh(rivetGeo, M.brass, bands.length * per * 2), m4 = new T.Matrix4(); let ri = 0;
  for (const z of bands) {
    const r = rAt(z);
    mesh(new T.TorusGeometry(r + 0.02, 0.07, 6, 48), z === -0.6 || z === 2.2 ? M.brass : M.dark, 0, 0, z, body);
    for (const dz of [-0.16, 0.16]) for (let i = 0; i < per; i++) { const a = i / per * TAU, rr = rAt(z + dz) + 0.03; m4.makeTranslation(Math.cos(a) * rr, Math.sin(a) * rr, z + dz); rivets.setMatrixAt(ri++, m4); }
  }
  body.add(rivets);
  // 側面厚裝甲板（星際快遞的斜切鐵板）＋ LED 燈條
  for (const sx of [-1, 1]) {
    for (const [z, len, a] of [[-4.3, 2.4, 0.25], [-1.9, 2.4, 0.22], [0.7, 2.6, 0.2], [3.3, 2.4, 0.24], [-3.1, 2.6, -0.42], [-0.4, 2.6, -0.44], [2.2, 2.6, -0.44]]) {
      const ang = sx > 0 ? a : Math.PI - a, piv = new T.Group(); piv.rotation.z = ang; piv.position.z = z; body.add(piv);
      const pl = mesh(beveled(len, 0.95, 0.14), M.plate, rAt(z) + 0.05, 0, 0, piv); pl.rotation.y = -Math.PI / 2;
      if (a > 0) mesh(new T.BoxGeometry(0.04, 0.06, len * 0.55), sx > 0 ? M.teal : M.red, rAt(z) + 0.15, -0.28, 0.1, piv);
    }
    // 舷窗（黃銅框＋琥珀色燈）
    for (let z = -3.6; z <= 3.2; z += 1.36) {
      const piv = new T.Group(); piv.rotation.z = sx > 0 ? 0.62 : Math.PI - 0.62; piv.position.z = z; body.add(piv);
      const rr = rAt(z) + 0.04;
      mesh(new T.CylinderGeometry(0.2, 0.2, 0.1, 14).rotateZ(Math.PI / 2), M.brass, rr, 0, 0, piv);
      mesh(new T.CylinderGeometry(0.14, 0.14, 0.12, 14).rotateZ(Math.PI / 2), M.amber, rr + 0.02, 0, 0, piv);
    }
  }
  // 船名牌
  for (const sx of [-1, 1]) { const p = mesh(new T.PlaneGeometry(2.2, 0.42), new T.MeshBasicMaterial({ map: new T.CanvasTexture(nameplate()), transparent: true }), sx * (rAt(-2.6) + 0.17), -0.62, -2.6, body); p.rotation.y = sx * Math.PI / 2; p.rotation.x = sx * 0; }
  // 背鰭（一排鋸齒）
  for (const [z, h] of [[-6.1, 0.35], [-5.5, 0.45], [-4.9, 0.5], [3.7, 0.5], [4.3, 0.45], [4.9, 0.4], [5.5, 0.3]]) { const f = mesh(profileShape([[-0.32, 0], [0.32, 0], [0.18, h], [-0.12, h * 0.85]], 0.1, 0.02), M.dark, 0, rAt(z) - 0.06, z, body); }
  // 指揮塔（側面輪廓擠出）＋窗、潛望鏡、天線、欄杆
  const tower = new T.Group(); tower.position.set(0, rAt(-0.6) - 0.18, -0.9); body.add(tower);
  mesh(profileShape([[-2.3, 0], [2.4, 0], [1.9, 0.8], [1.2, 1.55], [-1.1, 1.55], [-1.7, 1.0], [-2.3, 0.45]], 1.9, 0.08), M.plate, 0, 0, 0, tower);
  mesh(profileShape([[-1.0, 0], [1.1, 0], [0.8, 0.55], [-0.6, 0.55], [-1.0, 0.3]], 1.4, 0.05), M.armor, 0, 1.6, 0.2, tower);
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) mesh(new T.BoxGeometry(0.06, 0.26, 0.34), M.glass, sx * 1.02, 1.12, -0.95 + i * 0.5, tower);
    mesh(new T.BoxGeometry(0.05, 0.05, 2.6), M.red, sx * 1.04, 0.55, 0.1, tower);
    mesh(new T.BoxGeometry(0.12, 0.1, 3.4), M.brass, sx * 1.0, 0.08, 0.05, tower);
  }
  mesh(new T.BoxGeometry(1.5, 0.3, 0.06), M.glass, 0, 1.25, -1.62, tower).rotation.x = -0.75;
  mesh(new T.CylinderGeometry(0.07, 0.07, 1.3, 8), M.dark, 0.3, 2.6, 0.6, tower);
  mesh(new T.BoxGeometry(0.22, 0.16, 0.36), M.dark, 0.3, 3.25, 0.5, tower);
  mesh(new T.BoxGeometry(0.16, 0.1, 0.05), M.glass, 0.3, 3.25, 0.3, tower);
  mesh(new T.CylinderGeometry(0.025, 0.025, 1.6, 6), M.dark, -0.35, 2.8, 1.0, tower);
  const beacon = mesh(new T.SphereGeometry(0.08, 8, 6), M.red, -0.35, 3.62, 1.0, tower);
  const dish = mesh(new T.SphereGeometry(0.34, 14, 8, 0, TAU, 0, Math.PI / 2.4), M.dark, -0.1, 2.35, -0.2, tower); dish.rotation.x = -1.1;
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) mesh(new T.CylinderGeometry(0.02, 0.02, 0.35, 5), M.brass, sx * 0.66, 2.34, -0.55 + i * 0.36, tower);
  for (const sx of [-1, 1]) mesh(along(new T.CylinderGeometry(0.02, 0.02, 1.9, 5)), M.brass, sx * 0.66, 2.5, 0.35, tower);
  // 砲塔：前面一座重砲、後面一座雙管
  const t1 = turret(true); t1.position.set(0, rAt(-3.9) * SY - 0.08, -3.9); g.add(t1);
  const t2 = turret(false); t2.position.set(0, rAt(2.6) * SY - 0.08, 2.6); t2.scale.setScalar(0.85); g.add(t2);
  // 魚雷發射塊（後甲板）
  const tb = new T.Group(); tb.position.set(0, rAt(4.4) * SY - 0.1, 4.4); g.add(tb);
  mesh(beveled(1.3, 0.62, 1.4, 0.05), M.armor, 0, 0.3, 0, tb);
  const tubeCaps = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { mesh(along(new T.CylinderGeometry(0.13, 0.13, 0.08, 12)), M.black, -0.36 + i * 0.36, 0.2 + j * 0.24, -0.76, tb); tubeCaps.push(mesh(new T.SphereGeometry(0.05, 6, 4), M.red, -0.36 + i * 0.36, 0.2 + j * 0.24, -0.8, tb)); }
  mesh(new T.BoxGeometry(1.0, 0.05, 0.05), M.teal, 0, 0.66, 0.4, tb);
  // 側面引擎艙（兩組疊在一起的噴口，像星際快遞的 e_fusion）
  const flames = [];
  for (const sx of [-1, 1]) {
    const pod = new T.Group(); pod.position.set(sx * 2.35, -0.55, 4.1); g.add(pod);
    const lg = new T.LatheGeometry([[0, -2.4], [0.4, -2.3], [0.62, -1.6], [0.66, 0.8], [0.6, 1.5], [0.5, 1.7]].map(([r, z]) => new T.Vector2(r, z)), 22); lg.rotateX(Math.PI / 2);
    mesh(lg, M.hull, 0, 0, 0, pod);
    for (const z of [-1.2, 0.2]) mesh(beveled(1.0, 0.45, 0.1, 0.03), M.plate, sx * 0.62, 0.05, z, pod).rotation.y = Math.PI / 2;
    mesh(new T.BoxGeometry(0.05, 0.05, 1.6), M.teal, sx * 0.69, -0.2, -0.4, pod);
    mesh(new T.TorusGeometry(0.66, 0.05, 6, 24), M.brass, 0, 0, -1.6, pod);
    const pyl = mesh(new T.BoxGeometry(0.9, 0.22, 1.6), M.dark, -sx * 0.75, 0.25, -0.5, pod); pyl.rotation.z = sx * 0.35;
    for (const y of [0.22, -0.22]) flames.push(nozzle(pod, 0, y, 1.95, 0.55));
  }
  // 艦尾：黃銅導流罩＋螺旋槳＋主噴口
  const prop = new T.Group(); prop.position.set(0, 0, 8.25); g.add(prop);
  mesh(new T.ConeGeometry(0.22, 0.6, 12).rotateX(Math.PI / 2), M.brass, 0, 0, 0.15, prop);
  for (let i = 0; i < 5; i++) { const b = mesh(new T.BoxGeometry(0.16, 0.9, 0.05), M.brass, 0, 0, 0, prop); b.rotation.z = i / 5 * TAU; b.rotation.y = 0.4; b.position.set(Math.sin(i / 5 * TAU) * 0.45, Math.cos(i / 5 * TAU) * 0.45, 0); }
  mesh(new T.TorusGeometry(1.0, 0.13, 8, 32), M.dark, 0, 0, 8.25, g);
  mesh(new T.TorusGeometry(1.0, 0.04, 6, 32), M.brass, 0, 0, 8.42, g);
  for (let i = 0; i < 4; i++) { const s = mesh(new T.BoxGeometry(0.08, 0.9, 0.12), M.dark, 0, 0, 8.25, g); s.rotation.z = i / 4 * TAU + Math.PI / 4; s.position.set(Math.cos(i / 4 * TAU + Math.PI / 4) * 0.62, Math.sin(i / 4 * TAU + Math.PI / 4) * 0.62, 8.25); }
  glow(M.glowCyan, 1.3, 0, 0, 8.7, g);
  // 尾翼：水平翼、上下垂直舵；船頭小翼
  for (const sx of [-1, 1]) {
    const fin = mesh(profileShape([[-1.3, 0], [0.9, 0], [0.9, 0.12], [-0.6, 1.8], [-1.3, 1.8]], 0.12, 0.03), M.plate, sx * 0.9, 0, 6.6, g);
    fin.rotation.z = -sx * Math.PI / 2;
    mesh(new T.BoxGeometry(0.06, 0.04, 1.0), sx > 0 ? M.teal : M.red, sx * 2.55, 0.08, 6.2, g);
    const bp = mesh(profileShape([[-0.6, 0], [0.5, 0], [0.2, 0.9], [-0.4, 0.9]], 0.08, 0.02), M.dark, sx * 1.3, -0.3, -4.9, g); bp.rotation.z = -sx * Math.PI / 2;
  }
  for (const sy of [-1, 1]) { const r = mesh(profileShape([[-1.2, 0], [0.9, 0], [0.9, 0.12], [-0.4, 0.95], [-1.2, 0.95]], 0.12, 0.03), M.plate, 0, sy * 0.95 * SY, 6.6, g); if (sy < 0) r.rotation.z = Math.PI; }
  // 鋸齒衝角（鸚鵡螺號的招牌）＋船頭探照燈
  const ram = new T.Group(); ram.position.set(0, -0.15, -7.6); g.add(ram);
  mesh(profileShape([[0, -0.32], [0, 0.32], [-2.2, 0.04], [-2.2, -0.04]], 0.34, 0.03), M.dark, 0, 0, 0, ram).rotation.y = Math.PI / 2 * 0 + Math.PI;
  for (let i = 0; i < 6; i++) { const s = -0.35 - i * 0.32, h = 0.3 - i * 0.04; for (const sy of [-1, 1]) { const tth = mesh(new T.ConeGeometry(0.07, 0.24, 4), M.brass, 0, sy * h, s, ram); tth.rotation.x = sy > 0 ? 0 : Math.PI; } }
  for (const sx of [-1, 1]) {
    const lp = new T.Group(); lp.position.set(sx * 0.95, 0.35, -6.0); g.add(lp);
    mesh(along(new T.CylinderGeometry(0.26, 0.3, 0.5, 16)), M.dark, 0, 0, 0, lp);
    mesh(along(new T.CircleGeometry(0.22, 16).rotateX(-Math.PI / 2)), M.lamp, 0, 0, -0.26, lp).rotation.y = Math.PI;
    mesh(new T.TorusGeometry(0.26, 0.04, 6, 18), M.brass, 0, 0, -0.26, lp);
    glow(M.glowWarm, 1.4, 0, 0, -0.45, lp);
  }
  // 龍骨＋LED
  mesh(beveled(0.5, 0.36, 8.5, 0.04), M.dark, 0, -rAt(0) * SY - 0.05, -0.2, g);
  mesh(new T.BoxGeometry(0.06, 0.05, 7.0), M.teal, 0, -rAt(0) * SY - 0.26, -0.2, g);
  // 探照燈
  const spot = new T.SpotLight('#fff1cf', 3.2, 70, 0.5, 0.55, 1.2); spot.position.set(0, 0.4, -6.4); spot.target.position.set(0, -3, -40); g.add(spot); g.add(spot.target);
  const eng = new T.PointLight('#3ff3e2', 1.6, 14, 1.5); eng.position.set(0, 0, 9); g.add(eng);
  g.userData = { turrets: [t1, t2], flames, prop, beacon, tubeCaps, body };
  return g;
}

// ── 怪物 ─────────────────────────────────────────────────────────────
const fleshMat = (c, e) => new T.MeshStandardMaterial({ color: c, emissive: e || '#000', emissiveIntensity: 0.35, metalness: 0.05, roughness: 0.75 });
// 敵人身上加一圈淡淡的輪廓光，深海裡才看得到形狀
function rimLight(g, col, k = 1) { const l = new T.PointLight(col, 1.2 * k, 9, 1.4); l.position.set(0, 2, 3); g.add(l); }
function tentacleChain(parent, n, r0, r1, len, col, tip) {
  const segs = []; let p = parent;
  for (let i = 0; i < n; i++) {
    const r = r0 + (r1 - r0) * i / (n - 1), s = new T.Group(); s.position.y = i ? len : 0; p.add(s);
    mesh(new T.CylinderGeometry(r * 0.92, r, len * 1.05, 10), fleshMat(col, '#2a0a30'), 0, len / 2, 0, s);
    if (i % 2 === 0) mesh(new T.SphereGeometry(r * 0.35, 6, 4), tip, r * 0.8, len / 2, 0, s);
    segs.push(s); p = s;
  }
  return segs;
}
const KINDS = {
  lantern: { hp: 40, r: 1.6, dmg: 14, spd: 9 },
  jelly: { hp: 26, r: 1.5, dmg: 10, spd: 2 },
  tentacle: { hp: 120, r: 1.1, dmg: 22, spd: 0 },
  eye: { hp: 900, r: 3.4, dmg: 30, spd: 0 },
  rock: { hp: Infinity, r: 2.4, dmg: 20, spd: 0 },
};
function makeEnemy(kind) {
  const g = new T.Group(), u = { kind, g, hp: KINDS[kind].hp, max: KINDS[kind].hp, r: KINDS[kind].r, t: rnd(0, 10), hit: 0, mats: [] };
  if (kind === 'lantern') { // 深淵燈籠魚：大嘴、獠牙、發光誘餌
    const bm = fleshMat('#2c4352', '#123447'); u.mats.push(bm); rimLight(g, '#fff3a0', 0.8);
    const b = mesh(new T.SphereGeometry(1.25, 20, 14), bm, 0, 0, 0, g); b.scale.set(1, 0.85, 1.25);
    const jaw = mesh(new T.SphereGeometry(1.0, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2), bm, 0, -0.15, 0.6, g); jaw.scale.set(1.05, 0.7, 1.2);
    for (let i = 0; i < 12; i++) { const a = -0.9 + i / 11 * 1.8; for (const up of [1, -1]) { const th = mesh(new T.ConeGeometry(0.07, 0.38, 5), new T.MeshStandardMaterial({ color: '#e8e2d0', roughness: 0.4 }), Math.sin(a) * 0.95, up * 0.05 - 0.1, 1.25 + Math.cos(a) * 0.15 - 0.1, g); th.rotation.x = up > 0 ? Math.PI : 0; } }
    for (const sx of [-1, 1]) { mesh(new T.SphereGeometry(0.2, 10, 8), new T.MeshBasicMaterial({ color: '#d4ff6a' }), sx * 0.7, 0.45, 0.85, g); mesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshBasicMaterial({ color: '#000' }), sx * 0.76, 0.48, 1.0, g); }
    for (const sx of [-1, 1]) { const f = mesh(new T.PlaneGeometry(1.1, 0.7), new T.MeshStandardMaterial({ color: '#2b4250', side: T.DoubleSide, transparent: true, opacity: 0.8 }), sx * 1.1, 0, -0.3, g); f.rotation.y = sx * 0.8; }
    const tail = mesh(new T.ConeGeometry(0.5, 1.4, 4), bm, 0, 0, -1.9, g); tail.rotation.x = -Math.PI / 2;
    const stalk = new T.Group(); stalk.position.set(0, 0.95, 0.4); g.add(stalk);
    mesh(new T.CylinderGeometry(0.04, 0.05, 1.3, 6), bm, 0, 0.6, 0.25, stalk).rotation.x = 0.5;
    mesh(new T.SphereGeometry(0.18, 10, 8), new T.MeshBasicMaterial({ color: '#fff7b0' }), 0, 1.15, 0.85, stalk);
    glow(M.glowLure, 2.2, 0, 1.15, 0.85, stalk);
    g.rotation.y = 0; // 臉朝 +z（朝玩家）
  } else if (kind === 'jelly') { // 幽靈水母：半透明傘、裡面發光、觸手
    const dm = new T.MeshStandardMaterial({ color: '#9b7bff', emissive: '#5b2bd8', emissiveIntensity: 0.7, transparent: true, opacity: 0.55, roughness: 0.2, side: T.DoubleSide, depthWrite: false }); u.mats.push(dm);
    mesh(new T.SphereGeometry(1.3, 22, 12, 0, TAU, 0, Math.PI / 1.8), dm, 0, 0, 0, g);
    mesh(new T.SphereGeometry(0.55, 14, 10), new T.MeshBasicMaterial({ color: '#e2ccff', transparent: true, opacity: 0.6 }), 0, 0.2, 0, g);
    glow(M.glowPurple, 3.4, 0, 0.1, 0, g);
    u.tent = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, tg = new T.Group(); tg.position.set(Math.cos(a) * 0.9, -0.2, Math.sin(a) * 0.9); g.add(tg); mesh(new T.CylinderGeometry(0.03, 0.07, 3.2, 5), new T.MeshBasicMaterial({ color: '#c9a8ff', transparent: true, opacity: 0.55 }), 0, -1.6, 0, tg); u.tent.push(tg); }
  } else if (kind === 'tentacle') { // 克蘇魯觸手：從海底伸上來
    const tipm = new T.MeshBasicMaterial({ color: '#ff6fd8' });
    u.segs = tentacleChain(g, 11, 0.95, 0.22, 1.55, '#5a2d5e', tipm);
    u.mats.push(...u.segs.map(s => s.children[0].material));
  } else if (kind === 'eye') { // 深淵之眼（每 1000 公尺）
    const em = new T.MeshStandardMaterial({ color: '#d8cfc0', roughness: 0.35, metalness: 0.05, emissive: '#3a0a10', emissiveIntensity: 0.4 }); u.mats.push(em);
    mesh(new T.SphereGeometry(3, 32, 24), em, 0, 0, 0, g);
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, v = mesh(new T.CylinderGeometry(0.03, 0.05, 2.2, 4), new T.MeshBasicMaterial({ color: '#b3263a' }), Math.cos(a) * 2.2, Math.sin(a) * 2.2, 1.4, g); v.rotation.z = a + Math.PI / 2; v.rotation.x = 0.5; }
    u.iris = mesh(new T.CircleGeometry(1.25, 32), new T.MeshBasicMaterial({ color: '#ff2f55' }), 0, 0, 3.0, g);
    mesh(new T.CircleGeometry(0.55, 24), new T.MeshBasicMaterial({ color: '#050005' }), 0, 0, 3.02, u.iris).position.set(0, 0, 0.02);
    glow(M.glowRed, 5, 0, 0, 3.3, g);
    mesh(new T.TorusGeometry(3.05, 0.35, 10, 40), fleshMat('#2a1a26'), 0, 0, 1.2, g);
    u.arms = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, base = new T.Group(); base.position.set(Math.cos(a) * 2.6, Math.sin(a) * 2.6, -0.5); base.rotation.z = a - Math.PI / 2; base.rotation.x = -0.6; g.add(base); u.arms.push(tentacleChain(base, 7, 0.5, 0.14, 1.1, '#3b1f3f', new T.MeshBasicMaterial({ color: '#ff6fd8' }))); }
    u.fireT = 2;
  } else if (kind === 'rock') { // 海底岩柱
    const rm = new T.MeshStandardMaterial({ color: '#22313a', roughness: 0.95, flatShading: true });
    const h = rnd(8, 17); u.h = h;
    for (let i = 0; i < 4; i++) { const s = mesh(new T.DodecahedronGeometry(rnd(1.6, 2.6) * (1 - i * 0.18), 0), rm, rnd(-0.5, 0.5), i * h / 4 + 1, rnd(-0.5, 0.5), g); s.scale.y = 1.6; s.rotation.set(rnd(0, 3), rnd(0, 3), 0); }
    for (let i = 0; i < 5; i++) mesh(new T.SphereGeometry(0.12, 6, 4), new T.MeshBasicMaterial({ color: '#4dffd2' }), rnd(-1.6, 1.6), rnd(0.5, h), rnd(-1.6, 1.6), g);
  }
  return u;
}

// ── 場景 ─────────────────────────────────────────────────────────────
let floor, snow, marine = null;
function buildScene() {
  if (!M) mats();
  scene = new T.Scene(); scene.background = new T.Color('#03111a'); scene.fog = new T.FogExp2('#04141f', 0.0135);
  cam = new T.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);
  scene.add(new T.HemisphereLight('#8fb3cc', '#05090c', 0.7));
  const key = new T.DirectionalLight('#ffe2b8', 0.55); key.position.set(10, 12, -14); scene.add(key); // 暖色主光：讓槍鐵灰的裝甲板看得出層次
  const sun = new T.DirectionalLight('#a8d8ff', 1.1); sun.position.set(-6, 20, 8); scene.add(sun);
  const rim = new T.DirectionalLight('#4fe3ff', 0.45); rim.position.set(8, -4, -10); scene.add(rim);
  floor = mesh(new T.PlaneGeometry(400, 400), new T.MeshStandardMaterial({ map: tex(seabedCanvas(), 20, 20), roughness: 1, color: '#9ab' }), 0, FLOOR, 0, scene); floor.rotation.x = -Math.PI / 2;
  const n = 1400, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-40, 40); pos[i * 3 + 1] = rnd(FLOOR, 14); pos[i * 3 + 2] = rnd(-110, 20); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3));
  snow = new T.Points(sg, new T.PointsMaterial({ color: '#bfeee6', size: 0.09, transparent: true, opacity: 0.7, depthWrite: false })); scene.add(snow);
  sub = buildSub(); scene.add(sub);
  built = true;
}

// ── 狀態 ─────────────────────────────────────────────────────────────
const KEYS = {};
function reset() {
  for (const e of S ? S.ens : []) scene.remove(e.g);
  for (const b of S ? S.shots : []) scene.remove(b.m);
  for (const p of S ? S.fx : []) scene.remove(p.m);
  S = { hp: 100, max: 100, z: 0, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, spd: 16, dist: 0, ens: [], shots: [], fx: [], spawnZ: -60, rockZ: -40, torp: 0, eyeAt: 1000, kills: 0, dead: false, shake: 0, inv: 0, time: 0 };
  sub.position.set(0, 0, 0); sub.rotation.set(0, 0, 0);
}
function addEnemy(kind, x, y, z) { const u = makeEnemy(kind); u.x = x; u.y = y; u.z = z; u.g.position.set(x, y, z); scene.add(u.g); S.ens.push(u); return u; }
function spawnAhead() {
  const far = S.z - 95;
  while (S.spawnZ > far) {
    const d = S.dist, roll = Math.random(), z = S.spawnZ;
    if (roll < 0.42) addEnemy('lantern', rnd(-LANE.x, LANE.x), rnd(LANE.y0, LANE.y1), z);
    else if (roll < 0.72) { const n = 1 + (d > 600 ? 1 : 0); for (let i = 0; i < n; i++) addEnemy('jelly', rnd(-LANE.x, LANE.x), rnd(LANE.y0 + 2, LANE.y1), z - i * 6); }
    else if (roll < 0.9 && d > 150) { const u = addEnemy('tentacle', rnd(-LANE.x + 2, LANE.x - 2), FLOOR, z); u.g.rotation.z = rnd(-0.2, 0.2); }
    else if (Math.random() < 0.6) S.ens.push(Object.assign(pickup(rnd(-LANE.x + 2, LANE.x - 2), rnd(LANE.y0 + 1, LANE.y1 - 1), z)));
    S.spawnZ -= Math.max(9, 24 - d / 120);
  }
  while (S.rockZ > far) { const side = Math.random() < 0.5 ? -1 : 1, u = addEnemy('rock', Math.random() < 0.7 ? side * rnd(LANE.x - 2, LANE.x + 10) : rnd(-LANE.x, LANE.x), FLOOR, S.rockZ); u.rock = true; S.rockZ -= rnd(14, 30); }
  if (S.dist >= S.eyeAt && !S.ens.some(e => e.kind === 'eye')) { const u = addEnemy('eye', 0, 0, S.z - 60); u.hold = 26; S.eyeAt += 1000; toast(t('深淵之眼出現了！')); }
}
function pickup(x, y, z) {
  const g = new T.Group(); g.position.set(x, y, z); scene.add(g);
  mesh(new T.TorusGeometry(0.8, 0.12, 8, 24), new T.MeshBasicMaterial({ color: '#7dffa0' }), 0, 0, 0, g);
  mesh(new T.BoxGeometry(0.7, 0.2, 0.2), new T.MeshBasicMaterial({ color: '#eaffef' }), 0, 0, 0, g); mesh(new T.BoxGeometry(0.2, 0.7, 0.2), new T.MeshBasicMaterial({ color: '#eaffef' }), 0, 0, 0, g);
  glow(M.glowCyan, 2.4, 0, 0, 0, g);
  return { kind: 'heal', g, x, y, z, r: 1.4, hp: Infinity, t: 0, mats: [] };
}
// 子彈、魚雷、敵人的光球
function shoot(from, dir, o) {
  const m = new T.Group(); m.position.copy(from); scene.add(m);
  if (o.kind === 'bolt') { mesh(along(new T.CylinderGeometry(0.06, 0.06, 1.4, 6)), M.flameCore, 0, 0, 0, m); m.lookAt(from.clone().add(dir)); glow(M.glowCyan, 0.9, 0, 0, 0, m); }
  else if (o.kind === 'torp') { const b = new T.Group(); m.add(b); mesh(along(new T.CylinderGeometry(0.16, 0.16, 1.2, 10)), M.dark, 0, 0, 0, b); mesh(new T.SphereGeometry(0.16, 10, 6), M.brass, 0, 0, -0.6, b); mesh(new T.SphereGeometry(0.06, 6, 4), M.red, 0, 0.14, -0.4, b); glow(M.glowWarm, 1.3, 0, 0, 0.7, b); o.body = b; }
  else { mesh(new T.SphereGeometry(0.42, 12, 8), new T.MeshBasicMaterial({ color: '#d58bff' }), 0, 0, 0, m); glow(M.glowPurple, 2.6, 0, 0, 0, m); }
  S.shots.push(Object.assign({ m, v: dir.clone(), life: 3 }, o));
}
function burst(p, col, n = 14, size = 1) {
  const mat = col === 'red' ? M.glowRed : col === 'purple' ? M.glowPurple : col === 'warm' ? M.glowWarm : M.glowCyan;
  for (let i = 0; i < n; i++) { const s = new T.Sprite(mat.clone()); s.position.copy(p); const k = rnd(0.4, 1.1) * size; s.scale.set(k, k, k); scene.add(s); S.fx.push({ m: s, v: new T.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(3, 9) * size), life: rnd(0.35, 0.7), max: 0.7, k }); }
}
function bubble(p) { const s = new T.Sprite(M.glowCyan.clone()); s.position.copy(p); s.scale.setScalar(0.25); scene.add(s); S.fx.push({ m: s, v: new T.Vector3(rnd(-0.3, 0.3), rnd(0.6, 1.4), rnd(0.2, 1)), life: 1.2, max: 1.2, k: 0.25, bub: true }); }
function hurtEnemy(u, d) {
  if (u.hp === Infinity || u.dead) return;
  u.hp -= d; u.hit = 0.12;
  if (u.hp <= 0) { u.dead = true; S.kills++; burst(u.g.position, u.kind === 'jelly' ? 'purple' : u.kind === 'eye' ? 'red' : 'warm', u.kind === 'eye' ? 40 : 16, u.kind === 'eye' ? 2.2 : 1); if (u.kind === 'eye') { S.hp = Math.min(S.max, S.hp + 40); toast(t('擊敗深淵之眼！船體修復 +40')); } }
}
function hurtSub(d) {
  if (S.inv > 0 || S.dead) return;
  S.hp -= d; S.inv = 0.6; S.shake = 0.5; burst(sub.position, 'red', 10, 0.8); flash();
  if (S.hp <= 0) { S.hp = 0; S.dead = true; burst(sub.position, 'warm', 50, 2.5); sub.visible = false; setTimeout(gameOver, 1200); }
}

// ── 每一幀 ───────────────────────────────────────────────────────────
const tmp = new T.Vector3(), tmp2 = new T.Vector3();
AD.tick = dt => {
  if (!on || !S) return;
  dt = Math.min(dt, 0.05); S.time += dt;
  const ud = sub.userData;
  if (!S.dead) {
    // 移動
    const ax = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0), ay = (KEYS.ArrowUp || KEYS.KeyW ? 1 : 0) - (KEYS.ArrowDown || KEYS.KeyS ? 1 : 0);
    if (ax || ay) { S.tx = clamp(S.tx + ax * 16 * dt, -LANE.x, LANE.x); S.ty = clamp(S.ty + ay * 12 * dt, LANE.y0, LANE.y1); }
    const px = S.x, py = S.y;
    S.x += (S.tx - S.x) * Math.min(1, dt * 3.2); S.y += (S.ty - S.y) * Math.min(1, dt * 3.2);
    S.vx = (S.x - px) / dt; S.vy = (S.y - py) / dt;
    S.spd = 16 + Math.min(20, S.dist / 90);
    S.z -= S.spd * dt; S.dist = -S.z;
    sub.position.set(S.x, S.y + Math.sin(S.time * 1.3) * 0.12, S.z);
    sub.rotation.z = clamp(-S.vx * 0.045, -0.5, 0.5); sub.rotation.x = clamp(S.vy * 0.04, -0.3, 0.3); sub.rotation.y = clamp(-S.vx * 0.012, -0.15, 0.15);
    S.torp = Math.max(0, S.torp - dt); S.inv = Math.max(0, S.inv - dt);
    if (KEYS.Space && S.torp <= 0) fireTorp();
    // 砲塔：自動瞄準最近的敵人
    for (const tu of ud.turrets) {
      const wp = tu.getWorldPosition(tmp);
      let best = null, bd = 70;
      for (const e of S.ens) { if (e.dead || e.kind === 'heal' || e.kind === 'rock') continue; const ez = e.g.position.z; if (ez > wp.z + 4) continue; const d = e.g.position.distanceTo(wp); if (d < bd) { bd = d; best = e; } }
      const yaw = tu.userData.yaw, gun = tu.userData.gun;
      if (best) {
        const aim = best.g.position.clone(); if (best.kind === 'tentacle') aim.y = Math.min(S.y, FLOOR + 10);
        const local = sub.worldToLocal(aim.clone()).sub(tu.position);
        const want = Math.atan2(-local.x, -local.z), pitch = clamp(Math.atan2(local.y, Math.hypot(local.x, local.z)), -0.4, 0.7);
        yaw.rotation.y += (want - yaw.rotation.y) * Math.min(1, dt * 8); gun.rotation.x += (pitch - gun.rotation.x) * Math.min(1, dt * 8);
        tu.userData.cd -= dt;
        if (tu.userData.cd <= 0 && Math.abs(want - yaw.rotation.y) < 0.35) {
          tu.userData.cd = tu.userData.big ? 0.42 : 0.2;
          const mz = gun.localToWorld(tu.userData.muzzle.clone()), dir = aim.clone().sub(mz).normalize();
          shoot(mz, dir.multiplyScalar(110), { kind: 'bolt', dmg: tu.userData.big ? 14 : 6, life: 0.9 });
          burst(mz, 'cyan', 2, 0.4);
        }
      } else { yaw.rotation.y *= 1 - Math.min(1, dt * 2); gun.rotation.x *= 1 - Math.min(1, dt * 2); }
    }
  }
  // 引擎火焰、螺旋槳、燈號
  ud.prop.rotation.z += dt * 14;
  for (const f of ud.flames) { const k = 0.85 + Math.sin(S.time * 40 + f.f.id) * 0.1 + Math.random() * 0.12; f.f.scale.set(1, k, 1); f.f2.scale.set(1, k * 1.1, 1); }
  ud.beacon.visible = Math.sin(S.time * 5) > 0;
  ud.tubeCaps.forEach((c, i) => { c.visible = S.torp <= 0 || i < 6 * (1 - S.torp / 2.5); });
  if (Math.random() < dt * 14 && !S.dead) bubble(tmp.set(S.x + rnd(-2.4, 2.4), S.y - 0.5, S.z + 8.5));
  spawnAhead();
  // 敵人
  for (const e of S.ens) {
    e.t += dt; const p = e.g.position;
    if (e.kind === 'lantern') { const tx = S.x - p.x, ty = S.y - p.y; if (p.z < S.z - 8) { p.x += clamp(tx, -1, 1) * 3.2 * dt; p.y += clamp(ty, -1, 1) * 2.4 * dt; } p.z += 6 * dt; e.g.rotation.z = Math.sin(e.t * 3) * 0.1; e.g.rotation.y = Math.sin(e.t * 2) * 0.15; }
    else if (e.kind === 'jelly') { p.y += Math.sin(e.t * 1.6) * dt * 1.4; e.g.scale.y = 1 + Math.sin(e.t * 3.2) * 0.1; e.tent.forEach((tg, i) => { tg.rotation.x = Math.sin(e.t * 2 + i) * 0.35; tg.rotation.z = Math.cos(e.t * 1.7 + i) * 0.3; }); }
    else if (e.kind === 'tentacle') { e.segs.forEach((s, i) => { s.rotation.z = Math.sin(e.t * 1.4 + i * 0.5) * 0.17; s.rotation.x = Math.cos(e.t * 1.1 + i * 0.4) * 0.08; }); }
    else if (e.kind === 'eye') {
      if (e.hold > 0) { e.hold -= dt; p.z += (S.z - 42 - p.z) * Math.min(1, dt * 1.5); p.x += (S.x * 0.6 - p.x) * dt * 0.6; p.y += (Math.sin(e.t * 0.7) * 3 - p.y) * dt; }
      e.iris.lookAt(sub.position); e.iris.position.copy(tmp2.copy(sub.position).sub(p).normalize().multiplyScalar(3.0)); e.iris.position.z = Math.max(1.5, e.iris.position.z);
      e.arms.forEach((arm, j) => arm.forEach((s, i) => { s.rotation.z = Math.sin(e.t * 1.6 + i * 0.6 + j) * 0.25; }));
      e.fireT -= dt; if (e.fireT <= 0 && !S.dead && e.hold > 0) { e.fireT = 1.3; for (let k = -1; k <= 1; k++) { const from = p.clone().add(new T.Vector3(0, 0, 3)); const dir = tmp2.copy(sub.position).add(new T.Vector3(k * 3, 0, -8)).sub(from).normalize(); shoot(from, dir.multiplyScalar(26), { kind: 'orb', dmg: 12, life: 4, enemy: true }); } }
    } else if (e.kind === 'heal') { e.g.rotation.y += dt * 2; e.g.rotation.x += dt; }
    if (e.hit > 0) { e.hit -= dt; for (const m of e.mats) if (m.emissive) m.emissiveIntensity = 2.5; } else for (const m of e.mats) if (m.emissive) m.emissiveIntensity = e.kind === 'jelly' ? 0.7 : 0.35;
    // 撞到潛艇（潛艇用三顆球：船頭、中間、船尾）
    if (!S.dead && !e.dead) {
      for (const oz of [-5, 0, 5]) {
        tmp.set(S.x, S.y, S.z + oz);
        let d;
        if (e.kind === 'tentacle') { d = Infinity; for (const s of e.segs) { const w = s.getWorldPosition(tmp2); d = Math.min(d, w.distanceTo(tmp)); } }
        else if (e.kind === 'rock') { const dy = clamp(tmp.y, FLOOR, FLOOR + e.h); d = Math.hypot(tmp.x - p.x, tmp.y - dy, tmp.z - p.z); }
        else d = p.distanceTo(tmp);
        if (d < e.r + 1.5) {
          if (e.kind === 'heal') { e.dead = true; S.hp = Math.min(S.max, S.hp + 25); burst(p, 'cyan', 16); toast(t('修理氣泡：船體 +25')); }
          else { hurtSub(KINDS[e.kind].dmg); if (e.kind === 'lantern' || e.kind === 'jelly') hurtEnemy(e, 999); else if (e.kind === 'rock' || e.kind === 'tentacle') { S.tx += (S.x - p.x > 0 ? 1 : -1) * 4; } }
          break;
        }
      }
    }
  }
  // 子彈
  for (const b of S.shots) {
    b.life -= dt;
    if (b.kind === 'torp') { // 追蹤魚雷
      if (!b.tg || b.tg.dead) b.tg = nearestEnemy(b.m.position, 90);
      if (b.tg) { const want = tmp.copy(b.tg.g.position).sub(b.m.position).normalize().multiplyScalar(48); b.v.lerp(want, Math.min(1, dt * 3)); }
      b.m.lookAt(tmp2.copy(b.m.position).add(b.v)); b.body.rotation.z += dt * 10;
      if (Math.random() < dt * 30) bubble(b.m.position.clone().sub(tmp.copy(b.v).normalize().multiplyScalar(0.8)));
    }
    b.m.position.addScaledVector(b.v, dt);
    if (b.enemy) { if (!S.dead && b.m.position.distanceTo(tmp.set(S.x, S.y, S.z)) < 2.4) { hurtSub(b.dmg); b.life = 0; } continue; }
    for (const e of S.ens) {
      if (e.dead || e.kind === 'heal') continue;
      const p = e.g.position; let d;
      if (e.kind === 'tentacle') { d = Infinity; for (const s of e.segs) d = Math.min(d, s.getWorldPosition(tmp2).distanceTo(b.m.position)); }
      else if (e.kind === 'rock') { const dy = clamp(b.m.position.y, FLOOR, FLOOR + e.h); d = Math.hypot(b.m.position.x - p.x, b.m.position.y - dy, b.m.position.z - p.z); }
      else d = p.distanceTo(b.m.position);
      if (d < e.r + (b.kind === 'torp' ? 0.8 : 0.3)) {
        b.life = 0;
        if (b.kind === 'torp') { burst(b.m.position, 'warm', 30, 1.8); for (const o of S.ens) if (!o.dead && o.g.position.distanceTo(b.m.position) < 8 + o.r) hurtEnemy(o, 130); S.shake = Math.max(S.shake, 0.25); }
        else { hurtEnemy(e, b.dmg); burst(b.m.position, 'cyan', 3, 0.5); }
        break;
      }
    }
  }
  S.shots = S.shots.filter(b => { if (b.life > 0) return true; scene.remove(b.m); return false; });
  S.ens = S.ens.filter(e => { if (e.dead || e.g.position.z > S.z + 18) { scene.remove(e.g); return false; } return true; });
  for (const f of S.fx) { f.life -= dt; f.m.position.addScaledVector(f.v, dt); if (!f.bub) f.v.multiplyScalar(1 - dt * 3); const k = f.k * (f.bub ? 1 : 0.5 + f.life / f.max); f.m.scale.set(k, k, k); f.m.material.opacity = Math.min(1, f.life / f.max * 2); }
  S.fx = S.fx.filter(f => { if (f.life > 0) return true; scene.remove(f.m); f.m.material.dispose(); return false; });
  // 海底、海雪、鏡頭
  floor.position.z = Math.round(S.z / 20) * 20 - 100; floor.position.x = Math.round(S.x / 20) * 20;
  const sp = snow.geometry.attributes.position;
  for (let i = 0; i < sp.count; i++) { let z = sp.getZ(i); if (z > S.z + 20) sp.setZ(i, z - 130); let y = sp.getY(i) - dt * 0.4; if (y < FLOOR) y = 14; sp.setY(i, y); }
  sp.needsUpdate = true; snow.position.x = Math.round(S.x / 10) * 10;
  const shake = S.shake > 0 ? (S.shake -= dt, S.shake) : 0;
  const narrow = innerWidth < innerHeight; // 手機直式：再拉遠一點
  cam.position.set(S.x * 0.8 + rnd(-shake, shake), S.y + (narrow ? 9.5 : 6.9) + rnd(-shake, shake), S.z + (narrow ? 28 : 20.5));
  cam.lookAt(S.x * 0.9, S.y - 0.5, S.z - 22);
  R.render(scene, cam);
  hudTick();
};
function nearestEnemy(p, max) { let best = null, bd = max; for (const e of S.ens) { if (e.dead || e.kind === 'heal' || e.kind === 'rock' || e.g.position.z > p.z + 2) continue; const d = e.g.position.distanceTo(p); if (d < bd) { bd = d; best = e; } } return best; }
function fireTorp() {
  if (S.torp > 0 || S.dead) return; S.torp = 2.5;
  for (const sx of [-0.25, 0.25]) { const from = new T.Vector3(S.x + sx, S.y + 1.1, S.z + 3.6); shoot(from, new T.Vector3(sx * 4, 6, -30), { kind: 'torp', life: 4, tg: nearestEnemy(from, 90) }); }
}

// ── 介面 ─────────────────────────────────────────────────────────────
let hudEls = {};
function buildUI() {
  root = document.createElement('div'); root.id = 'abyssDive';
  root.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#03111a;touch-action:none;user-select:none;-webkit-user-select:none;';
  R = new T.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(innerWidth, innerHeight);
  R.useLegacyLights = true; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.outputColorSpace = T.SRGBColorSpace;
  R.domElement.style.cssText = 'display:block;width:100%;height:100%';
  root.appendChild(R.domElement);
  ui = document.createElement('div'); ui.style.cssText = 'position:absolute;inset:0;pointer-events:none;font-family:inherit;color:#e8fbff;text-shadow:0 1px 3px #000';
  ui.innerHTML = `
    <div style="position:absolute;left:14px;top:12px;font-size:14px;line-height:1.5">
      <div style="font-size:12px;opacity:.75">⚓ ${t('鸚鵡螺號 II・深淵下潛（實驗版）')}</div>
      <div><b data-ad="dist" style="font-size:26px">0</b> m</div>
      <div style="font-size:12px;opacity:.85">${t('深度')} <span data-ad="depth">0</span> m　${t('最佳紀錄')} <span data-ad="best">0</span> m　💀 <span data-ad="kills">0</span></div>
      <div style="margin-top:6px;width:200px;height:12px;border:2px solid #9ad;border-radius:7px;background:#0b2330;overflow:hidden"><i data-ad="hp" style="display:block;height:100%;width:100%;background:linear-gradient(90deg,#3ff3e2,#7dffa0)"></i></div>
    </div>
    <button data-ad="exit" style="pointer-events:auto;position:absolute;right:12px;top:12px" class="btn sm">⬆ ${t('結束下潛')}</button>
    <button data-ad="torp" style="pointer-events:auto;position:absolute;right:18px;bottom:22px;width:84px;height:84px;border-radius:50%;font-size:30px;border:3px solid #ffd27a;background:rgba(40,25,5,.7);color:#fff">🚀<small data-ad="tcd" style="display:block;font-size:11px"></small></button>
    <div data-ad="tip" style="position:absolute;left:50%;bottom:18px;transform:translateX(-50%);max-width:calc(100% - 230px);min-width:150px;font-size:12px;opacity:.8;text-align:center">${t('WASD／方向鍵移動　空白鍵發射魚雷　手機：在畫面上拖曳')}</div>
    <div data-ad="toast" style="position:absolute;left:50%;top:22%;transform:translateX(-50%);font-size:18px;font-weight:bold;opacity:0;transition:opacity .3s"></div>
    <div data-ad="flash" style="position:absolute;inset:0;background:radial-gradient(transparent 55%,rgba(255,40,60,.55));opacity:0;transition:opacity .25s"></div>
    <div data-ad="over" style="pointer-events:auto;position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,8,14,.6)"></div>`;
  root.appendChild(ui);
  ui.querySelectorAll('[data-ad]').forEach(el => { hudEls[el.dataset.ad] = el; });
  hudEls.exit.onclick = () => AD.stop();
  hudEls.torp.onpointerdown = e => { e.stopPropagation(); fireTorp(); };
  // 手機／滑鼠拖曳：拖多少，潛艇就往那邊移多少
  let drag = null;
  R.domElement.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, tx: S.tx, ty: S.ty }; R.domElement.setPointerCapture(e.pointerId); });
  R.domElement.addEventListener('pointermove', e => { if (!drag || !S) return; const k = 34 / Math.min(innerWidth, innerHeight); S.tx = clamp(drag.tx + (e.clientX - drag.x) * k, -LANE.x, LANE.x); S.ty = clamp(drag.ty - (e.clientY - drag.y) * k, LANE.y0, LANE.y1); });
  R.domElement.addEventListener('pointerup', () => { drag = null; });
  addEventListener('resize', () => { if (!R) return; R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
  const key = down => e => { if (!on) return; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyE', 'KeyM'].includes(e.code)) { KEYS[e.code] = down; e.preventDefault(); e.stopImmediatePropagation(); } if (down && e.code === 'Escape') AD.stop(); };
  addEventListener('keydown', key(true), true); addEventListener('keyup', key(false), true);
  document.body.appendChild(root);
}
let toastT = 0;
function toast(s) { hudEls.toast.textContent = s; hudEls.toast.style.opacity = 1; toastT = 2.2; }
function flash() { hudEls.flash.style.opacity = 1; setTimeout(() => { if (hudEls.flash) hudEls.flash.style.opacity = 0; }, 180); }
const best = () => (G.S.abyss && G.S.abyss.best) || 0;
function hudTick() {
  hudEls.dist.textContent = Math.floor(S.dist); hudEls.depth.textContent = Math.floor(320 + S.dist * 0.6); hudEls.best.textContent = Math.max(best(), Math.floor(S.dist)); hudEls.kills.textContent = S.kills;
  hudEls.hp.style.width = (S.hp / S.max * 100) + '%';
  hudEls.tcd.textContent = S.torp > 0 ? S.torp.toFixed(1) + 's' : t('魚雷');
  hudEls.torp.style.opacity = S.torp > 0 ? 0.55 : 1;
  if (toastT > 0) { toastT -= 1 / 60; if (toastT <= 0) hudEls.toast.style.opacity = 0; }
}
function gameOver() {
  const d = Math.floor(S.dist), A = (G.S.abyss ||= {}), rec = d > (A.best || 0);
  if (rec) A.best = d; A.runs = (A.runs || 0) + 1; G.game.save();
  hudEls.over.style.display = 'flex';
  hudEls.over.innerHTML = `<div class="modal" style="position:static;max-width:320px;text-align:center"><h2>💥 ${t('船體損毀')}</h2>
    <p>${t('這次下潛了 {d} 公尺', { d })}${rec ? '　🏆 ' + t('新紀錄！') : ''}</p><p class="dim small">${t('最佳紀錄')} ${A.best} m　💀 ${S.kills}</p>
    <div class="mbtns"><button class="btn" data-ad2="exit">⬆ ${t('回到鸚鵡螺號')}</button><button class="btn gold" data-ad2="again">🌊 ${t('再下潛一次')}</button></div></div>`;
  hudEls.over.querySelector('[data-ad2="exit"]').onclick = () => AD.stop();
  hudEls.over.querySelector('[data-ad2="again"]').onclick = () => { hudEls.over.style.display = 'none'; sub.visible = true; reset(); };
}
AD.start = () => {
  if (on) return;
  if (!built) { buildScene(); buildUI(); }
  G.UI.closeModal(); reset(); sub.visible = true; hudEls.over.style.display = 'none';
  root.style.display = 'block'; on = true; for (const k in KEYS) KEYS[k] = false;
  if (G.BGM && G.BGM.stop) try { G.BGM.stop(); } catch (e) { /* 沒有就算了 */ }
  toast(t('鸚鵡螺號 II，開始下潛！'));
};
AD.stop = () => {
  if (!on) return;
  if (S && !S.dead && S.dist > best()) { (G.S.abyss ||= {}).best = Math.floor(S.dist); G.game.save(); }
  on = false; root.style.display = 'none';
  if (G.BGM && G.BGM.play) try { G.BGM.play(); } catch (e) { /* 沒有就算了 */ }
};
// 實驗版專用：預覽網址是另一個網域、存檔不共用，網址加 ?dive=1 直接開始下潛
if (/[?&]dive\b/.test(location.search)) addEventListener('load', () => setTimeout(() => { if (G.S && G.UI) AD.start(); }, 1800));
AD._debug = () => S;
AD._view = () => ({ scene, cam, R, sub }); // 測試用：拍潛艇特寫
})();
