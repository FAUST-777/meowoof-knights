// 第 109 輪：新鸚鵡螺號「下潛 2 萬海里深淵」（G.NA）
//   打倒舊鸚鵡螺號最深處的遠古深海恐懼 → 運河之都噴水池下方出現「黃昏卿」（前鸚鵡螺號船員）
//   跟他講話 →「🌊 下潛2萬海里深淵」→ 新鸚鵡螺號內部（安全區：沒有怪、沒有隔牆遮罩、全部看得到）
//   船上：駕駛台的黃昏卿＋機殼99課全員、迷之少女卡蒂雅＋小獅子小黃、發明家少年約翰斯、女大副歌迪斯＋手下山姆、漢斯
//   地圖照用戶給的概念圖：上排實驗室／駕駛台／圓形艙口，中排鍋爐／控制台／引擎，下排魚雷架／吊臂／入口
//   新玩法還沒定，這輪只有地圖和 NPC
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, NA = G.NA = {}, t = (s, p) => G.t(s, p), px = A.px;
const CZ = D.SHOAL.CZ;
const ship = { x0: -48, x1: 48, z0: -1040, z1: -976 }, arrival = [0, -981];
D.SECRET_SCENES.rooms.abyssShip = { room: ship, spawn: arrival, nav: true };
const DUSK = [0, CZ + 6.8]; // 噴水池正下方
const SQUAD = ['motoko', 'batou', 'togusa', 'saito', 'paz', 'boma', 'ishikawa'];
const sqSpots = [[-4, -1027.4], [4, -1027.4], [-8, -1027], [8, -1027], [-11.5, -1029.5], [11.5, -1029.5], [-5, -1031.6]];
const P = (n, x, z, h, o = {}) => Object.assign({ n, x, z, npc: [x, z], door: [x, z + 1.3], small: true, talk: true, h }, o);
Object.assign(D.PLACES, {
  canalDusk: { n: '黃昏卿', x: DUSK[0], z: DUSK[1], door: [DUSK[0], DUSK[1] + 1.4], small: true, talk: true, nolabel: true, labelH: 3.2 },
  abExit: { n: '出口・返回運河之都', x: 0, z: -977.6, door: [0, -978.6], small: true, icon: '🚪', labelH: 2.4 },
  abDusk: P('黃昏卿', 0, -1027.4, 2.3, { labelH: 3.4, fn: '🌊' }),
  abKatya: P('卡蒂雅', -22.4, -1018.4, 1.6, { fn: '🛠' }),
  abKing: P('小黃', -19.4, -1017.9, 0.8, { labelH: 1.7 }),
  abJohns: P('約翰斯', -16.4, -1018.4, 1.55, { fn: '🔫' }), // 第 112 輪：跟卡蒂雅、小黃站在一起（武器商店）
  // 第 116 輪：歌迪斯三人組搬到黃昏卿右下方，跟約翰斯（左邊）同一排
  abGordis: P('歌迪斯', 15.4, -1018.4, 1.7, { fn: '⚓' }),
  abSam: P('山姆', 11.8, -1017.8, 1.8),
  abHans: P('漢斯', 19, -1017.8, 1.35),
  abShop: P('吸貓嚕狗店長', 28, -1027, 1.8, { labelH: 3, fn: '🏗' }), // 第 124 輪：歌迪斯右邊、圓形艙口正中央；海底實驗室（深海島嶼建設）
  // 第 114 輪：拿掉「機殼99課」整隊的名牌（點了沒反應）；改成每個隊員都標名字、跟誰講話都能做潛艇性能優化
});
const sqName = id => (G.D.TD_SQUAD?.[id]?.n || id).replace(/^「.*?」/, '');
SQUAD.forEach((id, i) => { D.PLACES['abSq_' + id] = P(sqName(id), sqSpots[i][0], sqSpots[i][1], 1.9, { labelH: 2.9, fn: '🔧' }); });

// ── 解鎖：打倒遠古深海恐懼（舊存檔：已經拿到血月魔劍也算）─────────────────────
NA.unlocked = () => !!(G.S.dreadDown || (G.S.swords || []).includes('bloodMoon'));
NA.onKill = id => {
  if (id !== 'deepdread' || G.S.dreadDown) return;
  G.S.dreadDown = 1; G.game.save();
  setTimeout(() => G.UI.toast(t('運河之都的噴水池那邊，好像有人在等你……')), 1600);
};

// ── 像素圖 ─────────────────────────────────────────────────────────
const cache = {};
const mk = (key, w, h, fn, outline = '#0d0b12') => {
  if (cache[key]) return cache[key];
  const c = A.cv(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn((x, y, ww, hh, col) => px(g, x, y, ww, hh, col), g); if (outline) A.outline(c, outline);
  return (cache[key] = c);
};
const line = (p, x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) p(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1, col); };
// 黃昏卿：全身深色潛水裝甲＋披風，頭盔正面一個紅色 LED「X」
const dusk = f => mk('dusk' + f, 22, 34, p => {
  const suit = '#24212c', plate = '#4a4558', trim = '#7e57c2', led = f ? '#ff5252' : '#ff1f1f';
  p(3, 13, 16, 19, '#2a2533'); p(3, 13, 1, 19, '#3b3447'); p(18, 13, 1, 19, '#3b3447'); p(4, 30, 14, 2, '#1d1925');      // 披風
  p(7, 25, 3, 6, '#1c1a22'); p(12, 25, 3, 6, '#1c1a22'); p(6, 31, 4, 3, '#3a3644'); p(12, 31, 4, 3, '#3a3644');            // 腿、靴
  p(6, 13, 10, 12, suit); p(7, 14, 8, 5, plate); p(8, 15, 6, 1, '#6d6680'); p(7, 19, 8, 1, trim); p(6, 23, 10, 2, '#5d5470'); p(10, 23, 2, 2, '#b39ddb');
  p(4, 14, 2, 10, suit); p(16, 14, 2, 10, suit); p(4, 22, 2, 3, plate); p(16, 22, 2, 3, plate); p(4, 13, 4, 2, plate); p(14, 13, 4, 2, plate);
  p(5, 4, 12, 7, '#2e2b38'); p(6, 2, 10, 10, '#2e2b38'); p(7, 3, 3, 1, '#5a5468'); p(5, 9, 1, 4, '#6d6680'); p(16, 9, 1, 4, '#6d6680'); p(8, 12, 6, 1, '#5a5468'); // 頭盔
  p(7, 4, 8, 6, '#120f18');
  line(p, 7, 4, 14, 9, led); line(p, 14, 4, 7, 9, led); p(10, 6, 2, 2, f ? '#ffcdd2' : '#ff8a80');                        // 紅色 X
});
// 一般人物：頭、頭髮、身體、手腳，用參數換造型
function person(key, o) {
  return f => mk(key + f, 20, o.h || 29, p => {
    const b = f % 2, H = o.h || 29, legY = H - 7, top = o.top, sk = o.skin;
    p(6, legY, 3, 5, o.legs || sk); p(11, legY, 3, 5, o.legs || sk); p(5, H - 2, 4, 2, o.shoes); p(11, H - 2, 4, 2, o.shoes);     // 腿、鞋
    const w = o.wide ? 2 : 0, ty = legY - 10;
    if (o.skirt) p(5, legY - 2, 10, 4, o.skirt);
    p(5 - w, ty + b, 10 + w * 2, 10 - b, top); if (o.top2) o.top2(p, ty + b, w);                                                  // 身體
    p(3 - w, ty + 1 + b, 2, 7, o.sleeve || top); p(15 + w, ty + 1 + b, 2, 7, o.sleeve || top); p(3 - w, ty + 8, 2, 2, sk); p(15 + w, ty + 8, 2, 2, sk); // 手
    const hy = ty - 9 + b;
    if (o.back) o.back(p, hy);
    p(6, hy + 1, 8, 8, sk); p(9, hy + 9, 2, 1, sk);                                                                               // 臉、脖子
    p(7, hy + 5, 2, 2, o.eye || '#2b2233'); p(11, hy + 5, 2, 2, o.eye || '#2b2233'); p(7, hy + 5, 1, 1, '#ffffff'); p(11, hy + 5, 1, 1, '#ffffff');
    p(9, hy + 8, 2, 1, o.mouth || '#a65a4e');
    o.hair(p, hy); if (o.extra) o.extra(p, hy, ty + b, w);
  });
}
const katya = person('katya', { skin: '#a86f4a', top: '#2fa59a', skirt: '#efe6d2', shoes: '#6d4c33', eye: '#3b2a1f', mouth: '#7a3b33',
  hair: (p, y) => { p(5, y, 10, 3, '#1d1a22'); p(5, y + 2, 2, 7, '#1d1a22'); p(13, y + 2, 2, 7, '#1d1a22'); p(7, y + 2, 2, 2, '#1d1a22'); p(11, y + 2, 2, 1, '#1d1a22'); p(6, y + 3, 8, 1, '#d4a73a'); p(9, y + 3, 2, 1, '#e57373'); },
  extra: (p, y, ty) => { p(5, y + 6, 1, 2, '#f2c94c'); p(14, y + 6, 1, 2, '#f2c94c'); p(9, ty + 1, 2, 2, '#40c4ff'); p(9, ty + 1, 1, 1, '#b3ecff'); p(5, ty + 7, 10, 1, '#d4a73a'); } });
const johns = person('johns', { skin: '#f1c9a5', top: '#f4f1ea', legs: '#8b6b47', shoes: '#4a3526', eye: '#3a5a8c',
  top2: (p, y) => { p(5, y, 3, 10, '#6d4c33'); p(12, y, 3, 10, '#6d4c33'); p(5, y + 7, 10, 2, '#8b6b47'); },
  hair: (p, y) => { p(5, y, 10, 3, '#e0782c'); p(4, y + 1, 2, 4, '#e0782c'); p(14, y + 1, 2, 3, '#e0782c'); p(6, y - 1, 2, 1, '#e0782c'); p(11, y - 1, 3, 1, '#e0782c'); p(5, y + 2, 10, 2, '#8d6e4a'); p(7, y + 2, 2, 2, '#9be7ff'); p(11, y + 2, 2, 2, '#9be7ff'); },
  extra: (p, y, ty) => { p(16, ty + 6, 1, 5, '#9ea7ad'); p(15, ty + 5, 3, 2, '#9ea7ad'); } });
const gordis = person('gordis', { skin: '#f3cdb0', top: '#6a2c70', sleeve: '#f4f1ea', legs: '#2b2530', shoes: '#5b2a1d', eye: '#4a2a5a', mouth: '#d1495b',
  back: (p, y) => { p(4, y, 12, 14, '#c2410c'); p(3, y + 3, 2, 10, '#c2410c'); p(15, y + 3, 2, 10, '#c2410c'); },
  hair: (p, y) => { p(5, y - 1, 10, 4, '#d84315'); p(4, y + 1, 3, 5, '#d84315'); p(13, y + 1, 3, 5, '#d84315'); p(8, y - 1, 4, 1, '#ff7043'); p(6, y + 3, 8, 1, '#3b2a2a'); },
  top2: (p, y) => { p(7, y + 1, 6, 1, '#f2c94c'); p(9, y, 2, 8, '#4a1d50'); } });
const sam = person('sam', { skin: '#e8b892', top: '#3c6e47', wide: 1, legs: '#2f3b33', shoes: '#1f1a17', h: 31,
  top2: (p, y) => { p(8, y, 4, 6, '#f4f1ea'); p(9, y, 2, 4, '#c62828'); },
  hair: (p, y) => { p(5, y - 1, 10, 4, '#1b1b22'); p(4, y, 3, 3, '#1b1b22'); p(11, y - 2, 4, 2, '#1b1b22'); p(6, y + 4, 8, 2, '#141414'); p(7, y + 4, 2, 1, '#5e6b78'); p(11, y + 4, 2, 1, '#5e6b78'); } });
const hans = person('hans', { skin: '#efc4a0', top: '#c06a1f', wide: 1, legs: '#c06a1f', shoes: '#3a2a20', h: 25,
  top2: (p, y) => { p(6, y, 2, 3, '#e08b3a'); p(12, y, 2, 3, '#e08b3a'); p(8, y + 3, 4, 3, '#a55716'); },
  hair: (p, y) => { p(5, y + 1, 2, 5, '#7a5236'); p(13, y + 1, 2, 5, '#7a5236'); p(6, y, 8, 1, '#f5d3b5'); p(6, y + 4, 3, 3, '#2b2b2b'); p(11, y + 4, 3, 3, '#2b2b2b'); p(7, y + 5, 1, 1, '#cfe8ff'); p(12, y + 5, 1, 1, '#cfe8ff'); p(9, y + 5, 2, 1, '#2b2b2b'); p(7, y + 8, 6, 1, '#b08060'); } });
// 第 124 輪：吸貓嚕狗店長（女）：奶茶色長髮、貓耳髮箍、粉紅上衣＋白圍裙（胸前一個肉球）、手上一支扳手
const shopBoss = person('shopBoss', { skin: '#f6d2b8', top: '#f48fb1', skirt: '#ffffff', shoes: '#8d5a3b', eye: '#5d3a2a', mouth: '#d1495b', h: 30,
  top2: (p, y) => { p(6, y + 1, 8, 9, '#fffaf2'); p(8, y + 4, 4, 3, '#f8bbd0'); p(8, y + 3, 1, 1, '#f8bbd0'); p(11, y + 3, 1, 1, '#f8bbd0'); p(9, y + 2, 2, 1, '#f8bbd0'); },
  back: (p, y) => { p(4, y + 2, 12, 12, '#c79a6b'); },
  hair: (p, y) => { p(5, y, 10, 3, '#c79a6b'); p(5, y + 2, 2, 8, '#c79a6b'); p(13, y + 2, 2, 8, '#c79a6b'); p(7, y + 2, 3, 1, '#c79a6b');
    p(5, y - 2, 2, 2, '#3b2a33'); p(13, y - 2, 2, 2, '#3b2a33'); p(6, y - 1, 1, 1, '#f48fb1'); p(13, y - 1, 1, 1, '#f48fb1'); p(5, y, 10, 1, '#3b2a33'); },
  extra: (p, y, ty, w) => { p(16 + w, ty + 6, 1, 5, '#9aa4ad'); p(15 + w, ty + 5, 3, 2, '#9aa4ad'); p(16 + w, ty + 5, 1, 1, '#4a5058'); } });
const king = f => mk('king' + f, 16, 12, p => {
  const b = f % 2, fur = '#e8b33a', mane = '#b9761f';
  p(4, 5, 9, 5, fur); p(4, 10, 2, 2, fur); p(10, 10, 2, 2, fur); p(13, 4 - b, 1, 3, fur); p(13, 3 - b, 2, 1, '#8a5a1a');   // 身體、腳、尾巴
  p(0, 1, 7, 7, mane); p(1, 2, 5, 5, fur); p(1, 0, 2, 2, mane); p(5, 0, 2, 2, mane);                                        // 頭、鬃毛
  p(2, 3, 1, 1, '#2b1d10'); p(4, 3, 1, 1, '#2b1d10'); p(3, 5, 1, 1, '#5a3410'); p(1, 6, 4, 1, '#f6d88f');
});
const ART = { canalDusk: dusk, abDusk: dusk, abShop: shopBoss, abKatya: katya, abJohns: johns, abGordis: gordis, abSam: sam, abHans: hans, abKing: king };
const npc0 = A.npc;
A.npc = (kind, f = 0) => {
  if (ART[kind]) return ART[kind](f % 2);
  if (kind && kind.startsWith('abSq_')) {
    const id = kind.slice(5), s = G.TDRosterArt && G.TDRosterArt(id, f % 2, 'idle');
    return s || person('sq' + id, { skin: '#efc4a0', top: '#37474f', shoes: '#222', legs: '#263238', hair: (p, y) => p(5, y, 10, 3, '#455a64') })(f % 2);
  }
  return npc0(kind, f);
};

// ── 移動 ─────────────────────────────────────────────────────────────
function travel(x, z) {
  if (G.CB.duel() || G.DG.active() || G.DJ.active() || G.TD.active()) return false;
  G.UI.closeModal(); if (G.MM) G.MM.close(); G.CB.clearMobs(); W.teleport(x, z);
  for (const [i, u] of G.CB.units.filter(u => u.owner || u.companion).entries()) {
    const spot = W.freeNear(x + (i % 2 ? 1 : -1) * (1.1 + (i % 3) * 0.3), z + 0.8, 2.6);
    if (spot) { u.x = spot.x; u.z = spot.z; u.tg = null; }
  }
  G.S.pos = { x, z }; G.game.save(); return true;
}
NA.dive = () => { if (travel(...arrival)) { (G.S.seen ||= {}).abyssShip = 1; G.UI.toast(t('登上了新的鸚鵡螺號')); } };
NA.leave = () => { if (!travel(0, CZ + 9.5)) return; if (G.NC && G.NC.back()) G.UI.toast(t('回到了原本的地方')); else G.UI.toast(t('傳送到「{n}」', { n: t('運河之都') })); }; // 第 124 輪：從自宅／凱莫堡的黃昏卿上船的，下船回到原地

// ── 對話 ─────────────────────────────────────────────────────────────
const face = (k, hgt = 72) => `<img class="pxi" style="height:${hgt}px" src="${A.npc(k, 0).toDataURL()}" alt="">`;
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const say = (k, title, lines, btns = close()) => G.UI.modal(`<h2>${title}</h2><div class="story talk">${face(k)}<p>${lines.map(s => s.startsWith('（') ? `<small class="dim">${t(s)}</small>` : `「${t(s)}」`).join('<br>')}</p></div><div class="mbtns">${btns}</div>`);
const ammoBtn = () => G.FQ && G.FQ.ammoShow() ? `<button class="btn gold" data-na="ammo">🎒 ${t('兌換 彈藥包 獎勵')}</button>` : ''; // 第 123 輪
const diveBtn = () => `<button class="btn gold" data-na="dive">🌊 ${t('下潛2萬海里深淵')}</button>`;
function duskCanal() {
  const seen = G.S.seen ||= {};
  if (!seen.duskMet) {
    seen.duskMet = 1; G.game.save();
    say('canalDusk', '🌒 ' + t('黃昏卿'), ['……你好，騎士。我是黃昏卿，以前是鸚鵡螺號的船員。',
      '謝謝你把舊鸚鵡螺號裡的怪物清空了。託你的福，我們這些前船員終於能回到舊船上，取回 AI 芯片和航行日誌。',
      '有了這些導航資料，就能把它們繼承給新的鸚鵡螺號了。',
      '相信你也是閑閑沒事吧？不然就一起出發，反正免費。', '（黃昏卿說道。頭盔上的紅色 X 一閃一閃的。）'], close() + diveBtn() + ammoBtn());
    return;
  }
  say('canalDusk', '🌒 ' + t('黃昏卿'), ['新的鸚鵡螺號隨時可以出發。要一起下潛嗎？反正免費。'], close() + diveBtn() + ammoBtn());
}
const TALK = {
  abDusk: ['🌒 黃昏卿', ['歡迎登艦。本次下潛的目標：探索未知的神秘克蘇魯深淵。', '導航資料已經從舊船繼承完畢……深淵底下有什麼，誰也不知道。這才有趣，不是嗎？', '準備好了就說一聲，鸚鵡螺號 II 隨時可以下潛。']],
  abKatya: ['💎 卡蒂雅', ['……你是誰？', '（她把胸前的藍色墜子握得緊緊的。）', '小黃說你不是壞人，那我就相信你一次。船體、船頭、駕駛台、貨倉、引擎，需要什麼就跟我說。']],
  abKing: ['🦁 小黃', ['嗷嗚！', '（小獅子蹭了蹭你的腿，尾巴搖個不停。）']],
  abJohns: ['🔧 約翰斯', ['嗨！我是約翰斯，這艘船的引擎是我跟大家一起修好的！', '主炮、副炮、飛彈盒，我的武器工坊什麼都有。要不要看看？']],
  abGordis: ['⚓ 歌迪斯', ['哈！你就是清空舊船的騎士？不錯嘛！我是這艘船的大副歌迪斯。', '想讓鸚鵡螺號變得更強？船的技能交給我來教。技能點不夠的話，一點 727 金幣跟我買！', '山姆、漢斯！還愣著幹嘛，去把魚雷擦亮！']],
  abSam: ['🕶 山姆', ['大副說什麼就是什麼。', '（山姆撥了撥頭髮，對著魚雷的倒影擺了個帥氣的姿勢。）']],
  abHans: ['🔩 漢斯', ['呼……這些魚雷好重喔。', '（漢斯推了推眼鏡。）不過吊臂的軌道我已經上好油了，保證順順的。']],
};
function squadTalk(k) {
  const id = k.startsWith('abSq_') ? k : 'abSq_motoko';
  say(id, '🚓 ' + t(sqName(id.slice(5))) + '・' + t('機殼99課'), ['機殼99課奉命隨艦護航。', '深淵裡要是有什麼東西敢靠近這艘船……就讓它嚐嚐 99 課的厲害。', '（草刈肉子按了按耳邊的通訊器。）', '潛艇的性能，99 課可以幫你調校。'], close() + (G.AD ? `<button class="btn gold" data-na="upg">🔧 ${t('潛艇性能優化')}</button>` : ''));
}
// 第 124 輪：吸貓嚕狗店長：想在深淵蓋海洋研究實驗室 → 島嶼建設與海盜防衛（abyss/js/base.js）
function shopTalk() {
  const B = (G.S.abyss ||= {}).base, first = !(B && B.met);
  if (first) {
    say('abShop', '🏗 ' + t('吸貓嚕狗店長'), ['你好呀～我是吸貓嚕狗店長！地上的店開得好好的，可是我一直有個夢想……',
      '在海底深淵蓋一座海洋研究實驗室！研究深海的貓貓狗狗……呃，還有各種奇怪的生物。',
      '不過那一帶海盜很多，需要有人幫我修建防禦工事。蓋砲台、工廠、碉堡……錢我會照算的！大概吧。',
      '（她雙手合十，眼睛閃閃發亮。）拜託拜託，幫幫我好不好？'],
      `<button class="btn" data-close>${t('下次一定')}</button><button class="btn gold" data-na="base">🏗 ${t('好啊來啊')}</button>`);
    return;
  }
  say('abShop', '🏗 ' + t('吸貓嚕狗店長'), ['實驗室那邊還好嗎？海盜又來的話要記得幫我顧好喔！'], close() + `<button class="btn gold" data-na="base">🏝 ${t('前往深海島嶼')}</button>`);
}
NA.shopTalk = shopTalk;
NA.enter = id => {
  if (id === 'canalDusk') { if (NA.unlocked()) duskCanal(); return true; }
  if (id === 'abExit') { NA.leave(); return true; }
  if (id === 'abSquad' || id.startsWith('abSq_')) { squadTalk(id); return true; }
  if (id === 'abShop') { shopTalk(); return true; }
  if (TALK[id]) { const [title, lines] = TALK[id], [icon, ...n] = title.split(' '); say(id, icon + ' ' + t(n.join(' ')), lines, close() + (G.AD && EXTRA[id] ? EXTRA[id]() : '')); return true; }
  return false;
};
// 第 112 輪：黃昏卿開始下潛、卡蒂雅賣船體與配件、約翰斯賣武器、歌迪斯打開鸚鵡螺技能
const EXTRA = {
  abDusk: () => ammoBtn() + `<button class="btn gold" data-na="start">🌊 ${t('開始下潛')}</button><button class="btn" data-na="log">📜 ${t('下潛紀錄')}</button><button class="btn" data-na="train">🪵 ${t('去木頭訓練場')}</button>`,
  abKatya: () => `<button class="btn gold" data-na="shopParts">🛠 ${t('購買船體與配件')}</button>`,
  abJohns: () => `<button class="btn gold" data-na="shopWpn">🔫 ${t('購買武器')}</button>`,
  abGordis: () => `<button class="btn gold" data-na="skills">⚓ ${t('鸚鵡螺技能')}</button>`,
};
const at0 = G.AT.enter;
G.AT.enter = id => NA.enter(id) || at0(id);
document.addEventListener('click', e => { if (e.target.closest('[data-na="ammo"]')) G.FQ.ammoTrade(); if (e.target.closest('[data-na="dive"]')) NA.dive(); if (e.target.closest('[data-na="start"]') && G.AD) G.AD.start(); if (e.target.closest('[data-na="shopParts"]') && G.AD) G.AD.shop('parts'); if (e.target.closest('[data-na="shopWpn"]') && G.AD) G.AD.shop('weapons'); if (e.target.closest('[data-na="skills"]') && G.AD) G.AD.skills(); if (e.target.closest('[data-na="train"]') && G.AD) G.AD.train(); if (e.target.closest('[data-na="log"]') && G.AD) G.AD.records(); if (e.target.closest('[data-na="upg"]') && G.AD) G.AD.upgrades(); if (e.target.closest('[data-na="base"]') && G.AD) { const S = G.S.abyss ||= {}; (S.base ||= {}).met = 1; G.game.save(); G.AD.base(); } });

// ── 運河之都：噴水池下方的黃昏卿（打倒遠古深海恐懼才出現）────────────────
let duskSpr = null, duskSh = null, duskOn = null, dt0 = 0, df = 0;
const cfBuild = G.CF.build;
G.CF.build = () => { cfBuild(); duskSpr = W.spr(dusk(0), 2.3, DUSK[0], DUSK[1]); duskSh = W.shadow(DUSK[0], DUSK[1], 0.5); duskSpr.visible = duskSh.visible = false; };
const cfTick = G.CF.tick;
G.CF.tick = (dt, time) => {
  cfTick(dt, time);
  const on = NA.unlocked();
  if (on !== duskOn && duskSpr) {
    duskOn = on; duskSpr.visible = duskSh.visible = on;
    if (on) W.pickable(duskSpr, 'canalDusk'); else W.unpick(duskSpr);
    D.PLACES.canalDusk.nolabel = !on; W.relabel();
  }
  if (on && duskSpr) { dt0 += dt; if (dt0 > 0.5) { dt0 = 0; df = 1 - df; W.setSpr(duskSpr, dusk(df)); } }
};

// ── 船艙 ─────────────────────────────────────────────────────────────
function railing(z, x0, x1) {
  const K = G.NT.kit, len = x1 - x0;
  for (let x = x0; x <= x1 + 0.01; x += Math.max(1, len / Math.round(len / 3))) K.box(x, 0, z, 0.2, 1.15, 0.2, K.brass);
  K.box((x0 + x1) / 2, 1.0, z, len, 0.14, 0.18, K.brass); K.box((x0 + x1) / 2, 0.55, z, len, 0.08, 0.1, '#8a6a3c');
  W.solid({ x0, x1, z0: z - 0.35, z1: z + 0.35 });
}
function hatchTexture() {
  const c = A.cv(96, 96), g = c.getContext('2d');
  g.fillStyle = '#4a4b49'; g.fillRect(0, 0, 96, 96);
  for (const [r, col, w] of [[46, '#2f302e', 3], [40, '#5c5c58', 2], [30, '#3a3b39', 2], [20, '#5c5c58', 2], [10, '#6e6a5e', 3]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(48, 48, r, 0, Math.PI * 2); g.stroke(); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; px(g, Math.round(48 + Math.cos(a) * 43), Math.round(48 + Math.sin(a) * 43), 2, 2, '#9a8a6a'); }
  return c;
}
function engine(x, z) {
  const K = G.NT.kit;
  K.box(x, 0, z, 18, 0.6, 5, K.iron, true);
  for (const dx of [-7, -3, 1]) {
    K.tube([x + dx, 0.6, z], [x + dx, 3.6, z], 1.05, '#9e9a8f');
    for (const y of [1.2, 2.4, 3.4]) K.tube([x + dx, y, z], [x + dx, y + 0.18, z], 1.12, K.brass);
    K.tube([x + dx, 3.6, z], [x + dx, 4.6, z], 0.18, K.iron);
  }
  K.tube([x - 9, 1.2, z + 1.9], [x + 5, 1.2, z + 1.9], 0.3, K.iron);
  const gx = x + 6.6, gy = 2.6;
  K.disc(gx, gy, z + 0.6, 2.3, 0.4, K.bronze); K.disc(gx, gy, z + 0.85, 1.7, 0.12, '#5b4030'); K.disc(gx, gy, z + 0.95, 0.5, 0.2, K.rim);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.tube([gx, gy, z + 0.95], [gx + Math.cos(a) * 1.7, gy + Math.sin(a) * 1.7, z + 0.95], 0.13, K.bronze); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, m = K.box(gx + Math.cos(a) * 2.4, gy + Math.sin(a) * 2.4 - 0.2, z + 0.6, 0.45, 0.4, 0.4, K.bronze); m.rotation.z = a; }
}
function bookshelf(x, z) {
  const K = G.NT.kit; K.box(x, 0, z, 3, 3.4, 1.1, '#5b3a26', true);
  for (const y of [0.4, 1.3, 2.2]) { K.box(x, y + 0.7, z + 0.5, 2.7, 0.08, 0.2, '#7a5236'); for (let i = 0; i < 7; i++) K.box(x - 1.2 + i * 0.38, y, z + 0.5, 0.3, 0.62 + (i % 3) * 0.06, 0.16, ['#8c3b3b', '#2f5d62', '#c9a24a', '#5b4a8a'][i % 4]); }
}
function crates(x, z) {
  const K = G.NT.kit;
  K.box(x, 0, z, 2.2, 1.7, 2, '#8d6e4a', true); K.box(x, 0.85, z + 1.02, 2.2, 0.12, 0.04, '#5d4630');
  K.box(x + 1.9 * Math.sign(-x), 0, z + 1.6, 1.6, 1.2, 1.5, '#7a5c3c', true);
  for (let i = 0; i < 5; i++) K.tube([x - 0.6 + i * 0.3, 0.08, z + 1.4], [x - 0.45 + i * 0.3, 0.08, z + 1.7], 0.09, '#6a6a6a');
}
function lightStrip(x,y,z,w,d,color) {
  const K = G.NT.kit;
  K.box(x,y,z,w+.22,.16,d+.22,K.iron);
  const bar = K.box(x,y+.045,z,w,.11,d,color);
  bar.material.emissive.set(color);
  bar.material.emissiveIntensity = .65;
}
function lamp(x,y,z) {
  const K = G.NT.kit;
  K.box(x,y-.12,z,.64,.12,.39,'#704627');
  const glass = K.box(x,y,z,.39,.53,.27,'#ffd27a');
  glass.material.emissive.set('#ffb554');
  glass.material.emissiveIntensity = .65;
  for (const dx of [-.21,.21]) K.box(x+dx,y,z+.1,.055,.55,.11,K.bronze);
  K.box(x,y+.53,z,.58,.13,.37,K.brass);
}
function shipDetails() {
  const K = G.NT.kit;
  const colors = ['#64e0be','#f794bc','#f0be74'];
  for (const side of [-1,1]) {
    const x = side*46.8;
    for (const y of [1,1.46]) K.tube([x,y,-1037],[x,y,-979],.13,y===1?'#aa653b':'#bd7950');
    for (let z=-1034; z<=-982; z+=6.5) {
      K.box(x,.52,z,.5,1.3,.35,K.rim);
      for (const y of [.68,1.65]) K.box(x-side*.28,y,z,.09,.11,.1,'#ebbf83');
      lightStrip(x-side*.09,2.46,z,.18,2.25,colors[(Math.round(z/6.5)+161)%3]);
    }
  }
  for (const z of [-1015.6,-1001]) {
    for (const x of [-41,-30,-19,-8,8,19,30,41]) {
      lightStrip(x,1.08,z,2.5,.16,z<-1010?colors[0]:colors[1]);
      K.box(x,.36,z+.09,1.4,.25,.12,K.bronze);
    }
    for (const x of [-2.9,2.9]) lightStrip(x,.065,z,.16,1.25,colors[2]);
  }
  K.tube([-44,4.55,-1037.8],[-17,4.55,-1037.8],.23,'#a36847');
  K.tube([-44,4.55,-1037.8],[-44,1.1,-1037.8],.23,'#a36847');
  for (const x of [-42,-36,-30.5,-25,-19]) {
    K.tube([x,4.55,-1037.8],[x,5.55,-1037.8],.15,K.bronze);
    K.disc(x,4.55,-1037.55,.33,.24,K.rim);
  }
  for (const x of [-36,-30.5,-25]) lightStrip(x,.22,-1029.7,1.48,.12,colors[0]);
  for (const x of [-11,-6,6,11]) lightStrip(x,.29,-1024.45,2.1,.12,colors[2]);
  for (const x of [20,27,34,41]) lightStrip(x,.045,-1018,1.5,.12,colors[1]);
  for (const x of [-41,-27,27,41]) {
    K.tube([x,2.8,-997],[x,2.8,-1000.6],.16,K.bronze);
    K.tube([x,2.8,-997],[x,.3,-997],.16,K.rim);
  }
}
NA.build = () => {
  const K = G.NT.kit;
  W.patch(K.deckTexture(), 0, -1008, 96, 64, [6, 4], 0.012);
  // 船殼：左右、後牆、前牆（入口）
  for (const x of [-47.4, 47.4]) {
    K.box(x, 0, -1008, 0.7, 4.2, 63, K.iron, true); K.tube([x, 3.2, -1038], [x, 3.2, -978], 0.2);
    for (const z of [-1030, -1010, -990]) { K.box(x - Math.sign(x) * 0.4, 1.7, z, 0.1, 1.1, 1.1, K.rim); K.box(x - Math.sign(x) * 0.45, 1.85, z, 0.08, 0.8, 0.8, '#4fc3f7'); }
  }
  K.box(0, 0, -1039.4, 96, 4.6, 0.7, K.iron, true); K.box(0, 4.4, -1039, 96, 0.25, 0.9, K.brass);
  for (const x of [-2.2, 2.2]) K.box(x, 0, -976.8, 0.5, 3.4, 0.9, K.brass);
  K.box(-25.5, 0, -976.6, 45, 2.6, 0.6, K.iron, true); K.box(25.5, 0, -976.6, 45, 2.6, 0.6, K.iron, true);
  K.disc(0, 1.8, -976.3, 1.15, 0.2, K.rim); K.disc(0, 1.8, -976.15, 0.85, 0.1, '#3f3a33');
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.tube([0, 1.8, -976.05], [Math.cos(a) * 0.85, 1.8 + Math.sin(a) * 0.85, -976.05], 0.07, K.brass); }
  W.solid({ x0: -1.9, x1: 1.9, z0: -976.6, z1: -976 });
  for (const x of [-40, -26, -12, 12, 26, 40]) lamp(x, 3.1, -1038.9);
  for (const x of [-3.4, 3.4]) lamp(x, 2.6, -977.2);
  // 兩道欄杆（中間留通道），通道鋪金色踏板
  for (const z of [-1015.6, -1001]) { railing(z, -47, -3.2); railing(z, 3.2, 47); K.box(0, 0, z, 6.4, 0.06, 1.6, '#c9a24a'); for (const x of [-20, 20]) lamp(x, 1.3, z); }
  // 上排左：實驗室（培養槽、書架、實驗桌）
  [-36, -30.5, -25].forEach((x, i) => K.cultureTank(x, -1031.5, i));
  bookshelf(-19.5, -1034.6); bookshelf(-16, -1034.6);
  K.box(-27, 0, -1022, 9, 1.18, 2.3, K.hull, true); K.box(-27, 1.18, -1022, 9.4, 0.18, 2.5, K.bronze);
  for (let i = 0; i < 5; i++) { const x = -30.4 + i * 1.55, h = 0.26 + (i % 3) * 0.19; K.tube([x, 1.36, -1022], [x, 1.36 + h, -1022], 0.22, i % 2 ? K.glass : '#799e6b'); K.tube([x, 1.36 + h, -1022], [x, 1.53 + h, -1022], 0.1, K.rim); }
  K.box(-17.5, 0, -1027.5, 4, 1, 1.8, '#6d4c33', true); for (const dx of [-0.9, 0.9]) { K.box(-17.5 + dx, 1, -1027.8, 1.2, 0.85, 0.2, '#2b3a36'); K.box(-17.5 + dx, 1.12, -1027.68, 0.95, 0.6, 0.04, '#5fd39a'); }
  // 上排中：駕駛台（墊高的平台、樓梯、三個圓窗、舵輪、控制台）
  K.box(0, 0, -1031, 28, 0.22, 13, '#5a4636'); K.box(0, 0.22, -1024.6, 28, 0.06, 0.3, K.brass);
  for (const [i, z] of [-1024, -1023.2, -1022.4].entries()) K.box(0, 0, z, 4.2, 0.16 - i * 0.05, 0.8, '#6b5540');
  railing(-1024.6, -14, -2.6); railing(-1024.6, 2.6, 14);
  for (const x of [-14, 14]) { K.box(x, 0, -1031, 0.2, 1.15, 12.5, K.brass); W.solid({ x0: x - 0.35, x1: x + 0.35, z0: -1037.5, z1: -1024.6 }); }
  K.pilothouse(0, -1030.4); K.consoleBank(-9, -1035); K.consoleBank(9, -1035);
  // 上排右：圓形艙口平台
  const hp = new T.Mesh(new T.CircleGeometry(9, 40), new T.MeshLambertMaterial({ map: W.tex(hatchTexture()) }));
  hp.rotation.x = -Math.PI / 2; hp.position.set(28, 0.03, -1027); W.scene.add(hp);
  const rimRing = new T.Mesh(new T.RingGeometry(8.7, 9.3, 40), new T.MeshLambertMaterial({ color: 0x8a6a3c }));
  rimRing.rotation.x = -Math.PI / 2; rimRing.position.set(28, 0.04, -1027); W.scene.add(rimRing);
  for (const [x, z] of [[19, -1019], [37, -1019], [41, -1034]]) K.box(x, 0, z, 2.2, 0.05, 1.2, '#2c2d2b');
  K.tube([44, 0.4, -1037], [44, 3.6, -1037], 0.35); K.tube([44, 3.6, -1037], [36, 3.6, -1038.6], 0.3);
  // 中排：鍋爐（左）、控制台（中右）、引擎＋大齒輪（右）
  K.boiler(-33, -1008.5); K.boiler(-20.5, -1008.5);
  K.consoleBank(12, -1011.2); K.consoleBank(18.5, -1011.2);
  engine(33, -1009);
  // 下排：魚雷架、吊臂＋軌道、木箱
  for (const x of [-34, -21.5, 26.5, 38.6]) K.torpedoRack(x, -993.5);
  K.loadingCrane(12, -984.2);
  for (let x = -24; x <= -4; x += 1) K.box(x, 0.024, -984.2, 0.18, 0.08, 2.6, K.iron);
  for (const dz of [-1, 1]) K.box(-14, 0.025, -984.2 + dz, 20, 0.12, 0.16, K.bronze);
  crates(-42.5, -982); crates(42.5, -982);
  shipDetails();
  for (const [x, z] of [[-30, -979.6], [30, -979.6]]) K.box(x, 0, z, 2.2, 0.05, 1.2, '#2c2d2b');
};

// ── 船內地圖 ─────────────────────────────────────────────────────────
NA.map = () => {
  G.UI.modal(`<h2>${t('新鸚鵡螺號')}</h2><canvas class="canal-local-map" width="288" height="192" aria-label="${t('新鸚鵡螺號地圖')}"></canvas>
    <p class="dim small">🌒 ${t('駕駛台')}　🧪 ${t('實驗室')}　⚙ ${t('引擎室')}　🚀 ${t('魚雷艙')}　🚪 ${t('出口')}　● ${t('目前位置')}</p><div class="mbtns">${G.NT.mapBtns()}<button class="btn" data-close>${t('關閉')}</button></div>`);
  const g = document.querySelector('.canal-local-map').getContext('2d'), x = v => (v - ship.x0) * 3, z = v => (v - ship.z0) * 3;
  g.fillStyle = '#5f5c57'; g.fillRect(0, 0, 288, 192);
  g.fillStyle = '#7a5f45'; g.fillRect(x(-14), z(-1037.5), 84, 39);
  g.fillStyle = '#4b4b49'; g.beginPath(); g.arc(x(28), z(-1027), 27, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c9a24a'; for (const zz of [-1015.6, -1001]) { g.fillRect(0, z(zz) - 1, x(-3.2), 3); g.fillRect(x(3.2), z(zz) - 1, 288 - x(3.2), 3); }
  g.fillStyle = '#65a89c'; for (const xx of [-36, -30.5, -25]) g.fillRect(x(xx) - 6, z(-1031.5) - 6, 12, 12);
  g.fillStyle = '#a37650'; for (const [xx, zz, w, d] of [[-33, -1008.5, 6, 4], [-20.5, -1008.5, 6, 4], [33, -1009, 18, 5], [12, -1011.2, 5.5, 2.2], [18.5, -1011.2, 5.5, 2.2]]) g.fillRect(x(xx - w / 2), z(zz - d / 2), w * 3, d * 3);
  g.fillStyle = '#b58b57'; for (const xx of [-34, -21.5, 26.5, 38.6]) g.fillRect(x(xx - 4.8), z(-995.3), 29, 11);
  g.font = '14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [s, xx, zz] of [['🌒', 0, -1029], ['🧪', -27, -1026], ['⚙', 33, -1004], ['🚀', -28, -988], ['🚀', 32, -988], ['🚪', 0, -979]]) g.fillText(s, x(xx), z(zz));
  const p = W.pos(); g.fillStyle = '#ffdf9e'; g.beginPath(); g.arc(x(p.x), z(p.z), 4, 0, Math.PI * 2); g.fill();
};
})();
