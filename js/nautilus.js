// 第 101 輪：運河之都的四隻淺灘王、鸚鵡螺號內部（要有「鸚鵡螺號鑰匙」才開得了閘門）、遠古深海恐懼、市長開啟的運河之都傳送點（G.NT）
//   船艙的牆、機器、走道沿用 GPT 的原型（assets/pending-areas/canal-nautilus/prototype.patch），房間改名 nautilusShip
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, NT = G.NT = {}, t = (s, p) => G.t(s, p), px = A.px;
const { CZ } = D.SHOAL;
const cabin = { x0: -48, x1: 48, z0: -919, z1: -837 }, arrival = [0, -842];
const wreckDoor = () => D.PLACES.nautilusWreck.door;
D.SECRET_SCENES.rooms.nautilusShip = { room: cabin, spawn: arrival, nav: true };
D.PLACES.nautilusExit = { n: '出口・返回淺灘', x: 0, z: -839, door: [0, -840.2], small: true, icon: '🚪', labelH: 2.3 };

// ── 王：淺灘左邊大白鯊＋紫色龍蝦、右邊蒸汽章魚＋藍龍海蛞蝓；船艙最深處遠古深海恐懼 ──
//   數值是 Lv 1 的基礎值（D.mobScale 放大），大世界王體力再 ×D.WORLD_BOSS_HP
Object.assign(D.MOBS, {
  gshark:    { n: '機砲大白鯊',     hp: 3400, atk: 86, def: 46, spd: 5.2, range: 2.6, gap: 1.2, h: 2.2, fly: true, boss: true, rescue: 1, dodge: 15,
    mslSk: { cd: 7, n: 5, mul: 1.0, r: 1.8 } },                                                   // 背上的飛彈箱：每 7 秒 5 枚
  plobster:  { n: '黃金甲紫龍蝦',   hp: 4300, atk: 80, def: 84, spd: 2.6, range: 2.8, gap: 1.5, h: 2.4, boss: true, rescue: 1, thorns: 22,
    ringSk: { cd: 9, n: 3, mul: 1.6, r: 2.8, delay: 1.1, txt: '巨螯重砸！', col: 0xb388ff } },       // 反傷 22%＋巨螯砸地
  soctopus:  { n: '蒸汽鍋爐章魚',   hp: 4700, atk: 86, def: 60, spd: 2.6, range: 3.4, gap: 1.5, h: 2.9, boss: true, rescue: 1, blindHit: 40,
    summon: ['moray'], sumN: 4, sumMax: 8, sumCd: 16, sumTxt: '叫來海鱔 ×{n}！' },                // 噴墨（致盲 40%）＋叫海鱔
  seaslug:   { n: '藍龍海蛞蝓',     hp: 3900, atk: 94, def: 50, spd: 3.4, range: 7, gap: 1.4, h: 2.0, fly: true, ranged: '#4fe3ff', boss: true, rescue: 1, poison: 0.25, chill: 0.3 }, // 遠程冰毒霧：中毒＋緩速
  deepdread: { n: '遠古深海恐懼',   hp: 7200, atk: 112, def: 88, spd: 2.4, range: 3.6, gap: 1.6, h: 3.7, boss: true, rescue: 1, poison: 0.22, blindHit: 25, thorns: 12,
    summon: ['mstar', 'barnspider'], sumN: 6, sumMax: 12, sumCd: 18, sumTxt: '從傘緣裡爬出 {n} 隻怪物！',
    ringSk: { cd: 8, n: 7, mul: 1.5, r: 2.6, delay: 1.2, txt: '蛇群撲咬！', col: 0xff1744 } },   // 最強的王
});
// 第 102 輪：GPT 的蒸氣龐克三隻：螃蟹、螳螂蝦＝船艙裡的小王；蚌殼精＝守在鸚鵡螺號門口
Object.assign(D.MOBS, {
  steamClam:   { n: '蒸氣龐克蚌殼精', hp: 5200, atk: 88, def: 92, spd: 1.6, range: 6.5, gap: 1.5, h: 2.4, ranged: '#7bd0c9', boss: true, rescue: 1, thorns: 20, blindHit: 20 },   // 守門：很硬、反傷、遠程水砲
  steamCrab:   { n: '蒸氣龐克螃蟹',   hp: 4600, atk: 92, def: 82, spd: 3.0, range: 2.5, gap: 1.35, h: 2.3, boss: true, rescue: 1, thorns: 15,
    ringSk: { cd: 10, n: 3, mul: 1.4, r: 2.4, delay: 1.0, txt: '蒸氣鉗擊！' } },
  steamMantis: { n: '蒸氣龐克螳螂蝦', hp: 4000, atk: 106, def: 56, spd: 4.6, range: 2.9, gap: 0.95, h: 2.3, boss: true, rescue: 1, dodge: 18 },     // 快、出拳最痛
});
D.FOREST.bosses.push(
  { id: 'steamClam', x: 81, z: CZ + 44, lv: 84, respawn: 240, noMap: true },
  { id: 'steamCrab', x: -8, z: -866, lv: 88, respawn: 240, noMap: true },
  { id: 'steamMantis', x: -2, z: -886, lv: 90, respawn: 240, noMap: true },
);
D.FOREST.bosses.push(
  { id: 'gshark', x: -82, z: CZ - 26, lv: 72, respawn: 300, noMap: true },
  { id: 'plobster', x: -76, z: CZ + 30, lv: 74, respawn: 300, noMap: true },
  { id: 'soctopus', x: 82, z: CZ - 27, lv: 80, respawn: 320, noMap: true },
  { id: 'seaslug', x: 64, z: CZ + 17, lv: 82, respawn: 320, noMap: true },
  { id: 'deepdread', x: 26, z: -906, lv: 95, respawn: 480, noMap: true, drop: ['sword', 'bloodMoon'] }, // 第 107 輪：第一次打倒掉血月魔劍
);
// ── 船艙小怪（Lv 84～92，越往深處越強；比所有地圖都強）────────────────
Object.assign(D.MOBS, {
  skcrew:     { n: '骷髏船員',   hp: 600, atk: 64, def: 36, spd: 4.2, range: 1.6, gap: 1.1, h: 1.6, dodge: 12 },
  coralzomb:  { n: '珊瑚礁殭屍', hp: 950, atk: 60, def: 52, spd: 2.6, range: 1.5, gap: 1.4, h: 1.7, poison: 0.15, thorns: 15 },
  barnspider: { n: '藤壺蜘蛛',   hp: 500, atk: 66, def: 42, spd: 5.6, range: 1.4, gap: 1.0, h: 1.0, poison: 0.18 },
  mstar:      { n: '異變海星',   hp: 540, atk: 62, def: 30, spd: 3.0, range: 6.5, gap: 1.6, h: 1.1, ranged: '#ff7043', blindHit: 20 },
});
D.FOREST.zones.push({ n: '鸚鵡螺號內部', icon: '⚙', ...cabin, zRev: true, noMap: true, lv: [84, 92], mobs: ['skcrew', 'skcrew', 'coralzomb', 'barnspider', 'barnspider', 'mstar'] });
for (const [i, mob] of ['skcrew', 'coralzomb', 'barnspider', 'mstar'].entries())
  D.BOUNTIES.push({ id: 'canal_' + mob, mob, need: 12, gold: 4200 + i * 300, xp: 1500 + i * 120, cans: 3, canal: true });
for (const [mob, gold, xp, cans] of [['steamClam', 18000, 4200, 10], ['steamCrab', 22000, 5000, 12], ['steamMantis', 24000, 5400, 12]])
  D.BOUNTIES.push({ id: 'canal_' + mob, mob, boss: true, need: 1, gold, xp, cans, canal: true });
for (const [i, mob] of ['gshark', 'plobster', 'soctopus', 'seaslug', 'deepdread'].entries())
  D.BOUNTIES.push({ id: 'canal_' + mob, mob, boss: true, need: 1, gold: i < 4 ? 14000 + i * 1500 : 40000, xp: i < 4 ? 3200 + i * 300 : 9000, cans: i < 4 ? 8 : 20, canal: true });

// ── 船艙小怪的像素圖（朝右）──────────────────────────────────────────
const cache = {};
const mk = (key, w, h, fn) => { if (cache[key]) return cache[key]; const c = A.cv(w, h), g = c.getContext('2d'); fn((x, y, ww, hh, col) => px(g, x, y, ww, hh, col)); A.outline(c, '#0b1418'); return (cache[key] = c); };
A.registerMobArt({
  // 骷髏船員：紅頭巾、眼罩、破爛條紋衫、生鏽彎刀
  skcrew: f => mk('skcrew' + f, 20, 27, p => {
    const s = f ? 1 : 0;
    p(7, 21, 2, 5 - s, '#e8e2cf'); p(11, 21, 2, 4 + s, '#e8e2cf'); p(6, 25 - s, 3, 1, '#5d4037'); p(11, 25 + s - 1, 3, 1, '#5d4037');
    p(6, 12, 8, 9, '#1f3b63'); for (let y = 13; y < 21; y += 2) p(6, y, 8, 1, '#e3e8ef'); p(8, 19, 2, 2, '#c8b88a'); p(12, 15, 1, 2, '#c8b88a');
    p(5, 18, 10, 2, '#4e342e');
    p(4, 13, 2, 6, '#e8e2cf'); p(14, 13, 2, 5, '#e8e2cf');
    p(15, 9 + s, 1, 8, '#9e8e7a'); p(16, 8 + s, 1, 8, '#b0a593'); p(14, 16 + s, 3, 1, '#6d4c41'); p(15, 17 + s, 1, 2, '#3e2723');
    p(6, 3, 8, 8, '#f1ecdc'); p(7, 9, 6, 2, '#d8d0bb'); p(8, 11, 4, 1, '#bdb39b');
    p(10, 6, 2, 2, '#1a1a1a'); p(7, 6, 2, 1, '#1a1a1a'); p(6, 5, 8, 1, '#1a1a1a'); p(8, 9, 1, 1, '#555'); p(10, 9, 1, 1, '#555');
    p(5, 1, 10, 3, '#c62828'); p(6, 0, 7, 1, '#e53935'); p(3, 2, 3, 2, '#c62828'); p(2, 4, 2, 2, '#b71c1c'); p(8, 2, 1, 1, '#ffeb3b');
  }),
  // 珊瑚礁殭屍：發綠的皮、身上長滿粉紅色／橘色珊瑚跟藤壺
  coralzomb: f => mk('coralzomb' + f, 22, 27, p => {
    const s = f ? 1 : 0;
    p(7, 21, 3, 5 - s, '#4e5d45'); p(12, 21, 3, 4 + s, '#4e5d45'); p(6, 25 - s, 4, 1, '#2e3328'); p(12, 25 + s - 1, 4, 1, '#2e3328');
    p(6, 12, 10, 10, '#5b6e7a'); p(7, 13, 8, 2, '#71858f'); p(8, 18, 3, 3, '#435561'); p(13, 15, 2, 4, '#7a8f63');
    p(15, 13, 6, 2, '#7c9a6b'); p(19, 13 + s, 2, 3, '#7c9a6b'); p(3, 14, 3, 6, '#6d8a5c');
    p(7, 4, 8, 8, '#88a676'); p(8, 10, 6, 2, '#6e8a5d'); p(12, 6, 2, 2, '#fff59d'); p(13, 7, 1, 1, '#b71c1c'); p(9, 7, 1, 1, '#263238'); p(10, 10, 3, 1, '#3e2723');
    // 珊瑚（頭、肩膀）
    p(4, 1, 1, 5, '#ff7a9a'); p(3, 2, 1, 1, '#ff7a9a'); p(5, 3, 1, 1, '#ff7a9a'); p(6, 2, 1, 3, '#ff8a65'); p(2, 0, 1, 2, '#ffb3c4');
    p(15, 9, 1, 4, '#ff8a65'); p(16, 8, 1, 2, '#ff8a65'); p(17, 10, 1, 3, '#ff7a9a'); p(18, 9, 1, 1, '#ffb3c4');
    p(5, 12, 2, 2, '#ff7a9a'); p(4, 11, 1, 1, '#ffb3c4');
    for (const [x, y] of [[8, 14], [11, 16], [14, 19], [7, 20], [9, 5]]) { p(x, y, 2, 1, '#e0ddd0'); p(x, y - 1, 1, 1, '#f5f3ea'); }
  }),
  // 藤壺蜘蛛：背上是一整團藤壺，八隻腳，紅眼睛
  barnspider: f => mk('barnspider' + f, 26, 17, p => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 4; i++) { const x = 4 + i * 5, k = (i + s) % 2; p(x - 2, 9 + k, 3, 1, '#4e342e'); p(x - 3, 10 + k, 1, 5 - k, '#3e2723'); p(x + 1, 9 + (1 - k), 3, 1, '#4e342e'); p(x + 4, 10 + (1 - k), 1, 5 - (1 - k), '#3e2723'); }
    p(5, 5, 15, 7, '#6d6a5f'); p(6, 4, 13, 2, '#827e70'); p(19, 7, 4, 4, '#5d4a3a');
    for (const [x, y, r] of [[7, 3, 2], [11, 2, 3], [16, 3, 2], [9, 6, 2], [14, 6, 2]]) { p(x - r + 1, y + 1, r * 2, r, '#d6d1c0'); p(x - r + 2, y, r * 2 - 2, 1, '#efeadb'); p(x, y + 1, 1, 1, '#4a463e'); }
    p(21, 8, 1, 1, '#ff1744'); p(22, 9, 1, 1, '#ff1744'); p(21, 10, 1, 1, '#ff5252'); p(23, 10, 1, 2, '#2b1d16');
  }),
  // 異變海星：橘紅色五條腕、中間長出一顆紫色大眼、發光的斑點
  mstar: f => mk('mstar' + f, 22, 21, p => {
    const s = f ? 1 : 0, cx = 11, cy = 11;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * Math.PI * 2 / 5 + (s ? 0.12 : 0);
      for (let r = 0; r < 10; r++) { const w = Math.max(1, Math.round(3.4 - r * 0.32)), x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.9); p(x - (w >> 1), y - (w >> 1), w, w, r % 3 ? '#e8553a' : '#ff7a50'); }
      const x = Math.round(cx + Math.cos(a) * 6), y = Math.round(cy + Math.sin(a) * 5.4); p(x, y, 1, 1, '#ffe082');
    }
    p(cx - 3, cy - 3, 7, 7, '#d84315'); p(cx - 2, cy - 2, 5, 5, '#7b1fa2'); p(cx - 1, cy - 2, 3, 4, '#e1bee7'); p(cx, cy - 1 + s, 1, 2, '#1a0026');
    p(cx - 4, cy + 3, 1, 1, '#76ff03'); p(cx + 4, cy - 4, 1, 1, '#76ff03');
  }),
});

// ── 進出船艙 ─────────────────────────────────────────────────────────
const hasKey = () => !!((G.S.seen || {}).nautOpen || (G.S.qitems && (G.S.qitems.nautKey || G.S.qitems.ammoPack))); // 第 130 輪：閘門開過一次就永久開著 // 第 123 輪：鑰匙換成彈藥包後，舊船照樣進得去
function travel(x, z) {
  if (G.CB.duel() || G.DG.active() || G.DJ.active() || G.TD.active()) return;
  G.UI.closeModal(); G.CB.clearMobs(); W.teleport(x, z);
  for (const [i, u] of G.CB.units.filter(u => u.owner || u.companion).entries()) {
    const spot = W.freeNear(x + (i % 2 ? 1 : -1) * (1.1 + (i % 3) * 0.3), z + (z < -800 ? -0.8 : 0.8), 2.6);
    if (spot) { u.x = spot.x; u.z = spot.z; u.tg = null; }
  }
  G.S.pos = { x, z }; G.game.save(); G.UI.hud();
}
function wreck() {
  const img = `<img class="pxi" style="max-width:100%;image-rendering:pixelated" src="assets/canal-expansion/nautilus-wreck.png" alt="">`;
  if (!hasKey()) {
    G.UI.modal(`<h2>⚓ ${t('鸚鵡螺號')}</h2>${img}<p>${t('陳舊的高科技潛水艇、感覺使用好多年')}</p>
      <p class="dim small">${t('船身長滿藤壺和珊瑚，艙門被一道厚重的閘門鎖住。閘門中間有個鸚鵡螺形狀的鑰匙孔。')}</p>
      <div class="mbtns"><button class="btn" data-close>${t('離開')}</button></div>`);
    return;
  }
  const first = !(G.S.seen ||= {}).nautOpen;
  G.UI.modal(`<h2>⚓ ${t('鸚鵡螺號')}</h2>${img}
    <p>${t(first ? '你拿出星際快遞船長送的「鸚鵡螺號鑰匙」，插進閘門中間的鑰匙孔——「喀啦、喀啦」，生鏽的齒輪轉了起來，厚重的閘門冒著蒸氣慢慢打開了。' : '閘門開著，裡面傳來滴答的水聲，還有某種東西在黑暗中蠕動的聲音……')}</p>
    <p class="dim small">${t('⚠ 船艙裡的怪物非常強（Lv 84～92），最深處好像有什麼巨大的東西。')}</p>
    <div class="mbtns"><button class="btn" data-close>${t('離開')}</button><button class="btn gold" data-nt-in="1">${t('🚪 進入鸚鵡螺號')}</button></div>`);
  if (first) { G.S.seen.nautOpen = 1; G.game.save(); }
}
NT.enter = id => {
  if (id === 'nautilusWreck') { wreck(); return true; }
  if (id === 'nautilusExit') { const d = wreckDoor(); travel(d[0], d[1] + 0.6); G.UI.toast(t('回到了腔棘魚的古老淺沼')); return true; }
  return false;
};
if (G.CX) { const e0 = G.CX.enter; G.CX.enter = id => NT.enter(id) || e0(id); }
document.addEventListener('click', e => {
  if (e.target.closest('[data-nt-in]')) { if (!hasKey()) return; travel(...arrival); G.UI.toast(t('進入了鸚鵡螺號內部')); }
  const tp = e.target.closest('[data-nt-tp]');
  if (tp) { if (G.MM) G.MM.close(); NT.toCanal(); }
  if (e.target.closest('[data-nt-home]')) NT.toHome();
});

// ── 第 101 輪：跟運河之都的市長講過話 → 開啟「運河之都」傳送點（地圖上的按鈕）──────
NT.toCanal = () => {
  if (G.CB.duel()) return;
  if (G.DG.active()) { G.UI.toast(t('在地牢裡不能傳送')); return; }
  if (G.DJ.active()) { G.UI.toast(t('在訓練場裡不能傳送，先離開')); return; }
  if (G.TD.active()) { G.UI.toast(t('防衛戰中不能看大地圖、也不能傳送')); return; }
  travel(0, CZ + 9.5); G.UI.toast(t('傳送到「{n}」', { n: t('運河之都') })); // 第 109 輪：噴水池正下方站著黃昏卿，落點往下移
};
// 第 103 輪：更新前就跟市長講過話（看過市長、打過防衛戰）的存檔也直接開
NT.canTp = () => { const S = G.S; if (!S.canalTp && ((S.seen && S.seen.canalMayor) || (S.td && (S.td.met || S.td.max)))) S.canalTp = 1; return !!S.canalTp; };
NT.tpButton = () => NT.canTp() ? `<button class="btn sm gold" data-nt-tp="1">⛲ ${t('傳送到運河之都')}</button>` : '';
// 第 108 輪：每一張地圖都有「回到鬼島」「傳送到運河之都」兩個按鈕
NT.toHome = () => {
  if (G.CB.duel()) return;
  if (G.DG.active()) { G.UI.toast(t('在地牢裡不能傳送')); return; }
  if (G.DJ.active()) { G.UI.toast(t('在訓練場裡不能傳送，先離開')); return; }
  if (G.TD.active()) { G.UI.toast(t('防衛戰中不能看大地圖、也不能傳送')); return; }
  const house = D.PLACES.house.door, station = D.PLACES.airshipStation.door;
  const [x, z] = G.S.house ? [house[0], house[1] + 0.8] : [station[0], station[1] + 1];
  if (G.MM) G.MM.close(); travel(x, z); G.S.pos = { x, z }; G.UI.toast(t('回到了福爾摩沙鬼島'));
};
// 第 129 輪：不管在哪張地圖，統一只放一顆「飛空艇地圖」（不再分回到鬼島／傳送到運河之都）
NT.mapBtns = () => (G.MM ? G.MM.townBtn() : '') + G.AT.mapBtn(); // 第 136 輪：加上該地區的村子傳送
const at0 = G.AT.enter;
G.AT.enter = id => {
  if (id === 'canalMayor' && !G.S.canalTp) { G.S.canalTp = 1; G.game.save(); setTimeout(() => G.UI.toast(t('開啟運河之都傳送點。')), 400); }
  return at0(id);
};

// ── 船艙場景（GPT 原型：鋼板走廊串連六個艙室，隔板只在交錯的閥門處留通道）────
const brass = '#b78a53', iron = '#3f4348';
const box = (x, y, z, w, h, d, col, solid = false) => W.box(x, y, z, w, h, d, col, solid);
function tube(a, b, r, color = '#98623b') {
  const from = new T.Vector3(...a), to = new T.Vector3(...b), v = to.clone().sub(from);
  const mesh = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), 8), new T.MeshLambertMaterial({ color }));
  mesh.position.copy(from).lerp(to, 0.5); mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  W.scene.add(mesh);
}
const bulkheads = [[-897, [[13, 22], [31, 39]]], [-879, [[-35, -25], [-19, -10]]], [-861, [[13, 24], [31, 40]]]];
const bronze = '#956039', rim = '#c39352', hull = '#354747', glass = '#248879';
const racks = [[-33,-851],[-18,-852],[34,-853]];
const boilers = [[-36,-870],[-23,-870],[37,-872]];
const consoles = [[12,-872],[35,-888],[-4,-914],[6,-914]];
const tanks = [[-39,-911],[-31,-911],[-23,-911]];
const crane = [22,-850];
const lab = [-29,-903];
const helm = [1,-910];

function disc(x,y,z,r,depth,color) {
  tube([x,y,z-depth/2],[x,y,z+depth/2],r,color);
}
function gauge(x,y,z,r) {
  disc(x,y,z,r,.14,rim);
  disc(x,y,z+.085,r*.75,.07,'#e4c995');
  tube([x,y,z+.13],[x+r*.32,y+r*.45,z+.13],r*.075,iron);
}
function torpedoRack(x,z) {
  box(x,0,z,9.6,.32,3.6,iron,true);
  for(const dx of [-3.1,3.1]) {
    box(x+dx,.32,z,.38,2.8,2.85,hull);
    box(x+dx,1.08,z,.46,.2,3.2,rim);
    box(x+dx,2.37,z,.46,.2,3.2,rim);
  }
  for(const y of [.85,2.14]) {
    tube([x-3.6,y,z+.64],[x+3,y,z+.64],.51,bronze);
    const nose = new T.Mesh(new T.ConeGeometry(.51,1.25,8),new T.MeshLambertMaterial({color:rim}));
    nose.rotation.z = Math.PI/2;
    nose.position.set(x-4.19,y,z+.64);
    W.scene.add(nose);
    for(const dx of [-2.3,.9])tube([x+dx,y,z+.64],[x+dx+.25,y,z+.64],.55,rim);
    box(x+2.9,y-.08,z+.64,1.2,.16,1.84,iron);
    box(x+2.9,y-.8,z+.64,1.2,1.6,.16,iron);
  }
}
function loadingCrane(x,z) {
  for(const dz of [-1,1])box(x-2,.025,z+dz,15,.12,.16,bronze);
  for(let dx=-9;dx<=5;dx++)box(x+dx,.024,z,.18,.08,2.6,iron);
  box(x,0,z,4,.55,2.8,hull,true);
  box(x+.9,.55,z,1.24,1.7,1.28,iron);
  const joints=[[x+.9,2.1,z],[x+1.25,5.6,z],[x-3.3,7.1,z],[x-5,4.9,z]];
  for(let i=1;i<joints.length;i++)tube(joints[i-1],joints[i],.28,bronze);
  for(const [xx,y,zz] of joints)disc(xx,y,zz,.55,.72,rim);
  tube([x-5,4.8,z],[x-5,3,z],.06,iron);
  for(const side of [-1,1]) {
    tube([x-5,3,z],[x-5+.7*side,2.65,z],.12,rim);
    tube([x-5+.7*side,2.65,z],[x-5+.42*side,2.14,z],.12,rim);
  }
}
function boiler(x,z) {
  box(x,0,z,6,.45,4,hull,true);
  for(const [r,y] of [[1.75,1.99],[1.82,2.04]])disc(x,y,z,r,3,r===1.75?iron:bronze);
  disc(x,2.04,z+1.53,1.63,.15,hull);
  gauge(x,2.9,z+1.68,.54);
  box(x,.68,z+1.61,2,.97,.2,'#332621');
  for(let dx=-.72;dx<=.73;dx+=.36)box(x+dx,.8,z+1.75,.15,.67,.06,'#ebac5f');
  tube([x,3.28,z-.75],[x,5.1,z-.75],.37);
  tube([x,5.1,z-.75],[x+2,5.1,z-.75],.37);
  for(const dx of [-2.4,2.4]) {
    tube([x+dx,.45,z],[x+dx,2.65,z],.22);
    gauge(x+dx,2.7,z,.4);
  }
}
function consoleBank(x,z) {
  box(x,0,z,5.5,.36,2.2,iron,true);
  box(x,.36,z,5.1,1.45,1.84,hull);
  box(x,1.81,z,5.22,.16,1.96,rim);
  box(x,1.97,z-.43,5,.91,.8,bronze);
  for(const dx of [-1.75,-.9])gauge(x+dx,2.45,z,.27);
  box(x+.92,2.05,z,1.75,.62,.07,'#144b48');
  for(let i=0;i<5;i++) {
    box(x+.3+i*.26,2.13,z+.055,.12,.1+(i%3)*.09,.024,'#84d5ac');
    box(x-1.9+i*.82,1.96,z+.62,.26,.09,.23,i%2?'#e0a34f':'#6ea594');
  }
}
function cultureTank(x,z,i) {
  box(x,0,z,4,.28,3.8,iron,true);
  for(const [low,high,r,color] of [[.28,.8,1.52,bronze],[.8,4.83,1.31,glass],[4.83,5.24,1.51,rim],[5.24,5.53,1.02,bronze]]) {
    tube([x,low,z],[x,high,z],r,color);
  }
  const c=A.cv(36,46),g=c.getContext('2d');
  g.fillStyle='#43a994';g.fillRect(0,0,36,46);
  g.fillStyle='#17665e';g.fillRect(0,0,5,46);g.fillRect(30,0,6,46);
  for(const [xx,yy,w] of [[8,8,2],[28,15,2],[12,33,2],[23,5,2],[26,38,1]])px(g,xx,yy,w,w,'#8bdbbc');
  g.fillStyle='#214b50';g.beginPath();g.ellipse(18,17+i*2,9,6,0,0,Math.PI*2);g.fill();
  for(let k=0;k<4;k++){g.fillRect(11+k*4,19+i*2,2,11-k);g.fillRect(9+k*4,27+i*2-k,3,2);}
  px(g,15,17+i*2,2,2,'#cde4b2');px(g,22,16+i*2,2,2,'#cde4b2');
  px(g,5,4,2,37,'#9fd7b4');
  const panel = new T.Mesh(new T.PlaneGeometry(2.35,3.82),new T.MeshLambertMaterial({map:W.tex(c)}));
  panel.position.set(x,2.82,z+1.32);W.scene.add(panel);
  tube([x,5.53,z],[x,5.53,z-3],.19,bronze);
}
function pilothouse(x,z) {
  box(x,.02,z,17,.22,8,hull);
  for(const dx of [-5.4,0,5.4]) {
    disc(x+dx,4.15,z-8,1.98,.24,rim);
    disc(x+dx,4.15,z-7.84,1.69,.11,'#23536a');
    tube([x+dx-.9,4.8,z-7.74],[x+dx-.48,5.1,z-7.74],.1,'#558f9f');
  }
  box(x,0,z,1.9,.45,1.5,iron,true);
  box(x,.45,z,.55,1.67,.65,bronze);
  const points = Array.from({length:8},(_,i)=>[x+Math.cos(i*Math.PI/4)*1.06,2.34+Math.sin(i*Math.PI/4)*1.06,z+.42]);
  points.forEach((point,i)=>{
    tube(point,points[(i+1)%points.length],.1,rim);
    tube([x,2.34,z+.42],point,.07,bronze);
  });
  disc(x,2.34,z+.48,.23,.2,rim);
}
// 第 109 輪：新鸚鵡螺號（js/abyss-ship.js）共用這些機器
NT.kit = { box, tube, disc, gauge, torpedoRack, loadingCrane, boiler, consoleBank, cultureTank, pilothouse, deckTexture, brass, iron, bronze, rim, hull, glass };;
function deckTexture() {
  const c = A.cv(96, 96), g = c.getContext('2d');
  for (let y = 0; y < 96; y += 12) for (let x = 0; x < 96; x += 16) {
    const col = ['#595a55', '#65645d', '#5d5c56', '#55564f'][Math.floor(A.hash(x, y, 17) * 4)];
    px(g, x, y, 16, 12, '#3b3c39'); px(g, x + 1, y + 1, 14, 10, col); px(g, x + 2, y + 2, 1, 1, '#a09072'); px(g, x + 13, y + 9, 1, 1, '#8b806a');
  }
  return c;
}
NT.interior = () => {
  W.patch(deckTexture(), 0, -878, 96, 82, [6, 5], 0.012);
  for (const x of [-47.4, 47.4]) { box(x, 0, -878, 0.68, 4, 81, iron, true); tube([x, 2.54, -916], [x, 2.54, -840], 0.16); for (let z = -912; z < -839; z += 8) box(x, 2.3, z, 0.46, 0.46, 0.44, brass); }
  for (const z of [-918.4, -837.6]) box(0, 0, z, 95, 3.2, 0.63, iron, true);
  for (const [z, gaps] of bulkheads) {
    let left = -47.4;
    for (const [start, end] of [...gaps, [47.4, 47.4]]) {
      const width = start - left, x = (left + start) / 2;
      box(x, 0, z, width, 2.8, 0.77, iron, true); box(x, 2.8, z, width, 0.19, 0.97, brass); tube([left, 1.4, z + 0.48], [start, 1.4, z + 0.48], 0.12);
      for (let xx = left + 2; xx < start; xx += 4) { box(xx, 0, z + 0.45, 0.2, 2.2, 0.24, '#656060'); box(xx, 1.88, z + 0.6, 0.18, 0.24, 0.08, '#dcad64'); }
      if (end > start) { for (const edge of [start, end]) box(edge, 0, z, 0.38, 3.32, 0.94, brass); box((start + end) / 2, 3.12, z, end - start, 0.28, 1.02, '#574a3a'); box((start + end) / 2, 2.93, z + 0.54, 1.02, 0.13, 0.12, '#79c3b8'); }
      left = end;
    }
  }
  for(const point of racks)torpedoRack(...point);
  loadingCrane(...crane);
  for(const point of boilers)boiler(...point);
  for(const point of consoles)consoleBank(...point);
  tanks.forEach(([x,z],i)=>cultureTank(x,z,i));
  const [lx,lz]=lab;
  box(lx,0,lz,9,1.18,2.3,hull,true);
  box(lx,1.18,lz,9.4,.18,2.5,bronze);
  for(let i=0;i<5;i++) {
    const x=lx-3.4+i*1.55, h=.26+(i%3)*.19;
    tube([x,1.36,lz],[x,1.36+h,lz],.22,i%2?glass:'#799e6b');
    tube([x,1.36+h,lz],[x,1.53+h,lz],.1,rim);
  }
  pilothouse(...helm);
  for (const [x, z] of [[-14, -844], [14, -844], [-15, -865], [9, -883], [22, -904], [35, -900]]) { box(x, 0, z, 0.16, 2.7, 0.18, iron); box(x, 2.45, z, 0.43, 0.38, 0.41, '#e8bb76'); box(x, 2.83, z, 0.58, 0.13, 0.54, brass); }
  box(0, 0, -839, 5, 0.29, 1.6, brass);
  // 最深處：Boss 房的地上畫一圈生鏽的符文
  const ring = A.cv(64, 64), g = ring.getContext('2d');
  for (const [r, col] of [[30, '#6d2b2b'], [26, '#a1453a'], [21, '#5a2626']]) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, r, 0, Math.PI * 2); g.stroke(); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; px(g, Math.round(32 + Math.cos(a) * 28), Math.round(32 + Math.sin(a) * 28), 2, 2, '#ff8a65'); }
  const mesh = new T.Mesh(new T.PlaneGeometry(18, 18), new T.MeshLambertMaterial({ map: W.tex(ring), transparent: true, alphaTest: 0.5, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(26, 0.02, -906); W.scene.add(mesh);
  buildShades();
};
// 第 106 輪：隔板擋視線。艙室＝被三道隔板切成的四段；站在閥門通道口（離隔板 1.8 內、在缺口裡）算兩邊都看得到
const inCabin = (x, z) => x > cabin.x0 && x < cabin.x1 && z > cabin.z0 && z < cabin.z1;
const lines = bulkheads.map(([l, gaps]) => [l, gaps]).sort((a, b) => b[0] - a[0]); // -861, -879, -897（由門口往深處）
function cellMask(x, z) {
  if (!inCabin(x, z)) return -1;
  let band = 0, m = 0;
  for (const [l] of lines) if (z < l) band++;
  m = 1 << band;
  lines.forEach(([l, gaps], j) => { if (Math.abs(z - l) < 1.8 && gaps.some(([a, b]) => x > a - 0.3 && x < b + 0.3)) m |= (1 << j) | (1 << (j + 1)); });
  return m;
}
NT.see = (a, b) => { const ma = cellMask(a.x, a.z), mb = cellMask(b.x, b.z); return ma < 0 || mb < 0 || (ma & mb) !== 0; };
const shades = [];
function buildShades() {
  shades.length = 0;
  // 第 107 輪：GPT 新的機器很高（吊臂 7 公尺），改用一段一段的暗色方塊：
  // 玩家「後面」（比較深、離鏡頭遠）的艙室用 8 公尺高的方塊整個蓋住；「前面」（靠鏡頭）的壓低，免得投影蓋到玩家這段
  const edges = [cabin.z1, ...lines.map(([l]) => l), cabin.z0];
  const geo = new T.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
  for (let i = 0; i < 4; i++) {
    const zs = edges[i] - (i ? 0.45 : 0), zn = edges[i + 1] + (i < 3 ? 0.45 : 0), m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#05070c', transparent: true, opacity: 0, depthWrite: false }));
    m.scale.set(cabin.x1 - cabin.x0 + 1, 3, zs - zn); m.position.set(0, 0, (zs + zn) / 2); m.renderOrder = 5; m.visible = false; W.scene.add(m); shades.push(m);
  }
}
NT.fog = (P, units, dt) => {
  if (!shades.length) return;
  const pm = cellMask(P.x, P.z), on = pm >= 0, deep = on ? 31 - Math.clz32(pm) : 0;
  shades.forEach((m, i) => {
    const want = on && !(pm & (1 << i)) ? 0.88 : 0; m.material.opacity += (want - m.material.opacity) * Math.min(1, dt * 6); m.visible = m.material.opacity > 0.01;
    m.scale.y = i > deep ? 8 : 3.1;
  });
  for (const u of units) if (u.team === 1 && u.s) { const v = !on || NT.see(P, u); if (u.s.visible !== v && u.alive) { u.s.visible = v; if (u.sh) u.sh.visible = v; } }
};
NT.cabinMap = () => {
  G.UI.modal(`<h2>${t('鸚鵡螺號內部')}</h2><canvas class="canal-local-map" width="288" height="246" aria-label="${t('鸚鵡螺號內部地圖')}"></canvas>
    <p class="dim small">🚪 ${t('出口')}　🦀 ${t('蒸氣龐克螃蟹')}　🦐 ${t('蒸氣龐克螳螂蝦')}　💀 ${t('遠古深海恐懼')}　● ${t('目前位置')}</p><div class="mbtns">${NT.mapBtns()}<button class="btn" data-close>${t('關閉')}</button></div>`);
  const g = document.querySelector('.canal-local-map').getContext('2d'), x = v => (v - cabin.x0) * 3, z = v => (v - cabin.z0) * 3;
  g.fillStyle = '#686058'; g.fillRect(0, 0, 288, 246); g.fillStyle = '#35343b';
  for (const [line, gaps] of bulkheads) { let from = cabin.x0; for (const [a, b] of [...gaps, [cabin.x1, cabin.x1]]) { g.fillRect(x(from), z(line), x(a) - x(from), 4); from = b; } }
  for (const [points,color] of [[[...racks,crane],'#b58b57'],[[...boilers,...consoles,helm],'#a37650'],[[...tanks,lab],'#65a89c']]) {
    g.fillStyle=color; for(const [xx,zz] of points)g.fillRect(x(xx)-5,z(zz)-3,11,7);
  }
  g.font = '14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🚪', x(0), z(-840)); g.fillText('💀', x(26), z(-906)); g.fillText('🦀', x(-8), z(-866)); g.fillText('🦐', x(-2), z(-886));
  const p = W.pos(); g.fillStyle = '#ffdf9e'; g.beginPath(); g.arc(x(p.x), z(p.z), 4, 0, Math.PI * 2); g.fill();
};
})();
