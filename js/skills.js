// 等級、技能點、技能樹
window.G = window.G || {};
(function () {
const D = G.D, SK = G.SK = {};
SK.lv = (S, id) => (S.skills && S.skills[id]) || 0;
SK.val = (id, l) => D.SKILLS[id].v(l);
// 技能說明（l＝等級；0 級顯示 1 級的數值）
SK.desc = function (id, l) {
  const s = D.SKILLS[id], L = Math.max(1, l);
  return G.t(s.desc).replace('{v}', s.v(L)).replace('{d}', s.d ? s.d(L) : '').replace('{cd}', s.cd || '');
};
SK.reqLv = id => D.ROW_LV[D.SKILLS[id].row];
// 能不能點：有技能點、等級夠、前置技能至少 1 點、沒滿
SK.why = function (S, id) {
  const s = D.SKILLS[id];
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
SK.passive = function (S) {
  const v = id => (SK.lv(S, id) ? SK.val(id, SK.lv(S, id)) : 0);
  return { jpow: v('j_ride'), dpow: v('s_basic'), pierce: v('s_break'), dodge: v('p_cat'), hp: v('p_dog'), all: v('p_union') };
};
// 學會的衝鋒 buff 技能
SK.jbuffs = S => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].jb && SK.lv(S, id));
// 學會的劍術主動技能
SK.actives = S => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].type === 'active' && SK.lv(S, id));

// 經驗值；回傳升了幾級
SK.gainXp = function (S, n) {
  let up = 0; S.xp += n;
  while (S.lv < D.LV_MAX && S.xp >= D.xpNeed(S.lv)) { S.xp -= D.xpNeed(S.lv); S.lv++; S.sp++; up++; }
  if (S.lv >= D.LV_MAX) S.xp = 0;
  return up;
};
})();
