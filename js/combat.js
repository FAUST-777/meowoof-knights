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
let fxEl, barEl, topEl, spawnT = 1, bossT = 0, zone = -1, manualT = 0, focus = null, auraT = 0, holyT = 0, castT = 0, hudT = 0, barKey = '';
const ARENA = { x0: -12, x1: 12, z0: -25.8, z1: -18.5 };

// ── 小工具 ───────────────────────────────────────────────────────────
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const sv = (u, k) => { let s = 0; for (const b of u.st) if (b.k === k) s += b.v; return s; };
const has = (u, k) => u.st.some(b => b.k === k);
function addSt(u, k, v, dur) {
  if (k === 'poison') { const ps_ = u.st.filter(b => b.k === 'poison'); if (ps_.length >= D.POISON_MAX) u.st.splice(u.st.indexOf(ps_[0]), 1); u.st.push({ k, v, t: dur }); return; }
  const old = u.st.find(b => b.k === k);
  if (old) { old.v = Math.max(old.v, v); old.t = Math.max(old.t, dur); } else u.st.push({ k, v, t: dur });
}
const foes = u => units.filter(o => o.alive && o.team !== u.team);
const allies = u => units.filter(o => o.alive && o.team === u.team);
function nearestFoe(u, r, from) { from = from || u; let best = null, bd = r; for (const o of foes(u)) { const d = dist(from, o); if (d < bd) { bd = d; best = o; } } return best; }
const lvOf = id => SK.eff(G.S, id);
const sv2 = (id, l) => (D.SKILLS[id].d ? D.SKILLS[id].d(l) : 0);

// ── 單位 ─────────────────────────────────────────────────────────────
function mkUnit(o) {
  const u = Object.assign({ id: ++uid, team: 1, x: 0, z: 0, hp: 1, max: 1, atk: 1, def: 0, crit: D.BASE_CRIT, critDmg: 0, dodge: 0, aspd: 0, thorns: 0, leech: 0, regen: 0, blk: 0,
    range: D.MELEE, spd: 4, gap: D.ATK_GAP, t: 0.6 + R() * 0.5, st: [], cds: {}, pose: '', poseT: 0, face: 1, f: 0, ft: R(), alive: true, hurtT: 99, stun: 0, shield: 0, shieldT: 0, aura: {}, h: 1.2 }, o);
  if (u.art) {
    u.s = G.W.spr(u.art(0), u.h, u.x, u.z, u.fly ? 0.6 : 0); u.s.userData.unit = u;
    u.sh = G.W.shadow(u.x, u.z, Math.max(0.3, u.h * 0.28));
  }
  units.push(u); return u;
}
function removeUnit(u) {
  u.alive = false; const i = units.indexOf(u); if (i >= 0) units.splice(i, 1);
  G.W.unspr(u.s); G.W.unshadow(u.sh); if (u.bar) u.bar.remove(); u.s = null;
  if (focus === u) focus = null;
}
// 主角：數值從盔甲＋技能算
CB.refresh = function () {
  if (!P) return;
  const S = G.S, st = K.stats(S), ratio = P.max ? P.hp / P.max : 1;
  st0 = st; ps = st.ps;
  Object.assign(P, { max: st.hp, atk: st.atk, def: st.def, crit: st.crit, critDmg: st.critDmg, dodge: st.dodge, aspd: st.aspd, thorns: st.thorns, leech: st.leech, regen: st.regen, blk: st.blk });
  P.hp = Math.max(1, Math.min(P.max, Math.round(P.max * ratio)));
};
CB.init = function () {
  fxEl = document.getElementById('cbfx'); barEl = document.getElementById('cbbar'); topEl = document.getElementById('cbtop');
  P = mkUnit({ team: 0, kind: 'player', h: 2.6, spd: 6 });
  CB.refresh(); P.hp = P.max;
  barEl.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (b.dataset.cast) cast(b.dataset.cast, true);
    if (b.dataset.cbauto != null) { G.S.autoCast = !G.S.autoCast; barKey = ''; G.UI.toast(G.S.autoCast ? t('🤖 自動施放：開') : t('🤖 自動施放：關（自己按技能）')); G.game.save(); }
    if (b.dataset.aura) G.UI.toast(SK.activeAuras(G.S).includes(b.dataset.aura) ? t('「{n}」靈氣開著（放在技能列就會一直開著）', { n: t(D.SKILLS[b.dataset.aura].n) }) : t('靈氣同時只能 {n} 個有效：技能列裡前面的優先', { n: SK.auraMax(G.S) }));
  });
  topEl.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); if (b.dataset.cbquit != null) duelEnd(false, true); if (b.dataset.cbend != null) duelLeave(); });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || (G.UI.busy() && !duel)) return;
    const n = +e.key; if (n >= 1 && n <= D.BAR_MAX) { const id = SK.slots(G.S)[n - 1]; if (id && SK.eff(G.S, id) && D.SKILLS[id].type === 'active') cast(id, true); }
    if (duel && duel.phase === 'result' && (e.key === 'Enter' || e.code === 'Space')) { e.preventDefault(); duelLeave(); }
  });
};
CB.player = () => P;
CB.duel = () => !!duel;
CB.ctrl = () => !!duel;
CB.units = units;

// ── 數值（含狀態、靈氣）──────────────────────────────────────────────
function atkOf(u) {
  let m = 1 + (sv(u, 'atkP') + (u.aura.atkP || 0)) / 100;
  if (u === P && ps.rageAtk && P.hp < P.max * 0.5) m *= 1 + ps.rageAtk / 100;
  if (u === P && P.cstack) m *= 1 + P.cstack * ps.critStack / 100;
  if (u.owner) m *= 1 + sv(u.owner, 'sumAtk') / 100;
  return u.atk * m * (1 - Math.min(0.8, sv(u, 'weak')));
}
const defOf = u => u.def * (1 + (u.aura.defP || 0) / 100) * (1 - Math.min(0.8, sv(u, 'brk') / 100));
const critOf = u => u.crit + sv(u, 'critP') + (u.aura.crit || 0);
const critDmgOf = u => u.critDmg + sv(u, 'critDmgP') + (u.aura.crit || 0) * 3;
function aspdOf(u) {
  let a = u.aspd + sv(u, 'aspdP') + (u.aura.aspdP || 0);
  if (u === P && ps.frenzy) a += ps.frenzy * Math.floor((1 - P.hp / P.max) * 10);
  return a - sv(u, 'slow') * 100;
}
const interval = u => u.gap / Math.max(0.3, 1 + aspdOf(u) / 100);
const dodgeOf = u => Math.min(60, u.dodge + sv(u, 'dodgeP') + (u.aura.dodge || 0));
const thornsOf = u => (u.thorns + sv(u, 'thornsP') + (u.aura.thorns || 0)) * (has(u, 'fort') ? 3 : 1);
const leechOf = u => u.leech + sv(u, 'leechP') + (u.aura.leech || 0);
function drOf(u) { let d = sv(u, 'dr'); if (u === P && ps.lowDr && P.hp < P.max * 0.4) d += ps.lowDr; return Math.min(80, d); }
const takenMul = u => 1 + (sv(u, 'mark') + sv(u, 'vuln') + (u === P ? ps.risk || 0 : 0)) / 100;
CB.speedMul = () => 1 + ((P && P.aura.dodge) || 0) / 100;

// ── 傷害 ─────────────────────────────────────────────────────────────
function hit(a, d, mul = 1, opt = {}) {
  if (!d || !d.alive) return null;
  if (!opt.sure && R() * 100 < dodgeOf(d) + sv(a, 'blind')) { float(d, t('閃避！'), '#e0e0e0'); return { miss: true, dmg: 0 }; }
  let dmg = atkOf(a) * mul * (0.9 + R() * 0.2) * 100 / (100 + defOf(d));
  const crit = !opt.noCrit && (opt.crit || has(a, 'allcrit') || R() * 100 < critOf(a));
  if (crit) dmg *= (D.CRIT_MUL + critDmgOf(a) / 100) * (opt.critMul || 1);
  let blk = false;
  if (d.blk && !opt.dot && R() * 100 < d.blk) { dmg *= 0.3; blk = true; }
  dmg *= takenMul(d) * (1 - drOf(d) / 100);
  dmg = Math.max(1, Math.round(dmg));
  const done = damage(d, dmg, a, { crit, blk, small: opt.small });
  if (a === P) {
    if (crit && ps.critStack) { P.cstack = Math.min(5, (P.cstack || 0) + 1); P.cstackT = 3; }
    if (crit && ps.critLeech) heal(P, done * ps.critLeech / 100, true);
  }
  const lc = leechOf(a); if (lc > 0 && a.alive) heal(a, done * lc / 100, true);
  if (a.owner && ps.summonLeech && P.alive) heal(P, done * ps.summonLeech / 100, true);
  // 反彈（只反彈近戰）
  if (opt.melee && a.alive && d.alive !== undefined) {
    const th = thornsOf(d);
    if (th > 0) {
      const v = Math.max(1, Math.round(done * th / 100));
      damage(a, v, d, { thorn: true });
      if (d === P && ps.thornStun && R() * 100 < ps.thornStun) a.stun = Math.max(a.stun, 1);
    }
  }
  return { dmg: done, crit };
}
function damage(u, dmg, src, info = {}) {
  if (!u.alive) return 0;
  if (u.shield > 0) { const a = Math.min(u.shield, dmg); u.shield -= a; dmg -= a; if (a && !info.small) float(u, '🛡' + Math.round(a), '#b3e5fc'); }
  u.hp -= dmg; u.hurtT = 0;
  if (dmg > 0 && u.pose !== 'attack' && u.pose !== 'cast') { u.pose = 'hurt'; u.poseT = 0.18; }
  if (u.s && dmg > 0) { u.s.material.color.setRGB(1, 0.55, 0.55); u.flashT = 0.12; }
  if (dmg > 0 && !info.small) float(u, (info.thorn ? '🌵' : '') + (info.crit ? t('暴擊！') : '') + (info.blk ? t('格擋') + ' ' : '') + '-' + Math.round(dmg),
    u.team === 0 ? '#ff8a80' : info.thorn ? '#ce93d8' : info.crit ? '#ffeb3b' : '#ffffff', info.crit);
  if (u === P && u.hp > 0) {
    if (ps.stopLoss && u.hp < u.max * 0.3 && !(P.stopT > 0)) { P.stopT = 40; giveShield(P, P.max * ps.stopLoss / 100, 8); float(P, t('停損！'), '#80deea', true); }
  }
  if (u.hp <= 0) {
    if (u === P && ps.nine && !(P.nineT > 0)) { P.nineT = 90; u.hp = 1; heal(P, P.max * ps.nine / 100); float(P, t('九命！'), '#ffd54f', true); return dmg; }
    u.hp = 0; die(u, src);
  }
  return dmg;
}
function heal(u, v, quiet) {
  if (!u.alive || v <= 0) return;
  if (u === P) v *= 1 + (ps.healP || 0) / 100;
  const before = u.hp; u.hp = Math.min(u.max, u.hp + v);
  const got = u.hp - before; if (!quiet && got >= 1) float(u, '+' + Math.round(got), '#69f0ae');
}
function giveShield(u, v, dur) { u.shield = Math.max(u.shield, Math.round(v)); u.shieldT = dur; }

function die(u, src) {
  u.alive = false;
  if (u === P) { u.alive = true; playerDown(); return; }
  if (u.kind === 'duelist') { u.pose = 'down'; duelEnd(true); return; }
  if (u.kind === 'mob') reward(u);
  u.dying = 0.45;
}
function reward(u) {
  const S = G.S, m = D.MOBS[u.mob], xp = D.mobXp(u.lv, m), gold = D.mobGold(u.lv, m);
  S.gold += gold; S.stats.kill++;
  float(u, '💰+' + gold + '  ⭐+' + xp, '#ffe082');
  const up = SK.gainXp(S, xp);
  if (up) { G.UI.toast(t('升級！Lv {n}', { n: S.lv }) + '　' + t('技能點 +{n}', { n: up * D.SP_PER_LV })); P.hp = P.max; CB.refresh(); }
  if (m.boss) { bossT = D.FOREST.boss.respawn; G.UI.toast(t('打倒了「{n}」！', { n: t(m.n) })); }
  if (R() < (m.rescue != null ? m.rescue : D.RESCUE)) rescue(u, m);
  hudT = 0;
}
// 救出被抓走的貓狗
function rescue(u, m) {
  const S = G.S, deep = m.boss ? 9 : zone;
  const cap = deep >= 2 ? 999 : deep >= 1 ? 170 : 110;
  const pool = D.PET_ORDER.filter(sp => D.PETS[sp].price <= cap);
  const sp = pool[Math.floor(R() * pool.length)];
  G.game.addPet(S, sp); S.stats.rescue++;
  float(u, '🐾 ' + t('救出了 {n}！', { n: t(D.PETS[sp].n) }), '#ffab91', true);
  G.UI.toast(t('🐾 救出了被抓走的 {n}！牠加入了隊伍', { n: t(D.PETS[sp].n) }));
  G.game.save();
}
function playerDown() {
  if (duel) { P.hp = 0; P.pose = 'down'; duelEnd(false); return; }
  G.UI.toast(t('你倒下了……貓狗們合力把你拖回家'));
  for (const u of units.slice()) if (u.owner) removeUnit(u);
  for (const u of units) if (u.kind === 'mob') { u.tg = null; u.hp = u.max; }
  const S = G.S, h = D.PLACES.house;
  if (S.house) G.W.teleport(h.door[0], h.door[1] + 0.6); else G.W.teleport(0, 6);
  P.hp = P.max; P.st = []; P.shield = 0; focus = null;
}

// ── 召喚 ─────────────────────────────────────────────────────────────
// 召喚物全部永久（直到被打倒）；每種有上限，全部加起來最多 D.SUMMON_CAP 隻
function summonCount(type) { return units.filter(u => u.owner === P && (!type || u.type === type) && u.alive).length; }
function summon(type, n, pct) {
  const Sm = D.SUMMONS[type], sp = 1 + (ps.summonP || 0) / 100;
  n = Math.min(n, D.SUMMON_CAP - summonCount());
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, x = P.x + Math.cos(a) * 1.4, z = P.z + Math.sin(a) * 1.4;
    const v = uid;
    mkUnit({ team: 0, kind: 'summon', type, owner: P, x, z, atk: st0.atk * pct / 100 * sp, def: st0.def * Sm.def, max: Math.round(st0.hp * Sm.hp * sp), hp: Math.round(st0.hp * Sm.hp * sp),
      range: Sm.range, spd: Sm.spd, gap: Sm.gap, ranged: Sm.ranged, fly: Sm.fly, h: Sm.h, crit: D.BASE_CRIT, art: f => A.summon(type, f, v) });
  }
}
function summonMax(id) { const l = lvOf(id); return l ? sv2(id, l) + (/^n_/.test(id) ? ps.summonMax || 0 : 0) : 0; }

// ── 技能 ─────────────────────────────────────────────────────────────
function cast(id, manual) {
  const S = G.S, s = D.SKILLS[id], l = lvOf(id);
  if (!s || !l || !P.alive || s.type !== 'active') return false;
  if (duel && duel.phase !== 'fight') return false;
  if ((P.cds[id] || 0) > 0) { if (manual) G.UI.toast(t('{n} 冷卻中（{s} 秒）', { n: t(s.n), s: Math.ceil(P.cds[id]) })); return false; }
  if (P.stun > 0) return false;
  const v = s.v(l), d = sv2(id, l), tg = (focus && focus.alive && dist(P, focus) < 7) ? focus : nearestFoe(P, 7);
  const around = r => foes(P).filter(e => dist(P, e) <= r);
  const no = msg => { if (manual) G.UI.toast(msg); return false; };
  if (s.ai === 'atk' && !tg) return no(t('附近沒有敵人'));
  if (s.ai === 'aoe' && !around(4.5).length) return no(t('附近沒有敵人'));
  switch (id) {
    case 'f_puff': addSt(P, 'dr', v, d); break;
    case 'f_taunt': for (const e of around(6)) addSt(e, 'taunt', 1, 4); addSt(P, 'thornsP', v, d); break;
    case 'f_lick': heal(P, P.max * v / 100); break;
    case 'f_ult': addSt(P, 'dr', v, d); addSt(P, 'fort', 1, d); for (const e of around(8)) addSt(e, 'taunt', 1, d); fxRing(P, '#ffd54f'); break;
    case 'w_short': addSt(tg, 'mark', v, d); float(tg, t('放空！'), '#ef9a9a'); break;
    case 'w_allin': if (R() < 0.5) { face(P, tg); hit(P, tg, v / 100, { crit: true }); float(P, t('梭哈成功！'), '#ffeb3b', true); } else { P.hp = Math.max(1, P.hp - P.max * 0.08); float(P, t('賠光了…'), '#ff8a80', true); } break;
    case 'w_pump': addSt(P, 'critP', v, d); addSt(P, 'aspdP', v, d); break;
    case 'w_margin': P.hp = Math.max(1, P.hp - P.max * 0.1); face(P, tg); hit(P, tg, v / 100, { critMul: 1.5 }); break;
    case 'w_ult': addSt(P, 'allcrit', 1, d); addSt(P, 'critDmgP', v, d); addSt(P, 'vuln', 30, d); fxRing(P, '#212121'); break;
    case 's_belly': for (const u of allies(P)) if (dist(P, u) < 7) heal(u, u.max * v / 100); break;
    case 's_stretch': addSt(P, 'atkP', v, d); addSt(P, 'aspdP', v / 2, d); break;
    case 's_nap': addSt(P, 'hot', P.max * v / 100 / d, d); addSt(P, 'dr', 30, d); break;
    case 's_quilt': giveShield(P, P.max * v / 100, 8); break;
    case 's_ult': addSt(P, 'hot', P.max * 0.05, d); for (const u of allies(P)) if (dist(P, u) < 9) addSt(u, 'atkP', v, d); for (const e of around(7)) addSt(e, 'blind', 40, d); fxRing(P, '#fff176'); break;
    case 'v_bite': { face(P, tg); const r = hit(P, tg, v / 100); if (r && r.dmg) heal(P, r.dmg * 0.5); break; }
    case 'v_bat': { const n = summonMax(id) - summonCount('bat'); if (n <= 0) return no(t('{n} 數量已經滿了', { n: t(s.n) })); summon('bat', n, v); break; }
    case 'v_price': P.hp = Math.max(1, P.hp - P.max * 0.1); addSt(P, 'atkP', v, d); addSt(P, 'leechP', 10, d); break;
    case 'v_wolf': { const n = summonMax(id) - summonCount('wolf'); if (n <= 0) return no(t('{n} 數量已經滿了', { n: t(s.n) })); summon('wolf', n, v); break; }
    case 'v_mist': for (const e of around(4.5)) { hit(P, e, v / 100); addSt(e, 'bleed', atkOf(P) * 0.15, 4); } fxRing(P, '#c62828'); break;
    case 'v_ult': { addSt(P, 'atkP', v, d); addSt(P, 'leechP', 20, d); const bl = lvOf('v_bat'); summon('bat', Math.max(0, (bl ? summonMax('v_bat') : 0) + 3 - summonCount('bat')), bl ? D.SKILLS.v_bat.v(bl) : 20); break; }
    case 'n_cat': case 'n_dog': case 'n_mage': {
      const type = { n_cat: 'skcat', n_dog: 'skdog', n_mage: 'skmage' }[id];
      if (summonCount(type) >= summonMax(id) || summonCount() >= D.SUMMON_CAP) return no(t('{n} 數量已經滿了', { n: t(s.n) }));
      summon(type, 1, v); break;
    }
    case 'n_bone': giveShield(P, P.max * v / 100, 10); break;
    case 'n_curse': for (const e of around(6)) { addSt(e, 'weak', v / 100, d); addSt(e, 'mark', v / 2, d); } fxRing(P, '#7e57c2'); break;
    case 'n_boom': {
      const sk = units.find(u => u.owner === P && u.alive && /^sk/.test(u.type));
      if (!sk) return no(t('沒有骷髏可以引爆'));
      for (const e of foes(P)) if (dist(sk, e) < 3.5) hit(P, e, v / 100, { sure: true });
      fxRing(sk, '#ff7043'); removeUnit(sk); break;
    }
    case 'n_ult': summon('skarmy', Math.max(0, 6 - summonCount('skarmy')), 25 + 3 * l); addSt(P, 'sumAtk', v, d); fxRing(P, '#b388ff'); break;
    default: return false;
  }
  P.cds[id] = s.cd; P.pose = 'cast'; P.poseT = 0.35; P.hurtT = Math.min(P.hurtT, 2);
  float(P, '「' + t(s.n) + '」', '#81d4fa', true);
  if (ps.castHeal) heal(P, P.max * ps.castHeal / 100, true);
  return true;
}
CB.cast = id => cast(id, true);
// 自動施放：照技能列順序，第一個「現在適合放」的就放
function autoCast() {
  const S = G.S, bar = SK.bar(S), near = r => foes(P).some(e => dist(P, e) <= r);
  for (const id of bar) {
    const s = D.SKILLS[id]; if (s.type !== 'active' || (P.cds[id] || 0) > 0) continue;
    let ok = false;
    switch (s.ai) {
      case 'atk': ok = near(6.5); break;
      case 'aoe': ok = near(4); break;
      case 'buff': ok = near(7); break;
      case 'heal': ok = P.hp < P.max * 0.65; break;
      case 'shield': ok = P.hp < P.max * 0.85 && near(7) && P.shield <= 0; break;
      case 'summon': {
        ok = summonCount(s.sum) < summonMax(id) && summonCount() < D.SUMMON_CAP; break;
      }
      case 'boom': ok = units.some(u => u.owner === P && /^sk/.test(u.type) && foes(P).some(e => dist(u, e) < 3)) && summonCount('skcat') + summonCount('skdog') + summonCount('skmage') >= 2; break;
    }
    if (ok && cast(id, false)) return true;
  }
  return false;
}

// ── 移動與 AI ────────────────────────────────────────────────────────
function face(u, o) { if (o) u.face = o.x < u.x ? -1 : 1; }
function stepTo(u, tx, tz, dt, stop) {
  const dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz);
  if (d <= stop) return false;
  const spd = u.spd * (1 - Math.min(0.6, sv(u, 'slow'))) * (u.aura.dodge ? 1 + u.aura.dodge / 100 : 1);
  const k = Math.min(1, spd * dt / d), nx = u.x + dx * k, nz = u.z + dz * k;
  if (Math.abs(dx) > 0.05) u.face = dx < 0 ? -1 : 1;
  if (duel) { u.x = Math.max(ARENA.x0, Math.min(ARENA.x1, nx)); u.z = Math.max(ARENA.z0, Math.min(ARENA.z1, nz)); return true; }
  if (u.fly || !G.W.blocked(nx, nz)) { u.x = nx; u.z = nz; return true; }
  // 擋住：試著往旁邊繞
  for (const a of [0.8, -0.8, 1.5, -1.5]) { const c = Math.cos(a), s = Math.sin(a), ex = u.x + (dx * c - dz * s) * k, ez = u.z + (dx * s + dz * c) * k; if (!G.W.blocked(ex, ez)) { u.x = ex; u.z = ez; return true; } }
  return false;
}
function attack(u, tg) {
  face(u, tg); u.pose = 'attack'; u.poseT = 0.22; u.t = interval(u);
  if (u.ranged || (u.range > 2.5)) { shoot(u, tg, u.ranged || '#ffffff'); return; }
  const r = hit(u, tg, 1, { melee: true });
  if (r && !r.miss && u.poison) addSt(tg, 'poison', atkOf(u) * u.poison, 6);
}
function shoot(u, tg, col) {
  const s = G.W.spr(A.orb(col), 0.45, u.x, u.z, 1.1);
  projs.push({ s, u, tg, x: u.x, z: u.z, t: 0, dur: Math.max(0.15, dist(u, tg) / 14) });
}
function unitAI(u, dt) {
  if (u.stun > 0) { u.stun -= dt; return; }
  u.t -= dt;
  let tg = null;
  if (u.kind === 'mob' || u.kind === 'duelist') {
    if (u.kind === 'mob' && dist(u, u.home) > 22) { u.tg = null; u.leash = true; }
    if (u.leash) { if (!stepTo(u, u.home.x, u.home.z, dt * 1.5, 0.5)) { u.leash = false; u.hp = u.max; } else return; }
    if (has(u, 'taunt') && P.alive) tg = P;
    else {
      if (u.tg && (!u.tg.alive || dist(u, u.tg) > 14)) u.tg = null;
      if (!u.tg) { const n = nearestFoe(u, u.kind === 'duelist' ? 99 : u.aggro || 7); if (n) u.tg = n; }
      tg = u.tg;
    }
    if (!tg) { wander(u, dt); return; }
  } else if (u.kind === 'summon') {
    tg = nearestFoe(u, 8, P);
    if (!tg || dist(P, tg) > 10) {
      // 跟在主角身邊（排成一圈）
      const i = u.id % 8, a = i / 8 * Math.PI * 2, fx = P.x + Math.cos(a) * 1.8, fz = P.z + Math.sin(a) * 1.4;
      if (dist(u, P) > 12 && !duel) { u.x = fx; u.z = fz; }
      u.moving = stepTo(u, fx, fz, dt, 0.4); return;
    }
  } else return;
  const d = dist(u, tg);
  if (d > u.range) { u.moving = stepTo(u, tg.x, tg.z, dt, u.range * 0.85); }
  else { u.moving = false; if (u.t <= 0) attack(u, tg); }
}
function wander(u, dt) {
  if (!u.home) return;
  u.wt = (u.wt || 0) - dt;
  if (u.wt <= 0) { u.wt = 2 + R() * 3; const a = R() * Math.PI * 2; u.wx = u.home.x + Math.cos(a) * 3; u.wz = u.home.z + Math.sin(a) * 3; }
  u.moving = stepTo(u, u.wx, u.wz, dt * 0.4, 0.3);
}
// 主角（森林：自動靠近附近的怪；比武：完全自動）
function playerAI(dt) {
  P.t -= dt;
  if (P.stun > 0) { P.stun -= dt; return; }
  const p = G.W.pos(); if (!duel) { P.x = p.x; P.z = p.z; }
  if (focus && (!focus.alive || dist(P, focus) > 16)) focus = null;
  const tg = (focus && focus.alive) ? focus : nearestFoe(P, duel ? 99 : 8);
  P.tg = tg;
  const canAct = duel ? duel.phase === 'fight' : (manualT <= 0 && !G.W.walking());
  if (duel && duel.phase === 'fight' && tg) {
    const d = dist(P, tg);
    P.moving = d > P.range ? stepTo(P, tg.x, tg.z, dt, P.range * 0.85) : false;
    G.W.teleport(P.x, P.z);
  }
  if (tg && canAct && dist(P, tg) <= P.range + 0.3 && P.t <= 0) attack(P, tg);
  castT -= dt;
  if (canAct && castT <= 0 && (G.S.autoCast || duel) && (tg || P.hp < P.max * 0.65 || P.z > D.FOREST.z0)) { castT = 0.45; autoCast(); }
}
CB.wantMove = function (x, z) {
  if (duel || !P || manualT > 0) return null;
  const tg = P.tg; if (!tg || !tg.alive) return null;
  if (Math.hypot(tg.x - x, tg.z - z) <= P.range) return null;
  return { x: tg.x, z: tg.z };
};
CB.manual = () => { manualT = 0.3; focus = null; };
CB.pose = function () {
  if (!P) return null;
  if (duel) return { pose: P.hp <= 0 ? 'down' : P.poseT > 0 ? P.pose : null, moving: P.moving && P.poseT <= 0, faceL: P.face < 0 };
  if (P.poseT > 0) return { pose: P.pose === 'hurt' ? 'idle' : P.pose, face: P.face };
  return P.tg && dist(P, P.tg) < 3 ? { pose: null, face: P.face } : null;
};
// 點怪物
CB.pick = function (ray) {
  const list = units.filter(u => u.team === 1 && u.alive && u.s);
  const h = ray.intersectObjects(list.map(u => u.s), false)[0];
  if (!h) return false;
  focus = h.object.userData.unit; manualT = 0; G.W.stop(); return true;
};
CB.pickAt = function (x, z) {
  let best = null, bd = 1.6;
  for (const u of units) if (u.team === 1 && u.alive) { const d = Math.hypot(u.x - x, u.z - z); if (d < bd) { bd = d; best = u; } }
  if (!best) return false; focus = best; manualT = 0; G.W.stop(); return true;
};

// ── 森林生怪 ─────────────────────────────────────────────────────────
function zoneAt(z) { return D.FOREST.zones.findIndex(q => z >= q.z0 && z < q.z1); }
function spawnMob(id, lv, x, z, boss) {
  const m = D.MOBS[id], sc = D.mobScale(lv);
  return mkUnit({ team: 1, kind: 'mob', mob: id, lv, x, z, home: { x, z }, max: Math.round(m.hp * sc.hp), hp: Math.round(m.hp * sc.hp), atk: m.atk * sc.atk, def: m.def * sc.def,
    spd: m.spd, range: m.range, gap: m.gap, ranged: m.ranged, poison: m.poison, dodge: m.dodge || 0, fly: m.fly, h: m.h, aggro: boss ? 12 : 8, crit: 5, art: f => A.mob(id, f), boss });
}
function forestTick(dt) {
  const F = D.FOREST, zi = P.z > F.z0 ? zoneAt(P.z) : -1;
  if (zi !== zone) { zone = zi; if (zi >= 0) { const q = F.zones[zi]; G.UI.toast('🌲 ' + t(q.n) + `（Lv ${q.lv[0]}～${q.lv[1]}）`); } }
  // 太遠的怪收掉
  for (const u of units.slice()) if (u.kind === 'mob' && dist(u, P) > 46) removeUnit(u);
  bossT -= dt;
  const B = F.boss;
  if (bossT <= 0 && Math.hypot(P.x - B.x, P.z - B.z) < 30 && !units.some(u => u.boss)) { const b = spawnMob(B.id, B.lv, B.x, B.z, true); b.aggro = 12; G.UI.toast(t('「{n}」出現了！', { n: t(D.MOBS[B.id].n) })); bossT = 9999; }
  if (zi < 0) return;
  spawnT -= dt; if (spawnT > 0) return; spawnT = F.every;
  if (units.filter(u => u.kind === 'mob').length >= F.max) return;
  for (let k = 0; k < 8; k++) {
    const a = R() * Math.PI * 2, r = 12 + R() * 14, x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r;
    const q = F.zones[zoneAt(z)]; if (!q || G.W.blocked(x, z) || Math.hypot(x - B.x, z - B.z) < 10) continue;
    const depth = (z - q.z0) / (q.z1 - q.z0), lv = Math.round(q.lv[0] + (q.lv[1] - q.lv[0]) * Math.max(0, Math.min(1, depth + (R() - 0.5) * 0.3)));
    spawnMob(q.mobs[Math.floor(R() * q.mobs.length)], lv, x, z); break;
  }
}

// ── 競技場劍術比武（即時）─────────────────────────────────────────────
function oppLook(o) { return { body: '#b0b6c3', trim: '#5f6675', ears: null, tail: null, plume: o.color, tabard: o.color, human: true, emblem: '#fff', shield: o.color }; }
CB.startDuel = function (idx) {
  const o = D.DUEL[idx]; if (!o || duel) return false;
  G.W.stop();
  for (const u of units.slice()) if (u.kind === 'mob') removeUnit(u);
  CB.refresh(); P.hp = P.max; P.st = []; P.cds = {}; P.shield = 0; P.stun = 0; P.x = -5; P.z = -22; P.face = 1;
  G.W.teleport(P.x, P.z);
  for (const u of units) if (u.owner) { u.x = P.x - 1 - R(); u.z = P.z + (R() - 0.5) * 2; }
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
    if (u.alive && u.stun <= 0) for (const id of u.sk) {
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
    for (const k in u.cds) u.cds[k] = Math.max(0, u.cds[k] - dt);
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
  } else if (win === null) { xp = D.XP.draw; h = `<b class="big">${t('平手')}</b><br>${t('時間到，裁判宣布平手。')}`; }
  else { xp = quit ? 0 : D.XP.lose; S.gold += quit ? 0 : D.CONSOLATION; S.stats.lose++; h = `<b class="big bad">${quit ? t('棄權了') : t('輸了…')}</b>${quit ? '' : `<br>💰 +${D.CONSOLATION}（${t('安慰獎')}）`}<br>${t('回去把盔甲塞滿、點點技能再來！')}`; }
  if (xp) { const up = SK.gainXp(S, xp); h += `<br>⭐ EXP +${xp}`; if (up) h += `<br><b class="big">${t('升級！Lv {n}', { n: S.lv })}</b> ${t('技能點 +{n}', { n: up * D.SP_PER_LV })}`; }
  duelTop(h); G.game.save();
  if (quit) duelLeave();
}
function duelLeave() {
  if (!duel) return;
  if (duel.u) removeUnit(duel.u);
  duel = null; topEl.hidden = true; topEl.innerHTML = ''; document.getElementById('labels').hidden = false;
  const d = D.PLACES.arena.door; G.W.teleport(d[0], d[1] + 1.2);
  P.hp = P.max; P.st = []; P.shield = 0; P.stun = 0; P.pose = ''; P.poseT = 0;
  CB.refresh(); G.UI.hud(); G.game.save(); barKey = '';
}
CB.leaveDuel = duelLeave;

// ── 每格更新 ─────────────────────────────────────────────────────────
CB.tick = function (dt) {
  if (!P) return;
  manualT -= dt;
  // 靈氣（每 0.25 秒算一次）
  auraT -= dt;
  if (auraT <= 0) {
    auraT = 0.25;
    const on = SK.activeAuras(G.S), mul = 1 + (ps.auraP || 0) / 100, ag = {};
    for (const id of on) { const s = D.SKILLS[id]; ag[s.au] = (ag[s.au] || 0) + s.v(lvOf(id)) * mul; }
    for (const u of units) u.aura = u.team === 0 && (u === P || dist(u, P) < 9) ? ag : {};
  }
  // 聖火靈氣
  holyT -= dt;
  if (holyT <= 0) { holyT = 1; if (P.aura.holy) for (const e of foes(P)) if (dist(P, e) < 4) hit(P, e, P.aura.holy / 100, { sure: true, noCrit: true, small: true }); }
  // 各單位：狀態、回血、冷卻
  for (const u of units.slice()) {
    if (!u.alive) {
      if (u.dying != null) { u.dying -= dt; if (u.s) u.s.scale.y *= 0.9; if (u.dying <= 0) removeUnit(u); }
      continue;
    }
    u.hurtT += dt;
    for (const k in u.cds) if (u.cds[k] > 0) u.cds[k] -= dt;
    for (const b of u.st) b.t -= dt;
    if (u.st.length) u.st = u.st.filter(b => b.t > 0);
    if (u.shieldT > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0; }
    const dps = sv(u, 'bleed') + sv(u, 'poison');
    if (dps > 0) { u.dotAcc = (u.dotAcc || 0) + dps * dt; if (u.dotAcc >= 1) { const v = Math.floor(u.dotAcc); u.dotAcc -= v; u.hp -= v; u.hurtT = 0; if (u.hp <= 0) { if (u === P && !duel) { u.hp = 1; } else { u.hp = 0; die(u); continue; } } } }
    let rg = u.regen + (u.aura.regen || 0);
    if (u === P && !duel) { if (P.z < D.FOREST.z0 - 4) rg += D.TOWN_REGEN; else if (P.hurtT > 3) rg += D.OOC_REGEN + (ps.ooc || 0); }
    if (rg > 0 && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * rg / 100 * dt);
    const hot = sv(u, 'hot'); if (hot > 0) heal(u, hot * dt, true);
    if (u.poseT > 0) { u.poseT -= dt; if (u.poseT <= 0) u.pose = ''; }
    if (u.flashT > 0) { u.flashT -= dt; if (u.flashT <= 0 && u.s) u.s.material.color.setRGB(1, 1, 1); }
  }
  if (P.cstackT > 0) { P.cstackT -= dt; if (P.cstackT <= 0) P.cstack = 0; }
  if (P.nineT > 0) P.nineT -= dt; if (P.stopT > 0) P.stopT -= dt;
  // AI
  if (!duel || duel.phase === 'fight') {
    playerAI(dt);
    for (const u of units.slice()) if (u !== P && u.alive) unitAI(u, dt);
  } else { const p = G.W.pos(); if (!duel) { P.x = p.x; P.z = p.z; } }
  if (duel) duelTick(dt); else forestTick(dt);
  // 子彈
  for (const b of projs.slice()) {
    b.t += dt; const k = Math.min(1, b.t / b.dur);
    if (b.tg.alive) { b.tx = b.tg.x; b.tz = b.tg.z; }
    b.s.position.set(b.x + ((b.tx ?? b.x) - b.x) * k, 1.1, b.z + ((b.tz ?? b.z) - b.z) * k);
    if (k >= 1) { G.W.unspr(b.s); projs.splice(projs.indexOf(b), 1); if (b.tg.alive && b.u.alive !== false) hit(b.u, b.tg, 1, {}); }
  }
  // 互相推開，不要疊在一起
  for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
    const a = units[i], b = units[j]; if (!a.alive || !b.alive || a.fly || b.fly) continue;
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), m = 0.7;
    if (d > 0.01 && d < m) { const k = (m - d) / d * 0.25; if (a !== P) { a.x -= dx * k; a.z -= dz * k; } if (b !== P) { b.x += dx * k; b.z += dz * k; } }
  }
  draw(dt);
  hud(dt);
};

// ── 畫面：sprite、血條、浮動數字 ─────────────────────────────────────
const flipCache = new WeakMap();
const flip = c => { if (!flipCache.has(c)) flipCache.set(c, A.flip(c)); return flipCache.get(c); };
function draw(dt) {
  for (const u of units) {
    if (u === P || !u.s) continue;
    u.ft += dt * (u.moving ? 7 : 2.5); const f = Math.floor(u.ft) % 2;
    let c;
    if (u.knightArt) c = u.knightArt(Math.floor(u.ft) % 4, !u.alive || u.hp <= 0 ? 'down' : u.pose === 'attack' || u.pose === 'cast' ? u.pose : u.moving ? 'walk' : 'idle');
    else c = u.art(f);
    if (u.knightArt) { if (u.face > 0) c = flip(c); } else if (u.face < 0) c = flip(c);
    G.W.setSpr(u.s, c);
    const lunge = u.pose === 'attack' ? 0.25 * u.face : 0;
    u.s.position.set(u.x + lunge, u.fly ? 0.5 + Math.sin(u.ft * 2) * 0.15 : 0, u.z);
    if (u.sh) u.sh.position.set(u.x, 0.03, u.z);
  }
  // 血條（DOM）
  const show = units.filter(u => u.alive && (u !== P || duel || P.hp < P.max || foes(P).length) && (u.team === 1 || u.owner || u === P));
  for (const u of show) {
    const p = G.W.toScreen(u.x, (u.h || 1.2) + (u.fly ? 0.6 : 0.15), u.z);
    if (!u.bar) {
      u.bar = document.createElement('div'); u.bar.className = 'ubar ' + (u.team === 0 ? (u === P ? 'me' : 'ally') : u.boss || u.kind === 'duelist' ? 'boss' : '');
      u.bar.innerHTML = (u.kind === 'mob' ? `<b>${u.boss ? '👑 ' : ''}Lv${u.lv} ${t(D.MOBS[u.mob].n)}</b>` : '') + '<i></i><em></em>';
      fxEl.appendChild(u.bar);
    }
    u.bar.style.display = p.ok ? '' : 'none';
    u.bar.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-100%)`;
    u.bar.children[u.kind === 'mob' ? 1 : 0].style.width = Math.max(0, u.hp / u.max * 100) + '%';
    u.bar.lastChild.style.width = u.shield > 0 ? Math.min(100, u.shield / u.max * 100) + '%' : '0';
    u.bar.classList.toggle('sel', u === focus);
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
  const S = G.S, inF = P.z > D.FOREST.z0 - 6, vis = !!duel || inF || foes(P).length > 0;
  const busy = G.UI.busy() && !duel;
  barEl.hidden = !vis || busy;
  if (barEl.hidden) return;
  const slots = SK.slots(S), live = SK.bar(S), on = SK.activeAuras(S);
  const key = slots.join() + '|' + live.join() + '|' + on.join() + S.autoCast + !!duel;
  if (key !== barKey) {
    barKey = key;
    const btns = slots.map((id, i) => {
      if (!id || !live.includes(id)) return '';
      const s = D.SKILLS[id];
      if (s.type === 'aura') return `<button class="skb aura t-${s.tree} ${on.includes(id) ? 'on' : 'off'}" data-aura="${id}"><span>${s.icon}</span><b>${t(s.n)}</b><small>${i + 1}</small><em>${on.includes(id) ? '' : '—'}</em></button>`;
      return `<button class="skb t-${s.tree}" data-cast="${id}"><i></i><span>${s.icon}</span><b>${t(s.n)}</b><small>${i + 1}</small><em></em></button>`;
    }).join('');
    const au = '';
    barEl.innerHTML = `<div class="cbme"><div class="hpb me"><i></i><em></em><span></span></div></div>
      <div class="skrow">${btns || `<span class="dim small">${t('還沒學會主動技能：到 📜 技能樹學，再到「騎士 → 技能列」排順序')}</span>`}
      ${duel ? '<span class="autotag">🤖 ' + t('自動') + '</span>' : `<button class="autob ${S.autoCast ? 'on' : ''}" data-cbauto>🤖<small>${S.autoCast ? t('自動') : t('手動')}</small></button>`}</div>${au}`;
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
