// 第 48 輪：武道訓練場（G.DJ）— 教堂左邊；進去後是地圖外面的房間，中間一隻大木頭人
//   木頭人的數值可以套用打贏過的地牢層數的守護者（外觀不變、不會死、不會打人）
//   上面的半透明面板：DPS／總傷害／時間；「設定」會暫停，可以看主角＋夥伴能力值、改技能配置
window.G = window.G || {};
(function () {
const D = G.D, t = (s, p) => G.t(s, p), DJ = G.DJ = {};
let cfg = ''; // 第 49 輪：目前的技能配置（主角技能點、體系、技能列；夥伴體系、技能點、主動技能），一變就清 buff
const snap = () => { const S = G.S, M = S.mate || {}; return JSON.stringify([S.skills, S.treesOn, S.bar, M.tree, M.skills, M.bar]); };
let on = false, run = false, pause = false, floor = 0, dummy = null, total = 0, time = 0, bar = null, autoWas = null, uiT = 0;
const Rm = () => D.DOJO.room;
const bossOf = f => D.DUNGEON.bosses[(f - 1) % D.DUNGEON.bosses.length];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
DJ.active = () => on;
DJ.paused = () => on && pause;
// 第 50 輪：傷害分布（誰 × 哪一招）：key → { who, tag, sum, max, n }
let br = {};
const TAG_NAMES = {
  thorn: '反彈', bleedSettlement: '流血結算', drinkSpread: '手搖飲發作・擴散', nanamiGrenade: '綠色榴彈', boneBurst: '骨矛屍暴', tpRad: '輻射', korakoWave: '紅色刀波',
  weiliShot: '狙擊彈', nightBounce: '夜之眷屬・彈射', hunterRocket: '紅色火箭彈',
  hunterDart: '珍珠飛鏢', succHeart: '魅魔愛心', dragonFlame: '小飛龍火焰', spiderMissile: '詭雷蜘蛛飛彈',
};
const DOT_NAMES = { poison: '中毒', bleed: '流血' };
const SUM_SK_N = { golem: '衝鋒', skdog: '狗狗爆衝', pdrone: '巡弋飛彈', bear: '血荊棘' };
function whoName(src) {
  if (!src) return t('場地或無施放者傷害');
  if (src === G.CB.player()) return '🛡 ' + (G.S.name || t('主角'));
  if (src.companion) return '🤝 ' + (src.name || t('夥伴'));
  if (src.type === 'clone') return '⚗ ' + t('人體煉成');
  const name = D.SUMMONS[src.type]?.n || D.MOBS[src.mob]?.n || src.name || src.type || src.kind;
  const owner = (src.owner && src.owner !== G.CB.player() && src.owner.name) || '';
  return (src.kind === 'summon' ? '🐾 ' : '') + (name ? t(name) : t('未具名單位')) + (owner ? '（' + owner + '）' : '');
}
DJ.onDmg = function (v, src, tag, dot, effect) {
  if (!on || !run || pause || !(v > 0)) return;
  total += v;
  const who = whoName(src), key = JSON.stringify([who, tag, effect]);
  const r = br[key] || (br[key] = { who, tag, effect, sum: 0, max: 0, n: 0 });
  r.sum += v;
  if (!dot) { r.max = Math.max(r.max, v); r.n++; }
};
function tagName(tag, effect) {
  let label = '';
  if (tag && TAG_NAMES[tag]) label = TAG_NAMES[tag];
  else if (tag && D.SKILLS[tag]) label = D.SKILLS[tag].n;
  else if (tag?.startsWith('sum:')) {
    const type = tag.slice(4);
    label = SUM_SK_N[type] || (D.SUMMONS[type]?.n || type) + '技能';
  } else if (tag) label = tag;
  const damageType = DOT_NAMES[effect];
  if (damageType) return (label ? t(label) + '・' : '') + t(damageType);
  return label ? t(label) : t('普攻');
}
function distHtml() {
  const rows = Object.values(br).sort((a, b) => b.sum - a.sum), sum = rows.reduce((a, r) => a + r.sum, 0) || 1;
  const body = rows.length ? rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.who)}</td><td>${esc(tagName(r.tag, r.effect))}</td><td><div class="djpct"><i style="width:${(r.sum / sum * 100).toFixed(1)}%"></i><span>${(r.sum / sum * 100).toFixed(1)}%</span></div></td><td>${fmt(r.sum)}</td><td>${r.max ? fmt(r.max) : '—'}</td></tr>`).join('')
    : `<tr><td colspan="6" class="dim">${t('還沒有傷害紀錄，按「開始」打木頭人吧')}</td></tr>`;
  return `<h2>📊 ${t('傷害分布')}</h2>
    <p class="dim small">⚔ DPS ${fmt(time > 0.5 ? total / time : 0)}　💥 ${t('總傷害')} ${fmt(total)}　⏱ ${time.toFixed(1)}s</p>
    <div class="djtabw"><table class="djtab"><thead><tr><th>${t('排行')}</th><th>${t('角色')}</th><th>${t('傷害方式')}</th><th>${t('佔比')}</th><th>${t('總傷害')}</th><th>${t('最高單下')}</th></tr></thead><tbody>${body}</tbody></table></div>
    <p class="dim small">${t('中毒、流血是持續傷害，沒有單下傷害。')}</p>
    <div class="mbtns"><button class="btn" data-dj="dist">🔄 ${t('重新整理')}</button><button class="btn gold" data-close>${t('關閉')}</button></div>`;
}

// 門口
DJ.menu = function () {
  G.UI.modal(`<h2>🥋 ${t('武道訓練場')}</h2>
    <p>${t('裡面有一隻打不壞的大木頭人。可以把它的數值換成打贏過的地牢守護者，測試你和夥伴的 DPS。')}</p>
    <p class="dim small">${t('木頭人不會動也不會打人，但防禦、閃避、反彈會照那一層的守護者算。')}</p>
    <div class="mbtns"><button class="btn" data-close>${t('先不要')}</button><button class="btn gold big" data-dj="enter">🥋 ${t('進去訓練')}</button></div>`);
};
DJ.enter = function () {
  if (on || (G.CB && G.CB.duel()) || (G.DG && G.DG.active())) return;
  G.UI.closeModal(); G.W.stop();
  on = true; run = false; pause = false; floor = G.S.dgMax || 0;
  G.CB.clearMobs(); G.CB.clearZones();
  const r = Rm(), cx = (r.x0 + r.x1) / 2;
  G.W.teleport(cx, r.z1 - 3);
  G.CB.resetTeam(); cfg = snap(); // 第 49 輪：原本身上的 buff、護盾、召喚物都清掉，不會帶進來疊加
  const m = G.CB.mate(); if (m) { m.x = cx + (Math.random() - 0.5) * 3; m.z = r.z1 - 2; }
  spawn(); show();
  G.UI.toast(t('選好木頭人的數值，按「開始」就會自動打'));
};
function spawn() {
  G.CB.clearMobs();
  const r = Rm(), cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2 - 2, DU = D.DUNGEON;
  dummy = floor > 0 ? G.CB.spawnDummy(bossOf(floor), DU.lv(floor), DU.hpMul(floor), cx, cz) : G.CB.spawnDummy('slime', 1, 1, cx, cz);
  G.CB.peace(dummy, true); // 第 50 輪：還沒按開始，誰都不打
  total = 0; time = 0; br = {};
}
DJ.leave = function () {
  if (!on) return;
  on = false; run = false; pause = false; dummy = null;
  if (autoWas != null) { G.S.autoCast = autoWas; autoWas = null; }
  G.UI.closeModal(); G.CB.clearMobs(); G.CB.clearZones();
  const d = D.PLACES.dojo.door; G.W.teleport(d[0], d[1] + 0.8); if (G.NC) G.NC.back(); // 第 124 輪
  for (const u of G.CB.units) if (u.owner || u === G.CB.mate()) { u.x = d[0] - 1 - Math.random(); u.z = d[1] + 1.5; }
  G.CB.refresh(); const P = G.CB.player(); P.hp = P.max; show(); G.UI.hud(); G.game.save();
};
function start() {
  if (!dummy || !dummy.alive) spawn();
  total = 0; time = 0; br = {}; run = true; pause = false;
  G.CB.resetTeam(); cfg = snap(); // 第 49 輪：每次開始都從乾淨狀態算
  G.CB.peace(dummy, false); // 第 50 輪：開打
  dummy.st = []; dummy.mslMk = null; dummy.hp = dummy.max;
  if (autoWas == null) { autoWas = !!G.S.autoCast; G.S.autoCast = true; } // 訓練時自動放技能（離開時恢復原本的設定）
  G.CB.focus(dummy); show();
}
function stop() { run = false; G.CB.peace(dummy, true); clearDummy(); G.CB.focus(null); show(); } // 第 50 輪：按停止全體停手；第 53 輪：木頭人負面狀態全部清掉

// 第 49 輪：技能配置改了（暫停時改、或沒暫停直接開技能樹改）→ 清掉原本觸發的 buff、召喚物，DPS 重新計算
// 第 52 輪：木頭人身上的負面狀態（中毒、流血、破防…）清掉、補滿血
function clearDummy() { if (dummy) { dummy.st = []; dummy.mslMk = null; dummy.dotAcc = 0; dummy.hp = dummy.max; } }
function cfgCheck() { if (!on || snap() === cfg) return; G.CB.resetTeam(); clearDummy(); cfg = snap(); total = 0; time = 0; br = {}; G.UI.toast(t('技能配置改了：buff、召喚物清掉，DPS 重新計算')); show(); }
// 每一幀（game.js 呼叫）：回傳 true＝暫停中（戰鬥不要動）
DJ.frame = function (dt) {
  if (!on) return false;
  if (pause) { if (!G.UI.busy()) settings(); return true; }
  if (run) {
    time += dt;
    if (dummy && dummy.alive && G.CB.getFocus() !== dummy) G.CB.focus(dummy); // 一直盯著木頭人打
  }
  uiT -= dt; if (uiT <= 0) { uiT = 0.25; cfgCheck(); stats(); }
  return false;
};
const fmt = v => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e4 ? (v / 1e3).toFixed(1) + 'K' : String(Math.round(v)));
function stats() {
  if (!bar) return;
  const el = bar.querySelector('[data-djstat]'); if (!el) return;
  const dps = time > 0.5 ? total / time : 0;
  el.innerHTML = `<span>⚔ DPS <b>${fmt(dps)}</b></span><span>💥 ${t('總傷害')} <b>${fmt(total)}</b></span><span>⏱ <b>${time.toFixed(1)}s</b></span>`;
}
function show() {
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'djbar'; document.getElementById('app').appendChild(bar);
    bar.addEventListener('click', e => { const b = e.target.closest('[data-dj]'); if (b) { e.stopPropagation(); act(b.dataset.dj); } });
    bar.addEventListener('change', e => { if (e.target.matches('[data-djfloor]')) { floor = +e.target.value; run = false; spawn(); show(); } });
  }
  bar.hidden = !on || pause; if (!on || pause) return;
  const max = G.S.dgMax || 0, DU = D.DUNGEON;
  const opts = max ? Array.from({ length: max }, (_, i) => max - i).map(f => `<option value="${f}" ${f === floor ? 'selected' : ''}>${t('第 {n} 層', { n: f })} - ${esc(t(D.MOBS[bossOf(f)].n))}（Lv ${DU.lv(f)}）</option>`).join('')
    : `<option value="0">${t('練習用（Lv 1）')}</option>`;
  const dm = dummy;
  bar.innerHTML = `<div class="djrow"><b>🥋 ${t('武道訓練場')}</b>
      <select data-djfloor ${run ? 'disabled' : ''}>${opts}</select></div>
    <div class="djrow">
      ${run ? `<button class="btn sm" data-dj="stop">⏹ ${t('停止')}</button>` : `<button class="btn sm gold" data-dj="start">▶ ${t('開始')}</button>`}
      <button class="btn sm" data-dj="set">⚙ ${t('設定')}</button>
      <button class="btn sm" data-dj="reset">🧹 ${t('清空傷害')}</button>
      <button class="btn sm" data-dj="dist">📊 ${t('查看傷害分布')}</button>
      <button class="btn sm" data-dj="out">🏃 ${t('離開')}</button></div>
    <div class="djstat" data-djstat></div>
    ${dm ? `<div class="djdm dim small">🎯 ❤${fmt(dm.max)} 🛡${Math.round(dm.def)} 💨${Math.round(dm.dodge)}%${dm.thorns ? ` 🌵${dm.thorns}%` : ''}</div>` : ''}`;
  stats();
}
// 設定（暫停）：主角＋夥伴能力值、改技能
function settings() {
  pause = true; show();
  const P = G.CB.player(), m = G.CB.mate(), tab = DJ.tab || 'me';
  const body = tab === 'mate' && m ? G.UI.mateDetail() : G.UI.statsDetail(G.K.stats(G.S), G.CB.final(P));
  G.UI.modal(`<h2>⏸ ${t('暫停')}：${t('能力值與技能')}</h2>
    <div class="tabs"><button class="btn sm ${tab === 'me' ? 'on' : ''}" data-dj="tab:me">🛡 ${t('主角')}</button>${m ? `<button class="btn sm ${tab === 'mate' ? 'on' : ''}" data-dj="tab:mate">🤝 ${t('夥伴')}</button>` : ''}</div>
    <div class="pstats">${body}</div>
    <div class="mbtns"><button class="btn gold" data-dj="resume">▶ ${t('繼續')}</button><button class="btn" data-dj="tree">📜 ${t('我的技能樹')}</button>${m ? `<button class="btn" data-dj="mateSk">🤝 ${t('夥伴技能')}</button>` : ''}</div>`, true);
}
function act(k) {
  const [a, v] = k.split(':');
  if (a === 'enter') DJ.enter();
  if (a === 'start') start();
  if (a === 'stop') stop();
  if (a === 'reset') { total = 0; time = 0; br = {}; clearDummy(); stats(); G.UI.toast(t('傷害紀錄清空了，重新計算')); } // 第 50 輪
  if (a === 'dist') G.UI.modal(distHtml()); // 第 50 輪
  if (a === 'out') DJ.leave();
  if (a === 'set') { DJ.tab = 'me'; settings(); }
  if (a === 'tab') { DJ.tab = v; settings(); }
  if (a === 'resume') { pause = false; G.UI.closeModal(); G.CB.refresh(); cfgCheck(); show(); }
  if (a === 'tree') { G.UI.closeModal(); G.TR.open(); }
  if (a === 'mateSk') { G.UI.closeModal(); if (G.GD.openMate) G.GD.openMate(); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dj]'); if (!b || b.closest('#djbar')) return;
  act(b.dataset.dj);
});
})();
