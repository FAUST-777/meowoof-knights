// 第 124 輪：固定班底 NPC 分身（G.NC）——同一個 NPC 也出現在別的地圖，對話直接帶你去
//   運河之都噴水池旁：修女（下地牢）、武道訓練場的黃衣光頭教練（進訓練場）
//   鬼島自宅右邊：湖中女神（守女神打過 10 波）→ 防衛戰；黃昏卿（開了新鸚鵡螺號）→ 新鸚鵡螺號；從這裡進去的，出來也回到自宅
//   凱莫堡廣場：雕像外圍＝女神／黃昏卿／吸貓嚕狗店長（照條件出現）＋裝備店／馬廄／冒險者公會／修女／訓練場（一定在）
//              雕像下方＝傑克特、卡莉、校長 老米（白髮惡魔獵人、銀色背心＋綠色衣服）：講凱莫堡學院被怪物佔領的故事
window.G = window.G || {};
(function () {
const { A, D, W } = G, NC = G.NC = {}, t = (s, p) => G.t(s, p), px = A.px;
const CANAL = -645, KZ = -1175 + 8; // 噴水池中心；凱莫堡廣場中心（雕像）
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const face = (art, h = 72) => `<img class="pxi" style="height:${h}px" src="${art(0).toDataURL()}" alt="">`;
const say = (title, art, lines, btns) => G.UI.modal(`<h2>${title}</h2><div class="story talk">${face(art)}<p>${lines.map(s => s.startsWith('（') ? `<small class="dim">${t(s)}</small>` : `「${t(s)}」`).join('<br>')}</p></div><div class="mbtns">${btns || close()}</div>`);

// ── 從哪裡進去，出來就回到哪裡（地牢、訓練場、防衛戰、新鸚鵡螺號）──────────────
let ret = null;
NC.from = (x, z) => { ret = { x, z }; };
NC.back = () => {
  if (!ret) return false; const { x, z } = ret; ret = null;
  W.teleport(x, z); G.S.pos = { x, z };
  for (const [i, u] of G.CB.units.filter(u => u.owner || u.companion || u === G.CB.mate()).entries()) { const s = W.freeNear(x + (i % 2 ? 1 : -1) * (1.1 + (i % 3) * .3), z + .8, 2.6); if (s) { u.x = s.x; u.z = s.z; u.tg = null; } }
  G.game.save(); return true;
};

// ── 校長 老米：白髮往後梳、短鬍渣、綠色衣服＋銀色背心、背上兩把劍（惡魔獵人）────────
const cache = {};
const mk = (key, w, h, fn) => { if (cache[key]) return cache[key]; const c = A.cv(w, h), g = c.getContext('2d'); fn((x, y, ww, hh, col) => px(g, x, y, ww, hh, col)); A.outline(c, '#0d0b12'); return (cache[key] = c); };
const mimi = f => mk('mimi' + f, 22, 31, p => {
  const b = f % 2;
  p(14, 4, 1, 14, '#5d4037'); p(16, 5, 1, 13, '#8d8d8d'); p(13, 3, 3, 1, '#c9a24e'); p(15, 4, 3, 1, '#cfd8dc');                 // 背上兩把劍
  p(7, 24, 3, 5, '#2b2b33'); p(12, 24, 3, 5, '#2b2b33'); p(6, 29, 4, 2, '#3e2723'); p(12, 29, 4, 2, '#3e2723');                // 褲子、靴子
  p(6, 13 + b, 10, 11 - b, '#2e7d32'); p(4, 14 + b, 2, 8, '#2e7d32'); p(16, 14 + b, 2, 8, '#2e7d32');                           // 綠色衣服
  p(7, 13 + b, 8, 9 - b, '#b0bec5'); p(10, 13 + b, 2, 9 - b, '#2e7d32'); p(7, 13 + b, 8, 1, '#eceff1'); p(8, 16 + b, 1, 1, '#78909c'); p(13, 16 + b, 1, 1, '#78909c'); // 銀色背心
  p(6, 21, 10, 2, '#4e342e'); p(10, 21, 2, 2, '#c9a24e');                                                                       // 皮帶
  p(4, 22, 2, 2, '#e0b894'); p(16, 22, 2, 2, '#e0b894');
  const y = 3 + b;
  p(7, y + 1, 8, 8, '#e0b894'); p(9, y + 9, 4, 1, '#e0b894');                                                                   // 臉
  p(8, y + 4, 2, 1, '#cfd8dc'); p(12, y + 4, 2, 1, '#cfd8dc'); p(8, y + 5, 2, 1, '#6d8c5a'); p(12, y + 5, 2, 1, '#6d8c5a');       // 白眉毛、綠眼睛
  p(8, y + 7, 6, 2, '#bdbdbd'); p(10, y + 7, 2, 1, '#8d6e63');                                                                  // 白鬍渣
  p(6, y - 1, 10, 3, '#eceff1'); p(5, y, 2, 6, '#eceff1'); p(15, y, 2, 5, '#eceff1'); p(7, y - 2, 7, 1, '#ffffff'); p(4, y + 4, 2, 3, '#cfd8dc'); // 往後梳的白髮
  p(9, y + 2, 1, 3, '#b0846a');                                                                                                // 一道疤
});
NC.mimiArt = mimi;

// ── 名單 ─────────────────────────────────────────────────────────
const npc = k => f => A.npc(k, f);
const goddess = f => G.TD.goddessArt(f);
const godOk = () => !!(G.CF && G.CF.unlocked());
const duskOk = () => !!(G.NA && G.NA.unlocked());
const shopOk = () => !!(G.S.abyss && G.S.abyss.base && G.S.abyss.base.met);
const goDG = (x, z) => () => { G.UI.closeModal(); NC.from(x, z); G.DG.menu(); };
const goDJ = (x, z) => () => { G.UI.closeModal(); NC.from(x, z); G.DJ.menu(); };
const goTD = (x, z) => () => { G.UI.closeModal(); NC.from(x, z); G.TD.enter(); };
const goNA = (x, z) => () => { G.UI.closeModal(); NC.from(x, z); G.NA.dive(); };
const homeSpot = () => { const d = D.PLACES.house.door; return [d[0] + 5.6, d[1] + .6]; };
const L = [];
const add = (k, o) => { L.push({ k, ...o }); D.PLACES[k] = { n: o.n, x: o.x, z: o.z, door: [o.x, o.z + 1.3], small: true, talk: true, h: o.h || 1.7, labelH: o.labelH || (o.h || 1.7) + 1.3, fn: o.fn, nolabel: !!o.cond, nc: 1 }; };
// 運河之都噴水池右邊：修女、光頭教練
add('canalNun', { area: 'canal', n: '修女', fn: '⛪', x: 5.4, z: CANAL + .7, h: 1.7, art: npc('church'), enter: () => { NC.from(5.4, CANAL + 2.4); G.DG.menu(); } });
add('canalCoach', { area: 'canal', n: '光頭教練', fn: '🥋', x: 7.4, z: CANAL + 1.4, h: 1.8, art: npc('dojo'), enter: () => { NC.from(7.4, CANAL + 3); G.DJ.menu(); } });
// 鬼島自宅右邊：女神、黃昏卿
add('homeGoddess', { area: 'home', n: '湖中女神', fn: '💧', x: 34, z: .2, h: 2.6, labelH: 3.4, art: goddess, cond: godOk,
  enter: () => say('💧 ' + t('湖中女神'), goddess, ['騎士！我也來你家附近曬太陽了～', '想一起守湖的話，隨時跟我說，我們馬上出發！'], close() + `<button class="btn gold" data-nc="homeGoddess:go">💧 ${t('一起去守湖')}</button>`),
  go: () => goTD(...homeSpot())() });
add('homeDusk', { area: 'home', n: '黃昏卿', fn: '🌊', x: 36.6, z: .2, h: 2.3, labelH: 3.4, art: npc('canalDusk'), cond: duskOk,
  enter: () => say('🌒 ' + t('黃昏卿'), npc('canalDusk'), ['……我在這裡也放了一個傳送信標。', '新的鸚鵡螺號隨時可以出發。反正免費。'], close() + `<button class="btn gold" data-nc="homeDusk:go">🌊 ${t('登上新鸚鵡螺號')}</button>`),
  go: () => goNA(...homeSpot())() });
// 凱莫堡廣場：雕像外圍
const KS = (n, fn, x, z, art, enter, o = {}) => ({ area: 'kaer', n, fn, x, z: KZ + z, art, enter, ...o });
const kback = (x, z) => [x, KZ + z + 1.4];
add('kmSmith', KS('武器盔甲店', '⚒', -11, -4, npc('smith'), () => G.UI.openSheet('smith')));
add('kmStable', KS('馬廄', '🐴', -12.5, 2, npc('stable'), () => G.UI.openSheet('stable')));
add('kmGuild', KS('冒險者公會', '🏰', -11, 8, npc('guild'), () => G.GD.openBounties('canal')));
add('kmNun', KS('修女', '⛪', 11, -4, npc('church'), () => goDG(...kback(11, -4))()));
add('kmCoach', KS('光頭教練', '🥋', 12.5, 2, npc('dojo'), () => goDJ(...kback(12.5, 2))(), { h: 1.8 }));
add('kmShop', KS('吸貓嚕狗店長', '🏗', 11, 8, npc('abShop'), () => G.NA.shopTalk(), { cond: shopOk, h: 1.8 }));
add('kmGoddess', KS('湖中女神', '💧', -5, -8, goddess, () => say('💧 ' + t('湖中女神'), goddess, ['好冷喔……不過雪景好漂亮！', '想一起守湖的話，隨時跟我說！'], close() + `<button class="btn gold" data-nc="kmGoddess:go">💧 ${t('一起去守湖')}</button>`), { cond: godOk, h: 2.6, labelH: 3.4, go: () => goTD(...kback(-5, -8))() }));
add('kmDusk', KS('黃昏卿', '🌊', 5, -8, npc('canalDusk'), () => say('🌒 ' + t('黃昏卿'), npc('canalDusk'), ['連這種冰天雪地都有學校……', '新的鸚鵡螺號隨時可以出發。反正免費。'], close() + `<button class="btn gold" data-nc="kmDusk:go">🌊 ${t('登上新鸚鵡螺號')}</button>`), { cond: duskOk, h: 2.3, labelH: 3.4, go: () => goNA(...kback(5, -8))() }));
// 雕像下方：傑克特、卡莉、校長 老米
const STORY = [
  ['🧙 校長 老米', '我是凱莫堡學院的校長，老米。……你身上那兩條項鏈，貓學派跟狗學派的？原來是學院的學生啊。'],
  ['🧙 校長 老米', '說來丟臉。有幾個學生不想上課，偷偷在地下室畫了召喚陣——結果從地獄叫出一大堆怪物。'],
  ['🧙 校長 老米', '女妖、食屍鬼、殭屍、魅魔、邪惡術師、女水鬼、狼人……整座學院城堡都被牠們佔領了。'],
  ['⚔ 惡魔獵人傑克特', '我們幾個在外面守著，不讓怪物跑到廣場上。可是城堡裡面又暗又大，房間一間接一間。'],
  ['🌿 卡莉', '牆兩邊互相看不到，要一間一間打過去才行。'],
  ['🧙 校長 老米', '拜託你進城堡把學院奪回來。學生要繼續上學——學院才收得到學費啊！'],
];
const storyArt = { '🧙 校長 老米': mimi, '⚔ 惡魔獵人傑克特': npc('jakt'), '🌿 卡莉': npc('kali') };
function story(i = 0) {
  const [who, line] = STORY[i], last = i === STORY.length - 1;
  if (last) { (G.S.seen ||= {}).kmStory = 1; G.game.save(); }
  G.UI.modal(`<h2>${who.split(' ')[0]} ${t(who.split(' ').slice(1).join(' '))}</h2><div class="story talk">${face(storyArt[who])}<p>「${t(line)}」</p></div>
    <div class="mbtns">${last ? close() + `<button class="btn gold" data-nc="kmMimi:gate">🏰 ${t('去城門')}</button>` : `<button class="btn gold" data-nc="kmMimi:${i + 1}">▶ ${t('繼續')}</button>`}</div>`);
}
add('kmMimi', KS('校長 老米', '', 0, 5.6, mimi, () => story(0), { h: 1.85 }));
add('kmJakt', KS('惡魔獵人傑克特', '', -2.6, 5.2, npc('jakt'), () => say('⚔ ' + t('惡魔獵人傑克特'), npc('jakt'), [(G.S.seen || {}).kmStory ? '城堡裡的狼人最兇，小心點。我們在外面幫你守著。' : '先跟校長聊聊吧，他有事要拜託你。']), { h: 1.85 }));
add('kmKali', KS('卡莉', '', 2.6, 5.2, npc('kali'), () => say('🌿 ' + t('卡莉'), npc('kali'), [(G.S.seen || {}).kmStory ? '女水鬼身上的水會讓你中毒又變慢……帶點藥水進去吧。' : '校長在等你喔。']), { h: 1.7 }));
for (const k of ['kmMimi', 'kmJakt', 'kmKali']) delete D.PLACES[k].fn;

// ── 建造（跟著各地圖一起建，場地切換時一起顯示／隱藏）────────────────
const live = {};
NC.build = area => {
  for (const e of L) {
    if (e.area !== area || live[e.k]) continue;
    const s = W.spr(e.art(0), e.h || 1.7, e.x, e.z), sh = W.shadow(e.x, e.z, .4);
    live[e.k] = { e, s, sh, on: null, f: 0 };
    if (!e.cond) { W.pickable(s, e.k); W.solid({ x0: e.x - .35, x1: e.x + .35, z0: e.z - .3, z1: e.z + .3 }); }
  }
};
if (G.CF) { const b0 = G.CF.build; G.CF.build = (...a) => { const r = b0(...a); NC.build('canal'); return r; }; }
if (G.KM) { const b0 = G.KM.build; G.KM.build = (...a) => { const r = b0(...a); NC.build('kaer'); return r; }; }
let ft = 0;
NC.tick = dt => {
  if (!live.homeGoddess && W.scene) NC.build('home');
  let re = false; ft += dt; const flip = ft > .6; if (flip) ft = 0;
  for (const o of Object.values(live)) {
    const e = o.e;
    if (e.cond) { const on = !!e.cond(); if (on !== o.on) { o.on = on; o.s.visible = o.sh.visible = on; if (on) W.pickable(o.s, e.k); else W.unpick(o.s); D.PLACES[e.k].nolabel = !on; re = true; } if (!on) continue; }
    if (flip) { o.f = 1 - o.f; W.setSpr(o.s, e.art(o.f)); }
  }
  if (re) W.relabel();
};
NC.enter = id => {
  const e = L.find(x => x.k === id); if (!e) return false;
  if (e.cond && !e.cond()) return true;
  e.enter(); return true;
};
const at0 = G.AT.enter; G.AT.enter = id => NC.enter(id) || at0(id);
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-nc]'); if (!b) return;
  const [k, a] = b.dataset.nc.split(':');
  if (k === 'kmMimi') { if (a === 'gate') { G.UI.closeModal(); G.AT.enter('kmGate'); } else story(+a); return; }
  const e = L.find(x => x.k === k); if (e && e.go && a === 'go') e.go();
});
})();
