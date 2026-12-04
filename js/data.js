// 貓狗裝盔甲：所有數值與文字集中在這裡（畫面文字一律用 G.t 翻譯，key＝繁中原文）
window.G = window.G || {};
(function () {
const D = G.D = {};
D.SAVE_KEY = 'meowoof-knights-save-v1';
D.SET_KEY = 'meowoof-knights-settings';
D.DONATE_URL = 'https://www.paypal.com/paypalme/doge9687';
D.SECRET_CODE = '7777777';   // 神秘模式：金幣 9999＋每種貓狗各一隻
D.SECRET_ALL = '0727';       // 全部商品（盔甲、武器、盾牌、馬）＋技能點 999
D.SECRET_LV = '8888';        // 等級 +10（多 10 點技能點）
D.SECRET_MAX = '10250727';
D.SECRET_RESET = '3366';     // 第 80 輪：重置所有任務、NPC 對話、開場劇情、地點拿道具的事件（東西、金幣、等級都留著）   // 第 60 輪：技能全點滿、金幣＋罐罐 99999、全部裝備、全部傳送點、Boss 卡全部＋強化滿

D.START_GOLD = 100;
// 罐罐：盔甲裡每隻貓狗每次出場要領的薪水；能力越好要越多。罐罐用金幣買
D.START_CANS = 30;
D.CAN_RATE = 10;                     // 固定匯率：10 金幣 = 1 罐罐（兩個方向一樣，照天空裂洞的金幣⇄雲晶）
// 作者其他遊戲（設定、抖內視窗下方）
D.OTHER_GAMES = [
  { i: '🐱', n: '喵汪星人吸貓擼狗店', url: 'https://meowoof-shop-2.vercel.app' },
  { i: '🚀', n: '星際貨運', url: 'https://star-freight-game.vercel.app' },
  { i: '🏝️', n: '死前去一趟馬爾地夫', url: 'https://maldives-before-i-die.vercel.app' },
  { i: '🧟', n: '殭屍之王', url: 'https://zombie-king.vercel.app' },
  { i: '☁️', n: '天空裂洞物語', url: 'https://sky-rift-idle.vercel.app' },
  { i: '🚢', n: '浮空國度', url: 'https://floating-kingdom.vercel.app' },
];
// 天氣：自動變化時每段持續秒數、各種天氣的機率
D.WEATHER = { min: 70, max: 150, odds: { clear: 0.4, rain: 0.2, snow: 0.2, petal: 0.2 }, icon: { clear: '☀️', rain: '🌧', snow: '❄️', petal: '🌸' } };

// ── 貓狗 ─────────────────────────────────────────────────────────────
// shape：每一列一個字串，H＝頭、B＝身體、L＝腳掌、T＝尾巴、.＝空
// 能力：atk 攻擊、def 防禦、hp 體力（在盔甲裡分別 ×5、×2、×10，見 D.PET_MUL）
// look：fur 毛色、dark 深色（耳朵/條紋/斑）、belly 肚子、pat 花紋 plain|tabby|calico|tux|spot|mask|point、ear cat|point|flop
D.PETS = {
  kitten:  { n: '小奶貓',       kind: 'cat', shape: ['H'],                 atk: 1, def: 0, rid: 2, hp: 1, price: 30,  look: { fur: '#fff3e0', dark: '#ffb74d', belly: '#ffffff', pat: 'plain', ear: 'cat' }, desc: '小小一隻，塞哪都行。' },
  siam:    { n: '捲成一團的暹羅貓', kind: 'cat', shape: ['HT'],               atk: 2, def: 1, rid: 2, hp: 1, price: 50,  look: { fur: '#f5e6cc', dark: '#6d4c41', belly: '#fffaf0', pat: 'point', ear: 'cat' }, desc: '把自己捲成長條，睡得很熟。' },
  pug:     { n: '圓滾滾巴哥',     kind: 'dog', shape: ['H', 'L'],            atk: 1, def: 2, rid: 0, hp: 3, price: 50,  look: { fur: '#e8c999', dark: '#4e342e', belly: '#f3dcb5', pat: 'mask', ear: 'flop' }, desc: '呼嚕呼嚕喘氣，但很耐打。' },
  shiba:   { n: '站得直挺挺的柴犬', kind: 'dog', shape: ['H', 'B', 'L'],       atk: 3, def: 1, rid: 2, hp: 2, price: 80,  look: { fur: '#f0a04b', dark: '#c46a1d', belly: '#fff5e6', pat: 'tux', ear: 'point' }, desc: '筆直一條，最適合塞進腿甲。' },
  loaf:    { n: '麵包橘貓',       kind: 'cat', shape: ['HB', 'LT'],          atk: 1, def: 4, rid: 0, hp: 4, price: 90,  look: { fur: '#ffab40', dark: '#e65100', belly: '#ffe0b2', pat: 'tabby', ear: 'cat' }, desc: '四四方方的麵包，防禦力驚人。' },
  dachs:   { n: '長長的臘腸狗',    kind: 'dog', shape: ['TBBH'],              atk: 2, def: 1, rid: 4, hp: 2, price: 90,  look: { fur: '#8d5524', dark: '#4e2a0e', belly: '#c58c5c', pat: 'plain', ear: 'flop' }, desc: '一條長長的，騎馬的時候特別穩。' },
  calico:  { n: '伸懶腰的三花貓',   kind: 'cat', shape: ['H.', 'B.', 'LT'],    atk: 3, def: 1, rid: 3, hp: 2, price: 100, look: { fur: '#ffffff', dark: '#ff9800', belly: '#ffffff', pat: 'calico', ear: 'cat' }, desc: '伸懶腰伸成 L 形。' },
  corgi:   { n: '短腿柯基',       kind: 'dog', shape: ['TBH', '.L.'],        atk: 2, def: 3, rid: 1, hp: 3, price: 110, look: { fur: '#f4a259', dark: '#c9752d', belly: '#ffffff', pat: 'tux', ear: 'point' }, desc: '短腿撐出一個 T 字。' },
  blackcat:{ n: '扭來扭去的黑貓',   kind: 'cat', shape: ['HB.', '.LT'],        atk: 4, def: 1, rid: 2, hp: 2, price: 120, look: { fur: '#37343f', dark: '#1d1b22', belly: '#4a4654', pat: 'plain', ear: 'cat' }, desc: '扭成 Z 字，出手又快又狠。' },
  husky:   { n: '鬧脾氣的哈士奇',   kind: 'dog', shape: ['.BH', 'TL.'],        atk: 3, def: 2, rid: 3, hp: 2, price: 120, look: { fur: '#cfd8dc', dark: '#546e7a', belly: '#ffffff', pat: 'mask', ear: 'point' }, desc: '扭成 S 字在鬧，力氣很大。' },
  golden:  { n: '黃金獵犬',       kind: 'dog', shape: ['BH', 'BB', 'TL'],    atk: 3, def: 3, rid: 2, hp: 4, price: 160, look: { fur: '#f6c453', dark: '#d89a2b', belly: '#fde7a8', pat: 'plain', ear: 'flop' }, desc: '大隻又溫柔，什麼都很平均。' },
  persian: { n: '攤平的波斯貓',    kind: 'cat', shape: ['H.T', 'BBL'],        atk: 1, def: 5, rid: 1, hp: 5, price: 160, look: { fur: '#eceff1', dark: '#b0bec5', belly: '#ffffff', pat: 'plain', ear: 'cat' }, desc: '整隻攤平，蓬蓬的毛很擋刀。' },
  tabby:   { n: '伸展的虎斑貓',    kind: 'cat', shape: ['H...', 'LBBT'],      atk: 4, def: 2, rid: 3, hp: 2, price: 170, look: { fur: '#a1887f', dark: '#5d4037', belly: '#d7ccc8', pat: 'tabby', ear: 'cat' }, desc: '整隻伸展開來，爪子很利。' },
  pyr:     { n: '大白熊犬',       kind: 'dog', shape: ['TBH', 'LBL'],        atk: 3, def: 6, rid: 1, hp: 6, price: 240, look: { fur: '#fafafa', dark: '#d7ccc8', belly: '#ffffff', pat: 'plain', ear: 'flop' }, desc: '超大一隻，一隻塞滿整個胸口。' },
};
// 第 18 輪：拿掉騎術，原本的騎術一半變攻擊、一半變體力
D.ridToStats = P => { if (P.rid) { P.atk = (P.atk || 0) + Math.floor(P.rid / 2); P.hp = (P.hp || 0) + Math.ceil(P.rid / 2); } delete P.rid; return P; };
for (const P of Object.values(D.PETS)) D.ridToStats(P);
// 貓狗能力在盔甲裡的倍率（戰力主要來自貓狗：武器只是小加成）
D.PET_MUL = { atk: 5, def: 2, hp: 10 };
D.BASE_HP = 40;
D.PET_ORDER = Object.keys(D.PETS);
D.START_PETS = ['kitten', 'siam', 'shiba', 'loaf', 'dachs', 'calico'];
// ── 特殊貓狗（一小格，村子廣場的許願井搜到的）：放在穿著的盔甲裡才有效，同一種機制重複放無效 ──
D.MECH = {
  cdr:     '技能冷卻 -20%',
  critDmg: '暴擊傷害 +25%',
  skill:   '技能傷害 +30%',
  regen:   '每秒恢復 2 HP',
  hp:      'HP 總量 +15%',
  blk:     '格擋率 +10%',
  dodge:   '閃避 +10%',
  taunt:   '自動挑釁：怪物永遠優先打你',
  share:   '生命共享：你被打時，夥伴幫你分擔 5% 傷害',
  leech:   '吸血 +5%',
  aspd:    '攻擊速度 +25%',
  gold:    '打怪金幣 +25%',
  xp:      '打怪經驗 +25%',
};
const SPC = (n, kind, mech, fur, dark, style, desc) => ({ n, kind, shape: ['H'], atk: 1, def: 1, hp: 1, price: 400, special: mech, look: { fur, dark, belly: '#ffffff', pat: 'plain', ear: style.ear === 'dog' ? 'point' : style.ear }, style, desc });
D.SPECIAL_PETS = {
  sp_cdr:   SPC('懷錶貓', 'cat', 'cdr', '#cfd8dc', '#455a64', { ear: 'cat', face: 'plain', tail: 'cat', eye: '#ffd54f' }, '脖子上掛著懷錶，叫你的技能快一點好。'),
  sp_crit:  SPC('利牙狼犬', 'dog', 'critDmg', '#90a4ae', '#455a64', { ear: 'dog', face: 'husky', tail: 'curl', eye: '#ff5252' }, '一咬就是要害。'),
  sp_skill: SPC('魔法小黑貓', 'cat', 'skill', '#37343f', '#1d1b22', { ear: 'cat', face: 'plain', tail: 'cat', eye: '#b388ff' }, '尾巴尖會冒出紫色火花。'),
  sp_regen: SPC('療癒奶油柯基', 'dog', 'regen', '#ffe0b2', '#ffb74d', { ear: 'dog', face: 'shiba', tail: 'stub' }, '光是看著牠就回血了。'),
  sp_hp:    SPC('圓滾滾胖橘', 'cat', 'hp', '#ffab40', '#e65100', { ear: 'cat', face: 'tabby', tail: 'cat', ringTail: true }, '肉肉的，很耐撞。'),
  sp_blk:   SPC('盾牌小柴', 'dog', 'blk', '#f0a04b', '#c46a1d', { ear: 'dog', face: 'shiba', tail: 'curl', tip: true }, '叼著一面小盾牌。'),
  sp_dodge: SPC('忍者灰貓', 'cat', 'dodge', '#9aa3ad', '#37343f', { ear: 'cat', face: 'point', tail: 'cat', darkTail: true, eye: '#80deea' }, '一眨眼就不見了。'),
  sp_taunt: SPC('大嗓門吉娃娃', 'dog', 'taunt', '#f3c69b', '#a1662f', { ear: 'dog', face: 'plain', tail: 'thin', eye: '#3b2a24' }, '一直叫，怪物都氣得只想打你。'),
  sp_share: SPC('守護小白狗', 'dog', 'share', '#fafafa', '#d7ccc8', { ear: 'flop', face: 'plain', tail: 'fluff' }, '會把你的痛分一點給夥伴。'),
  sp_aspd:  SPC('疾風虎斑貓', 'cat', 'aspd', '#bcaaa4', '#5d4037', { ear: 'cat', face: 'tabby', tail: 'cat', ringTail: true, eye: '#69f0ae' }, '爪子快到看不見。'),
  // 比武大會帳篷裡的一貓一狗（只能從帳篷劇情拿到）
  sp_clown: Object.assign(SPC('馬戲團小丑貓', 'cat', 'xp', '#fff3e0', '#ff7043', { ear: 'cat', face: 'calico', tail: 'cat', eye: '#42a5f5' }, '戴著小丑帽，什麼都學得特別快。'), { tent: true }),
  sp_coin:  Object.assign(SPC('叼金幣的柴犬', 'dog', 'gold', '#f0a04b', '#c46a1d', { ear: 'dog', face: 'shiba', tail: 'curl', tip: true, eye: '#ffd54f' }, '嘴裡永遠叼著一枚金幣，打倒的怪物都會多掉錢。'), { tent: true }),
  sp_leech: SPC('吸血鬼黑貓', 'cat', 'leech', '#2b2b34', '#7f0000', { ear: 'cat', face: 'plain', tail: 'cat', eye: '#ff1744' }, '有兩顆小尖牙。'),
};
Object.assign(D.PETS, D.SPECIAL_PETS); // 特殊貓狗不在 PET_ORDER（不會變成流浪貓狗；Boss 可救出非帳篷限定品種）
D.WELL_CD = 300;          // 許願井每幾秒可以搜一次

// ── 盔甲（格子）──────────────────────────────────────────────────────
// grid：. 不能放、o 一般、H 頭盔（每格 +6 體力）、A 手臂（每格 +2 攻擊）、C 胸甲（每格 +2 防禦）、G 腿甲（每格攻速 +2%）
D.SLOT = {
  o: { n: '一般', icon: '' },
  H: { n: '頭盔', icon: '⛑', stat: 'hp', v: 6 },
  A: { n: '手臂', icon: '⚔', stat: 'atk', v: 2 },
  C: { n: '胸甲', icon: '🛡', stat: 'def', v: 2 },
  G: { n: '腿甲', icon: '👢', stat: 'aspd', v: 2 },
};
D.ARMORS = {
  scare: { n: '稻草人的舊盔甲', price: 0, def: 1, hp: 4, color: '#a1887f', trim: '#6d4c41',
    grid: ['.HHH.', 'AoCoA', 'AoCoA', '.ooo.', '.G.G.'], desc: '從田裡借來的，有點小。' },
  iron:  { n: '鐵皮騎士甲', price: 150, def: 3, hp: 8, color: '#b0bec5', trim: '#546e7a',
    grid: ['..HH..', '.HHHH.', 'AACCAA', 'AoCCoA', '.oooo.', '.oooo.', '.GG.GG', '.G..G.'], desc: '標準的騎士盔甲，空間大很多。' },
  royal: { n: '王國聖騎士全身甲', price: 420, def: 6, hp: 14, color: '#fff3c4', trim: '#c79a2c',
    grid: ['..HHH..', '.HHHHH.', 'AAoCoAA', 'AAoCCAA', 'A.CCC.A', '.ooooo.', '.ooooo.', '.GG.GG.', '.GG.GG.'], desc: '金光閃閃，冠軍穿的那種。' },
  lion:  { n: '傳說・獅心王鎧甲', price: 0, legend: true, def: 14, hp: 40, color: '#ffe08a', trim: '#b8860b',
    grid: ['...HHH...', '..HHHHH..', '.HHHHHHH.', 'AAAoCoAAA', 'AAoCCCoAA', 'AAoCCCoAA', 'A.oCCCo.A', '.ooooooo.', '.ooooooo.', '.GGG.GGG.', '.GGG.GGG.', '.GGG.GGG.'], desc: '騎馬衝鋒冠軍獎品。裡面可以塞下一整個貓狗社區。' },
  mk87:  { n: '帝國動力甲Mk-87', price: 2000, def: 16, hp: 48, color: '#7d8b99', trim: '#ff6d00',
    grid: ['...HHHHH...', '..HHHHHHH..', '..HHHHHHH..', 'AAAAoCoAAAA', 'AAAoCCCoAAA', 'AA.oCCCo.AA', 'AA.oCCCo.AA', '...ooooo...', '..ooooooo..', '..ooooooo..', '.GGGG.GGGG.', '.GGGG.GGGG.', '.GGG...GGG.'],
    desc: '帝國工坊最新型的動力裝甲，背後的散熱管會噴出蒸氣。裡面大到可以讓貓狗們開運動會。' },
  dragon:{ n: '龍鱗巨人鎧甲', price: 850, def: 9, hp: 20, color: '#7fc8c0', trim: '#2f6f68',
    grid: ['...HHH...', '..HHHHH..', '.HHHHHHH.', 'AAAoCoAAA', 'AAoCCCoAA', 'A.oCCCo.A', '..ooooo..', '.ooooooo.', '.GGG.GGG.', '.GGG.GGG.', '.GG...GG.'], desc: '傳說中巨人騎士的龍鱗鎧甲，裡面大到可以開派對。' },
};
// 第 27 輪：越強（格子越多）的盔甲排越後面
D.armorCells = id => D.ARMORS[id].grid.join('').replace(/\./g, '').length;
D.ARMOR_ORDER = Object.keys(D.ARMORS).sort((a, b) => D.armorCells(a) - D.armorCells(b) || (D.ARMORS[a].def - D.ARMORS[b].def));
// 塞滿的獎勵：塞滿比例 → 全能力加成
D.FILL_BONUS = [[1, 0.35, '完美塞滿'], [0.9, 0.18, '幾乎塞滿'], [0.75, 0.06, '還有點空隙']];
// 相鄰加成：貓貼貓、狗貼狗（每一組相鄰）
D.SYNERGY = { cat: { stat: 'hp', v: 15, n: '喵喵共鳴' }, dog: { stat: 'def', v: 2, n: '汪汪團結' } };

// ── 武器 ─────────────────────────────────────────────────────────────
D.LANCES = {
  wood:  { n: '木頭長槍', price: 0, atk: 1, aspd: 0, color: '#c8a26b', desc: '一戳就斷。' },
  iron:  { n: '鐵頭長槍', price: 150, atk: 4, aspd: 4, color: '#90a4ae', desc: '槍頭包了鐵皮。' },
  knight:{ n: '騎士長槍', price: 450, atk: 8, aspd: 8, color: '#5c6bc0', desc: '掛著藍金旗幟的正式比武用槍。' },
  solar: { n: '黑金太陽矛', price: 950, atk: 12, aspd: 12, color: '#ffd27a', desc: '刻著太陽紋章的黑鋼長矛。' },
  longinus: { n: '傳說・龍基努斯之矛', price: 0, legend: true, from: 'thor', atk: 24, aspd: 22, color: '#c62828', desc: '從機器雷神機甲的核心拔出來的紅色長矛，兩股槍尖像螺旋一樣纏在一起。' },
  // aspd：攻擊速度 +%（平常戰鬥、騎馬衝鋒都有效）；atk 只加騎馬衝鋒
  f91: { n: 'F-91 帝國軍長矛', price: 0, legend: true, hint: '??????', atk: 37, aspd: 27, color: '#8798bf', desc: '傘形護盤朝向握柄，金色尖刺環繞護盤外緣。' },
  // 第 99 輪：日月裝備（取得方式之後靠劇情）
  spiralLance: { n: '金銀螺旋交織騎士矛', price: 0, legend: true, hint: '??????', atk: 48, aspd: 34, crit: 5, color: '#e0c060', desc: '金色和銀色兩股矛身像螺旋一樣纏在一起，尖端閃閃發亮。' },
};
D.SWORDS = {
  wood:  { n: '木劍', price: 0, atk: 1, color: '#c8a26b', desc: '練習用的。' },
  iron:  { n: '鐵劍', price: 150, atk: 4, color: '#b0bec5', desc: '村裡鐵匠打的。' },
  steel: { n: '精鋼騎士劍', price: 450, atk: 8, color: '#e3f2fd', desc: '劍身會反光，很帥。' },
  excal: { n: '傳說・石中劍', price: 0, legend: true, atk: 20, color: '#fff59d', desc: '騎馬衝鋒冠軍獎品。拔出來的時候貓狗們都歡呼了。' },
  chain: { n: '傳說・帝國鏈鋸劍', price: 0, legend: true, from: 'mspider', atk: 32, color: '#ff6d00', desc: '從機械大蜘蛛身上拆下來的鏈鋸劍，一按開關就嗡嗡作響。貓狗們都躲得遠遠的。' },
  moonlight: { n: '月光大劍', price: 0, legend: true, hint: '??????', atk: 37, color: '#78b8f1', desc: '藍光劍刃配上金色護手，中央鑲著紅寶石。' },
  bloodMoon: { n: '血月魔劍', price: 0, legend: true, hint: '??????', atk: 46, leech: 7, crit: 7, critDmg: 7, color: '#c62828', desc: '血紅色的劍刃映著一輪紅月，砍到誰就會吸走誰的血。' },
};
// 盾牌：def 防禦、hp 體力、blk 格擋率%（格擋時傷害只剩 30%）
D.SHIELDS = {
  wood:  { n: '木頭圓盾', price: 0, def: 1, hp: 0, blk: 5, color: '#c8a26b', desc: '鍋蓋改的。' },
  iron:  { n: '鐵皮鳶盾', price: 160, def: 3, hp: 6, blk: 10, color: '#90a4ae', desc: '上面畫了一個肉球。' },
  tower: { n: '紅底尖盾', price: 480, def: 6, hp: 12, blk: 15, color: '#5c6bc0', desc: '紅色盾面上有一道金紋。' },
  royal: { n: '金邊太陽盾', price: 950, def: 9, hp: 20, blk: 20, color: '#c79a2c', desc: '王國冠軍用的同款。' },
  aegis: { n: '傳說・獅心神盾', price: 0, legend: true, def: 16, hp: 40, blk: 25, color: '#ffd54f', desc: '騎馬衝鋒冠軍獎品。盾面上的獅子會對敵人吼。' },
  davinci: { n: '傳說・達文西融合獸之盾', price: 0, legend: true, from: 'lich', def: 24, hp: 70, blk: 30, color: '#8d6e63', desc: '巫妖王收藏的怪盾：齒輪、手稿和好幾種野獸的臉拼在一起，據說是天才發明家的作品。' },
  blackdragon: { n: '黑龍盾', price: 0, legend: true, hint: '??????', def: 26, hp: 100, blk: 32, color: '#373040', desc: '金邊黑鋼盾，中央刻著紅眼黑龍。' },
  sunKite: { n: '黃金太陽盾', price: 0, legend: true, hint: '??????', def: 32, hp: 130, blk: 35, aspd: 12, color: '#f2b632', desc: '金色盾面上刻著燃燒的太陽，拿著它手腳都變快了。' },
  moonKite: { n: '白銀月亮盾', price: 0, legend: true, hint: '??????', def: 32, hp: 130, blk: 35, crit: 12, color: '#c9d6e8', desc: '銀色盾面上刻著一彎新月，月光會照出敵人的弱點。' },
};
// ── 馬 ──────────────────────────────────────────────────────────────
// move：走路速度 +%（主角和夥伴都有效；騎馬衝鋒時速度越快傷害越高）
D.HORSES = {
  donkey: { n: '老驢子', price: 0, move: 0, color: '#9e9e9e', mane: '#616161', desc: '走得慢，但很努力。', donkey: true },
  pony:   { n: '棕色小馬', price: 120, move: 8, color: '#a0522d', mane: '#4e2a14', desc: '溫順的小馬。' },
  white:  { n: '白色戰馬', price: 380, move: 15, color: '#f5f5f5', mane: '#cfd8dc', desc: '受過訓練的戰馬。' },
  black:  { n: '黑色駿馬', price: 700, move: 22, color: '#2b2b33', mane: '#111', desc: '衝很快，但脾氣有點大。' },
  pegasus:{ n: '傳說・天馬', price: 0, legend: true, move: 32, color: '#e8f4ff', mane: '#9ad0ff', desc: '騎馬衝鋒冠軍獎品。跑起來好像在飛。' },
  zhuahuang:{ n: '傳說・爪黃飛電', price: 0, legend: true, from: 'cerberus', move: 42, color: '#fafafa', mane: '#ffd54f', desc: '全身雪白、四隻蹄子金黃色的千里馬，據說以前是一位大將軍的愛馬。被機械三頭犬看守著。' },
  sandworm:{ n: '沙蟲', price: 0, legend: true, from: 'paul', move: 8, hp: 50, color: '#c98d5a', mane: '#a86a3e', desc: '沙丘的保羅送的小沙蟲。跑不快，但皮超厚：走路速度 +8%、體力 +50。' },
  goldenPegasus: { n: '金色天馬', price: 0, legend: true, hint: '??????', move: 58, hp: 70, aspd: 12, color: '#f2b632', mane: '#fff1a8', desc: '披著金色羽翼的天馬，跑起來像一道陽光。' },
  silverPegasus: { n: '銀色天馬', price: 0, legend: true, hint: '??????', move: 58, hp: 70, dodge: 12, color: '#e6ebf2', mane: '#9fb3cc', desc: '披著銀色羽翼的天馬，輕得像月光，很難被打到。' },
  redhare: { n: '赤兔馬', price: 0, legend: true, hint: '??????', move: 50, hp: 50, color: '#bd5644', mane: '#592e32', desc: '披著馬衣的赤紅駿馬。' },
};

// ── 比武大會 ─────────────────────────────────────────────────────────
// 對手：atk/def/rid/hp、spd（馬）、skill（瞄準/讀招 0~1）、reward 金幣、pet 第一次打贏送的貓狗
// 對手：jb＝衝鋒時身上的 buff [種類, 數值]；sk＝劍術比武會放的技能（D.ESK）
// 騎馬衝鋒：三回合，雙方剩下的體力比例比較低的輸（被撞下馬直接輸）；第一次打贏送「傳說裝備」
// 對手：atk/def/hp、spd（馬）、skill（瞄準/讀招 0~1）、reward 金幣、legend 第一次打贏送的傳說裝備 [種類, id]、jb＝衝鋒時身上的 buff
D.JOUST = [
  { n: '「吸貓嚕狗者」威力', atk: 25, def: 8, hp: 200, spd: 1, skill: 0.1, reward: 60, pet: 'pug', legend: null, color: '#c8a26b', jb: [] },
  { n: '「無法下船的」酷拉皮卡克', atk: 60, def: 28, hp: 450, spd: 3, skill: 0.3, reward: 120, pet: null, legend: ['horse', 'pegasus'], color: '#90a4ae', jb: [['atk', 15]] },
  { n: '「矮個」鄧肯', atk: 105, def: 55, hp: 800, spd: 5, skill: 0.45, reward: 220, pet: null, legend: ['shield', 'aegis'], color: '#ff8a3d', jb: [['atk', 20], ['dr', 12]] },
  { n: '「小惡魔」提昂斯', atk: 165, def: 90, hp: 1300, spd: 7, skill: 0.6, reward: 360, pet: null, legend: ['sword', 'excal'], color: '#8e44ad', jb: [['atk', 25], ['dr', 15], ['crit', 15], ['poison', 15]] },
  { n: '「風暴女王」丹妮斯', atk: 240, def: 135, hp: 2000, spd: 9, skill: 0.75, reward: 600, pet: null, legend: ['armor', 'lion'], color: '#c0392b', jb: [['atk', 30], ['dr', 20], ['mend', 8], ['blind', 15]] },
  // 第 27 輪：冠軍之後還有 3 位更強的
  { n: '「看破之眼」齋鷹', atk: 340, def: 190, hp: 3000, spd: 10, skill: 0.8, reward: 900, pet: null, legend: null, color: '#ff5722', jb: [['atk', 35], ['dr', 22], ['thorns', 20], ['poison', 20]] },
  { n: '「遊騎兵」巴豆', atk: 460, def: 260, hp: 4200, spd: 11, skill: 0.85, reward: 1300, pet: null, legend: null, color: '#d4a24c', jb: [['atk', 40], ['dr', 25], ['dodge', 15], ['blind', 20]] },
  { n: '「機殼99課」草刈肉子', atk: 620, def: 350, hp: 6000, spd: 12, skill: 0.9, reward: 2000, pet: null, legend: null, color: '#42a5f5', jb: [['atk', 50], ['dr', 30], ['mend', 10], ['thunder', 60]] },
];
// 劍術比武（競技場即時對打）：雙方自動靠近開打；sk＝對手會放的技能（D.ESK）
D.DUEL = [
  { n: '「見習」威廉·柴契爾', atk: 28, def: 10, hp: 320, spd: 5, skill: 0.1, reward: 50, pet: 'blackcat', color: '#7cb342', sk: [] },
  { n: '「貓的手」奇牙斯', atk: 62, def: 30, hp: 900, spd: 5.5, skill: 0.25, reward: 100, pet: 'husky', color: '#8d6e63', sk: ['slash'] },
  { n: '「貴族仕女」喬絲琳', atk: 105, def: 55, hp: 1700, spd: 6, skill: 0.45, reward: 180, pet: 'tabby', color: '#e91e63', sk: ['slash', 'dance'] },
  { n: '「白手」強尼斯', atk: 165, def: 90, hp: 3000, spd: 6, skill: 0.6, reward: 300, pet: 'persian', color: '#37474f', sk: ['slash', 'bash', 'roar', 'venom'] },
  { n: '「不夜城」大V', atk: 220, def: 135, hp: 4000, spd: 6.5, skill: 0.75, reward: 500, pet: 'pyr', color: '#eceff1', sk: ['slash', 'bash', 'heal', 'roar', 'flash', 'venom'] },
  // 第 27 輪：再 3 位更強的
  { n: '「投行經理人」高盛摩根', atk: 320, def: 190, hp: 6500, spd: 6.8, skill: 0.8, reward: 800, pet: null, color: '#ffb300', sk: ['slash', 'dance', 'venom', 'flash', 'heal'] },
  { n: '「AI」可撈扣', atk: 440, def: 260, hp: 9500, spd: 7, skill: 0.85, reward: 1200, pet: null, color: '#78909c', sk: ['slash', 'bash', 'roar', 'dance', 'heal', 'flash'] },
  { n: '「騎士風雲榜首」黑斯·布雷德', atk: 600, def: 350, hp: 14000, spd: 7.2, skill: 0.9, reward: 1800, pet: null, color: '#ffd54f', sk: ['slash', 'bash', 'heal', 'roar', 'dance', 'flash', 'venom'] },
];
// 對手的劍術技能
D.ESK = {
  slash: { n: '重斬', hit: 1.8, cd: 7 },
  bash:  { n: '盾擊', hit: 0.8, stun: 1.2, cd: 11 },
  heal:  { n: '療傷', heal: 0.15, cd: 14 },
  roar:  { n: '怒吼', debuff: ['weak', 0.2], dur: 5, cd: 13 },
  dance: { n: '劍舞', buff: ['aspd', 0.4], dur: 5, cd: 14 },
  venom: { n: '淬毒', poison: 0.25, dur: 6, cd: 9 },
  flash: { n: '閃光', debuff: ['blind', 25], dur: 4, cd: 15 },
};
// 衝鋒 buff 種類（技能或對手身上）的顯示
D.JB = {
  atk: '衝鋒傷害 +{v}%', crit: '暴擊率 +{v}%', dr: '受到傷害 -{v}%', first: '第 1 回合傷害 +{v}%', mend: '每回合回復 {v}% 體力',
  thunder: '第 3 回合必定暴擊、暴擊傷害 +{v}%', dodge: '閃避 +{v}%', thorns: '反彈 {v}% 受到的傷害', weaken: '對手衝鋒傷害 -{v}%',
  poison: '命中讓對手中毒：每回合結束受到你攻擊力 {v}% 的傷害（可疊加）', blind: '致盲：對手命中率 -{v}%', break: '破防：對手防禦 -{v}%',
  gamble: '賭一把：每回合 50% 機率傷害 +{v}%，否則 -40%',
};
// ── 戰鬥（即時自由戰鬥：黑暗森林打怪、競技場劍術比武都用同一套）─────────
// 傷害＝攻擊 × 倍率 × 100 ÷ (100 + 防禦)；暴擊 ×(CRIT_MUL + 暴擊傷害%)
D.PRESET_MAX = 6;      // 盔甲配置可以記住幾組
D.JB_MAX = 3;
D.BAR_MAX = 6;         // 技能列格數：放主動技能（照順序自動施放／也可以自己按）和靈氣（放進去就開著）
D.DUEL_TIME = 90;      // 競技場劍術比武時間上限（秒）
D.BASE_CRIT = 5;       // 基礎暴擊率%
D.BASE_DODGE = 3;      // 基礎閃避%
D.CRIT_MUL = 1.5;
D.POISON_MAX = 5;
D.ATK_GAP = 1.1;       // 普攻間隔（秒），攻速 +100% ＝ 間隔減半
D.MELEE = 1.5;         // 近戰距離
D.OOC_REGEN = 4;       // 脫離戰鬥（3 秒沒受傷）每秒回復 % 體力
D.TOWN_REGEN = 12;     // 在村子裡每秒回復 %

// ── 等級與技能 ───────────────────────────────────────────────────────
D.LV_MAX = 40;
D.xpNeed = lv => 40 + 30 * (lv - 1);
D.XP = { win: [30, 45, 65, 90, 120, 180, 260, 360], lose: 8, draw: 15 };
// 技能樹：row 0~3 需要的等級（每個體系：最上面 3 招、各自往下延伸 3 排、最後 1 招大招，共 10 招）
D.ROW_LV = [1, 3, 5, 7];             // 第 37 輪：降低等級需求
D.TREES = [
  { id: 'fur', n: '毛皮堡壘', icon: '🛡', desc: '防禦、反彈、血量、生存：怎麼打都打不死' },
  { id: 'aura', n: '費洛蒙靈氣', icon: '🌸', desc: '像聖騎士的靈氣：放進技能列就會開著（放幾個都有效），自己和身邊的隊友一起變強' },
  { id: 'wolf', n: '華爾街之狼', icon: '💹', desc: '暴擊率、暴擊傷害：高風險、高報酬' },
  { id: 'sun', n: '躺著曬太陽', icon: '☀️', desc: '回血、補血、護盾、幫自己和隊友加 buff' },
  { id: 'vamp', n: '吸血鬼之牙', icon: '🦇', desc: '吸血、燒自己的血換傷害，還能召喚蝙蝠、狼和嗜血熊' },
  { id: 'necro', n: '死靈術式', icon: '💀', desc: '召喚一大群骷髏貓狗在身邊幫忙圍毆' },
];
D.TREE_ON_MAX = 3;     // 6 大體系最多同時開啟幾個（關閉的體系點數保留但不生效）
D.SP_PER_LV = 6;       // 每升一級給幾點技能點（開場也是 6 點）
D.TREES_DEFAULT = ['fur', 'wolf', 'sun'];
// type：passive 被動（ps＝加到哪個能力，ps2/v2 第二個）、aura 靈氣（au＝效果，自己和隊友都有效）、active 主動（效果寫在 combat.js 的 cast）
// ai：自動施放的時機 atk 有目標就放、aoe 身邊有敵人、buff 附近有敵人、heal 體力低、shield 體力有點低、summon 數量沒滿、boom 有骷髏可以炸
// v(lv)＝數值、d(lv)＝持續秒數／數量；desc 裡的 {v}{d}{cd} 會被換成數值
const r1 = x => Math.round(x * 10) / 10;
// 第 38 輪：用戶給最高數值（10 級），低等級照比例：lp(1 級, 10 級, 小數位)
const lp = (a, b, k = 1) => l => { const v = a + (b - a) * (Math.max(1, l) - 1) / 9, m = 10 ** k; return Math.round(v * m) / m; };
D.SKILLS = {
  // 1. 毛皮堡壘
  f_hide:   { tree: 'fur', row: 0, col: 0, n: '厚毛皮', icon: '🧥', type: 'passive', ps: 'defP', v: l => 6 * l, desc: '被動：防禦 +{v}%' },
  f_spike:  { tree: 'fur', row: 0, col: 1, n: '刺蝟毛', icon: '🦔', type: 'passive', ps: 'thorns', v: l => 5 + 3 * l, desc: '被動：反彈 {v}% 受到的近戰傷害' },
  f_fat:    { tree: 'fur', row: 0, col: 2, n: '冬季脂肪', icon: '🍖', type: 'passive', ps: 'hpP', v: l => 10 * l, desc: '被動：體力 +{v}%' }, // 第 45 輪：5→10／級
  f_puff:   { tree: 'fur', row: 1, col: 0, n: '炸毛', icon: '💥', type: 'active', ai: 'shield', cd: 14, req: ['f_hide'], v: l => Math.min(60, 15 + 4 * l), d: () => 5, desc: '主動：{d} 秒內受到傷害 -{v}%（冷卻 {cd} 秒）' },
  f_taunt:  { tree: 'fur', row: 1, col: 1, n: '嘲諷哈氣', icon: '😾', type: 'active', ai: 'aoe', cd: 12, req: ['f_spike'], v: l => 20 + 6 * l, d: () => 6, desc: '主動：附近敵人只會打你，{d} 秒內反彈傷害 +{v}%（冷卻 {cd} 秒）' },
  f_lick:   { tree: 'fur', row: 1, col: 2, n: '舔毛療傷', icon: '👅', type: 'active', ai: 'heal', cd: 16, req: ['f_fat'], v: l => 12 + 3 * l, desc: '主動：回復 {v}% 體力（冷卻 {cd} 秒）' },
  f_wall:   { tree: 'fur', row: 2, col: 0, n: '不動如山', icon: '⛰', type: 'passive', ps: 'lowDr', ps2: 'lowThr', req: ['f_puff'], v: lp(40, 60, 0), v2: lp(40, 75, 0), desc: '被動：體力低於 {v2}% 時，受到傷害 -{v}%' }, // 第 45 輪
  f_mirror: { tree: 'fur', row: 2, col: 1, n: '反射鏡毛', icon: '✨', type: 'passive', ps: 'thornStun', ps2: 'thorns', ps3: 'blkP', req: ['f_taunt'], v: l => 3 + l, v2: l => 2 * (3 + l), v3: lp(20, 35, 0), desc: '被動：反彈時有 {v}% 機率暈眩攻擊者 1 秒，反彈傷害再 +{v}×2%，格擋 +{v3}%' }, // 第 45 輪：加格擋
  f_nine:   { tree: 'fur', row: 2, col: 2, n: '九命怪貓', icon: '🐈', type: 'passive', ps: 'nine', req: ['f_lick'], v: l => 20 + 5 * l, desc: '被動：受到致命傷害時不會倒下，並回復 {v}% 體力，之後無敵 3 秒（每 90 秒一次）' }, // 第 45 輪：加無敵
  f_ult:    { tree: 'fur', row: 3, col: 1, n: '毛球要塞', icon: '🏰', type: 'active', ai: 'aoe', cd: 30, req: ['f_wall', 'f_mirror', 'f_nine'], v: l => 30 + 5 * l, d: () => 8, desc: '大招：{d} 秒內受到傷害 -{v}%、反彈傷害 ×3，並嘲諷附近所有敵人（冷卻 {cd} 秒）' },
  // 2. 費洛蒙靈氣
  a_might:  { tree: 'aura', row: 0, col: 0, n: '力量費洛蒙', icon: '💪', type: 'aura', au: 'might', v: lp(0.33, 1, 2), jv: l => r1(60 * D.SKILLS.a_might.v(l)), kv: l => r1(5 * D.SKILLS.a_might.v(l)), mv: l => r1(8 * D.SKILLS.a_might.v(l)), desc: '靈氣：自己攻擊 +{j}%；夥伴攻擊 +{k}%；召喚物攻擊 +{m}%' }, // 第 51 輪：照對象分開算；第 54 輪：照等級（1 級是 10 級的 33%）
  a_def:    { tree: 'aura', row: 0, col: 1, n: '安心費洛蒙', icon: '🛡', type: 'aura', au: 'defP', v: l => 10 + 5 * l, desc: '靈氣：自己和隊友防禦 +{v}%' },
  a_pray:   { tree: 'aura', row: 0, col: 2, n: '祈禱費洛蒙', icon: '🙏', type: 'aura', au: 'regen', v: lp(2, 8, 1), desc: '靈氣：自己和隊友每秒回復 {v}% 體力' }, // 第 54 輪：2～8%
  a_fury:   { tree: 'aura', row: 1, col: 0, n: '狂熱費洛蒙', icon: '🔥', type: 'aura', au: 'aspdP', req: ['a_might'], v: l => 8 + 3 * l, desc: '靈氣：自己和隊友攻速 +{v}%' },
  a_thorn:  { tree: 'aura', row: 1, col: 1, n: '荊棘費洛蒙', icon: '🌵', type: 'aura', au: 'thorns', req: ['a_def'], v: l => 15 + 8 * l, desc: '靈氣：自己和隊友反彈 {v}% 受到的傷害' },
  a_wind:   { tree: 'aura', row: 1, col: 2, n: '清風費洛蒙', icon: '🍃', type: 'aura', au: 'dodge', req: ['a_pray'], v: lp(6, 22, 0), jv: lp(10, 50, 0), desc: '靈氣：自己和隊友閃避 +{v}%、移動速度 +{j}%' }, // 第 51 輪：移速最多 +50%、閃避最多 +22%
  a_conc:   { tree: 'aura', row: 2, col: 0, n: '專注費洛蒙', icon: '🎯', type: 'aura', au: 'conc', req: ['a_fury'], v: lp(0.33, 1, 2), jv: l => r1(17 * D.SKILLS.a_conc.v(l)), kv: l => r1(50 * D.SKILLS.a_conc.v(l)), mv: l => r1(2 * D.SKILLS.a_conc.v(l)), v2: l => r1(5 * D.SKILLS.a_conc.v(l)), desc: '靈氣：自己暴擊率 +{j}%、暴擊傷害 +{k}%；夥伴暴擊率 +{m}%；召喚物暴擊率 +{v2}%' }, // 第 51 輪：照對象分開算；第 54 輪：照等級
  a_holy:   { tree: 'aura', row: 2, col: 1, n: '聖火費洛蒙', icon: '✨', type: 'aura', au: 'holy', req: ['a_thorn'], v: l => 15 + 6 * l, desc: '靈氣：每秒對身邊的敵人造成攻擊力 {v}% 的傷害' },
  a_salv:   { tree: 'aura', row: 2, col: 2, n: '救贖費洛蒙', icon: '💗', type: 'aura', au: 'leech', req: ['a_wind'], v: l => 2 + l, desc: '靈氣：自己和隊友吸血 {v}%' },
  a_ult:    { tree: 'aura', row: 3, col: 1, n: '聖騎士證照', icon: '👑', type: 'passive', ps: 'auraP', req: ['a_conc', 'a_holy', 'a_salv'], v: l => 15 + 5 * l, desc: '大招（被動）：所有靈氣效果 +{v}%' },
  // 3. 華爾街之狼
  w_insider:{ tree: 'wolf', row: 0, col: 0, n: '內線消息', icon: '🤫', type: 'passive', ps: 'crit', ps2: 'hpP', v: lp(15, 50, 0), v2: () => -10, desc: '被動：暴擊率 +{v}%，最大體力 {v2}%' }, // 第 51 輪；第 57 輪：暴擊率照等級 15～50%
  w_short:  { tree: 'wolf', row: 0, col: 1, n: '放空', icon: '📉', type: 'active', ai: 'atk', cd: 10, v: l => 15 + 3 * l, d: () => 6, desc: '主動：標記目標，{d} 秒內牠受到的傷害 +{v}%（冷卻 {cd} 秒）' },
  w_allin:  { tree: 'wolf', row: 0, col: 2, n: '梭哈', icon: '🎰', type: 'active', ai: 'atk', cd: 9, v: l => 200 + 30 * l, desc: '主動：50% 機率造成 {v}% 而且必定暴擊的傷害；失敗會賠掉 8% 體力（冷卻 {cd} 秒）' },
  w_lever:  { tree: 'wolf', row: 1, col: 0, n: '高槓桿', icon: '📈', type: 'passive', ps: 'critDmg', ps2: 'risk', req: ['w_insider'], v: lp(20, 200, 0), v2: () => 5, desc: '被動：暴擊傷害 +{v}%，但受到傷害 +5%' },
  w_pump:   { tree: 'wolf', row: 1, col: 1, n: '拉抬股價', icon: '🚀', type: 'active', ai: 'buff', cd: 15, req: ['w_short'], v: l => 10 + 3 * l, d: () => 6, desc: '主動：{d} 秒內暴擊率 +{v}%、攻速 +{v}%（冷卻 {cd} 秒）' },
  w_margin: { tree: 'wolf', row: 1, col: 2, n: '融資追繳', icon: '💸', type: 'active', ai: 'atk', cd: 6, req: ['w_allin'], v: l => 150 + 20 * l, desc: '主動：花掉 10% 體力，造成 {v}% 傷害，暴擊的話再 ×1.5（冷卻 {cd} 秒）' },
  w_bubble: { tree: 'wolf', row: 2, col: 0, n: '泡沫行情', icon: '💭', type: 'passive', ps: 'critStack', ps2: 'bubbleSk', req: ['w_lever'], v: l => 2 + l, v2: lp(3, 8, 0), desc: '被動：每次暴擊攻擊 +{v}%、技能傷害 +{v2}%（最多疊 5 層，3 秒沒暴擊就歸零）' }, // 第 57 輪：加技能傷害
  w_hedge:  { tree: 'wolf', row: 2, col: 1, n: '對沖基金', icon: '⚖', type: 'passive', ps: 'hedge', ps2: 'critDmg', req: ['w_pump'], v: () => 2, v2: lp(50, 100, 0), desc: '被動：每次攻擊沒暴擊，暴擊率就額外 +{v}%（一直累積，暴擊之後才歸零）；暴擊傷害 +{v2}%' }, // 第 51 輪：對沖改名改效果
  w_stop:   { tree: 'wolf', row: 2, col: 2, n: '停損', icon: '🛑', type: 'passive', ps: 'stopLoss', req: ['w_margin'], v: l => 15 + 4 * l, desc: '被動：體力低於 30% 時得到 {v}% 最大體力的護盾（每 40 秒一次）' },
  w_ult:    { tree: 'wolf', row: 3, col: 1, n: '黑色星期五', icon: '🖤', type: 'active', ai: 'buff', cd: 35, req: ['w_bubble', 'w_hedge', 'w_stop'], v: l => 50 + 10 * l, d: () => 6, desc: '大招：{d} 秒內每一擊都暴擊、暴擊傷害 +{v}%，但受到傷害 +30%（冷卻 {cd} 秒）' },
  // 4. 躺著曬太陽
  s_bask:   { tree: 'sun', row: 0, col: 0, n: '日光浴', icon: '🌞', type: 'passive', ps: 'regen', v: l => r1(0.3 + 0.1 * l), desc: '被動：每秒回復 {v}% 體力' },
  s_belly:  { tree: 'sun', row: 0, col: 1, n: '翻肚撒嬌', icon: '🥰', type: 'active', ai: 'heal', cd: 18, v: l => 10 + 3 * l, desc: '主動：自己和身邊的隊友回復 {v}% 體力（冷卻 {cd} 秒）' },
  s_stretch:{ tree: 'sun', row: 0, col: 2, n: '伸懶腰', icon: '🙆', type: 'active', ai: 'buff', cd: 16, v: l => 10 + 3 * l, d: () => 8, desc: '主動：{d} 秒內攻擊 +{v}%、攻速 +{v}%÷2（冷卻 {cd} 秒）' },
  s_warm:   { tree: 'sun', row: 1, col: 0, n: '暖呼呼', icon: '♨', type: 'passive', ps: 'healP', req: ['s_bask'], v: l => 8 + 4 * l, desc: '被動：自己、召喚物和夥伴受到的治療 +{v}%，而且治療量的 5% 另外變成護盾' },
  s_nap:    { tree: 'sun', row: 1, col: 1, n: '午睡', icon: '😴', type: 'active', ai: 'heal', cd: 20, req: ['s_belly'], v: l => 20 + 4 * l, d: () => 4, desc: '主動：{d} 秒內回復 {v}% 體力，而且受到傷害 -30%（冷卻 {cd} 秒）' },
  s_purr:   { tree: 'sun', row: 1, col: 2, n: '呼嚕共振', icon: '😽', type: 'passive', ps: 'summonP', req: ['s_stretch'], v: l => 6 + 3 * l, desc: '被動：召喚的隊友攻擊和體力 +{v}%' },
  s_photo:  { tree: 'sun', row: 2, col: 0, n: '光合作用', icon: '🌱', type: 'passive', ps: 'ooc', req: ['s_warm'], v: l => r1(2 + 0.5 * l), desc: '被動：3 秒沒受傷就每秒多回復 {v}% 體力' },
  s_quilt:  { tree: 'sun', row: 2, col: 1, n: '曬棉被', icon: '🛏', type: 'active', ai: 'shield', cd: 18, req: ['s_nap'], v: l => 15 + 4 * l, desc: '主動：得到 {v}% 最大體力的護盾，持續 8 秒（冷卻 {cd} 秒）' },
  s_spring: { tree: 'sun', row: 2, col: 2, n: '春天來了', icon: '🌷', type: 'passive', ps: 'castHeal', req: ['s_purr'], v: l => r1(1.5 + 0.5 * l), desc: '被動：每放一次技能回復 {v}% 體力' },
  s_ult:    { tree: 'sun', row: 3, col: 1, n: '正午的太陽', icon: '🌅', type: 'active', ai: 'buff', cd: 40, req: ['s_photo', 's_quilt', 's_spring'], v: l => 20 + 5 * l, d: () => 8, desc: '大招：{d} 秒內每秒回復 5% 體力、自己和隊友攻擊 +{v}%、身邊的敵人被曬到眼花（落空 +40%）（冷卻 {cd} 秒）' },
  // 5. 吸血鬼之牙
  v_fang:   { tree: 'vamp', row: 0, col: 0, n: '尖牙', icon: '🦷', type: 'passive', ps: 'leech', v: l => 2 + l, desc: '被動：吸血 {v}%（造成傷害的 {v}% 回到自己身上）' },
  v_bite:   { tree: 'vamp', row: 0, col: 1, n: '吸血咬', icon: '🩸', type: 'active', ai: 'atk', cd: 8, v: l => 140 + 15 * l, jv: lp(2, 4, 1), kv: lp(1, 10, 0), desc: '主動：造成 {v}% 傷害，回復傷害的 50%；暴擊的話傷害再 ×{j}，並回復 {k}% 體力（冷卻 {cd} 秒）' }, // 第 51 輪
  v_bat:    { tree: 'vamp', row: 0, col: 2, n: '召喚蝙蝠', icon: '🦇', type: 'active', ai: 'summon', sum: 'bat', cd: 6, v: lp(18, 90, 0), d: l => 5 + Math.floor(l / 4), desc: '主動：召喚蝙蝠補到 {d} 隻（永久跟著你，直到被打倒），每隻攻擊力是你的 {v}%；蝙蝠從遠處攻擊，5% 機率讓敵人致盲' },
  v_bear:   { tree: 'vamp', row: 1, col: 0, n: '召喚嗜血熊', icon: '🐻', type: 'active', ai: 'summon', sum: 'bear', cd: 20, req: ['v_fang'], v: lp(45, 120, 0), kv: lp(7, 70, 0), d: () => 1, jv: lp(5, 100, 0), desc: '主動：召喚一隻紅眼大黑熊（永久，1 隻，攻擊力是你的 {v}%）：普攻吸血 {j}%，吸到的血平均分給熊、你、夥伴和全部召喚物；每 10 秒放「血荊棘」：全體 5 秒內反彈 30% 受到的傷害（近戰、遠程都反彈）、攻速 +20%。嗜血熊在場時，夥伴和所有召喚物攻速 +{k}%' },
  v_price:  { tree: 'vamp', row: 1, col: 1, n: '血之代價', icon: '🍷', type: 'active', ai: 'buff', cd: 14, req: ['v_bite'], v: l => 20 + 5 * l, d: () => 6, desc: '主動：花掉 10% 體力，{d} 秒內攻擊 +{v}%、吸血 +10%（冷卻 {cd} 秒）' },
  v_wolf:   { tree: 'vamp', row: 1, col: 2, n: '召喚狼群', icon: '🐺', type: 'active', ai: 'summon', sum: 'wolf', cd: 8, req: ['v_bat'], v: lp(39, 105, 0), jv: lp(3, 27, 0), d: l => 1 + Math.floor(l / 4), desc: '主動：召喚狼補到 {d} 隻（永久跟著你，直到被打倒），攻擊力是你的 {v}%，額外暴擊傷害 +{j}%' },
  v_frenzy: { tree: 'vamp', row: 2, col: 0, n: '血怒', icon: '💢', type: 'passive', ps: 'frenzy', req: ['v_bear'], v: l => 2 + l, desc: '被動：每少 10% 體力，攻速 +{v}%' },
  v_mist:   { tree: 'vamp', row: 2, col: 1, n: '血霧', icon: '🌫', type: 'active', ai: 'aoe', rg: 10, cd: 12, req: ['v_price'], v: lp(150, 333, 0), jv: lp(25, 77, 0), kv: lp(2, 7, 0), mv: lp(8, 77, 0), d: () => 10, desc: '主動：選 10 公尺內一個敵人，對它周圍 15 公尺內所有敵人造成 {v}% 傷害並施加 4 秒流血。所有召喚物＋夥伴回復 {j}% 最大體力，{d} 秒內暴擊傷害 +{m}%，接下來 {k} 次命中必定暴擊（冷卻 {cd} 秒）' }, // 第 51 輪
  v_night:  { tree: 'vamp', row: 2, col: 2, n: '夜之眷屬', icon: '🌙', type: 'passive', ps: 'summonP', ps2: 'summonLeech', req: ['v_wolf'], v: l => 10 + 3 * l, v2: () => 10, desc: '被動：召喚物＋夥伴的攻擊和體力 +{v}%，造成傷害的 10% 回到你身上。遠程召喚物命中後可在 10 公尺內彈射 17 次，每跳增加首擊傷害的 77%；近戰召喚物＋夥伴的普攻和技能命中有 5% 機率暈眩 1.5 秒' },
  v_ult:    { tree: 'vamp', row: 3, col: 1, n: '德古拉伯爵', icon: '🧛', type: 'active', ai: 'buff', cd: 40, req: ['v_frenzy', 'v_mist', 'v_night'], v: l => 30 + 6 * l, jv: lp(6, 60, 0), kv: lp(8, 77, 0), d: () => 10, desc: '大招：{d} 秒內攻擊 +{v}%、吸血 +20%，並把蝙蝠補滿；持續時間內全體技能冷卻 -15%、我方掛上的流血改成該次傷害的 87% 化為流血，召喚物和夥伴暴擊率 +{j}%、暴擊傷害 +{k}%（冷卻 {cd} 秒）' }, // 第 51 輪；第 89 輪：不再多給 3 隻蝙蝠、流血 87%
  // 6. 死靈術式
  n_cat:    { tree: 'necro', row: 0, col: 0, n: '骷髏貓', icon: '💀', type: 'active', ai: 'summon', sum: 'skcat', cd: 3, v: lp(21, 107, 0), jv: lp(2, 17, 0), d: l => 1 + Math.floor(l / 3), desc: '主動：召喚一隻骷髏貓（最多 {d} 隻，攻擊力是你的 {v}%，額外暴擊傷害 +{j}%，會一直跟著你直到被打倒）' },
  n_dog:    { tree: 'necro', row: 0, col: 1, n: '骷髏狗', icon: '🦴', type: 'active', ai: 'summon', sum: 'skdog', cd: 3, v: lp(15, 57, 0), d: l => 1 + Math.floor(l / 5), desc: '主動：召喚一隻很耐打的骷髏狗（最多 {d} 隻，攻擊力是你的 {v}%，體力很高，永久跟著你）；每 4 秒「狗狗爆衝」：衝過去咬敵人，傷害 +35% 並讓牠中毒 5 秒' },
  n_mage:   { tree: 'necro', row: 0, col: 2, n: '骷髏法師貓', icon: '🔮', type: 'active', ai: 'summon', sum: 'skmage', cd: 3, v: lp(23, 137, 0), jv: lp(3, 27, 0), d: l => 1 + Math.floor(l / 5), desc: '主動：召喚一隻會從遠方丟魔法的骷髏法師貓（最多 {d} 隻，攻擊力是你的 {v}%，額外暴擊率 +{j}%，永久跟著你）' },
  n_mast:   { tree: 'necro', row: 1, col: 0, n: '骷髏精通', icon: '☠', type: 'passive', ps: 'summonP', req: ['n_cat'], v: l => 8 + 4 * l, jv: lp(18, 177, 0), desc: '被動：召喚物＋夥伴的攻擊和體力 +{v}%，技能傷害 +{j}%' },
  n_bone:   { tree: 'necro', row: 1, col: 1, n: '骨甲', icon: '💀', type: 'active', ai: 'shield', cd: 16, req: ['n_dog'], v: l => 20 + 5 * l, desc: '主動：得到 {v}% 最大體力的骨頭護盾，持續 10 秒（冷卻 {cd} 秒）' },
  n_curse:  { tree: 'necro', row: 1, col: 2, n: '衰老詛咒', icon: '🌀', type: 'active', ai: 'aoe', rg: 15, cd: 12, req: ['n_mage'], v: l => 15 + 3 * l, jv: l => (15 + 3 * l) / 2, kv: lp(33, 377, 0), mv: lp(10, 25, 0), d: () => 6, desc: '主動：15 公尺內的敵人攻擊 -{v}%、防禦再 -{m}%（可以跟其他破防疊加）、受到傷害 +{j}%，並額外受到召喚物＋夥伴的傷害 +{k}%，也不能反彈傷害或暴擊，持續 {d} 秒（冷卻 {cd} 秒）' }, // 第 62 輪：範圍 6→15 公尺、防禦 -10% // 第 57 輪：直接寫算好的數字；加不能反彈、不能暴擊
  n_army:   { tree: 'necro', row: 2, col: 0, n: '亡者大軍', icon: '⚰', type: 'passive', ps: 'summonMax', ps2: 'armyAspd', req: ['n_mast'], v: l => 1 + Math.floor(l / 5), v2: lp(20, 30, 0), desc: '被動：每種骷髏的數量上限 +{v}；全體（主角、夥伴、召喚物）攻速 +{v2}%' }, // 第 47 輪：加全體攻速
  n_boom:   { tree: 'necro', row: 2, col: 1, n: '屍爆', icon: '💣', type: 'active', ai: 'boom', cd: 6, req: ['n_bone'], v: l => 100 + 20 * l, desc: '主動：引爆一隻骷髏，對周圍敵人造成你攻擊力 {v}% 的傷害（冷卻 {cd} 秒）' },
  n_drain:  { tree: 'necro', row: 2, col: 2, n: '不要睡起來嗨', icon: '🧪', type: 'passive', ps: 'summonLeech', ps2: 'noSleep', req: ['n_curse'], v: () => 3, v2: lp(1, 2, 1), jv: lp(1, 4, 1), kv: lp(1, 15, 1), mv: lp(1, 4, 1), v3: lp(.7, 7, 1), desc: '被動：依場上存活的召喚物＋夥伴種類數給主角及召喚物＋夥伴加成，沒有種數上限。每種：暴擊率 +{j}%、暴擊傷害 +{v3}%、技能傷害 +{k}%、攻速 +{m}%、吸血 +{v2}%；召喚物＋夥伴造成傷害的 {v}% 回到你身上' }, // 第 51 輪：生命虹吸改名改效果
  n_ult:    { tree: 'necro', row: 3, col: 1, n: '召喚石魔人', icon: '🗿', type: 'active', ai: 'summon', sum: 'golem', cd: 30, req: ['n_army', 'n_boom', 'n_drain'], v: lp(46, 200, 0), jv: lp(10, 20, 0), kv: lp(15, 20, 0), mv: lp(10, 70, 0), d: () => 1, desc: '大招：召喚石魔人（永久，1 隻，攻擊力是你的 {v}%）：體力和防禦很厚、會嘲諷附近的敵人；每 8 秒衝鋒（傷害 +55%）撞暈一個敵人 1.5 秒，衝鋒時給自己 25% 最大體力的護盾並清掉自己的負面狀態。石魔人在場時，夥伴和所有召喚物攻擊 +{j}%、防禦 +{k}%、攻速 +{m}%' }, // 第 47 輪
};
D.SKILL_MAX = 10;
// 召喚物（全部永久，直到被打倒）：hp＝你最大體力的幾倍、range 攻擊距離、spd 速度、h 圖的高度
D.SUMMONS = {
  bat:    { n: '蝙蝠', hp: 0.15, def: 0.3, range: 5, spd: 8, h: 0.9, fly: true, gap: 0.8, ranged: '#ce93d8', blind: 5 }, // 第 40 輪：改成遠程，5% 機率致盲
  wolf:   { n: '狼', hp: 0.45, def: 0.6, range: 1.5, spd: 7.5, h: 1.1, gap: 1, critDmgBonus: 'jv' },
  skcat:  { n: '骷髏貓', hp: 0.3, def: 0.5, range: 1.4, spd: 6.5, h: 0.95, gap: 1, critDmgBonus: 'jv' },
  skdog:  { n: '骷髏狗', hp: 0.6, def: 1, range: 1.5, spd: 6, h: 1.42, gap: 1.2 },
  skmage: { n: '骷髏法師貓', hp: 0.22, def: 0.3, range: 6, spd: 6, fly: true, h: 1.36, gap: 1.6, ranged: '#b388ff', critBonus: 'jv' },
  skarmy: { n: '亡者大軍', hp: 0.3, def: 0.6, range: 1.4, spd: 7, h: 1, gap: 1 },
  pdrone: { n: '列印無人機', hp: 0.2, def: 0.4, range: 6, spd: 7.5, fly: true, h: 1, gap: 1.3, ranged: '#40c4ff' },
  pspider:{ n: '詭雷蜘蛛', hp: 0.25, def: 0.6, range: 6.5, spd: 6.5, h: 0.8, gap: 1.8, msl: true, critBonus: 'jv', critDmgBonus: 'kv' },
  medic:  { n: '救護無人機', hp: 0.2, def: 0.4, range: 0, spd: 7.5, fly: true, h: 1, gap: 99, healer: true },
  golem:  { n: '石魔人', hp: 1.6, def: 2.2, range: 1.7, spd: 5.5, h: 2, gap: 1.4, taunt: 7, charge: 8 },
  bear:   { n: '嗜血熊', hp: 1.0, def: 1.2, range: 1.7, spd: 6.5, h: 1.9, gap: 1.1 },
};
D.JOUST_PASSES = 3;
D.CONSOLATION = 5;

// ── 劇情 ─────────────────────────────────────────────────────────────
D.STORY = [
  { pic: 'castle', t: '在一個陽光明媚的小王國，百年一次的「騎士比武大會」要開始了。冠軍可以得到國王賞賜的——吃不完的罐罐。' },
  { pic: 'sign', t: '可是告示牌上寫著：「只限人類騎士報名」。村裡的貓貓狗狗們看了，全都垂下了耳朵。' },
  { pic: 'armor', t: '這時，一隻橘貓指著倉庫裡的舊盔甲：「如果我們全部擠進去……看起來不就是一個人類了嗎？」' },
  { pic: 'knight', t: '於是，「{name} 爵士」誕生了。盔甲裡面塞得越滿，騎士就越強！帶著大家，去拿下冠軍吧！' },
];
D.TIPS = [
  '點右上角的騎士頭像 → 配置盔甲，把貓狗拖進格子；按「旋轉」或滑鼠右鍵轉方向。',
  '塞滿 100% 有「完美塞滿」加成：全部能力 +30%。',
  '貓貼著貓、狗貼著狗會有額外加成。',
  '頭盔、手臂、胸甲、腿甲的格子各有不同加成。',
  '村子裡會有流浪貓狗，走過去花罐罐就能收養。點上面的 💰🥫 可以兌換罐罐。',
  '到「浪浪動物之家」可以挑品種、姿勢、毛色，認養一隻專屬的貓狗。',
  '村子南邊是黑暗森林：打怪賺金幣和經驗，打倒王還有機會救出被抓走的貓狗！',
  '村子東邊有一間待售的房子，買下來就能佈置自己的家。',
];

// ── 村莊 ─────────────────────────────────────────────────────────────
// 建築位置（x, z）；door 是門口互動點
D.OBSERVATORY = { room: { x0: -28, x1: 28, z0: -220, z1: -168 }, bossSpawn: [0, -202] };
D.SECRET_SCENES = {
  rooms: {
    observatory: { ...D.OBSERVATORY, spawn: [0, -178], exit: 'observatoryExit' },
    cargo: { room: { x0: -46, x1: 46, z0: -320, z1: -288 }, spawn: [-39, -304], bossSpawn: [34, -304], exit: 'cargoExit' },
    crater: { room: { x0: -19, x1: 19, z0: -454, z1: -359 }, spawn: [0, -369], bossSpawn: [0, -441], exit: 'craterExit' },
    lab: { room: { x0: -29, x1: 29, z0: -550, z1: -499 }, spawn: [0, -509], bossSpawn: [0, -538], exit: 'labExit' },
  },
  links: {
    observatory: { room: 'observatory', entry: true }, observatoryExit: { returnTo: 'observatory' },
    cargoEntrance: { room: 'cargo', entry: true }, cargoExit: { returnTo: 'cargoEntrance' },
    craterEntrance: { room: 'crater', entry: true }, craterExit: { returnTo: 'craterEntrance' },
    labEntrance: { room: 'lab', entry: true }, labExit: { returnTo: 'labEntrance' },
  },
  volcanoHit: { x: 99, z: 47, width: 20, height: 11, depth: 14 },
};
D.AIRSHIP_STATION_LINE = '目前飛船站 在整修中 還不能通車 等中和的連城路捷運修好 我們也差不多可以開放了';
D.RED_TENT_GOLD = 7777;
D.PLACES = {
  redTent: { x: -15, z: -16, door: [-15, -13.8], nolabel: true, hiddenEntry: true },
  airshipStation: { n: '飛空艇停泊站', x: 27.5, z: 17, npc: [24.6, 21.6], door: [24.6, 23], talk: true, talkName: '船長站務員', icon: '⚓', h: 1.68, labelH: 1.05 },
  observatory: { x: -58, z: -30, door: [-58, -26.6], nolabel: true, hiddenEntry: true },
  cargoEntrance: { x: -70, z: 46, door: [-70, 48.5], nolabel: true, hiddenEntry: true },
  craterEntrance: { x: 99, z: 47, door: [99, 40.2], nolabel: true, hiddenEntry: true },
  labEntrance: { x: 36, z: 126, door: [36, 128], nolabel: true, hiddenEntry: true },
  cargoExit: { n: '出口・返回飛船外', x: -43, z: -306, door: [-43, -304.2], small: true, icon: '🚪' },
  craterExit: { n: '出口・下山', x: 0, z: -362, door: [0, -363.9], small: true, icon: '🚪' },
  labExit: { n: '出口・返回沼澤', x: 0, z: -502, door: [0, -503.9], small: true, icon: '🚪' },
  observatoryExit: { n: '出口・返回城市遺跡', x: 0, z: -171, door: [0, -173.1], small: true, icon: '🚪' },
// npc＝門口 NPC 站的位置；door＝玩家跟 NPC 交易時站的位置（在 NPC 前面，不會貼著房子）
  smith: { n: '武器盔甲店', x: -12, z: -4, npc: [-12, -0.1], door: [-12, 1.4] },
  stable:{ n: '馬廄', x: 13, z: -4, npc: [9.3, -0.1], door: [9.3, 1.3] },
  arena: { n: '比武大會場地', x: 0, z: -27, npc: [2, -14.4], door: [0.6, -13.2] },
  exchange: { n: '納斯達克交易所', x: 7, z: 12, npc: [7, 16.2], door: [7, 17.6] }, // 第 50 輪：門口加西裝經理人；第 55 輪：離房子遠一點，頭不會被屋簷切到
  home:  { n: '浪浪動物之家', x: -2, z: 12, npc: [-2, 15.2], door: [-2, 16.6] },
  house: { n: '待售的房子', x: 29, z: -2.5, door: [29, 1.9] },
  guild: { n: '冒險者公會', x: -29, z: -3, npc: [-26.8, 0.9], door: [-26.8, 2.4] },
  egg:   { n: '光頭小孩 EGG', x: -3.6, z: -14.2, npc: [-3.6, -14.2], door: [-3.6, -12.8], small: true, talk: true, h: 1.15, nolabel: true },
  well:  { n: '許願井', x: 3.3, z: 3, door: [3.3, 4.6], small: true, nolabel: true },
  // 第 26 輪：沒有名字、要自己點才發現的東西；教堂（地牢）、沙丘的西部小屋
  tent:  { n: '帳篷', x: 0, z: -40, door: [0, -37.4], small: true, nolabel: true },
  crate: { n: '小木箱', x: -7.6, z: -2.5, door: [-7.6, -1.1], small: true, nolabel: true },
  church:{ n: '小教堂', x: -16, z: 12, npc: [-13.4, 15.4], door: [-13.4, 16.8] },
  dojo:  { n: '武道訓練場', x: -27, z: 12, npc: [-27, 16.4], door: [-27, 17.8] }, // 第 55 輪：離房子遠一點 // 第 48 輪：教堂左邊；第 50 輪：門口加光頭教練
  cabin: { n: '西部小屋', x: 82, z: -20, npc: [84.4, -16.6], door: [84.4, -15.2], h: 1.8 },
  // 第 27 輪：保險員梅樂蒂、米朵（威斯特旁邊）；保羅（火山地帶旁邊）
  meryl: { n: '保險員梅樂蒂', x: 77.6, z: -15.6, npc: [77.6, -15.6], door: [77.6, -14.2], small: true, talk: true, h: 1.6 },
  milly: { n: '保險員米朵', x: 72.8, z: -15.4, npc: [72.8, -15.4], door: [72.8, -14], /* 第 105 輪：跟梅樂蒂拉開，名牌不疊 */ small: true, talk: true, h: 1.85 },
  paul:  { n: '沙漠少年保羅', x: 70, z: 33, npc: [70, 33], door: [70, 34.4], small: true, talk: true, h: 1.65 },
};
// ── 自己的家（村子右邊）────────────────────────────────────────────────
D.HOUSE_PRICE = 2500;
D.HOME = { cols: 20, rows: 13 };         // 家裡的地板格子（第 21 輪放大，可以縮放）
D.HOME_START = [['catbed', 2, 1], ['dogbed', 12, 1], ['bowl', 8, 6]];
// 家具：w×h 佔幾格、act 貓狗會去做什麼（sleep 睡覺、eat 吃飯、play 玩、sit 坐、lie 躺、warm 取暖、watch 看）、who 誰會用、comfort 舒適度
D.FURN = {
  catbed:   { n: '貓窩',     price: 60,  w: 1, h: 1, act: 'sleep', who: 'cat', comfort: 3 },
  dogbed:   { n: '狗狗睡墊', price: 80,  w: 2, h: 1, act: 'sleep', who: 'dog', comfort: 3 },
  bowl:     { n: '飼料碗',   price: 40,  w: 1, h: 1, act: 'eat',   who: 'any', comfort: 2 },
  water:    { n: '水碗',     price: 30,  w: 1, h: 1, act: 'eat',   who: 'any', comfort: 1 },
  tower:    { n: '貓跳台',   price: 150, w: 1, h: 1, act: 'play',  who: 'cat', comfort: 5 },
  ball:     { n: '毛線球',   price: 25,  w: 1, h: 1, act: 'play',  who: 'any', comfort: 1 },
  bone:     { n: '大骨頭',   price: 35,  w: 1, h: 1, act: 'play',  who: 'dog', comfort: 1 },
  toybox:   { n: '玩具箱',   price: 110, w: 1, h: 1, act: 'play',  who: 'dog', comfort: 3 },
  sofa:     { n: '沙發',     price: 220, w: 2, h: 1, act: 'sit',   who: 'any', comfort: 6 },
  rug:      { n: '圓地毯',   price: 120, w: 2, h: 2, act: 'lie',   who: 'any', comfort: 4, floor: true },
  fire:     { n: '壁爐',     price: 400, w: 2, h: 1, act: 'warm',  who: 'any', comfort: 8 },
  tank:     { n: '魚缸',     price: 260, w: 2, h: 1, act: 'watch', who: 'cat', comfort: 5 },
  plant:    { n: '盆栽',     price: 50,  w: 1, h: 1, act: '',      who: '',    comfort: 2 },
  lamp:     { n: '立燈',     price: 80,  w: 1, h: 1, act: '',      who: '',    comfort: 2 },
  shelf:    { n: '書櫃',     price: 160, w: 2, h: 1, act: '',      who: '',    comfort: 3 },
  table:    { n: '小茶几',   price: 90,  w: 2, h: 1, act: '',      who: '',    comfort: 2 },
};
D.FURN_ORDER = Object.keys(D.FURN);
D.FURN_SELL = 0.5;      // 賣掉家具退回幾成
D.HOME_FLOORS = {
  wood: ['木地板', '#c89a64', 'wood'], cream: ['奶油磁磚', '#efe0c2', 'tile'],
  pink: ['粉紅地毯', '#f3c4d4', 'fabric'], mint: ['薄荷磁磚', '#bfe6d2', 'tile'],
  blue: ['天空藍', '#b9d3f0', 'fabric'], walnut: ['胡桃木', '#8a5d3b', 'wood'],
  gray: ['水泥灰', '#a9a9b2', 'tile'], oak: ['白橡木', '#d3bc94', 'wood'],
  herringbone: ['人字拼木地板', '#b89674', 'herringbone'],
  mosaic: ['復古拼花磚', '#d7ccba', 'mosaic'],
  woven: ['亞麻編織地毯', '#ad9b83', 'fabric'],
};
D.HOME_WALLS = {
  cream: ['奶油', '#f5e6c8'], pink: ['粉紅', '#fadbe4'], mint: ['薄荷', '#d6f2e4'],
  sky: ['天藍', '#d7e8fa'], lilac: ['淡紫', '#e6dcff'], brick: ['磚紅', '#c8664a', 'brick'],
  navy: ['深藍', '#2f3f6e'], green: ['墨綠', '#3f6b52'], stripe: ['條紋壁紙', '#f3d6e0', 'stripe'],
  panel: ['木頭護牆板', '#d9b07c', 'panel'], limestone: ['石灰岩牆', '#c8bfa9', 'stone'],
  linen: ['亞麻壁布', '#d9cebc', 'linen'], botanical: ['植物圖案壁紙', '#dbddc8', 'botanical'],
  clay: ['暖陶磚牆', '#c28f78', 'brick'],
};
D.HOME_WINDOWS = { classic: '方格木窗', arch: '拱形木窗', round: '圓形窗', bay: '三聯景觀窗' };
D.HOME_VIEWS = { village: '村莊晨景', forest: '森林小徑', twilight: '夕照山丘' };
D.DECO_COST = 0;           // 第 26 輪：裝潢免費
// 離線收入：買了房子，家裡越舒適、貓狗越被照顧好，離線時賺越多（最多算 D.OFFLINE_MAX 小時）
D.OFFLINE_MAX = 12;
D.OFFLINE_MIN = 5;          // 離開幾分鐘以上才算
D.offlineRate = (comfort, pets, care) => ({ gold: Math.round((comfort * 8 + Math.min(pets, 40) * 3) * (0.4 + 0.6 * care)), cans: Math.round(comfort / 8 * (0.4 + 0.6 * care) * 10) / 10 });

// ── 黑暗森林（村子下方，無縫地圖）：越往南越深、怪越強；打倒怪物有機會救出被抓走的貓狗 ──
// 怪物基本數值是 Lv 1 的；等級越高越強（D.mobScale）
// gap 攻擊間隔、range 攻擊距離（>2＝遠程）、ranged 遠程子彈顏色、poison 命中中毒（攻擊力 ×%）、dodge 閃避%、rescue 救出貓狗機率、elite 菁英（獎勵 ×2）
D.MOBS = {
  slime:   { n: '黏黏史萊姆',   hp: 120, atk: 18, def: 4,  spd: 3,   range: 1.3, gap: 1.4, h: 0.9 },
  shroom:  { n: '毒蘑菇',       hp: 100, atk: 14, def: 6,  spd: 2.5, range: 1.3, gap: 1.5, h: 1.0, poison: 0.15 },
  goblin:  { n: '抓貓哥布林',   hp: 150, atk: 22, def: 8,  spd: 4.5, range: 1.4, gap: 1.2, h: 1.3, rescue: 0.15 },
  crow:    { n: '黑烏鴉',       hp: 80,  atk: 20, def: 3,  spd: 6.5, range: 1.3, gap: 1.0, h: 0.9, fly: true, dodge: 15 },
  wolf:    { n: '黑影狼',       hp: 170, atk: 26, def: 10, spd: 6,   range: 1.5, gap: 1.1, h: 1.1 },
  ghost:   { n: '森林幽靈',     hp: 140, atk: 30, def: 4,  spd: 3.5, range: 5,   gap: 1.8, h: 1.4, ranged: '#80deea', dodge: 20, fly: true },
  treant:  { n: '老樹精',       hp: 400, atk: 34, def: 25, spd: 2,   range: 1.8, gap: 1.8, h: 2.6, elite: true },
  catcher: { n: '捕狗大隊長',   hp: 300, atk: 30, def: 15, spd: 4.5, range: 1.6, gap: 1.2, h: 1.6, elite: true, rescue: 0.35 },
  frog:    { n: '沼澤毒蛙',     hp: 160, atk: 24, def: 8,  spd: 4,   range: 1.4, gap: 1.2, h: 0.9, poison: 0.12 },
  croc:    { n: '泥沼鱷魚',     hp: 320, atk: 30, def: 22, spd: 3.5, range: 1.6, gap: 1.5, h: 1.0, elite: true },
  bog:     { n: '爛泥怪',       hp: 260, atk: 28, def: 14, spd: 2.5, range: 4.5, gap: 1.9, h: 1.7, ranged: '#8d6e63', rescue: 0.12 },
  frogking:{ n: '沼澤巨蛙王',   hp: 750, atk: 42, def: 24, spd: 3.5, range: 2.4, gap: 1.4, h: 2.4, boss: true, poison: 0.15 },
  hydra:   { n: '迷霧三頭蛇',   hp: 820, atk: 45, def: 26, spd: 3,   range: 6,   gap: 1.3, h: 2.8, ranged: '#76ff03', boss: true },
  witch:   { n: '黑森林魔女',   hp: 700, atk: 40, def: 20, spd: 3,   range: 6,   gap: 1.6, h: 2.4, ranged: '#ce93d8', boss: true },
  // 亂葬岡
  zombie:  { n: '腐爛殭屍',     hp: 280, atk: 30, def: 14, spd: 2.6, range: 1.4, gap: 1.5, h: 1.6, poison: 0.1 },
  skeleton:{ n: '骷髏戰士',     hp: 220, atk: 34, def: 18, spd: 4,   range: 1.5, gap: 1.2, h: 1.6, rescue: 0.08 },
  lich:    { n: '巫妖王',       hp: 1300, atk: 50, def: 30, spd: 2.8, range: 7, gap: 1.5, h: 3, ranged: '#80d8ff', boss: true, summon: ['zombie', 'skeleton'] },
  // 沙丘
  worm:    { n: '沙蟲',         hp: 200, atk: 26, def: 12, spd: 3,   range: 1.6, gap: 1.3, h: 1.4 },
  antlion: { n: '蟻獅',         hp: 150, atk: 24, def: 16, spd: 4.5, range: 1.4, gap: 1.1, h: 1.0, dodge: 10, rescue: 0.08 },
  bigworm: { n: '沙漠大沙蟲',   hp: 1100, atk: 44, def: 28, spd: 3.2, range: 2.8, gap: 1.6, h: 3.4, boss: true, poison: 0.1 },
  // 城市遺跡（機器系列，很強）
  drone:   { n: '偵察無人機',   hp: 180, atk: 34, def: 12, spd: 6,   range: 5.5, gap: 1.2, h: 1.0, ranged: '#ff5252', fly: true, dodge: 18 },
  robot:   { n: '廢墟機器人',   hp: 420, atk: 38, def: 30, spd: 3.2, range: 1.6, gap: 1.4, h: 1.9 },
  rspider: { n: '機械蜘蛛',     hp: 260, atk: 32, def: 20, spd: 6,   range: 1.4, gap: 0.9, h: 1.0, poison: 0.12, rescue: 0.06 },
  thor:    { n: '機器雷神機甲', hp: 1800, atk: 62, def: 40, spd: 2.6, range: 8, gap: 1.8, h: 4.2, ranged: '#ffd740', boss: true },
  mspider: { n: '機械大蜘蛛',   hp: 1500, atk: 56, def: 34, spd: 4.5, range: 2.4, gap: 1.1, h: 2.6, boss: true, poison: 0.15, mslSk: { cd: 6, n: 4, mul: 0.9, r: 1.6 } }, // 第 84 輪：每 6 秒射 4 枚飛彈（先升空再俯衝）
  cerberus:{ n: '機械地獄三頭犬', hp: 1700, atk: 64, def: 36, spd: 5.5, range: 2.4, gap: 0.9, h: 2.8, boss: true },
  // 第 27 輪：火山地帶（沙丘南邊）；thorns＝反彈受到的傷害 %、reflectAll＝連遠程和技能都反彈
  magma:   { n: '熔岩史萊姆',   hp: 260, atk: 32, def: 18, spd: 3,   range: 1.4, gap: 1.4, h: 1.0, thorns: 10 },
  imp:     { n: '火焰小惡魔',   hp: 190, atk: 36, def: 12, spd: 5.5, range: 5,   gap: 1.3, h: 1.2, ranged: '#ff9100', fly: true, dodge: 15 },
  salamander:{ n: '火蜥蜴',     hp: 320, atk: 34, def: 22, spd: 4.5, range: 1.5, gap: 1.1, h: 1.0, poison: 0.12, rescue: 0.08 },
  lavacrab:{ n: '熔岩巨蟹',     hp: 1400, atk: 52, def: 40, spd: 3.2, range: 2.6, gap: 1.4, h: 2.6, boss: true, thorns: 15 },
  firespider:{ n: '火焰蜘蛛女王', hp: 1300, atk: 56, def: 30, spd: 4.8, range: 6, gap: 1.1, h: 2.4, ranged: '#ff6d00', boss: true, poison: 0.18 },
  tortoise:{ n: '火山巨龜',     hp: 2400, atk: 50, def: 90, spd: 1.8, range: 2.8, gap: 1.8, h: 3.4, boss: true, thorns: 35 }, // 第 47 輪：只反彈近戰
};
D.mobScale = L => ({ hp: 1 + 0.2 * (L - 1) + 0.004 * (L - 1) ** 2, atk: 1 + 0.18 * (L - 1) + 0.005 * (L - 1) ** 2, def: 1 + 0.12 * (L - 1) });
D.mobXp = (L, m) => Math.round((5 + L * 2.5) * (m.boss ? 12 : m.elite ? 2 : 1));
D.mobGold = (L, m) => Math.round((4 + L * 2) * (m.boss ? 15 : m.elite ? 2 : 1) * (0.8 + Math.random() * 0.4));
D.BOSS_PET_DROP = { chance: 0.40, specialChance: 0.30 }; // 救出後再判定特殊技能
D.SWAMP_Z = 124;          // 森林再往南是沼澤
D.GRAVE_Z = 172;          // 沼澤再往南是亂葬岡
D.WORLD_Z = 226;          // 地圖最南邊
// 村子左右兩邊的新地圖（從公會左邊／自己的家右邊的小路進去）：|x| 46～110
D.SIDE = { x0: 46, x1: 110, z0: -42, z1: 38, gate: 2.6 };
// 第 27 輪：沙丘南邊的火山地帶（從沙丘往下走，中間有一個山口）
D.VOLC = { x0: 46, x1: 110, z0: 38, z1: 112, pass: [64, 76] };
// 第 37 輪：火山再往南是冰雪遺跡（山口 pass）；城市遺跡往南是陸生珊瑚礁
D.ICE = { x0: 46, x1: 110, z0: 112, z1: 170, pass: [56, 68] };
D.REEF = { x0: -110, x1: -46, z0: 38, z1: 112, pass: [-60, -50] };
// 第 84 輪：珊瑚礁再往南是遠古遺跡（跟冰雪遺跡左右對稱）：西邊圓形石磚廣場住巨型石雕魔像、東邊淺水遺跡住巨大腐化鯨魚
D.RUINS = { x0: -110, x1: -46, z0: 112, z1: 170, pass: [-68, -56], plaza: { x: -92, z: 146, r: 11 }, water: { x: -63, z: 150, rx: 12, rz: 9 } };
D.FOREST = {
  z0: 34,                 // 從這裡往南是森林
  zones: [
    { n: '森林入口', z0: 34, z1: 62, lv: [1, 6], mobs: ['slime', 'slime', 'shroom', 'goblin'] },
    { n: '幽暗林道', z0: 62, z1: 90, lv: [7, 16], mobs: ['goblin', 'crow', 'wolf', 'ghost', 'shroom'] },
    { n: '黑暗森林深處', z0: 90, z1: 124, lv: [17, 28], mobs: ['wolf', 'ghost', 'treant', 'catcher', 'crow'] },
    { n: '迷霧沼澤', icon: '🌫', z0: 124, z1: 172, lv: [26, 32], mobs: ['frog', 'frog', 'croc', 'bog', 'ghost'], swamp: true },
    { n: '亂葬岡', icon: '⚰️', z0: 172, z1: 226, lv: [34, 40], mobs: ['zombie', 'zombie', 'skeleton', 'skeleton', 'ghost'] },
    { n: '沙丘', icon: '🏜', x0: 46, x1: 110, z0: -42, z1: 38, lv: [18, 28], mobs: ['worm', 'antlion', 'antlion', 'worm'] },
    { n: '城市遺跡', icon: '🏙', x0: -110, x1: -46, z0: -42, z1: 38, lv: [40, 48], mobs: ['drone', 'drone', 'robot', 'rspider', 'robot'] },
    { n: '火山地帶', icon: '🌋', x0: 46, x1: 110, z0: 38, z1: 112, lv: [32, 40], mobs: ['magma', 'magma', 'imp', 'salamander', 'imp'], depthZ: true, gate: [70, 41] },
    // 第 37 輪：火山南邊的冰雪遺跡、城市遺跡南邊的陸生珊瑚礁
    { n: '冰雪遺跡', icon: '❄️', x0: 46, x1: 110, z0: 112, z1: 170, lv: [42, 50], mobs: ['yukionna', 'pjelly', 'iceturtle', 'puffer', 'puffer'], depthZ: true, gate: [62, 115] },
    { n: '陸生珊瑚礁', icon: '🐚', x0: -110, x1: -46, z0: 38, z1: 112, lv: [44, 52], mobs: ['octo', 'octo', 'ammo', 'urchin', 'crabby'], depthZ: true, gate: [-55, 41] },
    // 第 84 輪：遠古遺跡（全地圖最後期的區域）
    { n: '遠古遺跡', icon: '🏛', x0: -110, x1: -46, z0: 112, z1: 170, lv: [52, 60], mobs: ['rknight', 'rknight', 'mosquito', 'mosquito', 'maneater'], depthZ: true, gate: [-62, 115] },
  ],
  // 王：打倒後 respawn 秒重生（沼澤裡有兩隻）
  bosses: [
    { id: 'witch', x: -2, z: 117, lv: 30, respawn: 180 },
    { id: 'frogking', x: -18, z: 150, lv: 32, respawn: 200 },
    { id: 'hydra', x: 14, z: 164, lv: 34, respawn: 240 },
    { id: 'lich', x: 0, z: 214, lv: 42, respawn: 300 },
    { id: 'bigworm', x: 92, z: 12, lv: 32, respawn: 240 },
    { id: 'mspider', x: -72, z: 24, lv: 48, respawn: 300 },
    { id: 'thor', x: -98, z: -26, lv: 50, respawn: 320 },
    { id: 'cerberus', x: -100, z: 24, lv: 52, respawn: 320 },
    { id: 'lavacrab', x: 60, z: 84, lv: 36, respawn: 260 },
    { id: 'firespider', x: 100, z: 72, lv: 38, respawn: 260 },
    { id: 'tortoise', x: 84, z: 100, lv: 42, respawn: 300 },
    { id: 'amm', x: 96, z: 128, lv: 46, respawn: 300 },
    { id: 'isopod', x: 58, z: 150, lv: 48, respawn: 300 },
    { id: 'dknight', x: 86, z: 160, lv: 50, respawn: 340 },
    { id: 'nautilus', x: -64, z: 74, lv: 48, respawn: 300 },
    { id: 'rjelly', x: -100, z: 60, lv: 50, respawn: 320 },
    { id: 'angler', x: -86, z: 100, lv: 52, respawn: 340 },
    { id: 'golem', x: -92, z: 146, lv: 56, respawn: 360 },    // 第 84 輪：遠古遺跡西邊石磚廣場
    { id: 'cwhale', x: -63, z: 150, lv: 58, respawn: 380 },   // 第 84 輪：遠古遺跡東邊淺水遺跡
  ],
  max: 14,                // 同時最多幾隻怪
  every: 1.2,             // 幾秒補一隻
  pathX: z => -2 + Math.sin(z / 9) * 7,   // 森林小路（樹不會長在路上）
};
// ── 冒險者公會：懸賞任務（打完當場領獎）、雇用夥伴 ───────────────────────
// kind kill：打倒 need 隻 mob；boss：打倒那隻王
D.BOUNTY_MAX = 3;          // 同時最多接幾個
D.BOUNTIES = [
  { id: 'b_slime',   mob: 'slime',   need: 15, gold: 120,  xp: 60 },
  { id: 'b_shroom',  mob: 'shroom',  need: 12, gold: 150,  xp: 70 },
  { id: 'b_goblin',  mob: 'goblin',  need: 12, gold: 220,  xp: 100, cans: 3 },
  { id: 'b_crow',    mob: 'crow',    need: 12, gold: 320,  xp: 150 },
  { id: 'b_wolf',    mob: 'wolf',    need: 15, gold: 450,  xp: 220 },
  { id: 'b_ghost',   mob: 'ghost',   need: 12, gold: 500,  xp: 240 },
  { id: 'b_treant',  mob: 'treant',  need: 6,  gold: 700,  xp: 320 },
  { id: 'b_catcher', mob: 'catcher', need: 6,  gold: 800,  xp: 360, cans: 10 },
  { id: 'b_frog',    mob: 'frog',    need: 15, gold: 950,  xp: 420 },
  { id: 'b_croc',    mob: 'croc',    need: 8,  gold: 1100, xp: 480 },
  { id: 'b_bog',     mob: 'bog',     need: 8,  gold: 1200, xp: 500 },
  { id: 'k_witch',   mob: 'witch',   need: 1,  gold: 1500, xp: 600, cans: 15, boss: true },
  { id: 'k_frogking',mob: 'frogking',need: 1,  gold: 2000, xp: 800, cans: 20, boss: true },
  { id: 'k_hydra',   mob: 'hydra',   need: 1,  gold: 2600, xp: 1000, cans: 25, boss: true },
  { id: 'b_worm',    mob: 'worm',    need: 12, gold: 600,  xp: 260 },
  { id: 'b_antlion', mob: 'antlion', need: 12, gold: 650,  xp: 280, cans: 5 },
  { id: 'b_zombie',  mob: 'zombie',  need: 15, gold: 1400, xp: 600 },
  { id: 'b_skeleton',mob: 'skeleton',need: 15, gold: 1500, xp: 650 },
  { id: 'b_drone',   mob: 'drone',   need: 12, gold: 2000, xp: 800 },
  { id: 'b_robot',   mob: 'robot',   need: 10, gold: 2400, xp: 900, cans: 15 },
  { id: 'k_bigworm', mob: 'bigworm', need: 1,  gold: 2200, xp: 900, cans: 20, boss: true },
  { id: 'k_lich',    mob: 'lich',    need: 1,  gold: 3500, xp: 1400, cans: 30, boss: true },
  { id: 'k_thor',    mob: 'thor',    need: 1,  gold: 5000, xp: 2000, cans: 40, boss: true },
  { id: 'b_magma',   mob: 'magma',   need: 12, gold: 1300, xp: 520 },
  { id: 'b_imp',     mob: 'imp',     need: 12, gold: 1400, xp: 560, cans: 8 },
  { id: 'k_tortoise',mob: 'tortoise',need: 1,  gold: 3800, xp: 1500, cans: 30, boss: true },
];
// ── 第 26 輪：Boss 卡（打倒世界王第一次會掉）：圖鑑＋特效（下地牢每層三選一、騎馬衝鋒直接選三張）──
// eff：atkP 攻擊%、defP 防禦%、hpP 體力%、crit 暴擊率、critDmg 暴擊傷害、aspd 攻速、leech 吸血、cdr 技能冷卻 -%；v＝1 級數值，每升 1 級 +50%
D.CARDS = {
  witch:    { eff: 'cdr',     v: 10, skill: '從遠方丟出紫色魔法彈，打得又痛又準。' },
  frogking: { eff: 'hpP',     v: 12, skill: '大舌頭一甩就讓你中毒，肚子大到很難打穿。' },
  hydra:    { eff: 'atkP',    v: 12, skill: '三顆頭輪流吐出綠色毒液，射程很遠。' },
  lich:     { eff: 'leech',   v: 6,  skill: '不停從地底召喚殭屍和骷髏，冰藍色的魔法會一直追著你。' },
  bigworm:  { eff: 'defP',    v: 15, skill: '從沙子裡鑽出來大口咬人，皮厚到刀槍不入。' },
  thor:     { eff: 'critDmg', v: 30, skill: '雙肩的巨砲從很遠的地方轟炸，裝甲超級厚。' },
  mspider:  { eff: 'crit',    v: 8,  skill: '紅色複眼鎖定目標，八隻腳衝過來咬出電擊毒液。' },
  cerberus: { eff: 'aspd',    v: 15, skill: '三顆頭輪流狂咬，速度快到看不清楚。' },
  lavacrab: { eff: 'blk',     v: 19, step: 2, skill: '兩隻熔岩大鉗子夾起來超痛，碰到牠的殼還會被燙傷（反彈傷害）。' },
  firespider:{ eff: 'critDmg', v: 25, skill: '從遠方噴出火焰蛛絲，被打中會一直燒（中毒）。' },
  tortoise: { eff: 'thorns',  v: 25, step: 23.75, // 第 55 輪：最高 +120%
              skill: '背著一整座小火山，防禦高到不可思議，近戰打牠會被反彈一部分傷害回去。' }, // 第 47 輪
};
D.CARD_EFF = { atkP: '攻擊 +{v}%', defP: '防禦 +{v}%', hpP: '體力 +{v}%', crit: '暴擊率 +{v}%', critDmg: '暴擊傷害 +{v}%', aspd: '攻速 +{v}%', leech: '吸血 +{v}%', cdr: '技能冷卻 -{v}%', thorns: '反彈傷害 +{v}%', blk: '格擋率 +{v}%', dodge: '閃避 +{v}%', regen: '每秒回復 {v}% 最大體力', skillDmg: '技能傷害 +{v}%' };
// 第 55 輪：同類效果排在一起（教堂選卡）
D.CARD_EFF_ORDER = ['atkP', 'skillDmg', 'critDmg', 'crit', 'aspd', 'cdr', 'hpP', 'defP', 'blk', 'dodge', 'thorns', 'leech', 'regen'];
// 第 55 輪：刪除貓狗拼圖退罐罐（越貴、越好的貓狗退越多；一定比收養便宜）
D.PET_REFUND = sp => Math.max(1, Math.floor(D.PETS[sp].price / 20));
D.CARD_MAX = 5;
D.cardVal = (id, lv) => {
  const card = D.CARDS[id];
  const upgrades = Math.max(0, Math.min(D.CARD_MAX, lv || 1) - 1);
  return card.step == null ? Math.round(card.v * (1 + 0.5 * upgrades))
    : Math.round((card.v + card.step * upgrades) * 10) / 10;
};
D.cardUpCost = lv => 1200 * lv;          // 強化到下一級要的金幣（到沙丘找神槍手威斯特）
// ── 第 26 輪：教堂地牢（修女帶你下去）：每層一隻王，越下面越強；打完可以繼續往下或撤退 ──
// 第 27 輪：世界上的王死掉會噴出寶箱（走過去打開）：罐罐＋金幣，跟王的等級有關
D.bossChest = lv => ({ cans: Math.round(20 + lv * 1.5), gold: Math.round(150 + lv * 25) });
D.CHEST_LIFE = 180;       // 噴出來的寶箱幾秒後消失
// 第 27 輪：大世界的王第一次打倒會掉傳說裝備 [種類, id]
D.GEAR_DROPS = { thor: ['lance', 'longinus'], mspider: ['sword', 'chain'], cerberus: ['horse', 'zhuahuang'], lich: ['shield', 'davinci'] };
// 第 129 輪：大世界王被 3 秒內秒殺，下次復活加強一階（幅度同地牢每往下一層：等級 +3；體力、攻擊照地牢倍率 ×1.5），存 S.bossUp[id]
D.BOSS_UP = { secs: 3, lv: 3, hp: 1.5, atk: 1.5 };
D.DUNGEON = {
  openingCardFloor: 20, openingCardLimit: 7,
  room: { x0: -14, x1: 14, z0: -102, z1: -76 },     // 地牢房間（在地圖外面，傳送過去）
  bosses: ['treant', 'catcher', 'witch', 'croc', 'frogking', 'bigworm', 'hydra', 'lavacrab', 'firespider', 'lich', 'tortoise', 'mspider', 'thor', 'cerberus', 'amm', 'nautilus', 'isopod', 'rjelly', 'dknight', 'angler'],
  lv: f => 2 + f * 3,
  hpMul: f => (f <= 6 ? 1.6 : 1.4) * 1.5,      // 第 37 輪：地牢王再強 1.5 倍（攻擊也 ×1.5，見 dungeon.js）
  atkMul: 1.5,
  gold: f => Math.round((160 + 180 * f) * 1.5), // 第 37 輪：獎勵 +50%
  xp: f => Math.round((60 + 90 * f) * 1.5),
  cans: f => Math.round((2 + 3 * f) * 1.5),
  minions: f => Math.min(10, 3 + Math.floor(f / 2)),   // 第 27 輪：每層王身邊有很多小怪
  minionPool: ['slime', 'goblin', 'wolf', 'ghost', 'skeleton', 'zombie', 'antlion', 'magma', 'imp', 'robot', 'drone', 'rspider', 'puffer', 'octo', 'yukionna'],
};
// 沙丘的神槍手威斯特：每小時可以要一次罐罐；打倒沙漠大沙蟲之後再找他，可以強化 Boss 卡
D.WES_CANS = 10;
D.WES_CD = 3600;
// 夥伴：也是騎士（人頭、沒有頭盔），等級跟你一樣、能力是你的 70%（第 37 輪：攻擊 60%、防禦 100%、體力 200%）；技能 6 個體系選 1 個開啟，技能點跟你一樣多
D.MATE_PRICE = 1500;
D.MATE_RATIO = 0.7;         // 其他能力（攻速）
D.MATE_MUL = { atk: 0.6, def: 1, hp: 2 };   // 第 37 輪：攻擊 60%、防禦 100%、體力 200%
D.MATE_ACT = 3;            // 夥伴最多放幾個主動技能（自選）
D.MATE_RANGE = 9;          // 只會在主角這個範圍內移動
D.MATE_REVIVE = 15;        // 倒下幾秒後回來
D.MATE_SKINS = ['#f6d2b0', '#eec39a', '#d9a066', '#a86b3c'];
D.MATE_HAIRS = ['#3e2723', '#6d4c41', '#c46a1d', '#ffd54f', '#e0e0e0', '#ef5da8', '#5c6bc0'];
D.MATE_DEFAULT = { hat: '', name: '', gender: 'f', skin: '#f6d2b0', hairCol: '#6d4c41', tabard: '#7bd389', plume: '#2bb3a3', cape: '#2bb3a3', armor: '', logo: 'paw', logoCol: '#fbe8c0', tree: 'sun', skills: {} };
// 比武大會門口的光頭小孩 EGG（彩蛋：向《冰與火之歌》的鄧克與伊戈致敬）
D.EGG_LINES = [
  '我叫 EGG。不是因為我的頭像蛋……好啦，可能有一點。',
  '我的頭是剃的，不是禿！比武大會這麼熱，剃光比較涼快。',
  '笨蛋{name}爵士，你的腦袋硬得像城牆一樣！',
  '讓我當你的侍從吧！我會幫你擦盔甲、餵馬……還有幫盔甲裡的貓狗梳毛。',
  '真正的騎士要保護弱小的人。弱小的貓也算。',
  '騎士要勇敢、要正直、要守護別人。可是沒有人規定盔甲裡不能有狗。',
  '長槍出手要快、馬要跑得快，衝鋒才撞得大力！這是我在馬廄偷聽到的。',
  '我其實有一個很長很長的名字，可是你叫我 EGG 就好。',
  '我認得好多家族的紋章喔，可是你胸口那個肉球，我真的沒看過。',
  '輸了也沒關係，連最高大的騎士也會從馬上摔下來。重點是再爬上去。',
  '你的盔甲剛剛……是不是打了一個噴嚏？',
  '等我長大，也要穿一副塞滿貓的盔甲。',
];
// 沙丘的神槍手威斯特（對話）
D.WES_LINES = [
  '我叫威斯特，跟我的老馬在這片沙丘流浪好多年了。',
  '城裡太吵了，這裡只有風聲和沙蟲打呼的聲音。',
  '看到遠處那隻大沙蟲了嗎？牠吞了我三頂帽子。',
  '流浪的人沒什麼錢，不過罐罐倒是撿了不少。拿去吧，給盔甲裡的小傢伙們。',
  '槍法？我只打罐頭，從來不打貓狗。',
];
// 第 27 輪：威斯特旁邊的兩位保險員（向《槍神 Trigun》致敬，台詞是自己寫的）
D.MERYL_LINES = [
  '我是伯恩利保險公司的梅樂蒂。我們負責調查「人形龍捲風」造成的損失……你有看到一個穿紅大衣的人嗎？',
  '威斯特先生每次經過，城市就會少一棟樓。我的報告書已經寫到第三本了。',
  '你的盔甲……剛剛是不是動了一下？不不不，我不負責理賠貓狗造成的損失。',
  '保險員的守則：冷靜、記錄、然後在對方把房子打爛之前躲好。',
  '我身上帶了很多把小手槍。這是為了……呃，填寫報告的時候比較有安全感。',
];
D.MILLY_LINES = [
  '我是米朵！學姊說我要負責扛大傢伙，所以我扛了這把超大的釘槍！',
  '學姊學姊，我們今天晚餐可以吃布丁嗎？大大的那種！',
  '威斯特先生其實是好人喔！他只是……很容易被捲進麻煩裡。',
  '這片沙漠好熱喔～你的盔甲裡面的小貓咪有喝水嗎？',
  '我的家人有好多好多個兄弟姊妹，所以我最會照顧小動物了！',
];
// 第 27 輪：火山旁邊的保羅（穿著蒸餾服的沙漠少年，向《沙丘》致敬，台詞是自己寫的）
D.PAUL_LINES = [
  '在這片沙漠裡，水比金子還珍貴。我身上這套蒸餾服，連一滴汗都不會浪費。',
  '恐懼會一點一點吃掉你的勇氣。面對它、讓它過去，最後留下來的只有你自己。',
  '走路的時候不要有節奏。沙蟲聽得到。',
  '香料……不對，這裡只有罐罐。不過盔甲裡的貓狗好像覺得罐罐比香料還珍貴。',
  '我夢到過你。夢裡有一副會喵喵叫的盔甲，在火山前面跟一隻巨龜打架。',
  '沙漠會考驗每一個人。能活下來的，才有資格騎上沙蟲。',
];
D.NUN_LINES = [
  '願光明保佑你和盔甲裡的孩子們。',
  '教堂底下有一座很深的地牢，越往下，住著越可怕的東西。',
  '每打倒一層的守護者，教會就會給你一點獎勵。累了就上來休息吧。',
];
D.STRAY_MAX = 3;          // 村子裡同時最多幾隻流浪貓狗
D.STRAY_EVERY = 45;       // 幾秒冒出一隻
D.ADOPT_MUL = 0.6;        // 收養價格＝貓狗價格 × 這個

// ── 浪浪動物之家（客製認養）──────────────────────────────────────────
// 品種：style 是畫法（耳朵、臉、尾巴、眼睛），coat/pat 是預設毛色和花紋，price 是基本認養費
D.BREEDS = {
  cat: {
    mix:     { n: '米克斯',     price: 40,  coat: 'grey',    pat: 'tabby',  style: { ear: 'cat', face: 'tabby', tail: 'cat' } },
    orange:  { n: '橘貓',       price: 60,  coat: 'orange',  pat: 'tabby',  style: { ear: 'cat', face: 'tabby', tail: 'cat' } },
    tabby:   { n: '虎斑貓',     price: 70,  coat: 'mocha',   pat: 'tabby',  style: { ear: 'cat', face: 'tabby', tail: 'cat' } },
    calico:  { n: '三花貓',     price: 80,  coat: 'calico',  pat: 'calico', style: { ear: 'cat', face: 'calico', tail: 'cat' } },
    black:   { n: '黑貓',       price: 70,  coat: 'black',   pat: 'plain',  style: { ear: 'cat', face: 'plain', tail: 'cat', eye: '#ffd54f' } },
    siam:    { n: '暹羅貓',     price: 90,  coat: 'siam',    pat: 'point',  style: { ear: 'cat', face: 'point', tail: 'cat', eye: '#5ab0ff' } },
    british: { n: '英國短毛貓', price: 100, coat: 'blue',    pat: 'plain',  style: { ear: 'cat', face: 'plain', tail: 'cat', eye: '#ffa726' } },
    persian: { n: '波斯貓',     price: 110, coat: 'white',   pat: 'plain',  style: { ear: 'cat', face: 'plain', tail: 'fluff' } },
    ragdoll: { n: '布偶貓',     price: 120, coat: 'cream',   pat: 'point',  style: { ear: 'cat', face: 'point', tail: 'fluff', eye: '#5ab0ff' } },
  },
  dog: {
    mix:     { n: '台灣土狗',   price: 40,  coat: 'black',   pat: 'tux',    style: { ear: 'dog', face: 'plain', tail: 'curl' } },
    shiba:   { n: '柴犬',       price: 80,  coat: 'tan',     pat: 'tux',    style: { ear: 'dog', face: 'shiba', tail: 'curl', tip: true } },
    jack:    { n: '傑克羅素㹴', price: 90,  coat: 'whiteTan',pat: 'patch',  style: { ear: 'flop', face: 'jack', tail: 'stub' } },
    dachs:   { n: '臘腸狗',     price: 80,  coat: 'brown',   pat: 'plain',  style: { ear: 'flop', face: 'plain', tail: 'thin' } },
    pug:     { n: '巴哥',       price: 80,  coat: 'fawn',    pat: 'plain',  style: { ear: 'flop', face: 'pug', tail: 'curl' } },
    corgi:   { n: '柯基',       price: 100, coat: 'corgi',   pat: 'tux',    style: { ear: 'dog', face: 'shiba', tail: 'stub' } },
    husky:   { n: '哈士奇',     price: 110, coat: 'silver',  pat: 'tux',    style: { ear: 'dog', face: 'husky', tail: 'curl', tip: true, eye: '#5ab0ff' } },
    poodle:  { n: '貴賓狗',     price: 110, coat: 'apricot', pat: 'plain',  style: { ear: 'flop', face: 'plain', tail: 'fluff' } },
    golden:  { n: '黃金獵犬',   price: 120, coat: 'gold',    pat: 'plain',  style: { ear: 'flop', face: 'plain', tail: 'feather', tip: true } },
    pyr:     { n: '大白熊犬',   price: 150, coat: 'white',   pat: 'plain',  style: { ear: 'flop', face: 'plain', tail: 'feather' } },
  },
};
// 姿勢版型（格子形狀）；格子越多越貴、能力總和越高
D.POSES = [
  { id: 'dot',     n: '縮成一顆',   shape: ['H'] },
  { id: 'curl',    n: '捲成長條',   shape: ['HT'] },
  { id: 'sit',     n: '圓滾滾坐著', shape: ['H', 'L'] },
  { id: 'stand',   n: '直挺挺站著', shape: ['H', 'B', 'L'] },
  { id: 'loaf',    n: '麵包',       shape: ['HB', 'LT'] },
  { id: 'long',    n: '長長一條',   shape: ['TBBH'] },
  { id: 'L',       n: 'L 形伸懶腰', shape: ['H.', 'B.', 'LT'] },
  { id: 'T',       n: 'T 字短腿',   shape: ['TBH', '.L.'] },
  { id: 'Z',       n: 'Z 字扭扭',   shape: ['HB.', '.LT'] },
  { id: 'S',       n: 'S 字鬧脾氣', shape: ['.BH', 'TL.'] },
  { id: 'flat',    n: '攤平',       shape: ['H.T', 'BBL'] },
  { id: 'big',     n: '乖乖坐好（大隻）', shape: ['BH', 'BB', 'TL'] },
  { id: 'stretch', n: '整隻伸展',   shape: ['H...', 'LBBT'] },
  { id: 'huge',    n: '大隻站立',   shape: ['TBH', 'LBL'] },
];
// 毛色：fur 主色、dark 深色（耳朵、斑紋）、belly 肚子
D.COATS = {
  orange:  { n: '橘色',     fur: '#ffab40', dark: '#e65100', belly: '#ffe0b2' },
  cream:   { n: '奶油',     fur: '#fff3e0', dark: '#a1887f', belly: '#ffffff' },
  white:   { n: '白色',     fur: '#fafafa', dark: '#d7ccc8', belly: '#ffffff' },
  black:   { n: '黑色',     fur: '#37343f', dark: '#1d1b22', belly: '#e9e4dc' },
  grey:    { n: '灰色',     fur: '#9aa3ad', dark: '#545b66', belly: '#e3e7eb' },
  blue:    { n: '藍灰',     fur: '#8796a8', dark: '#5b6878', belly: '#c9d2dc' },
  mocha:   { n: '奶茶',     fur: '#a1887f', dark: '#5d4037', belly: '#d7ccc8' },
  brown:   { n: '咖啡',     fur: '#8d5524', dark: '#4e2a0e', belly: '#c58c5c' },
  tan:     { n: '赤柴色',   fur: '#f0a04b', dark: '#c46a1d', belly: '#fff5e6' },
  corgi:   { n: '焦糖',     fur: '#f4a259', dark: '#c9752d', belly: '#ffffff' },
  gold:    { n: '金色',     fur: '#f6c453', dark: '#d89a2b', belly: '#fde7a8' },
  apricot: { n: '杏色',     fur: '#f3c69b', dark: '#c98a55', belly: '#fbe6cf' },
  fawn:    { n: '淺褐',     fur: '#e8c999', dark: '#4e342e', belly: '#f3dcb5' },
  silver:  { n: '銀灰',     fur: '#cfd8dc', dark: '#546e7a', belly: '#ffffff' },
  siam:    { n: '海豹色',   fur: '#f5e6cc', dark: '#6d4c41', belly: '#fffaf0' },
  calico:  { n: '三花',     fur: '#ffffff', dark: '#ff9800', belly: '#ffffff' },
  whiteTan:{ n: '白底褐斑', fur: '#fafafa', dark: '#b5652b', belly: '#ffffff' },
  pink:    { n: '粉紅（染的）', fur: '#ffc1d6', dark: '#e57ba0', belly: '#fff0f5' },
};
// 花紋
D.PATTERNS = { plain: '純色', tabby: '虎斑條紋', calico: '三花斑', patch: '大塊斑', tux: '白肚子', point: '重點色（深色腳和尾巴）' };
D.ADOPT_CELL = 15;           // 每多一格認養費 +15
D.CUSTOM_STAT_FEE = 600;     // 自訂能力值：基本加價
D.CUSTOM_STAT_CELL = 150;    //   每一格再加
D.statBudget = cells => 2 + 2.4 * cells;          // 能力總和的基準
D.CUSTOM_MAX = 1.2;
D.CUSTOM_MECH_FEE = 3500;    // 訂製特效（D.MECH 的特殊機制）：很貴的加價（換算罐罐 ÷10）          // 自訂能力值最多可以到基準的幾倍
D.NAME_MAX = 10;

// ── 騎士紙娃娃 ───────────────────────────────────────────────────────
D.DOLL_DEFAULT = { armor: '', tabard: '#3366c0', logo: 'sun', logoCol: '#fbe8c0', plume: '#e03a5c', cape: '#e03a5c', hat: '' };
D.DOLL_COLORS = ['#e03a5c', '#ff8a3d', '#ffd54f', '#7bd389', '#2bb3a3', '#3366c0', '#7a5cff', '#ff7eb6', '#fafafa', '#9aa3ad', '#37343f', '#8d5524'];
D.ARMOR_COLORS = ['', '#c0c6cd', '#ffd36b', '#e8a87c', '#9fd3ff', '#b39ddb', '#ffb3c6', '#a5d6a7', '#5c6470', '#2b2b34'];
D.LOGOS = { sun: '太陽紋', paw: '肉球', heart: '愛心', star: '星星', crown: '皇冠', fish: '小魚乾', bone: '骨頭', none: '不要' };
D.HATS = {
  cat:   { n: '貓耳',     price: 120 },
  dog:   { n: '狗狗耳',   price: 120 },
  fox:   { n: '狐狸耳',   price: 160 },
  bunny: { n: '兔耳',     price: 160 },
  ram:   { n: '羊角',     price: 220 },
  devil: { n: '惡魔角',   price: 260 },
  halo:  { n: '天使環',   price: 300 },
  frog:  { n: '大眼蛙頭罩', price: 280 },
  bull:  { n: '巨大血牛角', price: 380 },
  lich:  { n: '巫妖皇冠', price: 450 },
  catHead: { n: '可愛貓貓頭', price: 180 },
  dogHead: { n: '可愛狗狗頭', price: 180 },
  foxHead: { n: '可愛狐狸頭', price: 220 },
  berserker: { n: '狂戰士牛角', price: 420 },
  doubleHalo: { n: '雙圈天使環', price: 450 },
  skullCrown: { n: '骷髏皇冠頭飾', price: 500 },
  longDevil: { n: '超長惡魔角', price: 480 },
  cloudHat: { n: '雲朵頭飾', price: 350 },
  goldLaurel: { n: '黃金桂冠', price: 450 },
};

// ══ 第 37 輪 ════════════════════════════════════════════════════════
// 新怪物：冰雪遺跡（火山南邊）、陸生珊瑚礁（城市遺跡南邊）
//   chill＝命中讓對方緩速（比例）、blindHit＝命中讓對方致盲%、sumN/sumMax/sumCd＝一次召喚幾隻、最多幾隻、幾秒一次
Object.assign(D.MOBS, {
  yukionna: { n: '雪女',             hp: 230, atk: 38, def: 16, spd: 4,   range: 5.5, gap: 1.4, h: 1.7, ranged: '#b3e5fc', chill: 0.25, dodge: 12 },
  pjelly:   { n: '飄毒水母',         hp: 200, atk: 34, def: 10, spd: 3.5, range: 1.5, gap: 1.2, h: 1.3, fly: true, poison: 0.15 },
  iceturtle:{ n: '冰烏龜',           hp: 520, atk: 32, def: 40, spd: 2,   range: 1.5, gap: 1.6, h: 1.1, thorns: 8, chill: 0.2 },
  puffer:   { n: '愛穿羽絨外套的變種人', hp: 380, atk: 42, def: 22, spd: 4.5, range: 1.5, gap: 1.1, h: 1.8, rescue: 0.08 },
  amm:      { n: '冰原大菊石',       hp: 2200, atk: 58, def: 50, spd: 2.4, range: 6, gap: 1.5, h: 3.2, ranged: '#80deea', boss: true, chill: 0.3 },
  isopod:   { n: '寒帶大王具足蟲',   hp: 2600, atk: 62, def: 60, spd: 3.6, range: 2.6, gap: 1.2, h: 2.6, boss: true, thorns: 12 },
  dknight:  { n: '死亡騎士',         hp: 2400, atk: 70, def: 45, spd: 3.8, range: 2.6, gap: 1.1, h: 3.6, boss: true, summon: ['skeleton'], sumN: 12, sumMax: 12, sumCd: 15 },
  octo:     { n: '章魚怪',           hp: 300, atk: 40, def: 16, spd: 4,   range: 1.6, gap: 1.2, h: 1.3, blindHit: 25 },
  ammo:     { n: '菊石怪',           hp: 420, atk: 36, def: 34, spd: 2.6, range: 1.5, gap: 1.5, h: 1.1 },
  urchin:   { n: '刺刺海膽',         hp: 260, atk: 34, def: 26, spd: 2.2, range: 1.4, gap: 1.4, h: 0.9, thorns: 15, poison: 0.1 },
  crabby:   { n: '寄居蟹',           hp: 340, atk: 38, def: 30, spd: 3.5, range: 1.5, gap: 1.2, h: 1.1, rescue: 0.08 },
  nautilus: { n: '巨大鸚鵡螺',       hp: 2600, atk: 60, def: 55, spd: 2.6, range: 6.5, gap: 1.4, h: 3, ranged: '#4dd0e1', boss: true },
  rjelly:   { n: '巨大彩色水母',     hp: 2300, atk: 64, def: 30, spd: 3, range: 3, gap: 1.0, h: 3.6, fly: true, boss: true, poison: 0.2 },
  angler:   { n: '巨大安康魚',       hp: 2800, atk: 72, def: 42, spd: 3.4, range: 2.8, gap: 1.3, h: 3, boss: true, blindHit: 30 },
  // 第 84 輪：遠古遺跡（Lv 52～60）
  rknight:  { n: '流浪騎士',         hp: 520, atk: 46, def: 36, spd: 3.8, range: 1.7, gap: 1.1, h: 1.9, dodge: 10 },
  mosquito: { n: '巨大蚊子',         hp: 260, atk: 42, def: 12, spd: 5.4, range: 1.4, gap: 0.9, h: 1.4, fly: true, poison: 0.12, dodge: 15 },
  maneater: { n: '食人花',           hp: 480, atk: 50, def: 26, spd: 0,   range: 7.5, gap: 1.6, h: 2, ranged: '#9ccc65', poison: 0.12 }, // 長在地上不會動、遠程吐酸液
  miniammo: { n: '小菊石',           hp: 110, atk: 18, def: 12, spd: 3,   range: 6,   gap: 1.8, h: 0.8, ranged: '#ce93d8' },          // 腐化鯨魚叫出來的
  golem:    { n: '巨型石雕魔像',     hp: 3400, atk: 80, def: 66, spd: 2.4, range: 3,   gap: 1.5, h: 3.2, boss: true, thorns: 8, axeSk: { cd: 8, n: 6, mul: 1.5, r: 3, range: 16 } }, // 丟飛斧：一次 6 把、落地範圍 3 公尺
  cwhale:   { n: '巨大腐化鯨魚',     hp: 3800, atk: 74, def: 58, spd: 2.2, range: 3.2, gap: 1.6, h: 2.4, fly: true, boss: true, poison: 0.15, summon: ['miniammo'], sumN: 35, sumMax: 35, sumCd: 22, sumTxt: '召喚小菊石 ×{n}！' }, // 一次叫 35 隻小菊石
});
// 第 66 輪：任務道具（騎士 → 📦 任務道具）。格式：id: { n: '名字', icon: '🗝', desc: '說明' }；玩家擁有的數量存在 S.qitems[id]
//   第 73 輪：lore＝點道具跳出的講解
// 第 129 輪：凱莫堡被困的三個學生（城堡裡的 Boss 房）→ 打倒 Boss 道謝、逃到廣場跟校長會合；三個都救出來後找老米或傑克特拿畢業證書
D.KC_STUDENTS = [
  { k: 'kcDandy', n: '丹笛', icon: '🪕', boss: 'kcSuccubusQueen', at: [43, -1314.5], plaza: [-6.2, 7.6],
    thanks: ['呼……那個魅魔皇后一直叫我唱情歌給她聽，我的嗓子都快啞了！', '謝謝你！我叫丹笛，凱莫堡學院的吟遊詩人。這段冒險我一定要寫成一首歌！', '我先逃出去找校長了，廣場見！'],
    plaza_: ['我正在寫一首叫〈騎士與魅魔皇后〉的歌，副歌是你的名字喔！'] },
  { k: 'kcBenifa', n: '貝妮法', icon: '🖤', boss: 'kcMountedDarkMage', at: [43, -1294.5], plaza: [0, 9.6], // 第 130 輪：跟露絲交換站位
    thanks: ['……哼，被那個騎馬的暗黑法師用咒語綁住，真是丟臉。', '我是貝妮法，學院的女巫師。這次算我欠你一次。', '我自己走得出去。廣場上見，別讓我等太久。'],
    plaza_: ['召喚陣是學生畫的，但咒文寫得太差了，才會叫出那一大堆東西。……回頭我得好好上一課。'] },
  { k: 'kcRuth', n: '露絲', icon: '💙', boss: 'kcGhoulKing', at: [4.5, -1314.5], plaza: [6.2, 7.6], // 第 130 輪：跟貝妮法交換站位
    thanks: ['食屍鬼王終於倒下了……我的治療魔法都快用完了。', '謝謝你！我是露絲，學院的女巫師。你受傷了嗎？我幫你看看。', '我先去廣場找校長，大家一定都很擔心！'],
    plaza_: ['城堡裡還有好多怪物，進去之前記得來找我，我會幫你祈禱的。'] },
];
D.KC_DIPLOMA_TALK = ['三個學生都平安回來了！騎士，真的太感謝你了。', '這是學院的「貓狗學校畢業證書」——你已經比那些翹課的學生還要優秀了。', '拿著它，去把可愛的貓狗們訓練成社會的好公民吧！'];
// 第 130 輪：狼嚎雪松林右下角的幽暗湖泊 → 新鸚鵡螺號下潛打克蘇魯古神 → 魅魔（學生）→ 畢業證書換「魅魔召喚笛」
D.CTHULHU = {
  hp: 200000,
  quest: ['三個學生都回來了，幹得好。不過……事情還沒完。', '最近狼嚎雪松林那邊怪事頻繁：漁夫失蹤、湖面冒泡、半夜有人聽到湖底傳來低沉的歌聲。', '我追著線索到了狼嚎雪松林右下角的那座湖——源頭就在湖底。可是那裡太深了，人潛不下去。', '你得找一艘潛水艇，潛到湖底找出搗亂的根源。'],
  noSub: ['……你還沒有潛水艇？', '聽說運河之都右邊的淺灘，沉著一艘古老的潛水艇——鸚鵡螺號。', '要打開它的艙門，得先跟「星際貨運」的人打好關係。星際快遞的船長好像有什麼鑰匙……', '先去找到潛艇吧。'],
  hasSub: ['你已經有新鸚鵡螺號了？太好了。', '去狼嚎雪松林右下角的湖邊，項鏈會告訴你該在哪裡下潛。'],
  again: ['湖底的東西解決之前，狼嚎雪松林都不會安寧。', '狼嚎雪松林右下角的湖，別忘了。'],
  done: ['湖底那個大傢伙……你竟然真的打倒了。', '那個被救出來的女孩在我下面等你，去跟她聊聊吧。'],
  lake0: '湖水黑得像墨，雪落在湖面上卻不會結冰。湖底好像有什麼東西在慢慢呼吸……',
  lakeShake: '你一靠近湖邊，脖子上的貓狗學派項鏈突然劇烈晃動，叮叮噹噹撞個不停！湖面冒出一大串氣泡——下面有東西。',
  lakeNoSub: '你一靠近湖邊，脖子上的貓狗學派項鏈突然劇烈晃動……可是湖太深了，沒有潛水艇根本下不去。',
  lakeDone: '湖面終於平靜下來，雪花安安靜靜地落在水面上。',
  win: ['古神沉入湖底的黑暗中，發出最後一聲低吼。', '一個被觸手纏住的女孩漂了上來——你把她拉進了潛水艇。'],
  succ: ['謝、謝謝你……你剛好在水下救了我！', '我是凱莫堡學院的學生，主修……呃，魅惑學。因為曠課太多，學分不夠，沒辦法畢業。', '心情不好跑去湖邊釣魚，結果就被那個大怪物抓走了，嗚嗚。', '……欸？你身上那個是「貓狗學校畢業證書」？！如果你願意把它給我，我就送你一個禮物！'],
  succNo: ['你沒有畢業證書嗎……那我還是沒辦法畢業啦。', '有的話一定要來找我喔！'],
  succGive: '她開心地抱著證書轉了一圈，把一支粉紅色的笛子塞進你手裡：「這是魅魔召喚笛！想我的時候吹一下，我就會來幫你打架～」話一說完，她就化成一陣粉紅色的煙消失了。',
};
D.QUEST_ITEMS = {
  catMedal: { n: '貓學派項鏈', icon: '🐱', desc: '惡魔獵人傑克特送的銀色項鏈，貓頭的眼睛會在妖怪靠近時微微發亮。「以後有機會，一起去狩獵妖怪。」',
    lore: '一隻可愛的貓頭項鍊。傳說是巫妖獵人學院的學派。貓學派注重臨床藥理，發明很多強化藥劑，幫助獵人晚上開 party 很有精神。' },
  dogMedal: { n: '狗學派項鏈', icon: '🐶', desc: '卡莉送的狗頭項鏈，打倒白龍王的謝禮。',
    lore: '一隻可愛的狗頭項鍊。傳說是巫妖獵人學院的學派。狗學派注重物理科學，發明很多無人機，提供獵人幫助。' },
  // 第 79 輪：比武大會全破的冠軍獎盃（劍術 8 位全贏、騎馬衝鋒 8 位全贏）
  duelCup: { n: '七王國劍術冠軍獎盃', icon: '🏆', desc: '打贏劍術比武全部 8 位對手的證明。',
    lore: '「冬天即將到來」（Winter is Coming）劍術冠軍獎盃。對貓貓狗狗好像沒卵用，也許某天旅行在七大陸可以拿出來炫耀？' },
  joustCup: { n: '騎士風雲錄冠軍獎盃', icon: '🏆', desc: '打贏騎馬衝鋒全部 8 位對手的證明。',
    lore: '「我們要震撼你」（We Will Rock You）騎士風雲錄冠軍獎盃。對貓貓狗狗好像沒卵用，但搞不好哪一天會需要？' },
  hunterProof: { n: '獵人之證', icon: '🏅', desc: '愛嚕嚕貓和獵人送的謝禮，謝謝你們打倒黑龍、搶回火山豬。',
    lore: '好像是其他地區的狩獵執照，不知道跟另外一個地區的「獵人證照」有什麼差別？' },
  tsmcChip: { n: 'TSMC晶片', icon: '💾', desc: '從黑騎士空蕩蕩的盔甲頸部拔下來的晶片。',
    lore: '一顆完整的晶片，上面是上古世紀人類的奈米工藝品。傳說可以提供人體煉成的材料。' },
  nautKey: { n: '鸚鵡螺號鑰匙', icon: '🗝', desc: '星際快遞船長送的鑰匙，謝謝你清理了貨艙。',
    lore: '據說是傳說詩篇《海底兩萬里》的冒險故事：有一艘鸚鵡螺號，以及船長尼莫在深海的冒險故事。不知道有沒有機會遇到鸚鵡螺號？' },
};
D.QUEST_ITEMS.petDiploma = { n: '貓狗學校畢業證書', icon: '📜', desc: '為了訓練可愛的各類寵物學會坐下、握手、去咬他！、量子力學、拓撲學、熱力學……等等技能的教學證書，可以友善地訓練寵物融入社會。',
    lore: '凱莫堡學院校長老米親手頒發的畢業證書。為了訓練可愛的各類寵物學會坐下、握手、去咬他！、量子力學、拓撲學、熱力學……等等技能的教學證書，可以友善地訓練寵物融入社會。證書右下角蓋著貓掌和狗掌的印章。' };
// 第 79 輪：四隻任務 Boss 也有 Boss 卡（★5 最大值：閃避 30%、格擋 30%、暴擊 25%、體力 77%）
Object.assign(D.CARDS, {
  bdragon: { eff: 'dodge', v: 10, step: 5,   skill: '在火山口裡拍著黑色的大翅膀，從遠方吐出紫色毒焰。' },
  bknight: { eff: 'blk',   v: 10, step: 5,   skill: '空蕩蕩的黑盔甲舉著劍和盾，攻擊牠會被反彈傷害，還很會閃。' },
  wdragon: { eff: 'crit',  v: 9,  step: 4,   skill: '白色的龍王吐出冰霜吐息，被打中的人會凍得動作變慢。' },
  tardi:   { eff: 'hpP',   v: 25, step: 13,  skill: '從宇宙漂來的超巨大水熊蟲，皮厚到幾乎打不痛，噴出的光束會讓你看不清楚。' },
});
// 第 129 輪：GPT 新增的運河／鸚鵡螺號 8 王＋凱莫堡 5 王也有 Boss 卡（越後面的王，卡片越強）
Object.assign(D.CARDS, {
  gshark:      { eff: 'aspd',     v: 16, step: 7,    skill: '背上的飛彈箱每 7 秒一口氣射出 5 枚飛彈，還很會閃。' },             // 攻速 +16～44%
  plobster:    { eff: 'defP',     v: 15, step: 10,   skill: '黃金甲殼會反彈傷害，巨大的螯往地上一砸，紅圈裡全部受傷。' },       // 防禦 +15～55%
  soctopus:    { eff: 'regen',    v: 1,  step: 0.25, skill: '噴出墨汁讓你看不清楚，還會叫一群海鱔來幫忙。' },                   // 每秒回復 1～2%
  seaslug:     { eff: 'leech',    v: 7,  step: 3,    skill: '從遠方噴出冰毒霧，被打中會中毒又變慢。' },                         // 吸血 +7～19%
  steamClam:   { eff: 'thorns',   v: 30, step: 25,   skill: '守在鸚鵡螺號門口，殼硬到打不動，還會從遠方噴水砲。' },             // 反彈 +30～130%
  steamCrab:   { eff: 'blk',      v: 12, step: 5,    skill: '蒸氣鉗一夾，紅圈裡全部受傷；碰到牠的殼會被反彈傷害。' },           // 格擋 +12～32%
  steamMantis: { eff: 'critDmg',  v: 35,             skill: '動作快、出拳最痛的蒸氣龐克螳螂蝦，很會閃。' },                     // 暴擊傷害 +35～105%
  deepdread:   { eff: 'atkP',     v: 20, step: 10,   skill: '從傘緣裡爬出一群怪物，蛇群撲咬一次落下 7 個紅圈。' },              // 攻擊 +20～60%
  kcSuccubusQueen:   { eff: 'cdr',      v: 14, step: 5,  skill: '從遠方射出粉紅色魅惑魔法，被打中會看不清楚，身段輕盈很會閃。' }, // 技能冷卻 -14～34%
  kcGhoulKing:       { eff: 'hpP',      v: 20, step: 12, skill: '一口咬下會中毒，近戰打牠還會被反彈傷害。' },                      // 體力 +20～68%
  kcMountedDarkMage: { eff: 'skillDmg', v: 45, step: 22, skill: '騎著黑馬從遠方放出紫色雷電，被打中會凍得動作變慢。' },             // 技能傷害 +45～133%
  kcBullBoneWolf:    { eff: 'crit',     v: 10, step: 4,  skill: '牛骨頭的大狼人，又快又兇，近戰打牠會被反彈大量傷害。' },          // 暴擊率 +10～26%
  kcCthulhuOctopus:  { eff: 'dodge',    v: 11, step: 5,  skill: '從遠方噴出青綠色的深淵魔力，中毒又變慢。' },                       // 閃避 +11～31%
});
D.WORLD_BOSS_HP = 1.65;    // 第 63 輪：大世界的王體力 +65%（不含地牢、比武）
D.BOSS_SCALE = 2;          // 第 37 輪：所有王的體型 ×2
Object.assign(D.CARDS, {
  amm:      { eff: 'cdr',     v: 12, skill: '從殼裡噴出冰霜彈，被打中的人會變慢。' },
  isopod:   { eff: 'dodge',   v: 12, step: 3.25, // 第 55 輪：最高 25%
              skill: '一身超硬的甲殼，碰到牠的刺還會被反彈傷害。' },
  dknight:  { eff: 'skillDmg', v: 40, step: 20, // 第 55 輪：技能傷害 +40～120%
               skill: '舉起黑劍一喊，一次召喚 12 隻骷髏兵。' },
  nautilus: { eff: 'critDmg', v: 30, skill: '在殼裡轉圈，從遠方噴出水砲。' },
  rjelly:   { eff: 'aspd',    v: 18, skill: '飄在空中，七彩的觸手一碰就中毒。' },
  angler:   { eff: 'atkP',    v: 15, skill: '頭上的燈籠一閃就讓你看不清楚，接著一口咬下來。' },
  golem:    { eff: 'skillDmg', v: 40, step: 20, skill: '雙手揮動巨大石斧，還會把石斧丟向遠方，落地的地方一大片都會被砸到。' }, // 第 84 輪：技能傷害 +40～120%
  cwhale:   { eff: 'defP',    v: 10, step: 10, skill: '在淺水遺跡裡游動，一次召喚 35 隻會吐紫色泡泡的小菊石。' },        // 第 84 輪：防禦 +10～50%
});
D.BOUNTIES.push(
  { id: 'b_yuki',    mob: 'yukionna', need: 12, gold: 2600, xp: 950 },
  { id: 'b_puffer',  mob: 'puffer',   need: 12, gold: 2800, xp: 1000, cans: 12 },
  { id: 'k_dknight', mob: 'dknight',  need: 1,  gold: 6000, xp: 2400, cans: 45, boss: true },
  { id: 'b_octo',    mob: 'octo',     need: 12, gold: 3000, xp: 1050 },
  { id: 'b_crabby',  mob: 'crabby',   need: 10, gold: 3200, xp: 1100, cans: 15 },
  { id: 'k_angler',  mob: 'angler',   need: 1,  gold: 7000, xp: 2800, cans: 50, boss: true },
);

// 新的 NPC
Object.assign(D.PLACES, {
  huang:  { n: '皮衣老黃', x: -50, z: -38, npc: [-50, -38], door: [-50, -36.6], small: true, talk: true, h: 1.75, icon: '🧥' },
  felyne: { n: '愛嚕嚕貓', x: 61, z: 47, npc: [61, 47], door: [61, 48.4], small: true, talk: true, h: 1.05, icon: '🐱' },
  hunter: { n: '獵人', x: 58.2, z: 46.6, npc: [58.2, 46.6], door: [58.2, 48], small: true, talk: true, h: 1.8, icon: '🗡' },
  viola:  { n: '星際快遞船長', x: -60, z: 49, npc: [-60, 49], door: [-60, 50.4], small: true, talk: true, h: 1.7, icon: '🚀' },
  vgirl:  { n: 'V', x: -57.4, z: 49.4, npc: [-57.4, 49.4], door: [-57.4, 50.8], small: true, talk: true, h: 1.7, icon: '💾' },
});
// 第 72 輪：惡魔獵人傑克特（黑暗森林深處，小路東邊）：在找養女卡莉；聊完送「貓學派項鏈」、開傳送點
D.PLACES.jakt = { n: '惡魔獵人傑克特', x: 29, z: 102, npc: [29, 102], door: [29, 103.4], small: true, talk: true, h: 1.85, icon: '⚔' };
D.JAKT_TALK = [
  '……別緊張，我不是來找你麻煩的。我叫傑克特，是個惡魔獵人。拿錢辦事，砍的是妖怪。',
  '我在找一個女孩，叫卡莉。灰色頭髮、眼睛是綠色的，劍術是我教的。她是我的養女。',
  '她身上有一股很古老的力量，很多人想抓她。她跑得很快，常常一眨眼就不見，像是穿過了牆壁一樣。',
  '有人說在這片森林裡看到她。我追著腳印走到這裡，腳印就斷了。……這座森林的味道不太對。',
  '你們是穿盔甲的貓狗騎士？哼，我見過更奇怪的。如果你們看到卡莉，告訴她：我在找她。',
  '這個給你。貓學派的項鏈，妖怪靠近的時候它會震動。以後有機會，我們一起去狩獵妖怪。',
];
D.JAKT_LINES = [
  '風向變了。……嗯。',
  '卡莉小時候老是偷拿我的劍去砍雪人。砍得比我還準。',
  '銀劍砍妖怪，鋼劍砍人。你問我為什麼揹兩把？因為世界上兩種都很多。',
  '這片森林底下有東西在睡覺。最好別吵醒它。',
  '項鏈有震動的話，先別衝。觀察、準備、再動手。這就是獵人的做法。',
];
// ══ 第 73 輪：任務 Boss 劇情 ═══════════════════════════════════════════
// 四隻任務 Boss：比大世界所有怪都強（大世界最強的巨大安康魚 Lv52 體力約 10 萬、攻擊約 1670）
//   住在隱藏場地（D.SECRET_SCENES），走近就出現；第一次打倒掉 drop 的裝備，之後 respawn 秒再出現
Object.assign(D.MOBS, {
  bdragon: { n: '黑龍',       hp: 3300, atk: 84, def: 55, spd: 3.8, range: 6,   gap: 1.3, h: 3.4, ranged: '#b388ff', boss: true, quest: true, poison: 0.2 },
  bknight: { n: '黑騎士',     hp: 3100, atk: 90, def: 70, spd: 4.2, range: 2.8, gap: 1.0, h: 3.4, boss: true, quest: true, thorns: 12, dodge: 10 },
  wdragon: { n: '白龍王',     hp: 3800, atk: 86, def: 58, spd: 3.2, range: 5.5, gap: 1.3, h: 3.4, ranged: '#b3e5fc', boss: true, quest: true, chill: 0.35 },
  tardi:   { n: '星際水熊蟲', hp: 3500, atk: 82, def: 80, spd: 3.0, range: 6.5, gap: 1.3, h: 3.0, ranged: '#26e0ff', boss: true, quest: true, blindHit: 20 },
});
D.QUEST_BOSSES = [
  { id: 'bdragon', room: 'crater',      lv: 56, respawn: 360, drop: ['shield', 'blackdragon'] }, // 火山口山脊（點火山貼圖背面）
  { id: 'bknight', room: 'observatory', lv: 56, respawn: 360, drop: ['lance', 'f91'] },          // 台北 101 瞭望台（點 101 塔身）
  { id: 'wdragon', room: 'lab',         lv: 60, respawn: 400, drop: ['sword', 'moonlight'] },    // 水晶實驗室（迷霧沼澤右上角的地洞）
  { id: 'tardi',   room: 'cargo',       lv: 58, respawn: 380, drop: ['horse', 'redhare'] },      // 飛船貨艙（點薇歐拉旁邊的飛船）
];
// 第 128 輪：凱莫堡後側五個 Boss 房交由全域任務 Boss 與 Boss 卡系統載入。
D.QUEST_BOSSES.push(
  { id: 'kcSuccubusQueen', room: 'kaerCastle', spawn: [36, -1320], trigger: 8, lv: 116, respawn: 420, hpMult: 1.45, atkMult: 1.18, defMult: 1.12 },
  { id: 'kcGhoulKing', room: 'kaerCastle', spawn: [12, -1320], trigger: 8, lv: 117, respawn: 420, hpMult: 1.45, atkMult: 1.18, defMult: 1.12 },
  { id: 'kcMountedDarkMage', room: 'kaerCastle', spawn: [36, -1300], trigger: 8, lv: 118, respawn: 420, hpMult: 1.45, atkMult: 1.18, defMult: 1.12 },
  { id: 'kcBullBoneWolf', room: 'kaerCastle', spawn: [12, -1300], trigger: 8, lv: 119, respawn: 420, hpMult: 1.45, atkMult: 1.18, defMult: 1.12 },
  { id: 'kcCthulhuOctopus', room: 'kaerCastle', spawn: [36, -1280], trigger: 8, lv: 120, respawn: 420, hpMult: 1.45, atkMult: 1.18, defMult: 1.12 },
);
// 第 136 輪：任務道具交換鏈（A 換成 B）。已經有 B 的話，A 不會再發、手上的 A 也會自動消失（G.QI.clean，存檔時執行）
//   新增「拿 A 去換 B」的任務，一定要加到這裡
D.QUEST_TRADES = {
  nautKey: 'ammoPack',        // 鸚鵡螺號鑰匙 → 深海彈藥包（黃昏卿）
  hunterProof: 'hunterWhistle', // 獵人之證 → 獵人貓狗笛（八原秋也）
  duelCup: 'dragonFlute',     // 劍術比武冠軍獎盃 → 瓦雷利亞龍笛（EGG）
  joustCup: 'redJacket',      // 騎馬衝鋒冠軍獎盃 → 復興商工 紅外套（修女）
  petDiploma: 'succubusFlute', // 貓狗學校畢業證書 → 魅魔召喚笛（魅魔）
  atlanGem: 'atlanTear',      // 第 137 輪：迷之湖水綠寶石 → 亞特蘭提斯之淚（湖中女神）
};
// 第 136 輪：每個地區的小地圖可以傳回「該地區的村子」（G.MM.townBtn／MM.toTown）
//   新城鎮照這個格式加一筆：rooms＝屬於這個地區的房間（G.SC.roomAt 的名字）、at＝傳送到哪、ok＝什麼時候開放
//   該地區的小地圖在按鈕列放 G.MM.mapActions()
D.TOWN_TP = {
  kaer: { n: '校長位置', icon: '🧙', rooms: () => [...(D.KAER_ROOMS || ['kaer']), 'kaerCastle', 'kaerDeep'], at: () => { const p = D.PLACES.kmMimi; return [p.x, p.z + 1.6]; }, flag: 'kaerTp', ok: S => !!(S.seen?.kaerTp || S.seen?.kmStory) },
  canal: { n: '運河之都噴水池', icon: '⛲', rooms: () => [...D.CANAL_ROOMS, 'nautilusShip', 'abyssShip'], at: () => { const p = D.PLACES.canalMayor; return [p.x, p.z + 2.2]; }, ok: () => true },
};
D.CYBER_EYE = {
  atmGold: 7777,
  atmCooldown: 8 * 60 * 60 * 1000,
  resident: '您好，我是本城市服務機器人。除了本地倖存者的後裔，已經很多年沒有「市民」來訪了。',
  market: '交易所的行情已同步。需要我為您開啟納斯達克股票總覽嗎？',
  squad: [
    '我們機殼99課都是這裡的居民。平常以傭兵團的身分四處流浪，接委託討生活。',
    '我們跟你的隊伍合作過很多次，大家都很喜歡你們。希望下次還有機會一起出任務。',
  ],
};
D.CYBER_TRANSIT = {
  name:'捷運入口', card:'ancientEasyCard',
  locked:'這是古代遺跡。門上有一個讀卡感應器，好像需要某樣東西才能開門。',
  open:'感應器辨識了古代悠遊卡，通往月台的門打開了。要搭到哪一站？',
};
// 第 132 輪：凱莫堡周邊三王（廣場左／右／下的怪物地圖，Lv 介於周邊小怪 96～106 跟城堡五王 116～120 之間）
Object.assign(D.MOBS, {
  kcCorpseSpider: { n: '屍鬼怨靈集成', hp: 8200, atk: 160, def: 58, spd: 3.6, range: 2.4, gap: 1.2, h: 3.8, boss: true, poison: .22,
    summon: ['kcGhoul'], sumN: 30, sumMax: 30, sumCd: 30, sumTxt: '屍堆裡爬出 {n} 隻食屍鬼！' },                                   // 西：一次叫 30 隻食屍鬼
  kcTwinWolf: { n: '雙頭狼人', hp: 8800, atk: 178, def: 60, spd: 5.4, range: 2.2, gap: 1.0, h: 4.1, boss: true, dodge: 12,
    gunSk: { cd: 6, n: 6, range: 12, mul: .55, txt: '左輪連射！' } },                                                                 // 東：鋸子近戰＋左輪槍連射
  kcSkullCrab: { n: '邪靈寄居蟹', hp: 10500, atk: 168, def: 84, spd: 3.0, range: 2.4, gap: 1.3, h: 3.6, boss: true, thorns: 30,
    ringSk: { cd: 8, n: 4, mul: 1.5, r: 2.6, delay: 1.1, txt: '電鋸大鉗！' } },                                                       // 南：很硬、反彈、電鋸砸紅圈
});
D.QUEST_BOSSES.push(
  { id: 'kcCorpseSpider', room: 'kaerWest', spawn: [-75, -1183], trigger: 12, lv: 106, respawn: 360, hpMult: 1.25, atkMult: 1.1, defMult: 1.05 },
  { id: 'kcTwinWolf', room: 'kaerEast', spawn: [126, -1181], trigger: 12, lv: 108, respawn: 360, hpMult: 1.25, atkMult: 1.1, defMult: 1.05 },
  { id: 'kcSkullCrab', room: 'kaerSouth', spawn: [-14, -1088], trigger: 12, lv: 110, respawn: 360, hpMult: 1.25, atkMult: 1.1, defMult: 1.05 },
);
Object.assign(D.CARDS, {
  kcCorpseSpider: { eff: 'leech', v: 6, step: 3, skill: '死人手臂拼成腳的大蜘蛛，一次從屍堆裡叫出 30 隻食屍鬼，被抓到會中毒。' }, // 吸血 +6～18%
  kcTwinWolf:     { eff: 'aspd', v: 14, step: 6, skill: '兩顆狼頭的狼人，一手揮鋸子、一手拿左輪槍連射，很會閃。' },             // 攻速 +14～38%
  kcSkullCrab:    { eff: 'defP', v: 14, step: 9, skill: '背著大骷髏頭當殼，電鋸大鉗砸出紅圈，近戰打牠會被反彈傷害。' },       // 防禦 +14～50%
});
// 第 74 輪：第一次打倒黑騎士 → 盔甲裡是空的，頸部鑲著一片晶片 → 拔下來得到「TSMC晶片」
D.BKNIGHT_CHIP = ['黑騎士的盔甲「哐啷」一聲倒在地上……', '你掀開頭盔往裡面看——盔甲裡面是空的，什麼人都沒有。', '只有在頸部的位置，鑲嵌著一片還在微微發光的晶片。'];
// 愛嚕嚕貓的委託（跟愛嚕嚕貓聊完送貓之後，再找她）：火山豬被黑龍抓走了；入口不提示，讓玩家自己找
D.PIG_TALK = [
  ['愛嚕嚕貓', '喵嗚……騎士！你有看到一隻火山豬嗎？屁股會冒煙、跑起來咚咚咚的那種喵！'],
  ['獵人', '牠是我們今晚的主菜。我已經磨好刀、生好火了。'],
  ['愛嚕嚕貓', '我追了牠一整個下午喵，結果天上突然飛下來一條黑龍，一把就把火山豬抓走了喵！'],
  ['獵人', '那條龍往火山的方向飛了。我們兩個打不過牠。'],
  ['愛嚕嚕貓', '拜託你幫我們把火山豬搶回來喵！今晚的火山豬燉肉，分你一大碗喵！'],
];
D.PIG_WAIT = ['火山豬還在黑龍那邊喵……牠往火山飛過去了喵。', '火山豬最喜歡吃烤地瓜了喵……希望牠沒事喵。', '獵人已經把鍋子燒熱了喵，就差火山豬了喵！'];
// 第 80 輪：打完黑龍出來 → 傳送到愛嚕嚕貓身邊，道謝並送「獵人之證」
D.PIG_THANKS = [
  ['愛嚕嚕貓', '喵！是你們！你們真的從火山上回來了喵！'],
  ['獵人', '……黑龍的味道。你們真的把牠打倒了。'],
  ['愛嚕嚕貓', '火山豬平安回來了喵！豬肉也搶回來了喵！謝謝你們喵～'],
  ['獵人', '這是我以前在別的地區狩獵時拿到的東西。我現在用不到了，送給你們。'],
  ['獵人', '拿著它，到哪裡都會有獵人認得你們。'],
];
D.PIG_DONE = ['火山豬回來了喵！今晚有燉肉吃了喵！', '你打倒了黑龍？！……獵人說你比他還像獵人喵。', '燉肉還在燉喵，等等記得來吃喵～'];
// 卡莉：迷霧沼澤最左下角；在追查異變的白龍王（邪惡實驗、場地就在沼澤裡）
D.PLACES.kali = { n: '卡莉', x: -37, z: 167, npc: [-37, 167], door: [-37, 168.4], small: true, talk: true, h: 1.65, icon: '🗡' };
D.KALI_TALK = [
  '噓——小聲一點。你們是……穿盔甲的貓狗？算了，這片沼澤什麼怪東西都有。',
  '我叫卡莉。我在追查一隻異變的白龍王。牠本來就很大，現在卻胖得不像話，還長出了六隻蜘蛛腳。',
  '牠在做一些很邪惡的實驗。沼澤裡的青蛙、鱷魚，都是被牠抓去改造過的。',
  '我追到這裡就跟丟了。牠的實驗室一定就在這片迷霧沼澤裡，只是入口藏起來了。',
  '你們可以幫我找嗎？找到的話，替我把牠打倒。',
];
D.KALI_JAKT = '……傑克特？你見過他？那個老傢伙還在找我啊。……等這件事結束，我會去找他的。';
D.KALI_WAIT = ['實驗室的入口一定在沼澤裡。仔細找找每個角落。', '白龍王怕光又怕冷……不，牠自己就是冷的。小心冰霧。', '我在這裡盯著，免得牠又抓走什麼東西。'];
D.KALI_THANKS = [
  '你們打倒白龍王了？！……那些被改造的東西，總算可以安息了。',
  '謝謝你們。這個給你，狗學派的項鏈。是我在路上撿到的，我覺得它比較適合你們。',
];
D.KALI_LINES = ['我要去下一個地方了。也許哪天會在路上遇到你們。', '你們的盔甲真的會呼嚕叫耶。', '劍要練，但更重要的是知道什麼時候不要拔劍。'];
// 星際快遞船長：打倒貨艙裡的星際水熊蟲之後再找她，送鸚鵡螺號鑰匙
D.VIOLA_CARGO = [
  ['星際快遞船長', '……等等，貨艙裡那隻東西不見了？你們進去把牠清掉了？！'],
  ['V', '是水熊蟲。從冷凍貨櫃裡爬出來的，在真空裡也死不了。我們躲了整整三天。'],
  ['星際快遞船長', '感謝你幫忙清理貨艙！這個收下吧——「鸚鵡螺號鑰匙」。是很久以前一位客人寄放的，說總有一天會有人來取。'],
];
D.VIOLA_SHIP = { x: -70, z: 46, h: 5.2 };   // 薇歐拉身後的飛船（星際貨運最強配件組合的圖）
// 皮衣老黃的神秘商店（城市遺跡）
D.HUANG = {
  sp: 1000,                                  // 技能點：每點 1000 金幣
  hp: { max: 20, v: 10, cost: l => 1500 * (l + 1) },     // 夥伴體力 +10%／級（第 38 輪：最多 +200%）
  rvOld: l => 1200 * (l + 1),                            // 第 38 輪拿掉「夥伴回來的時間」：舊存檔照價格退錢
};
D.HUANG_ASK = '年輕人，要不要來一張最新的 GPU 顯示卡？算力超強，買越多、省越多！';
D.HUANG_LINES = [
  '你看我這件皮衣，帥吧？我每天都穿同一件。',
  '買越多、省越多。這是宇宙的真理。',
  '罐罐才是新的黃金。你很有眼光。',
  '以後所有的盔甲都會加速運算……開玩笑的，貓狗就夠了。',
  '這些廢墟以前都是機房。現在只剩下機器人在發呆。',
];
// 愛嚕嚕貓與獵人（第 45 輪改名）（台詞跟《死前去一趟馬爾地夫》一樣）；聊完送一隻有特殊能力的貓
D.FELYNE_TALK = [
  ['獵人', '你也是從「古代世界」漂過來的嗎？'],
  ['愛嚕嚕貓', '喵！古代世界的人類每天都要去一個叫「上班」的地方，好辛苦的喵。'],
  ['獵人', '早上擠捷運、晚上加班。一個月領的薪水，只夠付房租。'],
  ['愛嚕嚕貓', '房子貴到要不吃不喝四十年才買得起一間喵！我們一晚就能蓋好一間茅草屋喵。'],
  ['獵人', '好不容易買了車，結果停車位比房子還難找。'],
  ['愛嚕嚕貓', '而且每天都在塞車喵！一條路塞成停車場，喇叭聲比海怪吼還大聲。'],
  ['獵人', '現在想想……海平面上升之後，至少不用通勤了。'],
  ['愛嚕嚕貓', '在這裡曬太陽、釣魚、摸摸狗，才是真正的人生喵～'],
];
// 星際快遞船長（第 38 輪改名，原本叫薇歐拉）＋V（陸生珊瑚礁）；聊完送罐罐、開傳送點
D.VIOLA_TALK = [
  ['星際快遞船長', '嘿！你也是來看珊瑚的嗎？小心點，這裡的珊瑚會咬人。'],
  ['V', '她說的是真的。剛剛有一隻章魚想偷我們的燃料管。'],
  ['星際快遞船長', '我是星際快遞的船長。後面那艘是我的船，每一個零件都是我親手換上去的頂配。'],
  ['V', '引擎的線路是我重拉的。不用謝。'],
  ['星際快遞船長', '我們接了一張單：把一箱罐罐送到「穿著盔甲的貓狗騎士」手上。我本來以為是惡作劇。'],
  ['V', '結果真的有。……你的盔甲剛剛在呼嚕叫。'],
  ['星際快遞船長', '貨送到了，簽收吧！以後想來這片珊瑚礁，打開地圖找我，我開船載你。'],
];
D.VIOLA_CANS = 60;
D.VIOLA_LINES = ['這片珊瑚礁以前是海底。海水退了，珊瑚卻學會了走路。', '我們家的船上也有貓，牠負責坐在雷達上面。', '海盜？黑洞？那些都還好。最可怕的是客戶說「貨到付款」。', '想去哪裡，打開地圖點 🚀 就好。'];
D.V_LINES = ['在不夜城，你要嘛成為傳奇，要嘛成為一具沒人記得名字的屍體。我選第一個。', '腦袋裡那傢伙又在唱歌了。……不，你聽不到。算你走運。', '月亮上看地球，跟不夜城的霓虹燈一樣——很美，但都是假的。'];

// ── 新的技能體系：精神異常（第 38 輪改名）（極端反轉）、飛彈快遞（垂直升空往下追蹤的飛彈，掛負面狀態）──
D.TREES.push(
  { id: 'mad', n: '精神異常', icon: '🌀', desc: '極端反轉：召喚物獻祭成自己的力量、靈氣變成詛咒光環、治療和吸血變成爆炸傷害、煉成陣變成我方的增益' },
  { id: 'msl', n: '飛彈快遞', icon: '🚀', desc: '垂直升空再往下追蹤的飛彈：掛中毒、流血、致盲、緩速、破防、虛弱；每枚飛彈都有小範圍爆炸（旁邊的敵人吃一半傷害和同樣的效果）；你和夥伴打有負面狀態的敵人更痛' },
);
// ai：msl＝7 公尺內有敵人就放
Object.assign(D.SKILLS, {
  // 第 60 輪：精神異常大改（數值照 m_* 的等級 lp(1 級, 10 級)）
  m_sac:   { tree: 'mad', row: 0, col: 0, n: '召喚獻祭', type: 'passive', ps: 'sacrifice', v: l => l, desc: '被動：技能列上的召喚技能自動獻祭（召喚物不出現，同種不疊加），變成：' },
  m_flip:  { tree: 'mad', row: 0, col: 1, n: '光環反轉', type: 'passive', ps: 'auraFlip', v: l => l, desc: '被動：技能列上的費洛蒙靈氣全部反轉（要放進技能列才生效）：' },
  m_mania: { tree: 'mad', row: 0, col: 2, n: '不講武德', type: 'passive', ps: 'wude', ps2: 'wudeT', v: lp(10, 20, 0), v2: lp(25, 125, 0), desc: '被動：目標身上每有 1 種負面狀態，你的傷害 +{v}%；你掛給敵人的負面狀態持續時間 +{v2}%' },
  m_pain:  { tree: 'mad', row: 1, col: 0, n: '受虐狂', type: 'passive', ps: 'pain', req: ['m_sac'], v: l => 2 + l, desc: '被動（反轉）：每被打一下，攻擊 +{v}%，持續 4 秒（最多疊 10 層）' },
  m_heal:  { tree: 'mad', row: 1, col: 1, n: '有毒治療', type: 'passive', ps: 'toxHeal', ps2: 'toxHealR', req: ['m_flip'], v: lp(1, 3, 1), v2: lp(9, 12, 0), desc: '被動：你受到的治療全部變成傷害：對 {v2} 公尺內所有敵人造成治療量 ×{v} 的傷害，並掛上中毒 10 秒、流血 10 秒' },
  m_swap:  { tree: 'mad', row: 1, col: 2, n: '人格分裂', type: 'passive', ps: 'split', ps2: 'splitX', req: ['m_mania'], v: lp(55, 99, 0), v2: lp(2, 6, 1), desc: '被動（反轉）：防禦 -{v}%，扣掉的防禦值 ×{v2} 加到攻擊上；格擋率減半，少掉的那一半變成暴擊率' },
  m_para:  { tree: 'mad', row: 2, col: 0, n: '血源詛咒', type: 'passive', ps: 'bloodCurse', ps2: 'bcR', ps3: 'bcBleed', req: ['m_pain'], v: () => 1.1, v2: lp(9, 12, 0), v3: () => 1.1, desc: '被動：你、夥伴、召喚物都不能吸血；原本吸到的血累積起來，每 3 秒在你身邊 {v2} 公尺爆開，造成吸血量 ×{v} 的傷害；被打到的敵人身上的流血立刻結算（剩下的總傷害 ×{v3}），再掛上流血 10 秒' }, // 第 61 輪：×3→×1.1、結算 ×1.1、流血 50→10 秒
  m_rev:   { tree: 'mad', row: 2, col: 1, n: '反轉術式', type: 'passive', ps: 'lifeFlip', ps2: 'flipHeal', req: ['m_heal'], v: () => 30, v2: lp(5, 15, 0), desc: '被動：所有煉成陣（國土、比特幣）效果改成：場上每個陣讓我方全體閃避 +{v}%，放下時回復我方全體 {v2}% 體力；站在陣上的我方閃避最高 99%，超過的部分變成暴擊傷害' },
  m_rage:  { tree: 'mad', row: 2, col: 2, n: '失控暴走', type: 'passive', ps: 'berserk', req: ['m_swap'], v: lp(10, 100, 0), desc: '被動（反轉）：技能要花掉的體力改成給自己護盾，而且護盾 +{v}%；技能讓自己受到的傷害增加時（高槓桿、黑色星期五…），被打到就得到「增加的 %」× 最大體力的護盾（也 +{v}%，每 8 秒一次）' },
  m_ult:   { tree: 'mad', row: 3, col: 1, n: '精神妨礙', type: 'active', ai: 'far', cd: 40, req: ['m_para', 'm_rev', 'm_rage'], v: lp(3, 7, 0), d: () => 10, desc: '大招：從遠處直接削掉目標 {v}% 最大體力，{d} 秒內防禦 -40%，並掛上「手搖飲發作」：{d} 秒不能攻擊，受到的傷害會擴散給 12 公尺內的其他敵人（冷卻 {cd} 秒）' },
  k_auto:  { tree: 'msl', row: 0, col: 0, n: '自動飛彈艙', type: 'passive', ps: 'autoMsl', v: l => 30 + 7 * l, desc: '被動：每 3 秒自動發射飛彈，打附近隨機一個敵人，造成攻擊力 {v}% 的傷害' },
  k_tox:   { tree: 'msl', row: 0, col: 1, n: '毒氣飛彈', type: 'active', ai: 'msl', cd: 8, v: l => 70 + 10 * l, d: l => 2 + Math.floor(l / 4), desc: '主動：發射 {d} 枚毒氣飛彈打不同的敵人，每枚 {v}% 傷害並讓牠中毒（冷卻 {cd} 秒）' },
  k_flash: { tree: 'msl', row: 0, col: 2, n: '閃光震撼彈', type: 'active', ai: 'msl', cd: 12, v: l => 20 + 3 * l, d: () => 5, desc: '主動：往 7 公尺內每個敵人丟一枚閃光彈：{d} 秒內致盲 {v}%、緩速 {v}%（冷卻 {cd} 秒）' },
  k_weak:  { tree: 'msl', row: 1, col: 0, n: '弱點分析', type: 'passive', ps: 'debuffAmp', req: ['k_auto'], v: l => 4 + 2 * l, desc: '被動：你、夥伴和召喚物打身上有負面狀態的敵人，傷害 +{v}%' },
  k_clus:  { tree: 'msl', row: 1, col: 1, n: '集束飛彈', type: 'active', ai: 'msl', cd: 10, req: ['k_tox'], v: l => 55 + 8 * l, d: l => 4 + Math.floor(l / 3), desc: '主動：發射 {d} 枚小飛彈平均打附近的敵人，每枚 {v}% 傷害並造成流血（冷卻 {cd} 秒）' },
  k_ap:    { tree: 'msl', row: 1, col: 2, n: '穿甲飛彈', type: 'active', ai: 'atk', cd: 11, brk: 30, req: ['k_flash'], v: l => 180 + 25 * l, d: () => 6, desc: '主動：一枚大飛彈打目標：{v}% 傷害，{d} 秒內防禦 -30%、攻擊 -20%，爆炸範圍比一般飛彈大，旁邊的敵人吃一半傷害、一樣破防和虛弱（冷卻 {cd} 秒）' },
  k_chain: { tree: 'msl', row: 2, col: 0, n: '毒爆連鎖', type: 'passive', ps: 'toxBurst', ps2: 'toxMul', ps3: 'toxR', req: ['k_weak'], v: l => 8 + 2 * l, v2: lp(1.2, 3, 1), v3: lp(4, 9, 1), jv: lp(2, 20, 0), desc: '被動：你和夥伴打中毒的敵人時，{v}% 機率引爆毒素：立刻造成剩下毒傷的 {v2} 倍，並把毒傳染給 {v3} 公尺內最多 {j} 隻敵人' }, // 第 54 輪：範圍 4～9 公尺；第 56 輪：毒傷 ×1.2～3、傳染 2～20 隻
  k_salvo: { tree: 'msl', row: 2, col: 1, n: '飽和裝填', type: 'passive', ps: 'salvo', ps2: 'salvoR', ps3: 'salvoCrit', req: ['k_clus'], v: l => 1 + Math.floor(l / 4), v2: lp(1.5, 5, 1), v3: lp(10, 37, 0), desc: '被動：自動飛彈每次多發射 {v} 枚，而且會隨機掛上一種負面狀態；自動飛彈爆炸半徑 {v2} 公尺、暴擊率 +{v3}%' }, // 第 51 輪
  k_mark:  { tree: 'msl', row: 2, col: 2, n: '追蹤標記', type: 'passive', ps: 'mslMark', ps2: 'mslMarkCrit', ps3: 'mslMarkT', req: ['k_ap'], v: lp(5, 15, 0), v2: lp(7, 22, 0), v3: lp(5, 15, 0), desc: '被動：被飛彈打中的敵人 {v3} 秒內受到的傷害 +{v}%、被暴擊的機率 +{v2}%、受到的暴擊傷害 +{v2}%；可以疊 3 層（每次被飛彈打中加 1 層、重新計時）' }, // 第 54 輪：可疊 3 層；第 56 輪：加暴擊傷害（跟被暴擊機率一樣 7～22%）
  k_ult:   { tree: 'msl', row: 3, col: 1, n: '飛彈雨', type: 'active', ai: 'msl', cd: 17, req: ['k_chain', 'k_salvo', 'k_mark'], v: l => 60 + 8 * l, d: l => 12 + l, desc: '大招：3 秒內往 10 公尺內的敵人落下 {d} 枚飛彈，每枚 {v}% 傷害，並掛上中毒、流血、致盲、緩速、破防、虛弱（冷卻 {cd} 秒）' },
});

// ── 第 38 輪：3D 列印體系（印出無人機、詭雷蜘蛛、救護無人機；幫召喚物和夥伴加血、上護盾）──
D.TREES.push({ id: 'print', n: '3D列印', icon: '🖨', desc: '印出無人機、詭雷蜘蛛、救護無人機；一次召喚全部學過的召喚物；幫召喚物和夥伴加體力、上護盾、分擔傷害' });
// ai：summonAll 還有召喚物沒補滿就放、teamShield 有召喚物或夥伴而且附近有敵人、pets 有召喚物或夥伴而且附近有敵人
Object.assign(D.SKILLS, {
  p_crazy:  { tree: 'print', row: 0, col: 0, n: '瘋狂列印', type: 'active', ai: 'summonAll', cd: 20, v: lp(50, 97, 0), desc: '主動：開啟的體系裡學過的召喚物全部一次印出來、各自補到上限（技能不用放進技能列，包含 3D 列印的召喚物），能力是原本的 {v}%（冷卻 {cd} 秒）' },
  p_drone:  { tree: 'print', row: 0, col: 1, n: '列印無人機', type: 'active', ai: 'summon', sum: 'pdrone', cd: 5, v: lp(28, 100, 0), jv: lp(77, 177, 0), d: lp(1, 3, 0), desc: '主動：印出無人機補到 {d} 台（永久，直到被打倒），從遠處射擊，攻擊力是你的 {v}%；每 5 秒發射「巡弋飛彈」：傷害 +{j}%，防禦再 -10% 持續 5 秒（可以跟其他破防疊加）' }, // 第 64 輪
  p_spider: { tree: 'print', row: 0, col: 2, n: '列印詭雷蜘蛛', type: 'active', ai: 'summon', sum: 'pspider', cd: 6, v: lp(33, 170, 0), jv: lp(4, 37, 0), kv: lp(4, 37, 0), d: lp(1, 3, 0), desc: '主動：印出詭雷蜘蛛補到 {d} 台（永久，直到被打倒），發射會追蹤的飛彈，攻擊力是你的 {v}%，額外暴擊率 +{j}%、暴擊傷害 +{k}%；會自動施放與本技能同級的寄生子母飛彈' },
  p_patch:  { tree: 'print', row: 1, col: 0, n: '軟體更新', type: 'passive', ps: 'swHp', ps2: 'swRegen', req: ['p_crazy'], v: lp(10, 50, 0), v2: lp(1, 5, 0), jv: lp(1, 5, 0), desc: '被動：召喚物和夥伴體力 +{v}%，每秒回復 {j} 點體力' },
  p_medic:  { tree: 'print', row: 1, col: 1, n: '列印救護無人機', type: 'active', ai: 'summon', sum: 'medic', cd: 8, req: ['p_drone'], v: lp(4, 1, 1), d: lp(1, 2, 0), desc: '主動：印出救護無人機補到 {d} 台（永久）：不會攻擊，每 {v} 秒治療身邊體力最少的隊友（對方最大體力的 8%）' },
  p_quilt:  { tree: 'print', row: 1, col: 2, n: '列印棉被', type: 'active', ai: 'teamShield', cd: 18, req: ['p_spider'], v: lp(15, 35, 0), jv: lp(1, 10, 0), desc: '主動：幫全部召喚物和夥伴蓋上護盾，量是你最大體力的 {v}%，持續 8 秒；8 秒內召喚物暴擊傷害 +{j}%（冷卻 {cd} 秒）' }, // 第 57 輪
  p_fw:     { tree: 'print', row: 2, col: 0, n: '防火牆協議', type: 'passive', ps: 'firewall', req: ['p_patch'], v: lp(5, 15, 0), desc: '被動：有召喚物在場時，你受到的傷害 -{v}%，扣掉的傷害平均分給全部召喚物' },
  p_pet:    { tree: 'print', row: 2, col: 1, n: '爽摸貓狗', type: 'active', ai: 'pets', cd: 17, req: ['p_medic'], v: lp(1.2, 3.7, 1), jv: lp(277, 777, 0), d: lp(3, 7, 0), desc: '主動：{d} 秒內全部召喚物和夥伴移動速度 +77%、攻速 +{j}%、防禦 +35%、暴擊率 +50%、暴擊傷害 +177%，最後總傷害再 ×{v}（冷卻 {cd} 秒）' }, // 第 48 輪：強化
  p_away:   { tree: 'print', row: 2, col: 2, n: '我不在家', type: 'passive', ps: 'away', req: ['p_quilt'], v: lp(10, 50, 0), desc: '被動：只要有召喚物在場，怪物會先打召喚物；所有召喚技能冷卻 -{v}%' },
  p_world:  { tree: 'print', row: 3, col: 1, n: '印出全世界', type: 'passive', ps: 'world', req: ['p_fw', 'p_pet', 'p_away'], v: lp(50, 100, 0), jv: lp(3, 7, 0), kv: lp(10, 50, 0), mv: lp(1, 15, 0), v3: lp(18, 177, 0), desc: '大招（被動）：召喚物和夥伴體力 +{v}%、每秒回復 {j} 點體力、暴擊傷害 +{k}%、暴擊率 +{m}%、技能傷害 +{v3}%，而且不會被掛上負面狀態' },
});
// 召喚技能 → 召喚物種類（召喚獻祭、瘋狂列印用）
D.SUMMON_SKILL = { v_bat: 'bat', v_wolf: 'wolf', v_bear: 'bear', n_cat: 'skcat', n_dog: 'skdog', n_mage: 'skmage', n_ult: 'golem', p_drone: 'pdrone', p_spider: 'pspider', p_medic: 'medic' };
// 第 60 輪：召喚獻祭：每種召喚物變成什麼能力（[1 級, 10 級]，照召喚獻祭的等級）
//   thorns 反彈%、crit 暴擊率（超過 100% 轉暴擊傷害）、cdr 冷卻-%、ultDmg 大招傷害+%、boom/boomR 格擋時範圍傷害%／半徑、aspd 攻速、leech 吸血、
//   move 走速%、dodge 閃避、hpP 體力%、defP 防禦%、mslGap/mslN 每幾秒發射幾顆飛彈（普攻 2 倍，50% 易傷／破甲）、regen 每秒回復%
D.SAC = {
  skdog: { thorns: [444, 666] }, skcat: { crit: [30, 70], critOver: 1 }, skmage: { cdr: [30, 50], ultDmg: [15, 35] },
  golem: { boom: [222, 333], boomR: [5, 9], blk: [15, 15], noDebuff: 1 }, bat: { aspd: [77, 150], leech: [10, 35] }, wolf: { move: [100, 200], dodge: [20, 37] },
  bear: { hpP: [333, 777], defP: [22, 66] }, pdrone: { mslGap: [3, 1], mslN: [1, 2], mslBad: 'vuln', mslT: [3, 8] }, pspider: { mslGap: [2, 1], mslN: [1, 3], mslBad: 'brk', mslT: [3, 8] },
  medic: { regen: [10, 17] },
};
D.sacV = (a, l) => (Array.isArray(a) ? lp(a[0], a[1], 1)(l) : a);
D.SAC_N = { skdog: '骷髏狗', skcat: '骷髏貓', skmage: '法師貓', golem: '石魔人', bat: '蝙蝠', wolf: '狼群', bear: '黑熊', pdrone: '無人機', pspider: '詭雷蜘蛛', medic: '救護無人機' };
D.SAC_TXT = { skdog: '反彈傷害 +{thorns}%', skcat: '暴擊率 +{crit}%（超過 100% 變暴擊傷害）', skmage: '技能冷卻 -{cdr}%、大招傷害 +{ultDmg}%', golem: '格擋 +{blk}%，格擋時對 {boomR} 公尺內敵人造成 {boom}% 傷害；不會被掛負面狀態',
  bat: '攻速 +{aspd}%、吸血 +{leech}%', wolf: '走速 +{move}%、閃避 +{dodge}%', bear: '體力 +{hpP}%、防禦 +{defP}%', pdrone: '每 {mslGap} 秒發射 {mslN} 顆飛彈（普攻 2 倍，50% 易傷 {mslT} 秒）',
  pspider: '每 {mslGap} 秒發射 {mslN} 顆飛彈（普攻 2 倍，50% 破甲 {mslT} 秒）', medic: '每秒回復 {regen}% 體力' };
// 第 60 輪：光環反轉後每種靈氣變成什麼（[1 級, 10 級]，照光環反轉的等級）
D.FLIP = { // 第 61 輪：傷害類（力量、安心、祈禱、狂熱、救贖）全部減半
  might: { dmg: [50, 166.5] }, defP: { boss: [55.5, 111] }, regen: { boomR: [3, 9], boom: [50, 60] }, aspdP: { pmul: [1, 2.5] }, thorns: { brk: [20, 40], pop: [10, 30] }, /* 第 62 輪：防禦最多 -40% */
  dodge: { slow: [20, 77] }, conc: {}, holy: { hot: [1, 5], def: [22, 33] }, leech: { dmg: [27.5, 43.5] },
};
D.FLIP_TXT = { might: '範圍內敵人每秒受到 {dmg}% 傷害', defP: '範圍內 Boss 每秒受到 {boss}% 傷害', regen: '範圍內敵人死掉會爆炸（{boomR} 公尺，傷害＝(敵人最大體力＋你的攻擊) ×{boom}%）',
  aspdP: '範圍內敵人中毒 20 秒，毒傷 ×{pmul}', thorns: '範圍內敵人防禦 -{brk}%；打有流血的敵人 {pop}% 機率立刻結算流血', dodge: '範圍內敵人攻速 -{slow}%', conc: '範圍內敵人不能暴擊、不能放技能',
  holy: '範圍內我方每秒回復 {hot}% 體力、防禦 +{def}%', leech: '範圍內敵人每秒受到 {dmg}% 傷害並流血 10 秒' };
D.fillTxt = (txt, o, l) => G.t(txt).replace(/\{(\w+)\}/g, (_, k) => D.sacV(o[k], l));
// ── 第 40 輪：煉金術師（遙控飛劍、地上的魔法陣、燃燒瓶、人體煉成）──
// 全體＝主角＋夥伴＋召喚物；魔法陣＝國土煉成陣、比特幣煉成陣、燃燒區（第 42 輪後續：燃燒區也算）
D.TREES.push({ id: 'alch', n: '煉金術師', icon: '⚗', desc: '普攻變成會分裂的遙控飛劍；在地上丟魔法陣和燃燒瓶削弱敵人；珍奶幫全體加速；人體煉成複製敵人去自爆' });
// ai：far＝12 公尺內有目標就放
Object.assign(D.SKILLS, {
  al_step:  { tree: 'alch', row: 0, col: 0, n: '閃身步', type: 'passive', ps: 'dodge', v: lp(5, 20, 0), desc: '被動：閃避 +{v}%' },
  al_sword: { tree: 'alch', row: 0, col: 1, n: '遙控煉金劍', type: 'passive', ps: 'rSword', ps2: 'aspdP', v: lp(75, 110, 0), v2: lp(1, 15, 0), jv: lp(1, 5, 0), kv: lp(1, 15, 0), desc: '被動：普攻改成遠程，丟出你現在裝備的劍（傷害是原本的 {v}%），攻速 +{k}%；劍打中敵人會分裂成 {j} 把，射向旁邊其他的敵人，分裂出去的劍打中也會再分裂，直到沒有別的敵人可以打' },
  al_tea:   { tree: 'alch', row: 0, col: 2, n: '半糖去冰珍奶', type: 'active', ai: 'buff', cd: 18, v: lp(50, 125, 0), d: lp(5, 7, 0), jv: lp(17, 27, 0), kv: lp(5, 12, 0), desc: '主動：全體喝下半糖去冰珍珠奶茶，{d} 秒內移動速度 +{j}%、閃避 +{k}%、攻速 +{v}%（冷卻 {cd} 秒）' },
  al_human: { tree: 'alch', row: 1, col: 0, n: '人體煉成', type: 'active', ai: 'far', cd: 24, req: ['al_step'], v: () => 222, d: () => 10, // 第 47 輪：300～1000% → 222%
    desc: '主動：從遠處複製一個敵人（王也可以，但是體型變小）：複製體幫你打架，各項數值是你的 20%，自帶嘲諷，{d} 秒後死亡；死掉時大爆炸，對周圍敵人造成你攻擊力 {v}% 的傷害（無視防禦）（冷卻 {cd} 秒）' },
  al_land:  { tree: 'alch', row: 1, col: 1, n: '國土煉成陣', type: 'active', ai: 'far', cd: 16, req: ['al_sword'], v: lp(10, 20, 0), d: lp(6, 12, 0), jv: lp(10, 50, 0), kv: lp(5, 15, 0), desc: '主動：往遠處丟出魔法陣，持續 {d} 秒：踩到的敵人中毒、流血、緩速、致盲、易傷；站在上面的敵人防禦 -{v}%、閃避 -{j}%、攻擊 -{k}%；我方（主角、夥伴、召喚物）站在上面每秒回復 1% 體力、格擋 +15%、技能冷卻 -10%（冷卻 {cd} 秒）' }, // 第 47 輪：拿掉失去 5% 最大體力，改成我方加成
  al_btc:   { tree: 'alch', row: 1, col: 2, n: '比特幣煉成陣', type: 'active', ai: 'far', cd: 30, req: ['al_tea'], v: lp(77, 7, 0), d: lp(10, 20, 0), jv: lp(55, 77, 0), kv: lp(66, 85, 0), desc: '主動：花掉 💰{v}，往遠處丟出超大魔法陣，持續 {d} 秒：上面的敵人攻擊不會暴擊、受到的暴擊傷害 +{j}%、移動速度 -{k}%、技能冷卻時間 ×2（冷卻 {cd} 秒）' }, // 第 51 輪：拿掉必定被暴擊，改成敵人技能冷卻 ×2
  al_fire:  { tree: 'alch', row: 2, col: 0, n: '烏龍茶燃燒瓶', type: 'active', ai: 'far', cd: 8, req: ['al_human'], v: lp(40, 120, 0), d: lp(3, 6, 0), jv: () => 1.2, kv: lp(10, 30, 0), desc: '主動：往敵人丟燃燒瓶，在地上燒出一圈火 {d} 秒，每秒造成攻擊力 {v}% 的傷害；燃燒區也算魔法陣（吃得到證照、狗與小女孩）；敵人同時踩在其他魔法陣上，每秒傷害 ×{j}；火裡的敵人防禦 -{k}%（冷卻 {cd} 秒）' },
  al_cert:  { tree: 'alch', row: 2, col: 1, n: '國家鍊金師證照', type: 'passive', ps: 'circleR', ps2: 'skillDmg', ps3: 'cdrP', req: ['al_land'], v: lp(20, 50, 0), v2: lp(15, 30, 0), v3: lp(5, 15, 0), jv: lp(15, 30, 0), kv: lp(5, 15, 0), desc: '被動：所有魔法陣範圍 +{v}%；你和夥伴的技能傷害 +{j}%、技能冷卻 -{k}%' },
  al_girl:  { tree: 'alch', row: 2, col: 2, n: '狗與小女孩', type: 'passive', ps: 'girlRegen', ps2: 'girlFire', ps3: 'girlBlk', req: ['al_btc'], v: lp(1, 7, 0), v2: lp(10, 22, 0), v3: lp(20, 30, 0), jv: lp(10, 22, 0), kv: lp(20, 30, 0), desc: '被動：全體踩在任何魔法陣上，每秒回復 {v}% 體力；踩在燃燒範圍裡傷害 +{j}%；全體格擋 +{k}%（就算本來不會格擋也可以）' },
  al_ult:   { tree: 'alch', row: 3, col: 1, n: '真理之門', type: 'passive', ps: 'truth', req: ['al_fire', 'al_cert', 'al_girl'], v: lp(77, 777, 0), jv: lp(10, 50, 0), kv: lp(5, 10, 0), mv: lp(5, 15, 0), desc: '大招（被動）：夥伴體力 +{v}%；只剩下你和夥伴的時候（沒有召喚物），怪物會先打夥伴；全體受到傷害時，得到自己最大體力 100% 的護盾（每人冷卻 16 秒）；全體負面狀態持續時間 -{j}%、技能冷卻 -{k}%、移動速度 +{m}%' },
});
// ── 第 48 輪：重點栽培（全部都是幫夥伴；夥伴自己不能選這個體系）──
D.TREES.push({ id: 'mate', n: '重點栽培', icon: '🎖', desc: '把資源全部砸在夥伴身上：嘲諷、共享裝備、復活更快、加 buff、上護盾，還能讓夥伴隨機放別的體系的技能' });
Object.assign(D.SKILLS, {
  mt_car:   { tree: 'mate', row: 0, col: 0, n: '競選廣播車', type: 'passive', ps: 'campaign', ps2: 'campaignDodge', v: lp(20, 40, 0), v2: lp(5, 15, 0), desc: '被動：夥伴永久群體嘲諷，怪物優先打夥伴；夥伴防禦 +{v}%、閃避 +{v2}%' },
  mt_gear:  { tree: 'mate', row: 0, col: 1, n: '共享裝備', type: 'passive', ps: 'mateDefP', ps2: 'mateDodge', ps3: 'mateBlk', v: lp(10, 33, 0), v2: lp(10, 22, 0), v3: lp(20, 45, 0), desc: '被動：夥伴防禦 +{v}%、閃避 +{v2}%、格擋 +{v3}%' }, // 第 51 輪
  mt_ad:    { tree: 'mate', row: 0, col: 2, n: '看廣告復活', type: 'passive', ps: 'mateRev', v: lp(2, 12, 0), desc: '被動：夥伴倒下後復活的時間 -{v} 秒' },
  mt_bonus: { tree: 'mate', row: 1, col: 0, n: '發年終獎金', type: 'active', ai: 'mate', cd: 20, req: ['mt_car'], d: lp(6, 10, 0), v: lp(50, 100, 0), jv: lp(20, 50, 0), kv: lp(50, 70, 0), desc: '主動：{d} 秒內夥伴攻速 +{v}%、暴擊率 +{j}%、防禦 +{k}%（冷卻 {cd} 秒）' },
  mt_lotto: { tree: 'mate', row: 1, col: 1, n: '隨機抽獎', type: 'active', ai: 'mate', cd: 30, req: ['mt_gear'], v: l => l, desc: '主動：夥伴直接放一招隨機體系的主動技能（大招、召喚技能除外），技能等級 = {v}（冷卻 {cd} 秒）' }, // 第 89 輪：大招 → 普通技能
  mt_quilt: { tree: 'mate', row: 1, col: 2, n: '給夥伴蓋被被', type: 'active', ai: 'mate', cd: 18, req: ['mt_ad'], d: () => 8, v: lp(300, 500, 0), jv: lp(50, 100, 0), desc: '主動：夥伴得到自己體力 {v}% 的護盾，反彈傷害 +{j}%，持續 {d} 秒（冷卻 {cd} 秒）' },
  mt_leg:   { tree: 'mate', row: 2, col: 0, n: '給夥伴加雞腿', type: 'active', ai: 'mate', cd: 15, req: ['mt_bonus'], d: () => 5, v: lp(99, 66, 0), jv: lp(111, 222, 0), kv: lp(77, 100, 0), desc: '主動：花掉 💰{v}，{d} 秒內夥伴必定暴擊、暴擊傷害 +{j}%、攻速 +{k}%；金幣不夠就不會施放（冷卻 {cd} 秒）' },
  mt_blame: { tree: 'mate', row: 2, col: 1, n: '推託甩鍋', type: 'passive', ps: 'blame', ps2: 'mateHp', req: ['mt_lotto'], v: lp(10, 50, 0), v2: lp(5, 25, 0), desc: '被動：你受到的任何傷害有 {v}% 改由夥伴分攤；夥伴體力 +{v2}%' },
  mt_ot:    { tree: 'mate', row: 2, col: 2, n: '責任制加班', type: 'passive', ps: 'otBoom', ps2: 'mateDmg', req: ['mt_quilt'], v: lp(111, 222, 0), v2: lp(50, 177, 0), desc: '被動：夥伴倒下時大爆炸，對 6 公尺內的敵人造成夥伴攻擊力 {v}% 的必定暴擊傷害（無視防禦）；夥伴傷害 +{v2}%' },
  mt_ult:   { tree: 'mate', row: 3, col: 1, n: '長官加碼獎', type: 'active', ai: 'mate', cd: 20, req: ['mt_leg', 'mt_blame', 'mt_ot'], v: l => l, desc: '大招：夥伴直接放一招隨機體系的主動技能（大招、召喚技能除外），技能等級 = {v}（冷卻 {cd} 秒）' }, // 第 89 輪：大招 → 普通技能
});
D.MATE_ULTS = Object.keys(D.SKILLS).filter(id => { const s = D.SKILLS[id]; return s.type === 'active' && s.row !== 3 && s.tree !== 'mate' && !s.sum && s.ai !== 'summonAll' && !D.SUMMON_SKILL[id] && id !== 'al_human' && id !== 'n_boom'; }); // 也不抽召喚技能（人體煉成會造出複製體、屍爆要有骷髏） // 第 89 輪：隨機抽獎／長官加碼獎改抽所有體系的主動普通技能（不含大招、不含重點栽培自己）
// ── 第 97 輪：無雙割草（丟劍、分裂、彈射、圓鋸台、特價無人機）──
// cdl＝冷卻會跟著等級變短（SK.cdv）；rg＝自動施放時多遠內有敵人就放
D.TREES.push({ id: 'mow', n: '無雙割草', icon: '🗡', desc: '普攻變成丟劍：打中就分裂、彈射，敵人越多傷害疊越高；頭上的劍影、圓鋸砲台、特價無人機一起割草' });
Object.assign(D.SKILLS, {
  mw_jump:    { tree: 'mow', row: 0, col: 0, n: '跳跳刀', type: 'passive', ps: 'mwSword', v: lp(70, 90, 0), jv: lp(1, 5, 0), kv: lp(13, 16, 0), desc: '被動：普攻改成把劍丟出去（遠程，射程 9 公尺），傷害是原本的 {v}%；劍打中敵人會分裂成 2 把，射向 {k} 公尺內的其他敵人，每分裂一次傷害 +{j}%；分裂出去的劍打中也會再分裂、一直疊加，敵人越多疊越高；只有 2 隻敵人也會在兩隻之間來回彈射疊加' },
  mw_ghost:   { tree: 'mow', row: 0, col: 1, n: '劍影術', type: 'passive', ps: 'mwGhost', v: lp(10, 50, 0), jv: lp(6, 9, 0), kv: lp(1, 5, 0), desc: '被動：頭上召喚出 5 把劍影（你手上那把劍的分身），各自尋找 {j} 公尺內的敵人，每次發射 {k} 把劍；發射的劍吃得到跳跳刀的效果；劍影的攻速是你的 {v}%' },
  mw_sonic:   { id: 'mw_sonic', tree: 'mow', row: 0, col: 2, n: '音速投擲', type: 'active', ai: 'buff', rg: 14, cd: 40, cdl: lp(40, 12, 0), v: lp(10, 200, 0), d: lp(3, 7, 0), desc: '主動：{d} 秒內攻速 +{v}%（冷卻 {cd} 秒）' },
  mw_asex:    { tree: 'mow', row: 1, col: 0, n: '無性生殖', type: 'passive', ps: 'mwSplit', ps2: 'mwSplitDmg', req: ['mw_jump'], v: lp(1, 3, 0), v2: lp(1, 5, 0), desc: '被動：所有會分裂的攻擊（跳跳刀、劍影、圓鋸、遙控煉金劍）每次分裂的數量 +{v}；每分裂一次，傷害再 +{v2}%、暴擊率 +1%（無限疊加）' },
  mw_saw:     { id: 'mw_saw', tree: 'mow', row: 1, col: 1, n: '死亡空間圓鋸台', type: 'active', ai: 'summon', sum: 'saw', cd: 10, req: ['mw_ghost'], v: lp(50, 100, 0), d: lp(1, 4, 0), jv: lp(10, 35, 0), kv: lp(5, 10, 0), mv: lp(10, 65, 0), v2: lp(1, 5, 0), v3: lp(3, 8, 0), desc: '主動：在 {v3} 公尺內架起圓鋸砲台，補到 {d} 台（永久，直到被打壞），體力是你的 {j}%；自動攻擊 {k} 公尺內的敵人，攻速是你的 {m}%，發射的圓鋸造成你攻擊力 {v}% 的傷害；圓鋸打中敵人會以牠為中心分裂成 3 個，每分裂一次傷害 +{v2}%，分裂出去的也會再分裂（無限疊加），2 隻敵人也能來回彈射（冷卻 {cd} 秒）' },
  mw_slow:    { tree: 'mow', row: 1, col: 2, n: '減速帶', type: 'passive', ps: 'mwSlowR', ps2: 'mwSlow', req: ['mw_sonic'], v: lp(1, 6, 0), v2: lp(10, 66, 0), desc: '被動：身邊產生一圈 {v} 公尺的光環，光環內的敵人移動速度 -{v2}%' },
  mw_decay:   { tree: 'mow', row: 2, col: 0, n: '放射衰變', type: 'passive', ps: 'mwDecay', ps2: 'aspdP', req: ['mw_asex'], v: lp(1, 5, 0), v2: lp(1, 25, 0), jv: lp(5, 10, 0), desc: '被動：分裂出去的投射物每分裂一次，暴擊傷害 +{v}%（無限疊加），打中會掛上中毒 {j} 秒、流血 7 秒；你的攻速 +{v2}%' },
  mw_radar:   { tree: 'mow', row: 2, col: 1, n: '飛彈懷孕衛教', type: 'passive', ps: 'mwParaSlow', ps2: 'mwParaDmg', ps3: 'mwParaR', req: ['mw_saw'], v: lp(1, 20, 0), v2: lp(150, 187, 0), v3: lp(15, 30, 0), desc: '被動：被「飛彈寄生」的敵人移動速度 -{v}%；牠死掉時發射的飛彈傷害再 +{v2}%；你周圍 {v3} 公尺內每有 1 個被「飛彈寄生」的敵人，飛彈寄生的傷害就 +1%（例如 77 個 → +77%）' }, // 第 98 輪：衛星雷達改成飛彈懷孕衛教
  mw_fission: { id: 'mw_fission', tree: 'mow', row: 2, col: 2, n: '寄生子母飛彈', type: 'active', ai: 'far', cd: 44, cdl: lp(44, 20, 0), req: ['mw_slow'], v: lp(120, 187, 0), jv: lp(5, 9, 0), kv: lp(7, 13, 0), desc: '主動：對周圍 {j} 公尺內的每個敵人各發射一顆藍色飛彈，傷害 +{v}%，被打到的敵人掛上「飛彈寄生」；被寄生的敵人死掉時，會在原地對周圍 {k} 公尺內的每個敵人各發射一顆飛彈（被打到的也會掛上「飛彈寄生」）（冷卻 {cd} 秒）' }, // 第 98 輪：核子裂變改成寄生子母飛彈
  mw_ult:     { tree: 'mow', row: 3, col: 1, n: '特價無人機', type: 'passive', ps: 'mwDrone', ps2: 'mwDroneX', req: ['mw_decay', 'mw_radar', 'mw_fission'], v: lp(10, 50, 0), v2: lp(1.1, 2, 1), jv: lp(1.1, 2.5, 1), kv: lp(5, 8, 0), mv: lp(7, 13, 0), desc: '大招（被動）：召喚一台機槍無人機（無敵）永久飄在你身後，自動攻擊 {k} 公尺內的敵人，攻速是你的 {j} 倍，傷害是你普攻的 {v}%，暴擊率、暴擊傷害跟你一樣；子彈會彈跳 10 次（{m} 公尺內不管哪個敵人），每彈跳一次傷害 ×{v2}、暴擊率 ×{v2}；無人機不算夥伴或召喚物，也不吃任何別人的加成' },
});
D.MOW = { range: 9, /* 第 108 輪：第一下的射程 13 → 9（分裂距離不變） */ sawLeash: 20, /* 第 109 輪：主角離圓鋸台超過這個距離就拆掉 */ sawSplit: 3, sawR: 8, chain: 80, cap: 240, ghosts: 5, bounce: 10 }; // 跳跳刀射程、圓鋸分裂數／半徑、每一串最多打幾下、場上最多幾個投射物（效能）、劍影數、無人機彈跳次數
// ── 第 164 輪：外鄉陷阱（手雷、地雷、跳蛛詭雷、血滴子；效果在 combat.js「外鄉陷阱」區塊，物件在 traps 陣列）──
// 數值一律寫 1 級～10 級（lp）。直徑寫在說明裡，程式用一半當半徑。
D.TREES.push({ id: 'trap', n: '外鄉陷阱', icon: '💣', desc: '普攻變成丟手雷；地上鋪滿地雷、會跳過去自爆的跳蛛詭雷，再丟一台旋轉刀刃血滴子；爆炸會讓全隊跟著起哄' });
Object.assign(D.SKILLS, {
  tp_bomb:   { tree: 'trap', row: 0, col: 0, n: '炸彈促銷', type: 'passive', ps: 'tpBomb', ps2: 'aspdP', v: lp(1, 10, 0), v2: lp(5, 25, 0), jv: lp(5, 10, 0), kv: lp(5, 8, 0), desc: '被動：普通攻擊變成丟手雷，射程 {j} 公尺，爆炸直徑 {k} 公尺，傷害 +{v}%；攻速 +{v2}%' },
  tp_riot:   { tree: 'trap', row: 0, col: 1, n: '鎮暴手雷', type: 'active', ai: 'far', cd: 16, v: lp(50, 70, 0), d: lp(3, 7, 0), jv: lp(5, 15, 0), kv: lp(15, 35, 0), mv: lp(5, 20, 0), v2: lp(20, 40, 0), desc: '主動：往 10 公尺內丟一顆手雷，爆炸直徑 {j} 公尺，傷害 +{v}%；炸到的敵人 {d} 秒內傷害 -{k}%、防禦 -{m}%、命中 -{v2}%（冷卻 {cd} 秒）' },
  tp_static: { tree: 'trap', row: 0, col: 2, n: '靜態力場雷', type: 'active', ai: 'far', cd: 10, v: lp(50, 120, 0), d: lp(3, 7, 0), jv: lp(6, 18, 0), kv: lp(50, 85, 0), desc: '主動：往 10 公尺內丟一顆力場雷，爆炸直徑 {j} 公尺，傷害 +{v}%；炸到的敵人 {d} 秒內走路速度 -{k}%（冷卻 {cd} 秒）' },
  tp_mine:   { tree: 'trap', row: 1, col: 0, n: '地雷', type: 'active', ai: 'trap', trap: 'mine', cd: 1, req: ['tp_bomb'], v: lp(77, 187, 0), jv: lp(5, 13, 0), kv: lp(5, 20, 0), mv: lp(10, 25, 0), desc: '主動（自動隨時放）：在身邊 6 公尺內埋一顆地雷，永久存在，敵人靠近就爆炸：直徑 {j} 公尺，傷害 +{v}%，暴擊率 +{m}%；最多 {k} 顆（冷卻 {cd} 秒）' },
  tp_spider: { tree: 'trap', row: 1, col: 1, n: '跳蛛詭雷', type: 'active', ai: 'trap', trap: 'spider', cd: 3, req: ['tp_riot'], v: lp(177, 287, 0), d: lp(1, 4, 0), jv: lp(5, 13, 0), kv: lp(5, 12, 0), mv: lp(177, 189, 0), v2: lp(2, 5, 0), desc: '主動（自動隨時放）：往身邊 5 公尺內丟 {d} 顆跳蛛詭雷，永久存在；敵人進入 {v2} 公尺就跳過去自爆：直徑 {j} 公尺，傷害 +{v}%，暴擊傷害 +{m}%；最多 {k} 顆（冷卻 {cd} 秒）' },
  tp_blade:  { tree: 'trap', row: 1, col: 2, n: '血滴子', type: 'active', ai: 'blade', cd: 5, req: ['tp_static'], v: lp(130, 277, 0), d: lp(5, 37, 0), jv: lp(6, 10, 0), kv: lp(4, 8, 0), mv: lp(1, 0.3, 1), v2: lp(10, 12, 0), desc: '主動（自動隨時放）：往 {v2} 公尺內丟一台四葉刀刃旋轉機，存在 {d} 秒，每 {m} 秒傷害周圍直徑 {j} 公尺內的敵人，傷害 +{v}%；最多 {k} 台（冷卻 {cd} 秒）' },
  tp_fire:   { tree: 'trap', row: 2, col: 0, n: '煙火慶祝', type: 'passive', ps: 'tpHype', req: ['tp_mine'], v: lp(15, 40, 0), jv: lp(5, 30, 0), kv: lp(20, 40, 0), desc: '被動：你的爆炸造成傷害時，在場全體友軍獲得「瞎起哄」4 秒：攻速 +{v}%、暴擊傷害 +{j}%；站在血滴子範圍內的全體友軍防禦 +{k}%' },
  tp_fog:    { tree: 'trap', row: 2, col: 1, n: '治療霧手雷', type: 'active', ai: 'fog', cd: 18, req: ['tp_spider'], v: lp(1, 6, 0), d: () => 5, jv: lp(5, 10, 0), kv: lp(5, 8, 0), desc: '主動：往 {j} 公尺內最需要治療的隊友丟一顆手雷，產生直徑 {k} 公尺的治療霧 {d} 秒：範圍內全體每秒回復 {v}% 最大體力，並每秒刷新最大體力 50% 的護盾（冷卻 {cd} 秒）' },
  tp_paper:  { tree: 'trap', row: 2, col: 2, n: '爆裂物研究論文', type: 'passive', ps: 'skillDmg', ps2: 'tpBounce', req: ['tp_blade'], v: lp(10, 77, 0), v2: lp(2, 6, 0), jv: lp(3, 7, 0), kv: lp(2, 20, 0), mv: lp(10, 20, 0), desc: '被動：全體技能傷害 +{v}%；炸彈促銷的手雷爆炸後彈向 {j} 公尺內的下一個目標，最多彈 {v2} 次，每彈一次傷害 +{k}%；炸彈促銷攻速再 +{m}%' },
  tp_ult:    { tree: 'trap', row: 3, col: 1, n: '輻射跳蛛詭雷', type: 'active', ai: 'trap', trap: 'rad', cd: 8, req: ['tp_fire', 'tp_fog', 'tp_paper'], v: lp(377, 487, 0), d: lp(1, 4, 0), jv: lp(5, 13, 0), kv: lp(5, 10, 0), mv: lp(120, 180, 0), v2: lp(2, 5, 0), v3: lp(1.1, 1.5, 1), desc: '大招（自動隨時放）：往身邊 5 公尺內丟 {d} 顆輻射跳蛛詭雷，永久存在；敵人進入 {v2} 公尺就跳過去自爆：直徑 {j} 公尺，傷害 +{v}%，暴擊傷害 +{m}%，最多 {k} 顆。炸到的敵人中「輻射」8 秒：每秒失去 0.3% 最大體力，並讓周圍直徑 10 公尺的敵人每秒也失去 0.3%（可疊加，最多每秒 3%）；爆炸有 7% 機率立刻結算範圍內剩下的輻射傷害 ×{v3}（冷卻 {cd} 秒）' },
});
D.TRAP = { mineDrop: 6, spiderDrop: 5, throwMax: 10, hype: 4, radT: 8, radPct: 0.3, radCap: 3, radR: 5, radSettle: 0.07, leash: 30 }; // leash：主人離開這麼遠，滿了就回收最舊的那顆
D.OT_R = 6;  // 責任制加班：爆炸半徑
D.DRAC_BLEED = 0.87; // 第 89 輪：德古拉伯爵期間，我方流血＝觸發那下傷害的 87%（總量）
D.CIRCLE_R = { land: 3, btc: 5.5, fire: 2.2 };
D.DOJO = { room: { x0: -12, x1: 12, z0: -142, z1: -120 } }; // 第 48 輪：武道訓練場房間（地圖外面，跟地牢一樣傳送過去）
D.LAND_ALLY = { regen: 1, blk: 15, cdr: 10 }; // 第 47 輪：國土煉成陣：我方站在上面每秒回 1%、格擋 +15%、冷卻 -10%
D.MSL_SPLASH = { r: 1.5, ap: 3.5, k: 0.5 };   // 第 47 輪：飛彈快遞的飛彈爆炸半徑（穿甲飛彈更大）、旁邊敵人吃的傷害倍率
D.SWORD_RANGE = 6;   // 遙控煉金劍的普攻距離   // 魔法陣、燃燒區的半徑（國家鍊金師證照會放大魔法陣）
D.AURA_R = 9 * 1.25;   // 第 38 輪：靈氣範圍 +25%（召喚物不管散多開都吃得到）
D.CURSE_R = 6 * 1.25;  // 詛咒光環
D.HOLY_R = 4 * 1.25;   // 聖火靈氣
})();

// 星際快遞交易所的上市公司及初始股價。
G.D.EXCHANGE_STOCKS = [
  {
    "id": "boss",
    "name": "荒闆財團",
    "color": "#ffd23f",
    "initial": 180
  },
  {
    "id": "cat",
    "name": "吸貓嚕狗集團",
    "color": "#ff6ec7",
    "initial": 64
  },
  {
    "id": "rift",
    "name": "天空洞開採實業",
    "color": "#4dd2ff",
    "initial": 92
  },
  {
    "id": "bio",
    "name": "兩隻雨傘生醫科技",
    "color": "#ff4d4d",
    "initial": 120
  },
  {
    "id": "tsmc",
    "name": "TSMC台雞店餐飲集團",
    "color": "#8dff4f",
    "initial": 150
  },
  {
    "id": "eco",
    "name": "馬爾地夫環保集團",
    "color": "#2fffd0",
    "initial": 48
  },
  {
    "id": "heavy",
    "name": "2B9S生化重工",
    "color": "#b57bff",
    "initial": 110
  }
];

(function () { const D = G.D;
// ══ 第 137 輪：凱莫堡隱藏迴廊＋亞特蘭提斯寶石 ═══════════════════════════════
//   魅魔皇后房（城堡右上角）後牆兩支火把中間可以穿牆 → 往上 12 間房（js/kaer-deep.js，怪物密度 ×6）
//   第 12 間：灰袍法師歐木 → 買「迷之湖水綠寶石」→ 鸚鵡螺號的卡蒂雅「藍綠寶石之謎？」→ 湖中女神加工成「亞特蘭提斯之淚」
//   亞特蘭提斯之淚：守女神模式裡使用 → 全部砲台＋機殼99課被吸進寶石（這次防衛戰不再出現），主角傷害 ×5、夥伴 ×7、召喚物 ×17
D.KAER_DEEP = { lv: [108, 118], dens: 6, gemPrice: 77777, tear: { hero: 7, mate: 17, summon: 17, godHp: 70 } }; // 第 138 輪：主角 ×7、夥伴 ×17、召喚物 ×17、女神 HP +70%
Object.assign(D.QUEST_ITEMS, {
  atlanGem: { n: '迷之湖水綠寶石', icon: '💠', desc: '凱莫堡隱藏迴廊深處，灰袍法師歐木賣給你的吊墜。',
    lore: '一顆菱形的藍綠色寶石吊墜，裡面隱約構出很細微的電路板紋理，感覺很像是很精緻的高科技工藝品。拿去給鸚鵡螺號的成員問問看？' },
  atlanTear: { n: '亞特蘭提斯之淚', icon: '💧', final: true, // 第 138 輪：完結道具，有開關；開著進守女神就直接生效
    desc: '守女神模式專用（效果開啟時，一進防衛戰就生效）：全部砲台＋傭兵（機殼99課）被吸進寶石成為力量，這次防衛戰不再出現；主角任何傷害 ×7、夥伴傷害 ×17、召喚物傷害 ×17、湖中女神最大 HP +70%。',
    lore: '一顆湖水藍綠色的高精度科技寶石，是湖中女神用亞特蘭提斯寶石加工而成的。在守女神的戰役中可以吸取所有力量增強自己的實力。' },
  leviTea: { n: '利維坦珍珠奶茶', icon: '🧋', final: true, // 第 138 輪：凱莫堡珍珠奶茶飲料店（手搖飲店員）
    desc: '鸚鵡螺號潛航（深淵下潛、木頭訓練場）時：潛艇 HP ×2、每秒恢復 HP 5%、傷害 ×1.7、額外減傷 20%；移動時傷害再 +25%；靜止不動時防禦再 +77%、每秒恢復 HP 再 +7%；打倒的敵人會自爆，對周圍 90 公尺內其他敵人造成「牠們目前 HP 7%」的傷害。',
    lore: '神秘的飲料，據說開船的時候喝了可以提神。杯底的珍珠黑得發亮，吸管一插下去，好像聽到深海傳來低沉的吼聲。' },
});
D.KAER_DEEP_TALK = {
  omu: ['……噓，小聲點。外面那些東西聽得到。', '我叫歐木，一個研究者。這條被封起來的迴廊是學院創校時就存在的，連校長老米都不知道。', '我在這裡研究牆壁裡流動的古老能量——它們不是魔法，比較像是……某種很精密的機器在運轉。', '你能一路殺進來，也算有點本事。我這裡有一樣東西，或許你用得上。'],
  omuAgain: ['研究還沒結束。外面的怪物越殺越多，真是麻煩。', '需要什麼就說吧。'],
  omuSell: '這是我在迴廊最深處挖到的寶石：「迷之湖水綠寶石」。裡面的紋路細到不像是人類做得出來的。我研究了好幾年也沒搞懂……你拿去給鸚鵡螺號的成員問問看？他們船上好像有人戴著很像的墜子。',
  omuDone: ['寶石的事，問到什麼了嗎？鸚鵡螺號上那個戴藍色墜子的女孩，也許知道些什麼。'],
  omuPoor: '金幣不夠喔。這東西我研究了好幾年，不能便宜賣。',
  katya: ['……這個，你從哪裡拿到的？', '（卡蒂雅愣了一下，把胸前的藍色墜子拿出來，跟寶石放在一起。兩顆寶石同時微微亮了起來。）', '我……其實是亞特蘭提斯的後裔。這是亞特蘭提斯的「拓樸通量場啟動器」。', '它在特定的人物旁邊會產生共鳴，發出不可思議的力量。可是要怎麼喚醒它，我也不知道……', '去問問湖中女神吧。湖水和亞特蘭提斯，一直都是連在一起的。'],
  god: ['（湖中女神捧起寶石，湖水般的光在她手心流動。）', '……亞特蘭提斯的寶石！好久沒有看到了。', '透過亞特蘭提斯寶石之力，可以增強力量。交給我吧，我幫你加工一下——'],
  godGive: '女神把寶石浸進湖水裡，寶石化成一滴湖水藍綠色的淚珠。「這是『亞特蘭提斯之淚』。下次一起守湖的時候用它，它會把砲台和傭兵的力量全部吸過來，變成你們的力量！」',
  godNoKatya: ['好漂亮的寶石……可是我看不出它是什麼。', '也許先問問鸚鵡螺號上的人？'],
};
D.BOBA = { price: 50000, // 第 138 輪：凱莫堡珍珠奶茶飲料店
  tea: { hp: 2, regen: 5, dmg: 1.7, dr: 20, moveDmg: 25, stillDef: 77, stillRegen: 7 },
  talk: ['歡迎光臨～冰天雪地也要喝珍奶！', '本店招牌是「利維坦珍珠奶茶」，珍珠是從很深很深的海底撈上來的喔。', '聽說開船的時候喝一杯，整個人都醒了！要來一杯嗎？'],
  again: ['歡迎光臨～今天也是全糖去冰嗎？', '利維坦珍珠奶茶還好喝嗎？開船的時候記得喝喔！'],
  give: '店員熟練地搖了搖杯子，插上一根粗吸管遞給你：「一杯利維坦珍珠奶茶！開船的時候喝，保證精神百倍～」',
  poor: '啊……金幣好像不太夠耶。下次再來喔！' };
})();

(function () {
const D = G.D;
// 第 159 輪：賽博主城機殼99課的補給護送。
D.FUEL_ESCORT = {
  name: '補給油罐車',
  hp: 340000, def: 5400, speed: 3.4, wave: 6.2, raidCap: 22,
  stops: [[-30,-2351],[-42,-2342],[-126,-2342],[-126,-2258],[-175,-2220],[-201,-2187],[-205,-2132],[-253,-2132],[-253,-2111]],
  // 第 163 輪：送達後油罐車停在機械眼球右邊（x＋20），車頭朝南，不擋眼球、工坊與地鐵站。
  park: { bear: { x: -253, z: -2111, yaw: 0 }, bull: { x: 209, z: -2111, yaw: Math.PI } },
  clear: [5, 3.6, 2.6],
  intro: [
    '熊市的儲油庫快見底了。我們有一輛裝滿補給的油罐車，得從賽博主城把它護送過去。',
    '城外的拾荒者在盯這批油。請跟在車旁保護它。你離開太遠時，油車會在原地等你。',
  ],
  retry: '我們把油罐車修好了。要從這裡繼續把補給送到熊市嗎？',
  failed: '油罐車撐不住了！我們會留在這裡整修。等你準備好，再過來找我們。',
  blocked: '前面的路堵住了。我把車停在這裡，等你準備好再出發。',
  done: [
    '謝了，補給終於送到熊市了。這次也多虧你們，大家都平安。',
    '我們想告訴你一個祕密。運河之都最左邊有一條隱藏通道，可以走進海裡。海中央一直在發送一個神祕訊號。',
    '有興趣的話可以去看看，說不定有收穫。',
    '牛市那批補給還在賽博主城。我們會先回主城原本集合的地方，你準備好再過來找我。',
  ],
};
// 第 162 輪：第二段從賽博主城出發。保留已在路上的舊存檔路線。
D.FUEL_ESCORT_BULL = {
  hp: 550000, def: 7700, wave: 5.5, raidCap: 25,
  stops: [D.FUEL_ESCORT.stops[0],[-21,-2342],[24,-2311],[69,-2321],[99,-2283],[103,-2244],[106,-2193],[106,-2145],[110,-2111],[134,-2111],[209,-2090],[209,-2111]],
  legacyStops: [[-252,-2111],[-206,-2111],[-172,-2111],[-120,-2111],[-65,-2118],[5,-2110],[61,-2110],[110,-2111],[134,-2111],[209,-2090],[209,-2111]],
  ambushes: {
    3: { id: 'cyberAdam', hp: 1500000, atk: .8, time: 22 },
    6: { id: 'cyberCarrier', hp: 1900000, atk: .8, time: 26 },
  },
  guards: { atk: 17000, hp: 65000, def: 1900, revive: 7 },
  intro: [
    '熊市的儲油庫已經補足了。這一趟要從賽博主城出發，把另一批燃料送到東南方的牛市。',
    '拾荒者還在路上。這次機殼99課七個人跟你一起護送，有重型敵人攔路時，守住油罐車直到對方退走！',
  ],
  retry: '油罐車已經修好，全隊也到齊了。要從這裡繼續前往牛市嗎？',
  done: [
    '燃料送到牛市了。多虧你幫忙，我們和油罐車都到了。',
    '這件不死老Jay的氧氣面罩是我們從舊世界打撈到的，收下吧。',
  ],
};
D.QUEST_ITEMS.oldJayOxygenMask = {
  n: '不死老Jay的氧氣面罩',
  desc: '協助機殼99課把燃料送到牛市後得到的任務道具。',
  lore: '深色橡膠面罩接著一條舊呼吸管。面罩內側有一行刮痕，仔細看還能辨出 Jay 的名字。',
};
Object.assign(D.MOBS, {
  fuelRaidJeep: { n:'魚叉吉普拾荒者', cyber:true, hp:3300, atk:165, def:110, h:4.5, spd:5.2, range:6.1, gap:1.58, ranged:'#f8b88c' },
  fuelRaidCoupe: { n:'長矛老爺車拾荒者', cyber:true, hp:3700, atk:178, def:120, h:4.5, spd:4.35, range:3.6, gap:1.5 },
  fuelRaidBike: { n:'大刀摩托拾荒者', cyber:true, hp:2700, atk:169, def:95, h:4.5, spd:6.2, range:2.55, gap:1.27 },
});

// 第 165 輪：車隊救援和熊市的歷史故事
D.JAY_RESCUE = {
  reward: 'jaySkullWheel',
  route: [
    {x:-256,z:-2316}, {x:-226,z:-2316}, {x:-226,z:-2292}, {x:-256,z:-2292},
  ],
  site: {x:-241,z:-2304},
  lv: 153,
  convoy: [
    {id:'jayScout', model:'jeep', mob:{
      n:'鏽牙吉普', hp:14500, atk:195, def:135, spd:5.2, h:4.7, rad:2.2, range:10, gap:1.6, ranged:'#ffc35b',
      gunSk:{n:7, cd:5.8, range:14, first:1, mul:.45, txt:'格林機槍掃射！'},
    }},
    {id:'jayCannon', model:'tracked', mob:{
      n:'長鉤跑車', hp:18000, atk:218, def:155, spd:4, h:4, rad:2.4, range:8, gap:2, ranged:'#ff9f58',
      cannonSk:{cd:7.3, range:17, first:1.6, mul:1.95, r:3.8, txt:'主砲轟炸！'},
    }},
    {id:'jayMissile', model:'octo', mob:{
      n:'赤潮跑車', hp:16500, atk:204, def:144, spd:4.5, h:4.15, rad:2.5, range:9, gap:1.8, ranged:'#ff7358',
      mslSk:{n:6, cd:8, range:18, first:2.8, mul:.66, r:2.5},
    }},
  ],
  tales: [
    ['1907・銀行恐慌', '紐約信託公司遇上擠兌，股市也承壓。那時美國還沒有央行，摩根召集銀行家一起救急。這場恐慌讓設立中央銀行的聲音越來越大。', 'https://www.federalreservehistory.org/essays/panic-of-1907'],
    ['1929・華爾街崩盤', '十月二十八日黑色星期一，道瓊一天就跌了將近百分之十三，隔天又跌近百分之十二。這次崩盤成了大蕭條最鮮明的記憶之一。銀行倒閉等因素也讓那場經濟危機加劇。', 'https://www.federalreservehistory.org/essays/stock-market-crash-of-1929'],
    ['1987・黑色星期一', '十月十九日，道瓊一天跌掉百分之二十二點六。程式交易和投資組合保險助長了賣壓，美國市場後來引入熔斷機制。', 'https://www.federalreservehistory.org/essays/stock-market-crash-of-1987'],
    ['1997・亞洲金融風暴', '泰國七月讓泰銖浮動，匯率急跌，震盪傳到印尼、南韓等地。外幣債務和資金撤出，讓貨幣與股市的壓力一層層疊上去。', 'https://www.federalreservehistory.org/essays/asian-financial-crisis'],
    ['2000・網路泡沫', '投資人一度搶著買沾上網路題材的公司。那斯達克綜合指數在三月衝上高峰，到了二〇〇二年秋天，已經比高峰低了約四分之三。', 'https://fred.stlouisfed.org/series/NASDAQCOM'],
    ['2008・雷曼兄弟倒閉', '九月，雷曼兄弟聲請破產，早已緊繃的金融市場更加動盪。股價大跌，信用市場也卡住，衝擊很快傳到全球。', 'https://www.federalreservehistory.org/essays/great-recession-and-its-aftermath'],
    ['2010・閃電崩盤', '五月六日，道瓊一度比前一日收盤低近千點，接著在短時間內收復大部分跌幅。監管機關後來發現，大筆股指期貨賣單碰上流動性迅速枯竭，把跌勢放大了。', 'https://www.sec.gov/files/marketevents-report.pdf'],
    ['2020・疫情與熔斷', '疫情讓投資人急著變現，三月美股四次因大盤熔斷而暫停交易。連通常容易買賣的美國公債，也一度難以順利成交。', 'https://www.federalreserve.gov/monetarypolicy/2020-06-mpr-part1.htm'],
    ['2021・遊戲驛站風潮', '一月，遊戲驛站突然成了散戶和社群的焦點，量價大幅震盪。美國證管會追查後發現，回補空頭部位的買單帶動了部分漲勢，之後還有持續的買盤推升股價。', 'https://www.sec.gov/files/staff-report-equity-options-market-struction-conditions-early-2021.pdf'],
    ['2022・升息與科技股回檔', '聯準會三月啟動升息來壓抑高通膨，那斯達克綜合指數全年下跌約三分之一。對那些很久以後才可能賺錢的公司，利率變高時，投資人更難開出高價。', 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20220316a.htm'],
  ],
};
for (const {id,mob} of D.JAY_RESCUE.convoy) D.MOBS[id] = {...mob, cyber:true};
// 第 166 輪：跟小綠／小紫買回戰鬥車後，方向盤變成完結道具（有開關）：開著出城就變成開車
D.JAY_CAR = {
  price: 2770000, hpRatio: 0.3, speed: 4, length: 5.2, // 車子體力＝主角最大體力 30%；移動速度 +300%（×4）；車長約主角身高兩倍
  models: [['jeep', '大腳吉普'], ['tracked', '履帶跑車'], ['octo', '八輪跑車']],
};
D.JAY_FIREWORKS = [ // 跟小紅／小綠放煙火（要先交出不死老Jay的氧氣面罩開通）
  { price: 170000, n: '煙火', shells: 7, time: 4, spread: 9 },
  { price: 1770000, n: '華麗煙火', shells: 18, time: 7, spread: 15 },
  { price: 17770000, n: '超級漂亮全畫面華麗大煙火', shells: 46, time: 12, spread: 26, full: true },
];
{
  const wheelDesc = '中央鑲著一顆骷髏頭的特製方向盤，據說是廢土拾荒者的信仰之物。';
  const carDesc = '完結道具（有開關）：效果開啟時，一走出村莊或安全區域就坐上買回來的戰鬥車。車子體力是主角最大體力的 30%，防禦、閃避跟主角一樣，移動速度 +300%，但不能攻擊；夥伴和召喚物都收進車裡。技能列換成「換車」（大腳吉普、履帶跑車、八輪跑車）和「下車」。下車或車子被打爆後，要回村莊或安全區域再出來才能上車。';
  D.QUEST_ITEMS[D.JAY_RESCUE.reward] = {
    n:'骷髏頭方向盤',
    get desc() { return G.S?.jayCar ? carDesc : wheelDesc; },
    get final() { return !!G.S?.jayCar; },
  };
}
})();
