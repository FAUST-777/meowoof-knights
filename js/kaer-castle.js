// 第 124 輪：凱莫堡城堡內部（G.KC）——學生不想上課、從地獄召喚怪物，學院城堡被怪物佔領，要進去奪回來
//   迷宮結構照舊鸚鵡螺號：4×4 個房間，牆上只留門洞；其他房間蓋黑色遮罩、牆兩邊互相看不到也打不到
//   地形：城堡磚牆、火把、破敗的裝潢（倒下的桌椅、破掛毯、書櫃、燭台、碎石、破地毯）
//   小怪：女妖、食屍鬼、殭屍、魅魔、邪惡術師、女水鬼、狼人（Lv 96～106，越深越強）；Boss 之後再安排
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, KC = G.KC = {}, t = (s, p) => G.t(s, p), px = A.px, R = (i, k) => A.hash(i, k, 124);
const hall = { x0: -48, x1: 48, z0: -1330, z1: -1250 }, arrival = [-6, -1254];
const COLS = 4, ROWS = 4, CW = (hall.x1 - hall.x0) / COLS, CD = (hall.z1 - hall.z0) / ROWS, DOOR = 4.4;
KC.room = hall; KC.arrival = arrival;
D.SECRET_SCENES.rooms.kaerCastle = { room: hall, spawn: arrival, nav: true };
D.PLACES.kcExit = { n: '出口・返回凱莫堡廣場', x: -6, z: -1251.2, door: [-6, -1252.4], small: true, icon: '🚪', labelH: 2.3 };

// ── 小怪（Lv 96～106）─────────────────────────────────────────────
Object.assign(D.MOBS, {
  kcBanshee:  { n: '女妖',     hp: 620, atk: 70, def: 34, spd: 4.4, range: 6.5, gap: 1.2, h: 1.8, fly: true, ranged: '#d9f3ff', blindHit: 25 },   // 尖叫：遠程、致盲
  kcGhoul:    { n: '食屍鬼',   hp: 760, atk: 74, def: 40, spd: 5.4, range: 1.5, gap: 1.1, h: 1.5, poison: 0.18, dodge: 10 },                    // 快、抓傷中毒
  kcZombie:   { n: '殭屍',     hp: 1150, atk: 66, def: 58, spd: 2.4, range: 1.5, gap: 1.4, h: 1.7, thorns: 12 },                                 // 慢、很硬
  kcSuccubus: { n: '魅魔',     hp: 680, atk: 78, def: 36, spd: 4.8, range: 5.5, gap: 1.2, h: 1.8, ranged: '#ff5fa8', blindHit: 30, dodge: 18 },  // 魅惑（致盲）、會閃
  kcWarlock:  { n: '邪惡術師', hp: 600, atk: 88, def: 30, spd: 3.0, range: 7.5, gap: 1.3, h: 1.8, ranged: '#9b5cff', chill: 0.25 },              // 暗影彈：遠程、緩速
  kcDrowner:  { n: '女水鬼',   hp: 820, atk: 72, def: 46, spd: 3.6, range: 1.6, gap: 1.2, h: 1.7, poison: 0.2, chill: 0.2 },                     // 濕冷：中毒＋緩速
  kcWolf:     { n: '狼人',     hp: 1050, atk: 90, def: 50, spd: 5.8, range: 1.8, gap: 1.4, h: 2.0, dodge: 12 },                                  // 最兇
});
const MOBS = ['kcBanshee', 'kcGhoul', 'kcZombie', 'kcSuccubus', 'kcWarlock', 'kcDrowner', 'kcWolf'];
D.FOREST.zones.push({ n: '凱莫堡城堡內部', icon: '🏰', ...hall, zRev: true, noMap: true, lv: [96, 106], mobs: [...MOBS, 'kcGhoul', 'kcZombie', 'kcWolf'] });
// 第 127 輪：城堡後側與右側五間王座房，各自近距離觸發，避免穿門時一次引出多王。
Object.assign(D.MOBS, {
  kcSuccubusQueen: { n: '魅魔皇后', hp: 9200, atk: 188, def: 66, spd: 4.8, range: 8, gap: 1.15, h: 3.8, boss: true, ranged: '#ff4fa1', blindHit: 34, dodge: 18 },
  kcGhoulKing: { n: '食屍鬼王', hp: 10800, atk: 218, def: 76, spd: 5.6, range: 2, gap: 1.0, h: 3.5, boss: true, poison: .34, thorns: 28 },
  kcMountedDarkMage: { n: '暗黑法師（騎馬）', hp: 9600, atk: 205, def: 62, spd: 5.2, range: 10, gap: 1.1, h: 4.1, boss: true, ranged: '#a54bff', chill: .36 },
  kcBullBoneWolf: { n: '大型牛骨頭狼人', hp: 12500, atk: 246, def: 82, spd: 5.8, range: 2.4, gap: .95, h: 4.2, boss: true, dodge: 14, thorns: 36 },
  kcCthulhuOctopus: { n: '克蘇魯章魚怪', hp: 14000, atk: 232, def: 90, spd: 3.4, range: 9, gap: 1.25, h: 4.6, boss: true, ranged: '#48c9c2', poison: .28, chill: .22 },
});
const bossRooms = [
  ['kcSuccubusQueen', 3, 0, 116], ['kcGhoulKing', 2, 0, 117],
  ['kcMountedDarkMage', 3, 1, 118], ['kcBullBoneWolf', 2, 1, 119], ['kcCthulhuOctopus', 3, 2, 120],
];
D.QUEST_BOSSES.push(...bossRooms.map(([id, c, r, lv]) => ({ id, room: 'kaerCastle', spawn: [hall.x0 + 24 * c + 12, hall.z0 + 20 * r + 10], trigger: 8, lv, respawn: 420, hpMult: 1.45, atkMult: 1.18, defMult: 1.12 })));

// ── 小怪的像素圖（朝右）──────────────────────────────────────────
const cache = {};
const mk = (key, w, h, fn) => { if (cache[key]) return cache[key]; const c = A.cv(w, h), g = c.getContext('2d'); fn((x, y, ww, hh, col) => px(g, x, y, ww, hh, col)); A.outline(c, '#0b0a10'); return (cache[key] = c); };
A.registerMobArt({
  // 女妖：蒼白的臉、長長的白髮往後飄、灰白破紗裙、張大嘴尖叫
  kcBanshee: f => mk('kcBanshee' + f, 22, 28, p => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 6; i++) p(4 + i * 2 - s, 21 + (i % 2) + s, 2, 6 - (i % 3), i % 2 ? '#b9c4cf' : '#dfe7ee');           // 飄散的紗裙下擺
    p(6, 11, 10, 11, '#cfd8e0'); p(7, 12, 8, 3, '#eef3f7'); p(9, 15, 3, 6, '#aeb9c4');
    p(3, 12, 3, 8, '#cfd8e0'); p(16, 11 - s, 3, 7, '#cfd8e0'); p(18, 9 - s, 2, 3, '#e9eef2');                                 // 手往前伸
    p(1, 2 + s, 6, 14, '#f2f6f9'); p(0, 6 + s, 3, 12, '#dbe4ea'); p(3, 1, 10, 4, '#f7fafc');                                  // 往後飄的白髮
    p(8, 3, 8, 8, '#e6edf2'); p(12, 5, 2, 2, '#1b2a44'); p(13, 5, 1, 1, '#7fe3ff'); p(9, 5, 2, 2, '#1b2a44'); p(11, 8, 3, 3, '#2b1f2d'); p(12, 9, 1, 1, '#5a3346'); // 尖叫的嘴
  }),
  // 食屍鬼：駝背、灰綠皮、細長爪子、只剩幾根頭髮
  kcGhoul: f => mk('kcGhoul' + f, 24, 22, p => {
    const s = f ? 1 : 0;
    p(5, 17, 3, 4 - s, '#6f7f66'); p(13, 17, 3, 3 + s, '#6f7f66'); p(4, 20 - s, 4, 1, '#3f4a3a'); p(13, 19 + s, 4, 1, '#3f4a3a');
    p(4, 9, 13, 9, '#7d8f72'); p(5, 9, 11, 2, '#93a587'); for (let x = 6; x < 16; x += 3) p(x, 12, 1, 4, '#5d6d55');          // 駝背、肋骨
    p(15, 12 - s, 6, 2, '#7d8f72'); p(20, 11 - s, 1, 4, '#d9d2b8'); p(21, 12 - s, 1, 4, '#d9d2b8'); p(22, 13 - s, 1, 3, '#d9d2b8'); // 長爪
    p(2, 12, 3, 5, '#7d8f72'); p(1, 16, 1, 3, '#d9d2b8');
    p(13, 4, 7, 7, '#8b9c7f'); p(17, 6, 2, 2, '#ffeb3b'); p(18, 6, 1, 1, '#b71c1c'); p(15, 9, 5, 1, '#2b2121'); p(16, 9, 1, 2, '#efe8d0'); p(18, 9, 1, 2, '#efe8d0');
    p(13, 3, 1, 2, '#3b3b3b'); p(15, 2, 1, 2, '#3b3b3b');
  }),
  // 殭屍：綠皮、破襯衫、一隻手往前伸、頭上縫線
  kcZombie: f => mk('kcZombie' + f, 22, 28, p => {
    const s = f ? 1 : 0;
    p(7, 21, 3, 6 - s, '#3d4a6b'); p(12, 21, 3, 5 + s, '#3d4a6b'); p(6, 26 - s, 4, 2, '#3b2c22'); p(12, 25 + s, 4, 2, '#3b2c22');
    p(6, 12, 10, 10, '#8a6b4a'); p(7, 13, 2, 8, '#6d5236'); p(12, 15, 3, 3, '#7ea36a'); p(9, 19, 2, 3, '#7ea36a');               // 破襯衫露出皮
    p(15, 13, 6, 2, '#7ea36a'); p(20, 13, 1, 3, '#6a8f58'); p(4, 13, 2, 7, '#7ea36a');
    p(7, 4, 8, 8, '#8fb47a'); p(8, 4, 6, 1, '#5d7a4e'); p(12, 7, 2, 2, '#f5f5dc'); p(13, 8, 1, 1, '#c62828'); p(9, 7, 1, 1, '#1b1b1b'); p(9, 10, 4, 1, '#3e2723');
    for (let x = 8; x < 14; x += 2) p(x, 3, 1, 1, '#2b2b2b'); p(8, 2, 6, 1, '#4e5b44');                                          // 縫線
  }),
  // 魅魔：紫紅長髮、小黑角、蝙蝠翅膀、黑色緊身衣、心形尾巴
  kcSuccubus: f => mk('kcSuccubus' + f, 26, 29, p => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 5; i++) { p(1 + i, 8 + i - s, 2, 7 - i, '#4a1631'); p(1 + i, 8 + i - s, 1, 1, '#7a2a52'); }              // 蝙蝠翅膀
    p(1, 7 - s, 6, 1, '#7a2a52'); p(0, 9 - s, 1, 5, '#4a1631');
    p(9, 22, 2, 6, '#f1c6c0'); p(13, 22, 2, 6, '#f1c6c0'); p(8, 27, 3, 2, '#1d0f16'); p(13, 27, 3, 2, '#1d0f16');
    p(8, 13, 8, 10, '#22121c'); p(9, 14, 6, 2, '#3b1d2e'); p(10, 19, 4, 1, '#ff5fa8');
    p(6, 14, 2, 7, '#f1c6c0'); p(16, 13 - s, 2, 6, '#f1c6c0'); p(17, 11 - s, 2, 2, '#ff5fa8');                                   // 手上一顆愛心
    p(4, 22 + s, 5, 1, '#7a2a52'); p(3, 21 + s, 2, 2, '#ff2d7a');                                                                // 尾巴
    p(8, 3, 9, 3, '#a3245e'); p(7, 5, 3, 10, '#a3245e'); p(15, 5, 2, 8, '#a3245e');
    p(9, 5, 7, 8, '#f6d0ca'); p(13, 8, 1, 2, '#ff2d7a'); p(10, 8, 1, 2, '#ff2d7a'); p(11, 11, 3, 1, '#c2185b');
    p(9, 1, 1, 3, '#1b1b1b'); p(15, 1, 1, 3, '#1b1b1b'); p(8, 0, 1, 1, '#1b1b1b'); p(16, 0, 1, 1, '#1b1b1b');                  // 角
  }),
  // 邪惡術師：黑紫色兜帽長袍、看不見臉只有兩顆紫眼、骷髏法杖頂端發紫光
  kcWarlock: f => mk('kcWarlock' + f, 22, 30, p => {
    const s = f ? 1 : 0;
    p(5, 12, 11, 17, '#2a1d3a'); p(4, 24, 13, 5, '#2a1d3a'); p(6, 13, 2, 15, '#3d2b54'); p(10, 14, 1, 14, '#5e35b1');              // 長袍、金邊
    p(6, 2, 9, 11, '#2a1d3a'); p(7, 1, 7, 2, '#3d2b54'); p(8, 5, 6, 6, '#0b0710'); p(9, 7, 1, 1, '#c77dff'); p(12, 7, 1, 1, '#c77dff');
    p(15, 14, 3, 6, '#2a1d3a'); p(17, 18, 2, 2, '#b8a7d9');
    p(18, 4 - s, 1, 25, '#5d4037'); p(17, 2 - s, 3, 3, '#e8e2cf'); p(17, 3 - s, 1, 1, '#1b1b1b'); p(19, 3 - s, 1, 1, '#1b1b1b');  // 骷髏杖
    p(16, 0 - s + 1, 5, 1, s ? '#e0b3ff' : '#9b5cff'); p(20, 1, 1, 1, '#c77dff');
  }),
  // 女水鬼：藍綠色皮膚、濕答答的長黑髮蓋住臉、身上掛海草、一直滴水
  kcDrowner: f => mk('kcDrowner' + f, 22, 28, p => {
    const s = f ? 1 : 0;
    p(7, 21, 3, 6, '#5f9ea0'); p(12, 21, 3, 6, '#5f9ea0'); p(6, 26, 4, 2, '#2f5d5f'); p(12, 26, 4, 2, '#2f5d5f');
    p(6, 12, 10, 10, '#c9d6c8'); p(6, 12, 10, 2, '#a6b8a4'); p(7, 16, 1, 7, '#3f7d4a'); p(13, 14, 1, 8, '#3f7d4a'); p(10, 18, 2, 4, '#4f8f5a'); // 白衣＋海草
    p(4, 13, 2, 8, '#5f9ea0'); p(16, 13 - s, 2, 7, '#5f9ea0'); p(17, 19 - s, 1, 2, '#3c7a7d');
    p(5, 2, 12, 4, '#0f1418'); p(5, 5, 3, 15, '#0f1418'); p(14, 5, 3, 14, '#0f1418'); p(8, 5, 6, 9, '#0f1418');                  // 濕長髮蓋住臉
    p(10, 9, 1, 1, '#9cfcff'); p(12, 9, 1, 1, '#9cfcff'); p(9, 10, 1, 4, '#5f9ea0');
    p(6, 20 + s * 2, 1, 2, '#7fd7ff'); p(15, 22 - s, 1, 2, '#7fd7ff'); p(11, 25 + s, 1, 2, '#7fd7ff');                           // 水滴
  }),
  // 狼人：灰色大狼、站起來走、長吻、利爪、破褲子
  kcWolf: f => mk('kcWolf' + f, 26, 31, p => {
    const s = f ? 1 : 0;
    p(7, 23, 4, 6 - s, '#5a5f66'); p(14, 23, 4, 5 + s, '#5a5f66'); p(6, 28 - s, 5, 2, '#3c4046'); p(14, 27 + s, 5, 2, '#3c4046');
    p(7, 20, 11, 4, '#4a3b6b'); p(8, 23, 2, 1, '#4a3b6b');                                                                           // 破褲子
    p(5, 9, 14, 12, '#6c727a'); p(8, 11, 8, 8, '#9aa1a9'); p(4, 9, 3, 4, '#8a9098'); p(18, 9, 3, 4, '#8a9098');                       // 胸毛、肩膀
    p(2, 11, 3, 9, '#6c727a'); p(1, 19, 1, 3, '#e8e2cf'); p(3, 19, 1, 3, '#e8e2cf');
    p(19, 11 - s, 3, 8, '#6c727a'); p(21, 18 - s, 1, 3, '#e8e2cf'); p(23, 17 - s, 1, 3, '#e8e2cf');
    p(11, 1, 9, 9, '#6c727a'); p(18, 5, 6, 4, '#7d848c'); p(23, 5, 1, 1, '#1b1b1b'); p(19, 8, 5, 1, '#2b1f1f'); p(20, 8, 1, 2, '#f5f5dc'); p(22, 8, 1, 2, '#f5f5dc');
    p(16, 3, 2, 2, '#ffd23f'); p(17, 3, 1, 1, '#b71c1c'); p(11, 0, 2, 3, '#5a5f66'); p(14, 0, 2, 2, '#5a5f66');                      // 黃眼睛、耳朵
  }),
});

// 第 127 輪：五位新王共用城堡既有粗像素輪廓，並依站立／步行／攻擊姿勢切換像素剪影。
const bossSprite = (id, poseName, f, pose, palette) => mk(`${id}-${poseName}-${f}-${pose}`, 64, 64, p => {
  const step = pose === 'walk' ? (f ? 2 : -2) : 0, atk = pose === 'attack' ? 1 : 0, [dark, mid, light, glow] = palette;
  const pixels = (x, y, w, h, color) => p(x, y, w, h, color);
  if (id === 'kcSuccubusQueen') {
    pixels(4, 21, 18, 17, dark); pixels(5, 23, 15, 11, mid); pixels(9, 33, 5, 18, dark); pixels(19, 34, 5, 17, dark);
    pixels(26 + atk * 3, 22, 21, 7, dark); pixels(30 + atk * 3, 19, 15, 7, glow); pixels(31, 24, 13, 3, light);
    pixels(18, 12, 24, 19, mid); pixels(22, 15, 16, 11, '#f0c1cc'); pixels(21, 21, 18, 4, '#ad315e');
    pixels(20, 8, 21, 4, dark); pixels(23, 4, 3, 6, light); pixels(29, 1, 3, 9, '#ffd56d'); pixels(36, 4, 3, 6, light); pixels(41, 8, 3, 4, dark);
    pixels(25, 18, 3, 3, glow); pixels(34, 18, 3, 3, glow); pixels(46, 24, 4, 3, '#f7b6cf');
  } else if (id === 'kcGhoulKing') {
    pixels(12, 25 + step, 40, 25, dark); pixels(16, 28 + step, 32, 18, mid); pixels(18, 33, 28, 4, light);
    for (let x = 19; x < 45; x += 6) pixels(x, 33, 2, 12, '#ede1b9');
    pixels(18, 14, 29, 17, dark); pixels(21, 16, 23, 13, '#93a37b'); pixels(26, 19, 4, 4, glow); pixels(38, 19, 4, 4, glow);
    pixels(24, 11, 19, 5, '#8b7438'); pixels(25, 5, 3, 9, '#e3c45f'); pixels(32, 2, 4, 12, '#ffdf72'); pixels(40, 5, 3, 9, '#e3c45f');
    pixels(7 - atk * 2, 35, 10, 4, '#a7b790'); pixels(48 + atk * 2, 35, 10, 4, '#a7b790'); pixels(4 - atk * 2, 38, 4, 8, light); pixels(57 + atk * 2, 38, 4, 8, light);
  } else if (id === 'kcMountedDarkMage') {
    pixels(9, 38 + step, 42, 12, dark); pixels(14, 40 + step, 31, 7, '#594650'); pixels(13, 48 + step, 5, 9, dark); pixels(37, 48 - step, 5, 9, dark);
    pixels(7, 34, 11, 9, '#352832'); pixels(42, 34, 11, 9, '#352832'); pixels(8, 29, 12, 7, '#69515a'); pixels(43, 29, 12, 7, '#69515a');
    pixels(21, 20, 23, 21, '#251d32'); pixels(24, 22, 16, 15, mid); pixels(26, 11, 18, 15, dark); pixels(29, 13, 12, 9, '#0c0a13'); pixels(31, 16, 3, 3, glow); pixels(38, 16, 3, 3, glow);
    pixels(26, 8, 14, 4, '#4b3868'); pixels(47 + atk * 3, 21, 5, 20, '#593c65'); pixels(45 + atk * 3, 16, 9, 7, glow); pixels(48 + atk * 3, 13, 3, 3, light);
  } else if (id === 'kcBullBoneWolf') {
    pixels(13, 28 + step, 37, 20, dark); pixels(17, 30 + step, 29, 14, mid); pixels(19, 34, 25, 4, light);
    for (let x = 21; x < 44; x += 5) pixels(x, 34, 2, 10, '#eee0bd');
    pixels(40, 18, 16, 16, dark); pixels(45, 21, 13, 10, '#cbbf9c'); pixels(53, 25, 10, 6, light); pixels(54, 27, 3, 2, glow);
    pixels(42, 16, 5, 7, '#e9dfc4'); pixels(54, 14, 5, 10, '#e9dfc4'); pixels(40, 15, 4, 3, '#e9dfc4'); pixels(56, 13, 4, 3, '#e9dfc4');
    pixels(18, 43 + step, 6, 15, dark); pixels(39, 43 - step, 6, 15, dark); pixels(14, 55, 13, 4, light); pixels(35, 55, 13, 4, light);
    pixels(7 - atk * 3, 34, 9, 5, '#a5ad9c'); pixels(1 - atk * 3, 36, 5, 7, light); pixels(45 + atk * 3, 32, 7, 5, '#a5ad9c');
  } else {
    pixels(10, 38, 43, 11, dark); pixels(15, 40, 34, 6, mid); pixels(13, 47 + step, 5, 14, dark); pixels(22, 46 - step, 5, 15, dark); pixels(38, 46 + step, 5, 15, dark); pixels(47, 44 - step, 5, 15, dark);
    pixels(21, 18, 24, 25, mid); pixels(25, 22, 16, 16, '#589398'); pixels(27, 27, 12, 9, dark); pixels(30, 29, 7, 5, glow);
    pixels(23, 14, 20, 5, dark); pixels(26, 10, 14, 7, light); pixels(30, 12, 8, 4, '#e7f6df');
    for (let i = 0; i < 5; i++) { const swing = atk ? (i % 2 ? 7 : -6) : step; pixels(4 + i * 11, 31 + (i % 2) * 5 + swing, 5, 20 - (i % 3) * 3, i % 2 ? '#4a888e' : '#58a4a0'); pixels(3 + i * 11, 48 + swing, 7, 5, '#b0d5c6'); }
    pixels(27, 7, 4, 4, glow); pixels(39, 7, 4, 4, glow);
  }
});
A.registerMobArt({
  kcSuccubusQueen: (f, pose) => bossSprite('kcSuccubusQueen', 'queen', f, pose, ['#392036', '#a53268', '#f6d0ca', '#ff589e']),
  kcGhoulKing: (f, pose) => bossSprite('kcGhoulKing', 'king', f, pose, ['#384133', '#879a72', '#ded8be', '#ffdc53']),
  kcMountedDarkMage: (f, pose) => bossSprite('kcMountedDarkMage', 'mage', f, pose, ['#21192e', '#72568b', '#c8b4dc', '#cf74ff']),
  kcBullBoneWolf: (f, pose) => bossSprite('kcBullBoneWolf', 'wolf', f, pose, ['#33343a', '#747982', '#eee5cd', '#ff473f']),
  kcCthulhuOctopus: (f, pose) => bossSprite('kcCthulhuOctopus', 'cthulhu', f, pose, ['#193c45', '#4a888e', '#b0d5c6', '#8effef']),
});

// ── 迷宮：哪些牆有門洞 ──────────────────────────────────────────────
// v[r][c]：第 r 排、第 c 間跟右邊那間之間有門；h[r][c]：第 r 排跟下一排（靠鏡頭）之間、第 c 欄有門
const v = [[1, 1, 1], [1, 1, 0], [0, 1, 1], [1, 1, 1]], h = [[0, 1, 0, 1], [1, 0, 1, 0], [1, 1, 0, 1]];
// 第 125 輪：上一版入口那排跟其他房間不通 → 換門的配置，載入時檢查：每間至少一個門、從入口走得到全部 16 間
KC.reach = () => {
  const seen = new Set([3 * COLS + 1]), q = [[3, 1]];
  while (q.length) { const [r, c] = q.shift(), nb = [];
    if (c < COLS - 1 && v[r][c]) nb.push([r, c + 1]); if (c > 0 && v[r][c - 1]) nb.push([r, c - 1]);
    if (r < ROWS - 1 && h[r][c]) nb.push([r + 1, c]); if (r > 0 && h[r - 1][c]) nb.push([r - 1, c]);
    for (const [a, b] of nb) if (!seen.has(a * COLS + b)) { seen.add(a * COLS + b); q.push([a, b]); } }
  return seen.size;
};
if (KC.reach() !== ROWS * COLS) console.error('kaerCastle: unreachable rooms', KC.reach());
const colX = c => hall.x0 + CW * c, rowZ = r => hall.z0 + CD * r;
const cellOf = (x, z) => [Math.min(COLS - 1, Math.max(0, Math.floor((x - hall.x0) / CW))), Math.min(ROWS - 1, Math.max(0, Math.floor((z - hall.z0) / CD)))];
const inHall = (x, z) => x > hall.x0 && x < hall.x1 && z > hall.z0 && z < hall.z1;
const doorV = (r, c) => [colX(c + 1), rowZ(r) + CD / 2];            // 直牆門洞中心
const doorH = (r, c) => [colX(c) + CW / 2, rowZ(r + 1)];            // 橫牆門洞中心

// ── 材質 ─────────────────────────────────────────────────────────
const tcache = {};
const cv = (key, w, hh, fn) => tcache[key] || (tcache[key] = (() => { const c = A.cv(w, hh), g = c.getContext('2d'); fn(g); return c; })());
const brick = () => cv('brick', 32, 32, g => {
  px(g, 0, 0, 32, 32, '#4a4044');
  for (let y = 0; y < 32; y += 8) for (let x = -8; x < 32; x += 16) { const u = x + (y % 16 ? 8 : 0), k = Math.floor(R(u + 40, y) * 3); px(g, u + 1, y + 1, 14, 6, ['#6b5d5a', '#5e524f', '#75665f'][k]); px(g, u + 1, y + 1, 14, 1, '#857469'); }
  for (let i = 0; i < 12; i++) px(g, Math.floor(R(i, 3) * 30), Math.floor(R(i, 4) * 30), 2, 1, i % 4 ? '#3a3235' : '#4f6b45');
});
const floorTex = () => cv('kcfloor', 32, 32, g => {
  for (let y = 0; y < 32; y += 16) for (let x = 0; x < 32; x += 16) { const k = Math.floor(R(x, y + 9) * 3); px(g, x, y, 16, 16, '#2a2428'); px(g, x + 1, y + 1, 14, 14, ['#56504f', '#4c4746', '#5e5856'][k]); }
  for (let i = 0; i < 10; i++) { let x = Math.floor(R(i, 7) * 30), y = Math.floor(R(i, 8) * 30); for (let j = 0; j < 5; j++) { px(g, x, y, 1, 1, '#2a2428'); x += R(i, j) < .5 ? 1 : 0; y++; } }
});
const carpet = () => cv('kccarpet', 16, 32, g => { px(g, 0, 0, 16, 32, '#6d1b2b'); px(g, 1, 0, 1, 32, '#c9a24e'); px(g, 14, 0, 1, 32, '#c9a24e'); for (let y = 3; y < 32; y += 8) px(g, 6, y, 4, 4, '#a33a4c'); for (let i = 0; i < 6; i++) px(g, Math.floor(R(i, 9) * 14), Math.floor(R(i, 10) * 30), 3, 2, '#3a2a2e'); });
const tapestry = k => cv('tap' + k, 12, 20, g => { px(g, 0, 0, 12, 20, k ? '#2b4a7a' : '#7a2b3a'); px(g, 0, 0, 12, 1, '#c9a24e'); px(g, 4, 6, 4, 5, '#c9a24e'); px(g, 5, 7, 2, 2, k ? '#2b4a7a' : '#7a2b3a'); for (let x = 0; x < 12; x += 2) px(g, x, 18 + (x % 4 ? 1 : 0), 2, 2, '#000'); px(g, 8, 12, 3, 8, '#000'); }); // 底下被撕破

// ── 場景 ─────────────────────────────────────────────────────────
const mats = {};
const brickMat = (w, hh) => { const key = Math.round(w) + ':' + Math.round(hh); return mats[key] || (mats[key] = new T.MeshLambertMaterial({ map: W.tex(brick(), [Math.max(1, w / 2.4), Math.max(1, hh / 2.4)]) })); };
function wall(x, z, w, d, hh = 3.4) { const m = new T.Mesh(new T.BoxGeometry(w, hh, d), brickMat(Math.max(w, d), hh)); m.position.set(x, hh / 2, z); W.scene.add(m); W.solid({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }); W.box(x, hh, z, w + .1, .22, d + .1, 0x3a3235); }
const torches = [];
function torch(x, z, face = 1) { W.box(x, 1.6, z, .16, .7, .16, 0x4a3b2c); W.box(x, 2.25, z, .3, .12, .3, 0x6b5a3a); torches.push(W.box(x, 2.32, z, .24, .34, .24, 0xffa53c)); const g = new T.Mesh(new T.CircleGeometry(1.6, 16), new T.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .14, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.position.set(x, .03, z + face * .9); W.scene.add(g); }
function table(x, z, broken, seed) {
  if (broken) { const m = new T.Mesh(new T.BoxGeometry(2.6, .2, 1.3), new T.MeshLambertMaterial({ color: 0x5a3b26 })); m.position.set(x, .55, z); m.rotation.z = .35; W.scene.add(m); W.box(x - 1, 0, z - .4, .18, .7, .18, 0x4a2f1f); }
  else { W.box(x, .8, z, 2.6, .2, 1.3, 0x6b4a32); for (const [a, b] of [[-1.1, -.5], [1.1, -.5], [-1.1, .5], [1.1, .5]]) W.box(x + a, 0, z + b, .16, .8, .16, 0x4a2f1f); }
  W.solid({ x0: x - 1.4, x1: x + 1.4, z0: z - .75, z1: z + .75 });
  for (let i = 0; i < 2; i++) { const cx = x + (i ? 1.8 : -1.8), cz = z + (R(seed, i) - .5); if (R(seed, i + 3) < .5) { W.box(cx, .45, cz, .6, .1, .6, 0x5a3b26); W.box(cx + .25, .5, cz, .1, .8, .6, 0x5a3b26); } else { const c = new T.Mesh(new T.BoxGeometry(.6, .1, .6), new T.MeshLambertMaterial({ color: 0x5a3b26 })); c.position.set(cx, .2, cz); c.rotation.set(1.2, R(seed, 5) * 3, 0); W.scene.add(c); } }
}
function shelf(x, z) { W.box(x, 0, z, 2.6, 2.6, .6, 0x4a3022, true); for (let y = .5; y < 2.5; y += .65) { W.box(x, y, z + .32, 2.4, .08, .05, 0x2e1d14); for (let i = 0; i < 7; i++) if (R(x + y, i) < .7) W.box(x - 1.05 + i * .33, y + .05, z + .25, .22, .45 + R(i, y) * .1, .3, [0x8d2a2a, 0x2a5a8d, 0x3e7a3a, 0x8d7a2a][i % 4]); } }
function candles(x, z) { W.box(x, 0, z, .14, 1.8, .14, 0x9a8a5a); W.box(x, 1.8, z, .9, .08, .12, 0x9a8a5a); for (const d of [-.4, 0, .4]) { W.box(x + d, 1.88, z, .1, .3, .1, 0xf3ead2); torches.push(W.box(x + d, 2.2, z, .09, .14, .09, 0xffc46a)); } }
function rubble(x, z, r, seed) { for (let i = 0; i < 6; i++) { const a = R(seed, i) * 6.3, d = R(seed, i + 9) * r, s = .35 + R(seed, i + 19) * .5; const m = new T.Mesh(new T.DodecahedronGeometry(s, 0), new T.MeshLambertMaterial({ color: i % 2 ? 0x5e524f : 0x6b5d5a })); m.position.set(x + Math.cos(a) * d, s * .5, z + Math.sin(a) * d); m.rotation.set(R(seed, i + 2), R(seed, i + 3), 0); W.scene.add(m); } W.solid({ x0: x - r * .6, x1: x + r * .6, z0: z - r * .5, z1: z + r * .5 }); }

// 第 125 輪：門要明顯：雕花紅框（兩根柱子＋上面一道拱楣，金色捲草紋）＋兩邊各一支火把
const carved = () => cv('kcdoor', 16, 32, g => {
  px(g, 0, 0, 16, 32, '#8e1b24'); px(g, 0, 0, 2, 32, '#5a0f16'); px(g, 14, 0, 2, 32, '#5a0f16'); px(g, 3, 0, 1, 32, '#d4a640'); px(g, 12, 0, 1, 32, '#d4a640');
  for (let y = 2; y < 32; y += 8) { px(g, 6, y, 4, 4, '#d4a640'); px(g, 7, y + 1, 2, 2, '#8e1b24'); px(g, 5, y + 5, 1, 2, '#e8c15a'); px(g, 10, y + 5, 1, 2, '#e8c15a'); px(g, 7, y + 6, 2, 1, '#e8c15a'); }
});
const lintel = () => cv('kclintel', 32, 8, g => { px(g, 0, 0, 32, 8, '#8e1b24'); px(g, 0, 0, 32, 1, '#d4a640'); px(g, 0, 7, 32, 1, '#d4a640'); for (let x = 2; x < 32; x += 6) { px(g, x, 3, 3, 2, '#e8c15a'); px(g, x + 1, 2, 1, 4, '#d4a640'); } px(g, 14, 2, 4, 4, '#ffd54f'); });
function doorFrame(x, z, axis) {
  const along = axis === 'x', m = new T.MeshLambertMaterial({ map: W.tex(carved()) }), ml = new T.MeshLambertMaterial({ map: W.tex(lintel()) });
  for (const s of [-1, 1]) {
    const post = new T.Mesh(new T.BoxGeometry(along ? .5 : 1.05, along ? 4 : 3.7, along ? 1.05 : .5), m); post.position.set(x + (along ? s * (DOOR / 2 + .25) : 0), along ? 2 : 1.85, z + (along ? 0 : s * (DOOR / 2 + .25))); W.scene.add(post);
    for (const f of [-1, 1]) { const tx = x + (along ? s * (DOOR / 2 + 1.1) : f * .55), tz = z + (along ? f * .55 : s * (DOOR / 2 + 1.1)); W.box(tx, 1.5, tz, .14, .75, .14, 0x4a3b2c); W.box(tx, 2.2, tz, .32, .12, .32, 0xc9a24e); torches.push(W.box(tx, 2.3, tz, .26, .4, .26, 0xff9a2e));
      const glow = new T.Mesh(new T.CircleGeometry(1.4, 16), new T.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .2, depthWrite: false })); glow.rotation.x = -Math.PI / 2; glow.position.set(tx + (along ? 0 : f * .6), .035, tz + (along ? f * .6 : 0)); W.scene.add(glow); }
  }
  if (along) { const top = new T.Mesh(new T.BoxGeometry(DOOR + 1.6, .8, 1.1), [m, m, ml, ml, ml, ml]); top.position.set(x, 4.2, z); W.scene.add(top); } // 左右牆的門不加拱楣（會擋住走過去的主角）
  const mat = new T.Mesh(new T.PlaneGeometry(along ? DOOR : 3, along ? 3 : DOOR), new T.MeshLambertMaterial({ color: 0x7a1c26 })); mat.rotation.x = -Math.PI / 2; mat.position.set(x, .02, z); W.scene.add(mat); // 門口的紅地毯
}
KC.build = () => {
  { const g = new T.Mesh(new T.PlaneGeometry(260, 200), new T.MeshBasicMaterial({ color: 0x0b0a0e })); g.rotation.x = -Math.PI / 2; g.position.set(0, -.02, (hall.z0 + hall.z1) / 2); W.scene.add(g); } // 城堡外面一片黑
  W.patch(floorTex(), 0, (hall.z0 + hall.z1) / 2, hall.x1 - hall.x0, hall.z1 - hall.z0, [24, 20], 0.012);
  // 外牆
  for (const x of [hall.x0 + .4, hall.x1 - .4]) wall(x, (hall.z0 + hall.z1) / 2, .8, hall.z1 - hall.z0);
  wall(0, hall.z0 + .4, hall.x1 - hall.x0, .8, 4.2);
  wall((hall.x0 + -8.4) / 2, hall.z1 - .4, -8.4 - hall.x0, .8, 2.2); wall((-3.6 + hall.x1) / 2, hall.z1 - .4, hall.x1 + 3.6, .8, 2.2); // 前面的牆壓低（鏡頭在這邊）
  W.box(-6, 0, hall.z1 - .2, 4.4, 2.4, .2, 0x15121a);
  // 內牆（直牆、橫牆，有門的地方留洞＋門框）
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) {
    const x = colX(c + 1), z0 = rowZ(r), z1 = rowZ(r + 1);
    if (v[r][c]) { const [, dz] = doorV(r, c); wall(x, (z0 + dz - DOOR / 2) / 2, .7, dz - DOOR / 2 - z0); wall(x, (dz + DOOR / 2 + z1) / 2, .7, z1 - dz - DOOR / 2); doorFrame(x, dz, 'z'); }
    else wall(x, (z0 + z1) / 2, .7, z1 - z0);
  }
  for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) {
    const z = rowZ(r + 1), x0 = colX(c), x1 = colX(c + 1);
    if (h[r][c]) { const [dx] = doorH(r, c); wall((x0 + dx - DOOR / 2) / 2, z, dx - DOOR / 2 - x0, .7); wall((dx + DOOR / 2 + x1) / 2, z, x1 - dx - DOOR / 2, .7); doorFrame(dx, z, 'x'); }
    else wall((x0 + x1) / 2, z, x1 - x0, .7);
  }
  // 每個房間：火把、破裝潢
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const cx = colX(c) + CW / 2, cz = rowZ(r) + CD / 2, sd = r * 4 + c;
    torch(cx - 6, rowZ(r) + 1, 1); torch(cx + 6, rowZ(r) + 1, 1);
    const kind = r === 0 && c === 3 ? 2 : sd % 4; // 最深處（召喚陣）只放碎石
    if (kind === 0) { table(cx - 4, cz - 1, R(sd, 1) < .5, sd); table(cx + 4, cz + 2, true, sd + 7); }
    else if (kind === 1) { shelf(cx - 7, rowZ(r) + 1.4); shelf(cx + 7, rowZ(r) + 1.4); candles(cx, cz - 2); }
    else if (kind === 2) { rubble(cx + 5, cz - 3, 2.2, sd); rubble(cx - 6, cz + 4, 1.6, sd + 3); }
    else { W.patch(carpet(), cx, cz, 4, CD - 6, [1, 2], 0.016); candles(cx - 5, cz); candles(cx + 5, cz); }
    for (let k = 0; k < 2; k++) { const dx_ = r > 0 && h[r - 1][c] ? 5 : 3; const m = new T.Mesh(new T.PlaneGeometry(1.4, 2.3), new T.MeshLambertMaterial({ map: W.tex(tapestry((sd + k) % 2)), transparent: true, alphaTest: .3 })); m.position.set(cx + (k ? dx_ : -dx_), 2.1, rowZ(r) + .4); W.scene.add(m); } // 破掛毯（後牆有門就往兩邊移）
  }
  // 最深處：Boss 房（之後安排），地上畫一個紅色召喚陣
  const ring = A.cv(64, 64), g = ring.getContext('2d');
  for (const [rr, col] of [[30, '#6d1b2b'], [24, '#b71c1c'], [16, '#6d1b2b']]) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, rr, 0, Math.PI * 2); g.stroke(); }
  for (let i = 0; i < 5; i++) { const a0 = i / 5 * Math.PI * 2 - Math.PI / 2, a1 = (i + 2) / 5 * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(32 + Math.cos(a0) * 24, 32 + Math.sin(a0) * 24); g.lineTo(32 + Math.cos(a1) * 24, 32 + Math.sin(a1) * 24); g.stroke(); }
  const mesh = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshLambertMaterial({ map: W.tex(ring), transparent: true, alphaTest: .5, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(colX(3) + CW / 2, .03, rowZ(0) + CD / 2); W.scene.add(mesh);
  buildShades();
};

// ── 黑色遮罩：只看得到自己這間（站在門洞旁邊算兩邊都看得到）─────────────
function mask(x, z) {
  if (!inHall(x, z)) return -1;
  const [c, r] = cellOf(x, z); let m = 1 << (r * COLS + c);
  for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS - 1; cc++) if (v[rr][cc]) { const [dx, dz] = doorV(rr, cc); if (Math.abs(x - dx) < 1.8 && Math.abs(z - dz) < DOOR / 2 + .3) m |= (1 << (rr * COLS + cc)) | (1 << (rr * COLS + cc + 1)); }
  for (let rr = 0; rr < ROWS - 1; rr++) for (let cc = 0; cc < COLS; cc++) if (h[rr][cc]) { const [dx, dz] = doorH(rr, cc); if (Math.abs(z - dz) < 1.8 && Math.abs(x - dx) < DOOR / 2 + .3) m |= (1 << (rr * COLS + cc)) | (1 << ((rr + 1) * COLS + cc)); }
  return m;
}
KC.see = (a, b) => { const ma = mask(a.x, a.z), mb = mask(b.x, b.z); return ma < 0 || mb < 0 || (ma & mb) !== 0; };
const shades = [];
function buildShades() {
  shades.length = 0; const geo = new T.BoxGeometry(1, 1, 1); geo.translate(0, .5, 0);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#040306', transparent: true, opacity: 0, depthWrite: false }));
    m.scale.set(CW + .6, 3, CD + .6); m.position.set(colX(c) + CW / 2, 0, rowZ(r) + CD / 2); m.renderOrder = 5; m.visible = false; m.userData.rc = [r, c]; W.scene.add(m); shades.push(m);
  }
}
KC.fog = (P, units, dt) => {
  if (!shades.length) return;
  const pm = mask(P.x, P.z), on = pm >= 0, pr = on ? cellOf(P.x, P.z)[1] : 0;
  shades.forEach((m, i) => {
    const want = on && !(pm & (1 << i)) ? .92 : 0; m.material.opacity += (want - m.material.opacity) * Math.min(1, dt * 6); m.visible = m.material.opacity > .01;
    m.scale.y = m.userData.rc[0] < pr ? 8 : 3.6;   // 比較深（離鏡頭遠）的房間整個蓋住；同一排或前面的壓低，不擋到玩家
  });
  if (on) for (const u of units) if (u.team === 1 && u.s) { const vis = KC.see(P, u); if (u.s.visible !== vis && u.alive) { u.s.visible = vis; if (u.sh) u.sh.visible = vis; } }
};
// 接到鸚鵡螺號的視線／遮罩（combat.js 只呼叫 G.NT.see／G.NT.fog）
if (G.NT) {
  const see0 = G.NT.see, fog0 = G.NT.fog;
  G.NT.see = (a, b) => see0(a, b) && KC.see(a, b);
  G.NT.fog = (P, units, dt) => { if (fog0) fog0(P, units, dt); KC.fog(P, units, dt); };
}
KC.tick = (dt, time) => { if (!torches.length) return; for (const [i, m] of torches.entries()) m.scale.y = .8 + Math.sin(time * 11 + i * 1.7) * .2; };
KC.here = () => { const p = W.pos(); return G.SC.roomAt(p.x, p.z) === 'kaerCastle'; };

// ── 進出 ─────────────────────────────────────────────────────────
function travel(x, z) {
  if (G.CB.duel() || G.DG.active() || G.DJ.active() || G.TD.active()) return;
  G.UI.closeModal(); G.CB.clearMobs(); W.teleport(x, z);
  for (const [i, u] of G.CB.units.filter(u => u.owner || u.companion).entries()) { const s = W.freeNear(x + (i % 2 ? 1 : -1) * (1.1 + (i % 3) * .3), z + (z < -1240 ? -.8 : .8), 2.6); if (s) { u.x = s.x; u.z = s.z; u.tg = null; } }
  G.S.pos = { x, z }; G.game.save(); G.UI.hud();
}
KC.go = () => { travel(...arrival); G.UI.toast(t('進入了凱莫堡城堡內部……好暗')); };
KC.out = () => { const d = D.PLACES.kmGate.door; travel(d[0], d[1] + .8); G.UI.toast(t('回到了凱莫堡廣場')); };
KC.enter = id => { if (id === 'kcExit') { KC.out(); return true; } return false; };
const at0 = G.AT.enter; G.AT.enter = id => KC.enter(id) || at0(id);

KC.map = () => {
  G.UI.modal(`<h2>${t('凱莫堡城堡內部')}</h2><canvas class="canal-local-map" width="288" height="240" aria-label="${t('凱莫堡城堡內部地圖')}"></canvas>
    <p class="dim small">🚪 ${t('出口')}　⛧ ${t('召喚陣')}　● ${t('目前位置')}</p><div class="mbtns">${G.NT ? G.NT.mapBtns() : ''}<button class="btn" data-close>${t('關閉')}</button></div>`);
  const g = document.querySelector('.canal-local-map').getContext('2d'), X = x => (x - hall.x0) * 3, Z = z => (z - hall.z0) * 3;
  g.fillStyle = '#5a5250'; g.fillRect(0, 0, 288, 240); g.fillStyle = '#231d22';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) { const x = X(colX(c + 1)) - 1; if (v[r][c]) { const [, dz] = doorV(r, c); g.fillRect(x, Z(rowZ(r)), 3, Z(dz - DOOR / 2) - Z(rowZ(r))); g.fillRect(x, Z(dz + DOOR / 2), 3, Z(rowZ(r + 1)) - Z(dz + DOOR / 2)); } else g.fillRect(x, Z(rowZ(r)), 3, CD * 3); }
  for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) { const z = Z(rowZ(r + 1)) - 1; if (h[r][c]) { const [dx] = doorH(r, c); g.fillRect(X(colX(c)), z, X(dx - DOOR / 2) - X(colX(c)), 3); g.fillRect(X(dx + DOOR / 2), z, X(colX(c + 1)) - X(dx + DOOR / 2), 3); } else g.fillRect(X(colX(c)), z, CW * 3, 3); }
  g.fillStyle = '#d32f2f'; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) if (v[r][c]) { const [dx, dz] = doorV(r, c); g.fillRect(X(dx) - 3, Z(dz - DOOR / 2), 6, DOOR * 3); }
  for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) if (h[r][c]) { const [dx, dz] = doorH(r, c); g.fillRect(X(dx - DOOR / 2), Z(dz) - 3, DOOR * 3, 6); }
  g.font = '16px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff8a80';
  g.fillText('🚪', X(-6), Z(hall.z1 - 2)); g.fillText('⛧', X(colX(3) + CW / 2), Z(rowZ(0) + CD / 2));
  const p = W.pos(); g.fillStyle = '#ffdf9e'; g.beginPath(); g.arc(X(p.x), Z(p.z), 4, 0, Math.PI * 2); g.fill();
};
})();
