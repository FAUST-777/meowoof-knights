// 鸚鵡螺技能（第 113 輪；第 120 輪加第 6 個「海綿與海星」）：6 大體系 × 10 招，每招 1～10 級
//   數值寫成 [1 級, 10 級]，中間照等級平均；最多同時開 2 個體系（關掉的點數保留但不生效）
//   主動技能要放進 6 格技能列才會用（照順序自動施放，也可以自己按）；被動技能學了就生效
export const SKILL_MAX = 10, TREE_ON_MAX = 2, BAR_MAX = 6, SP_PRICE = 727, ROW_PTS = [0, 3, 8, 15];
export const TREES = [
  { id: 'msl', n: '飛彈胎教', icon: '🚀' },
  { id: 'drone', n: '加班列印', icon: '🖨' },
  { id: 'main', n: '主炮歡迎', icon: '💥' },
  { id: 'gun', n: '副炮白刃戰', icon: '⚔' },
  { id: 'whale', n: '鯨魚堡壘', icon: '🐋' },
  { id: 'sea', n: '海綿與海星', icon: '⭐' },
];
// p＝被動；cd＝冷卻秒數；row＝第幾排（需要這個體系先投入 ROW_PTS[row] 點）；int＝取整數的欄位
export const SKILLS = {
  // ── 飛彈胎教 ──
  m1: { tree: 'msl', row: 0, icon: '🥚', n: '寄生飛彈', p: 1, v: { ch: [50, 100], n: [3, 15], d: [100, 277] }, int: ['n'],
    desc: '任何飛彈命中時，有 {ch}% 機率給敵人掛上「飛彈產卵」；敵人死後，屍體原地發射 {n} 顆「飛彈幼崽」攻擊周圍敵人（幼崽也會掛標記），每顆傷害為攻擊的 {d}%' },
  m2: { tree: 'msl', row: 0, icon: '💓', n: '飛彈胎動', p: 1, v: { d: [10, 77], c: [10, 37], cd: [50, 77] },
    desc: '身上有「飛彈產卵」的敵人，受到的飛彈傷害 +{d}%，被飛彈爆擊的機率 +{c}%、受到的飛彈爆擊傷害 +{cd}%' },
  m3: { tree: 'msl', row: 0, icon: '💞', n: '飛彈約會', p: 1, v: { ch: [10, 77], b: [100, 277] },
    desc: '任何發射出去的飛彈，有 {ch}% 機率在空中分裂成 2 顆；全部飛彈打中「破甲」的敵人，傷害 +{b}%' },
  m4: { tree: 'msl', row: 1, icon: '🛰', n: '衛星鎖定', p: 1, v: { r: [5, 30], a: [5, 50], mx: [1.3, 2.5], e: [20, 44] },
    desc: '全部飛彈射程 +{r}%，命中 +{a}%（命中最高 100%）；移動的時候，全部飛彈傷害 ×{mx}、全體（含無人艇）閃避 +{e}%' },
  m5: { tree: 'msl', row: 1, icon: '🤝', n: '飛彈交易', p: 1, v: { g: [-25, -15], d: [10, 20], cd: [5, 20], mc: [0.3, 1.8] },
    desc: '副炮傷害 {g}%，換取飛彈傷害 +{d}%、飛彈爆擊傷害 +{cd}%，全部飛彈攻擊冷卻 -{mc} 秒' },
  m6: { tree: 'msl', row: 1, icon: '☣', n: '污染擴散', p: 1, v: { r: [5, 30], k: [100, 150] }, int: [],
    desc: '飛彈都變成範圍傷害（半徑 +{r} 公尺）；本來就有範圍的飛彈，範圍再 +{k}%' },
  m7: { tree: 'msl', row: 2, icon: '💫', n: '震撼閃光彈', cd: 10, v: { n: [1, 5], d: [10, 87], w: [10, 25], s: [25, 50], b: [5, 20], t: [3, 6] }, int: ['n'],
    desc: '發射 {n} 顆閃光彈，範圍傷害 {d}%；範圍內敵人傷害 -{w}%、攻擊速度 -{s}%、致盲（命中 -{b}%），持續 {t} 秒' },
  m8: { tree: 'msl', row: 2, icon: '🗡', n: '尾刀飛彈', cd: 8, v: { n: [5, 8], d: [77, 125], x: [1.1, 1.7] }, int: ['n'],
    desc: '發射 {n} 顆飛彈，每顆傷害 {d}%；目標身上的中毒／流血直接結算，結算傷害 ×{x}' },
  m9: { tree: 'msl', row: 2, icon: '☢', n: '航母核彈', cd: 15, v: { d: [177, 777], t: [3, 7] },
    desc: '發射一顆大核彈，爆炸半徑 22 公尺，傷害 {d}%；範圍內敵人緩速 -33%、中毒，持續 {t} 秒' },
  m10: { tree: 'msl', row: 3, icon: '🎉', n: '飛彈派對', cd: 18, ult: 1, v: { n: [15, 37], d: [120, 187], c: [7, 27] }, int: ['n'],
    desc: '大招：3 秒內從甲板垂直狂射 {n} 顆飛彈，每顆傷害 {d}%、額外爆擊率 +{c}%，每發都掛上中毒／流血／破甲 -30%／緩速 -25%（7 秒）' },
  // ── 加班列印（無人艇永久跟著潛艇，會被打、會死，再施放就重新列印）──
  d1: { tree: 'drone', row: 0, icon: '🛸', n: '列印攻擊無人艇', cd: 20, drone: 'atk', v: { n: [1, 4], m: [5, 12], s: [3, 10], hp: [10, 35], mc: [0.1, 1.2], mr: [5, 10], ga: [2, 8] }, int: ['n', 'mr'],
    desc: '列印 {n} 台攻擊無人艇：主炮傷害 {m}%、小飛彈傷害 {s}%，HP 是本船的 {hp}%；有攻擊無人艇在時，本船飛彈冷卻 -{mc} 秒、主炮射程 +{mr} 公尺、副炮命中 +{ga}%' },
  d2: { tree: 'drone', row: 0, icon: '🛡', n: '列印防禦無人艇', cd: 20, drone: 'def', v: { n: [1, 2], a: [20, 66], g: [1, 5], m: [1, 5], rr: [12, 35] }, int: ['n'],
    desc: '列印 {n} 台防禦無人艇：全體（潛艇＋無人艇）防禦 +{a}%、受到的遠程傷害 -{rr}%；帶副炮，傷害 {g}%；會發射小飛彈（距離 90 公尺），傷害 {m}%' },
  d3: { tree: 'drone', row: 0, icon: '🩹', n: '列印輔助無人艇', cd: 20, drone: 'sup', v: { n: [1, 2], r: [1, 10], h: [15, 33] }, int: ['n'],
    desc: '列印 {n} 台輔助無人艇：全體航行維修 +{r} HP／秒（停著也會修）；每 15 秒對 HP 最低的單位「緊急維修」{h}% HP；沒有武裝' },
  d4: { tree: 'drone', row: 1, icon: '🏭', n: 'TSMC 列印機', p: 1, v: { hp: [10, 33], a: [5, 20], e: [1, 20], mcd: [10, 27], ms: [10, 25], gc: [1, 7] },
    desc: '無人艇 HP +{hp}%、防禦 +{a}%、閃避 +{e}%；本船：飛彈爆擊傷害 +{mcd}%、主炮攻速 +{ms}%、副炮爆擊率 +{gc}%' },
  d5: { tree: 'drone', row: 1, icon: '🌀', n: '列印渦輪艇', cd: 20, drone: 'turbo', v: { n: [1, 2], s: [5, 15], e: [5, 15], m: [1, 5], mx: [1.05, 2.5] }, int: ['n'],
    desc: '列印 {n} 台渦輪艇：本船速度 +{s}%（多台不疊加）；渦輪艇自身閃避 +{e}%，會發射小飛彈（距離 90 公尺），傷害 {m}%；有渦輪艇在時，移動的時候全體（含無人艇）全部飛彈傷害 ×{mx}' },
  d6: { tree: 'drone', row: 1, icon: '💣', n: '自殺炸彈艇', p: 1, v: { d: [187, 777], s: [10, 33], t: [2, 6], w: [30, 70] },
    desc: '你的無人艇被擊毀時大爆炸（半徑 45 公尺），傷害 {d}%、無視防禦，敵人緩速 -{s}%（{t} 秒）、攻擊 -{w}%（6 秒）' },
  d7: { tree: 'drone', row: 2, icon: '🔪', n: '列印近戰無人艇', cd: 20, drone: 'melee', v: { n: [1, 2], g: [2, 10], s: [5, 15], dg: [1, 5], hp: [20, 66], a: [5, 33] }, int: ['n'],
    desc: '列印 {n} 台近戰無人艇：本船副炮傷害 +{g}%、副炮攻速 +{s}%；無人艇副炮傷害 {dg}%，自身 HP +{hp}%、防禦 +{a}%' },
  d8: { tree: 'drone', row: 2, icon: '🎊', n: '無人艇派對', p: 1, v: { e: [5, 15], hp: [75, 277], r: [1, 10], md: [5, 20], mc: [3, 10], ga: [5, 15] },
    desc: '全部無人艇閃避 +{e}%、HP +{hp}%、攻擊距離 +{r} 公尺；無人艇飛彈傷害 +{md}%、主炮爆擊率 +{mc}%、副炮命中 +{ga}%' },
  d9: { tree: 'drone', row: 2, icon: '🕘', n: '無償加班', p: 1, v: { s: [15, 45] },
    desc: '本船受到的傷害，{s}% 平均由全部無人艇分攤' },
  d10: { tree: 'drone', row: 3, icon: '🔥', n: 'GPU 超載', cd: 30, ult: 1, v: { x: [2, 3], r: [55, 77], s: [100, 200] },
    desc: '大招：8 秒內全部無人艇傷害 ×{x}、受到傷害 -{r}%、攻速 +{s}%' },
  // ── 主炮歡迎 ──
  c1: { tree: 'main', row: 0, icon: '🔭', n: '甩槍狙擊', p: 1, v: { r: [5, 15], c: [10, 15], a: [5, 10] }, int: ['r'],
    desc: '移動的時候：主炮攻擊距離 +{r} 公尺、爆擊率 +{c}%、命中 +{a}%' },
  c2: { tree: 'main', row: 0, icon: '🎆', n: '皇家禮炮', cd: 9, v: { d: [150, 222] },
    desc: '額外發射一枚主炮（距離 70 公尺），命中後範圍爆炸 {d}%，並造成流血' },
  c3: { tree: 'main', row: 0, icon: '🎯', n: '要害砲擊', p: 1, v: { c: [2, 7], cd: [20, 77], bx: [1.1, 1.2], s: [5, 20] },
    desc: '主炮爆擊率 +{c}%、爆擊傷害 +{cd}%、攻速 +{s}%；主炮對 Boss 傷害 ×{bx}' },
  c4: { tree: 'main', row: 1, icon: '🩸', n: '撕裂砲擊', p: 1, v: { ch: [50, 100], d: [15, 25] },
    desc: '主炮有 {ch}% 機率讓敵人流血，全部主炮傷害 +{d}%' },
  c5: { tree: 'main', row: 1, icon: '🦅', n: '齋鷹狙擊炮', cd: 12, v: { d: [177, 333], x: [1.1, 3], bx: [1.1, 3] },
    desc: '發射一枚主炮（距離 100 公尺），傷害 {d}%，必定命中、必定爆擊；目標身上的流血直接結算，結算傷害 ×{x}；對 Boss 傷害再 ×{bx}' },
  c6: { tree: 'main', row: 1, icon: '👻', n: '詛咒砲擊', cd: 14, v: { r: [50, 70], d: [150, 187], t: [5, 10] }, int: ['r'],
    desc: '發射一枚主炮（距離 {r} 公尺），傷害 {d}%，掛上「鬼盜詛咒」{t} 秒：被主炮打到防禦 -25%、被副炮打到受到傷害 +27%、被飛彈打到攻擊 -25%（各 5 秒）；中詛咒的敵人命中率 -50%；敵人死後詛咒擴散到 50 公尺內的敵人' },
  c7: { tree: 'main', row: 2, icon: '🥁', n: '節奏開炮', p: 1, v: { cd: [10, 20], a: [-15, -5] },
    desc: '主炮每次沒爆擊，下一發爆擊率 +1%（一直疊，爆擊後清空）；主炮爆擊傷害 +{cd}%，但命中 {a}%' },
  c8: { tree: 'main', row: 2, icon: '🤜', n: '協同作戰', p: 1, v: { a: [4, 8], d: [1, 2], s: [1, 2], g: [2, 7] },
    desc: '每裝一門主炮：船體防禦 +{a}%、全武器傷害 +{d}%、主炮攻速 +{s}%、金幣 +{g}%' },
  c9: { tree: 'main', row: 2, icon: '💢', n: '震撼衝擊炮', cd: 12, v: { d: [150, 227] },
    desc: '額外發射一枚主炮（距離 50 公尺），必定命中，傷害 {d}%，敵人暈眩 2 秒（暈眩時無法閃避）' },
  c10: { tree: 'main', row: 3, icon: '♨', n: '過熱超載', cd: 20, ult: 1, v: { cd: [20, 187], s: [300, 777], l: [1, 7] },
    desc: '大招：7 秒內主炮必定命中、必定爆擊、爆擊傷害 +{cd}%、攻速 +{s}%；移動的時候主炮傷害 {l}% 吸血' },
  // ── 副炮白刃戰 ──
  g1: { tree: 'gun', row: 0, icon: '🪝', n: '海盜鉤索', cd: 13, gunCd: 1, v: { r: [10, 50], a: [10, 15], d: [5, 15] }, int: ['r'],
    desc: '對目標（或最近的敵人）射出鉤索，距離 {r} 公尺，強制拉到副炮最短射程，持續 8 秒；被纏住的敵人防禦 -{a}%、受到副炮傷害 +{d}%' },
  g2: { tree: 'gun', row: 0, icon: '🏃', n: '全速接近', cd: 15, gunCd: 1, v: { r: [50, 100], s: [150, 300], dr: [33, 66], d: [50, 100] }, int: ['r'],
    desc: '朝目標（或最近的敵人）衝刺，距離 {r} 公尺、速度 {s}%，衝刺時受到傷害 -{dr}%；撞上目標造成 {d}% 傷害並暈眩 1.5 秒' },
  g3: { tree: 'gun', row: 0, icon: '🧛', n: '血性狂戰', p: 1, v: { l: [10, 20], hp: [5, 20] },
    desc: '副炮傷害吸血 {l}%，船體 HP +{hp}%' },
  g4: { tree: 'gun', row: 1, icon: '🔪', n: '白刃血戰', p: 1, v: { r: [-10, -5], s: [47, 77], a: [5, 7] }, int: ['r'],
    desc: '副炮距離 {r} 公尺，攻速 +{s}%、命中 +{a}%' },
  g5: { tree: 'gun', row: 1, icon: '🥊', n: '輪擺式位移', p: 1, v: { e: [1, 5], hp: [1, 15] },
    desc: '每裝一門副炮：閃避 +{e}%、HP +{hp}%' },
  g6: { tree: 'gun', row: 1, icon: '🔫', n: '自由開火', cd: 8, gunCd: 1, v: { d: [107, 127], a: [15, 25], s: [10, 33], t: [2, 5] },
    desc: '額外發射 4 發副炮（距離 40 公尺），傷害 {d}%、命中 +{a}%，敵人緩速 -{s}%、流血，持續 {t} 秒' },
  g7: { tree: 'gun', row: 2, icon: '🧪', n: '這炮有毒', cd: 8, gunCd: 1, v: { d: [107, 127], a: [15, 25], b: [8, 15], x: [1.1, 1.3] },
    desc: '額外發射 4 發副炮（距離 40 公尺），傷害 {d}%、命中 +{a}%；敵人中毒 10 秒、致盲（命中 -{b}%）10 秒；目標身上的流血直接結算，結算傷害 ×{x}' },
  g8: { tree: 'gun', row: 2, icon: '🏴‍☠️', n: '海盜加班', p: 1, v: { cd: [5, 20], c: [1, 10] },
    desc: '「副炮白刃戰」所有技能冷卻 -{cd}%，副炮爆擊率 +{c}%' },
  g9: { tree: 'gun', row: 2, icon: '💃', n: '跳舞子彈', p: 1, v: { r: [20, 30], d: [17, 67], n: [2, 20] }, int: ['r', 'n'],
    desc: '副炮子彈打中目標後，彈射給 {r} 公尺內最近的敵人，每彈一次傷害 +{d}%，可以重複彈同一個目標，最多彈 {n} 次' },
  g10: { tree: 'gun', row: 3, icon: '⛓', n: '狂戰鎖鏈風暴', cd: 20, gunCd: 1, ult: 1, v: { r: [57, 87], t: [8, 10], c: [44, 66], a: [20, 33], b: [10, 25] }, int: ['r', 'c'],
    desc: '大招：對目標射出 {r} 公尺的鎖鏈，拉回本船最短武器距離，持續 {t} 秒；鎖鏈連鎖到目標周圍 {c} 公尺內全部敵人一起拉過來（效果同海盜鉤索）；被鎖住的敵人攻擊 -{a}%、無法爆擊、命中 -{b}%' },
  // ── 鯨魚堡壘 ──
  w1: { tree: 'whale', row: 0, icon: '🏰', n: '堡壘模式', cd: 15, v: { s: [-70, -40], a: [40, 99] },
    desc: '10 秒內速度 {s}%，但防禦 +{a}%' },
  w2: { tree: 'whale', row: 0, icon: '🐡', n: '翻車魚體格', p: 1, v: { hp: [27, 777], a: [27, 77] },
    desc: 'HP +{hp}%、防禦 +{a}%' },
  w3: { tree: 'whale', row: 0, icon: '⚓', n: '口袋船塢', p: 1, v: { r: [1, 15], cd: [20, 6] }, int: ['cd'],
    desc: 'HP +{r}／秒；受到攻擊時恢復 5% HP（間隔 {cd} 秒）' },
  w4: { tree: 'whale', row: 1, icon: '🐋', n: '鯨魚模式', cd: 15, v: { d: [-20, -10], dr: [12, 17], h: [0.5, 2] },
    desc: '10 秒內全武器傷害 {d}%，但受到傷害 -{dr}%、每秒恢復 {h}% HP' },
  w5: { tree: 'whale', row: 1, icon: '💨', n: '加速逃逸', cd: 15, v: { s: [30, 100], e: [5, 20] },
    desc: '5 秒內速度 +{s}%、閃避 +{e}%' },
  w6: { tree: 'whale', row: 1, icon: '🧱', n: '突破包圍', p: 1, v: { d: [1, 3], m: [3, 9] },
    desc: '被越多不同的敵人攻擊越硬：每個敵人減傷 {d}%，最多 {m}%' },
  w7: { tree: 'whale', row: 2, icon: '🎇', n: '照明彈', cd: 20, v: { d: [2, 8], r: [3, 10], c: [10, 27] }, int: ['r'],
    desc: '往空中發射照明彈，10 秒內全體（含無人艇）飛彈傷害 +{d}%、主炮射程 +{r} 公尺、副炮爆擊率 +{c}%；照明期間，船周圍 25 公尺內的敵人一定打得中' },
  w8: { tree: 'whale', row: 2, icon: '🧰', n: '到府維修', cd: 12, v: { h: [8, 20] },
    desc: '恢復自己或無人艇（HP 比例最低的）{h}% HP' },
  w9: { tree: 'whale', row: 2, icon: '🛟', n: '逃生艇', p: 1, v: { t: [1, 2], cd: [60, 25] }, int: ['cd'],
    desc: '船被擊沉時馬上以 50% HP 重生，並無敵 {t} 秒（間隔 {cd} 秒）' },
  w10: { tree: 'whale', row: 3, icon: '🌊', n: '水壓盾牆', cd: 15, ult: 1, v: { t: [3, 5], dr: [45, 69], h: [1, 1] }, int: ['t'],
    desc: '大招：{t} 秒內受到的傷害 -{dr}%，每秒恢復 {h}% HP' },
  // ── 海綿與海星（第 120 輪）：三招章魚是互斥的「型態」，放一招會換掉另一招；「移動」＝正在航行（停下後 0.4 秒內也算）──
  s1: { tree: 'sea', row: 0, icon: '😖', n: '厭惡章魚', cd: 10, v: { s: [100, 200], r: [7, 17] }, int: ['r'],
    desc: '10 秒內武裝的主炮、飛彈停止發射，副炮攻速 +{s}%、射程 +{r} 公尺（三招章魚同時只能有一招）' },
  s2: { tree: 'sea', row: 0, icon: '🤔', n: '理解章魚', cd: 10, v: { a: [10, 50], dr: [35, 87], h: [1, 7], l: [3, 12] },
    desc: '10 秒內武裝的主炮、副炮停止發射，防禦 +{a}%、飛彈傷害的 {l}% 吸血；不移動的時候受到傷害 -{dr}%、每秒恢復 {h}% HP' },
  s3: { tree: 'sea', row: 0, icon: '🐙', n: '成為章魚', cd: 10, v: { h: [1, 17], e: [37, 67] },
    desc: '10 秒內武裝的飛彈、副炮停止發射，主炮傷害無視防禦、主炮子彈變 2 倍大；移動的時候每秒恢復 {h}% HP、閃避 +{e}%' },
  s4: { tree: 'sea', row: 1, icon: '🦞', n: '龍蝦漢堡', p: 1, v: { ms: [15, 30], gr: [1, 7], cr: [3, 15], mr: [10, 20], ga: [5, 15], cd: [77, 277] }, int: ['gr', 'cr', 'mr'],
    desc: '不移動：飛彈攻速 +{ms}%、副炮射程 +{gr} 公尺、主炮射程 +{cr} 公尺；移動：飛彈射程 +{mr} 公尺、副炮命中 +{ga}%、主炮傷害 +{cd}%' },
  s5: { tree: 'sea', row: 1, icon: '♻', n: '環境保護', p: 1, v: { e: [5, 20], a: [150, 200], sp: [-50, -35], cd: [50, 77], md: [2, 7] },
    desc: '不移動：閃避 +{e}%、防禦 +{a}%；移動：航速 {sp}%、主炮爆擊傷害 +{cd}%、飛彈射程 -50% 但傷害 +{md}%、副炮射程 -5 公尺但命中 +25%' },
  s6: { tree: 'sea', row: 1, icon: '🦈', n: '鯨鯊共舞', cd: 20, drone: 'shark', v: { n: [1, 4], hp: [50, 100], dr: [35, 77] }, int: ['n'],
    desc: '召喚 {n} 隻小鯨鯊（沒有武裝），HP 是本船的 {hp}%、自帶減傷 {dr}%；不移動的時候，每隻鯨鯊每 10 秒幫本船補 25% HP（移動時不補）' },
  s7: { tree: 'sea', row: 2, icon: '🪼', n: '水母共舞', cd: 20, drone: 'jelly', v: { n: [1, 4], hp: [30, 70], cd: [100, 277], mr: [5, 12], gr: [8, 12], h: [1, 8] }, int: ['n', 'mr', 'gr', 'h'],
    desc: '召喚 {n} 隻水母（沒有武裝），HP 是本船的 {hp}%；有水母在、移動的時候：本船受到的傷害 40% 平均分給水母承受，主炮傷害 +{cd}%、飛彈射程 +{mr} 公尺、副炮射程 +{gr} 公尺，每隻水母每秒幫本船恢復 {h} HP' },
  s8: { tree: 'sea', row: 2, icon: '🐿', n: '水中松鼠', p: 1, v: { g: [5, 30] },
    desc: '獲得的金幣 +{g}%' },
  s9: { tree: 'sea', row: 2, icon: '🍍', n: '深海鳳梨', p: 1, v: { t: [5, 50], d: [222, 777], r: [25, 30] }, int: ['r'],
    desc: '敵人身上全部負面狀態持續時間 +{t}%；被主炮打死的敵人會屍爆（半徑 {r} 公尺），傷害 {d}%、無視防禦' },
  s10: { tree: 'sea', row: 3, icon: '🕊', n: '和平漫遊', cd: 25, ult: 1, v: { t: [5, 5] }, int: ['t'],
    desc: '大招：{t} 秒內全體（本船＋無人艇）隱形，敵人不會攻擊；但這段時間也不能攻擊、不能放技能' },
};
// 等級 l 的數值
export function val(id, key, l) {
  const s = SKILLS[id], r = s && s.v[key]; if (!r || !l) return 0;
  const v = r[0] + (r[1] - r[0]) * (Math.min(SKILL_MAX, l) - 1) / (SKILL_MAX - 1);
  return (s.int || []).includes(key) || key === 'n' ? Math.round(v) : v;
}
const show = v => Number.isInteger(v) ? v : +v.toFixed(Math.abs(v) < 10 ? 1 : 0);
export function desc(id, l, t) {
  const s = SKILLS[id], L = Math.max(1, l);
  return t(s.desc).replace(/\{(\w+)\}/g, (_, k) => show(val(id, k, L)));
}
// ── 存檔裡的技能狀態（A＝G.S.abyss）──
export const lv = (A, id) => (A.skills && A.skills[id]) || 0;
export const on = (A, tree) => (A.treesOn || []).includes(tree);
export const eff = (A, id) => (SKILLS[id] && on(A, SKILLS[id].tree) ? lv(A, id) : 0); // 有開體系才生效
export const treePts = (A, tree) => Object.keys(SKILLS).filter(id => SKILLS[id].tree === tree).reduce((a, id) => a + lv(A, id), 0);
export const spTotal = A => Math.floor((A.best || 0) / 500) + (A.spBought || 0);
export const spUsed = A => Object.values(A.skills || {}).reduce((a, b) => a + b, 0);
export const spLeft = A => spTotal(A) - spUsed(A);
export function why(A, id) {
  const s = SKILLS[id]; if (!s) return '沒有這個技能';
  if (lv(A, id) >= SKILL_MAX) return '已經滿級';
  // 第 114 輪：跟騎士一樣，體系沒開也能先加點（開啟後才生效）
  if (treePts(A, s.tree) < ROW_PTS[s.row]) return '這一排需要先在體系投入 {n} 點';
  if (spLeft(A) <= 0) return '沒有技能點';
  return '';
}
export function learn(A, id) {
  if (why(A, id)) return false; A.skills[id] = lv(A, id) + 1;
  if (A.skills[id] === 1 && !SKILLS[id].p && !A.bar.includes(id)) { const i = A.bar.indexOf(null); if (i >= 0) A.bar[i] = id; }
  return true;
}
export function toggle(A, tree) {
  A.treesOn = (A.treesOn || []).filter(x => TREES.some(t => t.id === x));
  const i = A.treesOn.indexOf(tree);
  if (i >= 0) { A.treesOn.splice(i, 1); return 'off'; }
  if (A.treesOn.length >= TREE_ON_MAX) return 'full';
  A.treesOn.push(tree); return 'on';
}
export function resetTree(A, tree) { for (const id of Object.keys(A.skills)) if (SKILLS[id] && SKILLS[id].tree === tree) delete A.skills[id]; A.bar = A.bar.map(id => id && SKILLS[id] && SKILLS[id].tree === tree ? null : id); }
export function fixBar(A) {
  const b = (Array.isArray(A.bar) ? A.bar : []).slice(0, BAR_MAX).map(id => (id && SKILLS[id] && !SKILLS[id].p && lv(A, id) ? id : null));
  while (b.length < BAR_MAX) b.push(null); A.bar = b;
}
// 被動加總（只算有開的體系）：回傳 {技能id: 等級}
export function passives(A) { const o = {}; for (const id of Object.keys(SKILLS)) { const l = eff(A, id); if (l) o[id] = l; } return o; }

// ── 機殼99課：潛艇性能優化（金幣買能力值，有等級上限）────────────────────────
export const ATK_BASE = 20; // 第 114 輪：船的基礎攻擊（所有技能傷害 % 的基準）
export const UPG = [
  { id: 'atk', n: '基礎攻擊', icon: '⚔', per: 2, max: 30, base: 700, unit: '' },
  { id: 'hp', n: '船體補強', icon: '❤', per: 0.04, max: 25, base: 500, unit: '%' },
  { id: 'armor', n: '裝甲加厚', icon: '🛡', per: 1, max: 20, base: 600, unit: '' },
  { id: 'spd', n: '推進調校', icon: '⚡', per: 0.02, max: 15, base: 700, unit: '%' },
  { id: 'acc', n: '火控雷達', icon: '🎯', per: 1, max: 20, base: 500, unit: 'pt' },
  { id: 'repr', n: '航行維修', icon: '🔧', per: 0.2, max: 15, base: 800, unit: 'r' },
  { id: 'cdr', n: '技能冷卻', icon: '⏱', per: 0.01, max: 20, base: 900, unit: '%' },
  { id: 'dodge', n: '閃避機動', icon: '💨', per: 0.005, max: 20, base: 700, unit: '%' },
  { id: 'dmg', n: '火力增幅', icon: '💥', per: 0.03, max: 25, base: 800, unit: '%' },
  { id: 'crit', n: '要害瞄準', icon: '✴', per: 0.005, max: 20, base: 800, unit: '%' },
  { id: 'critDmg', n: '爆擊傷害', icon: '💢', per: 0.04, max: 20, base: 800, unit: '%' },
  { id: 'aspd', n: '裝填速度', icon: '🔁', per: 0.015, max: 20, base: 900, unit: '%' },
  { id: 'loot', n: '貨倉擴編', icon: '💰', per: 0.02, max: 15, base: 600, unit: '%' },
];
export const upgCost = (u, l) => Math.round(u.base * Math.pow(l + 1, 1.55) / 10) * 10;
export const upg = (A, id) => { const u = UPG.find(x => x.id === id); return u ? Math.min(u.max, (A.upg && A.upg[id]) || 0) * u.per : 0; };
