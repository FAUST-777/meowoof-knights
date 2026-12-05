// 第 18 輪：即時自由戰鬥（G.CB）
//   黑暗森林：平常在地圖上自由打怪、放技能（附近有怪會自動靠近開打；點怪物＝指定目標）
//   競技場劍術比武：主角和對手自動靠近開打，技能照「技能列」順序自動施放（也可以自己按）
//   單位 unit：team 0＝自己＋召喚物、team 1＝怪物／對手
//   狀態 st：dr 減傷%、atkP/aspdP/critP/critDmgP/dodgeP/thornsP/leechP 增益、fort 反彈×3、allcrit 必定暴擊、vuln 受到傷害+%、
//            mark 標記（受到傷害+%）、weak 攻擊-（比例）、slow 攻速-（比例）、blind 落空+%、bleed/poison 每秒傷害、hot 每秒回血、taunt 嘲諷、sumAtk 召喚物攻擊+%
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, A = G.A, SK = G.SK, t = (s, p) => G.t(s, p), CB = G.CB = {};
const R = Math.random, T = window.THREE;
const units = [], projs = [];
let P = null, uid = 0, mode = 'world', duel = null, ps = {}, st0 = null;
const bossT = {};
let casting = null, mate = null, curses = [];
let downT = 0; // 第 96 輪：防衛戰倒下要躺 4 秒
let fxEl, barEl, topEl, spawnT = 1, zone = -1, manualT = 0, focus = null, auraT = 0, holyT = 0, castT = 0, hudT = 0, barKey = '';
const ARENA = { x0: -12, x1: 12, z0: -25.8, z1: -18.5 };

// ── 小工具 ───────────────────────────────────────────────────────────
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const noNum = () => G.settings && G.settings.dmgNum === false; // 第 95 輪：設定可以關掉傷害／補血數字
const rb = () => (G.TD && G.TD.rangeBonus ? G.TD.rangeBonus() : 0); // 第 90 輪：看破之眼齋鷹：全體攻擊距離 +4
const radarB = u => (u && u.team === 0 && u.range > 2.5 ? Math.max((P && P.ps && P.ps.mwRange) || 0, (mate && mate.ps && mate.ps.mwRange) || 0) : 0); // 第 97 輪：衛星雷達：全體遠程攻擊距離
const rbx = u => rb() + radarB(u);
const sv = (u, k) => { let s = 0; for (const b of u.st) if (b.k === k) s += b.v; return s; };
const has = (u, k) => u.st.some(b => b.k === k);
const BAD = new Set(['poison', 'bleed', 'blind', 'slow', 'brk', 'brkC', 'brkD', 'weak', 'mark', 'vuln', 'drink', 'root', 'parasite', 'charm', 'boneBurst', 'ageCurse', 'tpRad']); // 第 130 輪：charm＝魅魔的「魅惑脫衣」 // 第 98 輪：飛彈寄生 // 第 90 輪：root 不能移動（駭客水川）   // 負面狀態（第 60 輪：手搖飲發作）
const hasBad = u => u.st.some(b => BAD.has(b.k)) || mkN(u) > 0;
// 第 54 輪：追蹤標記（可疊 3 層）：u.mslMk = { n 層數, t 剩幾秒, dmg 每層受傷 %, crit 每層被暴擊 % }
const mkN = u => (u.mslMk && u.mslMk.t > 0 ? u.mslMk.n : 0);
function mslMk(c, e) {
  const v = teamPs(c, 'mslMark'); if (!v || !e || !e.alive || e.team === c.team) return;
  const o = mkN(e) ? e.mslMk : (e.mslMk = { n: 0 });
  o.n = Math.min(3, o.n + 1); o.t = teamPs(c, 'mslMarkT') || 5; o.dmg = v; o.crit = teamPs(c, 'mslMarkCrit');
}
let dmgTag = null; // 第 50 輪：現在這下傷害是哪一招（訓練場的傷害分布用；null＝普攻）
let lastHit = null; // 第 89 輪：最近一次我方打到誰、打多少（德古拉流血用）
const dracOn = () => units.some(o => o.alive && o.team === 0 && o.st.some(b => b.k === 'cdrVamp'));
let actor = null; // 第 38 輪：現在是誰在掛負面狀態（不講武德用）
function addSt(u, k, v, dur, by) {
  if (BAD.has(k)) {
    if (u.team === 0 && (u.noDebuff || (u.debuffHalf && R() < 0.5))) return;
    if (u.team === 0) { const tr = sqV('al_ult', 'jv'); if (tr) dur *= 1 - tr / 100; dur *= G.FQ.debuffMul(u); } // 第 130 輪：深海彈藥包 負面狀態時間 -50% // 第 40 輪：真理之門：負面狀態時間縮短           // 印出全世界：不會被掛；獻祭石魔人：機率減半
    const a = by || actor, o = a && a.team === 0 ? (a.owner || a) : null;
    if (u.team === 1 && o && o.ps && o.ps.wudeT) dur *= 1 + o.ps.wudeT / 100; // 第 60 輪：不講武德：掛給敵人的負面狀態持續更久
  }
  if (k === 'bleed' && u.team === 1 && lastHit && lastHit.u === u && dracOn()) v = Math.max(v, lastHit.v * D.DRAC_BLEED / Math.max(1, dur)); // 第 89 輪：德古拉伯爵：流血＝該次傷害的 87%
  if (k === 'poison') { const ps_ = u.st.filter(b => b.k === 'poison'); if (ps_.length >= D.POISON_MAX) u.st.splice(u.st.indexOf(ps_[0]), 1); u.st.push({ k, v, t: dur, by: by || actor, tag: dmgTag }); return; }
  const old = u.st.find(b => b.k === k);
  if (old) { if (v >= old.v) { old.by = by || actor; old.tag = dmgTag; } old.v = Math.max(old.v, v); old.t = Math.max(old.t, dur); } else u.st.push({ k, v, t: dur, by: by || actor, tag: dmgTag });
}
const see = (a, b) => !G.NT || !G.NT.see || G.NT.see(a, b); // 第 106 輪：鸚鵡螺號的隔板擋住視線：牆兩邊互相打不到
const foes = u => units.filter(o => o.alive && o.team !== u.team && !o.peace && see(u, o)); // 第 50 輪：peace＝訓練場還沒開始的木頭人，誰都不打
const allies = u => units.filter(o => o.alive && o.team === u.team);
function nearestFoe(u, r, from) { from = from || u; let best = null, bd = r; for (const o of foes(u)) { const d = dist(from, o); if (d < bd) { bd = d; best = o; } } return best; }
const lvOf = id => SK.eff(G.S, id);
// 第 40 輪：「全體」的被動：主角和夥伴誰學得高用誰的
const pp = k => (P && P.ps && P.ps[k]) || 0; // 第 48 輪：重點栽培（只看主角學的）
const sqPs = k => Math.max((P && P.ps && P.ps[k]) || 0, (mate && mate.ps && mate.ps[k]) || 0);
const sqLv = id => Math.max(P && P.lvOf ? P.lvOf(id) : 0, mate && mate.lvOf ? mate.lvOf(id) : 0);
const sqV = (id, key) => { const l = sqLv(id); return l ? D.SKILLS[id][key](l) : 0; };
// 第 60 輪：目標身上有幾種負面狀態（不講武德用）
const badKinds = u => new Set(u.st.filter(b => BAD.has(b.k)).map(b => b.k)).size + (mkN(u) > 0 && !has(u, 'mark') ? 1 : 0);
// 第 60 輪：立刻結算目標身上的流血（剩下的總傷害 × mul），清掉流血
function settleBleed(a, d, mul) {
  let v = 0; for (const b of d.st) if (b.k === 'bleed') v += b.v * b.t;
  if (v < 1) return 0;
  d.st = d.st.filter(b => b.k !== 'bleed'); float(d, t('流血結算！'), '#ff5252', true);
  return damage(d, Math.round(v * mul), a, { tag: 'bleedSettlement' });
}
const sv2 = (id, l) => (D.SKILLS[id].d ? D.SKILLS[id].d(l) : 0);

// ── 單位 ─────────────────────────────────────────────────────────────
let dragon = null, dragonRevive = 0, succ = null, succRevive = 0; // 第 130 輪：魅魔
const hunters = {
  milkTea: { name: '愛嚕嚕貓「奶茶」', side: -1, unit: null, revive: 0, cooldown: 0 },
  pearl: { name: '大獵狗「珍珠」', side: 1, unit: null, revive: 0, cooldown: 0 }
};
const ancientCompanions = {
  bearPouch: { unit: null, revive: 0, kind: 'nanamiCompanion', name: '七娜米', ratio: .6, range: 12,
    ready: () => G.MC.nanamiReady(), art: (f, pose) => G.MC.nanamiArt(f, pose), side: 1, nativeSkill: 's_ult', castRange: 7, fixedCd: 25 },
  pinkOctopus: { unit: null, revive: 0, kind: 'korakoCompanion', name: '可撈寇', ratio: .6, range: 10,
    ready: () => G.AC.korakoReady(), art: (f, pose) => G.AC.korakoArt(f, pose), side: -1, nativeSkill: 'mw_fission', castRange: 9, fixedCd: 10 },
  metalLocket: { unit: null, revive: 0, kind: 'weiliCompanion', name: '台灣人－威力', ratio: .7, range: 15,
    ready: () => G.CRYO.ready(), art: (f, pose) => G.CRYO.art(f, pose), side: 1,
    nativeSkill: 'k_ult', castRange: 10, fixedCd: 7,
    skills: { k_auto: D.SKILL_MAX, k_salvo: D.SKILL_MAX } },
};
// 第 164 輪：夥伴面板的下拉選單：任務拿到的夥伴（道具、名字、能力比例、圖、目前的 unit、固定技能）
CB.pals = () => [
  { key: 'dragon', item: 'dragonFlute', name: '黑色小飛龍', ratio: 0.5, art: G.FQ.dragonArt, unit: dragon },
  { key: 'succ', item: 'succubusFlute', name: '魅魔', ratio: 0.7, art: G.FQ.succArt, unit: succ },
  ...Object.entries(hunters).map(([id, p]) => ({ key: id, item: 'hunterWhistle', name: p.name, ratio: 0.3, art: G.FQ.hunterArt(id), unit: p.unit })),
  ...Object.entries(ancientCompanions).map(([id, p]) => ({ key: id, item: id, name: p.name, ratio: p.ratio, art: p.art, ready: p.ready, unit: p.unit, skills: [p.nativeSkill, ...Object.keys(p.skills || {})] })),
].filter(p => G.QI.owned(p.item)).map(p => Object.assign(p, { unit: p.unit?.alive ? p.unit : null }));
const isCompanion = u => !!u?.companion;
const isFollower = u => u?.team === 0 && (u.kind === 'summon' || isCompanion(u));
const rangedFollower = u => u.range > 2.5 || u.ranged || u.msl;
const followerPower = () => 1 + sqPs('summonP') / 100;
const nightOn = () => P.lvOf('v_night') > 0 || !!mate?.lvOf('v_night');
const companions = () => [mate, dragon, succ, ...Object.values(hunters).map(pet => pet.unit), ...Object.values(ancientCompanions).map(pet => pet.unit)].filter(u => u?.alive);
const huangHp = () => 1 + ((G.S.huang?.hp || 0) * D.HUANG.hp.v) / 100;
const companionSpeed = () => 6.2 * (1 + (st0?.move || 0) / 100) * G.FQ.moveMul();
function mkUnit(o) {
  const u = Object.assign({ id: ++uid, team: 1, x: 0, z: 0, hp: 1, max: 1, atk: 1, def: 0, crit: D.BASE_CRIT, critDmg: 0, dodge: 0, aspd: 0, thorns: 0, leech: 0, regen: 0, blk: 0,
    range: D.MELEE, spd: 4, gap: D.ATK_GAP, t: 0.6 + R() * 0.5, st: [], cds: {}, pose: '', poseT: 0, face: 1, f: 0, ft: R(), alive: true, hurtT: 99, stun: 0, shield: 0, shieldT: 0, aura: {}, h: 1.2 }, o);
  if (u.art) {
    u.s = G.W.spr(u.art(0), u.h, u.x, u.z, u.fly ? 0.6 : 0); u.s.userData.unit = u;
    u.sh = G.W.shadow(u.x, u.z, Math.max(0.3, u.h * 0.28));
  }
  if (u.model) {
    u.model.userData.unit = u;
    u.model.position.set(u.x, 0, u.z);
    u.model.rotation.y = u.yaw;
    G.W.scene.add(u.model);
    u.sh = G.W.shadow(u.x, u.z, u.rad * 1.35);
  }
  units.push(u); noSleepKinds = summonAuraCache = null; return u;
}
function removeUnit(u) {
  u.alive = false; noSleepKinds = summonAuraCache = null; const i = units.indexOf(u); if (i >= 0) units.splice(i, 1);
  if (u.sectorCast) clearSector(u);
  for (const drone of u.deckDrones || []) G.W.unspr(drone);
  if (u.model) G.W.scene.remove(u.model);
  G.W.unspr(u.s); G.W.unshadow(u.sh); if (u.bar) u.bar.remove(); u.s = null;
  if (focus === u) focus = null;
}
// 主角：數值從盔甲＋技能算
CB.refresh = function () {
  if (!P) return;
  const S = G.S, st = K.stats(S), previousMax = P.max, ratio = previousMax ? P.hp / previousMax : 1;
  st0 = st; ps = st.ps;
  P.ps = ps; P.base = st; P.mech = st.mech; P.lvOf = lvOf;
  P.spd = 6 * (1 + (st.move || 0) / 100);
  Object.assign(P, { max: st.baseHp, atk: st.atk, def: st.def, crit: st.crit, critDmg: st.critDmg, dodge: st.dodge, aspd: st.aspd, thorns: st.thorns, leech: st.leech, regen: st.regen, blk: st.blk, hpPs: ps.hpP });
  madStats(P, SK.bar(S));
  P.jacketHp = G.FQ.jacketHp(P.max, S);
  P.max += P.jacketHp;
  P.range = atkRange(ps, () => tpRange(P)); // 第 40 輪：遙控煉金劍：普攻變遠程（第 97 輪：跳跳刀 13 公尺；第 108 輪改 9）
  if (ps.sacrifice) for (const u of units.slice()) if (u.owner === P) removeUnit(u); // 召喚獻祭：召喚物不會出現
  // 介面刷新也會重算數值，保留逐幀回血累積的小數。
  P.hp = Math.max(1, Math.min(P.max, P.max === previousMax ? P.hp : P.max * ratio));
  mateStats();
  finalEffects(0);
};
// ── 夥伴騎士：等級跟你一樣、能力是你的 70%；技能只開 1 個體系，技能點跟你一樣多 ──
CB.mateState = () => {
  const m = G.S.mate || {};
  // 舊存檔保護：精神異常不再提供給單一體系的夥伴。
  if (m.tree === 'mad') { m.tree = 'sun'; m.skills = {}; m.bar = []; }
  return { lv: G.S.lv, skills: m.skills || (m.skills = {}), treesOn: [m.tree], sp: 0 };
};
function mateStats() {
  if (!mate || !st0) return;
  const M = CB.mateState(), mps = SK.passive(M), r = D.MATE_RATIO, mul = k => 1 + (mps[k] || 0) / 100, ratio = mate.max ? mate.hp / mate.max : 1;
  const MM = D.MATE_MUL; // 第 37 輪：攻擊 60%、防禦 100%、體力 200%（皮衣老黃可以再加體力）
  const tb = teamBuf(null, mps);   // 第 38 輪：3D 列印（軟體更新、印出全世界）也加給夥伴
  const sh = 0, R_ = (k, r0) => r0; // 第 51 輪：共享裝備改成只加夥伴的防禦、閃避、格擋（見下面）
  const base = { atk: st0.atk * R_('atk', MM.atk) * mul('atkP'), def: st0.def * R_('def', MM.def) * mul('defP') * (1 + pp('campaign') / 100) * (1 + pp('mateDefP') / 100), hp: Math.round(st0.baseHp * R_('hp', MM.hp) * (mps.lifeFlip ? 1 : mul('hpP')) * huangHp() * (1 + tb.hpP / 100) * (1 + Math.max(mps.truth || 0, (ps && ps.truth) || 0) / 100) * (1 + pp('mateHp') / 100)), cdr: mps.cdrP || 0 }; // 第 40 輪：真理之門；第 48 輪：競選廣播車防禦、推託甩鍋體力
  Object.assign(mate, { M, ps: mps, base, max: base.hp, atk: base.atk, def: base.def, crit: Math.max(D.BASE_CRIT + mps.crit + tb.crit, st0.crit * sh), critDmg: Math.max(mps.critDmg + tb.critDmg, st0.critDmg * sh), dodge: Math.max(D.BASE_DODGE + mps.dodge, st0.dodge * sh) + pp('campaignDodge') + pp('mateDodge'), aspd: Math.max(st0.aspd * r + mps.aspdP, st0.aspd * sh),
    thorns: Math.max(mps.thorns, st0.thorns * sh), leech: Math.max(mps.leech, st0.leech * sh), regen: Math.max(mps.regen, st0.regen * sh), blk: Math.max(5 + (mps.blkP || 0), st0.blk * sh) + pp('mateBlk'), spd: companionSpeed(), lvOf: id => SK.eff(M, id), regenHp: tb.regenHp, noDebuff: tb.noDebuff, hpPs: mps.hpP, range: atkRange(mps, () => D.SKILLS.tp_bomb.jv(SK.eff(M, 'tp_bomb'))) }); // 夥伴也吃馬的走路速度
  madStats(mate, G.GD ? G.GD.mateBar() : []);
  mate.max = Math.round(mate.max * followerPower());
  if (mps.sacrifice) for (const u of units.slice()) if (u.owner === mate) removeUnit(u);
  if (mate.alive) mate.hp = Math.max(1, Math.round(mate.max * ratio));
}
CB.syncMate = function () {
  const previous = mate;
  const summons = previous ? units.filter(u => u.owner === previous) : [];
  if (previous) { removeUnit(previous); mate = null; }
  const m = G.S.mate;
  if (!m || !m.hired || !P) { summons.forEach(removeUnit); return; }
  const frames = {};
  const art = (f, pose) => {
    const key = pose + f + (m.hat || '');
    if (frames[key]) return frames[key];
    const src = A.flip(A.mate(m, f, pose));
    if (pose === 'down') return (frames[key] = src);
    // 去掉夥伴圖稿的留白，讓站姿的有效高度和主角一致，腳底仍貼地。
    const inset = m.hat ? 0 : 7;
    const height = (m.gender === 'f' ? 50 : 51) + A.hatPad(m.hat) - inset;
    const sprite = A.cv(src.width, height);
    sprite.getContext('2d').drawImage(src, 0, inset, src.width, height, 0, 0, src.width, height);
    return (frames[key] = sprite);
  };
  mate = mkUnit({ team: 0, kind: 'mate', companion: true, x: P.x - 1.2, z: P.z + 0.6, h: P.h, spd: 6.2, art: f => art(f, 'idle'), name: m.name || G.t('夥伴') });
  for (const summon of summons) summon.owner = mate;
  mate.knightArt = art; mateStats(); mate.hp = mate.max; finalEffects(0);
};
CB.mate = () => mate;
// 第 47 輪：詳細能力值用的「最終數值」（含靈氣、被動、夥伴、石魔人、亡者大軍、魔法陣、身上的暫時效果）
CB.final = function (u) {
  if (!u) return null;
  const r = v => Math.round(v * 10) / 10, rg = u.noRegen ? 0 : u.regen + (u.aura.regen || 0);
  const skillDmg = passiveSkillMul(u) * (1 + ((u === P || isCompanion(u)) ? sqPs('skillDmg') : 0) / 100) * (u.mech && u.mech.skill ? 1.3 : 1) * (u === P && st0 && st0.cards && st0.cards.skillDmg ? 1 + st0.cards.skillDmg / 100 : 1);
  const f = { atk: Math.round(atkOf(u)), def: Math.round(defOf(u)), hp: Math.round(u.max), aspd: Math.round(aspdOf(u)), gap: Math.round(interval(u) * 100) / 100,
    crit: r(critOf(u)), critDmg: Math.round(D.CRIT_MUL * 100 + critDmgOf(u)), dodge: r(dodgeOf(u)), blk: r(blockOf(u)),
    thorns: r(thornsOf(u)), leech: r(leechOf(u)), regen: r(rg), regenHp: r(u.regenHp || 0), cdr: r(100 - cdOf(u, { cd: 100 })), dr: r(drOf(u)),
    skillDmg: Math.round((skillDmg - 1) * 100), move: u === P ? Math.round((CB.speedMul() - 1) * 100) : null };
  const base = { atk: Math.round(u.atk), def: Math.round(u.def), hp: Math.round(u.max - (u.jacketHp || 0)), aspd: Math.round(u.aspd), crit: r(u.crit), critDmg: Math.round(D.CRIT_MUL * 100 + u.critDmg), dodge: r(u.dodge),
    blk: r(u.blk || 0), thorns: r(u.thorns || 0), leech: r(u.leech || 0), regen: r(u.regen || 0), cdr: r(u.cdr || 0) };
  // 從哪裡來的團隊加成
  const team = [], AU = { atkP: '攻擊 +{v}%', defP: '防禦 +{v}%', aspdP: '攻速 +{v}%', crit: '暴擊率 +{v}%', dodge: '閃避 +{v}%', thorns: '反彈 +{v}%', regen: '每秒回復 +{v}%', leech: '吸血 +{v}%' };
  if (u.jacketHp) team.push(['🧥', '復興商工 紅外套：最大體力 +{v}', u.jacketHp]);
  if (dragonBreath(u)) team.push(['🐉', '幼龍氣息：暴擊率 +{v}%', dragonBreath(u)]);
  for (const [k, v] of Object.entries(u.aura || {})) if (AU[k] && v) team.push(['🌸', AU[k], r(v)]);
  if (u.aura && u.aura.spd) team.push(['🍃', '移動速度 +{v}%', r(u.aura.spd)]); // 第 51 輪
  { const ma = roleAu(u, 'might', 60, 5, 8), ca = roleAu(u, 'conc', 17, 2, 5), cd_ = roleAu(u, 'conc', 50, 0, 0); if (ma) team.push(['💪', '攻擊 +{v}%', r(ma)]); if (ca) team.push(['🎯', '暴擊率 +{v}%', r(ca)]); if (cd_) team.push(['🎯', '暴擊傷害 +{v}%', r(cd_)]); }
  { const o = noSleep(u); if (o) team.push(['🧪', '不要睡起來嗨（{n} 種召喚物與夥伴）', 0, o.n]); }
  if (u.hedgeN) team.push(['⚖', '對沖基金累積暴擊率 +{v}%', u.hedgeN]);
  const field = summonAura(u);
  if (field.atk) team.push(['🗿', '石魔人在場：攻擊 +{v}%', field.atk], ['🗿', '石魔人在場：防禦 +{v}%', field.def],
    ['🗿', '石魔人在場：攻速 +{v}%', field.golemAspd]);
  if (field.bearAspd) team.push(['🐻', '嗜血熊在場：攻速 +{v}%', field.bearAspd]);
  if (isTeam(u) && sqPs('armyAspd')) team.push(['⚰', '亡者大軍：攻速 +{v}%', sqPs('armyAspd')]);
  if (u.team === 0 && sqPs('girlBlk')) team.push(['👧', '全體格擋 +{v}%', sqPs('girlBlk')]);
  if (sv(u, 'blkSt')) team.push(['⚗', '站在國土煉成陣上：格擋 +{v}%', sv(u, 'blkSt')]);
  if (sv(u, 'cdrSt')) team.push(['⚗', '站在國土煉成陣上：技能冷卻 -{v}%', sv(u, 'cdrSt')]);
  const oc = Math.max(0, sqPs('cdrP') - ((u.ps && u.ps.cdrP) || 0)); if (oc) team.push(['📜', '技能冷卻 -{v}%（主角和夥伴取高的）', oc]);
  if (sqV('al_ult', 'kv')) team.push(['🚪', '真理之門：技能冷卻 -{v}%', sqV('al_ult', 'kv')]);
  if ((u === P || isCompanion(u)) && sqPs('skillDmg')) team.push(['📜', '技能傷害 +{v}%', sqPs('skillDmg')]);
  if (isCompanion(u) && pp('mateDmg')) team.push(['🎖', '夥伴傷害 +{v}%', pp('mateDmg')]); // 第 48 輪
  if (has(u, 'fmul')) team.push(['🐾', '總傷害 ×{v}', sv(u, 'fmul')]);
  const tmp = u.st.filter(b => !BAD.has(b.k) && !['blkSt', 'cdrSt', 'dracTeam'].includes(b.k)).length, bad = u.st.filter(b => BAD.has(b.k)).length;
  return { f, base, team, tmp, bad };
};
CB.mateRevive = () => Math.max(1, D.MATE_REVIVE - pp('mateRev')); // 第 48 輪：看廣告復活
// ── 第 38 輪：3D 列印給召喚物和夥伴的加成（主角和夥伴誰的高用誰的）──
function teamBuf(o, ops) {
  const g = k => Math.max((ops && ops[k]) || 0, (P && P.ps && P.ps[k]) || 0), w = g('world'), wt = w ? (w - 50) / 50 : 0;
  return { hpP: g('swHp') + w, regenHp: g('swRegen') + (w ? 3 + 4 * wt : 0), critDmg: w ? Math.round(10 + 40 * wt) : 0, crit: w ? Math.round(1 + 14 * wt) : 0, noDebuff: !!w };
}
// ── 第 38 輪：精神異常的被動（召喚獻祭、血源詛咒、人格分裂、生死顛倒）直接改能力值 ──
function sacTypes(u, bar) {
  const set = new Set();
  for (const id of bar || []) {
    if (D.SUMMON_SKILL[id] && u.lvOf(id)) set.add(D.SUMMON_SKILL[id]);
    if (id === 'p_crazy' && u.lvOf(id)) for (const [sid, ty] of Object.entries(D.SUMMON_SKILL)) if (u.lvOf(sid)) set.add(ty);
  }
  return [...set];
}
function madStats(u, bar) {
  const ps_ = u.ps || {};
  u.cdr = (u.base && u.base.cdr) || 0; u.debuffHalf = false; u.noRegen = false; u.sacList = []; u.sac = {};
  if (u === P) u.noDebuff = false;
  if (ps_.sacrifice) { // 第 60 輪：召喚獻祭：數值照召喚獻祭的等級（D.SAC）
    const l = ps_.sacrifice; u.sacList = sacTypes(u, bar);
    for (const ty of u.sacList) {
      const b = D.SAC[ty]; if (!b) continue;
      const V = k => D.sacV(b[k], l);
      if (b.thorns) u.thorns += V('thorns');
      if (b.crit) { u.crit += V('crit'); u.sac.critOver = 1; }
      if (b.cdr) u.cdr += V('cdr');
      if (b.ultDmg) u.sac.ultDmg = V('ultDmg');
      if (b.boom) { u.sac.boom = V('boom'); u.sac.boomR = V('boomR'); u.blk += V('blk'); }
      if (b.noDebuff) u.noDebuff = true;
      if (b.aspd) u.aspd += V('aspd');
      if (b.leech) u.leech += V('leech');
      if (b.move) { u.sac.move = V('move'); u.spd *= 1 + u.sac.move / 100; }
      if (b.dodge) u.dodge += V('dodge');
      if (b.hpP) u.max = Math.round(u.max * (1 + V('hpP') / 100));
      if (b.defP) u.def *= 1 + V('defP') / 100;
      if (b.mslGap) (u.sac.msl ||= []).push({ gap: V('mslGap'), n: Math.round(V('mslN')), bad: b.mslBad, t: V('mslT') });
      if (b.regen) u.regen += V('regen');
    }
  }
  if (ps_.split) { const d = u.def * ps_.split / 100, b = u.blk / 2; u.def -= d; u.atk += d * (ps_.splitX || 1); u.blk -= b; u.crit += b; } // 第 60 輪：扣掉的防禦 ×2～6 加到攻擊
  u.cdr = Math.min(70, u.cdr);
}
// 技能花掉的體力（失控暴走：改成護盾）
function selfCost(c, frac) {
  if (c.ps && c.ps.berserk) { addShield(c, c.max * frac * (1 + c.ps.berserk / 100), 8); float(c, t('暴走護盾！'), '#ea80fc'); }
  else c.hp = Math.max(1, c.hp - c.max * frac);
}
function addShield(u, v, dur) { u.shield = Math.min(u.max * 1.5, (u.shield || 0) + Math.round(v)); u.shieldT = Math.max(u.shieldT || 0, dur); }
CB.init = function () {
  fxEl = document.getElementById('cbfx'); barEl = document.getElementById('cbbar'); topEl = document.getElementById('cbtop');
  P = mkUnit({ team: 0, kind: 'player', h: 2.6, spd: 6 });
  CB.refresh(); P.hp = P.max;
  CB.syncMate();
  barEl.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (b.dataset.cast) cast(b.dataset.cast, true);
    if (b.dataset.carswap != null) { G.CAR.swapMenu(); return; } // 第 166 輪
    if (b.dataset.carexit != null) { G.CAR.exit('off'); return; }
    if (b.dataset.cbhold != null) { CB.hold = !CB.hold; barKey = ''; G.UI.toast(CB.hold ? '🧍 ' + t('不要移動：原地站著，只打攻擊範圍內的怪') : '🏃 ' + t('恢復自動追怪')); return; } // 第 94 輪
    if (b.dataset.cbauto != null) { G.S.autoCast = !G.S.autoCast; barKey = ''; G.UI.toast(G.S.autoCast ? t('🤖 自動施放：開') : t('🤖 自動施放：關（自己按技能）')); G.game.save(); }
    if (b.dataset.aura) G.UI.toast(t('「{n}」靈氣開著（放在技能列就會一直開著）', { n: t(D.SKILLS[b.dataset.aura].n) }));
  });
  topEl.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); if (b.dataset.cbquit != null) duelEnd(false, true); if (b.dataset.cbend != null) duelLeave(); });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || (G.UI.busy() && !duel)) return;
    const n = +e.key; if (n >= 1 && n <= D.BAR_MAX && !G.CAR?.driving()) { const id = SK.slots(G.S)[n - 1]; if (id && SK.eff(G.S, id) && D.SKILLS[id].type === 'active') cast(id, true); }
    if (duel && duel.phase === 'result' && (e.key === 'Enter' || e.code === 'Space')) { e.preventDefault(); duelLeave(); }
  });
};
CB.player = () => P;
CB.refreshBar = () => { barKey = ''; };
CB.duel = () => !!duel;
CB.ctrl = () => !!duel || downT > 0;
CB.down = () => downT;
CB.units = units;

// ── 數值（含狀態、靈氣）──────────────────────────────────────────────
const jacketOn = () => G.FQ.on('redJacket');
function atkOf(u) {
  let m = 1 + (sv(u, 'atkP') + (u.aura.atkP || 0) + roleAu(u, 'might', 60, 5, 8)) / 100;
  if (u.ps && u.ps.rageAtk && u.hp < u.max * 0.5) m *= 1 + u.ps.rageAtk / 100;
  if (u.ps && u.cstack) m *= 1 + u.cstack * u.ps.critStack / 100;
  if (u.owner) m *= 1 + sv(u.owner, 'sumAtk') / 100;
  if (isCompanion(u)) m *= followerPower();
  m *= 1 + summonAura(u).atk / 100;
  if (u.team === 0 && u.kind === 'summon' && jacketOn()) m *= 1.2;
  return (u.syncRatio ? atkOf(P) * u.syncRatio : u.atk) * m * x2(u) * (1 - Math.min(0.8, sv(u, 'weak')));
}
const x2 = u => (has(u, 'x2') ? 2 : 1);
// 第 51 輪：力量／專注費洛蒙照對象分開算：放靈氣的人（自己）、另一位騎士（夥伴或主角）、召喚物
function roleAu(u, key, self, partner, summon) {
  let v = 0;
  for (const who of ['P', 'M']) {
    const f = u.aura && u.aura[key + ':' + who]; if (!f) continue;
    const isSelf = (who === 'P' && u === P) || (who === 'M' && mate && u === mate);
    v += f * (isSelf ? self : (u === P || isCompanion(u)) ? partner : summon);
  }
  return v;
}
// 同種召喚物只算一次，具名的完結夥伴各算一種。
let noSleepKinds = null, summonAuraCache = null;
function noSleep(u) {
  if (u !== P && !isFollower(u)) return null;
  const l = Math.max(P?.lvOf('n_drain') || 0, mate?.lvOf('n_drain') || 0);
  if (!l) return null;
  if (noSleepKinds == null) {
    noSleepKinds = new Set(units.filter(x => x.alive && isFollower(x)).map(x =>
      x.kind === 'summon' ? 'summon:' + x.type : 'companion:' + (x.hunter || x.kind))).size;
  }
  const n = noSleepKinds;
  if (!n) return null;
  const s = D.SKILLS.n_drain;
  return { n, crit: s.jv(l) * n, critDmg: s.v3(l) * n, skill: s.kv(l) * n, aspd: s.mv(l) * n, leech: s.v2(l) * n };
}
const nsv = (u, k) => noSleep(u)?.[k] || 0;
const followerSkillBonus = u => isFollower(u) ? sqV('n_mast', 'jv') + sqV('p_world', 'v3') : 0;
const passiveSkillMul = u => (1 + followerSkillBonus(u) / 100) * (1 + nsv(u, 'skill') / 100);
const awayOn = () => teamPs(P, 'away') > 0 || (mate && mate.ps && mate.ps.away > 0);
function nearestSummon(u, r) { let best = null, bd = r; for (const o of units) if (o.alive && o.kind === 'summon' && o.team !== u.team) { const d = dist(u, o); if (d < bd) { bd = d; best = o; } } return best; }
const golemOf = owner => units.find(x => x.owner === owner && x.type === 'golem' && x.alive);
// 同種光環取場上最強的召喚物，不同種類的光環可同時生效。
const noSummonAura = { atk: 0, def: 0, golemAspd: 0, bearAspd: 0 };
function summonAura(u) {
  if (!isFollower(u)) return noSummonAura;
  if (summonAuraCache) return summonAuraCache;
  let golem = 0, bear = 0;
  for (const source of units) {
    if (source.team !== 0 || !source.alive || !source.summonLevel) continue;
    if (source.type === 'golem') golem = Math.max(golem, source.summonLevel);
    if (source.type === 'bear') bear = Math.max(bear, source.summonLevel);
  }
  const skill = D.SKILLS.n_ult;
  return summonAuraCache = {
    atk: golem ? skill.jv(golem) : 0,
    def: golem ? skill.kv(golem) : 0,
    golemAspd: golem ? skill.mv(golem) : 0,
    bearAspd: bear ? D.SKILLS.v_bear.kv(bear) : 0,
  };
}
// 第 47 輪：亡者大軍：全體（主角＋夥伴＋召喚物）攻速
const isTeam = u => u.team === 0 && (u === P || isCompanion(u) || !!u.owner);
const defOf = u => (u.syncRatio ? defOf(P) * u.syncRatio * (1 + pp('campaign') / 100) * (1 + pp('mateDefP') / 100) : u.def) * (1 + ((u.aura.defP || 0) + sv(u, 'defP')) / 100) * (1 - Math.min(0.99, (sv(u, 'brk') + sv(u, 'brkC') + sv(u, 'brkD')) / 100)) * (1 + summonAura(u).def / 100) * x2(u) * (has(u, 'charm') ? 0.73 : 1); // 第 130 輪：魅惑脫衣 防禦再額外 -27%（跟其他降防分開乘）
const dynLeech = u => sv(u, 'leechP') + (u.aura.leech || 0);
const bc = () => 0; // 第 60 輪：血源詛咒不再把吸血換成攻速／冷卻／暴擊（改成累積爆開，見 bcGain）
const dragonBreath = u => dragon?.alive && u.team === 0 ? 15 : 0;
// 隊伍共用施放時間，新召喚或叫出的夥伴也能取得剩餘時間。
const dracCrit = (u, key) => {
  if (!isFollower(u)) return 0;
  let level = 0;
  for (const status of P.st) if (status.k === 'dracTeam') level = Math.max(level, status.v);
  return level ? D.SKILLS.v_ult[key](level) : 0;
};
const critRaw = (u, breath = dragonBreath(u)) => ((u.syncRatio ? (critOf(P, 0) - nsv(P, 'crit')) * u.syncRatio + u.crit : u.crit) + sv(u, 'critP') + dracCrit(u, 'jv') + (u.aura.crit || 0) + roleAu(u, 'conc', 17, 2, 5) + nsv(u, 'crit') + (u.hedgeN || 0) + bc(u)) * x2(u) + breath;
const critOf = (u, breath = dragonBreath(u)) => (u.sac && u.sac.critOver ? Math.min(100, critRaw(u, breath)) : critRaw(u, breath)); // 第 60 輪：獻祭骷髏貓：超過 100% 的暴擊率變暴擊傷害
// 同步型夥伴繼承主角的暴擊傷害時，另外領取自己的隊伍種類加成。
const critDmgOf = (u, noSleepCritDmg = nsv(u, 'critDmg')) => ((u.syncRatio ? critDmgOf(P, 0) * u.syncRatio + u.critDmg : u.critDmg) + noSleepCritDmg + sv(u, 'mistCritDmg') + sv(u, 'critDmgP') + sv(u, 'tpHypeCd') + dracCrit(u, 'kv') + (u.aura.crit || 0) * 3 + roleAu(u, 'conc', 50, 0, 0)) * x2(u) + (u.sac && u.sac.critOver ? Math.max(0, critRaw(u) - 100) : 0) + dodgeOver(u);
function aspdOf(u) {
  const { golemAspd, bearAspd } = summonAura(u), fieldAspd = golemAspd + bearAspd;
  if (u.ancientEffect === 'pinkOctopus') return (Math.max(.3, 1 + aspdOf(P) / 100) * 1.27 - 1) * 100 + fieldAspd + sv(u, 'petAspd');
  let a = (u.syncRatio ? (aspdOf(P) - nsv(P, 'aspd')) * u.syncRatio : u.aspd) + Math.max(sv(u, 'aspdP'), sv(u, 'petAspd')) + (u.aura.aspdP || 0) + bc(u) + fieldAspd + (isTeam(u) ? sqPs('armyAspd') : 0) + nsv(u, 'aspd') + (isCompanion(u) ? sqPs('mwMateAspd') : 0) + sv(u, 'tpHypeAs') + (u.ps && u.ps.tpBomb && u.lvOf ? tpv(u, 'tp_paper', 'mv') : 0); // 第 97 輪：衛星雷達：夥伴攻速
  if (u.ps && u.ps.frenzy) a += u.ps.frenzy * Math.floor((1 - u.hp / u.max) * 10);
  return a * x2(u) - sv(u, 'slow') * 100;
}
const interval = u => (u.ancientEffect === 'pinkOctopus' ? P.gap : u.gap) / Math.max(0.3, 1 + aspdOf(u) / 100);
// 第 60 輪：反轉術式：場上每個煉成陣我方閃避 +30%；站在陣上閃避最高 99%，超過的變暴擊傷害
const flipZones = () => (P && P.ps && P.ps.lifeFlip ? zones.filter(zn => zn.kind !== 'fire') : []);
const dodgeRaw = u => ((u.syncRatio ? dodgeOf(P) * u.syncRatio + pp('campaignDodge') + pp('mateDodge') : u.dodge) + sv(u, 'dodgeP') + (u.aura.dodge || 0)) * x2(u) + (u.team === 0 ? flipZones().length * ((P.ps && P.ps.lifeFlip) || 0) : 0);
const onFlipZone = u => u.team === 0 && flipZones().some(zn => dist(u, zn) < zn.r);
const dodgeOf = u => Math.min(onFlipZone(u) ? 99 : u.capD || 60, dodgeRaw(u)); // 第 90 輪：capD 暗刀帕斯塔閃避上限 87
const dodgeOver = u => (onFlipZone(u) ? Math.max(0, dodgeRaw(u) - 99) : 0);
const thornsOf = u => has(u, 'noThorn') ? 0 : ((u.syncRatio ? thornsOf(P) * u.syncRatio : u.thorns) + sv(u, 'thornsP') + (u.aura.thorns || 0)) * (has(u, 'fort') ? 3 : 1) * x2(u);
const leechOf = u => (u.syncRatio ? (leechOf(P) - nsv(P, 'leech')) * u.syncRatio : u.leech) + dynLeech(u) + nsv(u, 'leech');
// 第 60 輪：血源詛咒：主角學了 → 主角、夥伴、召喚物都不能吸血，吸到的量累積到 P.bcAcc，每 3 秒爆開
const bcOn = u => !!(P && P.ps && P.ps.bloodCurse && u && u.team === 0 && (u === P || isCompanion(u) || u.owner === P || u.owner === mate));
const noLeech = u => bcOn(u);
function bcGain(v) { if (v > 0) P.bcAcc = (P.bcAcc || 0) + v; }
function leechTo(a, to, v) { if (v <= 0) return; if (bcOn(a) || bcOn(to)) bcGain(v); else heal(to, v, true); }
function bcTick(dt) {
  if (!P || !P.alive || !P.ps || !P.ps.bloodCurse) { if (P) P.bcAcc = 0; return; }
  P.bcT = (P.bcT ?? 3) - dt; if (P.bcT > 0) return; P.bcT = 3;
  const acc = P.bcAcc || 0; P.bcAcc = 0; if (acc < 1) return;
  const r = P.ps.bcR || 9, es = foes(P).filter(e => dist(P, e) < r + (e.rad || 0)); if (!es.length) return;
  fxRing(P, '#b71c1c'); float(P, t('血源爆發！'), '#ff1744', true);
  actor = P; const tg0 = dmgTag; dmgTag = 'm_para';
  try { for (const e of es) { damage(e, Math.round(acc * P.ps.bloodCurse), P, { small: true }); if (e.alive) { settleBleed(P, e, P.ps.bcBleed || 1.1); if (e.alive) addSt(e, 'bleed', atkOf(P) * 0.15, 10, P); } } } finally { actor = null; dmgTag = tg0; }
}
// 第 60 輪：獻祭石魔人：格擋時對周圍敵人造成範圍傷害（0.4 秒內只觸發一次）
function sacBoom(d) {
  d.boomT = 0.4; const tg0 = dmgTag, a0 = actor; dmgTag = 'm_sac'; actor = d;
  try { for (const e of foes(d)) if (dist(d, e) < d.sac.boomR + (e.rad || 0)) hit(d, e, d.sac.boom / 100, { sure: true, small: true, noCrit: true }); } finally { dmgTag = tg0; actor = a0; }
  fxRing(d, '#9e9e9e');
}
const cdOf = (c, s) => (s.cdl ? SK.cdv(s.id, c.lvOf(s.id)) : s.cd) * (1 - Math.min(70, (c.cdr || 0) + bc(c) + sv(c, 'cdrSt') + sv(c, 'cdrVamp') + Math.max(0, sqPs('cdrP') - ((c.ps && c.ps.cdrP) || 0)) + sqV('al_ult', 'kv')) / 100) * (s.sum || s.ai === 'summonAll' ? 1 - teamPs(c, 'away') / 100 : 1);
function drOf(u) { let d = sv(u, 'dr'); if (u.ps && u.ps.lowDr && u.hp < u.max * (u.ps.lowThr || 40) / 100) d += u.ps.lowDr; return Math.min(80, d); }
const takenMul = u => 1 + (sv(u, 'mark') + sv(u, 'vuln') + ((u.ps && u.ps.risk) || 0) + mkN(u) * ((u.mslMk && u.mslMk.dmg) || 0)) / 100;
// 第 26 輪：在野外（森林、沼澤、亂葬岡、沙丘、城市遺跡、地牢）＝會打怪、不會有村子的快速回血
CB.wild = () => !!P && !G.CY.safe(P.x,P.z) && (P.z > D.FOREST.z0 - 4 || Math.abs(P.x) > 44 || P.z < -60);
CB.speedMul = () => (G.CAR ? G.CAR.speedMul() : 1) * (1 + ((P && P.aura.spd) || 0) / 100) * (1 + ((P && P.sac && P.sac.move) || 0) / 100) * (1 + ((st0 && st0.move) || 0) / 100) * (P ? (1 + sv(P, 'spdP') / 100) * (1 - Math.min(0.85, sv(P, 'mslow'))) : 1) * (1 + sqV('al_ult', 'mv') / 100) * G.FQ.moveMul(); // 第 123 輪：深海彈藥包 +27%；靈氣＋馬的走路速度（第 40 輪：珍奶、真理之門）

// ── 傷害 ─────────────────────────────────────────────────────────────
let splashK = 1; // 第 47 輪：飛彈爆炸波及的傷害倍率
function blockOf(u) {
  const bonus = u.team === 0 && u.kind === 'summon' && jacketOn() ? 37 : 0;
  return Math.min(u.capB || 75, (u.syncRatio ? (blockOf(P) - sqPs('girlBlk')) * u.syncRatio + pp('mateBlk') : u.blk) * x2(u) + (u.team === 0 ? sqPs('girlBlk') + sv(u, 'blkSt') : 0) + bonus);
}
function removeEffectCompanion(unit) {
  for (const summon of units.filter(u => u.owner === unit)) removeUnit(summon);
  removeUnit(unit);
}
function companionHp(ratio, boosts) {
  return Math.max(1, Math.round(P.max * ratio * followerPower() * huangHp() * (1 + boosts.hpP / 100) * (1 + sqPs('truth') / 100) * (1 + pp('mateHp') / 100)));
}
function syncEffectCompanion(unit, max, boosts) {
  if (unit.max !== max) { unit.hp *= max / unit.max; unit.max = max; }
  unit.spd = mate?.spd ?? companionSpeed();
  unit.noDebuff = boosts.noDebuff;
  unit.crit = boosts.crit;
  unit.critDmg = boosts.critDmg;
  unit.base = { atk: atkOf(P) * unit.syncRatio, def: defOf(P) * unit.syncRatio, hp: max };
  unit.regen = (P.regen + (P.aura.regen || 0)) * unit.syncRatio;
  unit.regenHp = (P.regenHp || 0) * unit.syncRatio + boosts.regenHp;
}
function finalEffects(dt) {
  const boosts = teamBuf(null, mate?.ps);
  dragonRevive = Math.max(0, dragonRevive - dt);
  if (!G.FQ.on('dragonFlute') || duel) {
    if (dragon) removeEffectCompanion(dragon);
    dragon = null;
  } else {
    const max = companionHp(0.5, boosts);
    if (!dragon && dragonRevive <= 0) {
      const {x, z} = G.W.pos();
      dragon = mkUnit({ team: 0, kind: 'dragonCompanion', companion: true, syncRatio: 0.5, lvOf: () => 0, ps: {}, name: t('黑色小飛龍'), x: x + 2.2, z: z + 0.9,
        max, hp: max, h: 2.05 * 0.85, range: 10, gap: P.gap, fly: true, ranged: '#ff6d35', art: G.FQ.dragonArt }); // 第 134 輪：夥伴外觀縮小 15%，能力不變
      dragon.s.position.y = 1.0;
      float(dragon, dragon.name, '#ffc98a', true);
    }
    if (dragon) syncEffectCompanion(dragon, max, boosts);
  }

  // 第 130 輪：魅魔召喚笛：魅魔（主角 70%），遠程丟愛心，射程同小飛龍
  succRevive = Math.max(0, succRevive - dt);
  if (!G.FQ.on('succubusFlute') || duel) {
    if (succ) removeEffectCompanion(succ);
    succ = null;
  } else {
    const max = companionHp(0.7, boosts);
    if (!succ && succRevive <= 0) {
      const {x, z} = G.W.pos();
      succ = mkUnit({ team: 0, kind: 'succCompanion', companion: true, syncRatio: 0.7, lvOf: () => 0, ps: {}, name: t('魅魔'), x: x - 2.2, z: z + 0.9,
        max, hp: max, h: 2.6, range: 10, gap: P.gap, succ: true, /* 第 132 輪：跟主角一樣大 */ art: G.FQ.succArt });
      float(succ, succ.name, '#ff9ad5', true);
    }
    if (succ) syncEffectCompanion(succ, max, boosts);
  }

  const hunterActive = G.FQ.on('hunterWhistle') && !duel;
  for (const [id, pet] of Object.entries(hunters)) {
    pet.cooldown = Math.max(0, pet.cooldown - dt);
    pet.revive = Math.max(0, pet.revive - dt);
    if (!hunterActive) {
      if (pet.unit) removeEffectCompanion(pet.unit);
      pet.unit = null;
      continue;
    }
    const max = companionHp(0.3, boosts);
    if (!pet.unit && pet.revive <= 0) {
      const {x,z} = G.W.pos();
      pet.unit = mkUnit({ team: 0, kind: 'hunterCompanion', companion: true, hunter: id, syncRatio: 0.3, lvOf: () => 0, ps: {}, name: t(pet.name),
        x: x + pet.side * 2.2, z: z + 1.5, max, hp: max, h: 1.55 * 0.85, range: 8, gap: P.gap, art: G.FQ.hunterArt(id) }); // 第 134 輪：貓狗外觀縮小 15%，能力不變
      float(pet.unit, pet.unit.name, '#ffe5a4', true);
    }
    if (pet.unit) syncEffectCompanion(pet.unit, max, boosts);
  }

  for (const [id, pet] of Object.entries(ancientCompanions)) {
    pet.revive = Math.max(0, pet.revive - dt);
    if (!G.FQ.on(id) || duel || !pet.ready()) {
      if (pet.unit) removeEffectCompanion(pet.unit);
      pet.unit = null;
      continue;
    }
    const max = companionHp(pet.ratio, boosts);
    if (!pet.unit && pet.revive <= 0) {
      const { x, z } = G.W.pos();
      const pos = G.W.freeNear(x + pet.side * 2.5, z + 1.3, 3) || { x, z };
      pet.unit = mkUnit({ ...pos, team: 0, kind: pet.kind, companion: true, ancientEffect: id,
        syncRatio: pet.ratio, lvOf: id => id === pet.nativeSkill ? D.SKILL_MAX : pet.skills?.[id] || 0,
        ps: pet.skills ? SK.passive({ skills: pet.skills, treesOn: ['msl'] }) : {}, name: t(pet.name), hp: max, max, h: P.h,
        range: pet.range, gap: P.gap, art: pet.art });
      float(pet.unit, pet.unit.name, '#9ae9c6', true);
    }
    if (pet.unit) syncEffectCompanion(pet.unit, max, boosts);
  }

  for (const target of companions()) {
    if (!jacketOn() || duel) {
      target.jacketShield = target.jacketShieldT = target.jacketRefresh = 0;
      continue;
    }
    target.jacketRefresh = (target.jacketRefresh || 0) - dt;
    if (target.jacketRefresh <= 0) {
      target.jacketShield = target.max * 2;
      target.jacketShieldT = 777;
      target.jacketRefresh = 7;
    }
  }
}
const shieldOf = u => u.shield + (u.jacketShield || 0);
function hit(a, d, mul = 1, opt = {}) {
  if (!d || !d.alive || d.peace) return null;
  if (splashK !== 1) { mul *= splashK; opt = Object.assign({}, opt, { small: true }); }
  if (!opt.sure && R() * 100 < dodgeOf(d) + sv(a, 'blind')) { float(d, t('閃避！'), '#e0e0e0'); return { miss: true, dmg: 0 }; }
  if (casting === a && a.mech && a.mech.skill) mul *= 1.3; // 特殊貓狗：技能傷害 +30%
  if (isCompanion(a) && pp('mateDmg')) mul *= 1 + pp('mateDmg') / 100; // 第 48 輪：責任制加班
  if (casting === a && a.cstack && a.ps && a.ps.bubbleSk) mul *= 1 + a.cstack * a.ps.bubbleSk / 100; // 第 57 輪：泡沫行情：每層技能傷害
  if (casting === a && a === P && st0 && st0.cards && st0.cards.skillDmg) mul *= 1 + st0.cards.skillDmg / 100; // 第 55 輪：死亡騎士 Boss 卡：技能傷害
  if (has(a, 'fmul')) mul *= sv(a, 'fmul'); // 第 48 輪：爽摸貓狗：總傷害倍率
  if (casting === a && (a === P || isCompanion(a))) { const sd = sqPs('skillDmg'); if (sd) mul *= 1 + sd / 100; } // 第 40 輪：國家鍊金師證照
  if (!opt.basic && (opt.skill || casting === a || (dmgTag && (D.SKILLS[dmgTag] || dmgTag.startsWith('sum:'))))) mul *= passiveSkillMul(a);
  if (a.team === 0 && hasBad(d)) { const amp = teamPs(a, 'debuffAmp'); if (amp) mul *= 1 + amp / 100; } // 第 37 輪：弱點分析
  if (casting === a && a.sac && a.sac.ultDmg && dmgTag && D.SKILLS[dmgTag] && D.SKILLS[dmgTag].row === 3) mul *= 1 + a.sac.ultDmg / 100; // 第 60 輪：獻祭法師貓：大招傷害
  if (a.ps && a.ps.wude && d.team !== a.team) { const n = badKinds(d); if (n) mul *= 1 + n * a.ps.wude / 100; } // 第 60 輪：不講武德：每種負面狀態傷害 +%
  let dmg = atkOf(a) * mul * (0.9 + R() * 0.2) * (opt.pierce ? 1 : 100 / (100 + defOf(d)));
  // 第 40 輪：比特幣煉成陣：上面的敵人攻擊不會暴擊、被打必定暴擊、受到的暴擊傷害增加
  // 第 51 輪：比特幣煉成陣不再讓敵人必定被暴擊；血霧的「接下來 3 下必定暴擊」；對沖基金每次沒暴擊 +2%
  let crit = has(a, 'nocrit') ? false : !opt.noCrit && (opt.crit || has(a, 'allcrit') || (!opt.dot && a.critN > 0) || R() * 100 < critOf(a) + (opt.critAdd || 0) + mkN(d) * ((d.mslMk && d.mslMk.crit) || 0)); // 第 54 輪：追蹤標記：被暴擊機率
  if (a.ps && a.ps.hedge && !opt.dot) a.hedgeN = crit ? 0 : (a.hedgeN || 0) + a.ps.hedge;
  if (crit) dmg *= (D.CRIT_MUL + (critDmgOf(a) + (opt.critDmg || 0) + sv(d, 'critMe') + mkN(d) * ((d.mslMk && d.mslMk.crit) || 0)) / 100) * (opt.critMul || 1); // 第 56 輪：追蹤標記：受到的暴擊傷害
  let blk = false;
  const bk = blockOf(d); // 第 40 輪：狗與小女孩：全體都能格擋
  if (bk && !opt.dot && R() * 100 < bk) { dmg *= G.FQ.blockTaken(d); /* 第 123 輪：深海彈藥包 70%→80% */ blk = true; if (d.sac && d.sac.boom && !(d.boomT > 0)) sacBoom(d); } // 第 60 輪：獻祭石魔人：格擋時範圍傷害
  dmg *= takenMul(d) * (1 - drOf(d) / 100);
  dmg = Math.max(1, Math.round(dmg));
  const done = damage(d, dmg, a, { crit, blk, small: opt.small, tag: opt.tag, source: opt.source });
  if (done > 0 && !opt.dot) {
    if (a.critN > 0 && crit) a.critN--;
    if (isFollower(a) && d.team === 1 && nightOn()) {
      if (a.kind === 'summon' && rangedFollower(a)) nightBounce(a, d, done, 1, new Set([d]));
      else if (!rangedFollower(a) && d.alive && R() < .05) {
        d.stun = Math.max(d.stun, 1.5);
        float(d, t('暈眩！'), '#ffeb3b', true);
      }
    }
  }
  if (a.ps) {
    if (crit && a.ps.critStack) { a.cstack = Math.min(5, (a.cstack || 0) + 1); a.cstackT = 3; }
    if (crit && a.ps.critLeech) leechTo(a, a, done * a.ps.critLeech / 100);
  }
  if (a.team === 0 && d.alive && has(d, 'poison')) { const ch = teamPs(a, 'toxBurst'); if (ch && R() * 100 < ch) toxBurst(a, d); } // 第 37 輪：毒爆連鎖
  if (a.team === 0 && d.alive && !opt.dot && has(d, 'bleedPop') && R() * 100 < sv(d, 'bleedPop')) settleBleed(a, d, 1); // 第 60 輪：荊棘費洛蒙反轉：流血立刻結算
  const lc = leechOf(a); if (lc > 0 && a.alive) leechTo(a, a, done * lc / 100);
  followerLeech(a, done);
  if (a.bearLeech && done > 0) { if (bcOn(a)) bcGain(done * a.bearLeech / 100); else { const team = allies(a), v = done * a.bearLeech / 100 / team.length; for (const x of team) heal(x, v, true); } } // 第 40 輪：嗜血熊：吸到的血平均分給全體
  // 反彈（只反彈近戰）
  if ((opt.melee || d.reflectAll || has(d, 'refAll')) && a.alive && d.alive !== undefined && !opt.dot) { // 第 40 輪：血荊棘：遠程也反彈 // 第 27 輪：火山巨龜連遠程、技能都反彈
    const th = thornsOf(d) * G.FQ.thornMul(d); // 第 123 輪：深海彈藥包反彈 ×1.7
    if (th > 0) {
      const v = Math.max(1, Math.round(done * th / 100));
      damage(a, v, d, { thorn: true });
      if (d.ps && d.ps.thornStun && R() * 100 < d.ps.thornStun) a.stun = Math.max(a.stun, 1);
    }
  }
  return { dmg: done, crit };
}
function followerLeech(u, damageDone) {
  const leader = u.owner || (isCompanion(u) ? P : null);
  const share = isCompanion(u) ? sqPs('summonLeech') : leader?.ps?.summonLeech;
  if (leader?.alive && share) leechTo(u, leader, damageDone * share / 100);
}
// 第 37 輪：主角／夥伴的被動，誰的高用誰的（召喚物看主人）
function teamPs(a, k) { const o = a.owner || a; return Math.max((o.ps && o.ps[k]) || 0, (P && P.ps && P.ps[k]) || 0); }
function toxBurst(a, d) {
  const ps_ = d.st.filter(b => b.k === 'poison'); let v = 0; for (const b of ps_) v += b.v * b.t;
  d.st = d.st.filter(b => b.k !== 'poison'); float(d, t('毒爆！'), '#76ff03', true);
  const o_ = a.owner || a, kl = Math.max((o_.lvOf && o_.lvOf('k_chain')) || 0, (P && P.lvOf && P.lvOf('k_chain')) || 0), cnt = kl ? D.SKILLS.k_chain.jv(kl) : 2; // 第 56 輪：傳染 2～20 隻
  const n = foes(a).filter(e => e !== d && dist(e, d) < (teamPs(a, 'toxR') || 3.5)).sort((x, y) => dist(x, d) - dist(y, d)).slice(0, cnt); // 第 54 輪：傳染範圍 4～9 公尺
  for (const e of n) for (const b of ps_) addSt(e, 'poison', b.v, Math.max(2, b.t), a);
  v *= teamPs(a, 'toxMul') || 1; // 第 54 輪：毒傷 ×1.2～2
  if (v >= 1) { const tg0 = dmgTag; dmgTag = 'k_chain'; try { damage(d, Math.round(v), a); } finally { dmgTag = tg0; } }
}
function damage(u, dmg, src, info = {}) {
  if (!u.alive || u.peace || (src?.cyber && G.CY.safe(u.x,u.z))) return 0;
  if (dmg > 0 && src?.st && src.team !== u.team && !info.share && !info.spread && !info.boneScaled && has(src, 'boneBurst')) dmg *= .75;
  if (dmg > 0 && src && src.team !== u.team && !see(src, u)) return 0; // 第 106 輪：隔著鸚鵡螺號的牆，範圍技也打不過去
  if (src && src.team === 0 && u.team === 1 && dmg > 0) { lastHit = { u, v: dmg }; if (u.boss && u.hitT0 == null) u.hitT0 = performance.now(); } // 第 129 輪：記下王第一次被我方打到的時間（3 秒秒殺判定）
  if (dmg > 0 && u.team === 1 && isFollower(src)) dmg *= 1 + sv(u, 'ageCurse') / 100;
  if (dmg > 0 && src && src.team === 0 && u.team === 1 && G.TD.tearMul) dmg *= G.TD.tearMul(src); // 第 137 輪：亞特蘭提斯之淚（守女神模式）主角 ×5、夥伴 ×7、召喚物 ×17
  if (u.invT > 0 && dmg > 0) { if (!info.small) float(u, t('無敵'), '#ffd54f'); return 0; } // 第 45 輪：九命怪貓復活後無敵
  if (u === P && dmg > 0 && !info.share && pp('blame')) {
    const team = companions();
    if (team.length) {
      const cut = dmg * pp('blame') / 100; dmg -= cut;
      for (const ally of team) damage(ally, cut / team.length, src, { small: true, share: true });
    }
  } // 第 48 輪：推託甩鍋
  if (u.kind === 'summon' && src && src.team !== u.team && src.alive) { u.revenge = src; u.revT = 6; }
  if (u.kind === 'mob' && dmg > 0 && src && src.team !== u.team && src.alive && !src.fixed && u.spd > 0 && !u.dummy) { const reach = (u.range || 1.5) + 1; if (dist(u, src) > reach && (!u.tg || !u.tg.alive || dist(u, u.tg) > reach)) { u.atkBy = src; u.atkT = 6; } } // 第 138 輪：被遠程打到 → 6 秒內往攻擊者衝過去（不會站著被打）；防禦塔（fixed）除外 // 第 38 輪：召喚物被打（就算是遠程）會跑過去反擊
  if (u.ps && dmg > 0 && src && src.team !== u.team && !info.thorn) {
    if (u.ps.firewall) { // 第 38 輪：防火牆協議：扣掉的傷害平均分給召喚物
      const sm = units.filter(x => x.owner === u && x.alive);
      if (sm.length) { const cut = dmg * u.ps.firewall / 100; dmg -= cut; for (const x of sm) damage(x, cut / sm.length, src, { small: true, boneScaled: true }); }
    }
    if (u.ps.berserk && !(u.bzT > 0)) { // 第 38 輪：失控暴走：技能讓你多受傷，就給你那麼多 % 的護盾
      const extra = (u.ps.risk || 0) + sv(u, 'vuln');
      if (extra > 0) { u.bzT = 8; addShield(u, u.max * extra / 100 * (1 + u.ps.berserk / 100), 8); float(u, t('暴走護盾！'), '#ea80fc'); }
    }
  }
  if (u.ps && u.ps.pain && dmg > 0 && src && src.team !== u.team) { const pn = u.st.filter(b => b.pain); if (pn.length >= 10) u.st.splice(u.st.indexOf(pn[0]), 1); u.st.push({ k: 'atkP', v: u.ps.pain, t: 4, pain: 1 }); } // 受虐狂
  if (u === P && src && src.team === 1) P.lastHitBy = src; // 夥伴：主角被誰打就去打誰
  if (u.team === 0 && dmg > 0 && src && src.team !== 0 && !(u.truthT > 0) && sqLv('al_ult')) { u.truthT = 16; addShield(u, u.max, 8); if (u.kind !== 'summon') float(u, t('真理之門！'), '#fff59d', true); } // 第 40 輪：真理之門
  // 特殊貓狗：生命共享（夥伴幫你分擔 5%）
  if (u === P && P.mech && P.mech.share && mate && mate.alive && dmg > 1) { const s5 = dmg * 0.05; dmg -= s5; mate.hp = Math.max(1, mate.hp - s5); }
  if (dmg > 0 && !info.spread && has(u, 'drink')) { const es = units.filter(o => o !== u && o.alive && o.team === u.team && !o.peace && dist(o, u) < 12); for (const o of es) damage(o, dmg, src, { small: true, spread: true, tag: 'drinkSpread' }); } // 第 60 輪：手搖飲發作：受到的傷害擴散給 12 公尺內的隊友
  if (u.jacketShield > 0) { const a = Math.min(u.jacketShield, dmg); u.jacketShield -= a; dmg -= a; if (a && !info.small && !noNum()) float(u, '🛡' + Math.round(a), '#ef9a9a'); }
  if (u.shield > 0) { const a = Math.min(u.shield, dmg); u.shield -= a; dmg -= a; if (a && !info.small && !noNum()) float(u, '🛡' + Math.round(a), '#b3e5fc'); }
  if (u === P && dmg > 0 && G.CAR?.driving()) { G.CAR.hurt(dmg); u.hurtT = 0; if (!info.small && !noNum()) float(u, '🚗-' + Math.round(dmg), '#ff8a80'); return dmg; } // 第 166 輪：開車時扣車子的體力
  u.hp -= dmg; u.hurtT = 0;
  if (u.dummy) { if (G.DJ) G.DJ.onDmg(dmg, info.source || src, info.thorn ? 'thorn' : info.tag || dmgTag); if (u.hp < u.max * 0.5) u.hp = u.max; } // 第 48 輪：武道訓練場的木頭人：記傷害、不會死
  if (dmg > 0 && (u.syncRatio || u.tdKind || (u.pose !== 'attack' && u.pose !== 'cast'))) { u.pose = 'hurt'; u.poseT = 0.18; }
  if (u.s && dmg > 0) { u.s.material.color.setRGB(1, 0.55, 0.55); u.flashT = 0.12; }
  if (dmg > 0 && !info.small && !noNum()) float(u, (info.thorn ? '🌵' : '') + (info.crit ? t('暴擊！') : '') + (info.blk ? t('格擋') + ' ' : '') + '-' + Math.round(dmg),
    u.team === 0 ? '#ff8a80' : info.thorn ? '#ce93d8' : info.crit ? '#ffeb3b' : '#ffffff', info.crit);
  if (u.ps && u.hp > 0) {
    if (u.ps.stopLoss && u.hp < u.max * 0.3 && !(u.stopT > 0)) { u.stopT = 40; giveShield(u, u.max * u.ps.stopLoss / 100, 8); float(u, t('停損！'), '#80deea', true); }
  }
  if (u.hp <= 0) {
    if (u.ps && u.ps.nine && !(u.nineT > 0)) { u.nineT = 90; u.invT = 3; u.hp = 1; heal(u, u.max * u.ps.nine / 100); float(u, t('九命！'), '#ffd54f', true); return dmg; } // 第 45 輪：復活後無敵 3 秒
    u.hp = 0; die(u, src);
  }
  return dmg;
}
function heal(u, v, quiet) {
  if (!u.alive || v <= 0) return;
  // 第 38 輪：暖呼呼：自己、召喚物、夥伴都吃；治療量 5% 另外變成護盾
  const warm = u.team === 0 ? teamPs(u, 'healP') : (u.ps && u.ps.healP) || 0;
  if (warm) { v *= 1 + warm / 100; addShield(u, v * 0.05, 8); }
  // 第 60 輪：有毒治療：受到的治療全部變成傷害（先累積，每 0.5 秒在身邊爆開，見 toxTick）
  if (u.ps && u.ps.toxHeal) { u.toxAcc = (u.toxAcc || 0) + v; return; }
  const before = u.hp; u.hp = Math.min(u.max, u.hp + v);
  const got = u.hp - before; if (!quiet && got >= 1 && !noNum()) float(u, '+' + Math.round(got), '#69f0ae');
}
function toxTick(u, dt) {
  if (!u || !u.alive || !u.ps || !u.ps.toxHeal) { if (u) u.toxAcc = 0; return; }
  u.toxT = (u.toxT ?? 0.5) - dt; if (u.toxT > 0) return; u.toxT = 0.5;
  const acc = u.toxAcc || 0; if (acc < 1) return; u.toxAcc = 0;
  const r = u.ps.toxHealR || 9, es = foes(u).filter(e => dist(u, e) < r + (e.rad || 0)); if (!es.length) return;
  const v = Math.round(acc * u.ps.toxHeal), a = atkOf(u); actor = u; const tg0 = dmgTag; dmgTag = 'm_heal';
  try { for (const e of es) { damage(e, v, u, { small: v < 50 }); if (e.alive) { addSt(e, 'poison', a * 0.1, 10, u); addSt(e, 'bleed', a * 0.1, 10, u); } } } finally { actor = null; dmgTag = tg0; }
}
function giveShield(u, v, dur) { u.shield = Math.max(u.shield, Math.round(v)); u.shieldT = dur; }

function die(u, src) {
  u.alive = false; noSleepKinds = summonAuraCache = null; u.critN = 0;
  if (u === P) { u.alive = true; playerDown(); return; }
  if (u.escortCity) { (u.escortFail || G.MC.fail)(u); return; }
  if (u.tdKind) { if (G.TD) G.TD.onDie(u); return; } // 第 90 輪：女神、機殼99課
  if (u.syncRatio) {
    if (pp('otBoom')) otBoom(u);
    removeEffectCompanion(u);
    if (u === dragon) { dragon = null; dragonRevive = CB.mateRevive(); }
    else if (u === succ) { succ = null; succRevive = CB.mateRevive(); }
    else { const pet = ancientCompanions[u.ancientEffect] || hunters[u.hunter]; pet.unit = null; pet.revive = CB.mateRevive(); }
    return;
  }
  if (u.kind === 'mate') { u.jacketShield = u.jacketShieldT = u.jacketRefresh = 0; if (pp('otBoom')) otBoom(u); u.reviveT = CB.mateRevive(); u.hp = 0; if (u.s) u.s.visible = false; if (u.sh) u.sh.visible = false; G.UI.toast(t('{n} 倒下了，{s} 秒後回來', { n: u.name, s: u.reviveT })); return; }
  if (u.kind === 'duelist') { u.pose = 'down'; duelEnd(true); return; }
  if (u.sectorCast) clearSector(u);
  if (u.team === 1 && has(u, 'boneBurst')) boneBurst(u);
  if (u.kind === 'mob') { if (!u.escortRaid) reward(u); paraBoom(u); } // 第 98 輪：飛彈寄生：死掉時對周圍發射飛彈
  if (u.prayBoom && has(u, 'pray')) prayBoom(u); // 第 60 輪：祈禱費洛蒙反轉：死掉會爆炸
  if (u.type === 'clone') cloneBoom(u); // 第 40 輪：人體煉成：死掉時大爆炸
  u.dying = 0.45;
  u.onDeath?.(u);
}
function prayBoom(u) {
  const b = u.prayBoom; u.prayBoom = null; const o = b.o; if (!o || !o.alive) return;
  const v = Math.round((u.max + atkOf(o)) * b.k / 100), a0 = actor, tg0 = dmgTag; actor = o; dmgTag = 'm_flip';
  fxRing(u, '#fff59d'); float(u, t('祈禱爆炸！'), '#fff59d', true);
  try { for (const e of foes(o)) if (e !== u && dist(u, e) < b.r + (e.rad || 0)) damage(e, v, o, { small: true }); } finally { actor = a0; dmgTag = tg0; }
}
// 第 48 輪：責任制加班：夥伴倒下時大爆炸（必定暴擊、無視防禦）
function otBoom(u) {
  const v = pp('otBoom') / 100; actor = u; dmgTag = 'mt_ot';
  try { for (const e of foes(u)) if (dist(u, e) < D.OT_R + (e.rad || 0)) hit(u, e, v, { crit: true, pierce: true, sure: true }); } finally { actor = null; dmgTag = null; }
  for (let i = 0; i < 10; i++) fxSpr(A.puff(i % 2 ? '#ff6d00' : '#ffd54f'), 0.9, [u.x + (R() - 0.5) * 4, 0.6 + R(), u.z + (R() - 0.5) * 3], 0.6);
  float(u, t('加班爆炸！'), '#ff6d00', true);
}
// 第 129 輪：大世界王 3 秒內被秒殺 → 下次復活變強；每一階＝地牢往下一層的幅度（等級 +3、體力 ×1.5、攻擊 ×1.5），打不贏 3 秒就不再往上加
const bossTier = id => (G.S.bossUp && G.S.bossUp[id]) || 0;
const bossLv = B => B.lv + D.BOSS_UP.lv * bossTier(B.id);
function bossUp(b) { const k = bossTier(b.mob); if (!k) return; b.max = b.hp = Math.round(b.max * D.BOSS_UP.hp ** k); b.atk *= D.BOSS_UP.atk ** k; b.upTier = k; }
CB.bossTier = bossTier;
CB.bossReset = id => { bossT[id] = 0; }; // 測試用：讓王馬上復活
function reward(u) {
  const S = G.S, m = D.MOBS[u.mob], mm = (u.minion ? 0.3 : 1) * (u.rw || 1); // 第 92 輪：rw＝防衛戰小怪變 5 倍，每隻獎勵 ×0.2 // 王召喚出來的小怪：獎勵少一點
  const xp = Math.round(D.mobXp(u.lv, m) * mm * (P.mech && P.mech.xp ? 1.25 : 1)), gold = Math.round(D.mobGold(u.lv, m) * mm * (P.mech && P.mech.gold ? 1.25 : 1));
  S.gold += gold; S.stats.kill++;
  if (!u.td) float(u, '💰+' + gold + '  ⭐+' + xp, '#ffe082'); // 第 164 輪：守女神不顯示加錢訊息（小怪 ×5，省下大量浮字）
  const up = SK.gainXp(S, xp);
  if (up) { G.UI.toast(t('升級！Lv {n}', { n: S.lv }) + '　' + t('技能點 +{n}', { n: up * D.SP_PER_LV })); P.hp = P.max; CB.refresh(); }
  let tierRaised = false;
  if (m.boss && !u.dg) {
    const B = D.FOREST.bosses.find(b => b.id === u.mob) || D.QUEST_BOSSES.find(b => b.id === u.mob); bossT[u.mob] = B ? B.respawn : 180;
    if (B && !u.td && u.hitT0 != null && performance.now() - u.hitT0 <= D.BOSS_UP.secs * 1000) {
      const tiers = (S.bossUp ||= {});
      const tier = tiers[u.mob] = bossTier(u.mob) + 1;
      G.UI.toast('⚡ ' + t('{s} 秒內秒殺「{n}」！牠下次復活會更強（第 {k} 階）', { s: D.BOSS_UP.secs, n: t(m.n), k: tier }));
      tierRaised = true;
    }
    if (!m.quest && B && B.room) { const K = ((S.qs ||= {}).kill ||= {}); K[u.mob] = (K[u.mob] || 0) + 1; } // 第 129 輪：凱莫堡五王也記打倒次數（救學生用）
    if (m.quest) { const K = ((S.qs ||= {}).kill ||= {}); K[u.mob] = (K[u.mob] || 0) + 1; if (G.FR) G.FR.questKill(u.mob); }  // 第 73 輪：任務 Boss 打倒幾次（劇情用） G.UI.toast(t('打倒了「{n}」！', { n: t(m.n) }));
    if (D.CARDS[u.mob] && G.BC) G.BC.drop(u.mob);                       // Boss 卡（第一次打倒會掉）
    if (G.RG) G.RG.spawnChest(u.mob, u.lv, u.x, u.z);                     // 第 27 輪：王死掉噴出寶箱
    const gd = D.GEAR_DROPS[u.mob] || (B && B.drop);                                         // 第 27 輪：第一次打倒會掉傳說裝備
    if (gd) { const own = S[gd[0] + 's']; if (!own.includes(gd[1])) { own.push(gd[1]); if (gd[0] === 'horse') G.W.syncStable(); const it = G.J.legendItem(gd); float(u, '🏆 ' + t(it.n), '#ffd54f', true); G.UI.rewardToast(...gd); G.game.save(); } }
  }
  if (G.GD) G.GD.onKill(u.mob);
  if (G.NA) G.NA.onKill(u.mob); // 第 109 輪：打倒遠古深海恐懼 → 噴水池出現黃昏卿
  if (G.RG) G.RG.guideOff();
  if (u.dg && G.DG) G.DG.onKill(u);
  if (m.boss && !u.minion && R() < D.BOSS_PET_DROP.chance) rescue(u); // 第 81 輪：小怪不再救出貓狗，只有王會
  if (tierRaised) G.game.save();
  hudT = 0;
}
// 救出被抓走的貓狗
const rescuePets = D.PET_ORDER.filter(sp => D.PETS[sp].price <= 999);
const rescueSpecials = Object.keys(D.SPECIAL_PETS).filter(sp => !D.SPECIAL_PETS[sp].tent);
function rescue(u) {
  const S = G.S, pool = R() < D.BOSS_PET_DROP.specialChance ? rescueSpecials : rescuePets;
  const sp = pool[Math.floor(R() * pool.length)];
  G.game.addPet(S, sp); S.stats.rescue++;
  float(u, '🐾 ' + t('救出了 {n}！', { n: t(D.PETS[sp].n) }), '#ffab91', true);
  G.UI.toast(t('🐾 救出了被抓走的 {n}！牠加入了隊伍', { n: t(D.PETS[sp].n) }));
  G.game.save();
}
function playerDown() {
  if (duel) { P.hp = 0; P.pose = 'down'; duelEnd(false); return; }
  if (G.DG && G.DG.active()) { for (const u of units.slice()) if (u.owner) removeUnit(u); P.hp = P.max; P.st = []; P.shield = 0; focus = null; G.DG.fail(); return; }
  if (G.TD && G.TD.active()) { if (downT > 0) return; P.hp = 0; P.st = []; P.shield = 0; focus = null; P.peace = true; downT = D.TD.downT; G.W.stop(); G.TD.playerDown(); return; } // 第 90／96 輪：防衛戰倒下 → 躺 4 秒，女神再把你救回身邊
  if (G.DJ && G.DJ.active()) { P.hp = P.max; P.st = []; float(P, t('訓練中不會倒下'), '#69f0ae', true); return; } // 第 48 輪
  G.UI.toast(t('你倒下了……貓狗們合力把你拖回家'));
  CB.clearZones();
  for (const u of units.slice()) if (u.owner) removeUnit(u);
  for (const u of units) if (u.kind === 'mob') { u.tg = null; u.hp = u.max; }
  const S = G.S, h = D.PLACES.house;
  if (G.CY.inside(P.x, P.z)) G.W.teleport(...G.CY.arrival);
  else if ([...D.CANAL_ROOMS, 'nautilusShip'].includes(G.SC.roomAt(P.x, P.z))) G.W.teleport(0, D.SHOAL.CZ + 9.5); /* 第 109 輪：噴水池下方站著黃昏卿，往下一點 */ /* 第 101 輪：鸚鵡螺號裡倒下也一樣 */ // 第 100 輪：在運河之都／淺灘倒下 → 拖回噴水池旁
  else if ([...(D.KAER_ROOMS || ['kaer']), 'kaerCastle', 'kaerDeep'].includes(G.SC.roomAt(P.x, P.z)) && G.KM) G.W.teleport(...G.KM.arrival); // 第 124 輪：在凱莫堡／城堡裡倒下 → 拖回碼頭
  else if (S.house) G.W.teleport(h.door[0], h.door[1] + 0.6); else G.W.teleport(0, 6);
  P.hp = P.max; P.st = []; P.shield = 0; focus = null;
  if (mate) { const p = G.W.pos(); mate.x = p.x - 1.2; mate.z = p.z + 0.6; }
}

// ── 召喚 ─────────────────────────────────────────────────────────────
// 存活的召喚物依施法者和種類計數，數量上限由各自的技能決定。
function summonCount(c, type) { return units.filter(u => u.owner === c && (!type || u.type === type) && u.alive).length; }
const summonSkillFor = Object.fromEntries(Object.entries(D.SUMMON_SKILL).map(([id, type]) => [type, id]));
// hpMul：瘋狂列印印出來的是原本的 50%～97%
function summon(c, type, n, pct, hpMul = 1) {
  const Sm = D.SUMMONS[type], sp = 1 + (c.ps.summonP || 0) / 100, b = c.base;
  if (c.ps.sacrifice) return; // 第 38 輪：召喚獻祭（被動）：召喚物不會出現
  const id = summonSkillFor[type], skill = D.SKILLS[id], level = c.lvOf(id) || 1;
  const crit = skill[Sm.critBonus]?.(level) || 0, critDmg = skill[Sm.critDmgBonus]?.(level) || 0;
  const tb = teamBuf(c, c.ps), hp = Math.round(b.hp * Sm.hp * sp * (1 + tb.hpP / 100) * hpMul);
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, rr = 2 + R() * 1.2, x = c.x + Math.cos(a) * rr, z = c.z + Math.sin(a) * rr * 0.8; // 第 37 輪：散開一點
    const v = uid;
    mkUnit({ team: 0, kind: 'summon', type, owner: c, summonLevel: level, x, z, atk: b.atk * pct / 100 * sp, def: b.def * Sm.def, max: hp, hp,
      range: Sm.range, spd: Sm.spd, gap: Sm.gap, ranged: Sm.ranged, msl: Sm.msl, healer: Sm.healer, fly: Sm.fly, h: Sm.h, crit: D.BASE_CRIT + tb.crit + crit, critDmg: tb.critDmg + critDmg, regenHp: tb.regenHp, noDebuff: tb.noDebuff,
      ...(type === 'pspider' ? {
        ps: {},
        lvOf(skillId) { return skillId === 'mw_fission' ? this.owner?.lvOf?.('p_spider') || this.summonLevel : 0; },
      } : {}),
      healCd: type === 'medic' ? skill.v(level) : 0, bearLeech: type === 'bear' ? skill.jv(level) : 0, art: (f, pose) => A.summon(type, f, v, pose) });
  }
}
function summonMax(c, id) { const l = c.lvOf(id); return l ? sv2(id, l) + (/^n_(cat|dog|mage)$/.test(id) ? c.ps.summonMax || 0 : 0) : 0; } // 第 39 輪：亡者大軍只加骷髏（石魔人固定 1 隻）
// 第 38 輪：瘋狂列印：開啟的體系裡學過的召喚物全部補滿
function printAll(c, pct, dry) {
  let n = 0;
  for (const [id, ty] of Object.entries(D.SUMMON_SKILL)) {
    const l = c.lvOf(id); if (!l) continue;
    const k = summonMax(c, id) - summonCount(c, ty); if (k <= 0) continue;
    n += k; if (!dry) summon(c, ty, k, D.SKILLS[id].v(l) * (ty === 'medic' ? 1 : pct / 100), pct / 100);
  }
  return n;
}
// 召喚物身上的狀態也會被刷新（夥伴、召喚物的 3D 列印加成），學了新的被動時用
function refreshSummons() { for (const u of units) if (u.kind === 'summon' && u.owner) { const tb = teamBuf(u.owner, u.owner.ps); u.regenHp = tb.regenHp; u.noDebuff = tb.noDebuff; } }

// ── 第 37 輪：飛彈（跟星際貨運一樣：先垂直升空，再往下俯衝追蹤目標）──────────
const missiles = [], puffs = [];
const MIS_TRAIL = { para: '#40c4ff', hunterRocket: '#ff664e', s_bio: '#7cff4f', s_swarm: '#dfe6ee', s_tri: '#ffd23f', s_fat: '#ff6b3d', s_drill: '#ff9a3c', auto: '#bfe8ff' };
// 第 47 輪：sp＝爆炸半徑（飛彈快遞的飛彈都有小範圍；旁邊的敵人吃 D.MSL_SPLASH.k 的傷害＋同樣的效果）
function missile(c, tg, kind, delay, onHit, sp) { if (tg) missiles.push({ c, tg, kind, delay: delay || 0, onHit, sp: sp || 0, tag: dmgTag || (kind === 'auto' ? 'k_auto' : null), t: 0, dur: 0.75 + Math.min(0.5, dist(c, tg) / 25) }); }
const BADS = ['poison', 'bleed', 'blind', 'slow', 'brk', 'weak'];
const BAD_N = { poison: '中毒', bleed: '流血', blind: '致盲', slow: '緩速', brk: '破防', weak: '虛弱' };
function applyBad(c, x, k, dur) {
  const a = atkOf(c);
  if (k === 'poison') addSt(x, 'poison', a * 0.1, dur, c); else if (k === 'bleed') addSt(x, 'bleed', a * 0.1, dur, c);
  else if (k === 'blind') addSt(x, 'blind', 25, dur, c); else if (k === 'slow') addSt(x, 'slow', 0.3, dur, c);
  else if (k === 'brk') addSt(x, 'brk', 30, dur, c); else if (k === 'weak') addSt(x, 'weak', 0.2, dur, c);
}
function randBad(c, x, dur) { const k = BADS[Math.floor(R() * BADS.length)]; applyBad(c, x, k, dur); if (x.alive) float(x, t(BAD_N[k]), '#ce93d8'); }
function misAt(m, q) {
  const L = m.L, A_ = m.A, b = m.b || m.A;
  if (q < 0.3) { const u = q / 0.3, e = 1 - (1 - u) * (1 - u); return [L[0] + (A_[0] - L[0]) * e, L[1] + (A_[1] - L[1]) * e, L[2] + (A_[2] - L[2]) * e]; }
  const v = (q - 0.3) / 0.7, e = v * v * 0.6 + v * 0.4; return [A_[0] + (b[0] - A_[0]) * e, A_[1] + (b[1] - A_[1]) * e, A_[2] + (b[2] - A_[2]) * e];
}
function fxSpr(c, h, pos, life) { const s = G.W.spr(c, h, pos[0], pos[2], pos[1]); s.center.set(0.5, 0.5); s.material.transparent = true; s.material.alphaTest = 0; s.material.depthWrite = false; puffs.push({ s, t: life, life }); }
function missileTick(dt) {
  for (const m of missiles.slice()) {
    if ((m.c.hunter || m.c.cyber || m.c.convoyLeader) && !m.c.alive) { G.W.unspr(m.s); missiles.splice(missiles.indexOf(m), 1); continue; }
    if (m.delay > 0) { m.delay -= dt; continue; }
    if (!m.s) {
      const o = m.from || m.c; const launchY = m.c.cyber && m.c.boss ? m.c.h * .68 : 1.6; m.L = [o.x, launchY, o.z]; m.A = [o.x + (R() - 0.5) * 1.6, Math.max(6, launchY + 2) + R() * 1.8, o.z - 0.3 + (R() - 0.5)]; // 第 98 輪：寄生飛彈從屍體的位置升空
      if (m.kind === 'hunterRocket') m.A = [m.c.x, 7, m.c.z];
      m.s = G.W.spr(m.kind === 'hunterRocket' ? G.FQ.hunterProjectile('rocket') : A.missile(m.kind), m.kind === 'hunterRocket' ? 0.75 : m.kind === 's_fat' ? 0.55 : 0.4, m.L[0], m.L[2], m.L[1]); m.s.center.set(0.5, 0.5);
    }
    m.t += dt; const p = Math.min(1, m.t / m.dur);
    if (!m.tg.alive) { const n = nearestFoe(m.c, 5, m.tg); if (n) m.tg = n; }
    if (m.tg.alive || !m.b) m.b = [m.tg.x, (m.tg.h || 1) * 0.45, m.tg.z];
    const pos = misAt(m, p); m.s.position.set(pos[0], pos[1], pos[2]);
    const sc = G.W.toScreen(pos[0], pos[1], pos[2]);
    if (m.last) { const dx = sc.x - m.last.x, dy = sc.y - m.last.y; if (dx * dx + dy * dy > 0.3) m.s.material.rotation = Math.atan2(-dy, dx); }
    else m.s.material.rotation = Math.PI / 2;
    m.last = sc;
    m.pt = (m.pt || 0) - dt; if (m.pt <= 0) { m.pt = 0.035; if (puffs.length < 160) fxSpr(A.puff(MIS_TRAIL[m.kind] || '#fff'), 0.2, pos, 0.4); }
    if (p >= 1) {
      G.W.unspr(m.s); missiles.splice(missiles.indexOf(m), 1);
      for (let i = 0; i < 4; i++) fxSpr(A.puff(i % 2 ? '#ffab40' : '#fff59d'), 0.45, [pos[0] + (R() - 0.5) * 0.8, pos[1] + R() * 0.4, pos[2] + (R() - 0.5) * 0.6], 0.35);
      const near = m.sp ? foes(m.c).filter(e => e !== m.tg && Math.hypot(e.x - m.b[0], e.z - m.b[2]) < m.sp + (e.rad || 0)) : [];
      const mk = m.c.team === 0 && teamPs(m.c, 'mslMark'), tagM = dmgTag; dmgTag = m.tag; // 第 84 輪：怪物的飛彈不吃玩家的追蹤標記
      if (m.tg.alive) { casting = m.kind === 'auto' || m.kind === 'hunterRocket' ? null : m.c; actor = m.c; try { m.onHit(m.tg); } finally { casting = null; actor = null; } if (mk) mslMk(m.c, m.tg); }
      if (near.length) { // 第 47 輪：範圍爆炸
        casting = m.kind === 'auto' || m.kind === 'hunterRocket' ? null : m.c; actor = m.c; splashK = m.kind === 'hunterRocket' ? 1 : D.MSL_SPLASH.k;
        try { for (const e of near) if (e.alive) { m.onHit(e); if (mk) mslMk(m.c, e); } } finally { casting = null; actor = null; splashK = 1; }
      }
      dmgTag = tagM;
    }
  }
  for (const q of puffs.slice()) { q.t -= dt; q.s.material.opacity = Math.max(0, q.t / q.life) * 0.85; q.s.position.y += dt * 0.4; if (q.t <= 0) { G.W.unspr(q.s); puffs.splice(puffs.indexOf(q), 1); } }
}
// 自動飛彈艙（主角、夥伴）
function autoMslTick(u, dt) {
  if (!u || !u.alive || !u.ps || !u.ps.autoMsl || (duel && duel.phase !== 'fight')) return;
  u.mslT = (u.mslT ?? 1) - dt; if (u.mslT > 0) return;
  const es = foes(u).filter(e => dist(u, e) < 9); if (!es.length) { u.mslT = 0.5; return; }
  u.mslT = 3; const n = 1 + (u.ps.salvo || 0), pct = u.ps.autoMsl / 100;
  for (let i = 0; i < n; i++) missile(u, es[Math.floor(R() * es.length)], 'auto', i * 0.12, x => { hit(u, x, pct, { critAdd: u.ps.salvoCrit || 0 }); if (u.ps.salvo) randBad(u, x, 4); }, u.ps.salvoR || D.MSL_SPLASH.r); // 第 51 輪：飽和裝填：爆炸半徑、暴擊率
}
// 第 60 輪：獻祭無人機／詭雷蜘蛛：固定每幾秒發射幾顆飛彈打周圍敵人（普攻 2 倍，50% 易傷／破甲）
function sacMslTick(u, dt) {
  if (!u || !u.alive || !u.sac || !u.sac.msl || (duel && duel.phase !== 'fight')) return;
  const T = u.smTs || (u.smTs = []);
  u.sac.msl.forEach((m, i) => {
    T[i] = (T[i] ?? 1) - dt; if (T[i] > 0) return;
    const es = foes(u).filter(e => dist(u, e) < 9).sort((a, b) => dist(u, a) - dist(u, b)); if (!es.length) { T[i] = 0.3; return; }
    T[i] = m.gap; const tg0 = dmgTag; dmgTag = 'm_sac';
    for (let k = 0; k < m.n; k++) missile(u, es[k % es.length], 's_swarm', k * 0.1, x => {
      hit(u, x, 2);
      if (x.alive && R() < 0.5) { if (m.bad === 'vuln') { addSt(x, 'vuln', 20, m.t, u); float(x, t('易傷！'), '#ce93d8'); } else { addSt(x, 'brk', 30, m.t, u); float(x, t('破甲！'), '#ff8a65'); } }
    });
    dmgTag = tg0;
  });
}

// ── 第 40 輪：召喚物的技能 ─────────────────────────────────────────────
//   石魔人「衝鋒」（8 秒）：傷害 +55%、撞暈 1.5 秒，衝鋒時給自己 25% 最大體力護盾、清掉負面狀態
//   骷髏狗「狗狗爆衝」（4 秒）：衝過去咬，傷害 +35%、中毒 5 秒
//   列印無人機「巡弋飛彈」（第 64 輪：5 秒）：傷害依召喚技能等級、破防 10% 5 秒（brkD，可疊加）
//   嗜血熊「血荊棘」（10 秒）：全體 5 秒內反彈 30% 傷害（遠程也反彈）、攻速 +20%
const SUM_SK = {
  golem: { cd: () => D.SUMMONS.golem.charge, n: '衝鋒！', col: '#bdbdbd', dash: (u, x) => { const r = hit(u, x, 1.55, { melee: true }); if (r && !r.miss) { x.stun = Math.max(x.stun, 1.5); float(x, t('暈眩！'), '#ffeb3b', true); } },
    start: u => { addShield(u, u.max * 0.25, 6); u.st = u.st.filter(b => !BAD.has(b.k)); } },
  skdog: { cd: () => 4, n: '狗狗爆衝！', col: '#e0e0e0', dash: (u, x) => { const r = hit(u, x, 1.35, { melee: true }); if (r && !r.miss && x.alive) addSt(x, 'poison', atkOf(u) * 0.2, 5, u); } },
  pdrone: { cd: () => 5, n: '巡弋飛彈！', col: '#40c4ff', shot: (u, x) => missile(u, x, 'cruise', 0, y => { hit(u, y, 1 + D.SKILLS.p_drone.jv(u.summonLevel) / 100); if (y.alive) { addSt(y, 'brkD', 10, 5, u); float(y, t('破防！'), '#ff8a65'); } }) },
  bear: { cd: () => 10, n: '血荊棘！', col: '#ff5252', buff: u => { for (const x of allies(u)) { addSt(x, 'thornsP', 30, 5); addSt(x, 'refAll', 1, 5); addSt(x, 'aspdP', 20, 5); } fxRing(u, '#d50000'); } },
};
function sumSkill(u, dt) {
  const k = SUM_SK[u.type]; if (!k || has(u, 'silence')) return false;
  u.skT = (u.skT ?? 2) - dt; if (u.skT > 0) return false;
  const focus = summonTarget(u); const ct = focus && dist(u, focus) <= (k.shot ? 10 : 9) ? focus : nearestFoe(u, k.shot ? 10 : 9, u); if (!ct || dist(P, ct) > 13) { u.skT = 0.4; return false; }
  u.skT = k.cd() * (1 - sqV('al_ult', 'kv') / 100); float(u, t(k.n), k.col, true);
  actor = u; dmgTag = 'sum:' + u.type;
  try {
    if (k.start) k.start(u);
    if (k.dash) { u.dash = { tg: ct, t: 1.2, hit: x => { actor = u; dmgTag = 'sum:' + u.type; try { k.dash(u, x); } finally { actor = null; dmgTag = null; } } }; return true; }
    if (k.shot) { face(u, ct); k.shot(u, ct); u.pose = 'attack'; u.poseT = 0.3; }
    if (k.buff) k.buff(u);
  } finally { actor = null; dmgTag = null; }
  return false;
}

// ── 第 40 輪：煉金術師 ───────────────────────────────────────────────
// 人體煉成：在目標旁邊做出一個複製體（數值是主角的 20%，王會變小），10 秒後死掉大爆炸
function clone(c, tg, boom, life) {
  const m = tg.mob && D.MOBS[tg.mob], big = m && m.boss, o = P;
  const x = tg.x + (c.x < tg.x ? -1.4 : 1.4), z = tg.z + 0.3;
  const cl = mkUnit({ team: 0, kind: 'summon', type: 'clone', owner: c, x, z, atk: o.atk * 0.2, def: o.def * 0.2, max: Math.round(o.max * 0.2), hp: Math.round(o.max * 0.2),
    crit: o.crit * 0.2, dodge: o.dodge * 0.2, range: tg.range || D.MELEE, spd: tg.spd || 5, gap: tg.gap || D.ATK_GAP, ranged: tg.ranged, fly: tg.fly,
    h: big ? m.h * 0.75 : tg.h, art: tg.art, knightArt: tg.knightArt, life, boom });
  cl.face = c.x < tg.x ? 1 : -1;
  fxRing(cl, '#7cf7c9'); float(cl, t('人體煉成！'), '#7cf7c9', true);
}
function cloneBoom(u) {
  const o = u.owner || P, r = 6;
  for (let i = 0; i < 10; i++) fxSpr(A.puff(i % 3 ? '#ff7043' : '#fff59d'), 0.9, [u.x + (R() - 0.5) * 4, 0.4 + R() * 1.5, u.z + (R() - 0.5) * 3], 0.5);
  fxRing(u, '#ff3d00'); float(u, t('大爆炸！'), '#ff6e40', true);
  casting = o; actor = o; dmgTag = 'al_human';
  try { for (const e of units.slice()) if (e.alive && e.team === 1 && dist(u, e) < r + (e.rad || 0)) hit(o, e, u.boom || 3, { sure: true, pierce: true }); } finally { casting = null; actor = null; dmgTag = null; }
}
// 遙控煉金劍：普攻丟出現在裝備的劍；打中就分裂射向旁邊沒被打過的敵人（同一串最多 30 把）
const blades = [];
function blade(u, tg, from, done, chain) {
  if (chain.n >= 30) return; chain.n++;
  const s = G.W.spr(A.sword(G.K.vis(G.S, 'sword')), 0.6, from.x, from.z, 1.1); s.center.set(0.5, 0.5);
  blades.push({ s, u, tg, x: from.x, z: from.z, done, chain });
}
function bladeTick(dt) {
  for (const b of blades.slice()) {
    if (!b.tg.alive) { const n = foes(b.u).find(e => !b.done.has(e.id) && Math.hypot(e.x - b.x, e.z - b.z) < 6); if (n) { b.tg = n; b.done.add(n.id); } else { G.W.unspr(b.s); blades.splice(blades.indexOf(b), 1); continue; } }
    const dx = b.tg.x - b.x, dz = b.tg.z - b.z, d = Math.hypot(dx, dz), k = Math.min(1, 20 * dt / Math.max(0.01, d));
    b.x += dx * k; b.z += dz * k; b.s.position.set(b.x, 1.1, b.z);
    const a = G.W.toScreen(b.x, 1.1, b.z), q = G.W.toScreen(b.tg.x, 1.1, b.tg.z); b.s.material.rotation = Math.atan2(-(q.y - a.y), q.x - a.x);
    if (d > 0.35) continue;
    G.W.unspr(b.s); blades.splice(blades.indexOf(b), 1);
    const u = b.u, x = b.tg; if (!u.ps || !u.ps.rSword) continue;
    hit(u, x, u.ps.rSword / 100);
    const l = u.lvOf ? u.lvOf('al_sword') : 0, n = l ? D.SKILLS.al_sword.jv(l) + (u.ps.mwSplit || 0) : 0; // 第 97 輪：無性生殖
    const next = foes(u).filter(e => !b.done.has(e.id) && dist(e, x) < 7).sort((p, q) => dist(p, x) - dist(q, x)).slice(0, n);
    for (const e of next) { b.done.add(e.id); blade(u, e, x, b.done, b.chain); }
  }
}
// ── 第 97 輪：無雙割草 ─────────────────────────────────────────────────
// 跳跳刀／劍影的劍、圓鋸、無人機子彈都是 mows：飛到目標 → 打 → 分裂（劍 2、圓鋸 3，無性生殖再加），
// 分裂的目標只排除剛打到的那隻，所以只有 2 隻敵人也會來回彈射。每一串最多 D.MOW.chain 下、場上最多 D.MOW.cap 個（效能）。
const mows = [];
const mowOwner = u => (u.kind === 'summon' && u.owner ? u.owner : u);
const mowLv = (u, id) => (u && u.lvOf ? u.lvOf(id) : 0);
function mowFire(u, tg, from, kind, o) {
  if (!tg || mows.length >= D.MOW.cap || o.chain.n >= D.MOW.chain) return;
  o.chain.n++;
  const art = kind === 'saw' ? A.mowSaw() : kind === 'bullet' ? A.orb('#ffe57f') : A.sword(G.K.vis(G.S, 'sword'));
  const y = from.y || 1.1, s = G.W.spr(art, kind === 'bullet' ? 0.28 : kind === 'saw' ? 0.55 : 0.42, from.x, from.z, y); s.center.set(0.5, 0.5);
  mows.push(Object.assign({ s, u, tg, x: from.x, z: from.z, y }, o, { kind }));
}
// 一串的開頭：u＝打人的單位（主角、夥伴、圓鋸台）
function mowRoot(u, tg, from, kind, mul, tag) {
  const o = mowOwner(u), p = o.ps || {}, jl = mowLv(o, 'mw_jump');
  const base = kind === 'saw' ? D.MOW.sawSplit : p.mwSword ? 2 : 0;
  const rad = (kind === 'saw' ? D.MOW.sawR : jl ? D.SKILLS.mw_jump.kv(jl) : 13) + (p.mwRadar || 0);
  const add = kind === 'saw' ? (u.sawAdd || 0) : jl ? D.SKILLS.mw_jump.jv(jl) : 0;
  mowFire(u, tg, from, kind, { mul, gen: 0, chain: { n: 0 }, split: base ? base + (p.mwSplit || 0) : 0, rad, add, tag });
}
function mowTick(dt) {
  for (const b of mows.slice()) {
    if (!b.u.alive && b.u !== P) { G.W.unspr(b.s); mows.splice(mows.indexOf(b), 1); continue; }
    if (!b.tg.alive) { const n = nearestFoe(b.u, 6, b); if (n) b.tg = n; else { G.W.unspr(b.s); mows.splice(mows.indexOf(b), 1); continue; } }
    const sp = b.kind === 'bullet' ? 34 : b.kind === 'saw' ? 17 : 22;
    const dx = b.tg.x - b.x, dz = b.tg.z - b.z, d = Math.hypot(dx, dz), k = Math.min(1, sp * dt / Math.max(0.01, d));
    b.x += dx * k; b.z += dz * k; b.y += (1.1 - b.y) * Math.min(1, dt * 6); b.s.position.set(b.x, b.y, b.z);
    if (b.kind === 'saw') b.s.material.rotation += dt * 22;
    else if (b.kind === 'sword') { const a = G.W.toScreen(b.x, b.y, b.z), q = G.W.toScreen(b.tg.x, 1.1, b.tg.z); b.s.material.rotation = Math.atan2(-(q.y - a.y), q.x - a.x); }
    if (d > 0.35) continue;
    G.W.unspr(b.s); mows.splice(mows.indexOf(b), 1);
    mowHit(b);
  }
}
function mowHit(b) {
  const x = b.tg, o = mowOwner(b.u), p = o.ps || {}, g = b.gen, tag0 = dmgTag; dmgTag = b.tag;
  try {
    if (b.kind === 'bullet') { // 特價無人機：每彈跳一次傷害、暴擊率 ×X
      const m = Math.pow(b.X, g), r = hit(b.u, x, b.mul * m, { critAdd: critOf(b.u) * (m - 1), small: g >= 3 });
      if (g < D.MOW.bounce) { const n = foes(b.u).filter(e => e !== x && dist(e, x) < b.rad + (e.rad || 0)).sort((p_, q) => dist(p_, x) - dist(q, x))[0] || (x.alive ? x : null); if (n) mowFire(b.u, n, x, 'bullet', { mul: b.mul, X: b.X, gen: g + 1, chain: b.chain, rad: b.rad, tag: b.tag }); }
      return r;
    }
    let mul = b.mul; if (g > 0 && has(o, 'mwFis')) mul *= 1 + sv(o, 'mwFis') / 100; // 核子裂變：分裂過的投射物傷害
    const r = hit(b.u, x, mul, { critAdd: p.mwSplit ? g : 0, critDmg: (p.mwDecay || 0) * g, small: g >= 2 }); // 無性生殖：每分裂一次暴擊率 +1%；放射衰變：暴擊傷害
    if (g > 0 && p.mwDecay && x.alive && r && !r.miss) { const a = atkOf(b.u) * 0.1, dl = mowLv(o, 'mw_decay'); addSt(x, 'poison', a, dl ? D.SKILLS.mw_decay.jv(dl) : 5, b.u); addSt(x, 'bleed', a, 7, b.u); }
    if (!b.split) return r;
    const near = foes(b.u).filter(e => e !== x && dist(e, x) < b.rad + (e.rad || 0)).sort((p_, q) => dist(p_, x) - dist(q, x));
    if (!near.length) return r;
    const nm = b.mul * (1 + (b.add + (p.mwSplitDmg || 0) + sv(o, 'mwFisJ')) / 100);
    for (let i = 0; i < b.split; i++) mowFire(b.u, near[i % near.length], x, b.kind, { mul: nm, gen: g + 1, chain: b.chain, split: b.split, rad: b.rad, add: b.add, tag: b.tag });
    return r;
  } finally { dmgTag = tag0; }
}
// 劍影術：頭上 5 把劍影，各自索敵、照自己的攻速發射
function ghostTick(u, dt) {
  const l = mowLv(u, 'mw_ghost'), arr = u.ghosts || (u.ghosts = []);
  if (!l || !u.alive || !u.s && u !== P) { for (const g of arr) G.W.unspr(g.s); arr.length = 0; return; }
  while (arr.length < D.MOW.ghosts) { const s = G.W.spr(A.sword(G.K.vis(G.S, 'sword')), 0.3, u.x, u.z, 2.9); s.center.set(0.5, 0.5); s.material.transparent = true; s.material.opacity = 0.6; arr.push({ s, t: 0.3 + arr.length * 0.12, ph: arr.length }); }
  const S_ = D.SKILLS.mw_ghost, rg = S_.jv(l), cnt = S_.kv(l), pct = S_.v(l) / 100, now = performance.now() / 1000;
  const spriteTop = u === P ? G.W.playerSpriteHeight() : (u.s?.position.y || 0) + (u.s?.scale.y || u.h);
  arr.forEach((g, i) => {
    const swordRadius = Math.hypot(g.s.scale.x, g.s.scale.y) / 2;
    const gx = u.x + (i - 2) * 0.5, gy = spriteTop + swordRadius + 0.65 + Math.sin(now * 3 + i) * 0.1 - Math.abs(i - 2) * 0.18, gz = u.z - 0.05; // 頭上排成一道弧，劍尖朝上
    g.s.position.set(gx, gy, gz); g.s.material.rotation = Math.PI / 2 - (i - 2) * 0.22;
    g.t -= dt; if (g.t > 0) return;
    const es = foes(u).filter(e => dist(u, e) - (e.rad || 0) < rg).sort((a, b) => dist(u, a) - dist(u, b));
    if (!es.length || (u === P && downT > 0)) { g.t = 0.2; return; }
    g.t = interval(u) / pct;
    const mul = (u.ps.mwSword || 80) / 100;
    for (let k = 0; k < cnt; k++) mowRoot(u, es[(i + k) % es.length], { x: gx, z: gz, y: gy }, 'sword', mul, 'mw_ghost');
  });
}
// 特價無人機：無敵、飄在身後、不算夥伴或召喚物
function droneTick(u, dt) {
  const l = mowLv(u, 'mw_ult');
  if (!l || !u.alive || !u.s && u !== P) { if (u.drone) { G.W.unspr(u.drone.s); u.drone = null; } return; }
  const now = performance.now() / 1000;
  const o = u.drone || (u.drone = { s: G.W.spr(A.mowDrone(0), 0.75, u.x, u.z, 2), t: 0.5, f: -1 });
  const f = Math.floor(now * 14) % 2; if (f !== o.f) { o.f = f; G.W.setSpr(o.s, A.mowDrone(f)); }
  const tx = u.x - (u.face || 1) * 1.2, tz = u.z + 0.25; o.x = (o.x ?? tx) + (tx - (o.x ?? tx)) * Math.min(1, dt * 5); o.z = (o.z ?? tz) + (tz - (o.z ?? tz)) * Math.min(1, dt * 5);
  o.s.position.set(o.x, 2.05 + Math.sin(now * 2.5) * 0.12, o.z);
  o.t -= dt; if (o.t > 0) return;
  const S_ = D.SKILLS.mw_ult, tg = (u === P && downT > 0) ? null : nearestFoe(u, S_.kv(l), o);
  if (!tg) { o.t = 0.15; return; }
  o.t = interval(u) / S_.jv(l);
  mowFire(u, tg, { x: o.x, z: o.z, y: 1.9 }, 'bullet', { mul: S_.v(l) / 100, X: S_.v2(l), gen: 0, chain: { n: 0 }, rad: S_.mv(l), tag: 'mw_ult' });
}
// 減速帶：光環內敵人移動速度變慢（mslow，跟比特幣煉成陣同一種，最多 -85%）
function slowTick(u) {
  if (u.ps && u.ps.mwParaSlow) for (const e of foes(u)) if (has(e, 'parasite')) addSt(e, 'mslow', u.ps.mwParaSlow / 100, 0.3, u); // 第 98 輪：飛彈懷孕衛教
  const r = u.alive && u.ps && u.ps.mwSlowR; if (!r) return;
  for (const e of foes(u)) if (dist(u, e) < r + (e.rad || 0)) addSt(e, 'mslow', u.ps.mwSlow / 100, 0.3, u);
}
// 第 98 輪：寄生子母飛彈：藍色彈道飛彈，打中掛「飛彈寄生」；寄生的敵人死掉會在原地對周圍每個敵人各發射一顆（一樣會寄生）
//   傷害 +v%；飛彈懷孕衛教：屍體發射的再 +v2%，主角周圍 v3 公尺內每個被寄生的敵人 +1%
function paraMsl(c, from, tg, v, delay, boom) {
  if (!tg || missiles.length > 300) return; // 效能上限
  missiles.push({ c, from: { x: from.x, z: from.z }, tg, kind: 'para', delay: delay || 0, sp: 0, tag: 'mw_fission', t: 0, dur: 0.75 + Math.min(0.5, dist(from, tg) / 25), onHit: x => {
    const p = c.ps || {}, cnt = p.mwParaR ? foes(c).filter(e => has(e, 'parasite') && dist(P, e) < p.mwParaR).length : 0;
    hit(c, x, 1 + (v + (boom ? p.mwParaDmg || 0 : 0) + cnt) / 100);
    if (x.alive) { if (!has(x, 'parasite')) float(x, t('飛彈寄生！'), '#40c4ff'); addSt(x, 'parasite', v, 60, c); }
  } });
}
function paraBoom(u) {
  const b = u.st.find(x => x.k === 'parasite'); if (!b || !b.by || !b.by.alive && b.by !== P) return;
  const c = b.by, l = mowLv(c, 'mw_fission'), r = l ? D.SKILLS.mw_fission.kv(l) : 7;
  for (const [i, e] of foes(c).filter(e => e !== u && dist(e, u) < r + (e.rad || 0)).entries()) paraMsl(c, u, e, b.v, i * 0.02, true);
}
// 死亡空間圓鋸台：放在 3～8 公尺內，不會動
function sawSpawn(c, tg, n, l) {
  const S_ = D.SKILLS.mw_saw, rr = S_.v3(l), hp = Math.round(c.max * S_.jv(l) / 100);
  let cx = c.x, cz = c.z;
  if (tg) { const d = dist(c, tg), k = Math.min(1, Math.max(0, d - 1.5) / Math.max(0.1, d)) * Math.min(1, rr / Math.max(0.1, d)); cx = c.x + (tg.x - c.x) * k; cz = c.z + (tg.z - c.z) * k; }
  const a0 = R() * Math.PI * 2, have = units.filter(u => u.owner === c && u.type === 'saw' && u.alive);
  for (let i = 0; i < n; i++) { // 散開成一圈，不要疊在一起
    let x = cx, z = cz;
    for (let tr = 0; tr < 12; tr++) { const a = a0 + (i + tr * 0.37) / n * Math.PI * 2, q = 1.8 + (tr % 3) * 0.6; x = cx + Math.cos(a) * q; z = cz + Math.sin(a) * q * 0.8; if (Math.hypot(x - c.x, z - c.z) <= rr + 0.5 && !G.W.blocked(x, z) && have.every(o => Math.hypot(o.x - x, o.z - z) > 1.3)) break; }
    const v = uid;
    mkUnit({ team: 0, kind: 'summon', type: 'saw', owner: c, fixed: true, x, z, atk: atkOf(c) * S_.v(l) / 100, def: c.def * 0.5, max: hp, hp, range: S_.kv(l), spd: 0, gap: 1, h: 1.25,
      crit: c.crit, critDmg: c.critDmg, sawPct: S_.v(l), sawAs: S_.mv(l), sawAdd: S_.v2(l), slotA: Math.atan2((z - c.z) / 0.8, x - c.x), art: (f, pose) => A.mowTurret(f, pose, v) }); have.push({ x, z });
    fxSpr(A.puff('#b0bec5'), 0.8, [x, 0.5, z], 0.5);
  }
  fxRing(c, '#cfd8dc');
}
function sawAI(u) {
  const o = u.owner; u.moving = false;
  if (!o) return;
  // 第 109 輪：主角走離圓鋸台太遠（20 公尺）→ 圓鋸台直接拆掉，不再飛回身邊
  if (dist(u, o) > D.MOW.sawLeash) { float(u, '💥', '#ffab40'); removeUnit(u); return; }
  // 傳送（進防衛戰、地牢）後召喚物會被搬到同一點：照自己的位置角度重新散開
  if (units.some(x => x !== u && x.type === 'saw' && x.alive && dist(x, u) < 0.9)) {
    const n = units.filter(x => x.owner === o && x.type === 'saw' && x.alive).indexOf(u);
    for (let tr = 0; tr < 6; tr++) { const a = (u.slotA || 0) + n * 1.57 + tr * 0.5, x = o.x + Math.cos(a) * (2.4 + tr * 0.3), z = o.z + Math.sin(a) * (2.4 + tr * 0.3) * 0.8; if (!G.W.blocked(x, z) || tr === 5) { u.x = x; u.z = z; break; } }
  }
  const tg = nearestFoe(u, u.range + rbx(u)); if (!tg || u.t > 0) return;
  face(u, tg); u.pose = 'attack'; u.poseT = 0.25;
  u.t = interval(o) / Math.max(0.05, u.sawAs / 100);
  u.atk = atkOf(o) * u.sawPct / 100; u.crit = critOf(o); u.critDmg = critDmgOf(o); // 傷害、暴擊跟著主人
  mowRoot(u, tg, { x: u.x, z: u.z, y: 1.15 }, 'saw', 1, 'mw_saw');
}
// 丟東西到地上（魔法陣、燃燒瓶）：拋物線飛過去，落地才生效
const lobs = [];
function lob(c, tg, art, onLand, opt = {}) { // 第 84 輪：opt.h 圖的大小、opt.dur 飛多久、opt.arc 拋多高（魔像的飛斧）
  const y = opt.startY ?? 1.2, s = G.W.spr(art, opt.h || 0.5, c.x, c.z, y); s.center.set(0.5, 0.5);
  lobs.push({ s, y, x0: c.x, z0: c.z, x1: tg.x, z1: tg.z, target: opt.track ? tg : null, t: 0, dur: opt.dur || 0.35 + Math.min(0.4, dist(c, tg) / 30), arc: opt.arc || 2.6, onLand, onCancel: opt.onCancel, tag: dmgTag });
}
function lobTick(dt) {
  for (const o of lobs.slice()) {
    if (o.target?.alive) { o.x1 = o.target.x; o.z1 = o.target.z; }
    o.t += dt; const k = Math.min(1, o.t / o.dur);
    o.s.position.set(o.x0 + (o.x1 - o.x0) * k, o.y * (1-k) + Math.sin(k * Math.PI) * o.arc + k * .2, o.z0 + (o.z1 - o.z0) * k); o.s.material.rotation += dt * 12;
    if (k >= 1) { G.W.unspr(o.s); lobs.splice(lobs.indexOf(o), 1); const tg0 = dmgTag; dmgTag = o.tag; try { o.onLand(o.x1, o.z1); } finally { dmgTag = tg0; } }
  }
}
// 地上的魔法陣／火燒區：land 國土煉成陣、btc 比特幣煉成陣、fire 烏龍茶燃燒瓶
const zones = [];
let zoneT = 0;
function addZone(kind, x, z, owner, dur, fx) {
  const r = D.CIRCLE_R[kind] * (1 + sqPs('circleR') / 100); // 國家鍊金師證照：魔法陣範圍變大（燃燒區也算魔法陣）
  const mesh = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: G.W.tex(A.circle(kind)), transparent: true, depthWrite: false, opacity: 0.85 }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.05 + zones.length * 0.004, z); G.W.scene.add(mesh);
  zones.push({ kind, x, z, r, t: dur, life: dur, owner, fx, mesh, seen: new Map(), age: 0, burn: 0, tag: dmgTag });
  if (kind !== 'fire' && P && P.ps && P.ps.lifeFlip) { // 第 60 輪：反轉術式：放下煉成陣時回復我方全體體力
    for (const u of allies(P)) heal(u, u.max * (P.ps.flipHeal || 5) / 100);
    float(P, t('反轉術式！'), '#b388ff', true);
  }
}
function dropZone(zn) { G.W.scene.remove(zn.mesh); zn.mesh.geometry.dispose(); zn.mesh.material.dispose(); zones.splice(zones.indexOf(zn), 1); }
CB.clearZones = () => { for (const zn of zones.slice()) dropZone(zn); };
function zoneTick(dt) {
  for (const zn of zones.slice()) {
    zn.t -= dt; zn.age += dt; zn.burn -= dt;
    zn.mesh.rotation.z += dt * (zn.kind === 'fire' ? 0 : 0.35);
    zn.mesh.material.opacity = 0.85 * Math.min(1, zn.t / 0.6, zn.age / 0.2);
    if (zn.kind === 'fire') zn.mesh.scale.setScalar(1 + Math.sin(zn.age * 9) * 0.03);
    if (zn.t <= 0) dropZone(zn);
  }
  zoneT -= dt; if (zoneT > 0 || !zones.length) return; zoneT = 0.25;
  const inside = (u, zn) => dist(u, zn) < zn.r + (u.rad || 0);
  const gReg = sqPs('girlRegen'), gFire = sqPs('girlFire');
  for (const zn of zones) zn.now = zn.kind === 'fire' && zn.burn <= 0 && (zn.burn = 1, true);
  for (const u of units.slice()) {
    if (!u.alive) continue;
    const cz = zones.filter(zn => zn.kind !== 'fire' && inside(u, zn)), fz = zones.filter(zn => zn.kind === 'fire' && inside(u, zn));
    if (!cz.length && !fz.length) continue;
    if (u.team === 0) { // 狗與小女孩：全體踩在魔法陣上回血、踩在火裡傷害變高
      if ((cz.length || fz.length) && gReg) heal(u, u.max * gReg / 100 * 0.25, true);
      if (fz.length && gFire) addSt(u, 'atkP', gFire, 0.6);
      if (cz.some(zn => zn.kind === 'land') && !flipZones().length) { const L = D.LAND_ALLY; heal(u, u.max * L.regen / 100 * 0.25, true); addSt(u, 'blkSt', L.blk, 0.6); addSt(u, 'cdrSt', L.cdr, 0.6); } // 第 47 輪：國土煉成陣：我方踩在上面回血、格擋、冷卻
      continue;
    }
    if (flipZones().length) cz.length = 0; // 第 60 輪：反轉術式：煉成陣不再削弱敵人
    for (const zn of cz) {
      const o = zn.owner, F = zn.fx; actor = o; dmgTag = zn.tag;
      try {
        if (zn.kind === 'land') {
          const nx = zn.seen.get(u.id);
          if (nx === undefined) float(u, t('等價交換！'), '#7cf7c9'); // 第 47 輪：拿掉失去 5% 最大體力
          if (nx === undefined || zn.age >= nx) { zn.seen.set(u.id, zn.age + 2); const a = atkOf(o); addSt(u, 'poison', a * 0.1, 3); addSt(u, 'bleed', a * 0.1, 3); addSt(u, 'slow', 0.3, 3); addSt(u, 'blind', 25, 3); addSt(u, 'vuln', 15, 3); }
          addSt(u, 'brk', F.def, 0.6); addSt(u, 'weak', F.weak / 100, 0.6); addSt(u, 'dodgeP', -F.dodge, 0.6);
        } else { addSt(u, 'nocrit', 1, 0.6); addSt(u, 'critMe', F.critDmg, 0.6); addSt(u, 'mslow', F.slow, 0.6); addSt(u, 'cdSlow', 1, 0.6); } // 第 51 輪：技能冷卻 ×2
      } finally { actor = null; dmgTag = null; }
    }
    for (const zn of fz) {
      const o = zn.owner, F = zn.fx; actor = o; dmgTag = zn.tag;
      try {
        addSt(u, 'brk', F.def, 0.6);
        if (zn.now) { casting = o; hit(o, u, F.dps * (cz.length ? F.mul : 1), { sure: true, dot: true }); }
      } finally { casting = null; actor = null; dmgTag = null; }
    }
  }
}

// ── 第 164 輪：外鄉陷阱 ─────────────────────────────────────────────
// traps：地上的地雷／跳蛛詭雷／血滴子／治療霧，全部不是 unit。爆炸範圍圈用固定的 ring pool，避免一直建材質。
const traps = [], TP = D.TRAP;
const tpv = (u, id, key = 'v') => { const o = u && (u.owner || u), l = o && o.lvOf ? o.lvOf(id) : 0; return l ? D.SKILLS[id][key](l) : 0; };
const tpOwn = (c, kind) => traps.filter(o => o.owner === c && o.kind === kind);
const tpMax = { mine: c => tpv(c, 'tp_mine', 'kv'), spider: c => tpv(c, 'tp_spider', 'kv'), rad: c => tpv(c, 'tp_ult', 'kv'), blade: c => tpv(c, 'tp_blade', 'kv') };
const ringPool = [];
function boomRing(x, z, r, col) {
  let o = ringPool.find(q => q.life <= 0);
  if (!o) {
    if (ringPool.length >= 40) return;
    const mesh = new T.Mesh(new T.RingGeometry(0.82, 1, 28), new T.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, side: T.DoubleSide }));
    mesh.rotation.x = -Math.PI / 2; G.W.scene.add(mesh); o = { mesh, life: 0 }; ringPool.push(o);
  }
  o.mesh.material.color.set(col); o.mesh.position.set(x, 0.12, z); o.r = r; o.life = o.max = 0.32; o.mesh.visible = true;
}
function ringTick(dt) {
  for (const o of ringPool) {
    if (o.life <= 0) continue;
    o.life -= dt; const k = 1 - Math.max(0, o.life) / o.max;
    o.mesh.scale.setScalar(o.r * (0.35 + 0.65 * k)); o.mesh.material.opacity = 0.9 * (1 - k);
    if (o.life <= 0) o.mesh.visible = false;
  }
}
// 我方爆炸：opt.mul 倍率、basic 普攻、critAdd／critDmg、after(enemy) 額外效果
let hypeT = new WeakMap();
function tpBoom(c, x, z, r, opt) {
  if (!c || !c.alive && c !== P) return [];
  const at = { x, z }, es = foes(c).filter(e => dist(e, at) - (e.rad || 0) <= r && see(at, e));
  boomRing(x, z, r, opt.col || '#ffb74d');
  if (!es.length) return es;
  let mul = opt.mul;
  if (!opt.basic && (c === P || isCompanion(c))) { const sd = sqPs('skillDmg'); if (sd) mul *= 1 + sd / 100; } // 論文／鍊金師證照：延遲爆炸也算技能傷害
  const a0 = actor, g0 = dmgTag; actor = c; dmgTag = opt.tag;
  let hurt = false;
  try {
    es.forEach((e, i) => {
      const r_ = hit(c, e, mul, { sure: true, basic: opt.basic, skill: !opt.basic, tag: opt.tag, critAdd: opt.critAdd, critDmg: opt.critDmg, small: i > 2 });
      if (r_ && r_.dmg > 0) hurt = true;
      if (e.alive && opt.after) opt.after(e);
    });
  } finally { actor = a0; dmgTag = g0; }
  const o = c.owner || c, hype = o.ps && o.ps.tpHype;
  if (hurt && hype && !(hypeT.get(o) > performance.now())) { // 煙火慶祝：全體友軍「瞎起哄」（每 0.5 秒最多觸發一次）
    hypeT.set(o, performance.now() + 500);
    const cd = tpv(o, 'tp_fire', 'jv');
    for (const u of allies(o)) { if (!has(u, 'tpHypeAs')) float(u, t('瞎起哄'), '#ffd180'); addSt(u, 'tpHypeAs', hype, TP.hype); addSt(u, 'tpHypeCd', cd, TP.hype); }
  }
  return es;
}
// 炸彈促銷：普攻丟手雷，論文讓它彈射
function tpThrow(u, tg, from = u, hop = 0, seen = new Set([tg])) {
  const o = u.owner || u, R_ = tpv(o, 'tp_bomb', 'kv') / 2, mul = 1 + tpv(o, 'tp_bomb') / 100;
  const bounce = hop ? (o.ps.tpBounce || 0) : 0, inc = tpv(o, 'tp_paper', 'kv');
  lob(from, tg, G.TRAP_ART.grenade, (x, z) => {
    if (!u.alive) return;
    tpBoom(u, x, z, R_, { mul: mul * (1 + inc * hop / 100), basic: true, tag: 'tp_bomb' });
    const max = o.ps.tpBounce || 0; if (hop >= max) return;
    const near = tpv(o, 'tp_paper', 'jv'), at = { x, z };
    const next = foes(u).filter(e => !seen.has(e) && dist(e, at) <= near).sort((a, b) => dist(a, at) - dist(b, at))[0];
    if (next) { seen.add(next); tpThrow(u, next, at, hop + 1, seen); }
  }, { h: 0.42, dur: hop ? 0.18 : undefined, arc: hop ? 1.2 : 2.2, track: true });
}
const tpRange = u => tpv(u, 'tp_bomb', 'jv');
// 丟到 tg 方向，最多 max 公尺
function aimAt(c, tg, max) { const d = dist(c, tg); if (d <= max) return { x: tg.x, z: tg.z }; const k = max / d; return { x: c.x + (tg.x - c.x) * k, z: c.z + (tg.z - c.z) * k }; }
function dropSpot(c, r) {
  const e = nearestFoe(c, 14), base = e ? Math.atan2(e.z - c.z, e.x - c.x) : R() * Math.PI * 2;
  for (let i = 0; i < 6; i++) {
    const a = base + (R() - 0.5) * (e ? 1.6 : Math.PI * 2), d = r * (0.45 + R() * 0.55), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d;
    if (!G.W.blocked(x, z)) return { x, z };
  }
  return { x: c.x, z: c.z };
}
function dropTrap(o) { if (o.s) G.W.unspr(o.s); if (o.mesh) { G.W.scene.remove(o.mesh); o.mesh.material.dispose(); } const i = traps.indexOf(o); if (i >= 0) traps.splice(i, 1); }
const tpCancel = o => () => { if (o.mesh) { G.W.scene.remove(o.mesh); o.mesh.material.dispose(); } };
// 滿了：最舊而且離主人太遠的回收；回傳還能不能放
function tpRoom(c, kind) {
  const own = tpOwn(c, kind), max = tpMax[kind](c);
  if (own.length < max) return true;
  const far = own.find(o => dist(o, c) > TP.leash);
  if (far) { dropTrap(far); return true; }
  return false;
}
function placeTrap(c, kind, at, extra) {
  const art = kind === 'mine' ? G.TRAP_ART.mine : kind === 'rad' ? G.TRAP_ART.radSpider : G.TRAP_ART.spider;
  const o = Object.assign({ kind, owner: c, x: at.x, z: at.z, scan: R() * 0.1 }, extra);
  o.s = G.W.spr(art, kind === 'mine' ? 0.32 : 0.5, at.x, at.z, 0.02);
  traps.push(o); return o;
}
const trapSkill = { mine: 'tp_mine', spider: 'tp_spider', rad: 'tp_ult' };
function castTrap(c, id, kind) {
  const n = kind === 'mine' ? 1 : sv2(id, c.lvOf(id));
  let put = 0;
  for (let i = 0; i < n; i++) {
    if (!tpRoom(c, kind)) break;
    const at = dropSpot(c, kind === 'mine' ? TP.mineDrop : TP.spiderDrop);
    if (kind === 'mine') placeTrap(c, kind, at);
    else { const o = placeTrap(c, kind, c, { jump: null }); o.land = { x0: c.x, z0: c.z, x1: at.x, z1: at.z, t: 0, dur: 0.3 }; } // 丟出去：先飛到落點
    put++;
  }
  return put;
}
function trapBoom(o) {
  const c = o.owner, id = trapSkill[o.kind], r = tpv(c, id, 'jv') / 2, mul = 1 + tpv(c, id) / 100;
  if (o.kind === 'mine') tpBoom(c, o.x, o.z, r, { mul, tag: id, critAdd: tpv(c, id, 'mv') });
  else if (o.kind === 'spider') tpBoom(c, o.x, o.z, r, { mul, tag: id, critDmg: tpv(c, id, 'mv') });
  else {
    const settle = R() < TP.radSettle, x3 = tpv(c, id, 'v3');
    const es = tpBoom(c, o.x, o.z, r, { mul, tag: id, critDmg: tpv(c, id, 'mv'), col: '#c6ff4a', after: e => addSt(e, 'tpRad', 1, TP.radT, c) });
    if (settle) {
      let n = 0;
      for (const e of es) if (e.alive) { const left = (e.st.find(b => b.k === 'tpRad') || { t: 0 }).t, v = e.max * radRate(e) / 100 * left * x3; if (v >= 1) { damage(e, Math.round(v), c, { tag: 'tpRad' }); n++; } }
      if (n) float(c, t('輻射結算！'), '#d4ff4a', true);
    }
  }
  dropTrap(o);
}
// 輻射：自己中輻射算 1 份，周圍半徑 5 公尺每個中輻射的敵人再 1 份，每份每秒 0.3%，最多 3%
let radT = 0, radList = [];
function radRate(e) {
  let n = has(e, 'tpRad') ? 1 : 0;
  for (const o of radList) if (o !== e && dist(o, e) <= TP.radR) n++;
  return Math.min(TP.radCap, n * TP.radPct);
}
function radTick(dt) {
  radT -= dt; if (radT > 0) return; radT = 1;
  radList = units.filter(u => u.alive && u.team === 1 && has(u, 'tpRad'));
  if (!radList.length) return;
  const g0 = dmgTag; dmgTag = 'tpRad';
  try {
    for (const e of units.slice()) {
      if (!e.alive || e.team !== 1) continue;
      const rate = radRate(e); if (!rate) continue;
      const src = (e.st.find(b => b.k === 'tpRad') || radList.find(o => dist(o, e) <= TP.radR).st.find(b => b.k === 'tpRad')).by;
      damage(e, Math.max(1, Math.round(e.max * rate / 100)), src && src.alive !== false ? src : P, { small: true, tag: 'tpRad' });
    }
  } finally { dmgTag = g0; }
}
function trapTick(dt) {
  ringTick(dt); radTick(dt);
  for (const o of traps.slice()) {
    const c = o.owner;
    if (!units.includes(c)) { dropTrap(o); continue; }
    if (o.land) { // 丟出去／跳過去的拋物線
      const L = o.land; L.t += dt; const k = Math.min(1, L.t / L.dur);
      if (L.tg?.alive) { L.x1 = L.tg.x; L.z1 = L.tg.z; }
      o.x = L.x0 + (L.x1 - L.x0) * k; o.z = L.z0 + (L.z1 - L.z0) * k;
      o.s.position.set(o.x, Math.sin(k * Math.PI) * (L.tg ? 1.1 : 1.6), o.z);
      if (k >= 1) { o.land = null; if (L.tg) { trapBoom(o); continue; } }
      continue;
    }
    if (o.kind === 'blade' || o.kind === 'fog') {
      o.t -= dt; o.next -= dt;
      if (o.s) o.s.material.rotation += dt * 16;
      if (o.mesh) o.mesh.material.opacity = 0.32 * Math.min(1, o.t / 0.5);
      if (o.next <= 0) {
        o.next += o.iv;
        if (o.kind === 'blade') {
          tpBoom(c, o.x, o.z, o.r, { mul: o.mul, tag: 'tp_blade', col: '#ef5350' });
          const def = c.ps && c.ps.tpHype ? tpv(c, 'tp_fire', 'kv') : 0;
          if (def) for (const u of allies(c)) if (dist(u, o) <= o.r) addSt(u, 'defP', def, o.iv + 0.3);
        } else for (const u of allies(c)) if (dist(u, o) <= o.r) { heal(u, u.max * o.heal / 100, true); giveShield(u, u.max * 0.5, 1.2); }
      }
      if (o.t <= 0) dropTrap(o);
      continue;
    }
    o.scan -= dt; if (o.scan > 0) continue; o.scan = 0.1;
    if (o.kind === 'mine') { const r = tpv(c, 'tp_mine', 'jv') / 2 * 0.6; if (foes(c).some(e => dist(e, o) - (e.rad || 0) <= r)) trapBoom(o); continue; }
    const reach = tpv(c, trapSkill[o.kind], 'v2') + 0.5, e = foes(c).filter(e => dist(e, o) - (e.rad || 0) <= reach).sort((a, b) => dist(a, o) - dist(b, o))[0];
    if (e) o.land = { x0: o.x, z0: o.z, x1: e.x, z1: e.z, tg: e, t: 0, dur: 0.28 };
  }
}
function castBlade(c, tg, l) {
  const s = D.SKILLS.tp_blade, own = tpOwn(c, 'blade');
  if (own.length >= s.kv(l)) return false;
  const at = aimAt(c, tg || dropSpot(c, s.v2(l)), s.v2(l));
  lob(c, at, G.TRAP_ART.blade, (x, z) => {
    if (!units.includes(c)) return;
    const o = { kind: 'blade', owner: c, x, z, r: s.jv(l) / 2, t: s.d(l), iv: s.mv(l), next: 0.2, mul: 1 + s.v(l) / 100 };
    o.s = G.W.spr(G.TRAP_ART.blade, 1.1, x, z, 0.55); o.s.center.set(0.5, 0.5);
    traps.push(o);
  }, { h: 0.8, arc: 2.4 });
  return true;
}
function castFog(c, l) {
  const s = D.SKILLS.tp_fog, reach = s.jv(l);
  const who = allies(c).filter(u => dist(u, c) <= reach).sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || c;
  const at = { x: who.x, z: who.z }, r = s.kv(l) / 2;
  lob(c, at, G.TRAP_ART.grenade, (x, z) => {
    if (!units.includes(c)) return;
    const mesh = new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ color: '#7dffb0', transparent: true, opacity: 0.32, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2; mesh.scale.setScalar(r); mesh.position.set(x, 0.07, z); G.W.scene.add(mesh);
    const o = { kind: 'fog', owner: c, x, z, r, t: s.d(l), iv: 1, next: 0, heal: s.v(l), mesh };
    o.onCancel = tpCancel(o); traps.push(o);
  }, { h: 0.42 });
}
// 鎮暴手雷／靜態力場雷
function castGrenade(c, id, tg, l) {
  const s = D.SKILLS[id], at = aimAt(c, tg, TP.throwMax), dur = s.d(l);
  lob(c, at, G.TRAP_ART.grenade, (x, z) => {
    if (!units.includes(c)) return;
    tpBoom(c, x, z, s.jv(l) / 2, { mul: 1 + s.v(l) / 100, tag: id, col: id === 'tp_riot' ? '#ffe082' : '#80d8ff', after: e => {
      if (id === 'tp_riot') { addSt(e, 'weak', s.kv(l) / 100, dur, c); addSt(e, 'brk', s.mv(l), dur, c); addSt(e, 'blind', s.v2(l), dur, c); }
      else addSt(e, 'mslow', s.kv(l) / 100, dur, c);
    } });
  }, { h: 0.45 });
}
CB.traps = () => traps;

// ── 技能 ─────────────────────────────────────────────────────────────
function cast(id, manual, c = P) {
  const s = D.SKILLS[id], l = c.lvOf(id);
  if (!s || !l || !c.alive || s.type !== 'active') return false;
  if (duel && duel.phase !== 'fight') return false;
  if ((c.cds[id] || 0) > 0) { if (manual) G.UI.toast(t('{n} 冷卻中（{s} 秒）', { n: t(s.n), s: Math.ceil(c.cds[id]) })); return false; }
  if (c.stun > 0) return false;
  const rg = id === 'v_mist' ? s.rg : s.ai === 'far' ? 12 : 7; // 精神妨礙：遠程
  const inR = (e, r) => id === 'v_mist' ? see(c, e) && !e.peace && dist(c, e) <= r : dist(c, e) - (e.rad || 0) < r; // 第 65 輪：量到敵人邊緣
  const v = s.v(l), d = sv2(id, l), tg = (c === P && focus && focus.alive && inR(focus, rg)) ? focus : (c.tg && c.tg.alive && inR(c.tg, rg)) ? c.tg : foes(c).filter(e => inR(e, rg)).sort((a, b) => dist(c, a) - dist(c, b))[0] || null;
  const around = r => foes(c).filter(e => dist(c, e) - (e.rad || 0) <= r);
  const no = msg => { if (manual) G.UI.toast(msg); return false; };
  if ((s.ai === 'atk' || s.ai === 'far' || id === 'v_mist') && !tg) return no(t('附近沒有敵人'));
  if (c.ps.sacrifice && (s.sum || s.ai === 'summonAll')) return no(t('召喚物已經被獻祭了（召喚獻祭）'));
  if (s.ai === 'aoe' && !around(s.rg || 4.5).length) return no(t('附近沒有敵人'));
  if (s.ai === 'msl' && !around(id === 'k_ult' ? 10 : 7).length) return no(t('附近沒有敵人'));
  casting = c; actor = c; const tag0 = dmgTag; dmgTag = id;
  try { switch (id) {
    case 'f_puff': addSt(c, 'dr', v, d); break;
    case 'f_taunt': if (!c.tdKind) for (const e of around(6)) addSt(e, 'taunt', 1, 4); // 第 96 輪：湖中女神放的不嘲諷
      addSt(c, 'thornsP', v, d); break;
    case 'f_lick': heal(c, c.max * v / 100); break;
    case 'f_ult': addSt(c, 'dr', v, d); addSt(c, 'fort', 1, d); if (!c.tdKind) for (const e of around(8)) addSt(e, 'taunt', 1, d); fxRing(c, '#ffd54f'); break;
    case 'w_short': addSt(tg, 'mark', v, d); float(tg, t('放空！'), '#ef9a9a'); break;
    case 'w_allin': if (R() < 0.5) { face(c, tg); hit(c, tg, v / 100, { crit: true }); float(c, t('梭哈成功！'), '#ffeb3b', true); } else { selfCost(c, 0.08); float(c, t('賠光了…'), '#ff8a80', true); } break;
    case 'w_pump': addSt(c, 'critP', v, d); addSt(c, 'aspdP', v, d); break;
    case 'w_margin': selfCost(c, 0.1); face(c, tg); hit(c, tg, v / 100, { critMul: 1.5 }); break;
    case 'w_ult': addSt(c, 'allcrit', 1, d); addSt(c, 'critDmgP', v, d); addSt(c, 'vuln', 30, d); fxRing(c, '#212121'); break;
    case 's_belly': for (const u of allies(c)) if (dist(c, u) < 7) heal(u, u.max * v / 100); break;
    case 's_stretch': addSt(c, 'atkP', v, d); addSt(c, 'aspdP', v / 2, d); break;
    case 's_nap': addSt(c, 'hot', c.max * v / 100 / d, d); addSt(c, 'dr', 30, d); break;
    case 's_quilt': giveShield(c, c.max * v / 100, 8); break;
    case 's_ult': addSt(c, 'hot', c.max * 0.05, d); for (const u of allies(c)) if (dist(c, u) < 9) addSt(u, 'atkP', v, d); for (const e of around(7)) addSt(e, 'blind', 40, d); fxRing(c, '#fff176'); break;
    case 'v_bite': { face(c, tg); const r = hit(c, tg, v / 100, { critMul: s.jv(l) }); if (r && r.dmg) leechTo(c, c, r.dmg * 0.5); if (r && r.crit) heal(c, c.max * s.kv(l) / 100); break; } // 第 51 輪：暴擊 ×2～4、回 1～10%
    case 'v_bat': { const n = summonMax(c, id) - summonCount(c, 'bat'); if (n <= 0) return no(t('{n} 數量已經滿了', { n: t(s.n) })); summon(c, 'bat', n, v); break; }
    case 'v_price': selfCost(c, 0.1); addSt(c, 'atkP', v, d); addSt(c, 'leechP', 10, d); break;
    case 'v_wolf': { const n = summonMax(c, id) - summonCount(c, 'wolf'); if (n <= 0) return no(t('{n} 數量已經滿了', { n: t(s.n) })); summon(c, 'wolf', n, v); break; }
    case 'v_mist': {
      for (const e of foes(c)) if (dist(tg, e) <= 15 && see(tg, e)) {
        hit(c, e, v / 100);
        if (e.alive) addSt(e, 'bleed', atkOf(c) * 0.15, 4);
      }
      fxRing(tg, '#c62828');
      for (const u of units) if (u.alive && isFollower(u)) {
        heal(u, u.max * s.jv(l) / 100);
        addSt(u, 'mistCritDmg', s.mv(l), d, c);
        u.critN = Math.max(u.critN || 0, s.kv(l));
        float(u, '🩸', '#ff5252');
      }
      break;
    }
    case 'v_ult': {
      addSt(c, 'atkP', v, d); addSt(c, 'leechP', 20, d);
      for (const u of allies(c)) addSt(u, 'cdrVamp', 15, d);
      if (c.team === 0) P.st.push({ k: 'dracTeam', v: l, t: d });
      const bl = c.lvOf('v_bat');
      if (bl) summon(c, 'bat', Math.max(0, summonMax(c, 'v_bat') - summonCount(c, 'bat')), D.SKILLS.v_bat.v(bl));
      break;
    }
    case 'n_cat': case 'n_dog': case 'n_mage': {
      const type = { n_cat: 'skcat', n_dog: 'skdog', n_mage: 'skmage' }[id];
      if (summonCount(c, type) >= summonMax(c, id)) return no(t('{n} 數量已經滿了', { n: t(s.n) }));
      summon(c, type, 1, v); break;
    }
    case 'n_bone': giveShield(c, c.max * v / 100, 10); break;
    case 'n_curse': for (const e of around(s.rg || 6)) { addSt(e, 'weak', v / 100, d); addSt(e, 'brkC', s.mv(l), d); addSt(e, 'mark', v / 2, d); addSt(e, 'ageCurse', s.kv(l), d); /* 第 63 輪：詛咒的破防另外算，可以疊在其他破防上 */ addSt(e, 'nocrit', 1, d); addSt(e, 'noThorn', 1, d); } fxRing(c, '#7e57c2'); break; // 第 57 輪：不能反彈、不會暴擊
    case 'n_boom': {
      const sk = units.find(u => u.owner === c && u.alive && /^sk/.test(u.type));
      if (!sk) return no(t('沒有骷髏可以引爆'));
      for (const e of foes(c)) if (dist(sk, e) < 3.5) hit(c, e, v / 100, { sure: true });
      fxRing(sk, '#ff7043'); removeUnit(sk); break;
    }
    case 'n_ult': if (summonCount(c, 'golem') >= 1) return no(t('{n} 數量已經滿了', { n: t(s.n) })); summon(c, 'golem', 1, v); fxRing(c, '#9e9e9e'); break;
    // 第 38 輪：精神異常的大招「精神妨礙」
    case 'm_ult': {
      // 第 60 輪：削掉最大體力 3～7%、10 秒防禦減半、手搖飲發作（不能攻擊、受到的傷害擴散）
      face(c, tg); const cut = Math.round(tg.max * v / 100); if (tg.dummy) damage(tg, cut, c); else { tg.max = Math.max(1, tg.max - cut); tg.hp = Math.max(1, Math.min(tg.max, tg.hp - cut)); }
      float(tg, '-' + cut + ' MAX', '#ea80fc', true);
      addSt(tg, 'brk', 40, d); addSt(tg, 'drink', 1, d); /* 第 64 輪：50→40% */ float(tg, t('手搖飲發作！'), '#ea80fc', true);
      fxRing(tg, '#aa00ff'); break;
    }
    // 第 38 輪：3D 列印
    case 'p_crazy': { if (!printAll(c, v, true)) return no(t('召喚物都已經滿了')); printAll(c, v); fxRing(c, '#40c4ff'); float(c, t('瘋狂列印！'), '#40c4ff', true); break; }
    case 'p_drone': case 'p_spider': case 'p_medic': case 'v_bear': {
      const ty = D.SUMMON_SKILL[id], n = summonMax(c, id) - summonCount(c, ty);
      if (n <= 0) return no(t('{n} 數量已經滿了', { n: t(s.n) })); summon(c, ty, n, ty === 'medic' ? 1 : v); break;
    }
    case 'p_quilt': { const team = units.filter(u => u.alive && u.team === 0 && (u.owner || isCompanion(u)) && u !== c);
      if (!team.length) return no(t('沒有召喚物或夥伴'));
      for (const u of team) { addShield(u, c.max * v / 100, 8); if (u.owner) addSt(u, 'critDmgP', s.jv(l), 8); float(u, '🛏', '#b3e5fc'); } break; } // 第 57 輪：召喚物暴擊傷害
    case 'p_pet': { const team = units.filter(u => u.alive && u.team === 0 && (u.owner || isCompanion(u)) && u !== c);
      if (!team.length) return no(t('沒有召喚物或夥伴'));
      for (const u of team) { addSt(u, 'petAspd', s.jv(l), d); addSt(u, 'spdP', 77, d); addSt(u, 'defP', 35, d); addSt(u, 'critP', 50, d); addSt(u, 'critDmgP', 177, d); addSt(u, 'fmul', v, d); } fxRing(c, '#ffab91'); break; } // 第 48 輪：強化
    // 第 48 輪：重點栽培（對象都是夥伴）
    case 'mt_bonus': case 'mt_lotto': case 'mt_quilt': case 'mt_leg': case 'mt_ult': {
      const team = companions();
      if (!team.length || c !== P) return no(t('夥伴不在'));
      if (id === 'mt_leg') {
        if (G.S.gold < v) return no(t('金幣不夠（需要 💰{n}）', { n: v }));
        G.S.gold -= v; float(c, '💰-' + v, '#ffe0a4', true);
      }
      if (id === 'mt_lotto' || id === 'mt_ult') {
        casting = null; actor = null;
        const casted = team.map(ally => mateUlt(ally, l));
        if (!casted.some(Boolean)) return no(t('附近沒有敵人'));
      }
      for (const ally of team) {
        if (id === 'mt_bonus') { addSt(ally, 'aspdP', v, d); addSt(ally, 'critP', s.jv(l), d); addSt(ally, 'defP', s.kv(l), d); float(ally, '🧧', '#ffd54f', true); }
        if (id === 'mt_quilt') { giveShield(ally, ally.max * v / 100, d); addSt(ally, 'thornsP', s.jv(l), d); float(ally, '🛏', '#b3e5fc', true); }
        if (id === 'mt_leg') { addSt(ally, 'allcrit', 1, d); addSt(ally, 'critDmgP', s.jv(l), d); addSt(ally, 'aspdP', s.kv(l), d); float(ally, '🍗', '#ffcc80', true); }
      }
      break;
    }
    // 第 40 輪：煉金術師
    case 'al_tea': for (const u of allies(c)) { addSt(u, 'aspdP', v, d); addSt(u, 'spdP', s.jv(l), d); addSt(u, 'dodgeP', s.kv(l), d); float(u, '🥤', '#d7ccc8'); } break;
    case 'al_human': clone(c, tg, v / 100, d); break;
    case 'al_land': lob(c, tg, A.orb('#7cf7c9'), () => addZone('land', tg.x, tg.z, c, d, { def: v, dodge: s.jv(l), weak: s.kv(l) })); break;
    case 'al_btc': {
      if (G.S.gold < v) return no(t('金幣不夠（需要 💰{n}）', { n: v }));
      G.S.gold -= v; float(c, '💰-' + v, '#ffd54f', true);
      lob(c, tg, A.orb('#ffb300'), () => addZone('btc', tg.x, tg.z, c, d, { critDmg: s.jv(l), slow: s.kv(l) / 100 })); break;
    }
    case 'al_fire': lob(c, tg, A.bottle(), () => addZone('fire', tg.x, tg.z, c, d, { dps: v / 100, mul: s.jv(l), def: s.kv(l) })); break;
    // 第 164 輪：外鄉陷阱
    case 'tp_riot': case 'tp_static': castGrenade(c, id, tg, l); break;
    case 'tp_mine': case 'tp_spider': case 'tp_ult': if (!castTrap(c, id, s.trap)) return no(t('{n} 數量已經滿了', { n: t(s.n) })); break;
    case 'tp_blade': if (!castBlade(c, tg, l)) return no(t('{n} 數量已經滿了', { n: t(s.n) })); break;
    case 'tp_fog': castFog(c, l); break;
    // 第 97 輪：無雙割草
    case 'mw_sonic': addSt(c, 'aspdP', v, d); fxRing(c, '#80d8ff'); break;
    case 'mw_fission': { const es = around(s.jv(l)); if (!es.length) return no(t('附近沒有敵人')); es.forEach((e, i) => paraMsl(c, c, e, v, i * 0.03)); fxRing(c, '#40c4ff'); break; } // 第 98 輪：寄生子母飛彈
    case 'mw_saw': { const n = summonMax(c, id) - summonCount(c, 'saw'); if (n <= 0) return no(t('{n} 數量已經滿了', { n: t(s.n) })); sawSpawn(c, tg, n, l); break; }
    // 第 37 輪：飛彈快遞
    case 'k_tox': { const es = around(7).sort(() => R() - 0.5).slice(0, d); es.forEach((e, i) => missile(c, e, 's_bio', i * 0.08, x => { hit(c, x, v / 100); addSt(x, 'poison', atkOf(c) * 0.12, 6); }, D.MSL_SPLASH.r)); break; }
    case 'k_flash': for (const [i, e] of around(7).entries()) missile(c, e, 's_tri', i * 0.05, x => { addSt(x, 'blind', v, d); addSt(x, 'slow', v / 100, d); float(x, t('致盲！'), '#fff59d'); }, D.MSL_SPLASH.r); break;
    case 'k_clus': { const es = around(8); for (let i = 0; i < d; i++) missile(c, es[i % es.length], 's_swarm', i * 0.06, x => { hit(c, x, v / 100); addSt(x, 'bleed', atkOf(c) * 0.1, 4); }, D.MSL_SPLASH.r); break; }
    case 'k_ap': { const tg0 = tg; missile(c, tg0, 's_fat', 0, x => { hit(c, x, v / 100, { critMul: 1.2 }); addSt(x, 'brk', s.brk, d); addSt(x, 'weak', 0.2, d); if (splashK === 1) fxRing(x, '#ff6d00'); }, D.MSL_SPLASH.ap); break; } // 第 47 輪：爆炸範圍變大（旁邊的敵人也吃破防、虛弱）
    case 'k_ult': { const es = around(10); for (let i = 0; i < d; i++) missile(c, es[Math.floor(R() * es.length)], 's_drill', (i / d) * 3, x => { hit(c, x, v / 100); for (const k of ['poison', 'bleed', 'blind', 'slow', 'brk', 'weak']) applyBad(c, x, k, 4); }, D.MSL_SPLASH.r); fxRing(c, '#ff9100'); break; }
    default: return false;
  } } finally { casting = null; actor = null; dmgTag = tag0; }
  c.cds[id] = id === ancientCompanions[c.ancientEffect]?.nativeSkill ? ancientCompanions[c.ancientEffect].fixedCd : cdOf(c, s); // 懷錶貓、Boss 卡的技能冷卻 c.pose = 'cast'; c.poseT = 0.35; c.hurtT = Math.min(c.hurtT, 2);
  float(c, '「' + t(s.n) + '」', '#81d4fa', true);
  if (c.ps.castHeal) heal(c, c.max * c.ps.castHeal / 100, true);
  return true;
}
CB.cast = id => cast(id, true);
// 第 48 輪：隨機抽獎／長官加碼獎：夥伴用指定等級放一招隨機體系的主動大招（放不出來就換下一招）
function mateUlt(ally, l) {
  const ids = D.MATE_ULTS.slice().sort(() => R() - 0.5), old = ally.lvOf;
  for (const id of ids) {
    const cd0 = ally.cds[id]; ally.cds[id] = 0; ally.lvOf = x => (x === id ? l : old(x));
    let ok = false; try { ok = cast(id, false, ally); } finally { ally.lvOf = old; ally.cds[id] = cd0 || 0; }
    if (ok) { float(ally, '🎰 ' + t(D.SKILLS[id].n), '#ffe082', true); CB.lastMateUlt = id; return true; }
  }
  return false;
}
// 自動施放：照技能列順序，第一個「現在適合放」的就放
function autoCast(c = P, bar = SK.bar(G.S)) {
  const near = r => foes(c).some(e => dist(c, e) - (e.rad || 0) <= r); // 第 65 輪：量到敵人邊緣（王、木頭人體型大，遠程普攻站在射程外緣時單體技能放不出來）
  for (const id of bar) {
    const s = D.SKILLS[id]; if (s.type !== 'active' || (c.cds[id] || 0) > 0) continue;
    let ok = false;
    switch (s.ai) {
      case 'atk': ok = near(6.5); break;
      case 'aoe': ok = near(s.rg || 4); break;
      case 'msl': ok = near(id === 'k_ult' ? 9 : 6.5); break;
      case 'buff': ok = near(s.rg || 7); break;
      case 'heal': ok = c.hp < c.max * 0.65; break;
      case 'shield': ok = c.hp < c.max * 0.85 && near(7) && c.shield <= 0; break;
      case 'summon': {
        ok = !c.ps.sacrifice && summonCount(c, s.sum) < summonMax(c, id); break;
      }
      case 'far': ok = near(11); break;
      case 'trap': ok = tpOwn(c, s.trap).length < tpMax[s.trap](c) || tpOwn(c, s.trap).some(q => dist(q, c) > TP.leash); break; // 第 164 輪：自動隨時放
      case 'blade': ok = near(12) && tpOwn(c, 'blade').length < tpMax.blade(c); break;
      case 'fog': ok = near(10) && allies(c).some(u => u.hp < u.max * 0.9); break;
      case 'summonAll': ok = !c.ps.sacrifice && printAll(c, 100, true) > 0; break;
      case 'teamShield': ok = near(7) && (units.some(u => u.owner === c && u.alive && u.hp < u.max * 0.8) || (c === P && companions().some(ally => ally.hp < ally.max * 0.8))); break;
      case 'mate': ok = c === P && companions().some(ally => id !== 'mt_quilt' || ally.hp < ally.max * 0.8) && near(7) && (id !== 'mt_leg' || G.S.gold >= s.v(c.lvOf(id))); break; // 第 48 輪
      case 'pets': ok = near(7) && units.some(u => u.alive && u.team === 0 && (u.owner || isCompanion(u)) && u !== c); break;
      case 'boom': ok = units.some(u => u.owner === c && /^sk/.test(u.type) && foes(c).some(e => dist(u, e) < 3)) && summonCount(c, 'skcat') + summonCount(c, 'skdog') + summonCount(c, 'skmage') >= 2; break;
    }
    if (ok && cast(id, false, c)) return true;
  }
  return false;
}

// ── 移動與 AI ────────────────────────────────────────────────────────
const heavy = u => !!(u.fixed || u.boss || u.kind === 'duelist' || (u.mob && D.MOBS[u.mob] && (D.MOBS[u.mob].boss || D.MOBS[u.mob].spd === 0))); // 第 84 輪：食人花（不會動）也推不動
function shove(u, ex, ez) {
  const nx = u.x + ex, nz = u.z + ez;
  if (duel) { u.x = Math.max(ARENA.x0, Math.min(ARENA.x1, nx)); u.z = Math.max(ARENA.z0, Math.min(ARENA.z1, nz)); return; }
  if (u.fly || !G.W.blocked(nx, nz)) { u.x = nx; u.z = nz; }
}
function face(u, o) {
  if (!o) return;
  u.face = o.x < u.x ? -1 : 1;
  if (u.model) u.yaw = Math.atan2(o.x - u.x, o.z - u.z);
}
function stepTo(u, tx, tz, dt, stop) {
  const dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz);
  if (d <= stop) return false;
  const spd = u.spd * (has(u, 'boneBurst') ? .75 : 1) * (1 - Math.min(0.6, sv(u, 'slow'))) * (1 - Math.min(0.85, sv(u, 'mslow'))) * (u.aura.spd ? 1 + u.aura.spd / 100 : 1) * (1 + sv(u, 'spdP') / 100) * (has(u, 'x2') ? 1.3 : 1) * (u.team === 0 ? 1 + sqV('al_ult', 'mv') / 100 : 1);
  const k = Math.min(1, spd * dt / d), nx = u.x + dx * k, nz = u.z + dz * k;
  if (Math.abs(dx) > 0.05) u.face = dx < 0 ? -1 : 1;
  if (duel) { u.x = Math.max(ARENA.x0, Math.min(ARENA.x1, nx)); u.z = Math.max(ARENA.z0, Math.min(ARENA.z1, nz)); return true; }
  if (u.fly || !G.W.blocked(nx, nz) || G.W.blocked(u.x, u.z)) { u.x = nx; u.z = nz; return true; } // 已經卡在牆裡就讓它走出來
  // 擋住：試著往旁邊繞
  for (const a of [0.8, -0.8, 1.5, -1.5]) { const c = Math.cos(a), s = Math.sin(a), ex = u.x + (dx * c - dz * s) * k, ez = u.z + (dx * s + dz * c) * k; if (!G.W.blocked(ex, ez)) { u.x = ex; u.z = ez; return true; } }
  return false;
}
const bossAttackDuration = u => u.boss && A.bossAttackDuration(u.mob);
const atkModes = ps => ps ? ['tp', 'mw', 'rs'].filter(k => k === 'tp' ? ps.tpBomb : k === 'mw' ? ps.mwSword : ps.rSword) : [];
// 普攻射程：輪流的話取最遠的那種
const atkRange = (ps, tp) => { const am = atkModes(ps); return am.length ? Math.max(...am.map(k => k === 'tp' ? tp() : k === 'mw' ? D.MOW.range : D.SWORD_RANGE)) : D.MELEE; };
function attack(u, tg) {
  if (has(u, 'drink')) { u.t = interval(u); return; } // 第 60 輪：手搖飲發作：不能攻擊
  face(u, tg);
  u.pose = 'attack';
  u.poseT = u === dragon ? 0.4 : bossAttackDuration(u) || 0.22;
  u.t = interval(u);
  if (u.ancientEffect === 'bearPouch') { nanamiGrenade(u, tg); return; }
  if (u.ancientEffect === 'pinkOctopus') {
    u.attackFrame = 1 - (u.attackFrame || 0);
    rangedRicochet(u, tg, 0, new Set([tg]), u, false);
    return;
  }
  if (u.ancientEffect === 'metalLocket') {
    rangedRicochet(u, tg, 0, new Set([tg]), u, true);
    return;
  }
  if (u.hunter === 'milkTea') { missile(u, tg, 'hunterRocket', 0, target => hit(u, target, 1, { tag: 'hunterRocket' }), 5); return; }
  if (u.hunter === 'pearl') { hunterDart(u, tg, 1, 77, new Set([tg])); return; }
  if (u.succ) { succHeart(u, tg, 0, new Set([tg])); return; } // 第 130 輪
  if (u.msl) { missile(u, tg, 's_swarm', 0, x => hit(u, x, 1, { tag: 'spiderMissile', basic: true })); return; } // 第 38 輪：詭雷蜘蛛：跟飛彈快遞一樣的彈道
  // 第 167 輪：會改普攻的技能（炸彈促銷、跳跳刀、遙控煉金劍）點了好幾個就輪流發
  const am = atkModes(u.ps);
  if (am.length) {
    const m = am[(u.atkRot = (u.atkRot || 0) + 1) % am.length];
    if (m === 'tp') tpThrow(u, tg); // 第 164 輪：炸彈促銷
    else if (m === 'mw') mowRoot(u, tg, u, 'sword', u.ps.mwSword / 100, 'mw_jump'); // 第 97 輪：跳跳刀
    else blade(u, tg, u, new Set([tg.id]), { n: 0 }); // 第 40 輪：遙控煉金劍
    return;
  }
  if (u.ranged || (u.range > 2.5)) { shoot(u, tg, u.ranged || '#ffffff'); return; }
  const r = hit(u, tg, 1, { melee: true });
  if (r && !r.miss) mobFx(u, tg);
}
// 怪物命中的附加效果：中毒、緩速（第 37 輪）、致盲（第 37 輪）
function mobFx(u, tg) {
  if (!tg.alive) return;
  if (u.poison) addSt(tg, 'poison', atkOf(u) * u.poison, 6);
  if (u.chill) addSt(tg, 'slow', u.chill, 3);
  if (u.blindHit) addSt(tg, 'blind', u.blindHit, 3);
}
function shoot(u, tg, col) {
  const flame = u === dragon, left = tg.x < u.x, y = flame ? 1.6 : 1.1;
  const art = frame => left ? flip(G.FQ.flameArt(frame)) : G.FQ.flameArt(frame);
  const s = G.W.spr(flame ? art(0) : A.orb(col), flame ? 0.9 : 0.45, u.x, u.z, y);
  projs.push({ s, u, tg, x: u.x, z: u.z, y, art: flame ? art : null, t: 0, dur: Math.max(0.15, dist(u, tg) / 14) });
}
function nanamiGrenade(u, target) {
  lob(u, target, G.AC.grenade, (x, z) => {
    if (!u.alive || duel) return;
    const blast = { x, z };
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      fxSpr(A.puff(i % 2 ? '#56de70' : '#bdfb83'), .8, [x + Math.cos(a) * 3.6, .65, z + Math.sin(a) * 3.6], .55);
    }
    for (const enemy of foes(u)) {
      if (dist(enemy, blast) > 4 || !see(blast, enemy)) continue;
      if (!has(enemy, 'boneBurst')) float(enemy, t('骨矛屍暴'), '#e4faf0');
      addSt(enemy, 'boneBurst', 1, 30, u);
      hit(u, enemy, 1, { sure: true, tag: 'nanamiGrenade' });
    }
  }, { h: .65, arc: 2.3, track: true });
}
// 第 163 輪：骨矛改成白色細線段，全部共用一個 LineSegments（一次 draw call、不建 sprite／材質）。
const spears = [], SPEAR_MAX = 160, SPEAR_LEN = 1.3, SPEAR_Y = .95;
let spearMesh = null;
function spearTick(dt) {
  if (!spearMesh) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPEAR_MAX * 6), 3));
    spearMesh = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffffff }));
    spearMesh.frustumCulled = false;
    G.W.scene.add(spearMesh);
  }
  const pos = spearMesh.geometry.attributes.position, arr = pos.array;
  let n = 0;
  for (let i = 0; i < spears.length; i++) {
    const b = spears[i];
    b.t += dt;
    if (b.tg.alive) { b.tx = b.tg.x; b.tz = b.tg.z; }
    const k = Math.min(1, b.t / b.dur);
    if (k >= 1) { spears.splice(i--, 1); if (P.alive) b.onHit(); continue; }
    if (n >= SPEAR_MAX) continue;
    const dx = b.tx - b.fx, dz = b.tz - b.fz, len = Math.hypot(dx, dz) || 1;
    const hx = b.fx + dx * k, hz = b.fz + dz * k, back = Math.min(SPEAR_LEN, len * k);
    arr.set([hx - dx / len * back, SPEAR_Y, hz - dz / len * back, hx, SPEAR_Y, hz], n * 6);
    n++;
  }
  spearMesh.geometry.setDrawRange(0, n * 2);
  spearMesh.visible = n > 0;
  if (n) pos.needsUpdate = true;
}
function boneBurst(corpse) {
  const source = corpse.st.find(b => b.k === 'boneBurst')?.by;
  const nearby = from => foes(P).filter(enemy => dist(enemy, from) <= 15 && see(from, enemy));
  const spear = (from, target, bounce, visited) => {
    spears.push({ fx: from.x, fz: from.z, tg: target, tx: target.x, tz: target.z, t: 0, dur: Math.max(.12, dist(from, target) / 23), onHit: () => {
      if (target.alive) hit(P, target, 4.44 * 1.07 ** bounce, { sure: true, tag: 'boneBurst', source });
      if (bounce >= 7) return;
      const next = nearby(target).filter(enemy => !visited.has(enemy)).sort((a, b) => dist(a, target) - dist(b, target))[0];
      if (!next) return;
      visited.add(next);
      spear(target, next, bounce + 1, visited);
    } });
  };
  for (const enemy of nearby(corpse)) spear(corpse, enemy, 0, new Set([enemy]));
}
// 刀波與狙擊彈只彈向還沒命中的敵人，以每段落點為索敵中心。
function rangedRicochet(u, target, bounce, visited, from, sniper) {
  const y = 1.1, s = G.W.spr(sniper ? G.CRYO.bullet : G.AC.redWave, sniper ? .34 : .86, from.x, from.z, y);
  s.center.set(.5, .5);
  s.material.rotation = Math.atan2(from.z - target.z, target.x - from.x);
  projs.push({ s, u, tg: target, x: from.x, z: from.z, y, t: 0, dur: Math.max(.085, dist(from, target) / 25), onHit: () => {
    if (target.alive) hit(u, target, 1 + bounce * .77, { critAdd: bounce * 7, critDmg: sniper ? bounce * 17 : 0, tag: sniper ? 'weiliShot' : 'korakoWave' });
    if (bounce >= 77) return;
    let next = null, nearest = u.range;
    for (const enemy of foes(u)) {
      if (visited.has(enemy) || !see(target, enemy)) continue;
      const d = dist(target, enemy);
      if (d <= nearest) { nearest = d; next = enemy; }
    }
    if (!next) return;
    visited.add(next);
    rangedRicochet(u, next, bounce + 1, visited, target, sniper);
  } });
}
function nightBounce(u, from, initial, hop, visited) {
  let target = null, nearest = 10;
  for (const enemy of foes(u)) {
    if (visited.has(enemy) || !see(from, enemy)) continue;
    const gap = dist(from, enemy);
    if (gap <= nearest) { target = enemy; nearest = gap; }
  }
  if (!target) return;
  visited.add(target);
  const y = .9, sprite = G.W.spr(A.orb('#d6a5ff'), .48, from.x, from.z, y);
  sprite.center.set(.5, .5);
  projs.push({ s: sprite, u, tg: target, x: from.x, z: from.z, y, t: 0, dur: Math.max(.1, nearest / 22), onHit: () => {
    if (!nightOn()) return;
    const dealt = damage(target, Math.round(initial * (1 + hop * .77)), u, { small: true, tag: 'nightBounce' });
    followerLeech(u, dealt);
    if (hop < 17) nightBounce(u, target, initial, hop + 1, visited);
  } });
}
function hunterProjectile(u, target, kind, from, onHit) {
  const y = kind === 'trap' ? 0.75 : 0.95;
  const s = G.W.spr(G.FQ.hunterProjectile(kind), 0.65, from.x, from.z, y);
  s.center.set(0.5, 0.5);
  projs.push({ s, u, tg: target, x: from.x, z: from.z, y, t: 0, dur: Math.max(0.11, dist(from, target) / 22), onHit, kind });
}
function hunterDart(u, target, power, remaining, seen, from = u) {
  hunterProjectile(u, target, 'dart', from, () => {
    if (target.alive) hit(u, target, power, { tag: 'hunterDart' });
    if (!remaining) return;
    const next = foes(u).filter(e => !seen.has(e) && dist(e, target) <= 9).sort((a, b) => dist(a, target) - dist(b, target))[0];
    if (!next) return;
    seen.add(next);
    hunterDart(u, next, power * 0.99, remaining - 1, seen, target);
  });
}
// 第 130 輪：魅魔的愛心：在射程內索敵彈射 7 次，每彈一次傷害 +27%（第 131 輪：77%→27%）、爆擊率 +7 個百分點；命中必定「魅惑脫衣」（防禦 -27%，5 秒）
function succHeart(u, target, n, seen, from = u) {
  const s = G.W.spr(G.FQ.heartArt, 0.6, from.x, from.z, 1.1); s.center.set(0.5, 0.5);
  projs.push({ s, u, tg: target, x: from.x, z: from.z, y: 1.1, t: 0, dur: Math.max(0.12, dist(from, target) / 20), kind: 'heart', onHit: () => {
    if (!u.alive) return;
    if (target.alive) { const r = hit(u, target, 1 + n * 0.27, { critAdd: n * 7, tag: 'succHeart' }); if (r && !r.miss && target.alive) { if (!has(target, 'charm')) float(target, t('魅惑脫衣！'), '#ff7ac8'); actor = u; try { addSt(target, 'charm', 1, 5, u); } finally { actor = null; } } }
    if (n >= 7) return;
    const next = foes(u).filter(e => !seen.has(e) && dist(e, target) <= u.range).sort((a, b) => dist(a, target) - dist(b, target))[0];
    if (!next) return;
    seen.add(next);
    succHeart(u, next, n + 1, seen, target);
  } });
}
function hunterSkill(u, target) {
  const pet = hunters[u.hunter];
  if (pet.cooldown > 0) return;
  if (u.hunter === 'milkTea') {
    const team = allies(u);
    if (!team.some(ally => ally.hp < ally.max)) return;
    pet.cooldown = 20;
    for (const ally of team) {
      const missing = ally.max - ally.hp;
      if (missing > 0) { ally.hp = ally.max; if (!noNum()) float(ally, '+' + Math.round(missing), '#69ef95'); }
    }
    fxSpr(G.FQ.hunterProjectile('vigor'), 0.9, [u.x, 1.6, u.z], 0.65);
    float(u, t('恢復大蜜蟲'), '#ffe9a0', true);
    return;
  }
  if (!target || dist(u, target) > u.range) return;
  pet.cooldown = 20;
  const spot = {x: target.x, z: target.z, alive: true};
  hunterProjectile(u, spot, 'trap', u, () => {
    fxSpr(G.FQ.hunterProjectile('trap'), 0.9, [spot.x, 0.4, spot.z], 1.5);
    for (const enemy of foes(u)) if (dist(enemy, spot) <= 2.5) enemy.stun = Math.max(enemy.stun, 1.5);
  });
  float(u, t('麻痺陷阱'), '#ade0ef', true);
}
function summonTarget(u) {
  const canChase = enemy => enemy?.alive && enemy.team !== u.team && !enemy.peace &&
    dist(enemy, P) <= 22 && dist(enemy, u) <= 18 && see(u, enemy);
  if (canChase(u.owner?.tg)) return u.owner.tg;
  let target = null, nearest = Infinity;
  for (const ally of companions()) {
    const enemy = ally.tg;
    if (!canChase(enemy)) continue;
    const gap = dist(u, enemy);
    if (gap < nearest) { target = enemy; nearest = gap; }
  }
  if (target) return target;
  for (const enemy of foes(u)) {
    if (!canChase(enemy)) continue;
    const gap = dist(u, enemy);
    if (gap < nearest) { target = enemy; nearest = gap; }
  }
  return target;
}
function unitAI(u, dt) {
  if (u.sectorCast) { u.moving = false; return; }
  if (u.escortCity) return; // 地圖護送腳本負責移動，仍走正常受傷和死亡流程。
  if (u.dummy) { u.stun = 0; return; } // 第 48 輪：木頭人不會動也不會打人
  if (u.stun > 0) { u.stun -= dt; return; }
  if (u.tdAI) { u.tdAI(u, dt); return; } // 第 90 輪：湖中女神防衛戰（防禦塔、機殼99課、女神）
  u.t -= dt;
  if (u.patrolDrive) { u.patrolDrive(u, dt, attack); return; }
  let tg = null;
  if (u.kind === 'mob' || u.kind === 'duelist') {
    if (u.atkT > 0) { u.atkT -= dt; if (!u.atkBy || !u.atkBy.alive) u.atkT = 0; }
    if (u.kind === 'mob' && !u.td && !u.escortRaid && dist(u, u.home) > (u.atkT > 0 ? 45 : 22)) { u.tg = null; u.leash = true; u.atkT = 0; }
    if (u.leash) { if (!stepTo(u, u.home.x, u.home.z, dt * 1.5, 0.5)) { u.leash = false; u.hp = u.max; } else return; }
    const gol = units.find(x => x.type === 'golem' && x.alive && dist(x, u) < D.SUMMONS.golem.taunt);
    const nearbyCompanion = () => companions().find(ally => dist(u, ally) < (u.aggro || 8) + 6);
    const dec = units.find(x => x.type === 'clone' && x.alive && dist(x, u) < 9); // 第 40 輪：人體煉成的複製體自帶嘲諷
    const tw0 = u.kind === 'mob' && u.td && G.TD ? G.TD.nearTower(u, (u.aggro || 4.5) + 2) : null; // 第 100 輪：防禦塔不嘲諷，但怪物經過身邊（6 公尺左右）會順手打掉
    if (tw0) { u.tg = tw0; tg = tw0; }
    else if (P.alive && (has(u, 'taunt') || (P.mech && P.mech.taunt && dist(u, P) < (u.aggro || 8) + 4))) tg = P; // 嘲諷／特殊貓狗「自動挑釁」
    else if (u.kind === 'mob' && pp('campaign') && (tg = nearbyCompanion())) { u.tg = tg; } // 第 48 輪：競選廣播車：怪物優先打夥伴
    else if (dec) tg = dec;
    else if (gol) tg = gol; // 石魔人嘲諷
    else if (u.kind === 'mob' && sqLv('al_ult') && !units.some(x => x.alive && x.team === 0 && x.kind === 'summon') && (tg = nearbyCompanion())) { u.tg = tg; } // 第 40 輪：真理之門：只剩主角和夥伴，先打夥伴
    else if (u.kind === 'mob' && awayOn() && (tg = nearestSummon(u, (u.aggro || 8) + 4))) u.tg = tg; // 第 38 輪：我不在家：先打召喚物
    else {
      if (u.atkT > 0 && u.atkBy && u.atkBy.alive) u.tg = u.atkBy; // 第 138 輪：被遠程打的怪追向攻擊者
      else if (u.escortTarget) u.tg = u.escortTarget(u);
      if (u.tg && (!u.tg.alive || (dist(u, u.tg) > 14 && !(u.atkT > 0)))) u.tg = null;
      if (u.td && G.TD && !(u.tg && u.tg.tdKind === 'tower')) { const tw = G.TD.nearTower(u, (u.aggro || 4.5) + 2); if (tw) u.tg = tw; } // 第 100 輪：經過的塔順手打
      if (!u.tg) { const n = u.escortRaid && (u.escortTarget ? null : G.MC.target(u)) || nearestFoe(u, u.kind === 'duelist' ? 99 : u.aggro || 7); if (n) u.tg = n; else if (u.td && G.TD) u.tg = G.TD.goddess(); } // 第 90 輪：防衛戰的怪沒人擋就衝向女神
      tg = u.tg;
    }
    if (u.cyber && tg && G.CY.safe(tg.x,tg.z)) { u.tg = null; u.moving = false; return; }
    if (!tg) { wander(u, dt); return; }
  } else if (u.syncRatio) {
    tg = nearestFoe(u,u.range+2);
    if (tg && dist(P,tg) > u.range+3) tg = null;
    if (u.hunter) hunterSkill(u,tg);
    const pet = ancientCompanions[u.ancientEffect];
    if (pet?.nativeSkill && !(u.cds[pet.nativeSkill] > 0) && nearestFoe(u, pet.castRange + .01)) cast(pet.nativeSkill, false, u);
    u.tg = dist(u,P) <= D.MATE_RANGE ? tg : null;
    if (!u.tg) { followCompanion(u,dt); return; }
  } else if (u.kind === 'summon') {
    if (u.type === 'saw') { sawAI(u); return; } // 第 97 輪：圓鋸砲台不會動
    // 第 40 輪：召喚物的技能（石魔人衝鋒、骷髏狗爆衝、無人機巡弋飛彈、嗜血熊血荊棘）
    if (u.dash) {
      const g_ = u.dash; g_.t -= dt;
      if (!g_.tg.alive || g_.t <= 0) u.dash = null;
      else if (!stepTo(u, g_.tg.x, g_.tg.z, dt * 4, u.range * 0.8)) { g_.hit(g_.tg); u.dash = null; u.pose = 'attack'; u.poseT = 0.3; }
      return;
    }
    if (u.type === 'clone') { // 人體煉成的複製體：打身邊的敵人，不跟著主角
      tg = nearestFoe(u, 14); if (!tg) { u.moving = false; return; }
    } else if (u.type === 'pspider' && !has(u, 'silence') && !(u.cds.mw_fission > 0) &&
      nearestFoe(u, D.SKILLS.mw_fission.jv(u.lvOf('mw_fission')) + .01) && cast('mw_fission', false, u)) {
      u.pose = 'attack'; u.poseT = .3; return;
    } else if (sumSkill(u, dt)) return;
    if (u.type === 'clone') {}
    else if (u.healer) { medicTick(u, dt); tg = null; }
    else if (u.revenge && u.revenge.alive && (u.revT -= dt) > 0 && dist(P, u.revenge) < 22 && see(u, u.revenge)) tg = u.revenge; // 第 38 輪：被遠遠打到也會跑過去反擊
    else { u.revenge = null; tg = summonTarget(u); }
    u.tg = tg;
    if (!tg) {
      followFormation(u, dt, formationTarget(u), 14);
      return;
    }
  } else return;
  const d = dist(u, tg), rr = u.range + radarB(u) + (tg.rad || 0);
  if (d > rr) { u.moving = has(u, 'root') ? false : stepTo(u, tg.x, tg.z, dt, rr * 0.85); }
  else {
    u.moving = false;
    if (u.t <= 0) attack(u, tg);
    else if (!u.poseT && !G.W.partyMoving && frontCompanion(u) && dist(formationTarget(u), tg) <= rr - .25) followCompanion(u, dt);
  }
}
// 第 38 輪：救護無人機：每 N 秒治療附近體力比例最低的隊友
function medicTick(u, dt) {
  u.healT = (u.healT ?? 1) - dt; if (u.healT > 0) return;
  let best = null, br = 0.999;
  for (const o of units) if (o.alive && o.team === 0 && o !== u && dist(u, o) < 9 && o.hp / o.max < br) { br = o.hp / o.max; best = o; }
  if (!best) { u.healT = 0.3; return; }
  u.healT = u.healCd || 4; u.pose = 'attack'; u.poseT = 0.22;
  heal(best, best.max * 0.08); fxSpr(A.puff('#69f0ae'), 0.5, [best.x, (best.h || 1) * 0.7, best.z], 0.5);
}
const frontCompanion = u => u === mate || u === succ || u.ancientEffect === 'bearPouch' || u.ancientEffect === 'pinkOctopus';
const formation = new Map();
let partyTurn = 0, partyMoveTime = 0;
function planFormation(dt) {
  formation.clear();
  const heading = G.W.travelHeading, moving = !duel && G.W.partyMoving;
  if (moving) partyMoveTime += dt;
  else {
    if (partyMoveTime >= .08) partyTurn = (partyTurn + 1) % 4;
    partyMoveTime = 0;
  }
  const angle = moving ? Math.atan2(-heading.z, -heading.x) : 0;
  const core = [mate, succ, ancientCompanions.bearPouch.unit, ancientCompanions.pinkOctopus.unit];
  core.forEach((u, i) => {
    if (!u?.alive) return;
    const a = moving ? angle + [-.92, -.32, .32, .92][i] : (i + partyTurn) * Math.PI / 2 + Math.PI / 4;
    const r = moving ? 2.8 : 2.15;
    formation.set(u, { x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r });
  });
  const nearby = companions();
  const support = nearby.filter(u => !frontCompanion(u));
  support.forEach((u, i) => {
    const a = angle + Math.PI / 3 + i * Math.PI * 2 / Math.max(3, support.length);
    formation.set(u, { x: P.x + Math.cos(a) * 4.1, z: P.z + Math.sin(a) * 4.1 });
  });
  const summons = units.filter(u => u.alive && u.kind === 'summon' && !heavy(u) && u.type !== 'clone');
  summons.forEach((u, i) => {
    if (!nearby.length) {
      const slot = u.id % 12, a = slot * Math.PI / 6 + (slot % 2) * .26;
      const r = 2.3 + (slot % 3) * .75;
      formation.set(u, { x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r * .75 });
      return;
    }
    const ring = Math.floor(i / 16), count = Math.min(16, summons.length - ring * 16);
    const a = angle + (i % 16) * Math.PI * 2 / count + ring * .2, r = 6 + ring * 1.15;
    formation.set(u, { x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r });
  });
}

function formationTarget(u) {
  const point = formation.get(u) || P;
  if (duel) return { x: Math.max(ARENA.x0, Math.min(ARENA.x1, point.x)), z: Math.max(ARENA.z0, Math.min(ARENA.z1, point.z)) };
  if (u.fly || !G.W.blocked(point.x, point.z)) return point;
  return G.W.freeNear(point.x, point.z, 2) || point;
}

function followFormation(u, dt, point, teleportLimit) {
  if (dist(u, P) > teleportLimit && !duel && !G.W.blocked(point.x, point.z)) {
    u.x = point.x; u.z = point.z;
    u.followPath = null;
  }
  if (dist(u, point) <= .23) { u.moving = false; return; }
  const rate = dist(u, P) > 5 && G.W.inRidingTown(P.x, P.z) ? 1.9 : 1;
  u.followRetry = (u.followRetry || 0) - dt;
  if (u.followPath?.length && dist(u.followPath.at(-1), point) > 1.6) u.followPath = null;
  while (u.followPath?.length && dist(u, u.followPath[0]) < .43) u.followPath.shift();
  const waypoint = u.followPath?.[0] || point;
  const ahead = dist(u, point);
  u.moving = stepTo(u, waypoint.x, waypoint.z, dt * rate, .19);
  if (u.moving && dist(u, point) < ahead) return;
  if (!u.fly && !duel && u.followRetry <= 0) {
    u.followRetry = .65;
    u.followPath = G.W.findPath(u.x, u.z, point.x, point.z, .4);
  }
}

function followCompanion(u, dt) {
  followFormation(u, dt, formationTarget(u), 32);
}
// 夥伴：主角打誰就跟著打、主角被誰打就去打誰、怪物接近也會主動打；只在主角附近 D.MATE_RANGE 內移動
function mateAI(u, dt) {
  if (u.stun > 0) { u.stun -= dt; return; }
  u.t -= dt;
  const R_ = D.MATE_RANGE;
  let tg = null;
  if (P.tg && P.tg.alive && P.tg.team === 1 && dist(P, P.tg) < R_ + 2) tg = P.tg;
  else if (P.lastHitBy && P.lastHitBy.alive && dist(P, P.lastHitBy) < R_ + 2) tg = P.lastHitBy;
  else { const n = nearestFoe(u, 7); if (n && dist(P, n) < R_ + 2) tg = n; }
  u.tg = tg;
  if (!tg || dist(u,P) > R_) {
    followCompanion(u,dt);
    u.castT = (u.castT || 0) - dt; // 第 164 輪：外鄉陷阱的地雷／詭雷沒有敵人也自動放
    if (u.castT <= 0 && CB.wild()) { u.castT = 0.6; autoCast(u, G.GD.mateBar().filter(id => D.SKILLS[id].ai === 'trap')); }
    return;
  }
  if (tg && dist(u, tg) > u.range + rbx(u) + (tg.rad || 0)) u.moving = stepTo(u, tg.x, tg.z, dt, (u.range + rbx(u) + (tg.rad || 0)) * 0.85);
  else { u.moving = false; if (u.t <= 0) attack(u, tg); }
  u.castT = (u.castT || 0) - dt;
  if (u.castT <= 0) { u.castT = 0.6; autoCast(u, G.GD.mateBar()); } // 夥伴：只放自選的 3 個主動技能
}
function wander(u, dt) {
  if (!u.home) return;
  u.wt = (u.wt || 0) - dt;
  if (u.wt <= 0) { u.wt = 2 + R() * 3; const a = R() * Math.PI * 2; u.wx = u.home.x + Math.cos(a) * 3; u.wz = u.home.z + Math.sin(a) * 3; }
  u.moving = stepTo(u, u.wx, u.wz, dt * 0.4, 0.3);
}
// 主角（森林：自動靠近附近的怪；比武：完全自動）
function playerAI(dt) {
  if (downT > 0) { // 第 96 輪：倒地中：不能動、不會被打、不會攻擊
    downT -= dt; P.hp = 0; // 躺著的時候體力條保持 0
    if (downT <= 0 || !(G.TD && G.TD.active())) { downT = 0; P.peace = false; P.hp = P.max; if (G.TD && G.TD.active()) G.TD.playerUp(); }
    return;
  }
  P.t -= dt;
  if (P.stun > 0) { P.stun -= dt; return; }
  const p = G.W.pos(); if (!duel) { P.x = p.x; P.z = p.z; }
  if (G.CAR?.driving()) { P.tg = null; focus = null; return; } // 第 166 輪：開車不能攻擊、不放技能
  if (focus && (!focus.alive || focus.peace || dist(P, focus) > 16 || !see(P, focus))) focus = null;
  const reach = P.range + rbx(P) + 0.3, inReach = u => u && u.alive && dist(P, u) <= reach + (u.rad || 0);
  const tg = CB.hold && !duel ? (inReach(focus) ? focus : foes(P).filter(inReach).sort((a, b) => dist(P, a) - dist(P, b))[0] || null) // 第 94 輪：不要移動＝只打範圍內的
    : (focus && focus.alive) ? focus : nearestFoe(P, duel ? 99 : Math.max(8, P.range + rbx(P))); // 第 97 輪：跳跳刀射程（第 108 輪 13 → 9）
  P.tg = tg;
  const canAct = duel ? duel.phase === 'fight' : (manualT <= 0 && !G.W.walking());
  if (duel && duel.phase === 'fight' && tg) {
    const d = dist(P, tg);
    P.moving = d > P.range + (tg.rad || 0) ? stepTo(P, tg.x, tg.z, dt, (P.range + (tg.rad || 0)) * 0.85) : false;
    G.W.teleport(P.x, P.z);
  }
  if (tg && canAct && dist(P, tg) <= P.range + rbx(P) + 0.3 + (tg.rad || 0) && P.t <= 0) attack(P, tg);
  castT -= dt;
  if (canAct && castT <= 0 && (G.S.autoCast || duel) && (tg || P.hp < P.max * 0.65 || CB.wild())) { castT = 0.45; autoCast(); }
}
CB.wantMove = function (x, z) {
  if (duel || !P || manualT > 0 || CB.hold || G.CAR?.driving()) return null;
  const tg = P.tg; if (!tg || !tg.alive) return null;
  if (Math.hypot(tg.x - x, tg.z - z) <= P.range + rbx(P) + (tg.rad || 0)) return null;
  return { x: tg.x, z: tg.z };
};
CB.manual = () => { manualT = 0.3; focus = null; };
CB.pose = function () {
  if (!P) return null;
  if (duel) return { pose: P.hp <= 0 ? 'down' : P.poseT > 0 ? P.pose : null, moving: P.moving && P.poseT <= 0, faceL: P.face < 0 };
  if (downT > 0) return { pose: 'down', moving: false, faceL: P.face < 0 };
  if (P.poseT > 0) return { pose: P.pose === 'hurt' ? 'idle' : P.pose, face: P.face };
  return P.tg && dist(P, P.tg) < 3 ? { pose: null, face: P.face } : null;
};
// 點怪物
CB.pick = function (ray) {
  const list = units.filter(u => u.team === 1 && u.alive && (u.s || u.model) && !u.peace && see(P, u));
  const h = ray.intersectObjects(list.map(u => u.s || u.model), true)[0];
  if (h) {
    let object = h.object;
    while (object && !object.userData.unit) object = object.parent;
    if (object) { focus = object.userData.unit; manualT = 0; G.W.stop(); return true; }
  }
  // 點在怪物附近（螢幕距離）也算
  const cv = document.querySelector('#view canvas'), r = cv.getBoundingClientRect(), px_ = (ray._sx + 1) / 2 * r.width, py_ = (1 - ray._sy) / 2 * r.height;
  let best = null, bd = matchMedia('(pointer: coarse)').matches ? 46 : 26;
  for (const u of list) { const p = G.W.toScreen(u.x, (u.h || 1) * 0.6, u.z); const d = Math.hypot(p.x - px_, p.y - py_); if (d < bd) { bd = d; best = u; } }
  if (!best) return false;
  focus = best; manualT = 0; G.W.stop(); return true;
};
CB.pickAt = function (x, z) {
  let best = null, bd = matchMedia('(pointer: coarse)').matches ? 3 : 1.8; // 手機手指比較粗：範圍大一點
  for (const u of units) if (u.team === 1 && u.alive && !u.peace && see(P, u)) { const d = Math.hypot(u.x - x, u.z - z); if (d < bd) { bd = d; best = u; } }
  if (!best) return false; focus = best; manualT = 0; G.W.stop(); return true;
};

// ── 森林生怪 ─────────────────────────────────────────────────────────
// 第 26 輪：區域也看 x（沙丘、城市遺跡在村子左右兩邊）
function zoneAt(x, z) { return D.FOREST.zones.findIndex(q => z >= q.z0 && z < q.z1 && (q.x0 != null ? x >= q.x0 && x < q.x1 : Math.abs(x) <= 44)); }
function spawnMob(id, lv, x, z, boss, minion = false, options = {}) {
  const m = D.MOBS[id], sc = D.mobScale(lv), big = m.boss ? D.BOSS_SCALE : 1; // 第 37 輪：王的體型 ×2
  const u = mkUnit({ team: 1, kind: 'mob', mob: id, lv, x, z, home: { x, z }, max: Math.round(m.hp * sc.hp), hp: Math.round(m.hp * sc.hp), atk: m.atk * sc.atk, def: m.def * sc.def,
    cyber: !!m.cyber, spd: m.spd, range: m.range + (m.boss && m.range < 3 ? 0.8 : 0), gap: m.gap, ranged: m.ranged, poison: m.poison, chill: m.chill, blindHit: m.blindHit, dodge: m.dodge || 0, fly: m.fly, h: m.h * big, rad: m.rad ?? (m.boss ? 0.9 : 0),
    aggro: boss ? 12 : 8, crit: 5, art: (f, pose, time) => minion && !m.cyber ? A.summon(id, f) : A.mob(id, f, pose, time), boss, minion,
    thorns: m.thorns || 0, reflectAll: !!m.reflectAll, ...options });
  if (m.deckDrones) {
    u.deckDrones = Array.from({ length: m.deckDrones }, (_,i) =>
      G.W.spr(A.mob('cyberCarrierDrone',i%2),.78,x,z,u.h*.63));
  }
  return u;
}
function forestTick(dt) {
  const F = D.FOREST, zi = zoneAt(P.x, P.z);
  if (zi !== zone) { zone = zi; if (zi >= 0) { const q = F.zones[zi]; G.UI.toast((q.icon || '🌲') + ' ' + t(q.n) + `（Lv ${q.lv[0]}～${q.lv[1]}）`); } }
  // 太遠的怪收掉
  for (const u of units.slice()) if (u.kind === 'mob' && !u.td && ((!u.patrolDrive && dist(u, P) > 46) || (u.cyber && u.minionOf && !u.minionOf.alive))) {
    if (u.boss && u.alive && !u.escortRaid) bossT[u.mob] = 0;
    removeUnit(u);
  }
  for (const B of F.bosses) {
    bossT[B.id] = (bossT[B.id] || 0) - dt;
    if (bossT[B.id] > 0 || Math.hypot(P.x - B.x, P.z - B.z) >= 30 || units.some(u => u.boss && u.mob === B.id && !u.dg && !u.escortRaid)) continue;
    const at = B.cyber && G.W.blocked(B.x, B.z) ? G.W.freeNear(B.x, B.z, 8) : B;
    if (!at) continue;
    const b = spawnMob(B.id, bossLv(B), at.x, at.z, true);
    b.max = b.hp = Math.round(b.max * D.WORLD_BOSS_HP);
    bossUp(b);
    b.aggro = B.cyber ? 15 : 12;
    G.UI.toast(t('「{n}」出現了！', { n: t(D.MOBS[B.id].n) }));
    bossT[B.id] = 1e9;
  }
  // 第 73 輪：任務 Boss 住在隱藏場地裡，走近就出現（體力跟大世界王一樣 ×WORLD_BOSS_HP）
  const room = G.SC && G.SC.roomAt(P.x, P.z);
  for (const Q of D.QUEST_BOSSES) {
    bossT[Q.id] = (bossT[Q.id] || 0) - dt; if (room !== Q.room) continue;
    const [bx, bz] = Q.spawn || D.SECRET_SCENES.rooms[Q.room].bossSpawn, trigger = Q.trigger ?? 30;
    if (bossT[Q.id] <= 0 && Math.hypot(P.x - bx, P.z - bz) < trigger && !units.some(u => u.boss && u.mob === Q.id)) { const b = spawnMob(Q.id, bossLv(Q), bx, bz, true); b.max = b.hp = Math.round(b.max * D.WORLD_BOSS_HP * (Q.hpMult || 1)); b.atk *= Q.atkMult || 1; b.def *= Q.defMult || 1; bossUp(b); b.aggro = 14; G.UI.toast('⚠ ' + t('「{n}」出現了！', { n: t(D.MOBS[Q.id].n) })); bossT[Q.id] = 1e9; }
  }
    // 巫妖王：打起來之後會一直召喚殭屍和骷髏
  for (const u of units.slice()) {
    const sm = u.kind === 'mob' && u.alive && D.MOBS[u.mob].summon; if (!sm || !u.tg || has(u, 'silence') || (u.cyber && G.CY.safe(u.tg.x,u.tg.z))) continue; // 第 38 輪：沉默就叫不出來
    const mm = D.MOBS[u.mob], per = mm.sumN || 3, cap = mm.sumMax || 9; // 第 37 輪：死亡騎士一次叫 12 隻骷髏兵
    u.sumT = (u.sumT ?? mm.sumFirst ?? 2) - dt * (has(u, 'cdSlow') ? 0.5 : 1); if (u.sumT > 0) continue; u.sumT = mm.sumCd || 6;
    const n = units.filter(x => x.minionOf === u && x.alive).length;
    let count = 0;
    for (let i = 0; i < Math.min(per, cap - n); i++) {
      const a = per > 6 ? i / Math.min(per, 12) * Math.PI * 2 + Math.floor(i / 12) * 0.26 : R() * Math.PI * 2;
      const rr = per > 12 ? 4 + Math.floor(i / 12) * 1.8 : per > 6 ? 4.5 : 3;
      let x = u.x + Math.cos(a) * rr, z = u.z + Math.sin(a) * rr * .8;
      if (u.cyber && (G.W.blocked(x, z) || G.CY.safe(x, z))) {
        const p = G.W.freeNear(x, z, 5);
        if (p && !G.CY.safe(p.x,p.z)) { x = p.x; z = p.z; }
        else { x = u.x; z = u.z; }
      }
      const mi = spawnMob(sm[i % sm.length], Math.max(1, u.lv - 6), x, z, false, true);
      mi.minionOf = u; mi.aggro = 14;
      if (u.cyber) mi.tg = u.tg;
      if (u.escortRaid) { mi.escortRaid = u.escortRaid; mi.escortTarget = u.escortTarget; }
      count++;
    }
    if (count) {
      if (G.BOSS_ANIMATIONS[u.mob]?.[3].cast) u.summonPoseT = 0.45;
      float(u, mm.sumTxt ? t(mm.sumTxt, { n: count }) : per > 6 ? t('召喚骷髏兵 ×{n}！', { n: count }) : t('召喚亡者！'), '#80d8ff', true);
    }
  }
  bossSkills(dt);
  if (zi < 0) return;
  spawnT -= dt; if (spawnT > 0) return; spawnT = F.every;
  const dens = F.zones[zi].dens || 1; // 第 137 輪：凱莫堡隱藏迴廊怪物密度 ×6（同時上限、每次補的數量都 ×dens）
  let room_ = units.filter(u => u.kind === 'mob' && !u.escortRaid).length; if (room_ >= F.max * dens) return;
  for (let k = 0, made = 0; k < 8 * dens && made < dens && room_ < F.max * dens; k++) {
    const a = R() * Math.PI * 2, r = 12 + R() * 14, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
    const q = F.zones[zoneAt(x, z)]; if (!q || G.W.blocked(x, z) || (q.skip && q.skip(x, z)) || F.bosses.some(B => Math.hypot(x - B.x, z - B.z) < 10)) continue;
    const depth = q.depthZ ? (z - q.z0) / (q.z1 - q.z0) : q.zRev ? (q.z1 - z) / (q.z1 - q.z0) /* 第 101 輪：鸚鵡螺號越往裡面越強 */ : q.dx ? (Math.abs(x) - q.dx[0]) / (q.dx[1] - q.dx[0]) : q.x0 != null ? (Math.abs(x) - D.SIDE.x0) / (D.SIDE.x1 - D.SIDE.x0) : (z - q.z0) / (q.z1 - q.z0), lv = Math.round(q.lv[0] + (q.lv[1] - q.lv[0]) * Math.max(0, Math.min(1, depth + (R() - 0.5) * 0.3)));
    spawnMob(q.mobs[Math.floor(R() * q.mobs.length)], lv, x, z); made++; room_++;
  }
}

// 第 84 輪：王的特殊攻擊
//   axeSk 巨型石雕魔像：把石斧往遠方丟（拋物線、會轉），落地的地方先出現紅圈，落地後範圍內都會被砸到
//   mslSk 機械大蜘蛛：射飛彈（跟飛彈快遞一樣先升空再俯衝追蹤），落地小範圍爆炸
function warnRing(x, z, r) {
  const m = new T.Mesh(new T.RingGeometry(r * 0.82, r, 28), new T.MeshBasicMaterial({ color: 0xff3d00, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.07, z); G.W.scene.add(m); return m;
}
function bossPose(u, target) {
  face(u, target);
  u.pose = 'attack';
  u.poseT = Math.max(.36, A.bossAttackDuration(u.mob));
}
function clearSector(u) {
  const { mesh } = u.sectorCast;
  G.W.scene.remove(mesh);
  mesh.geometry.dispose();
  mesh.material.dispose();
  u.sectorCast = null;
}
function sectorTick(u, dt) {
  const windup = u.sectorCast;
  if (!windup) return false;
  windup.time -= dt;
  if (u.stun > 0 || u.leash || has(u,'silence')) { clearSector(u); return true; }
  if (windup.time > 0) return true;
  const { skill, x, z, angle } = windup;
  clearSector(u);
  bossPose(u, { x: x + Math.cos(angle), z: z + Math.sin(angle) });
  const cosine = Math.cos(skill.halfAngle);
  for (const f of foes(u)) {
    const dx = f.x - x, dz = f.z - z, d = Math.hypot(dx,dz);
    if (d <= skill.range && dx * Math.cos(angle) + dz * Math.sin(angle) >= d * cosine) hit(u, f, skill.mul, {});
  }
  for (const a of [-.65,0,.65].map(f => angle+f*skill.halfAngle)) {
    fxSpr(A.puff('#ff9368'), .68, [x+Math.cos(a)*skill.range*.62,.4,z+Math.sin(a)*skill.range*.62], .32);
  }
  return true;
}
function startSector(u, target, S) {
  const angle = Math.atan2(target.z - u.z, target.x - u.x);
  const mesh = new T.Mesh(
    new T.CircleGeometry(S.range, 32, -angle - S.halfAngle, 2 * S.halfAngle),
    new T.MeshBasicMaterial({ color: '#ef332a', opacity: .53, transparent: true, depthWrite: false, side: T.DoubleSide }),
  );
  mesh.name = 'boss-sector-' + u.mob;
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(u.x,.075,u.z);
  G.W.scene.add(mesh);
  u.sectorCast = { mesh, angle, x: u.x, z: u.z, skill: S, time: S.delay };
  u.moving = false;
  face(u, target);
  float(u,t(S.txt),'#ff837d',true);
}
function fireBossCannon(u, target, S) {
  const { x, z } = target;
  const ring = warnRing(x,z,S.r);
  ring.name = 'boss-cannon-' + u.mob;
  bossPose(u,target);
  float(u,t(S.txt),'#ffba88',true);
  const clearWarning = () => { G.W.scene.remove(ring); ring.geometry.dispose(); ring.material.dispose(); };
  lob(u,{ x,z },A.orb('#ffb468'),() => {
    clearWarning();
    if (!u.alive) return;
    for (let i=0;i<8;i++) {
      const angle=i*Math.PI/4;
      fxSpr(A.puff(i%2?'#ff824d':'#ffe0a3'),1,[x+Math.cos(angle)*S.r*.57,.45,z+Math.sin(angle)*S.r*.57],.48);
    }
    for (const f of foes(u)) if (Math.hypot(f.x-x,f.z-z)<S.r) hit(u,f,S.mul,{});
  },{ h:.72, arc:3.4, dur:.87, startY:u.h*.67, onCancel:clearWarning });
}
function bossSkills(dt) {
  for (const u of units) {
    if (u.kind !== 'mob' || !u.alive || sectorTick(u,dt) || !u.tg || u.stun > 0 || u.leash || has(u, 'silence')) continue;
    if (u.cyber && G.CY.safe(u.tg.x,u.tg.z)) continue;
    const mm = D.MOBS[u.mob], slow = has(u, 'cdSlow') ? 0.5 : 1;
    if (mm.sectorSk) {
      const S = mm.sectorSk;
      u.sectorT = (u.sectorT ?? S.first) - dt * slow;
      if (u.sectorT <= 0 && dist(u,u.tg) <= S.range) {
        u.sectorT = S.cd;
        startSector(u,u.tg,S);
        continue;
      }
    }
    if (mm.cannonSk) {
      const S = mm.cannonSk;
      u.cannonT = (u.cannonT ?? S.first) - dt * slow;
      if (u.cannonT <= 0 && dist(u,u.tg) < S.range) {
        u.cannonT = S.cd;
        fireBossCannon(u,u.tg,S);
        continue;
      }
    }
    if (mm.axeSk) {
      const S = mm.axeSk; u.axeT = (u.axeT ?? 3) - dt * slow;
      if (u.axeT <= 0) {
        const es = foes(u).filter(e => dist(u, e) < S.range);
        u.axeT = es.length ? S.cd : 1;
        if (es.length) {
          face(u, es[0]); u.pose = 'attack'; u.poseT = 0.6; float(u, t('飛斧！'), '#ffcc80', true);
          for (let i = 0; i < S.n; i++) {
            const e = es[i % es.length], a = R() * Math.PI * 2, off = i < es.length ? R() * 0.6 : 1.5 + R() * 3.5;
            const x = e.x + Math.cos(a) * off, z = e.z + Math.sin(a) * off * 0.8, ring = warnRing(x, z, S.r);
            lob(u, { x, z }, A.axe(), () => {
              G.W.scene.remove(ring); ring.geometry.dispose(); ring.material.dispose();
              for (let k = 0; k < 5; k++) fxSpr(A.puff(k % 2 ? '#d7ccc8' : '#bcaaa4'), 0.7, [x + (R() - 0.5) * S.r, 0.3 + R() * 0.5, z + (R() - 0.5) * S.r * 0.8], 0.45);
              if (!u.alive) return;
              for (const f of foes(u)) if (Math.hypot(f.x - x, f.z - z) < S.r + (f.rad || 0)) hit(u, f, S.mul, {});
            }, { h: 1.3, dur: 0.9 + i * 0.09, arc: 5 });
          }
        }
      }
    }
    if (mm.ringSk) { // 第 101 輪：紫龍蝦的巨螯重砸、遠古深海恐懼的蛇群撲咬：在目標腳下先出現紅圈，delay 秒後範圍內受傷
      const S = mm.ringSk; u.ringT = (u.ringT ?? 3) - dt * slow;
      if (u.ringT <= 0) {
        const es = foes(u).filter(e => dist(u, e) < 13);
        u.ringT = es.length ? S.cd : 1;
        if (es.length) {
          face(u, es[0]); u.pose = 'attack'; u.poseT = 0.5; float(u, t(S.txt), '#ff8a80', true);
          for (let i = 0; i < S.n; i++) {
            const e = es[i % es.length], a = R() * Math.PI * 2, off = i < es.length ? R() * 0.5 : 1.2 + R() * 3;
            const x = e.x + Math.cos(a) * off, z = e.z + Math.sin(a) * off * 0.8, ring = warnRing(x, z, S.r);
            setTimeout(() => {
              G.W.scene.remove(ring); ring.geometry.dispose(); ring.material.dispose();
              for (let k = 0; k < 4; k++) fxSpr(A.puff(k % 2 ? '#ff8a80' : '#b71c1c'), 0.7, [x + (R() - 0.5) * S.r, 0.3 + R() * 0.5, z + (R() - 0.5) * S.r * 0.8], 0.4);
              if (!u.alive) return;
              for (const f of foes(u)) if (f.alive && Math.hypot(f.x - x, f.z - z) < S.r + (f.rad || 0)) hit(u, f, S.mul, {});
            }, (S.delay + i * 0.08) * 1000);
          }
        }
      }
    }
    if (mm.gunSk) { // 第 132 輪：雙頭狼人的左輪槍：對射程內的目標連射 n 發
      const S = mm.gunSk; u.gunT = (u.gunT ?? S.first ?? 3) - dt * slow;
      if (u.gunT <= 0) {
        const e = u.tg && u.tg.alive && dist(u, u.tg) < S.range ? u.tg : foes(u).find(x => dist(u, x) < S.range);
        u.gunT = e ? S.cd : 1;
        if (e) {
          face(u, e); u.pose = 'attack'; u.poseT = u.cyber ? (A.bossAttackDuration(u.mob) || .38) : .5; float(u, t(S.txt), '#ffd54f', true);
          for (let i = 0; i < S.n; i++) setTimeout(() => {
            if (!u.alive || !e.alive) return;
            const y = u.cyber ? u.h * .51 : 1.6;
            const s = G.W.spr(A.orb('#ffd54f'), 0.35, u.x, u.z, y);
            projs.push({ s, u, tg: e, x: u.x, z: u.z, y, t: 0, dur: Math.max(0.1, dist(u, e) / 30), onHit: () => { if (e.alive) hit(u, e, S.mul, {}); } });
          }, i * 130);
        }
      }
    }
    if (mm.mslSk) {
      const S = mm.mslSk; u.mslT = (u.mslT ?? S.first ?? 2) - dt * slow;
      if (u.mslT <= 0) {
        const es = foes(u).filter(e => dist(u, e) < (S.range || 14));
        u.mslT = es.length ? S.cd : 1;
        if (es.length) { if (u.cyber) bossPose(u,es[0]); float(u, t('飛彈發射！'), '#ff8a65', true); for (let i = 0; i < S.n; i++) missile(u, es[i % es.length], 's_fat', i * 0.15, x => hit(u, x, S.mul, {}), S.r); }
      }
    }
  }
}
// ── 競技場劍術比武（即時）─────────────────────────────────────────────
function oppLook(o) { return { body: '#b0b6c3', trim: '#5f6675', ears: null, tail: null, plume: o.color, tabard: o.color, human: true, emblem: '#fff', shield: o.color }; }
CB.startDuel = function (idx) {
  const o = D.DUEL[idx]; if (!o || duel) return false;
  G.W.stop();
  for (const u of units.slice()) if (u.kind === 'mob') removeUnit(u);
  CB.clearZones();
  CB.refresh(); P.hp = P.max; P.st = []; P.cds = {}; P.shield = 0; P.stun = 0; P.x = -5; P.z = -22; P.face = 1;
  G.W.teleport(P.x, P.z);
  for (const u of units) if (u.owner || u === mate) { u.x = P.x - 1 - R(); u.z = P.z + (R() - 0.5) * 2; }
  if (mate) { mate.alive = true; mate.hp = mate.max; if (mate.s) mate.s.visible = true; if (mate.sh) mate.sh.visible = true; }
  const look = oppLook(o), frames = {};
  const art = (f, pose) => { const k = pose + f; return frames[k] || (frames[k] = A.flip(A.knight(look, f, pose))); };
  const u = mkUnit({ team: 1, kind: 'duelist', x: 5, z: -22, max: o.hp, hp: o.hp, atk: o.atk, def: o.def, spd: o.spd, crit: D.BASE_CRIT + o.skill * 10, dodge: o.skill * 10, blk: 5 + o.skill * 10, h: 2.6, sk: o.sk, art: f => art(f, 'idle'), face: -1 });
  u.knightArt = art;
  duel = { idx, o, u, clock: D.DUEL_TIME, phase: 'intro', pt: 0 };
  document.getElementById('labels').hidden = true;
  duelTop(t('{n} 對戰 {o}', { n: t('{n} 爵士', { n: G.S.name }), o: t(o.n) }) + '<br><small>' + t('雙方自動靠近開打！技能照技能列的順序自動施放，也可以自己按') + '</small>');
  G.UI.hud(); barKey = '';
  return true;
};
function duelTop(msg) {
  if (!duel) { topEl.hidden = true; return; }
  const o = duel.o, u = duel.u, bar = (f, op) => `<div class="hpb ${op ? 'op' : ''}"><i style="width:${Math.max(0, f.hp / f.max * 100)}%"></i><span>${Math.ceil(Math.max(0, f.hp))}/${f.max}</span></div>`;
  topEl.hidden = false;
  topEl.innerHTML = `<div class="jtopr"><div class="jside"><b>${t('{n} 爵士', { n: esc(G.S.name) })}</b>${bar(P)}</div><div class="jmid">${duel.phase === 'fight' ? Math.ceil(duel.clock) + 's' : 'VS'}</div><div class="jside r"><b>${t(o.n)}</b>${bar(u, true)}</div></div>` +
    (msg != null ? `<div class="cbmsg">${msg}</div>` : duel.msg ? `<div class="cbmsg">${duel.msg}</div>` : '') +
    (duel.phase === 'result' ? `<button class="btn big gold" data-cbend>${t('回到村莊')}</button>` : `<button class="btn sm ghost" data-cbquit>${t('棄權')}</button>`);
  if (msg != null) duel.msg = msg;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function duelTick(dt) {
  duel.pt += dt;
  if (duel.phase === 'intro' && duel.pt > 1.6) { duel.phase = 'fight'; duel.pt = 0; duel.msg = ''; }
  if (duel.phase === 'fight') {
    duel.clock -= dt;
    // 對手的技能
    const u = duel.u;
    if (u.alive && u.stun <= 0 && !has(u, 'silence')) for (const id of u.sk) {
      const s = D.ESK[id]; if ((u.cds[id] || 0) > 0 || R() > dt * (0.4 + duel.o.skill)) continue;
      if (s.heal && u.hp > u.max * 0.55) continue;
      if (s.hit && dist(u, P) > 2.2) continue;
      u.cds[id] = s.cd; float(u, '「' + t(s.n) + '」', '#ffcc80', true); u.pose = 'cast'; u.poseT = 0.35;
      if (s.hit) { const r = hit(u, P, s.hit, { melee: true }); if (s.stun && r && !r.miss) P.stun = Math.max(P.stun, s.stun); }
      if (s.heal) heal(u, u.max * s.heal);
      if (s.debuff) addSt(P, s.debuff[0], s.debuff[0] === 'weak' ? s.debuff[1] : s.debuff[1], s.dur);
      if (s.buff) addSt(u, 'aspdP', s.buff[1] * 100, s.dur);
      if (s.poison) addSt(P, 'poison', u.atk * s.poison, s.dur);
      break;
    }
    for (const k in u.cds) u.cds[k] = Math.max(0, u.cds[k] - dt * (has(u, 'cdSlow') ? 0.5 : 1));
    if (duel && duel.clock <= 0) duelEnd(null);
  }
  hudT -= dt; if (hudT <= 0 && duel) { hudT = 0.15; duelTop(); }
}
function duelEnd(win, quit) {
  if (!duel || duel.phase === 'result') return;
  const S = G.S, o = duel.o, idx = duel.idx, list = S.wins.duel;
  duel.phase = 'result';
  let h, xp;
  if (win) {
    const first = !list.includes(idx);
    S.gold += o.reward; S.stats.duel++; xp = D.XP.win[idx];
    if (first) list.push(idx);
    h = `<b class="big">🏆 ${t('勝利！')}</b><br>💰 +${o.reward}`;
    if (first && o.pet) { G.game.addPet(S, o.pet); h += `<br>🐾 ${t('{n} 被你的英姿感動，加入了隊伍！', { n: t(D.PETS[o.pet].n) })}`; }
    if (first && idx + 1 < D.DUEL.length) h += `<br>${t('解鎖下一位對手！')}`;
    if (G.FR) h += G.FR.arenaCup('duel');
  } else if (win === null) { xp = D.XP.draw; h = `<b class="big">${t('平手')}</b><br>${t('時間到，裁判宣布平手。')}`; }
  else { xp = quit ? 0 : D.XP.lose; S.gold += quit ? 0 : D.CONSOLATION; S.stats.lose++; h = `<b class="big bad">${quit ? t('棄權了') : t('輸了…')}</b>${quit ? '' : `<br>💰 +${D.CONSOLATION}（${t('安慰獎')}）`}<br>${t('回去把盔甲塞滿、點點技能再來！')}`; }
  if (xp) { const up = SK.gainXp(S, xp); h += `<br>⭐ EXP +${xp}`; if (up) h += `<br><b class="big">${t('升級！Lv {n}', { n: S.lv })}</b> ${t('技能點 +{n}', { n: up * D.SP_PER_LV })}`; }
  duelTop(h); G.game.save();
  if (quit) duelLeave();
}
function duelLeave() {
  if (!duel) return;
  if (duel.u) removeUnit(duel.u);
  duel = null; topEl.hidden = true; topEl.innerHTML = ''; CB.clearZones(); document.getElementById('labels').hidden = false;
  const d = D.PLACES.arena.door; G.W.teleport(d[0], d[1] + 1.2);
  for (const u of units) if (u.owner || u === mate) { u.x = d[0] - 1 - R(); u.z = d[1] + 1.8 + R(); }
  P.hp = P.max; P.st = []; P.shield = 0; P.stun = 0; P.pose = ''; P.poseT = 0;
  CB.refresh(); G.UI.hud(); G.game.save(); barKey = '';
}
CB.leaveDuel = duelLeave;
// 地牢用：生怪、清掉所有怪
CB.spawnMob = spawnMob;
// 第 90 輪：湖中女神防衛戰（js/tower-defense.js）用的戰鬥工具
function bolt(u, tg, col, onHit, size = 0.45, spd = 16) { const s = G.W.spr(A.orb(col), size, u.x, u.z, 1.1); projs.push({ s, u, tg, x: u.x, z: u.z, y: 1.1, t: 0, dur: Math.max(0.12, dist(u, tg) / spd), onHit }); }
CB.api = { radarB, attack, hit, damage, addSt, applyBad, missile, fxRing, fxSpr, float, foes, allies, dist, nearestFoe, mkUnit, removeUnit, autoCast, stepTo, heal, lob, warnRing, has, sv, atkOf, defOf, interval, face, bolt, giveShield, cast,
  tag: (id, fn) => { const t0 = dmgTag; dmgTag = id; try { return fn(); } finally { dmgTag = t0; } } };
// 第 48 輪：武道訓練場的大木頭人（數值套用某一層地牢王；外觀固定、不會死、不會打人）
CB.spawnDummy = function (mobId, lv, hpMul, x, z) {
  const m = D.MOBS[mobId], sc = D.mobScale(lv), hp = Math.round(m.hp * sc.hp * hpMul);
  return mkUnit({ team: 1, kind: 'mob', mob: mobId, lv, x, z, home: { x, z }, max: hp, hp, atk: 0, def: m.def * sc.def, spd: 0, range: 0, gap: 99, dodge: m.dodge || 0,
    h: 3.6, rad: 0.9, aggro: 0, crit: 0, art: () => A.dummy(), boss: true, thorns: m.thorns || 0, reflectAll: !!m.reflectAll, dummy: true, dg: true });
};
CB.clearMobs = () => { for (const u of units.slice()) if (u.kind === 'mob') { if (u.boss && u.alive && !u.dg && !u.escortRaid) bossT[u.mob] = 0; removeUnit(u); } focus = null; };
CB.focus = u => { focus = u; manualT = 0; };
CB.getFocus = () => focus;
// 第 50 輪：木頭人休戰（訓練場按開始前、按停止後）：大家放下目標、不能點、身上的毒和流血清掉
CB.peace = function (u, on) {
  if (!u) return; u.peace = !!on;
  if (!on) return;
  u.st = []; u.mslMk = null; if (focus === u) focus = null;
  for (const x of units) { if (x.tg === u) x.tg = null; if (x.revenge === u) x.revenge = null; if (x.lastHitBy === u) x.lastHitBy = null; if (x.dash && x.dash.tg === u) x.dash = null; }
  for (const arr of [missiles, projs, blades, lobs, mows, spears, traps]) { for (const o of arr) { if (o.s) G.W.unspr(o.s); o.onCancel?.(); } arr.length = 0; }
  CB.clearZones();
};
// 第 49 輪：回到乾淨狀態（武道訓練場進場、開始、改技能配置時用）：
//   主角＋夥伴的增益／負面狀態、護盾、冷卻、各種內部計時全部清掉；召喚物、複製體收掉；地上的魔法陣、飛行中的飛彈／飛劍／子彈／燃燒瓶清掉
CB.resetTeam = function () {
  for (const u of units.slice()) if (u.owner || u.type === 'clone') removeUnit(u);
  CB.clearZones();
  for (const arr of [missiles, projs, blades, lobs, mows, spears, traps]) { for (const o of arr) { if (o.s) G.W.unspr(o.s); o.onCancel?.(); } arr.length = 0; }
  CB.refresh();
  for (const u of [P, mate]) {
    if (!u) continue;
    u.st = []; u.shield = 0; u.shieldT = 0; u.cds = {}; u.stun = 0;
    u.invT = 0; u.nineT = 0; u.stopT = 0; u.bzT = 0; u.cstack = 0; u.cstackT = 0; u.mslT = 1; u.smT = 1.5; u.smTs = []; u.toxAcc = 0; u.bcAcc = 0; u.bcT = 3; u.boomT = 0;
    if (u === mate && !u.alive) { u.alive = true; u.reviveT = 0; if (u.s) u.s.visible = true; if (u.sh) u.sh.visible = true; }
    u.hp = u.max;
  }
};
CB.dropMinions = boss => { for (const u of units.slice()) if (u.minionOf === boss && u.alive) { float(u, '💨', '#e0e0e0'); removeUnit(u); } }; // 第 27 輪：地牢王倒下，小怪逃走

// ── 每格更新 ─────────────────────────────────────────────────────────
CB.tick = function (dt) {
  if (!P) return;
  G.CAR?.tick(dt); // 第 166 輪：戰鬥車（上下車、收夥伴）
  const drv = !!G.CAR?.driving();
  noSleepKinds = summonAuraCache = null;
  G.MC?.tick(dt);
  manualT -= dt;
  // 靈氣（每 0.25 秒算一次）
  auraT -= dt;
  if (auraT <= 0) {
    auraT = 0.25;
    const on = SK.activeAuras(G.S), mul = 1 + (ps.auraP || 0) / 100, ag = {};
    curses = [];
    // 第 37 輪：光環反轉＝輔助靈氣變成詛咒光環
    // 第 51 輪：力量／專注費洛蒙存成「誰放的 × 效果倍率」（roleAu 再照對象分開算）；清風費洛蒙的移速另外存 spd
    const addAu = (o, s, l, m) => {
      const v = s.v(l) * m, role = s.au === 'might' || s.au === 'conc';
      if (o.ps && o.ps.auraFlip && D.FLIP[s.au]) { curses.push([o, s.au, o.ps.auraFlip, m]); return; } // 第 60 輪：光環反轉（數值照光環反轉的等級，D.FLIP）
      if (role) { const k = s.au + ':' + (o === P ? 'P' : 'M'); ag[k] = (ag[k] || 0) + v; return; }
      ag[s.au] = (ag[s.au] || 0) + v;
      if (s.au === 'dodge' && s.jv) ag.spd = (ag.spd || 0) + s.jv(l) * m;
    };
    for (const id of on) addAu(P, D.SKILLS[id], lvOf(id), mul);
    if (mate && mate.alive) { const M = mate.M, mm = 1 + (mate.ps.auraP || 0) / 100; for (const id of SK.auras(M)) addAu(mate, D.SKILLS[id], SK.eff(M, id), mm); }
    // 第 38 輪：靈氣範圍 +25%；自己和夥伴的召喚物不管散多開都吃得到
    for (const u of units) u.aura = u.team === 0 && (u === P || u.owner || dist(u, P) < D.AURA_R || (mate && mate.alive && dist(u, mate) < D.AURA_R)) ? ag : {};
    for (const [o, au, l] of curses) {
      if (!o.alive) continue; const F = D.FLIP[au], V = k => D.sacV(F[k], l); actor = o;
      if (au === 'holy') { for (const x of allies(o)) if (x.owner || dist(o, x) < D.CURSE_R) addSt(x, 'defP', V('def'), 0.6); continue; }
      for (const e of foes(o)) if (dist(o, e) < D.CURSE_R + (e.rad || 0)) {
        if (au === 'regen') { e.prayBoom = { o, r: V('boomR'), k: V('boom') }; addSt(e, 'pray', 1, 0.6); }
        else if (au === 'aspdP') { addSt(e, 'poisX', V('pmul'), 0.6); if (!e.st.some(b => b.k === 'poison' && b.flip)) { addSt(e, 'poison', atkOf(o) * 0.1, 20, o); const b = e.st.filter(b => b.k === 'poison').pop(); if (b) b.flip = 1; } }
        else if (au === 'thorns') { addSt(e, 'brk', V('brk'), 0.6); addSt(e, 'bleedPop', V('pop'), 0.6); }
        else if (au === 'dodge') addSt(e, 'slow', V('slow') / 100, 0.6);
        else if (au === 'conc') { addSt(e, 'nocrit', 1, 0.6); addSt(e, 'silence', 1, 0.6); }
      }
    }
    actor = null;
    // 召喚獻祭／技能列變了 → 重算能力
    const sig = SK.bar(G.S).join() + '|' + (G.GD && mate ? G.GD.mateBar().join() : '');
    if (sig !== CB._barSig) { CB._barSig = sig; CB.refresh(); refreshSummons(); }
  }
  // 聖火靈氣
  holyT -= dt;
  if (holyT <= 0) {
    holyT = 1; if (P.aura.holy && !drv) for (const e of foes(P)) if (dist(P, e) < D.HOLY_R) hit(P, e, P.aura.holy / 100, { sure: true, noCrit: true, small: true });
    // 第 60 輪：光環反轉的每秒效果
    const tg0 = dmgTag; dmgTag = 'm_flip';
    for (const [o, au, l, m] of curses) {
      if (!o.alive || drv) continue; const F = D.FLIP[au], V = k => D.sacV(F[k], l); actor = o;
      if (au === 'holy') { for (const x of allies(o)) if (x.owner || dist(o, x) < D.CURSE_R) heal(x, x.max * V('hot') / 100, true); continue; }
      for (const e of foes(o)) if (e.alive && dist(o, e) < D.CURSE_R + (e.rad || 0)) {
        if (au === 'might') hit(o, e, V('dmg') / 100 * m, { sure: true, noCrit: true, small: true });
        else if (au === 'defP' && (e.boss || (e.mob && D.MOBS[e.mob] && D.MOBS[e.mob].boss))) hit(o, e, V('boss') / 100 * m, { sure: true, noCrit: true, small: true });
        else if (au === 'leech') { hit(o, e, V('dmg') / 100 * m, { sure: true, noCrit: true, small: true }); if (e.alive) addSt(e, 'bleed', atkOf(o) * 0.1, 10, o); }
      }
    }
    dmgTag = tg0;
    actor = null;
  }
  finalEffects(dt);
  // 各單位：狀態、回血、冷卻
  for (const u of units.slice()) {
    if (!u.alive) {
      if (u.dying != null) { u.dying -= dt; if (u.s) u.s.scale.y *= 0.9; if (u.dying <= 0) removeUnit(u); }
      continue;
    }
    u.hurtT += dt;
    if (u.truthT > 0) u.truthT -= dt;
    if (u.life != null && (u.life -= dt) <= 0) { u.hp = 0; die(u, null); continue; } // 人體煉成：時間到就死（會爆炸）
    { const cdk = has(u, 'cdSlow') ? 0.5 : 1; for (const k in u.cds) if (u.cds[k] > 0) u.cds[k] -= dt * cdk; } // 第 51 輪：比特幣煉成陣上冷卻變 2 倍
    for (const b of u.st) b.t -= dt;
    if (u.mslMk && u.mslMk.t > 0) u.mslMk.t -= dt;
    if (u.st.length) u.st = u.st.filter(b => b.t > 0);
    if (u.jacketShieldT > 0 && (u.jacketShieldT -= dt) <= 0) u.jacketShield = 0;
    if (u.shieldT > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0; }
    const pm = has(u, 'poisX') ? Math.max(1, sv(u, 'poisX')) : 1; // 第 60 輪：狂熱費洛蒙反轉：毒傷 ×2～5
    const dot = b => b.v * (b.k === 'poison' ? pm : 1) * (u.team === 1 && isFollower(b.by) ? 1 + sv(u, 'ageCurse') / 100 : 1);
    const dps = u.st.reduce((total, b) => b.k === 'poison' || b.k === 'bleed' ? total + dot(b) : total, 0);
    if (dps > 0 && u.dummy) { if (G.DJ) for (const b of u.st) if (b.k === 'poison' || b.k === 'bleed') G.DJ.onDmg(dot(b) * dt, b.by, b.tag, true, b.k); } // 第 50 輪：木頭人的毒、流血也算進 DPS（不會扣血）
    else if (dps > 0) { u.dotAcc = (u.dotAcc || 0) + dps * dt; if (u.dotAcc >= 1) { const v = Math.floor(u.dotAcc); u.dotAcc -= v; if (u === P && G.CAR?.driving()) G.CAR.hurt(v); else u.hp -= v; u.hurtT = 0; if (u.hp <= 0) { if (u === P && !duel) { u.hp = 1; } else { u.hp = 0; die(u); continue; } } } }
    let rg = u.noRegen ? 0 : u.regen + (u.syncRatio ? 0 : (u.aura.regen || 0)); // 第 38 輪：生死顛倒：每秒回血失效（村子裡照樣會回）
    if (u === P && !duel) { if (!CB.wild()) rg += D.TOWN_REGEN; else if (P.hurtT > 3 && !u.noRegen) rg += D.OOC_REGEN + (ps.ooc || 0); }
    if (rg > 0 && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * rg / 100 * dt);
    if (u.regenHp && !u.noRegen && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.regenHp * dt); // 軟體更新、印出全世界：每秒回幾點
    const hot = sv(u, 'hot'); if (hot > 0) heal(u, hot * dt, true);
    if (u.poseT > 0) { u.poseT -= dt; if (u.poseT <= 0) u.pose = ''; }
    if (u.flashT > 0) { u.flashT -= dt; if (u.flashT <= 0 && u.s) u.s.material.color.setRGB(1, 1, 1); }
  }
  bcTick(dt);
  const weili = ancientCompanions.metalLocket.unit;
  if (weili?.alive && !drv) autoMslTick(weili, dt);
  for (const u of [P, mate]) { if (!u || drv) continue; if (u.bzT > 0) u.bzT -= dt; if (u.boomT > 0) u.boomT -= dt; autoMslTick(u, dt); sacMslTick(u, dt); toxTick(u, dt); if (u.cstackT > 0) { u.cstackT -= dt; if (u.cstackT <= 0) u.cstack = 0; } if (u.nineT > 0) u.nineT -= dt; if (u.invT > 0) u.invT -= dt; if (u.stopT > 0) u.stopT -= dt; }
  if (mate && !mate.alive) { mate.reviveT -= dt; if (mate.reviveT <= 0) { mate.alive = true; mate.hp = mate.max; mate.st = []; mate.x = P.x - 1.2; mate.z = P.z + 0.6; if (mate.s) mate.s.visible = true; if (mate.sh) mate.sh.visible = true; float(mate, t('{n} 回來了！', { n: mate.name }), '#69f0ae'); } }
  if (P.mech && P.mech.regen && P.alive && !P.noRegen) P.hp = Math.min(P.max, P.hp + 2 * dt); // 特殊貓狗：每秒 +2 HP
  // AI
  if (!duel || duel.phase === 'fight') {
    playerAI(dt);
    planFormation(dt);
    for (const u of units.slice()) if (u !== P && u.alive) { if (u.stowed) { u.x = P.x; u.z = P.z; u.moving = false; continue; } (u === mate ? mateAI : unitAI)(u, dt); } // 第 166 輪：收進車裡的不動
  } else { const p = G.W.pos(); if (!duel) { P.x = p.x; P.z = p.z; } }
  if (duel) duelTick(dt); else forestTick(dt);
  missileTick(dt); bladeTick(dt); lobTick(dt); zoneTick(dt); mowTick(dt); spearTick(dt); trapTick(dt);
  for (const u of [P, mate]) if (u && !drv) { ghostTick(u, dt); droneTick(u, dt); slowTick(u); } // 第 97 輪：劍影、特價無人機、減速帶
  // 子彈
  for (const b of projs.slice()) {
    b.t += dt; const k = Math.min(1, b.t / b.dur);
    if (b.tg.alive) { b.tx = b.tg.x; b.tz = b.tg.z; }
    if (b.kind === 'dart') b.s.material.rotation += dt * 25;
    if (b.art) G.W.setSpr(b.s, b.art(Math.floor(b.t * 22)));
    b.s.position.set(b.x + ((b.tx ?? b.x) - b.x) * k, b.y + (b.kind === 'trap' ? Math.sin(k * Math.PI) - k * 0.6 : b.art ? -k * 0.55 : 0), b.z + ((b.tz ?? b.z) - b.z) * k);
    if (k >= 1) { G.W.unspr(b.s); projs.splice(projs.indexOf(b), 1); if (b.onHit) { if (b.u.alive) b.onHit(); continue; } if (b.tg.alive && b.u.alive !== false) { const r = hit(b.u, b.tg, 1, b.u === dragon ? { tag: 'dragonFlame' } : {}); if (r && !r.miss && b.u.kind === 'mob') mobFx(b.u, b.tg); if (r && !r.miss && b.u.type === 'bat' && b.tg.alive && R() * 100 < D.SUMMONS.bat.blind) { addSt(b.tg, 'blind', 30, 3, b.u); float(b.tg, t('致盲！'), '#fff59d'); } } }
  }
  // 夥伴至少相隔一公尺，外圈召喚物遇到夥伴時優先讓位。
  for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
    const a = units[i], b = units[j];
    if (!a.alive || !b.alive) continue;
    const allied = (a.team === 0 && b.team === 0);
    const ac = isCompanion(a), bc = isCompanion(b);
    const as = a.kind === 'summon', bs = b.kind === 'summon';
    const party = allied && ((ac && bc) || (ac && bs) || (bc && as));
    if (!party && (a.fly || b.fly)) continue;
    const min = (party ? (ac && bc ? 1.05 : 1.6) : a.owner && b.owner ? 1 : .7) + (a.rad || 0) + (b.rad || 0);
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
    if (d >= min || (!party && d < .01)) continue;
    const ma = a !== P && !heavy(a) && !(party && ac && bs && !heavy(b));
    const mb = b !== P && !heavy(b) && !(party && bc && as && !heavy(a));
    const x = d > .001 ? dx / d : Math.cos(a.id), z = d > .001 ? dz / d : Math.sin(a.id);
    const push = (min - d) * (party ? 1 : .5) / (ma && mb ? 2 : 1);
    if (ma) shove(a, -x * push, -z * push);
    if (mb) shove(b, x * push, z * push);
  }
  auraRings();
  draw(dt);
  hud(dt);
};
// 第 60 輪：主角／夥伴開著費洛蒙靈氣時，地上畫一圈淡淡的範圍（反轉後是紫色、範圍是詛咒光環）
const rings = new Map();
function ringMesh(col) {
  const g = new T.Group();
  const fill = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.12, depthWrite: false }));
  const edge = new T.Mesh(new T.RingGeometry(0.965, 1, 64), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, depthWrite: false }));
  for (const m of [fill, edge]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 1; g.add(m); }
  g.position.y = 0.04; G.W.scene.add(g); return g;
}
function auraRings() {
  const want = [];
  if (P && P.alive && SK.activeAuras(G.S).length) want.push([P, P.ps && P.ps.auraFlip]);
  if (mate && mate.alive && mate.M && SK.auras(mate.M).length) want.push([mate, mate.ps && mate.ps.auraFlip]);
  const keep = new Set();
  for (const u of [P, mate]) if (u && u.alive && u.ps && u.ps.mwSlowR) want.push([u, 'slow']); // 第 97 輪：減速帶
  for (const [u, flip] of want) {
    const k = (u === P ? 'P' : 'M') + (flip === 'slow' ? 's' : flip ? 'f' : ''); keep.add(k);
    let g = rings.get(k); if (!g) { g = ringMesh(flip === 'slow' ? 0x80d8ff : flip ? 0xb388ff : 0xffe082); rings.set(k, g); }
    const r = flip === 'slow' ? u.ps.mwSlowR : flip ? D.CURSE_R : D.AURA_R; g.scale.set(r, 1, r);
    g.position.x = u.x; g.position.z = u.z;
  }
  for (const [k, g] of rings) if (!keep.has(k)) { G.W.scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); rings.delete(k); }
}

// ── 畫面：sprite、血條、浮動數字 ─────────────────────────────────────
const flipCache = new WeakMap();
const flip = c => { if (!flipCache.has(c)) flipCache.set(c, A.flip(c)); return flipCache.get(c); };
function partyLayer(u, hasCompanions) {
  const role = frontCompanion(u) ? 3 : isCompanion(u) ? 2 : u.kind === 'summon' && hasCompanions ? 1 : 0;
  if (u.partyLayer === role || (!role && u.partyLayer == null)) return;
  u.partyLayer = role;
  const mat = u.s.material;
  // Transparent sprites share one render queue. Leave terrain depth tests enabled.
  u.s.renderOrder = role ? 20 + role : 0;
  mat.transparent = !!role;
  mat.depthWrite = !role;
  mat.opacity = role === 1 ? .3 : 1;
  mat.alphaTest = role === 1 ? .15 : .5;
  mat.needsUpdate = true;
  if (u.sh) u.sh.material.opacity = role === 1 ? .054 : .18;
}

function draw(dt) {
  const hasCompanions = companions().length > 0;
  for (const u of units) {
    if (u.model) {
      u.model.position.set(u.x, 0, u.z);
      u.model.rotation.y = u.yaw;
      u.model.rotation.x = !u.alive ? -.12 : u.pose === 'attack' ? -.045 : u.pose === 'hurt' ? .035 : 0;
      if (u.sh) u.sh.position.set(u.x, 0.03, u.z);
    }
    if (u === P || !u.s) continue;
    if (u.stowed) { u.s.visible = false; if (u.sh) u.sh.visible = false; continue; } // 第 166 輪：在車裡
    partyLayer(u, hasCompanions);
    u.ft += dt * (u.moving ? 7 : 2.5); const f = Math.floor(u.ft) % 2;
    let c;
    if (u.knightArt) c = u.knightArt(Math.floor(u.ft) % 4, !u.alive || u.hp <= 0 ? 'down' : u.pose === 'attack' || u.pose === 'cast' ? u.pose : u.moving ? 'walk' : 'idle');
    else if (u.kind === 'mob' && (G.BOSS_ANIMATIONS[u.mob] || bossAttackDuration(u))) {
      if (u.summonPoseT > 0) u.summonPoseT = Math.max(0, u.summonPoseT - dt);
      const pose = u.summonPoseT > 0 ? 'cast' : u.pose || (u.moving ? 'walk' : 'idle');
      const length = pose === 'attack' ? (bossAttackDuration(u) || 0.22) : pose === 'hurt' ? 0.18 : pose === 'cast' ? 0.45 : 0;
      const remaining = pose === 'cast' ? u.summonPoseT : u.poseT;
      c = u.art(Math.floor(u.ft), pose, length ? remaining / length : undefined);
    } else if (u.ancientEffect || u.tdKind === 'goddess' || u.tdKind === 'squad') {
      const pose = u.pose || (u.moving ? 'walk' : 'idle');
      const actionFrame = pose === 'attack' || pose === 'cast' || pose === 'hurt' ? Number(u.poseT < 0.12) : f;
      c = u.art(pose === 'attack' && u.ancientEffect === 'pinkOctopus' ? (actionFrame + (u.attackFrame || 0)) % 2 : actionFrame, pose);
    } else c = u.art(u.escortCity ? Math.floor(u.ft) % 4 : f, u.pose || (u.moving ? 'walk' : ''));
    if (u.knightArt) { if (u.face > 0) c = flip(c); } else if (u.face < 0) c = flip(c);
    if (u === mate) u.s.userData.h = u.h * (G.S.mate?.hat ? c.height / (G.S.mate.gender === 'f' ? 43 : 44) : 1);
    G.W.setSpr(u.s, c);
    const lunge = u.pose === 'attack' && !bossAttackDuration(u) ? 0.25 * u.face : 0;
    const lift = u === dragon ? 1.05 : 0.5;
    u.s.position.set(u.x + lunge, u.fly ? lift + Math.sin(u.ft * 2) * 0.15 : 0, u.z);
    if (u.deckDrones) {
      for (const [i, drone] of u.deckDrones.entries()) {
        const angle = u.ft * .48 + i * Math.PI * 2 / u.deckDrones.length;
        drone.position.set(u.x + Math.cos(angle) * 5.5,u.h * .58 + Math.sin(angle*2) * .65,u.z + Math.sin(angle) * 2.45);
        G.W.setSpr(drone,A.mob('cyberCarrierDrone',Math.floor(u.ft + i)%2));
      }
    }
    if (u.sh) u.sh.position.set(u.x, 0.03, u.z);
  }
  // 血條（DOM）
  if (G.NT && G.NT.fog) G.NT.fog(P, units, dt); // 第 106 輪：鸚鵡螺號：其他艙室變暗、裡面的怪藏起來
  const show = units.filter(u => u.alive && !u.stowed && see(P, u) && (u !== P || duel || P.hp < P.max || foes(P).length) && (u.team === 1 || u.owner || u === P || isCompanion(u) || u.tdBar));
  for (const u of show) {
    const p = G.W.toScreen(u.x, (u.h || 1.2) + (u === dragon ? 1.15 : u.fly ? 0.6 : 0.15), u.z);
    if (!u.bar) {
      u.bar = document.createElement('div'); u.bar.className = 'ubar ' + (u.team === 0 ? (u === P ? 'me' : 'ally') : u.boss || u.kind === 'duelist' ? 'boss' : '');
      u.bar.innerHTML = (u.kind === 'mob' ? (u.dummy ? `<b>🎯 ${t('大木頭人')}（Lv${u.lv} ${t(D.MOBS[u.mob].n)}）</b>` : `<b>${u.boss ? '👑 ' : ''}Lv${u.lv} ${t(D.MOBS[u.mob].n)}${u.upTier ? ' ⚡' + u.upTier : ''}</b>`) : u.syncRatio ? `<b>${u.name} · ${t('夥伴')}</b>` : u.tdBar ? `<b>${u.tdBar}</b>` : '') + '<i></i><em></em>';
      if (u.team === 1) { u.bar.classList.add('tap'); u.bar.addEventListener('pointerdown', e => { if (G.UI.busy() && !duel) return; e.stopPropagation(); e.preventDefault(); focus = u; manualT = 0; G.W.stop(); }); } // 點名字／血條也能選怪
      fxEl.appendChild(u.bar);
    }
    u.bar.style.display = p.ok ? '' : 'none';
    u.bar.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-100%)`;
    u.bar.querySelector('i').style.width = Math.max(0, u.hp / u.max * 100) + '%';
    u.bar.lastChild.style.width = shieldOf(u) > 0 ? Math.min(100, shieldOf(u) / u.max * 100) + '%' : '0';
    u.bar.classList.toggle('sel', u === focus);
    u.bar.classList.toggle('party-front', frontCompanion(u));
    u.bar.classList.toggle('party-summon', u.partyLayer === 1);
    u.bar.classList.toggle('bone-mark', has(u, 'boneBurst'));
  }
  for (const u of units) if (u.bar && !show.includes(u)) { u.bar.remove(); u.bar = null; }
  // 浮動數字
  for (const f of floats.slice()) {
    f.t -= dt; f.y += dt * 0.9;
    const p = G.W.toScreen(f.x, f.y, f.z);
    f.el.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`; f.el.style.opacity = Math.min(1, f.t * 2);
    if (f.t <= 0) { f.el.remove(); floats.splice(floats.indexOf(f), 1); }
  }
}
const floats = [];
function float(u, txt, col, big) {
  if (!fxEl) return;
  if (floats.length > 40) { const o = floats.shift(); o.el.remove(); }
  const el = document.createElement('div'); el.className = 'cbf' + (big ? ' big' : ''); el.textContent = txt; el.style.color = col; fxEl.appendChild(el);
  const n = floats.filter(f => Math.abs(f.x - u.x) < 0.8 && Math.abs(f.z - u.z) < 0.8 && f.t > 0.7).length;
  floats.push({ el, x: u.x + (n % 2 ? 0.4 : -0.1), y: (u.h || 1.2) + 0.5 + n * 0.35, z: u.z, t: 1.1 });
}
function fxRing(u, col) { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; floats.push({ el: Object.assign(document.createElement('div'), { className: 'cbf', textContent: '✦' }), x: u.x + Math.cos(a) * 1.6, y: 0.8, z: u.z + Math.sin(a) * 1.2, t: 0.6 }); const f = floats[floats.length - 1]; f.el.style.color = col; fxEl.appendChild(f.el); } }

// 技能列（下方）：森林裡、比武時出現
function hud(dt) {
  const S = G.S, inF = CB.wild(), vis = !!duel || inF || foes(P).length > 0;
  const busy = G.UI.busy() && !duel;
  barEl.hidden = !vis || busy;
  if (barEl.hidden) return;
  if (G.CAR?.driving()) { // 第 166 輪：開車時技能列只有「換車」「下車」，HP 條顯示車子
    if (barKey !== 'car') {
      barKey = 'car';
      barEl.innerHTML = `<div class="skrow"><div class="sks"><button class="skb" data-carswap><span>🚗</span><b>${t('換車')}</b></button><button class="skb" data-carexit><span>🚪</span><b>${t('下車')}</b></button></div></div>
        <div class="cbme"><div class="hpb me"><i></i><em></em><span></span></div></div>`;
    }
    const hb = barEl.querySelector('.hpb.me');
    hb.querySelector('i').style.width = (G.CAR.hp() / G.CAR.max() * 100) + '%'; hb.querySelector('em').style.width = '0';
    hb.querySelector('span').textContent = `🚗 ${Math.ceil(G.CAR.hp())}/${G.CAR.max()}`;
    return;
  }
  const slots = SK.slots(S), live = SK.bar(S), on = SK.activeAuras(S);
  const holdOk = !!(G.TD && G.TD.active()); if (!holdOk) CB.hold = false; // 第 94 輪：「不要移動」只在守女神時出現
  const key = slots.join() + '|' + live.join() + '|' + on.join() + S.autoCast + !!duel + holdOk + !!CB.hold;
  if (key !== barKey) {
    barKey = key;
    const btns = slots.map((id, i) => {
      if (!id || !live.includes(id)) return '';
      const s = D.SKILLS[id];
      if (s.type === 'aura') return `<button class="skb aura t-${s.tree} ${on.includes(id) ? 'on' : 'off'}" data-aura="${id}"><span>${G.skillIcon(s)}</span><b>${t(s.n)}</b><small>${i + 1}</small><em>${on.includes(id) ? '' : '—'}</em></button>`;
      return `<button class="skb t-${s.tree}" data-cast="${id}"><i></i><span>${G.skillIcon(s)}</span><b>${t(s.n)}</b><small>${i + 1}</small><em></em></button>`;
    }).join('');
    const au = '';
    // 上面一排：6 個技能＋右邊自動開關；最下面：HP
    barEl.innerHTML = `<div class="skrow"><div class="sks">${btns || `<span class="dim small">${t('還沒學會主動技能：到 📜 技能樹學，再到「騎士 → 技能列」排順序')}</span>`}</div>
      ${duel ? '<span class="autotag">🤖 ' + t('自動') + '</span>' : `<button class="autob ${S.autoCast ? 'on' : ''}" data-cbauto>🤖<small>${S.autoCast ? t('自動') : t('手動')}</small></button>`}${holdOk ? `<button class="autob hold ${CB.hold ? 'on' : ''}" data-cbhold>🧍<small>${t('不要移動')}</small></button>` : ''}</div>${au}
      <div class="cbme"><div class="hpb me"><i></i><em></em><span></span></div></div>`;
  }
  hudT -= dt;
  const hb = barEl.querySelector('.hpb.me');
  hb.querySelector('i').style.width = (P.hp / P.max * 100) + '%';
  hb.querySelector('em').style.width = P.shield > 0 ? Math.min(100, P.shield / P.max * 100) + '%' : '0';
  hb.querySelector('span').textContent = `❤ ${Math.ceil(P.hp)}/${P.max}`;
  barEl.querySelectorAll('[data-cast]').forEach(b => {
    const id = b.dataset.cast, cd = P.cds[id] || 0;
    b.classList.toggle('cd', cd > 0); b.querySelector('i').style.height = (cd / D.SKILLS[id].cd * 100) + '%'; b.querySelector('em').textContent = cd > 0 ? Math.ceil(cd) : '';
  });
  if (hudT <= 0 && !duel) { hudT = 0.5; G.UI.hud(); }
}
})();
