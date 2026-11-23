// 比武大會
//   騎馬衝鋒（joust）：衝鋒前從學會的技能選最多 3 個 buff → 雙方自動衝鋒對拼數值，最多三回合，HP 歸零者輸；三回合都沒人倒＝平手
//   劍術比武（duel）：全自動對打；依「比武設定」的 3 個主動技能順序自動施放，開打前套上 3 個 buff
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

// ── 劍術比武的配置：3 個主動技能（照順序優先施放）＋3 個 buff ────────────
J.duelSkills = S => { const have = SK.actives(S), sel = ((S.duel && S.duel.sk) || []).filter(id => have.includes(id)); return (sel.length ? sel : have).slice(0, D.DUEL_SK_MAX); };
J.duelBuffs = S => ((S.duel && S.duel.buf) || []).filter(id => SK.eff(S, id) && D.SKILLS[id] && D.SKILLS[id].jb).slice(0, D.JB_MAX);

function oppLook(o) { return { body: '#b0b6c3', trim: '#5f6675', ears: null, tail: null, plume: o.color, tabard: o.color, human: true, emblem: '#fff', shield: o.color }; }
J.start = function (mode, idx) {
  const S = G.S, st = K.stats(S), list = mode === 'joust' ? D.JOUST : D.DUEL, o = list[idx];
  if (mode === 'joust' && !st.horse) { G.UI.toast(t('要先有一匹馬才能參加騎馬衝鋒')); return false; }
  root = document.getElementById('match'); root.hidden = false;
  root.innerHTML = `<canvas id="jcv" width="${VW}" height="${VH}"></canvas><div id="jtop"></div><div id="jmsg"></div><div id="jui"></div>`;
  cv = root.querySelector('#jcv'); g = cv.getContext('2d'); g.imageSmoothingEnabled = false; ui = root.querySelector('#jui'); msgEl = root.querySelector('#jmsg');
  M = { mode, idx, o, st, look: K.look(S), olook: oppLook(o), t: 0, pt: 0, fx: [], txt: [] };
  if (mode === 'joust') { M.phase = 'prep'; M.pass = 0; M.mx = 40; M.ox = VW - 40; prepUI(); }
  else startDuel();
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
function end() { root.hidden = true; root.innerHTML = ''; M = null; G.UI.hud(); G.game.save(); }
function float(x, y, txt, col, big) { const n = M.txt.filter(o => Math.abs(o.x - x) < 30 && o.t > 0.75).length; M.txt.push({ x: x + (n % 2 ? 14 : 0), y: y - n * 13, txt, col, t: 1.1, big }); }
function sparks(x, y, col, n = 10) { for (let i = 0; i < n; i++) M.fx.push({ x, y, vx: (R() - 0.5) * 120, vy: -R() * 90, t: 0.7, c: col }); }
function fighterFromStats(st) {
  return { atk: st.atk, def: st.def, crit: st.crit, critDmg: st.critDmg, dodge: st.dodge, blk: st.blk, thorns: st.thorns, counter: st.counter, leech: st.leech, bleedP: st.bleedP, bleedDps: st.bleedDps, dotAmp: st.dotAmp, regen: st.regen, rid: st.rid, aspd: st.aspd, rageAtk: st.rageAtk || 0 };
}
function fighterFromOpp(o) {
  return { atk: o.atk, def: o.def, crit: D.BASE_CRIT + o.skill * 10, critDmg: 0, dodge: o.rid * 0.25, blk: 5 + o.skill * 10, thorns: 0, counter: 0, leech: 0, bleedP: 0, bleedDps: 0, dotAmp: 0, regen: 0, rid: o.rid, aspd: o.rid * D.ASPD_PER_RID, rageAtk: 0 };
}

// ── 共用：一次攻擊 ───────────────────────────────────────────────────
// a＝攻擊方、d＝防守方；opt：mul 倍率、crit 強制暴擊、critAdd 額外暴擊傷害%、critP 額外暴擊率、dr 減傷%、missAdd 額外落空%、defMul 防禦倍率、blkAdd 額外格擋%
function strike(a, d, opt = {}) {
  if (R() * 100 < d.dodge + (opt.missAdd || 0)) return { miss: true, dmg: 0 };
  const atk = a.atk * (1 - Math.min(0.8, opt.weak || 0)) * (opt.mul || 1) * (0.85 + R() * 0.3);
  const def = d.def * (opt.defMul == null ? 1 : opt.defMul);
  let dmg = M.mode === 'joust' ? atk * 1.6 - def * 0.6 : atk - def * 0.45;
  dmg = Math.max(1, dmg);
  const crit = opt.crit || R() * 100 < a.crit + (opt.critP || 0);
  if (crit) dmg *= D.CRIT_MUL + ((a.critDmg || 0) + (opt.critAdd || 0)) / 100;
  const blk = R() * 100 < d.blk + (opt.blkAdd || 0);
  if (blk) dmg *= 0.3;
  if (opt.dr) dmg *= 1 - Math.min(80, opt.dr) / 100;
  return { dmg: Math.max(1, Math.round(dmg)), crit, blk };
}
function fmtHit(r) { return r.miss ? t('閃避！') : (r.crit ? t('暴擊！') + ' ' : '') + (r.blk ? t('格擋') + ' ' : '') + '-' + r.dmg; }

// ── 騎馬衝鋒 ─────────────────────────────────────────────────────────
function jbOf(S) { return (S.jsel || []).filter(id => SK.eff(S, id) && D.SKILLS[id].jb); }
function prepUI() {
  const S = G.S, have = SK.jbuffs(S);
  S.jsel = jbOf(S).slice(0, D.JB_MAX);
  const card = id => { const s = D.SKILLS[id], on = S.jsel.includes(id); return `<button class="jbcard ${on ? 'on' : ''}" data-jb="${id}"><b>${s.icon} ${t(s.n)} Lv${SK.lv(S, id)}</b><small>${t(D.JB[s.jb], { v: SK.jbVal(id, SK.lv(S, id)) })}</small></button>`; };
  const oppB = M.o.jb.length ? M.o.jb.map(([k, v]) => `<span class="ob">${t(D.JB[k], { v })}</span>`).join('') : `<span class="dim">${t('沒有')}</span>`;
  const st = M.st;
  ui.innerHTML = `<div class="prep">
    <div class="ptitle">${t('衝鋒前準備：選最多 {n} 個 buff', { n: D.JB_MAX })}（${S.jsel.length}/${D.JB_MAX}）</div>
    <div class="jbs">${have.length ? have.map(card).join('') : `<div class="dim">${t('還沒學會任何衝鋒 buff。到 📜 技能樹學習吧！')}</div>`}</div>
    <div class="pinfo">${t('你')}：⚔${st.joustAtk} 🛡${st.def} ❤${st.hp} 💥${pct(st.crit)}% 💨${pct(st.dodge)}% 🔰${st.blk}%　｜　${t('對手 buff')}：${oppB}</div>
    <div class="pbtn"><button class="btn big gold" data-jgo>🐎 ${t('開始衝鋒！')}</button><button class="btn sm ghost" data-jquit>${t('棄權')}</button></div></div>`;
  ui.onpointerdown = e => {
    const b = e.target.closest('button'); if (!b) return; e.preventDefault();
    if (b.dataset.jb) { const id = b.dataset.jb, i = S.jsel.indexOf(id); if (i >= 0) S.jsel.splice(i, 1); else if (S.jsel.length < D.JB_MAX) S.jsel.push(id); else G.UI.toast(t('最多只能選 {n} 個', { n: D.JB_MAX })); prepUI(); }
    if (b.dataset.jgo != null) goJoust();
    if (b.dataset.jquit != null) finish(false, true);
  };
}
function buffObj(list) { const b = {}; for (const [k, v] of list) b[k] = (b[k] || 0) + v; return b; }
function goJoust() {
  const S = G.S, st = M.st, o = M.o;
  const mine = jbOf(S).map(id => [D.SKILLS[id].jb, SK.jbVal(id, SK.lv(S, id))]);
  M.me = Object.assign(fighterFromStats(st), { hp: st.hp, max: st.hp, atk: st.joustAtk * (1 + st.horse.spd * 0.05) * (1 + st.aspd * D.ASPD_JOUST / 100), b: buffObj(mine), bleed: 0, poison: 0 });
  M.op = Object.assign(fighterFromOpp(o), { hp: o.hp, max: o.hp, atk: o.atk * (1 + o.spd * 0.05) * (1 + o.rid * D.ASPD_PER_RID * D.ASPD_JOUST / 100), b: buffObj(o.jb), bleed: 0, poison: 0 });
  G.game.save();
  M.phase = 'intro'; M.pt = 0; M.pass = 1;
  ui.innerHTML = `<div class="jbshow">${mine.map(([k, v]) => `<span class="ob me">${t(D.JB[k], { v })}</span>`).join('')}</div><button class="btn sm ghost" data-jquit>${t('棄權')}</button>`;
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
  r.counter = r.blk && d.counter ? strike(d, a, { mul: d.counter / 100 }).dmg : 0;
  if (!r.miss) {
    if (a.bleedP && R() * 100 < a.bleedP) { d.bleed += a.atk * a.bleedDps / 100 * 4 * (1 + a.dotAmp / 100); r.bleed = 1; }
    if (b.poison) { d.poison += a.atk * b.poison / 100 * (1 + a.dotAmp / 100); r.poison = 1; }
  }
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
  if (r1.counter) float(80, 96, t('反擊') + ' -' + r1.counter, '#ffcc80');
  if (r2.counter) float(250, 54, t('反擊') + ' -' + r2.counter, '#ffcc80');
  if (r1.leech) float(80, 128, '+' + r1.leech, '#69f0ae');
  if (r1.bleed) float(250, 40, t('流血！'), ST_COL.bleed); if (r1.poison) float(250, 40, t('中毒！'), ST_COL.poison);
  if (r2.bleed) float(80, 80, t('流血！'), ST_COL.bleed); if (r2.poison) float(80, 80, t('中毒！'), ST_COL.poison);
  if (!r1.miss) sparks(170, 100, D.LANCES[G.S.lance].color, 14);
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
      else if (M.pass >= D.JOUST_PASSES) finish(null);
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
  const oo = orider.width - 38; // 翻轉後馬的位置要對齊
  g.save(); if (oDown) { g.translate(M.ox, 104); g.rotate(-fall); g.drawImage(orider, -oo, -55); } else g.drawImage(orider, M.ox - oo, 49); g.restore();
  px(g, 0, 112, VW, 6, '#c98b52'); px(g, 0, 112, VW, 1, '#e0a970'); for (let x = 4; x < VW; x += 24) px(g, x, 108, 4, 14, '#8a5a3b');
  const me = A.rider(M.look, G.S.horse, fr, G.S.lance, riderMotion(hitM, M.res?.r2));
  g.save(); if (mDown) { g.translate(M.mx, 150); g.rotate(fall); g.drawImage(me, -38, -55); } else g.drawImage(me, M.mx - 38, 89); g.restore();
  // 中毒層數
  if (M.op && M.op.poison > 0) { px(g, M.ox - 6, 50, 8, 8, ST_COL.poison); }
  if (M.me && M.me.poison > 0) { px(g, M.mx - 6, 92, 8, 8, ST_COL.poison); }
  drawFx(dt || 0);
}

// ── 劍術比武（全自動：普攻＋照順序自動放技能）───────────────────────
function fighter(o) { return Object.assign({ t: 0.8 + R() * 0.4, stun: 0, st: [], cds: {}, pose: 'idle', poseT: 0, queue: [], dotAcc: 0, dotT: 0, gcd: 1.2, firstT: 0, gamble: 0 }, o); }
// 衝鋒 buff 換算成劍術用的效果（整場有效）
const FOREVER = 999;
function duelBuff(me, op, k, v) {
  if (k === 'atk') me.atk *= 1 + v / 100;
  else if (k === 'crit') me.crit += v;
  else if (k === 'dr') addSt(me, 'dr', v, FOREVER);
  else if (k === 'first') { me.firstT = 8; me.firstMul = 1 + v / 100; }
  else if (k === 'mend') me.regen += v / 10;
  else if (k === 'thunder') me.critDmg += v;
  else if (k === 'dodge') me.dodge += v;
  else if (k === 'thorns') me.thorns += v;
  else if (k === 'weaken') addSt(op, 'weak', v / 100, FOREVER);
  else if (k === 'poison') addSt(op, 'poison', me.atk * v / 100 * 0.3 * (1 + me.dotAmp / 100), 15);
  else if (k === 'blind') addSt(op, 'blind', v, FOREVER);
  else if (k === 'break') addSt(op, 'brk', v, FOREVER);
  else if (k === 'gamble') me.gamble = v;
}
function startDuel() {
  const S = G.S, st = M.st, o = M.o;
  M.me = fighter(Object.assign(fighterFromStats(st), { hp: st.hp, max: st.hp, atk: st.duelAtk, acts: J.duelSkills(S), x: 116, side: 1 }));
  M.op = fighter(Object.assign(fighterFromOpp(o), { hp: o.hp, max: o.hp, acts: o.sk, enemy: true, x: 204, side: -1 }));
  M.me.foe = M.op; M.op.foe = M.me;
  M.buffs = J.duelBuffs(S).map(id => [D.SKILLS[id].jb, SK.jbVal(id, SK.lv(S, id))]);
  for (const [k, v] of M.buffs) duelBuff(M.me, M.op, k, v);
  M.phase = 'intro'; M.pt = 0; M.clock = D.DUEL_TIME;
  say(t('{n} 對戰 {o}', { n: t('{n} 爵士', { n: esc(G.S.name) }), o: t(o.n) }) + '<br><small>' + t('全自動對打！技能會照「比武設定」的順序自動施放') + '</small>', 1.8);
  skillBar();
}
const sv = (f, k) => f.st.filter(b => b.k === k).reduce((a, b) => a + b.v, 0);
const has = (f, k) => f.st.some(b => b.k === k);
function addSt(f, k, v, dur) {
  if (k === 'poison') { const ps = f.st.filter(b => b.k === 'poison'); if (ps.length >= D.POISON_MAX) f.st.splice(f.st.indexOf(ps[0]), 1); f.st.push({ k, v, t: dur }); return; }
  const old = f.st.find(b => b.k === k);
  if (old) { old.v = Math.max(old.v, v); old.t = Math.max(old.t, dur); } else f.st.push({ k, v, t: dur });
}
function interval(f) { return Math.max(0.55, 1.6 / (1 + f.aspd / 100)) / Math.max(0.3, 1 + sv(f, 'aspd') - sv(f, 'slow')); }
function doHit(a, d, mul, opt = {}) {
  mul *= 1 + sv(a, 'pow'); if (a.rageAtk && a.hp < a.max * 0.5) mul *= 1 + a.rageAtk / 100; // 狂暴／熱血沸騰
  const r = strike(a, d, Object.assign({ mul, weak: sv(a, 'weak'), missAdd: sv(a, 'blind'), defMul: 1 - Math.min(80, sv(d, 'brk')) / 100, blkAdd: sv(d, 'guard'), dr: sv(d, 'guard') + sv(d, 'fort') + sv(d, 'dr') }, opt));
  d.hp = Math.max(0, d.hp - r.dmg);
  if (a.pose !== 'cast') { a.pose = 'attack'; a.poseT = 0.25; }
  if (!r.miss) { d.pose = r.blk ? 'block' : 'hurt'; d.poseT = 0.25; sparks(d.x, 112, r.crit ? '#ffeb3b' : '#fff', r.crit ? 14 : 7); }
  float(d.x, 64, fmtHit(r), d.enemy ? (r.crit ? '#ffeb3b' : '#fff') : '#ff8a80', r.crit);
  if (r.miss) return r;
  // 反彈、吸血、流血、反擊
  const th = d.thorns * (has(d, 'fort') ? 2 : 1);
  if (th) { const v = Math.max(1, Math.round(r.dmg * th / 100)); a.hp = Math.max(0, a.hp - v); float(a.x, 84, t('反彈') + ' -' + v, '#ce93d8'); }
  if (a.leech) { const v = Math.round(r.dmg * a.leech / 100); if (v > 0) { a.hp = Math.min(a.max, a.hp + v); float(a.x, 96, '+' + v, '#69f0ae'); } }
  if (a.bleedP && R() * 100 < a.bleedP) { addSt(d, 'bleed', a.atk * a.bleedDps / 100 * (1 + a.dotAmp / 100), 4); float(d.x, 46, t('流血！'), ST_COL.bleed); }
  if (r.blk && d.counter && d.hp > 0 && !opt.noCounter) { float(d.x, 40, t('反擊'), '#ffcc80'); doHit(d, a, d.counter / 100, { noCounter: true }); }
  return r;
}
function cast(a, d, id) {
  if (M.phase !== 'fight' || a.hp <= 0 || a.stun > 0 || (a.cds[id] || 0) > 0) return false;
  if (a.enemy) {
    const s = D.ESK[id]; a.cds[id] = s.cd;
    float(a.x, 40, '「' + t(s.n) + '」', '#ffcc80');
    if (s.hit) { const r = doHit(a, d, s.hit); if (s.stun && !r.miss) d.stun = Math.max(d.stun, s.stun); }
    if (s.heal) { const h = Math.round(a.max * s.heal); a.hp = Math.min(a.max, a.hp + h); float(a.x, 80, '+' + h, '#69f0ae'); }
    if (s.debuff) addSt(d, s.debuff[0], s.debuff[1], s.dur);
    if (s.buff) addSt(a, s.buff[0], s.buff[1], s.dur);
    if (s.poison) addSt(d, 'poison', a.atk * s.poison, s.dur);
    a.pose = 'cast'; a.poseT = 0.38;
    return true;
  }
  const s = D.SKILLS[id], l = SK.lv(G.S, id), v = s.v(l), dur = s.d ? s.d(l) : 0, amp = 1 + a.dotAmp / 100;
  a.cds[id] = s.cd;
  float(a.x, 40, '「' + t(s.n) + '」', '#81d4fa', true);
  switch (id) {
    case 'e_poison': addSt(d, 'poison', a.atk * v / 100 * amp, 6); float(d.x, 46, t('中毒！'), ST_COL.poison); break;
    case 'e_blind': addSt(d, 'blind', v, dur); break;
    case 'e_break': addSt(d, 'brk', v, dur); break;
    case 'e_hex': addSt(d, 'weak', v / 100, dur); addSt(d, 'slow', v / 200, dur); break;
    case 'e_plague': { const n = new Set(d.st.filter(b => DEBUFFS.includes(b.k)).map(b => b.k)).size + (d.stun > 0 ? 1 : 0); doHit(a, d, v / 100 * Math.max(0.5, n)); sparks(d.x, 100, ST_COL.poison, 10 + n * 6); break; }
    case 'd_guard': addSt(a, 'guard', v, dur); break;
    case 'd_bash': { const r = doHit(a, d, v / 100); if (!r.miss) d.stun = Math.max(d.stun, dur); break; }
    case 'd_fort': addSt(a, 'fort', v, dur); break;
    case 'c_slash': doHit(a, d, v / 100); break;
    case 'c_gamble': if (R() < 0.5) { doHit(a, d, v / 100, { crit: true }); float(a.x, 28, t('賭贏了！'), '#ffeb3b', true); } else { const h = Math.round(a.max * 0.1); a.hp = Math.max(1, a.hp - h); float(a.x, 28, t('賭輸了…') + ' -' + h, '#ff8a80', true); } break;
    case 'c_combo': for (let i = 0; i < 4; i++) a.queue.push({ at: i * 0.16, mul: v / 100 }); break;
    case 'c_ult': doHit(a, d, v / 100, { crit: true }); sparks(d.x, 100, '#81d4fa', 24); break;
    case 'p_dance': addSt(a, 'aspd', v / 100, dur); break;
    case 'r_slam': doHit(a, d, v / 100); break;
    case 'r_frenzy': addSt(a, 'aspd', v / 100, dur); addSt(a, 'pow', v / 200, dur); break;
    case 'r_whirl': for (let i = 0; i < 3; i++) a.queue.push({ at: i * 0.2, mul: v / 100 }); sparks(d.x, 100, '#ff7043', 12); break;
    case 'r_ult': { const h = Math.round(a.max * 0.1); a.hp = Math.max(1, a.hp - h); float(a.x, 28, '-' + h, '#ff8a80'); addSt(a, 'aspd', 1, dur); addSt(a, 'pow', v / 100, dur); break; }
    case 'p_lick': { const h = Math.round(a.max * v / 100); a.hp = Math.min(a.max, a.hp + h); float(a.x, 80, '+' + h, '#69f0ae', true); break; }
    case 'p_roar': addSt(d, 'weak', v / 100, dur); break;
  }
  a.pose = 'cast'; a.poseT = 0.38;
  skillBar(true);
  return true;
}
function fTick(f, dt) {
  f.poseT -= dt; if (f.poseT <= 0) f.pose = 'idle';
  for (const k in f.cds) f.cds[k] = Math.max(0, f.cds[k] - dt);
  // 流血／中毒（每秒結算顯示一次）、呼嚕回血
  const dps = sv(f, 'bleed') + sv(f, 'poison');
  if (dps > 0) { const v = dps * dt; f.hp = Math.max(0, f.hp - v); f.dotAcc += v; }
  if (f.regen && f.hp > 0) f.hp = Math.min(f.max, f.hp + f.max * f.regen / 100 * dt);
  f.dotT += dt; if (f.dotT >= 1) { f.dotT = 0; if (f.dotAcc >= 1) float(f.x, 52, '☠ -' + Math.round(f.dotAcc), ST_COL.poison); f.dotAcc = 0; }
  f.st.forEach(b => (b.t -= dt)); f.st = f.st.filter(b => b.t > 0);
  for (const q of f.queue) q.at -= dt;
  while (f.queue.length && f.queue[0].at <= 0 && M.phase === 'fight' && f.foe.hp > 0) { const q = f.queue.shift(); doHit(f, f.foe, q.mul); }
  if (f.stun > 0) { f.stun -= dt; return; }
  f.t -= dt;
  if (f.firstT > 0) f.firstT -= dt;
  if (f.t <= 0) {
    f.t = interval(f);
    let mul = f.firstT > 0 ? f.firstMul : 1;
    if (f.gamble) { const win = R() < 0.5; mul *= win ? 1 + f.gamble / 100 : 0.6; float(f.x, 30, win ? '🎲' : '🎲✗', win ? '#ffeb3b' : '#bbb'); }
    doHit(f, f.foe, mul);
  }
  // 我方自動施放：照設定順序，第一個冷卻好的就放（體力還多時不放回血）
  if (!f.enemy && f.acts.length) {
    f.gcd -= dt;
    if (f.gcd <= 0) for (const id of f.acts) {
      if ((f.cds[id] || 0) > 0) continue;
      if (id === 'p_lick' && f.hp > f.max * 0.7) continue;
      if (cast(f, f.foe, id)) { f.gcd = 0.7; break; }
    }
  }
  // 對手的技能 AI
  if (f.enemy && f.acts.length) {
    for (const id of f.acts) {
      if ((f.cds[id] || 0) > 0 || R() > dt * (0.4 + M.o.skill)) continue;
      if (id === 'heal' && f.hp > f.max * 0.55) continue;
      if (cast(f, f.foe, id)) break;
    }
  }
}
function duelTick(dt) {
  M.t += dt; M.pt += dt;
  if (M.phase === 'intro' && M.pt > 1.6) { M.phase = 'fight'; M.pt = 0; skillBar(); }
  if (M.phase === 'fight') {
    M.clock -= dt;
    fTick(M.me, dt); if (M.op.hp > 0 && M.me.hp > 0) fTick(M.op, dt);
    if (M.me.hp <= 0 || M.op.hp <= 0) finish(M.op.hp <= 0 && M.me.hp > 0 ? true : M.me.hp <= 0 && M.op.hp > 0 ? false : null);
    else if (M.clock <= 0) finish(null);
    M.barT = (M.barT || 0) + dt; if (M.barT > 0.1 && M.phase === 'fight') { M.barT = 0; skillBar(true); top(); }
  }
  bg();
  const sw = D.SWORDS[G.S.sword].color, bob = Math.floor(M.t * 3) % 2;
  const pose = f => (f.hp <= 0 ? 'down' : f.pose);
  const lunge = f => (f.pose === 'attack' ? 12 * f.side : f.pose === 'hurt' ? -5 * f.side : 0);
  const me = A.fighter(M.look, pose(M.me), sw, Math.floor(M.t * 4) % 4), op = A.flip(A.fighter(M.olook, pose(M.op), '#e0e0e0', Math.floor(M.t * 4) % 4));
  g.drawImage(me, 0, 0, 48, 40, M.me.x - 48 + lunge(M.me), 70 + bob, 96, 80);
  g.drawImage(op, 0, 0, 48, 40, M.op.x - 48 + lunge(M.op), 70 + (1 - bob), 96, 80);
  for (const f of [M.me, M.op]) {
    if (f.stun > 0) for (let i = 0; i < 3; i++) { const a = M.t * 5 + i * 2.1; px(g, f.x + Math.cos(a) * 12, 66 + Math.sin(a) * 3, 3, 3, '#ffeb3b'); }
    if (has(f, 'poison') || has(f, 'bleed')) for (let i = 0; i < 2; i++) { const yy = 120 - ((M.t * 30 + i * 20) % 40); px(g, f.x - 10 + i * 18, yy, 2, 2, has(f, 'bleed') ? ST_COL.bleed : ST_COL.poison); }
    // 狀態小方塊（中毒顯示層數）
    let bx = f.x - 24; const seen = new Set();
    for (const b of f.st) { if (seen.has(b.k)) continue; seen.add(b.k); px(g, bx, 152, 9, 9, ST_COL[b.k] || '#fff'); if (b.k === 'poison') { g.font = 'bold 8px monospace'; g.fillStyle = '#000'; g.textAlign = 'center'; g.fillText(f.st.filter(x => x.k === 'poison').length, bx + 4.5, 159); } bx += 11; }
  }
  drawFx(Math.min(0.05, dt));
  if (M.phase === 'fight') { g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.fillStyle = '#3b2a24'; g.fillText(Math.ceil(M.clock) + 's', 160, 176); }
}
function skillBar(cdOnly) {
  if (!M || M.mode !== 'duel' || M.phase === 'result') return;
  const f = M.me;
  if (cdOnly && ui.querySelector('.skbar')) {
    ui.querySelectorAll('[data-sk]').forEach(b => { const id = b.dataset.sk, cd = f.cds[id] || 0; b.classList.toggle('cd', cd > 0); b.querySelector('i').style.height = (cd / D.SKILLS[id].cd * 100) + '%'; b.querySelector('em').textContent = cd > 0 ? Math.ceil(cd) : ''; });
    return;
  }
  const btns = f.acts.map((id, i) => { const s = D.SKILLS[id]; return `<div class="skb auto t-${s.tree}" data-sk="${id}"><i></i><span>${s.icon}</span><b>${t(s.n)}</b><small>${i + 1}</small><em></em></div>`; }).join('');
  const buffs = (M.buffs || []).map(([k, v]) => `<span class="ob me">${t(D.JB[k], { v })}</span>`).join('');
  ui.innerHTML = `<div class="skbar">${btns || `<div class="dim">${t('還沒學會主動技能。到 📜 技能樹學習吧！')}</div>`}<span class="autotag">🤖 ${t('自動')}</span></div>${buffs ? `<div class="jbshow">${buffs}</div>` : ''}<button class="btn sm ghost" data-jquit>${t('棄權')}</button>`;
  ui.onpointerdown = e => { const b = e.target.closest('button'); if (b && b.dataset.jquit != null) { e.preventDefault(); finish(false, true); } };
}

// ── 共用 ─────────────────────────────────────────────────────────────
function top() {
  if (!M) return;
  const el = root.querySelector('#jtop'), o = M.o;
  const bar = (f, op) => f ? `<div class="hpb ${op ? 'op' : ''}"><i style="width:${f.hp / f.max * 100}%"></i><span>${Math.ceil(f.hp)}/${f.max}</span></div>` : '';
  const mid = M.mode === 'joust' ? (M.pass ? t('第 {n} 回合', { n: M.pass }) + ` / ${D.JOUST_PASSES}` : t('準備')) : 'VS';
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
    if (first && M.idx + 1 < (M.mode === 'joust' ? D.JOUST : D.DUEL).length) h += `<br>${t('解鎖下一位對手！')}`;
  } else if (win === null) { xp = D.XP.draw; h = `<b class="big">${t('平手')}</b><br>${M.mode === 'joust' ? t('三回合都沒人倒下，裁判宣布平手。') : t('時間到，裁判宣布平手。')}`; }
  else { xp = quit ? 0 : D.XP.lose; S.gold += quit ? 0 : D.CONSOLATION; S.stats.lose++; h = `<b class="big bad">${quit ? t('棄權了') : t('輸了…')}</b>${quit ? '' : `<br>💰 +${D.CONSOLATION}（${t('安慰獎')}）`}<br>${t('回去把盔甲塞滿、點點技能再來！')}`; }
  if (xp) { const up = SK.gainXp(S, xp); h += `<br>⭐ EXP +${xp}`; if (up) h += `<br><b class="big">${t('升級！Lv {n}', { n: S.lv })}</b> ${t('技能點 +{n}', { n: up })}`; }
  say(h, 999); top();
  ui.innerHTML = `<button class="btn big gold" data-jend>${t('回到村莊')}</button>`;
  ui.onpointerdown = e => { const b = e.target.closest('button'); if (b && b.dataset.jend != null) { e.preventDefault(); end(); } };
  G.game.save();
}
J.tick = function (dt) {
  if (!M) return;
  if (M.msgT != null) { M.msgT -= dt; if (M.msgT <= 0 && M.phase !== 'result') { msgEl.innerHTML = ''; M.msgT = null; } }
  if (M.mode === 'joust') { if (M.phase === 'result' || M.phase === 'prep') { M.t += dt; M.pt += dt; drawJoust(dt); return; } joustTick(dt); }
  else { if (M.phase === 'result') { M.t += dt; M.pt += dt; } duelTick(dt); }
};
})();
