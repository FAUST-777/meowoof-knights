// 第 124 輪：固定班底 NPC 分身（G.NC）——同一個 NPC 也出現在別的地圖，對話直接帶你去
//   運河之都噴水池旁：修女（下地牢）、武道訓練場的黃衣光頭教練（進訓練場）
//   鬼島自宅右邊：湖中女神（守女神打過 10 波）→ 防衛戰；黃昏卿（開了新鸚鵡螺號）→ 新鸚鵡螺號；從這裡進去的，出來也回到自宅
//   凱莫堡廣場：雕像外圍＝女神／黃昏卿（照條件出現）＋裝備店／馬廄／冒險者公會／修女／訓練場（一定在）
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

// ── 第 129 輪：被困在城堡裡的三個學生（丹笛＝紫衣吟遊詩人、貝妮法＝黑衣女巫師、露絲＝藍衣女巫師）────
const dandy = f => mk('dandy' + f, 22, 31, p => {
  const b = f % 2, y = 4 + b;
  p(16, 14 + b, 4, 6, '#a1662f'); p(17, 12 + b, 2, 3, '#7b4a20'); p(18, 9 + b, 1, 4, '#5d3a1a'); p(17, 16 + b, 2, 2, '#3e2414');       // 魯特琴
  p(7, 24, 3, 5, '#4a2a5e'); p(12, 24, 3, 5, '#4a2a5e'); p(6, 29, 4, 2, '#3e2723'); p(12, 29, 4, 2, '#3e2723');                     // 紫褲、靴子
  p(6, 14 + b, 10, 10 - b, '#7b3fa0'); p(4, 15 + b, 2, 7, '#7b3fa0'); p(16, 15 + b, 2, 6, '#7b3fa0'); p(7, 14 + b, 8, 1, '#f3e5f5');   // 紫色短上衣、白領
  p(10, 15 + b, 2, 8, '#c9a24e'); p(6, 22, 10, 2, '#4e342e'); p(4, 22, 2, 2, '#f0c8a0'); p(16, 21, 2, 2, '#f0c8a0');
  p(7, y + 1, 8, 8, '#f0c8a0'); p(8, y + 4, 2, 1, '#3e2723'); p(12, y + 4, 2, 1, '#3e2723'); p(10, y + 7, 2, 2, '#d7a64a');            // 臉、小鬍子
  p(6, y, 10, 3, '#e8c15a'); p(6, y + 2, 2, 4, '#e8c15a'); p(14, y + 2, 2, 3, '#e8c15a');                                         // 金髮
  p(4, y - 2, 13, 2, '#6a1b9a'); p(6, y - 4, 9, 3, '#7b3fa0'); p(13, y - 7, 2, 4, '#ff7043'); p(14, y - 8, 2, 2, '#ffab91');         // 紫色帽子＋羽毛
});
const benifa = f => mk('benifa' + f, 22, 31, p => {
  const b = f % 2, y = 3 + b;
  p(4, 4 + b, 14, 18, '#16131c');                                                                                              // 黑色長捲髮（背後）
  p(5, 14 + b, 12, 15 - b, '#1d1a24'); p(4, 20, 14, 9, '#1d1a24'); p(6, 14 + b, 10, 1, '#4a2a6e'); p(9, 15 + b, 4, 1, '#4a2a6e'); p(10, 16 + b, 2, 2, '#cfd8dc');  // 黑洋裝、深紫領口、銀色星星項鏈（第 129 輪：不要跟修女一樣白領）
  p(3, 15 + b, 2, 7, '#1d1a24'); p(17, 15 + b, 2, 7, '#1d1a24'); p(3, 22, 2, 2, '#f3dcd0'); p(17, 22, 2, 2, '#f3dcd0');
  p(6, 29, 4, 2, '#0d0b12'); p(12, 29, 4, 2, '#0d0b12');
  p(7, y + 1, 8, 8, '#f3dcd0'); p(8, y + 4, 2, 1, '#9c27b0'); p(12, y + 4, 2, 1, '#9c27b0'); p(10, y + 7, 2, 1, '#b71c1c');            // 白皙的臉、紫色眼睛、紅唇
  p(6, y - 1, 10, 3, '#16131c'); p(5, y, 2, 10, '#16131c'); p(15, y, 2, 10, '#16131c'); p(4, y + 8, 2, 6, '#16131c'); p(16, y + 8, 2, 6, '#16131c');
});
const ruth = f => mk('ruth' + f, 22, 31, p => {
  const b = f % 2, y = 3 + b;
  p(3, 13 + b, 16, 15 - b, '#90caf9');                                                                                          // 淺藍披風
  p(5, 4 + b, 12, 14, '#c0562a');                                                                                               // 紅褐色長髮（背後）
  p(6, 14 + b, 10, 15 - b, '#1e63b8'); p(5, 21, 12, 8, '#1e63b8'); p(7, 14 + b, 8, 1, '#e3f2fd'); p(6, 21, 10, 1, '#c9a24e');         // 藍色洋裝、金腰帶
  p(4, 22, 2, 2, '#f6d0b4'); p(16, 22, 2, 2, '#f6d0b4'); p(6, 29, 4, 2, '#3e2723'); p(12, 29, 4, 2, '#3e2723');
  p(7, y + 1, 8, 8, '#f6d0b4'); p(8, y + 4, 2, 1, '#2e7d32'); p(12, y + 4, 2, 1, '#2e7d32'); p(10, y + 7, 2, 1, '#d16a5a'); p(8, y + 6, 1, 1, '#e8a98f'); p(13, y + 6, 1, 1, '#e8a98f'); // 綠眼睛、雀斑
  p(6, y - 1, 10, 3, '#d2652f'); p(5, y, 2, 9, '#d2652f'); p(15, y, 2, 9, '#d2652f'); p(7, y - 2, 7, 1, '#e07a3f');                  // 紅褐色捲髮
});
const STU_ART = { kcDandy: dandy, kcBenifa: benifa, kcRuth: ruth };
NC.studentArt = STU_ART;
// 畢業證書的 36×36 像素圖示（捲軸＋紅緞帶＋貓掌狗掌印章）
if (G.QUEST_ITEM_ART && !G.QUEST_ITEM_ART.petDiploma) {
  const c = A.cv(36, 36), g = c.getContext('2d'), q = (x, y, w, h, col) => px(g, x, y, w, h, col);
  q(5, 8, 26, 20, '#f6ecd0'); q(5, 8, 26, 1, '#d9c79a'); q(5, 27, 26, 1, '#c8b282');
  q(2, 6, 4, 24, '#e6d3a3'); q(30, 6, 4, 24, '#e6d3a3'); q(2, 6, 4, 1, '#b8a070'); q(30, 29, 4, 1, '#b8a070'); q(3, 7, 1, 22, '#fff6df'); q(31, 7, 1, 22, '#fff6df');
  q(10, 11, 16, 2, '#6d4c41'); for (const y of [15, 18, 21]) q(9, y, 18 - (y % 2) * 4, 1, '#a1887f');
  q(21, 22, 7, 7, '#c62828'); q(22, 23, 5, 5, '#e53935'); q(23, 24, 1, 1, '#ffcdd2'); q(25, 24, 1, 1, '#ffcdd2'); q(24, 26, 2, 1, '#ffcdd2'); // 貓掌印章
  q(9, 22, 5, 5, '#5d4037'); q(10, 23, 1, 1, '#d7ccc8'); q(12, 23, 1, 1, '#d7ccc8'); q(10, 25, 3, 1, '#d7ccc8');                     // 狗掌印章
  q(15, 25, 3, 9, '#c62828'); q(19, 25, 3, 9, '#b71c1c'); q(15, 33, 1, 2, '#c62828'); q(21, 33, 1, 2, '#b71c1c');                  // 紅緞帶
  A.outline(c, '#3e2a1e'); G.QUEST_ITEM_ART.petDiploma = c.toDataURL();
}

// ── 名單 ─────────────────────────────────────────────────────────
const npc = k => f => A.npc(k, f);
const goddess = f => G.TD.goddessArt(f);
const godOk = () => !!(G.CF && G.CF.unlocked());
const duskOk = () => !!(G.NA && G.NA.unlocked());
const goDG = (x, z) => () => { G.UI.closeModal(); NC.from(x, z); G.DG.menu(); };
const goDJ = (x, z) => () => { G.UI.closeModal(); NC.from(x, z); G.DJ.menu(); };
const goTD = (x, z) => () => { G.UI.closeModal(); NC.from(x, z); G.TD.enter(); };
const goNA = (x, z) => () => { G.UI.closeModal(); NC.from(x, z); G.NA.dive(); };
const homeSpot = () => { const d = D.PLACES.house.door; return [d[0] + 5.6, d[1] + .6]; };
const L = [];
const add = (k, o) => { L.push({ k, ...o }); D.PLACES[k] = { n: o.n, x: o.x, z: o.z, door: [o.x, o.z + 1.3], small: true, talk: true, h: o.h || 1.7, labelH: o.labelH || (o.h || 1.7) + 1.3, fn: o.fn, nolabel: !!o.cond, available:o.cond, nc: 1 }; };
// 運河之都噴水池右邊：修女、光頭教練
// 第 129 輪：原本修女、教練貼著市長（擋住市長）→ 移到噴水池右下方，彼此至少隔 3 公尺
add('canalNun', { area: 'canal', n: '修女', fn: '⛪', x: 8, z: CANAL + 6.6, h: 1.7, art: npc('church'), enter: () => { NC.from(8, CANAL + 8.2); G.DG.menu(); } });
add('canalCoach', { area: 'canal', n: '光頭教練', fn: '🥋', x: 10.4, z: CANAL + 3.6, h: 1.8, art: npc('dojo'), enter: () => { NC.from(10.4, CANAL + 5.2); G.DJ.menu(); } });
// 鬼島自宅右邊：女神、黃昏卿
add('homeGoddess', { area: 'home', n: '湖中女神', fn: '💧', x: 33.6, z: .2, h: 2.6, labelH: 3.4, art: goddess, cond: godOk,
  enter: () => say('💧 ' + t('湖中女神'), goddess, ['騎士！我也來你家附近曬太陽了～', '想一起守湖的話，隨時跟我說，我們馬上出發！'], close() + `<button class="btn gold" data-nc="homeGoddess:go">💧 ${t('一起去守湖')}</button>`),
  go: () => goTD(...homeSpot())() });
add('homeDusk', { area: 'home', n: '黃昏卿', fn: '🌊', x: 37, z: .2, h: 2.3, labelH: 3.4, art: npc('canalDusk'), cond: duskOk,
  enter: () => say('🌒 ' + t('黃昏卿'), npc('canalDusk'), ['……我在這裡也放了一個傳送信標。', '新的鸚鵡螺號隨時可以出發。反正免費。'], close() + `<button class="btn gold" data-nc="homeDusk:go">🌊 ${t('登上新鸚鵡螺號')}</button>`),
  go: () => goNA(...homeSpot())() });
// 凱莫堡廣場：雕像外圍
const KS = (n, fn, x, z, art, enter, o = {}) => ({ area: 'kaer', n, fn, x, z: KZ + z, art, enter, ...o });
NC.plazaServices = (prefix,area,x,z) => {
  const key=role=>prefix+role;
  const spot=(dx,dz)=>[x+dx,z+dz+1.4];
  const place=(role,n,fn,dx,dz,art,enter,other={})=>{
    add(key(role),{area,n,fn,x:x+dx,z:z+dz,art,enter,...other});
  };
  place('Smith','武器盔甲店','⚒',-11,-4,npc('smith'),()=>G.UI.openSheet('smith'));
  place('Stable','馬廄','🐴',-12.5,2,npc('stable'),()=>G.UI.openSheet('stable'));
  place('Guild','冒險者公會','🏰',-11,8,npc('guild'),()=>G.GD.openBounties('canal'));
  place('Nun','修女','⛪',11,-4,npc('church'),goDG(...spot(11,-4)));
  place('Coach','光頭教練','🥋',12.5,2,npc('dojo'),goDJ(...spot(12.5,2)),{h:1.8});
  const cold=area==='kaer';
  place('Goddess','湖中女神','💧',-5,-8,goddess,()=>say('💧 '+t('湖中女神'),goddess,[
    cold?'好冷喔……不過雪景好漂亮！':'這顆機械眼球一直轉，像湖面上的月亮。','想一起守湖的話，隨時跟我說！',
  ],close()+`<button class="btn gold" data-nc="${key('Goddess')}:go">💧 ${t('一起去守湖')}</button>`),
  {cond:godOk,h:2.6,labelH:3.4,go:goTD(...spot(-5,-8))});
  place('Dusk','黃昏卿','🌊',5,-8,npc('canalDusk'),()=>say('🌒 '+t('黃昏卿'),npc('canalDusk'),[
    cold?'連這種冰天雪地都有學校……':'基地的舊通訊網還能連上鸚鵡螺號。','新的鸚鵡螺號隨時可以出發。反正免費。',
  ],close()+`<button class="btn gold" data-nc="${key('Dusk')}:go">🌊 ${t('登上新鸚鵡螺號')}</button>`+G.NA.ammoBtn()),
  {cond:duskOk,h:2.3,labelH:3.4,go:goNA(...spot(5,-8))});
};
NC.plazaServices('km','kaer',0,KZ);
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
  if (last) {
    const unlocked=G.MM.unlockTown('kaer');
    (G.S.seen ||= {}).kmStory=1; G.game.save();
    if (unlocked) G.UI.toast('🗺 '+t('校長老米已開啟凱莫堡回村傳送點！'));
  }
  G.UI.modal(`<h2>${who.split(' ')[0]} ${t(who.split(' ').slice(1).join(' '))}</h2><div class="story talk">${face(storyArt[who])}<p>「${t(line)}」</p></div>
    <div class="mbtns">${last ? close() + `<button class="btn gold" data-nc="kmMimi:gate">🏰 ${t('去城門')}</button>` : `<button class="btn gold" data-nc="kmMimi:${i + 1}">▶ ${t('繼續')}</button>`}</div>`);
}
add('kmMimi', KS('校長 老米', '', 0, 5.6, mimi, () => story(0), { h: 1.85 }));
add('kmJakt', KS('惡魔獵人傑克特', '', -3.2, 5.2, npc('jakt'), () => say('⚔ ' + t('惡魔獵人傑克特'), npc('jakt'), [(G.S.seen || {}).kmStory ? '城堡裡的狼人最兇，小心點。我們在外面幫你守著。' : '先跟校長聊聊吧，他有事要拜託你。']), { h: 1.85 }));
add('kmKali', KS('卡莉', '', 3.2, 5.2, npc('kali'), () => say('🌿 ' + t('卡莉'), npc('kali'), [(G.S.seen || {}).kmStory ? '女水鬼身上的水會讓你中毒又變慢……帶點藥水進去吧。' : '校長在等你喔。']), { h: 1.7 }));
for (const k of ['kmMimi', 'kmJakt', 'kmKali']) delete D.PLACES[k].fn;

// ── 第 129 輪：三個學生（城堡 Boss 房 → 打倒 Boss → 道謝逃走 → 廣場跟老米會合）＋畢業證書 ────────
const saved = k => !!(G.S.kcSaved || {})[k];
const allSaved = () => D.KC_STUDENTS.every(s => saved(s.k));
const bossDown = id => (((G.S.qs || {}).kill || {})[id] || 0) > 0;
const bossHere = id => G.CB.units.some(u => u.alive && u.boss && u.mob === id);
for (const st of D.KC_STUDENTS) {
  const art = STU_ART[st.k];
  add(st.k, { area: 'kaerCastle', n: st.n, fn: '', x: st.at[0], z: st.at[1], h: 1.75, art, cond: () => !saved(st.k),
    enter: () => {
      if (!bossDown(st.boss) || bossHere(st.boss)) { G.UI.toast('😱 ' + t('「{b}」還在！{n}嚇得說不出話……先打倒牠！', { b: t(D.MOBS[st.boss].n), n: t(st.n) })); return; }
      (G.S.kcSaved ||= {})[st.k] = 1; G.game.save();
      say(st.icon + ' ' + t(st.n), art, [t('（{n}從角落站起來，拍拍身上的灰。）', { n: t(st.n) }), ...st.thanks]);
      G.UI.toast('🏃 ' + t('{n}逃出了城堡，去廣場跟校長老米會合了！', { n: t(st.n) }));
    } });
  add(st.k + 'Pz', KS(st.n, '', st.plaza[0], st.plaza[1], art, () => say(st.icon + ' ' + t(st.n), art,
    allSaved() && !G.QI.owned('petDiploma') ? ['大家都回來了！快去跟校長老米說吧，他有東西要給你。'] : st.plaza_), { cond: () => saved(st.k), h: 1.75 }));
  delete D.PLACES[st.k].fn; delete D.PLACES[st.k + 'Pz'].fn;
}
function diploma(who, art) {
  const S = G.S, first = !G.QI.owned('petDiploma'), traded = G.QI.traded('petDiploma'); // 第 136 輪：換成魅魔召喚笛之後不會再發
  if (first) { (S.qitems ||= {}).petDiploma = 1; G.game.save(); }
  G.UI.modal(`<h2>📜 ${t('貓狗學校畢業證書')}</h2><div class="story talk">${face(art)}<p><b>${who}</b><br>${(first ? D.KC_DIPLOMA_TALK : traded ? ['聽說你把證書送給了那個翹課的魅魔學生？……也好，她總算能畢業了。'] : ['證書收好了嗎？記得要友善地訓練寵物喔。']).map(l => `「${t(l)}」`).join('<br>')}</p></div>
    ${first ? `<p class="center">${G.UI.qicon('petDiploma', 56)}<br><b>${t('獲得任務道具「{n}」！', { n: t(D.QUEST_ITEMS.petDiploma.n) })}</b><br><small class="dim">${t(D.QUEST_ITEMS.petDiploma.desc)}</small></p>` : ''}
    <div class="mbtns">${close()}</div>`);
  if (first) G.UI.rewardToast('quest', 'petDiploma');
}
NC.diploma = diploma;
// 第 130 輪：給克蘇魯任務（js/cthulhu-quest.js）加 NPC、改傑克特對話用
NC.add = add; NC.say = say; NC.entry = k => L.find(e => e.k === k); NC.allSaved = allSaved;
{
  const mi = L.find(e => e.k === 'kmMimi'), ja = L.find(e => e.k === 'kmJakt'), m0 = mi.enter, j0 = ja.enter;
  const left = () => D.KC_STUDENTS.filter(s => !saved(s.k)).map(s => t(s.n)).join('、');
  mi.enter = () => {
    if (allSaved()) return diploma('🧙 ' + t('校長 老米'), mimi);
    if ((G.S.seen || {}).kmStory && D.KC_STUDENTS.some(s => saved(s.k))) return say('🧙 ' + t('校長 老米'), mimi, ['謝謝你把學生帶回來！', t('還有 {n} 被困在城堡後面的房間裡……拜託你了。', { n: left() })], close() + `<button class="btn gold" data-nc="kmMimi:gate">🏰 ${t('去城門')}</button>`);
    return m0();
  };
  ja.enter = () => allSaved() ? diploma('⚔ ' + t('惡魔獵人傑克特'), npc('jakt')) : j0();
}

// ── 建造（跟著各地圖一起建，場地切換時一起顯示／隱藏）────────────────
const live = {};
NC.build = area => {
  for (const e of L) {
    if (e.area !== area || live[e.k]) continue;
    const s = W.spr(e.art(0), e.h || 1.7, e.x, e.z), sh = W.shadow(e.x, e.z, .4);
    live[e.k] = { e, s, sh, on: null, f: 0 };
    if (!e.cond) {
      W.pickable(s,e.k);
      if (!e.mobile) W.solid({ x0:e.x-.35,x1:e.x+.35,z0:e.z-.3,z1:e.z+.3 });
    }
  }
};
NC.move = (id,x,z) => {
  const entry = live[id];
  if (!entry?.e.mobile || (entry.e.x === x && entry.e.z === z)) return false;
  Object.assign(entry.e,{x,z});
  const approach = W.blocked(x,z+1.3) ? W.freeNear(x,z+1.3,3) : {x,z:z+1.3};
  Object.assign(D.PLACES[id],{x,z,door:approach?[approach.x,approach.z]:[x,z]});
  entry.s.position.set(x,0,z);
  entry.sh.position.set(x,.03,z);
  return true;
};
if (G.CF) { const b0 = G.CF.build; G.CF.build = (...a) => { const r = b0(...a); NC.build('canal'); return r; }; }
if (G.KM) { const b0 = G.KM.build; G.KM.build = (...a) => { const r = b0(...a); NC.build('kaer'); return r; }; }
if (G.KC) { const b0 = G.KC.build; G.KC.build = (...a) => { const r = b0(...a); NC.build('kaerCastle'); return r; }; } // 第 129 輪：城堡裡的學生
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
