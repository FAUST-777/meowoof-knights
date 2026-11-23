// 貓狗騎士：所有數值與文字集中在這裡（畫面文字一律用 G.t 翻譯，key＝繁中原文）
window.G = window.G || {};
(function () {
const D = G.D = {};
D.SAVE_KEY = 'meowoof-knights-save-v1';
D.SET_KEY = 'meowoof-knights-settings';
D.DONATE_URL = 'https://www.paypal.com/paypalme/doge9687';
D.SECRET_CODE = '7777777';   // 神秘模式：金幣 9999＋每種貓狗各一隻
D.SECRET_ALL = '0727';       // 全部商品（盔甲、武器、盾牌、馬）
D.SECRET_LV = '8888';        // 等級 +10（多 10 點技能點）

D.START_GOLD = 100;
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
  knight:{ n: '騎士長槍', price: 450, atk: 8, color: '#5c6bc0', desc: '有螺旋紋的正式比武用槍。' },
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
  tower: { n: '騎士塔盾', price: 480, def: 6, hp: 12, blk: 15, color: '#5c6bc0', desc: '大到可以躲兩隻柯基。' },
  royal: { n: '獅心紋章盾', price: 950, def: 9, hp: 20, blk: 20, color: '#c79a2c', desc: '王國冠軍用的同款。' },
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
  { n: '稻草人訓練假人', atk: 5, def: 5, rid: 3, hp: 20, spd: 1, skill: 0.1, reward: 30, pet: null, color: '#c8a26b', jb: [] },
  { n: '鐵罐頭爵士', atk: 16, def: 14, rid: 12, hp: 60, spd: 3, skill: 0.3, reward: 70, pet: 'pug', color: '#90a4ae', jb: [['atk', 15]] },
  { n: '胡蘿蔔男爵', atk: 28, def: 24, rid: 22, hp: 100, spd: 5, skill: 0.45, reward: 130, pet: 'corgi', color: '#ff8a3d', jb: [['atk', 20], ['dr', 12]] },
  { n: '三層下巴公爵', atk: 42, def: 36, rid: 34, hp: 150, spd: 7, skill: 0.6, reward: 220, pet: 'golden', color: '#8e44ad', jb: [['atk', 25], ['dr', 15], ['crit', 15]] },
  { n: '王國冠軍・獅心艾德溫', atk: 60, def: 52, rid: 48, hp: 210, spd: 9, skill: 0.75, reward: 400, pet: 'pyr', color: '#c0392b', jb: [['atk', 30], ['dr', 20], ['mend', 8]] },
];
D.DUEL = [
  { n: '見習侍從小湯姆', atk: 7, def: 5, rid: 3, hp: 30, skill: 0.1, reward: 25, pet: null, color: '#7cb342', sk: [] },
  { n: '醉醺醺的傭兵', atk: 19, def: 15, rid: 12, hp: 80, skill: 0.25, reward: 60, pet: 'blackcat', color: '#8d6e63', sk: ['slash'] },
  { n: '雙刀女騎士羅莎', atk: 32, def: 26, rid: 24, hp: 130, skill: 0.45, reward: 120, pet: 'husky', color: '#e91e63', sk: ['slash', 'dance'] },
  { n: '黑影騎士', atk: 47, def: 40, rid: 36, hp: 190, skill: 0.6, reward: 200, pet: 'tabby', color: '#37474f', sk: ['slash', 'bash', 'roar'] },
  { n: '劍聖・白鬍子老爹', atk: 64, def: 56, rid: 50, hp: 260, skill: 0.75, reward: 360, pet: 'persian', color: '#eceff1', sk: ['slash', 'bash', 'heal', 'roar'] },
];
// 對手的劍術技能
D.ESK = {
  slash: { n: '重斬', mul: 1.8, cd: 7 },
  bash:  { n: '盾擊', mul: 0.8, stun: 1.2, cd: 11 },
  heal:  { n: '療傷', heal: 0.15, cd: 14 },
  roar:  { n: '怒吼', atkDown: 0.2, dur: 5, cd: 13 },
  dance: { n: '劍舞', aspd: 0.4, dur: 5, cd: 14 },
};
// 衝鋒 buff 種類（技能或對手身上）的顯示
D.JB = { atk: '衝鋒傷害 +{v}%', crit: '暴擊率 +{v}%', dr: '受到傷害 -{v}%', first: '第 1 回合傷害 +{v}%', mend: '每回合回復 {v}% 體力', thunder: '第 3 回合必定暴擊、暴擊傷害 +{v}%', dodge: '閃避 +{v}%', thorns: '反彈 {v}% 受到的傷害', weaken: '對手衝鋒傷害 -{v}%' };
D.JB_MAX = 3;          // 衝鋒前最多選幾個 buff
D.DUEL_TIME = 60;      // 劍術比武時間上限（秒），到了雙方都沒倒＝平手
D.BASE_CRIT = 5;       // 基礎暴擊率%
D.CRIT_MUL = 1.6;

// ── 等級與技能 ───────────────────────────────────────────────────────
D.LV_MAX = 30;
D.xpNeed = lv => 40 + 30 * (lv - 1);
D.XP = { win: [30, 45, 65, 90, 120], lose: 8, draw: 15 };
// 技能樹：row 0~3 需要的等級
D.ROW_LV = [1, 3, 6, 10];
D.TREES = [
  { id: 'joust', n: '騎士衝鋒', icon: '🐎' },
  { id: 'sword', n: '劍術', icon: '⚔' },
  { id: 'paw', n: '貓狗之力', icon: '🐾' },
];
// type：passive 被動、jbuff 衝鋒前可選的 buff、active 劍術比武的主動技能（可同時有 jb＝也能當衝鋒 buff）
// v(lv)＝數值；desc 裡的 {v}{d} 會被換成數值
D.SKILLS = {
  j_horn:   { tree: 'joust', row: 0, col: 0, n: '衝鋒號角', icon: '📯', type: 'jbuff', jb: 'atk', v: l => 10 + 4 * l, desc: '衝鋒 buff：衝鋒傷害 +{v}%' },
  j_ride:   { tree: 'joust', row: 0, col: 2, n: '騎乘訓練', icon: '🏇', type: 'passive', v: l => 4 * l, desc: '被動：騎馬衝鋒力量 +{v}%' },
  j_lance:  { tree: 'joust', row: 1, col: 0, n: '精準槍尖', icon: '🎯', type: 'jbuff', jb: 'crit', req: ['j_horn'], v: l => 8 + 3 * l, desc: '衝鋒 buff：暴擊率 +{v}%' },
  j_wall:   { tree: 'joust', row: 1, col: 2, n: '鐵壁衝鋒', icon: '🧱', type: 'jbuff', jb: 'dr', req: ['j_ride'], v: l => Math.min(50, 8 + 3 * l), desc: '衝鋒 buff：受到傷害 -{v}%' },
  j_fury:   { tree: 'joust', row: 2, col: 0, n: '狂暴衝刺', icon: '💢', type: 'jbuff', jb: 'first', req: ['j_horn'], v: l => 40 + 12 * l, desc: '衝鋒 buff：第 1 回合傷害 +{v}%' },
  j_mend:   { tree: 'joust', row: 2, col: 2, n: '馬上回復', icon: '💚', type: 'jbuff', jb: 'mend', req: ['j_wall'], v: l => 5 + 2 * l, desc: '衝鋒 buff：每回合結束回復 {v}% 體力' },
  j_thunder:{ tree: 'joust', row: 3, col: 1, n: '雷霆一擊', icon: '⚡', type: 'jbuff', jb: 'thunder', req: ['j_lance', 'j_fury'], v: l => 20 + 10 * l, desc: '衝鋒 buff：第 3 回合必定暴擊，暴擊傷害 +{v}%' },
  s_slash:  { tree: 'sword', row: 0, col: 0, n: '重斬', icon: '🗡', type: 'active', cd: 6, v: l => 180 + 20 * l, desc: '主動：造成 {v}% 傷害（冷卻 {cd} 秒）' },
  s_basic:  { tree: 'sword', row: 0, col: 2, n: '劍術基礎', icon: '📘', type: 'passive', v: l => 4 * l, desc: '被動：劍術攻擊 +{v}%' },
  s_bash:   { tree: 'sword', row: 1, col: 0, n: '盾擊', icon: '🛡', type: 'active', cd: 10, req: ['s_slash'], v: l => 80 + 10 * l, d: l => +(1 + 0.1 * l).toFixed(1), desc: '主動：造成 {v}% 傷害並暈眩 {d} 秒（冷卻 {cd} 秒）' },
  s_dance:  { tree: 'sword', row: 1, col: 2, n: '劍舞', icon: '🌀', type: 'active', cd: 14, req: ['s_basic'], v: l => 30 + 7 * l, d: () => 6, desc: '主動：{d} 秒內攻擊速度 +{v}%（冷卻 {cd} 秒）' },
  s_combo:  { tree: 'sword', row: 2, col: 0, n: '連斬', icon: '✴', type: 'active', cd: 12, req: ['s_slash'], v: l => 50 + 8 * l, desc: '主動：連續 4 下，每下 {v}% 傷害（冷卻 {cd} 秒）' },
  s_break:  { tree: 'sword', row: 2, col: 2, n: '破甲', icon: '🔨', type: 'passive', req: ['s_basic'], v: l => 5 + 4 * l, desc: '被動：劍術比武無視對手 {v}% 防禦' },
  s_ult:    { tree: 'sword', row: 3, col: 1, n: '奧義・貓狗一閃', icon: '💫', type: 'active', cd: 25, req: ['s_combo', 's_dance'], v: l => 300 + 40 * l, desc: '主動：造成 {v}% 傷害，必定暴擊（冷卻 {cd} 秒）' },
  p_cat:    { tree: 'paw', row: 0, col: 0, n: '喵喵靈巧', icon: '🐱', type: 'passive', v: l => +(1.5 * l).toFixed(1), desc: '被動：閃避 +{v}%（兩種比武都有效）' },
  p_dog:    { tree: 'paw', row: 0, col: 2, n: '汪汪強壯', icon: '🐶', type: 'passive', v: l => 5 * l, desc: '被動：體力 +{v}%' },
  p_dodge:  { tree: 'paw', row: 1, col: 0, n: '貓咪迴避', icon: '💨', type: 'jbuff', jb: 'dodge', req: ['p_cat'], v: l => 8 + 3 * l, desc: '衝鋒 buff：閃避 +{v}%' },
  p_lick:   { tree: 'paw', row: 1, col: 2, n: '舔舔療傷', icon: '👅', type: 'active', cd: 15, req: ['p_dog'], v: l => 12 + 3 * l, desc: '主動：回復 {v}% 體力（冷卻 {cd} 秒）' },
  p_fluff:  { tree: 'paw', row: 2, col: 0, n: '炸毛反擊', icon: '⚡', type: 'jbuff', jb: 'thorns', req: ['p_dodge'], v: l => 15 + 5 * l, desc: '衝鋒 buff：反彈 {v}% 受到的傷害' },
  p_roar:   { tree: 'paw', row: 2, col: 2, n: '汪汪咆哮', icon: '📢', type: 'active', jb: 'weaken', cd: 16, req: ['p_dog'], v: l => 15 + 3 * l, d: () => 6, desc: '主動：對手攻擊 -{v}% 持續 {d} 秒（冷卻 {cd} 秒）／也能當衝鋒 buff：對手衝鋒傷害 -{v}%' },
  p_union:  { tree: 'paw', row: 3, col: 1, n: '貓狗合體', icon: '💞', type: 'passive', req: ['p_fluff', 'p_roar'], v: l => 3 * l, desc: '被動：全部能力 +{v}%' },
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
  '打開🧩盔甲，把貓狗拖進格子；按「旋轉」或滑鼠右鍵轉方向。',
  '塞滿 100% 有「完美塞滿」加成：全部能力 +30%。',
  '貓貼著貓、狗貼著狗會有額外加成。',
  '頭盔、手臂、胸甲、腿甲的格子各有不同加成。',
  '村子裡會有流浪貓狗，走過去就能收養。',
];

// ── 村莊 ─────────────────────────────────────────────────────────────
// 建築位置（x, z）；door 是門口互動點
D.PLACES = {
  smith: { n: '武器盔甲店', x: -12, z: -4, door: [-12, -0.6] },
  stable:{ n: '馬廄', x: 13, z: -4, door: [10.5, -0.2] },
  arena: { n: '比武大會場地', x: 0, z: -27, door: [0, -15.5] },
  home:  { n: '貓狗小屋', x: -2, z: 12, door: [-2, 14.6] },
};
D.STRAY_MAX = 3;          // 村子裡同時最多幾隻流浪貓狗
D.STRAY_EVERY = 45;       // 幾秒冒出一隻
D.ADOPT_MUL = 0.6;        // 收養價格＝貓狗價格 × 這個
})();
