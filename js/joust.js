// 比武大會
//   騎馬衝鋒（joust）：衝鋒前從學會的技能選最多 3 個 buff → 雙方自動衝鋒對拼數值，最多三回合，HP 歸零者輸；三回合都沒人倒＝平手
//   劍術比武（duel）：第 18 輪改成在競技場即時對打（js/combat.js）
//   狀態：流血 bleed、中毒 poison、致盲 blind、破防 brk、虛弱 weak、緩速 slow、加速 aspd、舉盾 guard、要塞 fort、減傷 dr、暈眩 stun
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, A = G.A, SK = G.SK, px = A.px, t = (s, p) => G.t(s, p), J = G.J = {};
const VW = 320, VH = 180;
let M = null, root, cv, g, ui, msgEl;
J.active = () => (M ? M.mode : null);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const R = () => Math.random();
const pct = v => Math.round(v);
const DEBUFFS = ['bleed', 'poison', 'blind', 'brk', 'weak', 'slow'];
const ST_COL = { bleed: '#e53935', poison: '#7cb342', blind: '#fff59d', brk: '#8d6e63', weak: '#ab47bc', slow: '#5c6bc0', aspd: '#29b6f6', pow: '#ff7043', guard: '#90caf9', fort: '#ffd54f' };


function oppLook(o) { return { body: '#b0b6c3', trim: '#5f6675', ears: null, tail: null, plume: o.color, tabard: o.color, human: true, emblem: '#fff', shield: o.color }; }
J.start = function (mode, idx) {
  if (mode === 'duel') return G.CB.startDuel(idx); // 劍術比武改成即時（combat.js）
  const S = G.S, st = K.stats(S), list = D.JOUST, o = list[idx];
  if (mode === 'joust' && !st.horse) { G.UI.toast(t('要先有一匹馬才能參加騎馬衝鋒')); return false; }
  root = document.getElementById('match'); root.hidden = false;
  root.innerHTML = `<canvas id="jcv" width="${VW}" height="${VH}"></canvas><div id="jtop"></div><div id="jmsg"></div><div id="jui"></div>`;
  cv = root.querySelector('#jcv'); g = cv.getContext('2d'); g.imageSmoothingEnabled = false; ui = root.querySelector('#jui'); msgEl = root.querySelector('#jmsg');
  M = { mode, idx, o, st, look: K.look(S), olook: oppLook(o), t: 0, pt: 0, fx: [], txt: [] };
  M.phase = 'prep'; M.pass = 0; M.mx = 40; M.ox = VW - 40; M.cards = G.BC.list().slice(0, 3); prepUI();
  G.UI.hud(); top(); G.game.save();
  if (!J._bound) { J._bound = true; addEventListener('keydown', key); }
  return true;
};
function key(e) {
  if (!M) return;
  if (M.phase === 'result' && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); end(); return; }
  if (M.mode === 'joust' && M.phase === 'prep' && e.key === 'Enter') { e.preventDefault(); goJoust(); }
}
function say(s, dur = 1.4) { msgEl.innerHTML = s ? `<span>${s}</span>` : ''; M.msgT = dur; }
function end() { G.BC.ctx = []; root.hidden = true; root.innerHTML = ''; M = null; if (G.CB) G.CB.refresh(); G.UI.hud(); G.game.save(); }
function float(x, y, txt, col, big) { const n = M.txt.filter(o => Math.abs(o.x - x) < 30 && o.t > 0.75).length; M.txt.push({ x: x + (n % 2 ? 14 : 0), y: y - n * 13, txt, col, t: 1.1, big }); }
function sparks(x, y, col, n = 10) { for (let i = 0; i < n; i++) M.fx.push({ x, y, vx: (R() - 0.5) * 120, vy: -R() * 90, t: 0.7, c: col }); }
function fighterFromStats(st) {
  return { atk: st.joustAtk, def: st.def, crit: st.crit, critDmg: st.critDmg, dodge: st.dodge, blk: st.blk, thorns: st.thorns, leech: st.leech, regen: st.regen, rageAtk: st.ps.rageAtk || 0, dotAmp: 0 };
}
function fighterFromOpp(o) {
  return { atk: o.atk * (1 + o.spd * 0.04), def: o.def, crit: D.BASE_CRIT + o.skill * 10, critDmg: 0, dodge: o.skill * 8, blk: 5 + o.skill * 10, thorns: 0, leech: 0, regen: 0, rageAtk: 0, dotAmp: 0 };
}

// ── 共用：一次攻擊 ───────────────────────────────────────────────────
// a＝攻擊方、d＝防守方；opt：mul 倍率、crit 強制暴擊、critAdd 額外暴擊傷害%、critP 額外暴擊率、dr 減傷%、missAdd 額外落空%、defMul 防禦倍率、blkAdd 額外格擋%
function strike(a, d, opt = {}) {
  if (R() * 100 < d.dodge + (opt.missAdd || 0)) return { miss: true, dmg: 0 };
  const atk = a.atk * (1 - Math.min(0.8, opt.weak || 0)) * (opt.mul || 1) * (0.85 + R() * 0.3);
  const def = d.def * (opt.defMul == null ? 1 : opt.defMul);
  let dmg = atk * 1.6 * 100 / (100 + def);
  const crit = opt.crit || R() * 100 < a.crit + (opt.critP || 0);
  if (crit) dmg *= D.CRIT_MUL + ((a.critDmg || 0) + (opt.critAdd || 0)) / 100;
  const blk = R() * 100 < d.blk + (opt.blkAdd || 0);
  if (blk) dmg *= 0.3;
  if (opt.dr) dmg *= 1 - Math.min(80, opt.dr) / 100;
  return { dmg: Math.max(1, Math.round(dmg)), crit, blk };
}
function fmtHit(r) { return r.miss ? t('閃避！') : (r.crit ? t('暴擊！') + ' ' : '') + (r.blk ? t('格擋') + ' ' : '') + '-' + r.dmg; }

// ── 騎馬衝鋒 ─────────────────────────────────────────────────────────
function prepUI() {
  G.BC.ctx = M.cards.slice(); M.st = K.stats(G.S);
  const st = M.st, o = M.o;
  const oppB = o.jb.length ? o.jb.map(([k, v]) => `<span class="ob">${t(D.JB[k], { v })}</span>`).join('') : `<span class="dim">${t('沒有')}</span>`;
  const prize = o.legend && !G.S.wins.joust.includes(M.idx) ? `<div class="pinfo">🏆 ${t('第一次打贏的獎品')}：<b>${t(legendItem(o.legend).n)}</b></div>` : '';
  ui.innerHTML = `<div class="prep">
    <div class="ptitle">🐎 ${t('騎馬衝鋒：三回合，比誰剩下的體力比例多')}</div>
    <div class="pinfo">${t('你')}：⚔${st.joustAtk}（${t('含長槍、馬速')}） 🛡${st.def} ❤${st.hp} 💥${pct(st.crit)}%　｜　${t('對手 buff')}：${oppB}</div>${prize}
    ${G.BC.list().length ? `<div class="pinfo">🃏 ${t('帶 Boss 卡上場（最多 3 張）')}：<span class="jcards">${G.BC.sorted().map(id => `<button class="chip2 ${M.cards.includes(id) ? 'on' : ''}" data-jcard="${id}">${G.BC.mini(id, 22)} ${G.BC.effText(id, G.S.cards[id].lv)}</button>`).join('')}</span></div>` : ''}
    <div class="pbtn"><button class="btn big gold" data-jgo>🐎 ${t('開始衝鋒！')}</button><button class="btn sm ghost" data-jquit>${t('棄權')}</button></div></div>`;
  ui.onpointerdown = e => {
    const b = e.target.closest('button'); if (!b) return; e.preventDefault();
    if (b.dataset.jgo != null) goJoust();
    if (b.dataset.jcard) { const id = b.dataset.jcard, i = M.cards.indexOf(id); if (i >= 0) M.cards.splice(i, 1); else if (M.cards.length < 3) M.cards.push(id); else G.UI.toast(t('最多帶 3 張')); prepUI(); }
    if (b.dataset.jquit != null) finish(false, true);
  };
}
const legendItem = ([type, id]) => ({ armor: D.ARMORS, sword: D.SWORDS, shield: D.SHIELDS, horse: D.HORSES, lance: D.LANCES }[type][id]);
J.legendItem = legendItem;
function buffObj(list) { const b = {}; for (const [k, v] of list) b[k] = (b[k] || 0) + v; return b; }
function goJoust() {
  G.BC.ctx = M.cards.slice(); M.st = K.stats(G.S); // Boss 卡：選到的效果加進這場衝鋒
  const st = M.st, o = M.o;
  M.me = Object.assign(fighterFromStats(st), { hp: st.hp, max: st.hp, b: {}, bleed: 0, poison: 0 });
  M.op = Object.assign(fighterFromOpp(o), { hp: o.hp, max: o.hp, b: buffObj(o.jb), bleed: 0, poison: 0 });
  G.game.save();
  M.phase = 'intro'; M.pt = 0; M.pass = 1;
  ui.innerHTML = `<button class="btn sm ghost" data-jquit>${t('棄權')}</button>`;
  ui.onpointerdown = e => { const b = e.target.closest('button'); if (b && b.dataset.jquit != null) { e.preventDefault(); finish(false, true); } };
  say(t('第 {n} 回合', { n: 1 }), 1.2); top();
}
function passHit(a, d, pass) {
  const b = a.b;
  let mul = 1 + (b.atk || 0) / 100;
  if (a.rageAtk && a.hp < a.max * 0.5) mul *= 1 + a.rageAtk / 100; // 熱血沸騰
  if (pass === 1) mul *= 1 + (b.first || 0) / 100;
  if (d.b.weaken) mul *= 1 - d.b.weaken / 100;
  let gamble = 0;
  if (b.gamble) { gamble = R() < 0.5 ? 1 : -1; mul *= gamble > 0 ? 1 + b.gamble / 100 : 0.6; }
  const thunder = pass === 3 && b.thunder;
  const r = strike(a, d, { mul, crit: thunder, critAdd: thunder ? b.thunder : 0, critP: b.crit || 0, dr: d.b.dr, missAdd: a.blinded || 0, defMul: 1 - (b.break || 0) / 100 });
  r.gamble = gamble;
  const th = (d.b.thorns || 0) + (d.thorns || 0);
  r.thorn = !r.miss && th ? Math.max(1, Math.round(r.dmg * th / 100)) : 0;
  r.leech = !r.miss && a.leech ? Math.round(r.dmg * a.leech / 100) : 0;
  r.counter = 0;
  if (!r.miss && b.poison) { d.poison += a.atk * b.poison / 100; r.poison = 1; }
  return r;
}
function resolvePass() {
  const me = M.me, op = M.op, p = M.pass;
  // 致盲：對手身上的 blind buff 讓「我」比較打不中
  me.blinded = op.b.blind || 0; op.blinded = me.b.blind || 0;
  const r1 = passHit(me, op, p), r2 = passHit(op, me, p);
  op.hp -= r1.dmg; me.hp -= r2.dmg; me.hp -= r1.thorn + r2.counter; op.hp -= r2.thorn + r1.counter;
  me.hp += r1.leech; op.hp += r2.leech;
  const tag = r => (r.gamble > 0 ? '🎲 ' : r.gamble < 0 ? '🎲✗ ' : '');
  float(250, 70, tag(r1) + fmtHit(r1), r1.crit ? '#ffeb3b' : '#fff', r1.crit); float(80, 112, tag(r2) + fmtHit(r2), '#ff8a80', r2.crit);
  if (r1.thorn) float(80, 96, t('反彈') + ' -' + r1.thorn, '#ce93d8');
  if (r2.thorn) float(250, 54, t('反彈') + ' -' + r2.thorn, '#ce93d8');
  if (r1.leech) float(80, 128, '+' + r1.leech, '#69f0ae');
  if (r1.bleed) float(250, 40, t('流血！'), ST_COL.bleed); if (r1.poison) float(250, 40, t('中毒！'), ST_COL.poison);
  if (r2.bleed) float(80, 80, t('流血！'), ST_COL.bleed); if (r2.poison) float(80, 80, t('中毒！'), ST_COL.poison);
  if (!r1.miss) sparks(170, 100, (D.LANCES[K.vis(G.S, 'lance')] || D.LANCES.wood).color, 14);
  if (!r2.miss) sparks(150, 110, '#e0e0e0', 8);
  M.res = { r1, r2 };
  // 回合結束：流血（結算一次）、中毒（每回合）、回血
  for (const [f, x, y] of [[me, 80, 128], [op, 250, 86]]) {
    const dot = Math.round(f.bleed + f.poison); f.bleed = 0;
    if (dot > 0) { f.hp -= dot; float(x, y - 30, '☠ -' + dot, ST_COL.poison); }
    if (f.hp > 0) { const h = Math.round(f.max * ((f.b.mend || 0) + (f.regen || 0) * 5) / 100); if (h > 0) { f.hp = Math.min(f.max, f.hp + h); float(x, y, '+' + h, '#69f0ae'); } }
  }
  me.hp = Math.max(0, Math.min(me.max, me.hp)); op.hp = Math.max(0, Math.min(op.max, op.hp));
  top();
}
function joustTick(dt) {
  M.t += dt; M.pt += dt;
  if (M.phase === 'intro' && M.pt > 1.1) { M.phase = 'charge'; M.pt = 0; M.mx = 40; M.ox = VW - 40; }
  if (M.phase === 'charge') {
    const v = 55 + M.pt * 90;
    M.mx += v * dt; M.ox -= v * dt;
    if (M.ox - M.mx < 40) { M.phase = 'impact'; M.pt = 0; resolvePass(); }
  }
  if (M.phase === 'impact') {
    M.mx += 70 * dt * Math.max(0, 1 - M.pt); M.ox -= 70 * dt * Math.max(0, 1 - M.pt);
    if (M.pt > 2.2) {
      const me = M.me, op = M.op;
      if (me.hp <= 0 || op.hp <= 0) finish(op.hp <= 0 && me.hp > 0 ? true : me.hp <= 0 && op.hp > 0 ? false : null);
      else if (M.pass >= D.JOUST_PASSES) { const a = me.hp / me.max, b = op.hp / op.max; finish(Math.abs(a - b) < 0.02 ? null : a > b); }
      else { M.pass++; M.phase = 'intro'; M.pt = 0; say(t('第 {n} 回合', { n: M.pass }), 1.1); top(); }
    }
  }
  drawJoust(dt);
}
function bg() {
  const sky = g.createLinearGradient(0, 0, 0, 70); sky.addColorStop(0, '#8fd3ff'); sky.addColorStop(1, '#d8f1ff');
  g.fillStyle = sky; g.fillRect(0, 0, VW, 70);
  for (let i = 0; i < 4; i++) { const x = (i * 97 + M.t * 4) % (VW + 40) - 30; px(g, x, 12 + i * 7, 26, 6, '#fff'); px(g, x + 5, 8 + i * 7, 14, 5, '#fff'); }
  px(g, 0, 44, VW, 30, '#8a5a3b'); px(g, 0, 44, VW, 3, '#a8744c');
  for (let x = 0; x < VW; x += 64) g.drawImage(A.crowd(x, Math.floor(M.t * 3) % 2), x, 40);
  for (let x = 0; x < VW; x += 64) g.drawImage(A.crowd(x + 9, Math.floor(M.t * 3 + 1) % 2), x + 20, 54);
  for (let x = 8; x < VW; x += 40) { const col = ['#e53935', '#1e88e5', '#ffb300', '#43a047'][(x / 40) % 4 | 0]; px(g, x, 70, 22, 6, col); px(g, x + 6, 76, 10, 4, col); }
  px(g, 0, 78, VW, VH - 78, '#f2dfae');
  for (let i = 0; i < 60; i++) px(g, (A.hash(i, 1) * VW) | 0, 80 + ((A.hash(i, 2) * 100) | 0), 2, 1, '#e5cd93');
}
function drawFx(dt) {
  for (const f of M.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 200 * dt; px(g, f.x, f.y, 3, 2, f.c); }
  M.fx = M.fx.filter(f => f.t > 0);
  g.textAlign = 'center';
  for (const x of M.txt) {
    x.t -= dt; x.y -= 14 * dt;
    g.font = `bold ${x.big ? 15 : 11}px monospace`; g.lineWidth = 3; g.strokeStyle = '#2b1d18'; g.fillStyle = x.col;
    g.strokeText(x.txt, x.x, x.y); g.fillText(x.txt, x.x, x.y);
  }
  M.txt = M.txt.filter(x => x.t > 0);
}
function drawJoust(dt) {
  bg();
  const impact = M.phase === 'impact';
  const moving = M.phase === 'charge' || (M.phase === 'impact' && M.pt < 0.6), fr = moving ? Math.floor(M.t * 12) % 4 : 0;
  const hitO = M.phase !== 'charge' && M.phase !== 'intro' && M.res && !M.res.r1.miss, hitM = M.phase !== 'charge' && M.phase !== 'intro' && M.res && !M.res.r2.miss;
  const oDown = M.op && M.op.hp <= 0, mDown = M.me && M.me.hp <= 0;
  const fall = Math.min(1, (M.phase === 'impact' ? M.pt : 1) * 2) * 0.9;
  const riderMotion = (hit, result) => ({
    broken: Boolean(hit), charge: moving,
    recoil: Boolean(hit && impact && M.pt < .2),
    guard: Boolean(result?.blk && impact && M.pt < .35),
  });
  const orider = A.flip(A.rider(M.olook, 'black', fr, 'iron', riderMotion(hitO, M.res?.r1)));
  const opad = orider.height - 59;
  const oo = orider.width - 38; // 翻轉後馬的位置要對齊
  g.save(); if (oDown) { g.translate(M.ox, 104); g.rotate(-fall); g.drawImage(orider, -oo, -55 - opad); } else g.drawImage(orider, M.ox - oo, 49 - opad); g.restore();
  px(g, 0, 112, VW, 6, '#c98b52'); px(g, 0, 112, VW, 1, '#e0a970'); for (let x = 4; x < VW; x += 24) px(g, x, 108, 4, 14, '#8a5a3b');
  const me = A.rider(M.look, K.vis(G.S, 'horse'), fr, K.vis(G.S, 'lance'), riderMotion(hitM, M.res?.r2));
  const mpad = me.height - 59;
  g.save(); if (mDown) { g.translate(M.mx, 150); g.rotate(fall); g.drawImage(me, -38, -55 - mpad); } else g.drawImage(me, M.mx - 38, 89 - mpad); g.restore();
  // 中毒層數
  if (M.op && M.op.poison > 0) { px(g, M.ox - 6, 50, 8, 8, ST_COL.poison); }
  if (M.me && M.me.poison > 0) { px(g, M.mx - 6, 92, 8, 8, ST_COL.poison); }
  drawFx(dt || 0);
}

// ── 共用 ─────────────────────────────────────────────────────────────
function top() {
  if (!M) return;
  const el = root.querySelector('#jtop'), o = M.o;
  const bar = (f, op) => f ? `<div class="hpb ${op ? 'op' : ''}"><i style="width:${f.hp / f.max * 100}%"></i><span>${Math.ceil(f.hp)}/${f.max}</span></div>` : '';
  const mid = M.pass ? t('第 {n} 回合', { n: M.pass }) + ` / ${D.JOUST_PASSES}` : t('準備');
  el.innerHTML = `<div class="jside"><b>${t('{n} 爵士', { n: esc(G.S.name) })}</b>${bar(M.me)}</div><div class="jmid">${mid}</div><div class="jside r"><b>${t(o.n)}</b>${bar(M.op, true)}</div>`;
}
function finish(win, quit) {
  const S = G.S, o = M.o, list = S.wins[M.mode];
  M.phase = 'result'; M.pt = 0;
  let h, xp;
  if (win) {
    const first = !list.includes(M.idx);
    S.gold += o.reward; S.stats[M.mode]++; xp = D.XP.win[M.idx];
    if (first) list.push(M.idx);
    h = `<b class="big">🏆 ${t('勝利！')}</b><br>💰 +${o.reward}`;
    if (first && o.pet) { G.game.addPet(S, o.pet); h += `<br>🐾 ${t('{n} 被你的英姿感動，加入了隊伍！', { n: t(D.PETS[o.pet].n) })}`; }
    if (first && o.legend) {
      const [type, id] = o.legend, it = legendItem(o.legend), own = S[type + 's'];
      if (!own.includes(id)) own.push(id);
      if (type === 'horse') G.W.syncStable();
      h += `<br>🏆 ${t('獲得傳說裝備：{n}！', { n: t(it.n) })}`;
    }
    if (first && M.idx + 1 < (M.mode === 'joust' ? D.JOUST : D.DUEL).length) h += `<br>${t('解鎖下一位對手！')}`;
    if (G.FR) h += G.FR.arenaCup(M.mode);
  } else if (win === null) { xp = D.XP.draw; h = `<b class="big">${t('平手')}</b><br>${t('三回合下來不分上下，裁判宣布平手。')}`; }
  else { xp = quit ? 0 : D.XP.lose; S.gold += quit ? 0 : D.CONSOLATION; S.stats.lose++; h = `<b class="big bad">${quit ? t('棄權了') : t('輸了…')}</b>${quit ? '' : `<br>💰 +${D.CONSOLATION}（${t('安慰獎')}）`}<br>${t('回去把盔甲塞滿、點點技能再來！')}`; }
  if (xp) { const up = SK.gainXp(S, xp); h += `<br>⭐ EXP +${xp}`; if (up) h += `<br><b class="big">${t('升級！Lv {n}', { n: S.lv })}</b> ${t('技能點 +{n}', { n: up * D.SP_PER_LV })}`; }
  say(h, 999); top();
  ui.innerHTML = `<button class="btn big gold" data-jend>${t('回到村莊')}</button>`;
  ui.onpointerdown = e => { const b = e.target.closest('button'); if (b && b.dataset.jend != null) { e.preventDefault(); end(); } };
  G.game.save();
}
J.tick = function (dt) {
  if (!M) return;
  if (M.msgT != null) { M.msgT -= dt; if (M.msgT <= 0 && M.phase !== 'result') { msgEl.innerHTML = ''; M.msgT = null; } }
  if (M.phase === 'result' || M.phase === 'prep') { M.t += dt; M.pt += dt; drawJoust(dt); return; }
  joustTick(dt);
};
})();
