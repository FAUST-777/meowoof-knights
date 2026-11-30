// 第 26 輪：教堂地牢（G.DG）— 跟修女說話 → 選曾經到過的層數 → 傳送到地牢房間
//   每層一隻守護者。已選卡片整趟有效，從高樓層出發時可以多選。
window.G = window.G || {};
(function () {
const D = G.D, A = G.A, t = (s, p) => G.t(s, p), DG = G.DG = {};
let run = null, bar = null, sel = 0;
const Rm = () => D.DUNGEON.room;
DG.active = () => !!run;
const bossOf = f => D.DUNGEON.bosses[(f - 1) % D.DUNGEON.bosses.length];
const nunPic = () => `<img class="pxi" src="${A.npc('church', 0).toDataURL()}" style="height:56px" alt="">`;

DG.menu = function () {
  const S = G.S, max = (S.dgMax || 0) + 1; if (!sel || sel > max) sel = max;
  if (G.FQ.offer('church')) return;
  const line = t(D.NUN_LINES[Math.floor(Math.random() * D.NUN_LINES.length)]), b = bossOf(sel), DU = D.DUNGEON;
  const floors = Array.from({ length: max }, (_, i) => i + 1).map(f => `<button class="chip2 ${f === sel ? 'on' : ''}" data-dg="sel:${f}">${f}</button>`).join('');
  G.UI.modal(`<div class="story talk">${nunPic()}<p><b>⛪ ${t('修女')}</b><br>「${line}」</p></div>
    <p>${t('最深到過第 {n} 層。要從第幾層開始？', { n: S.dgMax || 0 })}</p><div class="chips dgfloors">${floors}</div>
    <p class="small">${t('第 {f} 層的守護者：{b}（Lv {l}）', { f: sel, b: t(D.MOBS[b].n), l: DU.lv(sel) })}<br>${t('過關獎勵')}：💰${DU.gold(sel)} ⭐${DU.xp(sel)} 🥫${DU.cans(sel)}</p>
    <p class="dim small">${G.BC.list().length ? t('從第 {floor} 層或更深處開始時，開場最多可選 {max} 張 Boss 卡。之後每層可從剩下的卡三選一，效果持續到離開地牢。', { floor: DU.openingCardFloor, max: DU.openingCardLimit }) : t('打倒世界上的王拿到 Boss 卡，下地牢時每一層可以選一張加 buff。')}</p>
    <div class="mbtns"><button class="btn" data-close>${t('先不要')}</button><button class="btn gold big" data-dg="go">🕯 ${t('下去第 {n} 層', { n: sel })}</button></div>`);
};
DG.start = function (f) {
  if (run || (G.CB && G.CB.duel())) return;
  G.UI.closeModal(); G.W.stop();
  run = { floor: f, used: [] }; G.BC.ctx = [];
  G.CB.clearMobs(); G.W.teleport(0, Rm().z1 - 3);
  const P = G.CB.player(); G.CB.refresh(); P.hp = P.max; P.st = []; P.cds = {};
  for (const u of G.CB.units) if (u.owner || u === G.CB.mate()) { u.x = (Math.random() - 0.5) * 3; u.z = Rm().z1 - 2; }
  floor(f >= D.DUNGEON.openingCardFloor);
};
function showBar() {
  if (!bar) { bar = document.createElement('div'); bar.id = 'dgbar'; document.getElementById('app').appendChild(bar); bar.addEventListener('click', e => { const b = e.target.closest('[data-dg]'); if (b) { e.stopPropagation(); if (G.UI.confirm(t('要撤退回教堂嗎？'), b)) DG.leave(); } }); }
  bar.hidden = !run; if (!run) return;
  const ctx = G.BC.ctx.map(id => `<span title="${t(D.MOBS[id].n)}">🃏${D.CARDS[id] ? BC_icon(id) : ''}</span>`).join('');
  bar.innerHTML = `<b>🕯 ${t('地牢 第 {n} 層', { n: run.floor })}</b>${ctx}<button class="btn sm" data-dg="out">🏃 ${t('撤退')}</button>`;
}
const BC_icon = id => ({ skillDmg: '✨', atkP: '⚔', defP: '🛡', hpP: '❤', crit: '💥', critDmg: '🔥', aspd: '⚡', leech: '🩸', cdr: '⏳', thorns: '🌵', blk: '🛡', dodge: '💨', regen: '💚' }[D.CARDS[id].eff] || '');
// 每一層：先選卡（有的話）→ 守護者出現
function floor(openingDraft = false) {
  showBar();
  const O = D.CARD_EFF_ORDER, ord = id => { const i = O.indexOf(D.CARDS[id].eff); return i < 0 ? 99 : i; };
  const left = G.BC.list().filter(id => !run.used.includes(id)).sort((a, b) => ord(a) - ord(b) || G.D.cardVal(b, G.S.cards[b].lv) - G.D.cardVal(a, G.S.cards[a].lv)); // 第 55 輪：同類效果排在一起
  if (!left.length) { spawn(); return; }
  if (openingDraft) {
    const limit = Math.min(D.DUNGEON.openingCardLimit, left.length);
    run.pick = { limit, options: new Set(left), chosen: new Set() };
    G.UI.modal(`<h2>🃏 ${t('第 {n} 層：開場 Boss 卡', { n: run.floor })}</h2>
      <p class="dim small">${t('從持有的 Boss 卡中選最多 {max} 張，效果持續到離開地牢。', { max: limit })}</p>
      <div class="bcards pick opening-pick">${left.map(id => G.BC.cardHtml(id, { attr: `data-dgcard="${id}" role="button" tabindex="0" aria-pressed="false"` })).join('')}</div>
      <div class="mbtns"><span data-dgpicked aria-live="polite">${t('已選 {n}／{max} 張', { n: 0, max: limit })}</span><button class="btn gold" data-dg="cards">${t('不選，直接開打')}</button></div>`, true);
    return;
  }
  const pick = left.slice().sort(() => Math.random() - 0.5).slice(0, 3).sort((a, b) => ord(a) - ord(b));
  run.pick = { options: new Set(pick) };
  G.UI.modal(`<h2>🃏 ${t('第 {n} 層：選一張 Boss 卡', { n: run.floor })}</h2><p class="dim small">${t('選到的卡片效果一直到離開地牢都有效；每張只能用一次。')}</p>
    <div class="bcards pick">${pick.map(id => G.BC.cardHtml(id, { attr: `data-dgcard="${id}" role="button"` })).join('')}</div>
    <div class="mbtns"><button class="btn sm ghost" data-dgcard="">${t('不選，直接開打')}</button></div>`, true);
}
function spawn() {
  const f = run.floor, id = bossOf(f), DU = D.DUNGEON, r = Rm();
  const u = G.CB.spawnMob(id, DU.lv(f), 0, r.z0 + 7, true);
  u.dg = true; u.max = u.hp = Math.round(u.max * DU.hpMul(f)); u.atk *= DU.atkMul || 1; u.aggro = 40; u.home = { x: 0, z: r.z0 + 9 }; // 第 37 輪：再強 1.5 倍
  run.boss = u; G.CB.focus(u);
  // 第 27 輪：王身邊有很多小怪（越下面越多、越強）
  const pool = DU.minionPool, top = Math.min(pool.length - 1, Math.floor(f * 0.9)), from = Math.max(0, top - 3), n = DU.minions(f);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, mid = pool[from + Math.floor(Math.random() * (top - from + 1))];
    const m = G.CB.spawnMob(mid, Math.max(1, DU.lv(f) - 3), Math.max(r.x0 + 2, Math.min(r.x1 - 2, Math.cos(a) * 6)), r.z0 + 9 + Math.sin(a) * 4, false, true);
    m.dg = true; m.minionOf = u; m.aggro = 40; m.home = { x: m.x, z: m.z };
  }
  G.UI.toast(t('第 {f} 層的守護者「{n}」帶著 {m} 隻手下出現了！', { f, n: t(D.MOBS[id].n), m: n }));
}
DG.onKill = function (u) {
  if (!run || u !== run.boss) return;
  const S = G.S, f = run.floor, DU = D.DUNGEON, gold = DU.gold(f), xp = DU.xp(f), cans = DU.cans(f);
  S.gold += gold; S.cans += cans; S.dgMax = Math.max(S.dgMax || 0, f); run.boss = null; G.CB.dropMinions(u);
  const levels = G.SK.gainXp(S, xp);
  if (levels) {
    G.CB.refresh();
    const player = G.CB.player(); player.hp = player.max;
    G.UI.toast(t('升級！Lv {n}', { n: S.lv }) + '　' + t('技能點 +{n}', { n: levels * D.SP_PER_LV }));
  }
  G.game.save(); G.UI.hud();
  G.UI.modal(`<h2>🏆 ${t('第 {n} 層通過！', { n: f })}</h2><p class="big"><b>💰 +${gold}　⭐ +${xp}　🥫 +${cans}</b></p>
    <p class="dim small">${t('下一層的守護者：{b}（Lv {l}）', { b: t(D.MOBS[bossOf(f + 1)].n), l: DU.lv(f + 1) })}</p>
    <div class="mbtns"><button class="btn" data-dg="out">🏃 ${t('撤退回教堂')}</button><button class="btn gold big" data-dg="next">⬇ ${t('繼續往下（第 {n} 層）', { n: f + 1 })}</button></div>`, true);
};
DG.leave = function (msg) {
  if (!run) return;
  run = null; G.BC.ctx = []; G.UI.closeModal(); G.CB.clearMobs();
  const d = D.PLACES.church.door; G.W.teleport(d[0], d[1] + 0.8); if (G.NC) G.NC.back(); // 第 124 輪：從噴水池／凱莫堡的修女下去的，回到原地
  for (const u of G.CB.units) if (u.owner || u === G.CB.mate()) { u.x = d[0] - 1 - Math.random(); u.z = d[1] + 1.5; }
  showBar(); G.CB.refresh(); const P = G.CB.player(); P.hp = P.max; G.UI.hud(); G.game.save();
  if (msg) G.UI.toast(msg);
};
DG.fail = () => DG.leave(t('你在地牢倒下了……修女把你拖回了教堂'));
function acceptCards(ids) {
  run.pick = null;
  run.used.push(...ids); G.BC.ctx.push(...ids);
  if (ids.length) G.CB.refresh();
  if (ids.length === 1) G.UI.toast('🃏 ' + G.BC.effText(ids[0], G.S.cards[ids[0]].lv));
  G.UI.closeModal(); showBar(); spawn();
}
function pickCard(c) {
  const pick = run?.pick;
  if (!pick) return;
  const id = c.dataset.dgcard;
  if (id && !pick.options.has(id)) return;
  if (!pick.chosen) { acceptCards(id ? [id] : []); return; }
  if (!id) return;
  if (pick.chosen.has(id)) pick.chosen.delete(id);
  else if (pick.chosen.size < pick.limit) pick.chosen.add(id);
  const on = pick.chosen.has(id);
  c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on));
  document.querySelector('[data-dgpicked]').textContent = t('已選 {n}／{max} 張', { n: pick.chosen.size, max: pick.limit });
  document.querySelector('[data-dg="cards"]').textContent = t(pick.chosen.size ? '確認選卡並開打' : '不選，直接開打');
}
document.addEventListener('keydown', e => {
  if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
  const card = e.target.closest?.('.opening-pick [data-dgcard]');
  if (card && run?.pick?.chosen) { e.preventDefault(); pickCard(card); }
});
document.addEventListener('click', e => {
  const c = e.target.closest('[data-dgcard]');
  if (c) { pickCard(c); return; }
  const b = e.target.closest('[data-dg]'); if (!b || b.closest('#dgbar')) return;
  const [k, v] = b.dataset.dg.split(':');
  if (k === 'sel') { sel = +v; DG.menu(); }
  if (k === 'go') DG.start(sel);
  if (k === 'cards' && run?.pick?.chosen) acceptCards([...run.pick.chosen]);
  if (k === 'next' && run) { G.UI.closeModal(); run.floor++; const P = G.CB.player(); P.hp = Math.min(P.max, P.hp + P.max * 0.3); floor(); }
  if (k === 'out') DG.leave(t('平安回到教堂了'));
});
})();
