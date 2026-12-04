// 技能樹介面（暗黑破壞神 2 風格）：6 大體系分頁，最多開啟 3 個（關閉的點數保留但不生效），每棵樹可以各自重置
window.G = window.G || {};
(function () {
const D = G.D, SK = G.SK, t = (s, p) => G.t(s, p), TR = G.TR = {};
let root, tree, sel = null, pop = false, onClose; // pop：手機版點技能後跳出的半透明說明視窗
const TYPE = { passive: '● 被動（圓形：學了就有效）', aura: '◆ 靈氣（放進技能列就開著，自己和隊友都有效）', active: '■ 主動（方形：放進技能列）' };

function selectTree(id) {
  tree = id;
  if (D.SKILLS[sel]?.tree !== tree) sel = Object.keys(D.SKILLS).find(key => D.SKILLS[key].tree === tree);
}
function selectActiveTree() {
  const active = (G.S.treesOn || []).filter(id => D.TREES.some(tr => tr.id === id));
  selectTree(active.includes(tree) ? tree : active[0] || tree || D.TREES[0].id);
}
TR.open = function (skill, back) {
  root = document.getElementById('tree'); root.hidden = false;
  onClose = back;
  if (D.SKILLS[skill]) { TR.select(skill); return; }
  pop = false; selectActiveTree(); render();
};
TR.select = function (id) {
  if (!D.SKILLS[id]) return;
  selectTree(D.SKILLS[id].tree); sel = id; pop = mobile(); render();
};
TR.close = function () {
  pop = false; root.hidden = true; G.game.save(); if (G.CB) G.CB.refresh(); G.UI.hud();
  if (onClose) { const back = onClose; onClose = null; back(); }
  else if (G.UI.kback) { G.UI.kback = false; G.UI.openKnight(); }
};
TR.isOpen = () => root && !root.hidden;
TR.render = () => render();
const mobile = () => innerWidth <= 760;

// 第 46 輪：畫面出錯時不要整片黑——顯示標題列、關閉鈕和錯誤訊息
function render() {
  try { renderTree(); }
  catch (e) {
    console.error(e);
    root.innerHTML = `<div class="thead"><b>📜 ${t('技能樹')}</b><button class="btn sm" data-tclose>✕</button></div>
      <div class="terr"><p>${t('技能樹畫面出錯了，請截圖給開發者：')}</p><code>${esc(e && e.message)}</code>
      <button class="btn" data-tclose>${t('關閉')}</button></div>`;
  }
}
function renderTree() {
  // 手機版加點會重繪整棵技能樹；先記住說明框位置，避免每按一次就跳回頂端。
  const oldInfo = root && root.querySelector('.tinfo.pop'), oldInfoScroll = oldInfo ? oldInfo.scrollTop : 0;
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
      <span class="ti">${G.skillIcon(s)}</span><b class="tl">${l}</b>${can ? '<i class="tplus">+</i>' : ''}${s.type === 'passive' ? `<em class="tpas">${t('被動')}</em>` : ''}</button>`;
  }).join('');
  const rows = D.ROW_LV.map((lv, r) => `<div class="trow ${S.lv >= lv ? '' : 'lock'}" style="top:${OY + r * RH + NS / 2 - 10}px">Lv ${lv}</div>`).join('');
  root.innerHTML = `
  <div class="thead"><b>📜 ${t('技能樹')}</b>
    <span class="tlv">Lv ${S.lv}</span>
    <div class="txp"><i style="width:${S.lv >= D.LV_MAX ? 100 : S.xp / need * 100}%"></i><span>${S.lv >= D.LV_MAX ? 'MAX' : `${S.xp} / ${need}`}</span></div>
    <span class="tsp ${S.sp ? 'glow' : ''}">${t('技能點')} <b>${S.sp}</b></span>
    <span class="ton">${t('開啟的體系')} <b>${(S.treesOn || []).length}/${D.TREE_ON_MAX}</b></span>
    <button class="btn sm" data-tclose>✕</button></div>
  <div class="tmain">
    <div class="tboard">
      <div class="ttabs">${D.TREES.map(tr => `<button class="ttab ${tr.id === tree ? 'on' : ''} ${SK.on(S, tr.id) ? 'act' : 'off'}" data-tree="${tr.id}">${tr.icon}<span>${t(tr.n)}</span><small>${SK.on(S, tr.id) ? '✅' + t('開啟') : '💤'} ${SK.treePts(S, tr.id)}</small></button>`).join('')}</div>
      <div class="tbar"><b>⚔ ${t('技能列')}</b>${G.UI.barHtml()}</div>
      <div class="tdesc">${t(D.TREES.find(x => x.id === tree).desc)}</div>
      <div class="tctl"><label class="tree-switch ${SK.on(S, tree) ? 'on' : ''}"><button type="button" class="quest-switch" data-ttoggle role="switch" aria-checked="${SK.on(S, tree)}" aria-label="${t('開啟這個體系')}"><span aria-hidden="true"></span></button><b>${SK.on(S, tree) ? t('體系開啟中') : t('體系關閉中')}</b></label>
        <button class="btn sm" data-tresetone ${spent ? '' : 'disabled'}>${t('重置技能')}</button></div>
      <div class="tlegend"><span class="lp">● ${t('被動')}：<b>${t('學了就有效')}</b></span><span>◆ ${t('靈氣')}</span><span>■ ${t('主動')}：${t('放進技能列')}</span></div>
      ${SK.on(S, tree) ? '' : `<div class="toffnote">${t('關閉中：點數會保留，但這棵樹的技能不會生效。最多同時開啟 {n} 個體系。', { n: D.TREE_ON_MAX })}</div>`}
      <div class="tcanvas ${SK.on(S, tree) ? '' : 'off'}" style="width:${OX + CW * 3 + 10}px;height:${OY + RH * 4}px">
        <svg width="${OX + CW * 3 + 10}" height="${OY + RH * 4}"><defs>
          <marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#6b5a45"/></marker>
          <marker id="arron" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#ffd36b"/></marker></defs>${lines}</svg>
        ${rows}${nodes}
      </div>
      <div class="tspent">${t('這棵樹已投入 {n} 點', { n: spent })}</div>
      ${presetHtml()}
    </div>
    <div class="tinfo ${pop ? 'pop' : ''}">${pop ? '<button class="btn sm tpclose" data-tpclose>✕</button>' : ''}${info()}${pop ? `<div class="dim small">${t('再點一次技能（或按上面的學習）就是加點')}</div>` : ''}</div>
  </div>`;  centerTab();
  const newInfo = root.querySelector('.tinfo.pop');
  if (newInfo) newInfo.scrollTop = Math.min(oldInfoScroll, Math.max(0, newInfo.scrollHeight - newInfo.clientHeight));
}
// 第 45 輪：技能配置存檔（技能點分配＋開啟的體系＋技能列），可以存好幾組
const PRESET_MAX = 8;
// 第 59 輪：改存 S.tpresets（以前跟拼圖「記住組合」共用 S.presets，互相弄壞 → 手機拼圖空白）
const presets = () => (Array.isArray(G.S.tpresets) ? (G.S.tpresets = G.S.tpresets.filter(p => p && typeof p === 'object' && !Array.isArray(p.items))) : (G.S.tpresets = []));
const total = (sk) => Object.keys(sk || {}).reduce((a, id) => a + (D.SKILLS[id] ? sk[id] : 0), 0);
function presetHtml() {
  try { return presetInner(); } catch (e) { console.error(e); return ''; } // 第 46 輪：配置區出錯不影響整棵樹
}
function presetInner() {
  const L = presets().filter(p => p && typeof p === 'object');
  return `<div class="tpreset"><div class="tphead"><b>💾 ${t('技能配置')}</b><button class="btn sm gold" data-tpsave ${L.length >= PRESET_MAX ? 'disabled' : ''}>＋ ${t('紀錄當下配置')}</button></div>
    ${L.length ? L.map((p, i) => `<div class="tprow"><div class="tpmain"><b>${esc(p.name || '?')}</b><small>${(p.trees || []).map(id => (D.TREES.find(x => x.id === id) || {}).icon || '').join('')} · ${t('{n} 點', { n: total(p.skills) })} · ${(p.bar || []).filter(id => id && D.SKILLS[id]).map(id => G.skillIcon(D.SKILLS[id])).join('')}</small></div>
      <button class="btn sm gold" data-tpload="${i}">${t('套用')}</button><button class="btn sm" data-tpover="${i}">${t('覆蓋')}</button><button class="btn sm" data-tpdel="${i}">✕</button></div>`).join('')
      : `<div class="dim small">${t('把現在的技能點、開啟的體系、技能列存起來，之後一鍵切換（最多 {n} 組）。', { n: PRESET_MAX })}</div>`}</div>`;
}
const snap = (name) => { const S = G.S; return { name, skills: JSON.parse(JSON.stringify(S.skills || {})), trees: (S.treesOn || []).slice(), bar: SK.slots(S).slice() }; };
function presetLoad(p) {
  const S = G.S, have = total(S.skills) + S.sp, sk = {};
  for (const id of Object.keys(p.skills || {})) if (D.SKILLS[id] && p.skills[id] > 0) sk[id] = Math.min(D.SKILL_MAX, p.skills[id]);
  const need = total(sk);
  if (need > have) { G.UI.toast(t('技能點不夠，套用不了')); return false; }
  if (Object.keys(sk).some(id => S.lv < SK.reqLv(id))) { G.UI.toast(t('等級不夠，套用不了')); return false; }
  S.skills = sk; S.sp = have - need;
  S.treesOn = (p.trees || []).filter(x => D.TREES.some(tr => tr.id === x)).slice(0, D.TREE_ON_MAX);
  S.bar = (p.bar || []).slice(0, D.BAR_MAX).map(id => (id && SK.lv(S, id) && SK.slottable(id) ? id : null));
  return true;
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 第 37 輪：手機版分頁是一排橫向滑動的，切換後把選到的那個捲到中間
function centerTab() { const r = root && root.querySelector('.ttabs'), on = r && r.querySelector('.ttab.on'); if (r && on && r.scrollWidth > r.clientWidth) r.scrollLeft = on.offsetLeft - (r.clientWidth - on.offsetWidth) / 2 - r.offsetLeft; }
function info() {
  if (!sel) return '';
  const S = G.S, s = D.SKILLS[sel], l = SK.lv(S, sel), why = SK.why(S, sel);
  const reqs = (s.req || []).map(r => `<span class="${SK.lv(S, r) ? 'ok' : 'bad'}">${G.skillIcon(D.SKILLS[r])} ${t(D.SKILLS[r].n)}</span>`).join('、');
  return `<div class="tname">${G.skillIcon(s)} ${t(s.n)} <small>Lv ${l}/${D.SKILL_MAX}</small></div>
    <div class="ttype t-${s.type}">${s.type === 'passive' ? `<span class="pas-badge">${t('被動')}・${t('學了就有效')}</span> ` : ''}${t(TYPE[s.type])}${s.cd ? `　CD ${SK.cdv(sel, l)}s` : ''}</div>
    ${l ? `<div class="tcur"><small>${t('目前')}</small>${SK.desc(sel, l)}</div>` : ''}
    ${l < D.SKILL_MAX ? `<div class="tnext"><small>${l ? t('下一級') : t('學會後')}</small>${SK.desc(sel, l + 1)}</div>` : ''}
    <div class="treq">${t('需要等級')} <b class="${S.lv >= SK.reqLv(sel) ? 'ok' : 'bad'}">${SK.reqLv(sel)}</b>${reqs ? `　${t('前置技能')}：${reqs}` : ''}</div>
    <button class="btn gold big" data-learn="${sel}" ${why ? 'disabled' : ''}>${why ? t(why) : t('學習（技能點 -1）')}</button>
    ${l && SK.slottable(sel) ? (SK.slots(S).includes(sel) ? `<div class="tbarin">✔ ${t('在技能列第 {n} 格', { n: SK.slots(S).indexOf(sel) + 1 })} <button class="btn sm" data-tbarout="${sel}">${t('拿下來')}</button></div>`
      : `<div class="tbarin"><button class="btn gold" data-tbar="${sel}">＋ ${t('加入技能列')}</button>${SK.slots(S).includes(null) ? '' : `<div class="dim small">${t('技能列滿了，點一格換掉：')}</div><div class="tslots">${SK.slots(S).map((id, i) => `<button class="btn sm" data-tslot="${i}">${i + 1} ${G.skillIcon(D.SKILLS[id])}</button>`).join('')}</div>`}</div>`) : ''}`;
}

TR.bind = function () {
  root = document.getElementById('tree');
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const S = G.S, d = b.dataset;
    if (d.tclose != null) TR.close();
    if (d.tree) { pop = false; selectTree(d.tree); render(); }
    if (d.tpclose != null) { pop = false; render(); return; }
    // 第一次點：選起來（手機跳出說明視窗）；再點同一個：加點
    if (d.bslot != null && b.closest('.bslots')) {
      const id = SK.slots(S)[+d.bslot];
      if (id) { e.stopPropagation(); G.UI.slotSel = null; TR.select(id); return; }
    }
    if (d.sk) { if (sel === d.sk && (pop || !mobile()) && !SK.why(S, d.sk)) learn(d.sk); else TR.select(d.sk); }
    if (d.learn) learn(d.learn);
    if (d.tbar) { if (SK.autoSlot(S, d.tbar) < 0) G.UI.toast(t('技能列 6 格都滿了：點一格換掉')); else G.UI.toast(t('「{n}」加入技能列了', { n: t(D.SKILLS[d.tbar].n) })); G.game.save(); render(); }
    if (d.tslot != null && sel) { SK.setSlot(S, +d.tslot, sel); G.UI.toast(t('「{n}」加入技能列了', { n: t(D.SKILLS[sel].n) })); G.game.save(); render(); }
    if (d.tbarout) { const i = SK.slots(S).indexOf(d.tbarout); if (i >= 0) SK.clearSlot(S, i); G.game.save(); render(); }
    if (d.ttoggle != null) {
      const r = SK.toggle(S, tree);
      if (r === 'full') G.UI.toast(t('最多只能開啟 {n} 個體系，先關掉一個', { n: D.TREE_ON_MAX }));
      else G.UI.toast(r === 'on' ? t('開啟了「{n}」', { n: t(D.TREES.find(x => x.id === tree).n) }) : t('關閉了「{n}」（點數保留）', { n: t(D.TREES.find(x => x.id === tree).n) }));
      render(); G.game.save();
    }
    if (d.tpsave != null) {
      const L = presets(); if (L.length >= PRESET_MAX) return;
      const name = G.UI.prompt(t('幫這組配置取個名字'), t('配置 {n}', { n: L.length + 1 }), b);
      if (name == null) return;
      L.push(snap(name.trim().slice(0, 20) || t('配置 {n}', { n: L.length + 1 }))); G.game.save(); render(); G.UI.toast(t('配置存好了'));
    }
    if (d.tpload != null) { const p = presets()[+d.tpload]; if (p && presetLoad(p)) { pop = false; selectActiveTree(); G.game.save(); if (G.CB) G.CB.refresh(); G.UI.hud(); render(); G.UI.toast(t('套用了「{n}」', { n: p.name })); } }
    if (d.tpover != null) { const L = presets(), p = L[+d.tpover]; if (p && G.UI.confirm(t('用現在的配置覆蓋「{n}」？', { n: p.name }), b)) { L[+d.tpover] = snap(p.name); G.game.save(); render(); G.UI.toast(t('配置存好了')); } }
    if (d.tpdel != null) { const L = presets(), p = L[+d.tpdel]; if (p && G.UI.confirm(t('刪除「{n}」？', { n: p.name }), b)) { L.splice(+d.tpdel, 1); G.game.save(); render(); } }
    if (d.tresetone != null) {
      const n = SK.treePts(S, tree); if (!n) return;
      if (!G.UI.confirm(t('把「{t}」的 {n} 點全部退回來？', { t: t(D.TREES.find(x => x.id === tree).n), n }), b)) return;
      SK.resetTree(S, tree); render(); G.game.save(); G.UI.toast(t('退回了 {n} 點', { n }));
    }
  });
  // 右鍵也能點技能（暗黑 2 的習慣是左鍵選、再點一次學）
  root.addEventListener('contextmenu', e => { const b = e.target.closest('[data-sk]'); if (b) { e.preventDefault(); sel = b.dataset.sk; learn(sel); } });
  addEventListener('keydown', e => {
    if (TR.isOpen() && e.key === 'Escape' && !G.UI.asking()) {
      e.preventDefault(); e.stopImmediatePropagation(); TR.close();
    }
  });
};
function learn(id) {
  const S = G.S;
  if (SK.learn(S, id)) { sel = id; G.UI.toast(t('{n} 升到 Lv {l}', { n: t(D.SKILLS[id].n), l: SK.lv(S, id) })); G.game.save(); render(); }
  else G.UI.toast(t(SK.why(S, id)));
}
})();
