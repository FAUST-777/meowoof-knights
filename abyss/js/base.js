// 第 124 輪：吸貓嚕狗店長的「深海島嶼」——在深淵中間的大島上蓋海洋研究實驗室＋防禦工事（照格子擺放、用金幣建造／拆除）
//   流程：建設模式擺好建築 → 按「完成」→ 海盜 ×N 強制來襲
//     打贏：開始正常營業（這次蓋的算數），下次海盜每「現實世界 8 小時」來一次，一次比一次強（第 x 波）
//     實驗室被打爆：剛剛蓋的全部拆掉、花的錢賠光，要重來
//   挑釁＝馬上叫下一波來打；繳保護費＝時間到直接扣錢、不打
//   時間到了只要一進島，就直接開打，打完才能進建設模式
//   9 種建築：飛彈砲台／主砲砲台（弱中強）、無人艇工廠、水雷工廠、艦隊工廠（鸚鵡螺-量產機）、天然氣開採場（離線拿罐罐）、
//            傭兵碉堡（機殼99課）、防禦機器人工廠（雙逆足機器人）、防禦工事研究院（全部建築 HP／防禦）
//   dive.js 把需要的東西（場景、怪物、子彈、飛彈）用 C 傳進來；這個檔案只管島上的事
export const RAID_MS = 8 * 3600 * 1000;
const CELL = 6, ISLE_R = 40, TOP = 1.2, GRID = 6, LAB_R = 1; // 格子 6 公尺；島半徑 40；中間 3×3 是實驗室
export const TYPES = {
  msl:   { n: '飛彈砲台', icon: '🚀', tiers: [{ cost: 8000, hp: 1300, dmg: 70, rng: 55, cd: 2.4, k: 2 }, { cost: 20000, hp: 2200, dmg: 120, rng: 65, cd: 2.2, k: 3 }, { cost: 45000, hp: 3400, dmg: 190, rng: 75, cd: 2, k: 4 }], desc: '發射飛彈，射程遠' },
  gun:   { n: '主砲砲台', icon: '💥', tiers: [{ cost: 7000, hp: 1500, dmg: 130, rng: 45, cd: 1.8, k: 1 }, { cost: 18000, hp: 2600, dmg: 230, rng: 50, cd: 1.6, k: 2 }, { cost: 40000, hp: 4000, dmg: 380, rng: 56, cd: 1.4, k: 3 }], desc: '單發高傷害，射程中等' },
  drone: { n: '無人艇工廠', icon: '🛸', cost: 30000, hp: 2200, desc: '最多 3 艘無人艇；每艘每 5 秒為一名友方單位恢復 12% HP，不限距離' },
  mine:  { n: '水雷工廠', icon: '💣', cost: 22000, hp: 1800, desc: '在島外環布水雷（最多 8 顆；布置圈向外擴大 15 公尺）' },
  fleet: { n: '艦隊工廠', icon: '⚓', cost: 60000, hp: 3000, desc: '建造鸚鵡螺－量產機；複製本船全部武裝與移速，固定鯨魚堡壘被動與三項主動技能' },
  gas:   { n: '天然氣開採場', icon: '⛽', cost: 25000, hp: 1600, desc: '不在線上也會產生罐罐（每小時 3 罐，最多存 24 小時）' },
  merc:  { n: '傭兵碉堡', icon: '🚓', cost: 40000, hp: 3600, desc: '召喚機殼99課的兩位隊員一起守島' },
  lab:   { n: '防禦工事研究院', icon: '🔬', cost: 35000, hp: 1800, desc: '全部建築 HP +25%、防禦 +8%（最多 3 座有效；建築沒有閃避）' },
};
export const ORDER = ['msl', 'gun', 'drone', 'mine', 'fleet', 'gas', 'merc', 'lab']; // 第 125 輪：拿掉防禦機器人工廠
const SQUAD = ['motoko', 'batou', 'togusa', 'saito', 'paz', 'boma', 'ishikawa'];
const TIER_N = ['弱', '中', '強'];
export const costOf = b => TYPES[b.type].tiers ? TYPES[b.type].tiers[b.tier || 0].cost : TYPES[b.type].cost;
const specOf = b => TYPES[b.type].tiers ? TYPES[b.type].tiers[b.tier || 0] : TYPES[b.type];
export const fee = wave => 5000 + wave * 2500;          // 保護費
export const waveInfo = wave => ({ n: Math.min(16, 3 + Math.floor(wave * 1.5)), k: 1 + (wave - 1) * 0.45, ghost: Math.min(4, Math.floor((wave - 1) / 2)) });
export const GAS_RATE = 3, GAS_MAX_H = 24;

export function baseState(A) {
  const B = A.base || (A.base = {});
  { // 第 125 輪：防禦機器人工廠拿掉了 → 已經蓋的全額退錢
    const rb = (B.built || []).filter(b => b && b.type === 'robot').length;
    if (rb) { window.G.S.gold += rb * 50000; B.spent = Math.max(0, (B.spent || 0) - (B.built || []).filter(b => b && b.type === 'robot' && !(B.saved || []).some(x => x.type === 'robot' && x.gx === b.gx && x.gz === b.gz)).length * 50000); setTimeout(() => window.G.UI.toast('🤖 ' + window.G.t('防禦機器人工廠拿掉了，退回 💰{g}', { g: (rb * 50000).toLocaleString() })), 800); }
  }
  B.built = Array.isArray(B.built) ? B.built.filter(b => b && TYPES[b.type]) : [];
  B.saved = Array.isArray(B.saved) ? B.saved.filter(b => b && TYPES[b.type]) : [];
  B.status = B.status === 'open' ? 'open' : 'build';
  B.wave = Math.max(1, B.wave | 0 || 1); B.spent = B.spent || 0; B.protect = !!B.protect;
  if (!B.gasT) B.gasT = Date.now();
  return B;
}
export const gasFields = B => B.saved.filter(b => b.type === 'gas').length;
export const pending = B => JSON.stringify(B.built.map(k)) !== JSON.stringify(B.saved.map(k));
const k = b => b.type + ':' + (b.tier || 0) + '@' + b.gx + ',' + b.gz;
export const cellOk = (gx, gz) => Math.abs(gx) <= GRID && Math.abs(gz) <= GRID && Math.hypot(gx * CELL, gz * CELL) <= ISLE_R - 6 && !(Math.abs(gx) <= LAB_R && Math.abs(gz) <= LAB_R);

export function createBase(C) {
  const { T, scene, t, fmt } = C, G = window.G;
  let A = null, B = null, on = false, mode = 'build', place = { type: 'msl', tier: 0 }, tool = 'place', root = null, panelT = 0;
  let isle = null, gridMesh = null, hover = null;
  const blds = [], allies = [], mines = [];
  let lab = null, battle = null;
  const M = c => new T.MeshStandardMaterial({ color: c, roughness: .75, metalness: .25 });
  const E = (c, i = 1.4) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i });
  const add = (g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
  const box = (g, w, h, d, c, x, y, z) => add(g, new T.BoxGeometry(w, h, d), typeof c === 'string' ? M(c) : c, x, y + h / 2, z);
  const cyl = (g, r0, r1, h, c, x, y, z, seg = 12) => add(g, new T.CylinderGeometry(r0, r1, h, seg), typeof c === 'string' ? M(c) : c, x, y + h / 2, z);
  const tube = (g, a, b, r, c) => { const from = new T.Vector3(...a), to = new T.Vector3(...b), v = to.clone().sub(from); const m = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), 8), typeof c === 'string' ? M(c) : c); m.position.copy(from).lerp(to, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); g.add(m); return m; };
  const cellPos = (gx, gz) => ({ x: gx * CELL, z: gz * CELL });

  // ── 島 ──────────────────────────────────────────────────────────
  function sandTex() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#c9b98a'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) { g.fillStyle = ['#b8a877', '#d8c99a', '#a99a6b', '#8fa37a'][i % 4]; g.fillRect((i * 53) % 128, (i * 97 + (i >> 3)) % 128, 2, 2); }
    const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(10, 10); tx.colorSpace = T.SRGBColorSpace; return tx;
  }
  function buildIsle() {
    isle = new T.Group();
    // 岩土改為層理明顯的倒三角島錐，保留上方建造平台的原尺寸。
    const layers = [
      { y: TOP - 1.2, r: ISLE_R + .4, c: '#59645e' },
      { y: TOP - 5.5, r: ISLE_R - 4, c: '#485653' },
      { y: TOP - 12, r: ISLE_R - 12, c: '#35494a' },
      { y: TOP - 20, r: ISLE_R - 22, c: '#293c42' },
      { y: TOP - 28, r: 3.2, c: '#202f39' },
      { y: TOP - 31, r: .18, c: '#17252f' },
    ];
    for (let i = 0; i < layers.length - 1; i++) {
      const a = layers[i], b = layers[i + 1];
      add(isle, new T.CylinderGeometry(a.r, b.r, a.y - b.y, 48, 1, false), M(a.c), 0, (a.y + b.y) / 2, 0);
      add(isle, new T.TorusGeometry(a.r + .12, i < 2 ? .38 : .26, 6, 56), M(i % 2 ? '#79806d' : '#987a56'), 0, a.y - .08, 0, Math.PI / 2);
    }
    add(isle, new T.CylinderGeometry(ISLE_R + .2, ISLE_R + .2, .3, 48), new T.MeshStandardMaterial({ map: sandTex(), roughness: .95 }), 0, TOP - .15, 0); // 沙地
    // 火山岩露頭、金屬加固箍與鉚釘沿島緣分布，將人工基地嵌入天然岩層。
    for (let i = 0; i < 34; i++) {
      const a = i / 34 * Math.PI * 2 + (i % 3) * .1, r = ISLE_R - .6 + (i % 4), y = TOP - 1.4 - (i % 4) * .8;
      const rk = add(isle, new T.DodecahedronGeometry(1.7 + (i % 5) * .55, 0), M(i % 2 ? '#56656a' : '#3f4d52'), Math.cos(a) * r, y, Math.sin(a) * r);
      rk.scale.set(.85 + (i % 3) * .15, .6 + (i % 4) * .18, 1.05);
      rk.rotation.set((i % 5) * .13, a, (i % 4) * .11);
      const bolt = add(isle, new T.SphereGeometry(.25, 8, 6), M('#c39251'), Math.cos(a) * (ISLE_R - 1), TOP - 1, Math.sin(a) * (ISLE_R - 1));
      bolt.scale.set(1.35, .75, 1.35);
    }
    // 島緣與水下岩壁長出成簇珊瑚；亮色枝體、珠光端點和散落藤壺增加近景層次。
    const reef = ['#ff7a9a', '#ffb74d', '#9575cd', '#4dd0e1', '#68d6a0'];
    for (let i = 0; i < 25; i++) {
      const a = i / 25 * Math.PI * 2 + .17, r = ISLE_R - 2 + (i % 3) * 1.2;
      const root = new T.Group(); root.position.set(Math.cos(a) * r, TOP - 1.2 - (i % 4) * 1.1, Math.sin(a) * r); root.rotation.y = -a; isle.add(root);
      const color = reef[i % reef.length], coralM = M(color), pearl = E(color, .48), branchCount = 4 + i % 4;
      for (let j = 0; j < branchCount; j++) {
        const side = (j - (branchCount - 1) / 2) * .36, h = 1.8 + ((i * 7 + j * 3) % 6) * .42;
        tube(root, [0, 0, 0], [side, h, .14 * (j % 2 ? 1 : -1)], .12 + (j % 2) * .035, coralM);
        add(root, new T.SphereGeometry(.19, 8, 6), pearl, side, h, .14 * (j % 2 ? 1 : -1));
      }
      for (let j = 0; j < 3; j++) {
        const shell = add(root, new T.DodecahedronGeometry(.36 + .12 * j, 0), M(j % 2 ? '#d3b77b' : '#627b79'), (j - 1) * .55, .18, .34);
        shell.scale.y = .65;
      }
    }
    // 垂掛的珊瑚與海綿沿倒錐下半段錯落生長，強化俯視和遠景輪廓。
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2, y = TOP - 8 - (i % 5) * 3.2, r = ISLE_R - 8 - (i % 5) * 5.4;
      const x = Math.cos(a) * r, z = Math.sin(a) * r, c = reef[(i + 2) % reef.length];
      for (let j = 0; j < 3; j++) {
        const h = 1.3 + ((i + j) % 4) * .55, dx = (j - 1) * .35;
        tube(isle, [x, y, z], [x + dx, y - h, z + .3], .11, c);
        add(isle, new T.SphereGeometry(.17, 7, 5), E(c, .55), x + dx, y - h, z + .3);
      }
    }
    // 碼頭：在島的下方（靠鏡頭那一邊）
    box(isle, 6, .5, 9, '#7a5a3a', 0, TOP - .4, -ISLE_R - 3);
    scene.add(isle);
    // 格子線
    const pts = [];
    for (let gx = -GRID; gx <= GRID; gx++) for (let gz = -GRID; gz <= GRID; gz++) {
      if (!cellOk(gx, gz)) continue; const { x, z } = cellPos(gx, gz), h = CELL / 2 - .25;
      pts.push(x - h, 0, z - h, x + h, 0, z - h, x + h, 0, z - h, x + h, 0, z + h, x + h, 0, z + h, x - h, 0, z + h, x - h, 0, z + h, x - h, 0, z - h);
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    gridMesh = new T.LineSegments(geo, new T.LineBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: .45 })); gridMesh.position.y = TOP + .06; scene.add(gridMesh);
    hover = new T.Mesh(new T.PlaneGeometry(CELL - .5, CELL - .5), new T.MeshBasicMaterial({ color: 0x7dff9a, transparent: true, opacity: .35, depthWrite: false }));
    hover.rotation.x = -Math.PI / 2; hover.position.y = TOP + .08; hover.visible = false; scene.add(hover);
  }

  // ── 建築模型 ────────────────────────────────────────────────────
  const TIER_C = ['#68624e', '#95613a', '#38333a'], TIER_E = ['#78d9e2', '#ffd06a', '#ff6670'];
  function steampunkTrim(g, type) {
    const lab = type === 'mainLab', half = lab ? 7.9 : type === 'msl' || type === 'gun' ? 2.65 : 2.85;
    const h = lab ? 7.5 : type === 'gas' || type === 'fleet' ? 4.2 : 3.2;
    const brass = M('#bd9259'), dark = M('#343c40'), blue = E('#6de7e2', .75), amber = E('#ffb84c', .7);
    // 外露的銅管、接頭、卡箍與角落鉚釘，統一九款建築的蒸汽機械語彙。
    for (const s of [-1, 1]) {
      const x = s * (half - .32);
      tube(g, [x, .3, -half + .28], [x, h, -half + .28], lab ? .24 : .14, brass);
      for (const y of lab ? [1.1, 4.1, 7.2] : [1, h - .45]) {
        const band = add(g, new T.TorusGeometry(lab ? .28 : .18, .075, 5, 10), dark, x, y, -half + .28, Math.PI / 2);
        band.scale.set(1, 1, 1.5);
      }
      for (const z of [-half + .3, half - .3]) {
        const bolt = add(g, new T.SphereGeometry(.16, 8, 6), brass, x, .3, z);
        bolt.scale.set(1.2, .72, 1.2);
      }
    }
    if (lab) {
      // 研究院的環形觀測窗、分段裝甲與艙外冷光標記。
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2, x = Math.cos(a) * 7.04, z = Math.sin(a) * 7.04;
        add(g, new T.TorusGeometry(.58, .13, 7, 16), brass, x, 2.45, z, Math.PI / 2, -a);
        add(g, new T.SphereGeometry(.45, 10, 7), blue, x * 1.003, 2.45, z * 1.003);
        for (let j = 0; j < 4; j++) add(g, new T.SphereGeometry(.075, 6, 5), dark, x + Math.cos(a) * .45, 2.45 + (j - 1.5) * .14, z + Math.sin(a) * .45);
      }
      for (const y of [1.35, 3.55, 5.65]) add(g, new T.TorusGeometry(7.08, .105, 6, 48), brass, 0, y, 0, Math.PI / 2);
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, x = Math.cos(a) * 7.3, z = Math.sin(a) * 7.3;
        add(g, new T.SphereGeometry(.17, 8, 6), i % 2 ? blue : amber, x, 4.45, z);
      }
      // 實驗室外側壓力錶與雙層散熱格柵。
      const gauge = add(g, new T.TorusGeometry(.72, .13, 7, 20), brass, 7.4, 6.1, 1.7, 0, Math.PI / 2);
      add(g, new T.CircleGeometry(.58, 16), M('#d9dfd3'), 7.4, 6.1, 1.72, 0, Math.PI / 2);
      tube(g, [7.42, 5.75, 1.76], [7.42, 6.45, 1.76], .045, dark);
      gauge.userData.gauge = 1;
      for (let i = 0; i < 5; i++) box(g, 2.4, .12, .18, dark, -3.4 + i * .62, 5.3, -7.05);
      return;
    }
    if (type !== 'msl' && type !== 'gun') {
      const frameH = type === 'gas' || type === 'fleet' ? 6.7 : 4.4;
      // 外骨架以四根銅合金柱和雙層橫樑包住設備，保留格子內佔地。
      for (const x of [-2.45, 2.45]) for (const z of [-2.45, 2.45]) {
        tube(g, [x * .82, .22, z * .82], [x, frameH, z], .13, brass);
        for (const y of [1.05, frameH * .52, frameH - .22]) {
          const ring = add(g, new T.TorusGeometry(.19, .065, 5, 10), dark, x, y, z, Math.PI / 2);
          ring.scale.z = 1.45;
        }
        add(g, new T.SphereGeometry(.16, 7, 5), amber, x, .24, z);
      }
      for (const y of [1.1, frameH - .18]) {
        for (const s of [-1, 1]) {
          tube(g, [-2.45, y, s * 2.45], [2.45, y, s * 2.45], .09, dark);
          tube(g, [s * 2.45, y, -2.45], [s * 2.45, y, 2.45], .09, dark);
        }
      }
      // 可讀的維修面板：黃銅邊框、色帶和三枚不同狀態燈。
      box(g, 1.6, .72, .12, '#28353a', 0, frameH * .68, 2.53);
      for (let i = 0; i < 3; i++) {
        box(g, .36, .09, .15, i === 1 ? '#c7914f' : '#3b4647', (i - 1) * .43, frameH * .72, 2.62);
        add(g, new T.SphereGeometry(.11, 7, 5), [blue, amber, E('#ff7291', .8)][i], (i - 1) * .43, frameH * .82, 2.64);
      }
    }
    // 建築正面的小型舷窗、保護框、壓力錶和狀態燈。
    const w = type === 'msl' || type === 'gun' ? .42 : .48;
    for (const x of [-1.55, 1.55]) {
      add(g, new T.TorusGeometry(w, .1, 6, 14), brass, x, 1.65, half, 0, 0, 0);
      add(g, new T.SphereGeometry(w * .72, 9, 7), blue, x, 1.65, half + .025);
      for (let i = 0; i < 4; i++) add(g, new T.SphereGeometry(.07, 6, 5), dark, x + (i % 2 ? 1 : -1) * .3, 1.65 + (i < 2 ? .3 : -.3), half + .05);
    }
    const gauge = add(g, new T.TorusGeometry(.48, .11, 6, 16), brass, 0, h, half + .05);
    add(g, new T.CircleGeometry(.36, 12), M('#d8ddd1'), 0, h, half + .065);
    tube(g, [-.22, h - .15, half + .09], [.15, h + .12, half + .09], .035, dark);
    gauge.userData.gauge = 1;
    for (let i = 0; i < 3; i++) {
      box(g, .62, .12, .16, dark, (i - 1) * .78, .62, half + .03);
      add(g, new T.SphereGeometry(.12, 7, 5), i === 1 ? amber : blue, (i - 1) * .78, .7, half + .15);
    }
    // 分層護板與排氣短管，依建築類型調整位置避開原有主要結構。
    for (const y of [.34, .58]) box(g, 4.7, .09, .12, y === .34 ? brass : dark, 0, y, -half - .02);
    if (type !== 'fleet' && type !== 'gas') {
      for (const s of [-1, 1]) {
        tube(g, [s * 2.55, .8, -1.8], [s * 2.55, 2.7, -1.8], .1, brass);
        add(g, new T.TorusGeometry(.16, .06, 5, 10), dark, s * 2.55, 2.2, -1.8, Math.PI / 2);
      }
    }
  }
  function labModel() { // 蒸氣龐克海洋研究實驗室：銅色圓筒主體、玻璃穹頂、培養皿、機器吊臂、煙囪與管線、齒輪
    const g = new T.Group(), brass = M('#b78a53'), dark = M('#3f4348'), glass = new T.MeshStandardMaterial({ color: '#7fe3d0', transparent: true, opacity: .45, roughness: .1, metalness: .1 });
    cyl(g, 8, 8.6, 1.2, dark, 0, 0, 0, 24); cyl(g, 7, 7, 6, '#8a6038', 0, 1.2, 0, 24);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(g, .5, 6, .5, brass, Math.cos(a) * 7, 1.2, Math.sin(a) * 7); }
    add(g, new T.TorusGeometry(7.05, .22, 6, 32), brass, 0, 4.2, 0, Math.PI / 2);
    add(g, new T.SphereGeometry(6.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass, 0, 7.2, 0);
    add(g, new T.TorusGeometry(6.4, .25, 6, 32), brass, 0, 7.2, 0, Math.PI / 2);
    for (const [x, z, c] of [[-2.6, 0, '#5dff9a'], [0, -1.6, '#ffd54f'], [2.6, .4, '#ff8ad8']]) { // 培養皿（發光的液體＋小生物）
      cyl(g, .9, .9, 3.4, glass, x, 7.2, z); add(g, new T.SphereGeometry(.55, 10, 8), E(c, 1.1), x, 8.6, z); cyl(g, 1, 1, .3, brass, x, 10.6, z);
    }
    // 機器吊臂
    const j = [[5, 7.4, 3], [6.5, 12, 4], [2, 14.5, 4.6], [0, 12.6, 3]];
    for (let i = 1; i < j.length; i++) tube(g, j[i - 1], j[i], .35, brass);
    for (const p of j) add(g, new T.SphereGeometry(.6, 10, 8), dark, ...p);
    tube(g, [0, 12.6, 3], [0, 10.6, 3], .08, dark); add(g, new T.ConeGeometry(.6, .9, 6), M('#c39352'), 0, 10.2, 3, Math.PI);
    // 煙囪、管線、齒輪
    for (const [x, z] of [[-6, -4], [-4.5, -6]]) { cyl(g, .7, .8, 12, '#5a4636', x, 0, z); cyl(g, .95, .95, .5, brass, x, 12, z); }
    tube(g, [-6, 9, -4], [-2, 9, -6.5], .3, '#98623b'); tube(g, [6.8, 2, -3], [6.8, 6.5, -3], .3, '#98623b');
    for (const [x, y, z, r] of [[7.2, 3.6, 2, 1.6], [7.4, 5.2, -.6, 1.1]]) { const gear = add(g, new T.TorusGeometry(r, .3, 6, 12), brass, x, y, z, 0, Math.PI / 2); gear.userData.spin = .6; }
    box(g, 3, 3.2, .4, '#2a2d35', 0, 1.2, 7.05); box(g, 3.4, .4, .6, brass, 0, 4.4, 7.1); // 大門
    // 正門增加雙層拱框、琺瑯銘牌與門側管線。
    add(g, new T.TorusGeometry(2.1, .2, 7, 24, Math.PI), brass, 0, 4.3, 7.18, 0, 0, Math.PI);
    box(g, 2.2, .42, .18, dark, 0, 5.1, 7.22); box(g, 1.75, .13, .2, E('#ffcf72', .8), 0, 5.22, 7.33);
    for (const s of [-1, 1]) { tube(g, [s * 2.4, 1.1, 7.15], [s * 2.4, 5.6, 7.15], .13, brass); for (let y = 1.5; y < 5.6; y += .75) add(g, new T.SphereGeometry(.11, 7, 5), E('#7fe6d1', .6), s * 2.4, y, 7.22); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(g, new T.SphereGeometry(.11, 7, 5), brass, Math.cos(a) * 7.4, 3.35, Math.sin(a) * 7.4); }
    for (const [x, z] of [[-5, 5], [5, 5], [-5, -5], [5, -5]]) { box(g, 1.2, .55, 1.2, dark, x, 0, z); add(g, new T.TorusGeometry(.48, .12, 6, 14), brass, x, .58, z, Math.PI / 2); }
    steampunkTrim(g, 'mainLab');
    g.userData.glow = g.children.filter(m => m.material && m.material.emissive && m.material.emissiveIntensity > 1);
    return g;
  }
  function turretModel(type, tier) {
    const g = new T.Group(), body = M(TIER_C[tier]), trim = M('#d0a05c'), s = 1 + tier * .18;
    cyl(g, 2.2 * s, 2.5 * s, 1, '#343a3a', 0, 0, 0, 10); add(g, new T.TorusGeometry(2.25 * s, .1, 6, 20), trim, 0, 1, 0, Math.PI / 2);
    const head = new T.Group(); head.position.y = 1.1; g.add(head); g.userData.head = head;
    if (type === 'msl') {
      box(head, 2.6 * s, 1.6 * s, 2.6 * s, body, 0, 0, 0);
      const cells = tier + 2;
      for (let i = 0; i < cells; i++) for (let j = 0; j < 2; j++) { const c = add(head, new T.CylinderGeometry(.28, .28, .3, 8), E(TIER_E[tier], 1), (i - (cells - 1) / 2) * .62 * s, (.5 + j * .55) * s, -1.32 * s, Math.PI / 2); c.userData.glow = 1; }
      box(head, .3, .9, 1.4, trim, 1.4 * s, .4, 0);
    } else {
      cyl(head, 1.4 * s, 1.6 * s, 1.2 * s, body, 0, 0, 0, 10);
      const n = tier + 1;
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .55 * s, b = add(head, new T.CylinderGeometry(.2 * s, .26 * s, 3.4 * s, 8), M('#2d3a40'), x, .65 * s, -1.9 * s, Math.PI / 2); add(head, new T.TorusGeometry(.24 * s, .07, 6, 10), trim, x, .65 * s, -3.6 * s); b.userData.barrel = 1; }
      add(head, new T.SphereGeometry(.38, 10, 8), E(TIER_E[tier], 1.3), 0, 1.3 * s, 0);
    }
    steampunkTrim(g, type);
    return g;
  }
  function factoryModel(type) {
    const g = new T.Group();
    if (type === 'drone') { // 機庫：半圓頂＋天線＋紅燈
      box(g, 5, .4, 5, '#394346', 0, 0, 0);
      add(g, new T.CylinderGeometry(2.2, 2.2, 4.6, 16, 1, false, 0, Math.PI), M('#76543a'), 0, .4, 0, 0, 0, Math.PI / 2).position.y = .4;
      box(g, 3.2, 2, .2, '#1d2228', 0, .4, 2.3); cyl(g, .08, .08, 3, '#333', 1.8, 2.4, -1.5); add(g, new T.SphereGeometry(.22, 8, 6), E('#ff5252'), 1.8, 5.5, -1.5);
      for (const x of [-1.7, 0, 1.7]) { box(g, .12, 1.5, .12, '#bd9259', x, 1.3, 2.42); add(g, new T.SphereGeometry(.18, 8, 6), E(x ? '#6de7e2' : '#ffb84c', .8), x, 2.15, 2.5); }
      for (const s of [-1, 1]) { tube(g, [s * 2.15, 1, -1.8], [s * 2.15, 3.2, -1.8], .12, '#bd9259'); for (let y = 1.25; y < 3; y += .4) box(g, .42, .08, .16, '#30383c', s * 2.15, y, -1.62); }
      add(g, new T.TorusGeometry(2.25, .14, 6, 32, Math.PI), M('#bd9259'), 0, .48, 0, 0, 0, Math.PI / 2);
    } else if (type === 'mine') { // 矮圓桶＋頂上一顆刺球
      cyl(g, 2.2, 2.4, 2, '#414447', 0, 0, 0); cyl(g, 2.3, 2.3, .25, '#d0a05c', 0, 2, 0);
      const ball = add(g, new T.SphereGeometry(1.1, 12, 10), M('#2c3035'), 0, 3.3, 0);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(g, new T.ConeGeometry(.18, .7, 6), M('#ffd23f'), Math.cos(a) * 1.2, 3.3, Math.sin(a) * 1.2, 0, 0, -Math.PI / 2).rotation.y = -a; }
      for (const y of [.55, 1.4, 2.05]) add(g, new T.TorusGeometry(2.27, .12, 6, 24), M(y === 1.4 ? '#273239' : '#bd9259'), 0, y, 0, Math.PI / 2);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(g, new T.SphereGeometry(.12, 7, 5), i % 3 ? E('#6de7e2', .7) : E('#ffb84c', .8), Math.cos(a) * 2.32, 1.15, Math.sin(a) * 2.32); }
      for (const s of [-1, 1]) tube(g, [s * 1.5, .35, -1.5], [s * .8, 2.5, -.8], .11, '#bd9259');
    } else if (type === 'fleet') { // 船塢：兩道長牆＋龍門吊
      for (const s of [-1, 1]) box(g, .8, 2.4, 5.4, '#454645', s * 2.2, 0, 0);
      box(g, 5.2, .3, 5.4, '#4a4138', 0, 0, 0);
      for (const s of [-1, 1]) cyl(g, .18, .18, 5, '#d0a05c', s * 2.2, 2.4, -2);
      box(g, 5, .4, .5, '#d0a05c', 0, 7, -2); tube(g, [0, 7, -2], [0, 4.4, -1], .06, '#34383a');
      box(g, 1.6, .7, 3.4, '#6b5540', 0, .3, .6);
      for (const s of [-1, 1]) { const wheel = add(g, new T.TorusGeometry(.58, .16, 6, 14), M('#bd9259'), s * 2.2, 6.72, -2, Math.PI / 2); wheel.userData.spin = s * .5; add(g, new T.SphereGeometry(.16, 8, 6), E('#ffb84c', .8), s * 2.2, 6.72, -2); }
      for (let i = 0; i < 7; i++) box(g, .5, .09, .12, i % 2 ? '#30363a' : '#f0b94b', -1.6 + i * .52, .23, 2.68);
      for (const s of [-1, 1]) { add(g, new T.SphereGeometry(.17, 8, 6), E('#6de7e2', .9), s * 2.2, .65, 2.3); tube(g, [s * 2.2, .5, 2.15], [s * 2.2, 1.6, 2.15], .1, '#bd9259'); }
    } else if (type === 'gas') { // 鑽油井架（格子塔）＋火焰
      for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) tube(g, [x, 0, z], [x * .25, 7.5, z * .25], .14, '#a0522d');
      for (let y = 1.5; y < 7; y += 1.5) { const r = 1.6 * (1 - y / 7.5 * .75); for (const [a, b] of [[[-r, -r], [r, -r]], [[r, -r], [r, r]], [[r, r], [-r, r]], [[-r, r], [-r, -r]]]) tube(g, [a[0], y, a[1]], [b[0], y, b[1]], .07, '#c97b3a'); }
      cyl(g, 1.4, 1.6, 1.2, '#5b6368', 2.2, 0, 2.2); const fl = add(g, new T.ConeGeometry(.45, 1.6, 8), E('#ffa53c', 2), 0, 8.4, 0); fl.userData.flame = 1;
      cyl(g, 1.55, 1.75, 3.5, '#4a5153', -2.7, 0, 2.5); add(g, new T.TorusGeometry(1.58, .15, 6, 20), M('#bd9259'), -2.7, 1.2, 2.5, Math.PI / 2); add(g, new T.TorusGeometry(1.58, .15, 6, 20), M('#bd9259'), -2.7, 3.6, 2.5, Math.PI / 2);
      tube(g, [-2.7, 3.5, 2.5], [-1.6, 6.8, 0], .16, '#bd9259'); tube(g, [-2.7, 2.4, 2.5], [1.3, 2.4, 0], .13, '#bd9259');
      add(g, new T.TorusGeometry(.6, .1, 6, 16), M('#bd9259'), 2.2, 3.2, 2.2); add(g, new T.CircleGeometry(.45, 14), M('#d3ded1'), 2.2, 3.2, 2.25); tube(g, [2.2, 3.2, 2.29], [2.45, 3.55, 2.29], .04, '#30383c');
      for (let i = 0; i < 4; i++) box(g, .3, .16, .18, i % 2 ? '#293337' : '#d5a44e', -1.9 + i * 1.25, 4.4, 1.7);
    } else if (type === 'merc') { // 碉堡：低矮水泥＋射擊孔＋99 課藍色旗
      box(g, 5, 2.2, 5, '#50504b', 0, 0, 0); box(g, 5.4, .4, 5.4, '#9a7049', 0, 2.2, 0);
      for (const s of [-1, 1]) box(g, 1.6, .3, .2, '#111', s * 1.2, 1.3, 2.52);
      cyl(g, .07, .07, 3, '#ddd', 2, 2.6, -2); box(g, 1.4, .8, .05, '#1e88e5', 2.7, 4.6, -2); box(g, .5, .3, .06, '#fff', 2.7, 4.85, -1.98);
      for (const s of [-1, 1]) { box(g, .2, 2.7, 5.45, '#bd9259', s * 2.6, .3, 0); for (let y = .65; y < 2.6; y += .55) { box(g, .92, .18, .18, '#20272b', s * 1.15, y, 2.62); add(g, new T.SphereGeometry(.09, 6, 5), E('#ffb84c', .6), s * 1.15, y + .08, 2.73); } }
      for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) add(g, new T.BoxGeometry(.42, .45, .42), M('#bd9259'), x, 2.8, z);
      box(g, 2.2, .28, .22, '#26333a', 0, 2.8, 2.68); for (let i = 0; i < 5; i++) box(g, .25, .12, .24, i % 2 ? '#252d31' : '#e4b64c', -.8 + i * .4, 2.87, 2.83);
    } else if (type === 'robot') { // 工廠：方盒＋齒輪＋黃黑警示條
      box(g, 5, 3, 5, '#4c4b45', 0, 0, 0); for (let i = 0; i < 5; i++) box(g, 1, .4, .1, i % 2 ? '#252b2d' : '#dcae52', -2 + i, .2, 2.55);
      const gear = add(g, new T.TorusGeometry(1.1, .35, 6, 10), M('#d0a05c'), 0, 3.6, 0, Math.PI / 2); gear.userData.spin = 1.2;
      for (const s of [-1, 1]) { box(g, .7, 1.4, .2, '#bd9259', s * 2.15, 1.15, 2.57); for (let i = 0; i < 3; i++) box(g, .46, .1, .24, '#293238', s * 2.15, .65 + i * .42, 2.7); }
      for (let i = 0; i < 4; i++) { const vent = box(g, .18, 1.1, .5, '#333b40', -1.35 + i * .9, 3, -2.2); vent.rotation.z = -.12; }
      add(g, new T.TorusGeometry(.72, .13, 6, 18), M('#bd9259'), 0, 4.1, 2.58); add(g, new T.SphereGeometry(.49, 8, 6), E('#7df4ff', 1), 0, 4.1, 2.6);
    } else if (type === 'lab') { // 研究院：白色建築＋雷達碟＋發光環
      box(g, 4.4, 3.4, 4.4, '#5a5c55', 0, 0, 0); box(g, 4.8, .3, 4.8, '#c09155', 0, 3.4, 0);
      const dish = add(g, new T.SphereGeometry(1.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), M('#7c7d72'), 0, 4.6, 0, 2.3); dish.userData.spin = .4;
      const ring = add(g, new T.TorusGeometry(2.6, .1, 6, 30), E('#7df4ff', 1.6), 0, 1.8, 0, Math.PI / 2); ring.userData.glow = 1;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, x = Math.cos(a) * 2.05, z = Math.sin(a) * 2.05; box(g, .46, 3.7, .46, '#bd9259', x, 0, z); for (let y = .65; y < 3.6; y += .85) add(g, new T.SphereGeometry(.1, 7, 5), E(i % 2 ? '#6de7e2' : '#ffb84c', .65), x, y, z); }
      for (let i = 0; i < 5; i++) box(g, .42, .16, .16, i % 2 ? '#263237' : '#e2b44e', -1.2 + i * .6, .45, 2.3);
    }
    // 九類可建設設施共用蒸汽龐克舷窗、鉚釘、銅管和狀態燈細節。
    steampunkTrim(g, type);
    return g;
  }
  function hpBar(g, y) {
    const back = new T.Mesh(new T.PlaneGeometry(4, .45), new T.MeshBasicMaterial({ color: 0x220000, depthWrite: false, side: T.DoubleSide }));
    const fill = new T.Mesh(new T.PlaneGeometry(4, .45), new T.MeshBasicMaterial({ color: 0x55ff77, depthWrite: false, side: T.DoubleSide }));
    for (const m of [back, fill]) { m.rotation.x = -Math.PI / 3; m.position.set(0, y, 0); m.renderOrder = 12; g.add(m); }
    fill.position.z = .01; back.visible = fill.visible = false; return { back, fill };
  }

  // ── 研究院加成 ─────────────────────────────────────────────────
  const research = () => Math.min(3, blds.filter(b => b.type === 'lab' && b.hp > 0).length);
  const hpMul = () => 1 + .25 * research(), defOf = () => .2 + .08 * research();

  function spawnBld(b) {
    const spec = specOf(b), { x, z } = cellPos(b.gx, b.gz);
    const g = b.type === 'msl' || b.type === 'gun' ? turretModel(b.type, b.tier || 0) : factoryModel(b.type);
    g.position.set(x, TOP, z); scene.add(g);
    const o = { ...b, g, x, z, spec, hp: 1, max: 1, cd: Math.random() * 2, made: 0, kids: [], bar: hpBar(g, 7) };
    blds.push(o); return o;
  }
  function refreshHp(full) {
    const k = hpMul();
    for (const o of blds) { const max = Math.round(o.spec.hp * k); if (full || o.max === 1) o.hp = max; else o.hp = Math.min(max, o.hp * max / o.max); o.max = max; }
    if (lab) { const max = Math.round(5000 * k); lab.hp = full || lab.max === 1 ? max : Math.min(max, lab.hp * max / lab.max); lab.max = max; }
  }
  function clearBlds() { for (const o of blds) scene.remove(o.g); blds.length = 0; clearAllies(); }
  function syncBlds() { clearBlds(); for (const b of B.built) spawnBld(b); refreshHp(true); }

  // ── 友軍：無人艇、水雷、量產機、99 課、機器人 ──────────────────────────
  function clearAllies() { for (const a of allies) scene.remove(a.mesh); allies.length = 0; for (const m of mines) scene.remove(m.mesh); mines.length = 0; }
  let droneProto = null, robotProto = null;
  function robotModel() { // 雙逆足機器人：高高的反關節長腳、方形駕駛艙、兩門長雷射炮
    if (!robotProto) {
      const g = new T.Group(), hull = M('#c8cdd2'), dark = M('#3a3f45'), glow = E('#7df4ff', 1.6);
      for (const s of [-1, 1]) {
        const hip = [s * 1.3, 7.6, 0], knee = [s * 1.6, 4.6, -1.8], ankle = [s * 1.6, 1.4, 1], foot = [s * 1.6, 0, -.4];
        tube(g, hip, knee, .42, hull); tube(g, knee, ankle, .34, dark); tube(g, ankle, foot, .26, hull);
        add(g, new T.SphereGeometry(.55, 10, 8), dark, ...knee); add(g, new T.SphereGeometry(.42, 10, 8), dark, ...ankle);
        box(g, 1.2, .3, 2.6, dark, s * 1.6, 0, -.2);
      }
      box(g, 3.6, 2, 3.2, hull, 0, 7.2, 0); box(g, 2.6, .8, .2, glow, 0, 8.1, -1.62);
      for (const s of [-1, 1]) { const c = add(g, new T.CylinderGeometry(.28, .34, 5.2, 8), dark, s * 2.3, 8.2, -1.4, Math.PI / 2); c.userData.cannon = 1; add(g, new T.SphereGeometry(.3, 8, 6), glow, s * 2.3, 8.2, -4); }
      robotProto = g;
    }
    return robotProto.clone(true);
  }
  function squadSprite(id) {
    const cv = G.TDRosterArt && G.TDRosterArt(id, 0, 'idle'); const g = new T.Group();
    if (cv) { const tx = new T.CanvasTexture(cv); tx.magFilter = tx.minFilter = T.NearestFilter; tx.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, alphaTest: .2 })); const h = 3.2; sp.scale.set(h * cv.width / cv.height, h, 1); sp.position.y = 2.4; g.add(sp); }
    cyl(g, 1.6, 1.8, .5, '#1e3a5f', 0, 0, 0, 14); add(g, new T.TorusGeometry(1.7, .1, 6, 18), E('#4fc3f7', 1.3), 0, .5, 0, Math.PI / 2); // 浮動平台
    return g;
  }
  function makeAlly(kind, from, extra = {}) {
    let mesh, hp, rng, dmg, cd, r = 46, h = 3;
    if (kind === 'drone') { if (!droneProto) droneProto = C.buildDrone('atk'); mesh = droneProto.clone(); mesh.scale.setScalar(1.4); hp = 900; rng = 40; dmg = 55; cd = 1; r = 44; h = 3.4; }
    else if (kind === 'fleet') { const built = C.buildShip(C.equipment(), C.A().look); built.kinds = C.missileKinds?.() || []; mesh = built.model; mesh.scale.setScalar(.85); hp = 5000 * (1 + (C.skillMax?.('w2', 'hp') || 0) / 100); rng = 95; dmg = 150; cd = 1.2; r = 54; h = 0; extra.ship = built; extra.skillLoadout = { passives: ['w2', 'w3', 'w6', 'w9'], actives: ['m10', 'c10', 'g10'] }; }
    else if (kind === 'merc') { mesh = squadSprite(extra.sq); hp = 2600; rng = 45; dmg = 120; cd = 1.3; r = 43; h = .6; }
    else { mesh = robotModel(); hp = 4200; rng = 70; dmg = 210; cd = 1.6; r = 31; h = TOP; }
    mesh.position.set(from.x, h, from.z); scene.add(mesh);
    const a = { kind, mesh, hp: hp * hpMul(), max: hp * hpMul(), rng, dmg, cd: Math.random(), cd0: cd, r, h, ang: Math.atan2(from.z, from.x), home: from, ...extra };
    if (kind === 'fleet') { a.weaponCd = { main: [], gun: [], missile: [] }; for (const slot of Object.keys(a.weaponCd)) a.weaponCd[slot] = (C.equipment()[slot] || []).map(() => 0); a.skillCd = { m10: 18, c10: 20, g10: 20 }; a.skillTimers = {}; a.passiveRanks = Object.fromEntries(['w2', 'w3', 'w6', 'w9'].map(id => [id, 10])); }
    allies.push(a); return a;
  }
  function makeMine(from) {
    const g = new T.Group(); add(g, new T.SphereGeometry(.9, 10, 8), M('#2c3035'), 0, 0, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(g, new T.ConeGeometry(.15, .55, 6), M('#ffd23f'), Math.cos(a) * .95, 0, Math.sin(a) * .95, 0, 0, Math.PI / 2).rotation.y = -a; }
    add(g, new T.SphereGeometry(.2, 8, 6), E('#ff5252', 2), 0, .9, 0);
    const a = Math.random() * Math.PI * 2, rr = ISLE_R + 21 + Math.random() * 14;
    g.position.set(Math.cos(a) * rr, .3, Math.sin(a) * rr); scene.add(g);
    mines.push({ mesh: g, from, t: Math.random() * 6 });
  }

  // ── 島上的碰撞 ───────────────────────────────────────────────────
  const blocked = (x, z) => on && Math.hypot(x, z) < ISLE_R + 1.5;

  // ── 海盜：找最近的建築／友軍／船來打 ─────────────────────────────────
  function targets() {
    const list = [];
    if (lab && lab.hp > 0) list.push({ x: 0, z: 0, o: lab, lab: 1 });
    for (const b of blds) if (b.hp > 0) list.push({ x: b.x, z: b.z, o: b });
    for (const a of allies) if (a.hp > 0) list.push({ x: a.mesh.position.x, z: a.mesh.position.z, o: a, ally: 1 });
    return list;
  }
  function aim(m) {
    if (!battle) return null;
    const p = m.group.position, A_ = C.A(); let best = B.peace ? null : { x: A_.x, z: A_.z, ship: 1 }, bd = B.peace ? Infinity : Math.hypot(A_.x - p.x, A_.z - p.z) * 1.15; // 和平漫遊時海盜不把本船列為目標
    for (const tg of targets()) { const d = Math.hypot(tg.x - p.x, tg.z - p.z) * (tg.lab ? .8 : 1); if (d < bd) { bd = d; best = tg; } }
    m.baseTg = best; return best;
  }
  function hurtThing(o, v, attacker) {
    if (!o || o.hp <= 0 || !battle) return;
    if (o.invulnT > 0) return;
    if (o.kind === 'fleet' && attacker) { o.recentRaiders ||= new Map(); o.recentRaiders.set(attacker, battle.t + 3); }
    const whaleW2 = o.kind === 'fleet' ? (C.skillMax?.('w2', 'a') || 0) / 100 : 0;
    const whaleW6 = o.kind === 'fleet' ? Math.min(C.skillMax?.('w6', 'm') || 0, (o.recentRaiders?.size || 0) * (C.skillMax?.('w6', 'd') || 0)) / 100 : 0;
    const real = v * 2 * (1 - Math.min(.85, defOf() + whaleW2 + whaleW6)); o.hp = Math.max(0, o.hp - real); // 海盜專門攻城：對建築傷害 ×2；量產機套用鯨魚堡壘防禦被動
    if (o.kind === 'fleet' && o.hp > 0 && (o.repairT || 0) <= 0) { o.hp = Math.min(o.max, o.hp + o.max * .05); o.repairT = C.skillMax?.('w3', 'cd') || 6; }
    const pos = o.g ? o.g.position : o.mesh ? o.mesh.position : new T.Vector3();
    C.floatDamage(real, pos.clone().add(new T.Vector3(0, 6, 0)), true);
    if (o.hp <= 0 && o.kind === 'fleet' && (o.reviveCd || 0) <= 0) { o.hp = o.max * .5; o.reviveCd = C.skillMax?.('w9', 'cd') || 25; o.invulnT = C.skillMax?.('w9', 't') || 2; C.missileFx.boom(o.mesh.position.clone(), 2.4); }
    else if (o.hp <= 0) down(o);
  }
  function target(m) {
    const tg = m && m.baseTg; if (!battle || !tg || tg.ship) return null;
    const o = tg.o, p = o === lab ? new T.Vector3(0, 6, 0) : o.g ? o.g.position.clone().add(new T.Vector3(0, 2, 0)) : o.mesh.position.clone().add(new T.Vector3(0, 1.5, 0));
    return { pos: () => (o.hp > 0 ? p.clone() : null), hurt: (v, attacker) => hurtThing(o, v, attacker) };
  }
  function down(o) {
    C.missileFx.boom((o.g || o.mesh).position.clone().add(new T.Vector3(0, 3, 0)), o === lab ? 4 : 2);
    if (o === lab) { lose(); return; }
    if (o.g) { o.g.visible = false; o.bar.back.visible = o.bar.fill.visible = false; for (const kid of o.kids) kid.hp = 0; }
    if (o.mesh) { scene.remove(o.mesh); }
  }

  // ── 進攻 ─────────────────────────────────────────────────────────
  function startBattle(why) {
    if (battle) return;
    G.UI.closeModal();
    mode = 'battle'; refreshHp(true);
    for (const o of blds) { o.g.visible = true; o.made = 0; o.cd = 1; }
    if (lab) lab.g.visible = true;
    clearAllies(); for (const o of blds) o.kids = [];
    const W = waveInfo(B.wave), P = C.PIRATES, types = Object.keys(P).filter(x => !P[x].elite), k = W.k;
    const list = [];
    for (let i = 0; i < W.ghost; i++) list.push('ghost');
    while (list.length < W.n + W.ghost) list.push(types[list.length % types.length]);
    const sides = 1 + Math.min(3, Math.floor(B.wave / 2));
    list.forEach((type, i) => {
      const a = (i % sides) / sides * Math.PI * 2 + Math.PI / 2 + (Math.random() - .5) * .5, r = 105 + (i % 4) * 8, x = Math.cos(a) * r, z = Math.sin(a) * r, PI = P[type];
      const m = C.makeMonster({ id: type, pirate: type, hunter: 1, raid: 1, x, z, homeX: x, homeZ: z, hp: Math.round(PI.hp * k ** 1.25), reward: Math.round(PI.reward * k * .6), damage: PI.dmg * k, name: PI.n, speed: PI.speed, def: PI.def }); m.max = m.hp;
    });
    battle = { n: list.length, t: 0, why };
    G.UI.toast('🏴‍☠️ ' + t('第 {w} 波海盜來襲！守住實驗室！', { w: B.wave }));
    C.battleCam();
    panel();
  }
  const raiders = () => C.monsters.filter(m => m.raid && m.hp > 0);
  function win() {
    const w = B.wave; battle = null; mode = 'build';
    for (const m of C.monsters.slice()) if (m.raid) C.removeMonster(m);
    B.saved = B.built.map(b => ({ ...b })); B.spent = 0; B.status = 'open'; B.wave = w + 1; B.next = Date.now() + RAID_MS; B.wins = (B.wins || 0) + 1;
    clearAllies(); refreshHp(true); for (const o of blds) { o.g.visible = true; o.made = 0; o.kids = []; }
    G.game.save(); panel();
    G.UI.modal(`<h2>🎉 ${t('擊退了第 {w} 波海盜！', { w })}</h2><p>${t('海洋研究實驗室開始正常營業！')}</p>
      <p>⏰ ${t('下次海盜進攻：{t}', { t: when(B.next) })}　·　${t('下一波：第 {w} 波（會更強）', { w: B.wave })}</p>
      <p class="dim small">${t('建築都修好了。可以繼續加蓋；按「挑釁」可以提早叫下一波來打。')}</p><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
  }
  function lose() {
    if (!battle) return; const lost = B.spent; battle = null; mode = 'build';
    for (const m of C.monsters.slice()) if (m.raid) C.removeMonster(m);
    B.built = B.saved.map(b => ({ ...b })); B.spent = 0;
    if (B.status === 'open') B.next = Date.now() + RAID_MS;
    syncBlds(); G.game.save(); panel();
    G.UI.modal(`<h2>💥 ${t('海洋研究實驗室被打爆了……')}</h2><p>${t('剛剛蓋的建築全部被拆光，花掉的 💰{g} 賠光了，要重新建造。', { g: fmt(lost) })}</p>
      <p class="dim small">${B.status === 'open' ? t('之前已經驗收過的建築還在。下次海盜進攻：{t}', { t: when(B.next) }) : t('擺好建築再按「完成」重新挑戰吧。')}</p><div class="mbtns"><button class="btn gold" data-close>${t('知道了')}</button></div>`);
  }
  const when = ts => { const s = Math.max(0, Math.round((ts - Date.now()) / 1000)); return s ? t('{h} 小時 {m} 分後', { h: Math.floor(s / 3600), m: Math.floor(s / 60) % 60 }) : t('現在'); };

  // ── 進島：收罐罐、時間到了就開打（或繳保護費）────────────────────────
  function arrive() {
    const now = Date.now(), n = gasFields(B);
    if (n) { const h = Math.min(GAS_MAX_H, (now - B.gasT) / 3600000), cans = Math.floor(h * n * GAS_RATE); if (cans > 0) { G.S.cans = (G.S.cans || 0) + cans; B.gasT = now; G.UI.toast('⛽ ' + t('天然氣開採場：得到罐罐 🥫{n}', { n: cans })); } }
    else B.gasT = now;
    if (B.status === 'open' && B.next && now >= B.next) {
      const f = fee(B.wave);
      if (B.protect && G.S.gold >= f) { G.S.gold -= f; B.next = now + RAID_MS; G.game.save(); G.UI.toast('💸 ' + t('繳了保護費 💰{g}，海盜這次不來了', { g: fmt(f) })); return; }
      if (B.protect) G.UI.toast(t('金幣不夠繳保護費，海盜打過來了！'));
      setTimeout(() => startBattle('raid'), 600);
    }
  }

  // ── 開始／結束 ───────────────────────────────────────────────────
  function start(rootEl) {
    A = C.A(); B = baseState(A); root = rootEl; on = true; mode = 'build'; battle = null;
    if (!isle) buildIsle(); isle.visible = gridMesh.visible = true;
    if (!lab) { lab = { g: labModel(), hp: 1, max: 1, lab: 1 }; lab.g.position.set(0, TOP, 0); scene.add(lab.g); lab.bar = hpBar(lab.g, 17); } lab.g.visible = true;
    syncBlds(); arrive(); panel();
  }
  function end() {
    if (!on) return; on = false;
    if (battle) { const lost = B.spent; battle = null; B.built = B.saved.map(b => ({ ...b })); B.spent = 0; if (B.status === 'open') B.next = Date.now() + RAID_MS; G.UI.toast(t('撤退了……剛剛蓋的建築被海盜拆光（💰{g} 賠光）', { g: fmt(lost) })); }
    for (const m of C.monsters.slice()) if (m.raid) C.removeMonster(m);
    clearBlds(); if (isle) isle.visible = gridMesh.visible = hover.visible = false; if (lab) lab.g.visible = false;
    const box_ = root && root.querySelector('#abBase'); if (box_) box_.hidden = true; G.game.save();
  }

  // ── 建造／拆除 ───────────────────────────────────────────────────
  const at = (gx, gz) => B.built.find(b => b.gx === gx && b.gz === gz);
  function cellFromRay(ray) {
    const pt = new T.Vector3(); if (!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -TOP), pt)) return null;
    const gx = Math.round(pt.x / CELL), gz = Math.round(pt.z / CELL); return { gx, gz, ok: cellOk(gx, gz) };
  }
  function click(ray) {
    if (!on || mode !== 'build') return false;
    const c = cellFromRay(ray); if (!c || !c.ok) return false;
    return placeAt(c);
  }
  function placeAt(c) {
    const old = at(c.gx, c.gz), saved = B.saved.find(b => b.gx === c.gx && b.gz === c.gz && b.type === old?.type);
    if (tool === 'remove' || old) {
      if (!old) return true;
      const cost = costOf(old), back = saved ? Math.floor(cost / 2) : cost;
      B.built.splice(B.built.indexOf(old), 1); if (saved) B.saved.splice(B.saved.indexOf(saved), 1); else B.spent = Math.max(0, B.spent - cost);
      G.S.gold += back; G.UI.toast('🔨 ' + t('拆除「{n}」，退回 💰{g}', { n: t(TYPES[old.type].n), g: fmt(back) }) + (saved ? t('（已驗收的建築只退一半）') : ''));
    } else {
      const b = { type: place.type, gx: c.gx, gz: c.gz }; if (TYPES[b.type].tiers) b.tier = place.tier;
      const cost = costOf(b); if (G.S.gold < cost) { G.UI.toast(t('金幣不夠（要 💰{g}）', { g: fmt(cost) })); return true; }
      G.S.gold -= cost; B.spent += cost; B.built.push(b);
    }
    syncBlds(); G.game.save(); panel(); return true;
  }
  function hoverAt(ray) {
    if (!on || mode !== 'build' || !hover) { if (hover) hover.visible = false; return; }
    const c = cellFromRay(ray); if (!c || !c.ok) { hover.visible = false; return; }
    const { x, z } = cellPos(c.gx, c.gz); hover.position.x = x; hover.position.z = z; hover.visible = true;
    hover.material.color.set(tool === 'remove' || at(c.gx, c.gz) ? 0xff6a5a : 0x7dff9a);
  }

  // ── 面板 ─────────────────────────────────────────────────────────
  function panel() {
    if (!root) return; let box_ = root.querySelector('#abBase');
    if (!box_) { box_ = document.createElement('div'); box_.id = 'abBase'; box_.className = 'ab-train ab-base'; root.querySelector('.ab-l').appendChild(box_); box_.addEventListener('click', e => { const b = e.target.closest('[data-bs]'); if (b) { e.stopPropagation(); act(b.dataset.bs, b); } }); }
    box_.hidden = !on; if (!on) return;
    const W = waveInfo(B.wave), cnt = {}; for (const b of B.built) cnt[b.type] = (cnt[b.type] || 0) + 1;
    if (battle) {
      const left = raiders().length;
      box_.innerHTML = `<div class="ab-trh"><b>🏴‍☠️ ${t('第 {w} 波海盜進攻中！', { w: B.wave })}</b></div>
        <div class="ab-bsrow">☠ ${t('剩下 {n} 艘', { n: left })}　🔬 ${t('實驗室')} <b>${fmt(lab.hp)}</b> / ${fmt(lab.max)}</div>
        <div class="ab-bar hp"><i style="width:${(lab.hp / lab.max * 100).toFixed(1)}%"></i></div>
        <p class="dim small">${t('實驗室被打爆就失敗（剛剛蓋的建築賠光）。打沉全部海盜就贏！')}</p>`;
      return;
    }
    const pend = pending(B), due = B.status === 'open' && B.next ? when(B.next) : '';
    const btn = (type) => { const T_ = TYPES[type], sel = place.type === type && tool === 'place', cost = T_.tiers ? T_.tiers[sel ? place.tier : 0].cost : T_.cost;
      return `<button class="ab-bbtn ${sel ? 'on' : ''}" data-bs="pick:${type}" title="${t(T_.desc)}"><span>${T_.icon}</span><b>${t(T_.n)}</b><small>💰${fmt(cost)}${cnt[type] ? ' ·×' + cnt[type] : ''}</small></button>`; };
    const folded = box_.classList.contains('mini');
    const foldLabel = folded ? `＋ ${t('展開建造項目')}` : `－ ${t('收合建造項目')}`;
    box_.innerHTML = `<div class="ab-trh"><b>🏝 ${t('深海島嶼')}・${B.status === 'open' ? t('營業中') : t('建設中')}</b><button type="button" class="ab-build-toggle" data-bs="fold" aria-expanded="${!folded}">${foldLabel}</button></div>
      <div class="ab-trb">
      <div class="ab-bsrow">🌊 ${t('下一波：第 {w} 波（海盜 ×{n}）', { w: B.wave, n: W.n + W.ghost })}${due ? `<br>⏰ ${t('下次海盜進攻：{t}', { t: due })}` : ''}</div>
      <div class="ab-bgrid">${ORDER.map(btn).join('')}</div>
      ${TYPES[place.type].tiers && tool === 'place' ? `<div class="ab-trrow"><span>${t('強度')}</span>${[0, 1, 2].map(i => `<button class="btn sm ${place.tier === i ? 'gold' : ''}" data-bs="tier:${i}">${t(TIER_N[i])} 💰${fmt(TYPES[place.type].tiers[i].cost)}</button>`).join('')}</div>` : ''}
      <p class="dim small">${tool === 'remove' ? t('點島上的建築把它拆掉（還沒驗收的全額退錢，已驗收的退一半）。') : t('「{n}」：{d}。點島上的格子蓋下去。', { n: t(TYPES[place.type].n), d: t(TYPES[place.type].desc) })}</p>
      <div class="ab-trrow"><button class="btn sm ${tool === 'remove' ? 'gold' : ''}" data-bs="tool">🔨 ${tool === 'remove' ? t('拆除中') : t('拆除')}</button>
        ${pend || B.status !== 'open' ? `<button class="btn sm gold" data-bs="done">✅ ${t('完成')}</button>` : `<button class="btn sm" data-bs="taunt">😤 ${t('挑釁')}</button>`}</div>
      <div class="ab-trrow"><label class="tree-switch"><button type="button" class="quest-switch" data-bs="protect" role="switch" aria-checked="${B.protect}" aria-label="${t('繳保護費')}" title="${t(B.protect ? '保護費已開啟' : '保護費已關閉')}"><span aria-hidden="true"></span></button> 💸 ${t('繳保護費')}（💰${fmt(fee(B.wave))}）</label></div>
      ${pend ? `<p class="dim small">⚠ ${t('還沒驗收的建築花了 💰{g}：按「完成」後海盜會來攻擊，守住才算數。', { g: fmt(B.spent) })}</p>` : ''}
      ${gasFields(B) ? `<p class="dim small">⛽ ${t('天然氣開採場 ×{n}：每小時 🥫{r}（最多存 {h} 小時）', { n: gasFields(B), r: gasFields(B) * GAS_RATE, h: GAS_MAX_H })}</p>` : ''}
      </div>`;
  }
  function act(k, el) {
    const [a, v] = k.split(':');
    if (a === 'fold') { root.querySelector('#abBase').classList.toggle('mini'); panel(); return; }
    if (a === 'pick') { place = { type: v, tier: place.type === v ? place.tier : 0 }; tool = 'place'; }
    if (a === 'tier') place.tier = +v;
    if (a === 'tool') tool = tool === 'remove' ? 'place' : 'remove';
    if (a === 'protect') { B.protect = !B.protect; G.UI.toast(B.protect ? t('開啟「繳保護費」：海盜進攻時間到了直接扣錢，不會打建築') : t('關閉「繳保護費」')); G.game.save(); }
    if (a === 'done') { if (!B.built.length && B.status !== 'open') { G.UI.toast(t('先蓋一些防禦建築吧')); return; } if (!G.UI.confirm(t('按下完成，海盜會馬上來攻擊（第 {w} 波）。準備好了嗎？', { w: B.wave }), el)) return; startBattle('done'); return; }
    if (a === 'taunt') { if (!G.UI.confirm(t('挑釁海盜：第 {w} 波馬上來攻擊。確定嗎？', { w: B.wave }), el)) return; startBattle('taunt'); return; }
    panel();
  }

  // ── 每一幀 ───────────────────────────────────────────────────────
  function bar(o) { const f = Math.max(0, o.hp / o.max); o.bar.back.visible = o.bar.fill.visible = !!battle && o.hp > 0 && f < 1; o.bar.fill.scale.x = Math.max(.001, f); o.bar.fill.position.x = -2 * (1 - f); o.bar.fill.material.color.setHSL(f * .33, .9, .5); }
  function nearestFriendly() {
    const player = C.A(), candidates = allies.filter(x => x.hp > 0).map(unit => ({ unit, hp: unit.hp, max: unit.max }));
    if (player?.hp > 0) candidates.push({ player: true, hp: player.hp, max: C.playerMaxHp?.() || player.hp });
    return candidates.sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || null;
  }
  function healUnit(target) {
    if (target.player) { const A_ = C.A(), max = C.playerMaxHp?.() || A_.hp; A_.hp = Math.min(max, A_.hp + max * .12); }
    else target.unit.hp = Math.min(target.unit.max, target.unit.hp + target.unit.max * .12);
    const mesh = target.player ? C.playerShip?.() : target.unit.mesh;
    if (mesh) C.floatDamage?.(0, mesh.position.clone().add(new T.Vector3(0, 3, 0)), false, '🩹 +12%', 'heal');
  }
  const nearRaider = (p, r) => { let best = null, bd = r; for (const m of C.monsters) { if (m.hp <= 0 || !m.raid) continue; const d = Math.hypot(m.group.position.x - p.x, m.group.position.z - p.z); if (d < bd) { bd = d; best = m; } } return best; };
  const hitRaw = (m, d) => C.damage(m, d * (1 - (m.def || 0) * .5));
  function fireAt(from, m, dmg, kind) {
    if (kind === 'msl') C.missileFx.shoot(from.clone(), C.enemyPos(m), pt => { C.missileFx.boom(pt, 1.2); for (const x of C.monsters) if (x.raid && x.hp > 0 && x.group.position.distanceTo(pt) < 6) hitRaw(x, x === m ? dmg : dmg * .4); }, 's_swarm', .8, 0, 1);
    else C.shot(from.clone(), C.enemyPos(m), () => hitRaw(m, dmg), { slot: 'main', color: kind === 'robot' ? '#7df4ff' : kind === 'merc' ? '#4fc3f7' : '#ffd23f', big: kind === 'gun' || kind === 'robot' ? 1.2 : .7, speed: 60 });
  }
  function tick(dt, elapsed) {
    if (!on) return;
    if (lab) { for (const m of lab.g.children) if (m.userData.spin) m.rotation.z += dt * m.userData.spin; bar(lab); }
    for (const o of blds) {
      for (const m of o.g.children) { if (m.userData.spin) m.rotation.z += dt * m.userData.spin; if (m.userData.flame) m.scale.y = .8 + Math.sin(elapsed * 12 + o.x) * .25; }
      bar(o);
    }
    if (mode === 'build') { for (const m of mines) m.mesh.position.y = .3 + Math.sin(elapsed * 2 + m.t) * .2; return; }
    if (!battle) return;
    battle.t += dt;
    // 建築：開火、生產
    for (const o of blds) {
      if (o.hp <= 0) continue;
      o.cd -= dt; const s = o.spec;
      if (o.type === 'msl' || o.type === 'gun') {
        const m = nearRaider(o, s.rng); if (!m) continue;
        const head = o.g.userData.head, want = Math.atan2(-(m.group.position.x - o.x), -(m.group.position.z - o.z));
        head.rotation.y += Math.atan2(Math.sin(want - head.rotation.y), Math.cos(want - head.rotation.y)) * Math.min(1, dt * 5);
        if (o.cd <= 0) { o.cd = s.cd; const from = new T.Vector3(o.x, TOP + 2.4, o.z); for (let i = 0; i < (o.type === 'msl' ? s.k : 1); i++) setTimeout(() => m.hp > 0 && on && battle && fireAt(from, m, s.dmg * (o.type === 'gun' ? 1 + (s.k - 1) * .35 : 1), o.type), i * 120); }
      } else if (o.type === 'drone') { o.kids = o.kids.filter(k => k.hp > 0); if (o.kids.length < 3 && o.cd <= 0) { o.cd = 10; o.kids.push(makeAlly('drone', o)); } }
      else if (o.type === 'fleet') { o.kids = o.kids.filter(k => k.hp > 0); if (!o.kids.length && o.cd <= 0) { o.cd = 30; o.kids.push(makeAlly('fleet', o)); G.UI.toast('⚓ ' + t('鸚鵡螺-量產機出港！')); } }
      else if (o.type === 'merc') { o.kids = o.kids.filter(k => k.hp > 0); if (o.kids.length < 2 && o.cd <= 0) { o.cd = 20; const sq = SQUAD[(blds.indexOf(o) * 2 + o.made++) % SQUAD.length]; o.kids.push(makeAlly('merc', o, { sq })); } }
      else if (o.type === 'robot') { o.kids = o.kids.filter(k => k.hp > 0); if (!o.kids.length && o.cd <= 0) { o.cd = 25; o.kids.push(makeAlly('robot', o)); } }
      else if (o.type === 'mine') { const mine = mines.filter(x => x.from === o).length; if (mine < 8 && o.cd <= 0) { o.cd = 5; makeMine(o); } }
    }
    // 友軍：繞著島巡邏、打最近的海盜
    for (const a of allies.slice()) {
      if (a.kind === 'fleet') { a.reviveCd = Math.max(0, (a.reviveCd || 0) - dt); a.repairT = Math.max(0, (a.repairT || 0) - dt); a.invulnT = Math.max(0, (a.invulnT || 0) - dt); a.hp = Math.min(a.max, a.hp + (C.skillMax?.('w3', 'r') || 0) * dt); if (a.hp <= 0 && a.reviveCd <= 0) { a.hp = a.max * .5; a.reviveCd = C.skillMax?.('w9', 'cd') || 25; a.invulnT = C.skillMax?.('w9', 't') || 2; scene.add(a.mesh); C.missileFx.boom(a.mesh.position.clone(), 2.4); } }
      if (a.hp <= 0) { scene.remove(a.mesh); allies.splice(allies.indexOf(a), 1); continue; }
      if (a.kind === 'fleet') { a.recentRaiders ||= new Map(); for (const [enemy, until] of a.recentRaiders) if (until <= battle.t || enemy.hp <= 0) a.recentRaiders.delete(enemy); }
      if (a.kind === 'drone') { a.healCd = (a.healCd ?? 5) - dt; if (a.healCd <= 0) { a.healCd += 5; const unit = nearestFriendly(a); if (unit) healUnit(unit); } }
      a.ang += dt * (a.kind === 'robot' ? .12 : a.kind === 'fleet' ? .1 : .25);
      const m = nearRaider(a.mesh.position, a.rng + 15);
      let gx = Math.cos(a.ang) * a.r, gz = Math.sin(a.ang) * a.r;
      if (m && a.kind !== 'robot') { const mp = m.group.position, d = Math.hypot(mp.x - a.mesh.position.x, mp.z - a.mesh.position.z); if (d > a.rng * .7) { gx = mp.x; gz = mp.z; } else { gx = a.mesh.position.x; gz = a.mesh.position.z; } }
      if (Math.hypot(gx, gz) < ISLE_R + 4 && a.kind !== 'robot') { const k = (ISLE_R + 4) / (Math.hypot(gx, gz) || 1); gx *= k; gz *= k; }
      const p = a.mesh.position, dx = gx - p.x, dz = gz - p.z, d = Math.hypot(dx, dz), sp = (a.kind === 'robot' ? 4 : a.kind === 'fleet' ? (C.shipSpeed?.() || 8) : 11) * dt;
      if (d > .3) { p.x += dx / d * Math.min(sp, d); p.z += dz / d * Math.min(sp, d); if (a.kind !== 'merc') a.mesh.rotation.y = Math.atan2(-dx, -dz); }
      p.y = a.h + (a.kind === 'robot' ? Math.abs(Math.sin(elapsed * 4)) * .25 : Math.sin(elapsed * 2 + a.ang) * .3);
      a.cd -= dt;
      if (a.kind === 'fleet') { C.fireFleet?.(a, m, dt); if (m) { for (const id of Object.keys(a.skillCd)) a.skillCd[id] -= dt; if (a.skillCd.m10 <= 0) { a.skillCd.m10 = 18; C.fleetSkill?.(a, 'm10', m); } if (a.skillCd.c10 <= 0) { a.skillCd.c10 = 20; a.skillTimers.c10 = 7; } if (a.skillCd.g10 <= 0) { a.skillCd.g10 = 20; C.fleetSkill?.(a, 'g10', m); } } for (const id of Object.keys(a.skillTimers)) { a.skillTimers[id] -= dt; if (a.skillTimers[id] <= 0) delete a.skillTimers[id]; } }
      else if (m && a.cd <= 0 && m.group.position.distanceTo(p) <= a.rng) { a.cd = a.cd0; const from = p.clone().add(new T.Vector3(0, a.kind === 'robot' ? 8.2 : 2, 0)); fireAt(from, m, a.dmg, a.kind); if (a.kind === 'robot') setTimeout(() => m.hp > 0 && on && fireAt(from, m, a.dmg, 'robot'), 160); }
    }
    // 水雷：海盜靠近就爆
    for (const mn of mines.slice()) {
      mn.mesh.position.y = .3 + Math.sin(elapsed * 2 + mn.t) * .2;
      const m = nearRaider(mn.mesh.position, 7);
      if (m) { C.missileFx.boom(mn.mesh.position.clone(), 2.2); for (const x of C.monsters) if (x.raid && x.hp > 0 && x.group.position.distanceTo(mn.mesh.position) < 10) hitRaw(x, 650 * (1 + (B.wave - 1) * .2)); scene.remove(mn.mesh); mines.splice(mines.indexOf(mn), 1); }
    }
    if ((panelT -= dt) <= 0) { panelT = .4; panel(); }
    if (!raiders().length && battle.t > 2) win();
  }
  // 船被擊沉：在碼頭緊急修好，繼續守島
  function shipDown() { G.UI.toast('🛟 ' + t('鸚鵡螺號 II 被擊沉！在碼頭緊急修理完畢，繼續守島')); }
  const cam = () => (mode === 'build' && on ? { x: 0, z: 0 } : null);
  return { _labHit: v => hurtThing(lab, v), placeAt: (gx, gz) => cellOk(gx, gz) && placeAt({ gx, gz }), start, end, tick, blocked, aim, target, click, hoverAt, cam, shipDown, active: () => on, battle: () => !!battle, panel, startBattle, arrive, state: () => B };
}
