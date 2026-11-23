// 等級、技能點、技能樹
window.G = window.G || {};
(function () {
const D = G.D, SK = G.SK = {};
SK.lv = (S, id) => (S.skills && S.skills[id]) || 0;
SK.val = (id, l) => D.SKILLS[id].v(l);
// 技能說明（l＝等級；0 級顯示 1 級的數值）
SK.desc = function (id, l) {
  const s = D.SKILLS[id], L = Math.max(1, l);
  return G.t(s.desc).replace(/\{v\}/g, s.v(L)).replace(/\{d\}/g, s.d ? s.d(L) : '').replace(/\{j\}/g, s.jv ? s.jv(L) : '').replace(/\{cd\}/g, s.cd || '');
};
// 6 大體系：最多開 3 個，關閉的體系點數保留但不生效
SK.on = (S, tree) => (S.treesOn || []).includes(tree);
SK.eff = (S, id) => (D.SKILLS[id] && SK.on(S, D.SKILLS[id].tree) ? SK.lv(S, id) : 0);
SK.toggle = function (S, tree) {
  S.treesOn = (S.treesOn || []).filter(x => D.TREES.some(t => t.id === x));
  const i = S.treesOn.indexOf(tree);
  if (i >= 0) { S.treesOn.splice(i, 1); return 'off'; }
  if (S.treesOn.length >= D.TREE_ON_MAX) return 'full';
  S.treesOn.push(tree); return 'on';
};
SK.treePts = (S, tree) => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].tree === tree).reduce((a, id) => a + SK.lv(S, id), 0);
SK.resetTree = function (S, tree) {
  let n = 0; for (const id of Object.keys(S.skills)) if (D.SKILLS[id] && D.SKILLS[id].tree === tree) { n += S.skills[id]; delete S.skills[id]; }
  S.sp += n; return n;
};
SK.reqLv = id => D.ROW_LV[D.SKILLS[id].row];
// 能不能點：有技能點、等級夠、前置技能至少 1 點、沒滿
SK.why = function (S, id) {
  const s = D.SKILLS[id]; if (!s) return '沒有這個技能';
  if (SK.lv(S, id) >= D.SKILL_MAX) return '已經滿級';
  if (S.lv < SK.reqLv(id)) return G.t('需要等級 {n}', { n: SK.reqLv(id) });
  const miss = (s.req || []).filter(r => !SK.lv(S, r));
  if (miss.length) return G.t('需要先學：{n}', { n: miss.map(r => G.t(D.SKILLS[r].n)).join('、') });
  if (S.sp <= 0) return '沒有技能點';
  return '';
};
SK.learn = function (S, id) { if (SK.why(S, id)) return false; S.skills[id] = SK.lv(S, id) + 1; S.sp--; return true; };
SK.reset = function (S) { const n = Object.values(S.skills).reduce((a, b) => a + b, 0); S.skills = {}; S.sp += n; };
// 被動總和
SK.PS = ['atkP', 'defP', 'hpP', 'crit', 'critDmg', 'dodge', 'aspdP', 'thorns', 'thornStun', 'leech', 'regen', 'rageAtk', 'lowDr', 'nine', 'risk',
  'critStack', 'critLeech', 'stopLoss', 'healP', 'summonP', 'ooc', 'castHeal', 'frenzy', 'summonLeech', 'summonMax', 'auraP'];
SK.passive = function (S) {
  const o = {}; for (const k of SK.PS) o[k] = 0;
  for (const [id, s] of Object.entries(D.SKILLS)) {
    if (s.type !== 'passive') continue;
    const l = SK.eff(S, id); if (!l) continue;
    o[s.ps] += s.v(l); if (s.ps2) o[s.ps2] += s.v2(l);
  }
  return o;
};
// 靈氣：學會的靈氣、目前開著的（最多 1 個；學了「萬獸之王」可以 2 個）
SK.auraMax = S => (SK.eff(S, 'a_ult') ? 2 : 1);
SK.auras = S => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].type === 'aura' && SK.eff(S, id));
SK.activeAuras = function (S) {
  const have = SK.auras(S);
  let on = (S.auras || []).filter(id => have.includes(id)).slice(0, SK.auraMax(S));
  if (!on.length && have.length) on = [have[0]];
  return on;
};
SK.setAura = function (S, id) {
  const on = SK.activeAuras(S), max = SK.auraMax(S), i = on.indexOf(id);
  if (i >= 0) { if (on.length > 1) on.splice(i, 1); }
  else { on.push(id); while (on.length > max) on.shift(); }
  S.auras = on;
};
// 讀檔：已經不存在的技能把點數退回來
SK.migrate = function (S) {
  let back = 0;
  for (const id of Object.keys(S.skills || {})) if (!D.SKILLS[id]) { back += S.skills[id]; delete S.skills[id]; }
  for (const id of Object.keys(S.skills || {})) if (S.skills[id] > D.SKILL_MAX) { back += S.skills[id] - D.SKILL_MAX; S.skills[id] = D.SKILL_MAX; }
  // 第 16 輪：升級改給 6 點 → 舊存檔補點數
  if (!S.sk6) { S.sk6 = 1; back += (D.SP_PER_LV - 1) * (S.lv || 1); }
  // 第 18 輪：六大體系整個翻新（舊技能全部退點）→ 重新開啟預設的 3 個體系
  S.treesOn = (S.treesOn || []).filter(x => D.TREES.some(t => t.id === x));
  if (!S.sk7) { S.sk7 = 1; S.treesOn = []; }
  if (!S.treesOn.length) S.treesOn = D.TREES_DEFAULT.slice();
  S.sp += back; delete S.jsel;
  S.bar = (S.bar || []).filter(id => D.SKILLS[id] && D.SKILLS[id].type === 'active');
  S.auras = (S.auras || []).filter(id => D.SKILLS[id] && D.SKILLS[id].type === 'aura');
  return back;
};
// 學會的主動技能（技能列可以放的）
SK.actives = S => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].type === 'active' && SK.eff(S, id));
// 技能列：照順序；沒設定就自動帶前 D.BAR_MAX 個學會的
SK.bar = function (S) { const have = SK.actives(S), sel = (S.bar || []).filter(id => have.includes(id)); return (sel.length ? sel : have).slice(0, D.BAR_MAX); };

// 經驗值；回傳升了幾級
SK.gainXp = function (S, n) {
  let up = 0; S.xp += n;
  while (S.lv < D.LV_MAX && S.xp >= D.xpNeed(S.lv)) { S.xp -= D.xpNeed(S.lv); S.lv++; S.sp += D.SP_PER_LV; up++; }
  if (S.lv >= D.LV_MAX) S.xp = 0;
  return up;
};
})();
