// 貓狗騎士：所有數值與文字集中在這裡（畫面文字一律用 G.t 翻譯，key＝繁中原文）
window.G = window.G || {};
(function () {
const D = G.D = {};
D.SAVE_KEY = 'meowoof-knights-save-v1';
D.SET_KEY = 'meowoof-knights-settings';
D.DONATE_URL = 'https://www.paypal.com/paypalme/doge9687';
D.SECRET_CODE = '7777777';   // 神秘模式：金幣 9999＋每種貓狗各一隻
D.SECRET_ALL = '0727';       // 全部商品（盔甲、武器、盾牌、馬）＋技能點 999
D.SECRET_LV = '8888';        // 等級 +10（多 10 點技能點）

D.START_GOLD = 100;
// 罐罐：盔甲裡每隻貓狗每次出場要領的薪水；能力越好要越多。罐罐用金幣買
D.START_CANS = 30;
D.CAN_RATE = 10;                     // 固定匯率：10 金幣 = 1 罐罐（兩個方向一樣，照天空裂洞的金幣⇄雲晶）
// 作者其他遊戲（設定、抖內視窗下方）
D.OTHER_GAMES = [
  { i: '☁️', n: '天空裂洞物語', url: 'https://sky-rift-idle.vercel.app' },
  { i: '🐱', n: '喵汪星人吸貓擼狗店', url: 'https://meowoof-shop-2.vercel.app' },
  { i: '🧟', n: '殭屍之王', url: 'https://zombie-king.vercel.app' },
  { i: '🏝', n: '死前去一趟馬爾地夫', url: 'https://maldives-before-i-die.vercel.app' },
  { i: '🚀', n: '星際貨運', url: 'https://star-freight-game.vercel.app' },
];
// 天氣：自動變化時每段持續秒數、各種天氣的機率
D.WEATHER = { min: 70, max: 150, odds: { clear: 0.4, rain: 0.2, snow: 0.2, petal: 0.2 }, icon: { clear: '☀️', rain: '🌧', snow: '❄️', petal: '🌸' } };

// ── 貓狗 ─────────────────────────────────────────────────────────────
// shape：每一列一個字串，H＝頭、B＝身體、L＝腳掌、T＝尾巴、.＝空
// 能力：atk 攻擊、def 防禦、rid 騎術、hp 體力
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
D.PET_ORDER = Object.keys(D.PETS);
D.START_PETS = ['kitten', 'siam', 'shiba', 'loaf', 'dachs', 'calico'];

// ── 盔甲（格子）──────────────────────────────────────────────────────
// grid：. 不能放、o 一般、H 頭盔（每格 +2 體力）、A 手臂（每格 +1 攻擊）、C 胸甲（每格 +1 防禦）、G 腿甲（每格 +1 騎術）
D.SLOT = {
  o: { n: '一般', icon: '' },
  H: { n: '頭盔', icon: '⛑', stat: 'hp', v: 2 },
  A: { n: '手臂', icon: '⚔', stat: 'atk', v: 1 },
  C: { n: '胸甲', icon: '🛡', stat: 'def', v: 1 },
  G: { n: '腿甲', icon: '🐴', stat: 'rid', v: 1 },
};
D.ARMORS = {
  scare: { n: '稻草人的舊盔甲', price: 0, def: 1, hp: 4, color: '#a1887f', trim: '#6d4c41',
    grid: ['.HHH.', 'AoCoA', 'AoCoA', '.ooo.', '.G.G.'], desc: '從田裡借來的，有點小。' },
  iron:  { n: '鐵皮騎士甲', price: 300, def: 3, hp: 8, color: '#b0bec5', trim: '#546e7a',
    grid: ['..HH..', '.HHHH.', 'AACCAA', 'AoCCoA', '.oooo.', '.oooo.', '.GG.GG', '.G..G.'], desc: '標準的騎士盔甲，空間大很多。' },
  royal: { n: '王國聖騎士全身甲', price: 900, def: 6, hp: 14, color: '#fff3c4', trim: '#c79a2c',
    grid: ['..HHH..', '.HHHHH.', 'AAoCoAA', 'AAoCCAA', 'A.CCC.A', '.ooooo.', '.ooooo.', '.GG.GG.', '.GG.GG.'], desc: '金光閃閃，冠軍穿的那種。' },
  dragon:{ n: '龍鱗巨人鎧甲', price: 1800, def: 9, hp: 20, color: '#7fc8c0', trim: '#2f6f68',
    grid: ['...HHH...', '..HHHHH..', '.HHHHHHH.', 'AAAoCoAAA', 'AAoCCCoAA', 'A.oCCCo.A', '..ooooo..', '.ooooooo.', '.GGG.GGG.', '.GGG.GGG.', '.GG...GG.'], desc: '傳說中巨人騎士的龍鱗鎧甲，裡面大到可以開派對。' },
};
D.ARMOR_ORDER = Object.keys(D.ARMORS);
// 塞滿的獎勵：塞滿比例 → 全能力加成
D.FILL_BONUS = [[1, 0.3, '完美塞滿'], [0.9, 0.15, '幾乎塞滿'], [0.75, 0.05, '還有點空隙']];
// 相鄰加成：貓貼貓、狗貼狗（每一組相鄰）
D.SYNERGY = { cat: { stat: 'rid', v: 1, n: '喵喵共鳴' }, dog: { stat: 'def', v: 1, n: '汪汪團結' } };

// ── 武器 ─────────────────────────────────────────────────────────────
D.LANCES = {
  wood:  { n: '木頭長槍', price: 0, atk: 1, color: '#c8a26b', desc: '一戳就斷。' },
  iron:  { n: '鐵頭長槍', price: 150, atk: 4, color: '#90a4ae', desc: '槍頭包了鐵皮。' },
  knight:{ n: '騎士長槍', price: 450, atk: 8, color: '#5c6bc0', desc: '掛著藍金旗幟的正式比武用槍。' },
  solar: { n: '黑金太陽矛', price: 950, atk: 12, color: '#ffd27a', desc: '刻著太陽紋章的黑鋼長矛。' },
};
D.SWORDS = {
  wood:  { n: '木劍', price: 0, atk: 1, color: '#c8a26b', desc: '練習用的。' },
  iron:  { n: '鐵劍', price: 150, atk: 4, color: '#b0bec5', desc: '村裡鐵匠打的。' },
  steel: { n: '精鋼騎士劍', price: 450, atk: 8, color: '#e3f2fd', desc: '劍身會反光，很帥。' },
};
// 盾牌：def 防禦、hp 體力、blk 格擋率%（格擋時傷害只剩 30%）
D.SHIELDS = {
  wood:  { n: '木頭圓盾', price: 0, def: 1, hp: 0, blk: 5, color: '#c8a26b', desc: '鍋蓋改的。' },
  iron:  { n: '鐵皮鳶盾', price: 160, def: 3, hp: 6, blk: 10, color: '#90a4ae', desc: '上面畫了一個肉球。' },
  tower: { n: '紅底尖盾', price: 480, def: 6, hp: 12, blk: 15, color: '#5c6bc0', desc: '紅色盾面上有一道金紋。' },
  royal: { n: '金邊太陽盾', price: 950, def: 9, hp: 20, blk: 20, color: '#c79a2c', desc: '王國冠軍用的同款。' },
};
// ── 馬 ──────────────────────────────────────────────────────────────
// spd 速度（衝鋒力道）、steady 穩定（瞄準晃動越小）
D.HORSES = {
  donkey: { n: '老驢子', price: 0, spd: 2, steady: 2, color: '#9e9e9e', mane: '#616161', desc: '走得慢，但很努力。', donkey: true },
  pony:   { n: '棕色小馬', price: 120, spd: 4, steady: 4, color: '#a0522d', mane: '#4e2a14', desc: '溫順的小馬。' },
  white:  { n: '白色戰馬', price: 380, spd: 7, steady: 6, color: '#f5f5f5', mane: '#cfd8dc', desc: '受過訓練的戰馬。' },
  black:  { n: '黑色駿馬', price: 700, spd: 10, steady: 5, color: '#2b2b33', mane: '#111', desc: '衝很快，但脾氣有點大。' },
};

// ── 比武大會 ─────────────────────────────────────────────────────────
// 對手：atk/def/rid/hp、spd（馬）、skill（瞄準/讀招 0~1）、reward 金幣、pet 第一次打贏送的貓狗
// 對手：jb＝衝鋒時身上的 buff [種類, 數值]；sk＝劍術比武會放的技能（D.ESK）
D.JOUST = [
  { n: '稻草人訓練假人', atk: 5, def: 5, rid: 3, hp: 20, spd: 1, skill: 0.1, reward: 40, pet: null, color: '#c8a26b', jb: [] },
  { n: '鐵罐頭爵士', atk: 16, def: 14, rid: 12, hp: 60, spd: 3, skill: 0.3, reward: 70, pet: 'pug', color: '#90a4ae', jb: [['atk', 15]] },
  { n: '胡蘿蔔男爵', atk: 28, def: 24, rid: 22, hp: 100, spd: 5, skill: 0.45, reward: 130, pet: 'corgi', color: '#ff8a3d', jb: [['atk', 20], ['dr', 12]] },
  { n: '三層下巴公爵', atk: 42, def: 36, rid: 34, hp: 150, spd: 7, skill: 0.6, reward: 220, pet: 'golden', color: '#8e44ad', jb: [['atk', 25], ['dr', 15], ['crit', 15], ['poison', 15]] },
  { n: '王國冠軍・獅心艾德溫', atk: 60, def: 52, rid: 48, hp: 210, spd: 9, skill: 0.75, reward: 400, pet: 'pyr', color: '#c0392b', jb: [['atk', 30], ['dr', 20], ['mend', 8], ['blind', 15]] },
];
D.DUEL = [
  { n: '見習侍從小湯姆', atk: 7, def: 5, rid: 3, hp: 30, skill: 0.1, reward: 35, pet: null, color: '#7cb342', sk: [] },
  { n: '醉醺醺的傭兵', atk: 19, def: 15, rid: 12, hp: 80, skill: 0.25, reward: 60, pet: 'blackcat', color: '#8d6e63', sk: ['slash'] },
  { n: '雙刀女騎士羅莎', atk: 32, def: 26, rid: 24, hp: 130, skill: 0.45, reward: 120, pet: 'husky', color: '#e91e63', sk: ['slash', 'dance'] },
  { n: '黑影騎士', atk: 47, def: 40, rid: 36, hp: 190, skill: 0.6, reward: 200, pet: 'tabby', color: '#37474f', sk: ['slash', 'bash', 'roar', 'venom'] },
  { n: '劍聖・白鬍子老爹', atk: 64, def: 56, rid: 50, hp: 260, skill: 0.75, reward: 360, pet: 'persian', color: '#eceff1', sk: ['slash', 'bash', 'heal', 'roar', 'flash', 'venom'] },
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
// 攻速：每 1 點騎術 = 攻速 +0.6%；劍術→普攻間隔變短，騎馬衝鋒→每 1% 攻速傷害 +0.5%
D.ASPD_PER_RID = 0.6;
D.ASPD_JOUST = 0.5;
D.PRESET_MAX = 6;      // 盔甲配置可以記住幾組
D.JB_MAX = 3;          // 衝鋒前最多選幾個 buff（劍術比武也是 3 個）
D.DUEL_SK_MAX = 3;     // 劍術比武最多帶幾個主動技能（照順序自動放）
D.DUEL_TIME = 60;      // 劍術比武時間上限（秒），到了雙方都沒倒＝平手
D.BASE_CRIT = 5;       // 基礎暴擊率%
D.CRIT_MUL = 1.6;
D.POISON_MAX = 5;      // 中毒最多疊幾層

// ── 等級與技能 ───────────────────────────────────────────────────────
D.LV_MAX = 30;
D.xpNeed = lv => 40 + 30 * (lv - 1);
D.XP = { win: [30, 45, 65, 90, 120], lose: 8, draw: 15 };
// 技能樹：row 0~3 需要的等級
D.ROW_LV = [1, 3, 6, 10];
// 五大系統
D.TREES = [
  { id: 'hex', n: '附魔', icon: '🧪', desc: '流血、中毒、致盲、破防、虛弱：讓對手越打越慘' },
  { id: 'tank', n: '防禦刮痧', icon: '🛡', desc: '拼防禦、格擋反擊、反彈傷害、打一下吸一口血' },
  { id: 'crit', n: '爆擊賭狗', icon: '🎲', desc: '堆暴擊率、暴擊傷害，賭一把就是爽' },
  { id: 'joust', n: '騎士衝鋒', icon: '🐎', desc: '騎馬衝鋒專用的 buff 與馬術' },
  { id: 'paw', n: '貓狗之力', icon: '🐾', desc: '回血、加速、呼嚕呼嚕，貓狗的支援' },
  { id: 'rage', n: '狂戰熱血', icon: '🔥', desc: '攻速越堆越快、血越少打越痛，連打到對手站不起來' },
];
D.TREE_ON_MAX = 3;     // 6 大體系最多同時開啟幾個（關閉的體系點數保留但不生效）
D.SP_PER_LV = 6;
D.TREES_DEFAULT = ['crit', 'tank', 'joust']; // 新玩家預設開啟的 3 個體系       // 每升一級給幾點技能點（開場也是 6 點）
// type：passive 被動（ps＝加到哪個能力）、jbuff 衝鋒前可選的 buff、active 劍術比武的主動技能（有 jb＝也能當衝鋒 buff，jv＝衝鋒 buff 用的數值）
// v(lv)＝數值；desc 裡的 {v}{d}{j}{cd} 會被換成數值
D.SKILLS = {
  // 1. 附魔
  e_bleed:  { tree: 'hex', row: 0, col: 0, n: '鋒刃附魔', icon: '🩸', type: 'passive', ps: 'bleedP', v: l => 6 + 3 * l, d: () => 25, desc: '被動：攻擊有 {v}% 機率讓對手流血（每秒 {d}% 攻擊力，持續 4 秒；衝鋒時回合結束一次結算）' },
  e_poison: { tree: 'hex', row: 0, col: 2, n: '毒牙', icon: '🧪', type: 'active', jb: 'poison', cd: 8, v: l => 15 + 4 * l, desc: '主動：讓對手中毒，每秒受到 {v}% 攻擊力傷害，持續 6 秒，最多疊 5 層（冷卻 {cd} 秒）／衝鋒 buff：命中讓對手中毒，每回合結束受到 {v}% 攻擊力傷害（可疊加）' },
  e_blind:  { tree: 'hex', row: 1, col: 0, n: '閃光粉', icon: '✨', type: 'active', jb: 'blind', cd: 14, req: ['e_bleed'], v: l => 15 + 3 * l, d: () => 4, desc: '主動：致盲對手 {d} 秒，命中率 -{v}%（冷卻 {cd} 秒）／衝鋒 buff：對手命中率 -{v}%' },
  e_break:  { tree: 'hex', row: 1, col: 2, n: '破甲咒', icon: '🔨', type: 'active', jb: 'break', cd: 12, req: ['e_poison'], v: l => 15 + 3 * l, d: () => 6, desc: '主動：破防，對手防禦 -{v}% 持續 {d} 秒（冷卻 {cd} 秒）／衝鋒 buff：對手防禦 -{v}%' },
  e_amp:    { tree: 'hex', row: 2, col: 0, n: '毒素增幅', icon: '☠', type: 'passive', ps: 'dotAmp', req: ['e_blind'], v: l => 10 * l, desc: '被動：流血、中毒傷害 +{v}%' },
  e_hex:    { tree: 'hex', row: 2, col: 2, n: '虛弱詛咒', icon: '🌀', type: 'active', jb: 'weaken', cd: 16, req: ['e_break'], v: l => 12 + 3 * l, d: () => 6, desc: '主動：對手攻擊 -{v}%、攻速變慢 {v}%÷2，持續 {d} 秒（冷卻 {cd} 秒）／衝鋒 buff：對手衝鋒傷害 -{v}%' },
  e_plague: { tree: 'hex', row: 3, col: 1, n: '萬毒爆發', icon: '💥', type: 'active', cd: 18, req: ['e_amp', 'e_hex'], v: l => 60 + 12 * l, desc: '主動：對手身上每有一種負面狀態，就造成 {v}% 傷害（冷卻 {cd} 秒）' },
  // 2. 防禦刮痧
  d_wall:   { tree: 'tank', row: 0, col: 0, n: '鐵壁', icon: '🧱', type: 'passive', ps: 'defP', v: l => 5 * l, desc: '被動：防禦 +{v}%' },
  d_thorn:  { tree: 'tank', row: 0, col: 2, n: '尖刺盔甲', icon: '🌵', type: 'passive', ps: 'thorns', v: l => 5 + 3 * l, desc: '被動：反彈 {v}% 受到的傷害（兩種比武都有效）' },
  d_guard:  { tree: 'tank', row: 1, col: 0, n: '舉盾', icon: '🛡', type: 'active', jb: 'dr', cd: 14, req: ['d_wall'], v: l => Math.min(50, 10 + 3 * l), d: () => 5, desc: '主動：{d} 秒內格擋率 +{v}%、受到傷害 -{v}%（冷卻 {cd} 秒）／衝鋒 buff：受到傷害 -{v}%' },
  d_bash:   { tree: 'tank', row: 1, col: 2, n: '盾擊', icon: '🔰', type: 'active', cd: 10, req: ['d_thorn'], v: l => 80 + 10 * l, d: l => +(1 + 0.1 * l).toFixed(1), desc: '主動：造成 {v}% 傷害並暈眩 {d} 秒（冷卻 {cd} 秒）' },
  d_counter:{ tree: 'tank', row: 2, col: 0, n: '反擊架勢', icon: '↩', type: 'passive', ps: 'counter', req: ['d_guard'], v: l => 40 + 8 * l, desc: '被動：格擋成功時立刻反擊，造成 {v}% 傷害' },
  d_leech:  { tree: 'tank', row: 2, col: 2, n: '刮痧回血', icon: '🩹', type: 'passive', ps: 'leech', req: ['d_bash'], v: l => 3 + 2 * l, desc: '被動：造成傷害的 {v}% 回復自己的體力' },
  d_fort:   { tree: 'tank', row: 3, col: 1, n: '不動要塞', icon: '🏰', type: 'active', jb: 'thorns', cd: 22, req: ['d_counter', 'd_leech'], v: l => 20 + 6 * l, d: () => 6, desc: '主動：{d} 秒內受到傷害 -{v}%、反彈傷害加倍（冷卻 {cd} 秒）／衝鋒 buff：反彈 {v}% 受到的傷害' },
  // 3. 爆擊賭狗
  c_eye:    { tree: 'crit', row: 0, col: 0, n: '鷹眼', icon: '👁', type: 'passive', ps: 'crit', v: l => 2 * l, desc: '被動：暴擊率 +{v}%' },
  c_slash:  { tree: 'crit', row: 0, col: 2, n: '重斬', icon: '🗡', type: 'active', cd: 6, v: l => 180 + 20 * l, desc: '主動：造成 {v}% 傷害（冷卻 {cd} 秒）' },
  c_dmg:    { tree: 'crit', row: 1, col: 0, n: '致命一擊', icon: '💢', type: 'passive', ps: 'critDmg', req: ['c_eye'], v: l => 10 * l, desc: '被動：暴擊傷害 +{v}%' },
  c_lucky:  { tree: 'crit', row: 1, col: 2, n: '幸運貓爪', icon: '🍀', type: 'jbuff', jb: 'crit', req: ['c_slash'], v: l => 8 + 3 * l, desc: '衝鋒 buff：暴擊率 +{v}%' },
  c_gamble: { tree: 'crit', row: 2, col: 0, n: '賭一把', icon: '🎲', type: 'active', jb: 'gamble', cd: 10, req: ['c_dmg'], v: l => 150 + 30 * l, jv: l => 40 + 10 * l, desc: '主動：50% 機率造成 {v}% 傷害且必定暴擊，失敗會被反噬 10% 體力（冷卻 {cd} 秒）／衝鋒 buff：每回合 50% 機率傷害 +{j}%，否則 -40%' },
  c_combo:  { tree: 'crit', row: 2, col: 2, n: '連斬', icon: '✴', type: 'active', cd: 12, req: ['c_lucky'], v: l => 50 + 8 * l, desc: '主動：連續 4 下，每下 {v}% 傷害（冷卻 {cd} 秒）' },
  c_ult:    { tree: 'crit', row: 3, col: 1, n: '奧義・貓狗一閃', icon: '💫', type: 'active', cd: 25, req: ['c_gamble', 'c_combo'], v: l => 300 + 40 * l, desc: '主動：造成 {v}% 傷害，必定暴擊（冷卻 {cd} 秒）' },
  // 4. 騎士衝鋒
  j_horn:   { tree: 'joust', row: 0, col: 0, n: '衝鋒號角', icon: '📯', type: 'jbuff', jb: 'atk', v: l => 10 + 4 * l, desc: '衝鋒 buff：衝鋒傷害 +{v}%' },
  j_ride:   { tree: 'joust', row: 0, col: 2, n: '騎乘訓練', icon: '🏇', type: 'passive', ps: 'jpow', v: l => 4 * l, desc: '被動：騎馬衝鋒力量 +{v}%' },
  j_fury:   { tree: 'joust', row: 1, col: 0, n: '狂暴衝刺', icon: '😤', type: 'jbuff', jb: 'first', req: ['j_horn'], v: l => 40 + 12 * l, desc: '衝鋒 buff：第 1 回合傷害 +{v}%' },
  j_mend:   { tree: 'joust', row: 1, col: 2, n: '馬上回復', icon: '💚', type: 'jbuff', jb: 'mend', req: ['j_ride'], v: l => 5 + 2 * l, desc: '衝鋒 buff：每回合結束回復 {v}% 體力' },
  j_steed:  { tree: 'joust', row: 2, col: 0, n: '馬術精通', icon: '🐴', type: 'passive', ps: 'ridP', req: ['j_fury'], v: l => 5 * l, desc: '被動：騎術 +{v}%（劍術出手更快、閃避更高）' },
  j_dodge:  { tree: 'joust', row: 2, col: 2, n: '側身閃避', icon: '💨', type: 'jbuff', jb: 'dodge', req: ['j_mend'], v: l => 8 + 3 * l, desc: '衝鋒 buff：閃避 +{v}%' },
  j_thunder:{ tree: 'joust', row: 3, col: 1, n: '雷霆一擊', icon: '⚡', type: 'jbuff', jb: 'thunder', req: ['j_steed', 'j_dodge'], v: l => 20 + 10 * l, desc: '衝鋒 buff：第 3 回合必定暴擊，暴擊傷害 +{v}%' },
  // 5. 貓狗之力
  p_cat:    { tree: 'paw', row: 0, col: 0, n: '喵喵靈巧', icon: '🐱', type: 'passive', ps: 'dodge', v: l => +(1.5 * l).toFixed(1), desc: '被動：閃避 +{v}%（兩種比武都有效）' },
  p_dog:    { tree: 'paw', row: 0, col: 2, n: '汪汪強壯', icon: '🐶', type: 'passive', ps: 'hp', v: l => 5 * l, desc: '被動：體力 +{v}%' },
  p_dance:  { tree: 'paw', row: 1, col: 0, n: '貓步舞', icon: '💃', type: 'active', cd: 14, req: ['p_cat'], v: l => 30 + 7 * l, d: () => 6, desc: '主動：{d} 秒內攻擊速度 +{v}%（冷卻 {cd} 秒）' },
  p_lick:   { tree: 'paw', row: 1, col: 2, n: '舔舔療傷', icon: '👅', type: 'active', cd: 15, req: ['p_dog'], v: l => 12 + 3 * l, desc: '主動：回復 {v}% 體力（冷卻 {cd} 秒）' },
  p_purr:   { tree: 'paw', row: 2, col: 0, n: '呼嚕呼嚕', icon: '😽', type: 'passive', ps: 'regen', req: ['p_dance'], v: l => +(0.3 * l).toFixed(1), desc: '被動：每秒回復 {v}% 體力（衝鋒每回合結束回復 5 倍）' },
  p_roar:   { tree: 'paw', row: 2, col: 2, n: '汪汪咆哮', icon: '📢', type: 'active', jb: 'weaken', cd: 16, req: ['p_lick'], v: l => 15 + 3 * l, d: () => 6, desc: '主動：對手攻擊 -{v}% 持續 {d} 秒（冷卻 {cd} 秒）／衝鋒 buff：對手衝鋒傷害 -{v}%' },
  p_union:  { tree: 'paw', row: 3, col: 1, n: '貓狗合體', icon: '💞', type: 'passive', ps: 'all', req: ['p_purr', 'p_roar'], v: l => 3 * l, desc: '被動：全部能力 +{v}%' },
  // 6. 狂戰熱血
  r_swift:  { tree: 'rage', row: 0, col: 0, n: '疾風步', icon: '🌪', type: 'passive', ps: 'aspdP', v: l => 3 * l, desc: '被動：攻速 +{v}%（劍術出手更快、騎馬衝鋒傷害更高）' },
  r_slam:   { tree: 'rage', row: 0, col: 2, n: '猛擊', icon: '👊', type: 'active', cd: 7, v: l => 150 + 15 * l, desc: '主動：造成 {v}% 傷害（冷卻 {cd} 秒）' },
  r_blood:  { tree: 'rage', row: 1, col: 0, n: '熱血沸騰', icon: '❤‍🔥', type: 'passive', ps: 'rageAtk', req: ['r_swift'], v: l => 8 + 4 * l, desc: '被動：體力低於 50% 時，攻擊 +{v}%（兩種比武都有效）' },
  r_war:    { tree: 'rage', row: 1, col: 2, n: '戰吼', icon: '🗣', type: 'jbuff', jb: 'atk', req: ['r_slam'], v: l => 8 + 3 * l, desc: '衝鋒 buff：衝鋒傷害 +{v}%' },
  r_frenzy: { tree: 'rage', row: 2, col: 0, n: '狂暴', icon: '😡', type: 'active', cd: 15, req: ['r_blood'], v: l => 25 + 6 * l, d: () => 6, desc: '主動：{d} 秒內攻速 +{v}%、攻擊 +{v}%÷2（冷卻 {cd} 秒）' },
  r_whirl:  { tree: 'rage', row: 2, col: 2, n: '旋風斬', icon: '🌀', type: 'active', cd: 12, req: ['r_war'], v: l => 60 + 8 * l, desc: '主動：連續 3 下，每下 {v}% 傷害（冷卻 {cd} 秒）' },
  r_ult:    { tree: 'rage', row: 3, col: 1, n: '血祭狂怒', icon: '🩸', type: 'active', cd: 25, req: ['r_frenzy', 'r_whirl'], v: l => 40 + 8 * l, d: () => 6, desc: '主動：犧牲 10% 體力，{d} 秒內攻速 +100%、攻擊 +{v}%（冷卻 {cd} 秒）' },
};
D.SKILL_MAX = 10;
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
];

// ── 村莊 ─────────────────────────────────────────────────────────────
// 建築位置（x, z）；door 是門口互動點
D.PLACES = {
// npc＝門口 NPC 站的位置；door＝玩家跟 NPC 交易時站的位置（在 NPC 前面，不會貼著房子）
  smith: { n: '武器盔甲店', x: -12, z: -4, npc: [-12, -0.1], door: [-12, 1.4] },
  stable:{ n: '馬廄', x: 13, z: -4, npc: [9.3, -0.1], door: [9.3, 1.3] },
  arena: { n: '比武大會場地', x: 0, z: -27, npc: [2, -14.4], door: [0.6, -13.2] },
  home:  { n: '浪浪動物之家', x: -2, z: 12, npc: [-2, 15.2], door: [-2, 16.6] },
};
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
D.CUSTOM_MAX = 1.2;          // 自訂能力值最多可以到基準的幾倍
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
};
})();
