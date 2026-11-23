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
SK.reset = function (S) { const n = Object.values(S.skills).reduce((a, b) => a + b, 0); S.skills = {}; S.sp += n; S.jsel = []; };
// 被動總和
SK.PS = ['bleedP', 'dotAmp', 'defP', 'thorns', 'counter', 'leech', 'crit', 'critDmg', 'jpow', 'ridP', 'dodge', 'hp', 'regen', 'all', 'aspdP', 'rageAtk'];
SK.passive = function (S) {
  const o = {}; for (const k of SK.PS) o[k] = 0;
  for (const [id, s] of Object.entries(D.SKILLS)) if (s.ps && SK.eff(S, id)) o[s.ps] += s.v(SK.eff(S, id));
  o.bleedDps = D.SKILLS.e_bleed.d();
  return o;
};
// 衝鋒 buff 的數值（有 jv 的技能，衝鋒用另一個數值）
SK.jbVal = (id, l) => (D.SKILLS[id].jv ? D.SKILLS[id].jv(l) : D.SKILLS[id].v(l));
// 讀檔：已經不存在的技能把點數退回來
SK.migrate = function (S) {
  let back = 0;
  for (const id of Object.keys(S.skills || {})) if (!D.SKILLS[id]) { back += S.skills[id]; delete S.skills[id]; }
  for (const id of Object.keys(S.skills || {})) if (S.skills[id] > D.SKILL_MAX) { back += S.skills[id] - D.SKILL_MAX; S.skills[id] = D.SKILL_MAX; }
  // 第 16 輪：升級改給 6 點、6 大體系選 3 個開啟 → 舊存檔補點數、自動開啟投資最多的 3 個體系
  if (!S.sk6) {
    S.sk6 = 1; back += (D.SP_PER_LV - 1) * (S.lv || 1);
    if (!Array.isArray(S.treesOn) || !S.treesOn.length) {
      const pts = D.TREES.map(t => [t.id, Object.keys(S.skills || {}).filter(id => D.SKILLS[id] && D.SKILLS[id].tree === t.id).reduce((a, id) => a + S.skills[id], 0)]).sort((a, b) => b[1] - a[1]);
      S.treesOn = pts.filter(p => p[1] > 0).slice(0, D.TREE_ON_MAX).map(p => p[0]);
      for (const d of D.TREES_DEFAULT) if (S.treesOn.length < D.TREE_ON_MAX && !S.treesOn.includes(d)) S.treesOn.push(d);
    }
  }
  S.sp += back; S.jsel = (S.jsel || []).filter(id => D.SKILLS[id] && D.SKILLS[id].jb);
  return back;
};
// 學會的衝鋒 buff 技能
SK.jbuffs = S => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].jb && SK.eff(S, id));
// 學會的劍術主動技能
SK.actives = S => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].type === 'active' && SK.eff(S, id));

// 經驗值；回傳升了幾級
SK.gainXp = function (S, n) {
  let up = 0; S.xp += n;
  while (S.lv < D.LV_MAX && S.xp >= D.xpNeed(S.lv)) { S.xp -= D.xpNeed(S.lv); S.lv++; S.sp += D.SP_PER_LV; up++; }
  if (S.lv >= D.LV_MAX) S.xp = 0;
  return up;
};
})();
