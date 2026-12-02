// 第 138 輪：凱莫堡下方的「珍珠奶茶飲料店」（G.BOBA）
//   第 140 輪：搬到凱莫堡下方怪物地圖「冰湖廢村」的左下角（原本在廣場左下），門口站著「手搖飲店員」
//   對話可以買完結道具「利維坦珍珠奶茶」（D.BOBA.price，有開關）：深淵下潛／木頭訓練場時潛艇變強（效果寫在 abyss/js/dive.js 的 tea()）
window.G = window.G || {};
(function () {
const { A, D, W, KF } = G, T = window.THREE, BOBA = G.BOBA = {}, t = (s, p) => G.t(s, p), px = A.px;
const CZ = -1175, Z1 = CZ + 45, SHOP = { x: -41, z: Z1 + 58, w: 7, d: 5, h: 3.4 }; // 冰湖廢村 x -50~50、z Z1~Z1+70
const CLERK = [SHOP.x + 1.6, SHOP.z + SHOP.d / 2 + 1.6];
BOBA.SHOP = SHOP;
KF.keepOut = (x, z) => Math.abs(x - SHOP.x) < SHOP.w / 2 + 3 && Math.abs(z - SHOP.z) < SHOP.d / 2 + 4;

// ── 手搖飲店員：綠色鴨舌帽、白上衣、咖啡色圍裙，手上一杯珍奶 ─────────────────
const cache = {};
const mk = (key, w, h, fn) => { if (cache[key]) return cache[key]; const c = A.cv(w, h), g = c.getContext('2d'); fn((x, y, ww, hh, col) => px(g, x, y, ww, hh, col)); A.outline(c, '#0d0b12'); return (cache[key] = c); };
const clerkArt = f => mk('bobaClerk' + (f % 2), 20, 29, p => {
  const b = f % 2, skin = '#f0c9a4';
  p(6, 22, 3, 5, '#3b3f4a'); p(11, 22, 3, 5, '#3b3f4a'); p(5, 27, 4, 2, '#2a2a2a'); p(11, 27, 4, 2, '#2a2a2a');                    // 褲子、鞋
  p(5, 12 + b, 10, 10 - b, '#f4f1ea'); p(3, 13 + b, 2, 7, '#f4f1ea'); p(15, 13 + b, 2, 6, '#f4f1ea');                              // 白上衣
  p(6, 15 + b, 8, 8 - b, '#8d5a34'); p(6, 15 + b, 8, 1, '#6d4325'); p(8, 18 + b, 4, 2, '#b07a4c');                                  // 圍裙＋口袋
  p(3, 20, 2, 2, skin); p(15, 18 + b, 2, 2, skin);
  p(16, 13 + b, 3, 5, '#d9b48a'); p(16, 13 + b, 3, 1, '#f4f1ea'); p(17, 16 + b, 1, 1, '#2a1a12'); p(18, 17 + b, 1, 1, '#2a1a12'); p(17, 10 + b, 1, 3, '#e05a7a'); // 手上的珍奶
  const y = 3 + b;
  p(6, y + 1, 8, 8, skin); p(9, y + 9, 2, 1, skin);
  p(7, y + 5, 2, 2, '#2b2233'); p(11, y + 5, 2, 2, '#2b2233'); p(7, y + 5, 1, 1, '#fff'); p(11, y + 5, 1, 1, '#fff'); p(8, y + 8, 4, 1, '#c0605a'); // 笑臉
  p(6, y + 1, 8, 2, '#3a2a20'); p(5, y + 2, 2, 5, '#3a2a20'); p(13, y + 2, 2, 4, '#3a2a20');                                      // 頭髮
  p(5, y - 1, 10, 3, '#2e8b57'); p(10, y + 1, 7, 1, '#2e8b57'); p(9, y - 1, 2, 2, '#f4f1ea');                                     // 綠色鴨舌帽
});
BOBA.clerkArt = clerkArt;

// ── 利維坦珍珠奶茶 36×36：透明杯、奶茶、黑珍珠、粉紅粗吸管、杯身纏著一條深海觸手 ─────
{
  const c = A.cv(36, 36), g = c.getContext('2d'), p = (x, y, w, h, col) => px(g, x, y, w, h, col);
  p(21, 0, 3, 10, '#e05a7a'); p(21, 0, 1, 10, '#ff9fb6');                                                                  // 吸管
  p(8, 7, 20, 3, '#dfe9ef'); p(8, 7, 20, 1, '#ffffff');                                                                    // 封膜杯蓋
  for (let y = 10; y < 34; y++) { const i = Math.floor((y - 10) / 6); p(9 + i, y, 18 - i * 2, 1, '#2f3a44'); p(10 + i, y, 16 - i * 2, 1, y < 13 ? '#efe2c8' : '#c99a6a'); }
  for (let y = 13; y < 31; y += 3) p(11 + Math.floor((y - 10) / 6), y, 1, 2, '#e8c9a0');                                       // 杯壁反光
  for (const [x, y] of [[13, 27], [16, 28], [19, 27], [22, 28], [14, 30], [18, 30], [21, 30], [16, 25], [20, 25]]) { p(x, y, 2, 2, '#1a1210'); p(x, y, 1, 1, '#5a4a44'); } // 黑珍珠
  for (let i = 0; i < 8; i++) { const y = 31 - i * 2, x = i % 2 ? 26 - (i > 3 ? 1 : 0) : 27; p(x, y, 3, 2, '#2c7a8c'); p(x + 1, y, 1, 1, '#6fd0d9'); } // 觸手
  p(28, 14, 2, 2, '#2c7a8c'); p(29, 13, 1, 1, '#6fd0d9');
  p(4, 12, 1, 1, '#b8fff4'); p(31, 22, 1, 1, '#b8fff4');
  A.outline(c, '#141a20'); G.QUEST_ITEM_ART.leviTea = c.toDataURL();
}

// ── 招牌：粉紅底、一杯珍奶、兩邊的珍珠點點 ───────────────────────────────
const sign = (() => { const c = A.cv(40, 16), g = c.getContext('2d'), p = (x, y, w, h, col) => px(g, x, y, w, h, col);
  p(0, 0, 40, 16, '#5a3020'); p(1, 1, 38, 14, '#f7c6d4'); p(1, 1, 38, 2, '#ffe3ec');
  p(17, 3, 6, 11, '#2f3a44'); p(18, 4, 4, 9, '#c99a6a'); p(18, 4, 4, 2, '#efe2c8'); p(21, 1, 1, 3, '#e05a7a'); for (const x of [18, 20]) p(x, 11, 1, 1, '#1a1210');
  for (let x = 3; x < 15; x += 3) { p(x, 7, 2, 2, '#1a1210'); p(37 - x, 7, 2, 2, '#1a1210'); }
  return c; })();
KF.extraSouth = () => {
  W.house({ k: 'kmBoba', x: SHOP.x, z: SHOP.z, w: SHOP.w, d: SHOP.d, h: SHOP.h, wall: 'wood', roof: '#b84a62', door: .5, win: [.18, .82] });
  W.spr(sign, 2.6, SHOP.x, SHOP.z + SHOP.d / 2 + .12, SHOP.h + .2);
  // 門口的小遮陽棚、兩張高腳椅
  W.box(SHOP.x, SHOP.h - .4, SHOP.z + SHOP.d / 2 + .5, SHOP.w - .6, .12, 1.1, 0xf2a1b6);
  for (const dx of [-2.4, -1.4]) { W.box(SHOP.x + dx, 0, SHOP.z + SHOP.d / 2 + 1.3, .1, .7, .1, 0x5a3b26); W.box(SHOP.x + dx, .7, SHOP.z + SHOP.d / 2 + 1.3, .45, .08, .45, 0x8d5a34); }
  if (G.NC) G.NC.build('kaerSouth');
};

// ── 對話 ───────────────────────────────────────────────────────────
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const has = () => !!(G.S.qitems || {}).leviTea;
function talk() {
  const S = G.S, seen = (S.seen ||= {}), first = !seen.bobaMet;
  if (first) { seen.bobaMet = 1; G.game.save(); }
  G.NC.say('🧋 ' + t('手搖飲店員'), clerkArt, first || !has() ? D.BOBA.talk : D.BOBA.again,
    close() + (has() ? '' : `<button class="btn gold" data-boba="buy">🧋 ${t('購買 利維坦珍珠奶茶')}（💰${D.BOBA.price}）</button>`));
}
function buy() {
  const S = G.S; if (has()) return;
  if (S.gold < D.BOBA.price) { G.NC.say('🧋 ' + t('手搖飲店員'), clerkArt, [D.BOBA.poor]); G.UI.goldShort(D.BOBA.price); return; }
  S.gold -= D.BOBA.price; (S.qitems ||= {}).leviTea = 1; (S.finalEffects ||= {}).leviTea = true;
  G.CB.refresh(); G.UI.hud(); G.UI.render(); G.game.save(); G.UI.rewardToast('quest', 'leviTea');
  G.UI.modal(`<h2>🧋 ${t('利維坦珍珠奶茶')}</h2><div class="story talk">${G.UI.qicon('leviTea', 72)}<p>${t(D.BOBA.give)}</p></div>
    <p class="dim small">${t('效果已開啟，可到「騎士 → 任務道具」切換。')}</p><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
}
G.NC.add('kmBobaClerk', { area: 'kaerSouth', n: '手搖飲店員', fn: '🧋', x: CLERK[0], z: CLERK[1], h: 1.7, art: clerkArt, enter: talk });
D.PLACES.kmBoba = { n: '珍珠奶茶飲料店', x: SHOP.x, z: SHOP.z + SHOP.d / 2, door: [SHOP.x - 1, SHOP.z + SHOP.d / 2 + 1.4], small: true, talk: true, icon: '🧋', labelH: SHOP.h + 2.2 };
const at0 = G.AT.enter;
G.AT.enter = id => { if (id === 'kmBoba') { talk(); return true; } return at0(id); };
document.addEventListener('click', e => { const b = e.target.closest('[data-boba]'); if (b && b.dataset.boba === 'buy') buy(); });
})();
