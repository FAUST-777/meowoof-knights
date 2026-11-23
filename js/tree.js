// 技能樹介面（暗黑破壞神 2 風格：三棵樹分頁、往下延伸、前置技能連線）
window.G = window.G || {};
(function () {
const D = G.D, SK = G.SK, t = (s, p) => G.t(s, p), TR = G.TR = {};
let root, tree = 'joust', sel = null;
const TYPE = { passive: '被動', jbuff: '衝鋒 buff', active: '主動（劍術比武）' };

TR.open = function () { root = document.getElementById('tree'); root.hidden = false; if (!sel) sel = Object.keys(D.SKILLS).find(id => D.SKILLS[id].tree === tree); render(); };
TR.close = function () { root.hidden = true; G.game.save(); G.UI.hud(); if (G.UI.kback) { G.UI.kback = false; G.UI.openKnight(); } };
TR.isOpen = () => root && !root.hidden;

function render() {
  const S = G.S, need = D.xpNeed(S.lv), ids = Object.keys(D.SKILLS).filter(id => D.SKILLS[id].tree === tree);
  const spent = Object.keys(D.SKILLS).filter(id => D.SKILLS[id].tree === tree).reduce((a, id) => a + SK.lv(S, id), 0);
  const CW = 96, RH = 104, OX = 70, OY = 26, NS = 60;
  const pos = id => ({ x: OX + D.SKILLS[id].col * CW + CW / 2, y: OY + D.SKILLS[id].row * RH + NS / 2 });
  let lines = '';
  for (const id of ids) for (const r of D.SKILLS[id].req || []) {
    const a = pos(r), b = pos(id), on = SK.lv(S, r) > 0;
    lines += `<line x1="${a.x}" y1="${a.y + NS / 2}" x2="${b.x}" y2="${b.y - NS / 2 - 4}" class="${on ? 'on' : ''}" marker-end="url(#arr${on ? 'on' : ''})"/>`;
  }
  const nodes = ids.map(id => {
    const s = D.SKILLS[id], l = SK.lv(S, id), p = pos(id), why = SK.why(S, id), can = !why;
    const locked = !l && (S.lv < SK.reqLv(id) || (s.req || []).some(r => !SK.lv(S, r)));
    return `<button class="tnode ${l ? 'has' : ''} ${locked ? 'lock' : ''} ${can ? 'can' : ''} ${sel === id ? 'sel' : ''} t-${s.type}" data-sk="${id}" style="left:${p.x - NS / 2}px;top:${p.y - NS / 2}px;width:${NS}px;height:${NS}px">
      <span class="ti">${s.icon}</span><b class="tl">${l}</b>${can ? '<i class="tplus">+</i>' : ''}</button>`;
  }).join('');
  const rows = D.ROW_LV.map((lv, r) => `<div class="trow ${S.lv >= lv ? '' : 'lock'}" style="top:${OY + r * RH + NS / 2 - 10}px">Lv ${lv}</div>`).join('');
  root.innerHTML = `
  <div class="thead"><b>📜 ${t('技能樹')}</b>
    <span class="tlv">Lv ${S.lv}</span>
    <div class="txp"><i style="width:${S.lv >= D.LV_MAX ? 100 : S.xp / need * 100}%"></i><span>${S.lv >= D.LV_MAX ? 'MAX' : `${S.xp} / ${need}`}</span></div>
    <span class="tsp ${S.sp ? 'glow' : ''}">${t('技能點')} <b>${S.sp}</b></span>
    <button class="btn sm" data-treset>${t('重置')}（💰${resetCost()}）</button>
    <button class="btn sm" data-tclose>✕</button></div>
  <div class="tmain">
    <div class="tboard">
      <div class="ttabs">${D.TREES.map(tr => `<button class="ttab ${tr.id === tree ? 'on' : ''}" data-tree="${tr.id}">${tr.icon}<span>${t(tr.n)}</span></button>`).join('')}</div>
      <div class="tdesc">${t(D.TREES.find(x => x.id === tree).desc)}</div>
      <div class="tcanvas" style="width:${OX + CW * 3 + 10}px;height:${OY + RH * 4}px">
        <svg width="${OX + CW * 3 + 10}" height="${OY + RH * 4}"><defs>
          <marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#6b5a45"/></marker>
          <marker id="arron" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#ffd36b"/></marker></defs>${lines}</svg>
        ${rows}${nodes}
      </div>
      <div class="tspent">${t('這棵樹已投入 {n} 點', { n: spent })}</div>
    </div>
    <div class="tinfo">${info()}</div>
  </div>`;
}
function resetCost() { return 30 * G.S.lv; }
function info() {
  if (!sel) return '';
  const S = G.S, s = D.SKILLS[sel], l = SK.lv(S, sel), why = SK.why(S, sel);
  const reqs = (s.req || []).map(r => `<span class="${SK.lv(S, r) ? 'ok' : 'bad'}">${D.SKILLS[r].icon} ${t(D.SKILLS[r].n)}</span>`).join('、');
  return `<div class="tname">${s.icon} ${t(s.n)} <small>Lv ${l}/${D.SKILL_MAX}</small></div>
    <div class="ttype t-${s.type}">${t(TYPE[s.type])}${s.jb && s.type === 'active' ? '＋' + t('衝鋒 buff') : ''}</div>
    ${l ? `<div class="tcur"><small>${t('目前')}</small>${SK.desc(sel, l)}</div>` : ''}
    ${l < D.SKILL_MAX ? `<div class="tnext"><small>${l ? t('下一級') : t('學會後')}</small>${SK.desc(sel, l + 1)}</div>` : ''}
    <div class="treq">${t('需要等級')} <b class="${S.lv >= SK.reqLv(sel) ? 'ok' : 'bad'}">${SK.reqLv(sel)}</b>${reqs ? `　${t('前置技能')}：${reqs}` : ''}</div>
    <button class="btn gold big" data-learn="${sel}" ${why ? 'disabled' : ''}>${why ? t(why) : t('學習（技能點 -1）')}</button>`;
}

TR.bind = function () {
  root = document.getElementById('tree');
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const S = G.S, d = b.dataset;
    if (d.tclose != null) TR.close();
    if (d.tree) { tree = d.tree; sel = Object.keys(D.SKILLS).find(id => D.SKILLS[id].tree === tree); render(); }
    if (d.sk) { if (sel === d.sk && !SK.why(S, d.sk)) learn(d.sk); else { sel = d.sk; render(); } }
    if (d.learn) learn(d.learn);
    if (d.treset != null) {
      const c = resetCost();
      if (!Object.keys(S.skills).length) { G.UI.toast(t('還沒有點任何技能')); return; }
      if (S.gold < c) { G.UI.toast(t('金幣不夠')); return; }
      if (!confirm(t('花 {n} 金幣把技能點全部退回來？', { n: c }))) return;
      S.gold -= c; SK.reset(S); render(); G.game.save();
    }
  });
  // 右鍵也能點技能（暗黑 2 的習慣是左鍵選、再點一次學）
  root.addEventListener('contextmenu', e => { const b = e.target.closest('[data-sk]'); if (b) { e.preventDefault(); sel = b.dataset.sk; learn(sel); } });
  addEventListener('keydown', e => { if (TR.isOpen() && e.key === 'Escape') TR.close(); });
};
function learn(id) {
  const S = G.S;
  if (SK.learn(S, id)) { sel = id; G.UI.toast(t('{n} 升到 Lv {l}', { n: t(D.SKILLS[id].n), l: SK.lv(S, id) })); G.game.save(); render(); }
  else G.UI.toast(t(SK.why(S, id)));
}
})();
