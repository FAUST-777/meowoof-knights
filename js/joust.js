// 比武大會：騎馬長槍衝鋒（joust）、劍術比武（duel）
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, A = G.A, px = A.px, t = (s, p) => G.t(s, p), J = G.J = {};
const VW = 320, VH = 180;
let M = null, root, cv, g, ui, msgEl;
J.active = () => (M ? M.mode : null);

function oppLook(o) { return { body: '#b0b6c3', trim: '#5f6675', ears: null, tail: null, plume: o.color, tabard: o.color, human: true, emblem: '#fff' }; }
J.start = function (mode, idx) {
  const S = G.S, st = K.stats(S), list = mode === 'joust' ? D.JOUST : D.DUEL, o = list[idx];
  if (mode === 'joust' && !st.horse) { G.UI.toast(t('要先有一匹馬才能參加騎馬衝鋒')); return; }
  root = document.getElementById('match'); root.hidden = false;
  root.innerHTML = `<canvas id="jcv" width="${VW}" height="${VH}"></canvas><div id="jtop"></div><div id="jmsg"></div><div id="jui"></div>`;
  cv = root.querySelector('#jcv'); g = cv.getContext('2d'); g.imageSmoothingEnabled = false; ui = root.querySelector('#jui'); msgEl = root.querySelector('#jmsg');
  M = { mode, idx, o, st, look: K.look(S), olook: oppLook(o), t: 0, phase: 'intro', pt: 0, round: 1, me: 0, op: 0, fx: [], log: [] };
  if (mode === 'joust') { M.pass = 1; resetPass(); }
  else { M.hp = st.hp; M.ohp = o.hp; M.pose = 'idle'; M.opose = 'idle'; M.hist = []; }
  say(t('{n} 對戰 {o}', { n: t('{n} 爵士', { n: esc(G.S.name) }), o: t(o.n) }), 1.6);
  G.UI.hud(); setButtons();
  if (!J._bound) { J._bound = true; addEventListener('keydown', key); }
};
function key(e) {
  if (!M) return;
  if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); if (M.mode === 'joust') press(); }
  if (M.mode === 'duel' && M.phase === 'choose') { const m = { 1: 'atk', 2: 'blk', 3: 'hvy', a: 'atk', s: 'blk', d: 'hvy' }[e.key.toLowerCase()]; if (m) choose(m); }
}
function say(s, dur = 1.4, cls = '') { msgEl.innerHTML = s ? `<span class="${cls}">${s}</span>` : ''; M.msgT = dur; }
function end() { root.hidden = true; root.innerHTML = ''; M = null; G.UI.hud(); G.game.save(); }

// ── 騎馬衝鋒 ─────────────────────────────────────────────────────────
function resetPass() {
  Object.assign(M, { mx: 10, ox: VW - 10, spd: 0.2, ospd: 0.35 + M.o.skill * 0.45 + Math.random() * 0.15, aimT: 0, lock: null, hitRes: null, mFall: 0, oFall: 0, broke: 0 });
}
function press() {
  if (M.phase === 'charge') { M.spd = Math.min(1, M.spd + 0.12); M.kick = 0.12; }
  else if (M.phase === 'aim' && !M.lock && M.pt > 0.3) lockAim(); /* 剛進瞄準的 0.3 秒不接受，避免催馬連點直接出槍 */
  else if (M.phase === 'result' && M.pt > 0.6) end();
}
function wobble() {
  // 準心在「頭盔」和「盾心」之間來回擺（兩端停留最久＝最好瞄）；越快越晃，騎術＋馬的穩定越高擺得越慢、越不抖
  const st = M.st, h = st.horse, a = Math.max(0.3, Math.min(1.6, (1 + M.spd * 0.5) / (1 + (st.rid + h.steady * 2) * 0.03))), T = M.aimT;
  const u = (Math.sin(T * (1.6 + 2.4 * a)) + 1) / 2, j = 7 * a;
  return { x: 168 - 15 * u + Math.sin(T * 9.1) * j, y: 36 + 47 * u + Math.cos(T * 7.3) * j * 0.8 };
}
// 特寫框（對手上半身）：中心 160,58；頭盔中心 (160,34)；盾牌 (138,66)
const PANEL = { x: 92, y: 6, w: 136, h: 104 };
const HEAD = { x: 168, y: 36, r: 8 }, SHIELD = { x: 140, y: 68, w: 26, h: 30 }, BODY = { x: 156, y: 58, w: 30, h: 46 };
function zoneAt(x, y) {
  if (Math.hypot(x - HEAD.x, y - HEAD.y) <= HEAD.r) return 'head';
  if (Math.hypot(x - (SHIELD.x + SHIELD.w / 2), y - (SHIELD.y + SHIELD.h / 2)) <= 7) return 'center';
  if (x >= SHIELD.x && x <= SHIELD.x + SHIELD.w && y >= SHIELD.y && y <= SHIELD.y + SHIELD.h) return 'shield';
  if (x >= BODY.x && x <= BODY.x + BODY.w && y >= BODY.y && y <= BODY.y + BODY.h) return 'body';
  return 'miss';
}
const ZONE = { head: [3, '命中頭盔！'], center: [2, '正中盾心！'], shield: [1, '打中盾牌'], body: [1, '擦過身體'], miss: [0, '落空了…'] };
function lockAim() {
  const w = wobble(); M.lock = { x: w.x, y: w.y };
  M.lock.zone = zoneAt(M.lock.x, M.lock.y);
}
function resolvePass() {
  const st = M.st, o = M.o, z = M.lock.zone;
  const power = st.joustAtk * (0.5 + 0.5 * M.spd) * (1 + st.horse.spd * 0.05);
  // 對手出槍
  const sk = o.skill, r = Math.random();
  const oz = r < 0.03 + sk * 0.12 ? 'head' : r < 0.08 + sk * 0.4 ? 'center' : r < 0.4 + sk * 0.35 ? 'shield' : r < 0.6 + sk * 0.25 ? 'body' : 'miss';
  const opow = o.atk * (0.5 + 0.5 * Math.min(1, M.ospd)) * (1 + o.spd * 0.05);
  const fallP = (pw, def, zz) => (zz === 'head' || zz === 'center') ? Math.max(0.03, Math.min(0.6, (pw - def) / (def * 1.5 + 8) + (zz === 'head' ? 0.12 : 0))) : 0;
  const oFall = Math.random() < fallP(power, o.def, z), mFall = Math.random() < fallP(opow, st.def, oz);
  M.me += ZONE[z][0]; M.op += ZONE[oz][0];
  M.hitRes = { z, oz, oFall: oFall && !mFall ? 1 : oFall && mFall ? (power >= opow ? 1 : 0) : 0, mFall: mFall && !oFall ? 1 : oFall && mFall ? (power >= opow ? 0 : 1) : 0 };
  M.broke = z !== 'miss' ? 1 : 0;
  const lines = [`${t(ZONE[z][1])} <b>+${ZONE[z][0]}</b>`, `${t('對手')}：${t(ZONE[oz][1])} +${ZONE[oz][0]}`];
  if (M.hitRes.oFall) lines.unshift(`<b class="big">${t('把對手撞下馬了！')}</b>`);
  if (M.hitRes.mFall) lines.unshift(`<b class="big bad">${t('被撞下馬了…')}</b>`);
  say(lines.join('<br>'), 2.2);
  for (let i = 0; i < (z === 'miss' ? 0 : 14); i++) M.fx.push({ x: 160, y: 120, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 90, t: 0.8, c: G.D.LANCES[G.S.lance].color });
}
function joustTick(dt) {
  M.t += dt; M.pt += dt;
  if (M.phase === 'intro' && M.pt > 1.6) { M.phase = 'charge'; M.pt = 0; say(t('第 {n} 回合：連點「催馬」加速！', { n: M.pass }), 1.4); setButtons(); }
  if (M.phase === 'charge') {
    M.spd = Math.max(0.15, M.spd - dt * 0.22); M.kick = Math.max(0, (M.kick || 0) - dt);
    const hv = 0.7 + M.st.horse.spd * 0.06;
    M.mx += (28 + M.spd * 60 * hv) * dt; M.ox -= (28 + Math.min(1, M.ospd) * 60 * (0.7 + M.o.spd * 0.06)) * dt;
    if (M.ox - M.mx < 120) { M.phase = 'aim'; M.pt = 0; say(t('瞄準！按「出槍」'), 1.6); setButtons(); }
  }
  if (M.phase === 'aim') {
    M.aimT += dt * (M.lock ? 0 : 1);
    M.mx += 6 * dt; M.ox -= 6 * dt;
    if (!M.lock && M.pt > 1.8) lockAim();
    if (M.lock && M.pt > 0.25) { M.phase = 'impact'; M.pt = 0; resolvePass(); setButtons(); }
  }
  if (M.phase === 'impact') {
    const k = Math.min(1, M.pt / 0.25);
    if (M.pt < 0.25) { M.mx += 200 * dt; M.ox -= 200 * dt; }
    else { M.mx += 60 * dt; M.ox -= 60 * dt; }
    if (M.hitRes.oFall) M.oFall = Math.min(1, M.oFall + dt * 2); if (M.hitRes.mFall) M.mFall = Math.min(1, M.mFall + dt * 2);
    if (M.pt > 2.4) {
      const done = M.hitRes.oFall || M.hitRes.mFall || (M.pass >= D.JOUST_PASSES && M.me !== M.op) || M.pass >= D.JOUST_PASSES + 2;
      if (done) finish(M.hitRes.oFall ? true : M.hitRes.mFall ? false : M.me > M.op ? true : M.me < M.op ? false : null);
      else { M.pass++; resetPass(); M.phase = 'intro'; M.pt = 0.4; say(M.pass > D.JOUST_PASSES ? t('平手！加賽一回合') : t('第 {n} 回合', { n: M.pass }), 1.2); }
    }
  }
  for (const f of M.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 200 * dt; }
  M.fx = M.fx.filter(f => f.t > 0);
  drawJoust();
}
function bg() {
  const sky = g.createLinearGradient(0, 0, 0, 70); sky.addColorStop(0, '#8fd3ff'); sky.addColorStop(1, '#d8f1ff');
  g.fillStyle = sky; g.fillRect(0, 0, VW, 70);
  for (let i = 0; i < 4; i++) { const x = (i * 97 + M.t * 4) % (VW + 40) - 30; px(g, x, 12 + i * 7, 26, 6, '#fff'); px(g, x + 5, 8 + i * 7, 14, 5, '#fff'); }
  // 看台
  px(g, 0, 44, VW, 30, '#8a5a3b'); px(g, 0, 44, VW, 3, '#a8744c');
  for (let x = 0; x < VW; x += 64) g.drawImage(A.crowd(x, Math.floor(M.t * 3) % 2), x, 40);
  for (let x = 0; x < VW; x += 64) g.drawImage(A.crowd(x + 9, Math.floor(M.t * 3 + 1) % 2), x + 20, 54);
  for (let x = 8; x < VW; x += 40) { const col = ['#e53935', '#1e88e5', '#ffb300', '#43a047'][(x / 40) % 4 | 0]; px(g, x, 70, 22, 6, col); px(g, x + 6, 76, 10, 4, col); }
  px(g, 0, 78, VW, VH - 78, '#f2dfae');
  for (let i = 0; i < 60; i++) px(g, (A.hash(i, 1) * VW) | 0, 80 + ((A.hash(i, 2) * 100) | 0), 2, 1, '#e5cd93');
}
function drawJoust() {
  bg();
  const st = M.st, fr = Math.floor(M.t * (6 + M.spd * 8)) % 4, ofr = Math.floor(M.t * 9) % 4;
  // 後排：對手（面向左）
  const orider = A.flip(A.rider(M.olook, 'black', ofr, '#e0e0e0', { broken: M.phase === 'impact' && M.hitRes && M.hitRes.oz !== 'miss' }));
  g.save(); if (M.oFall) { g.translate(M.ox, 104); g.rotate(-M.oFall * 0.9); g.drawImage(orider, -38, -52 + M.oFall * 10); } else g.drawImage(orider, M.ox - 38, 52 + 4); g.restore();
  // 隔欄
  px(g, 0, 112, VW, 6, '#c98b52'); px(g, 0, 112, VW, 1, '#e0a970'); for (let x = 4; x < VW; x += 24) px(g, x, 108, 4, 14, '#8a5a3b');
  // 前排：自己（面向右）
  const me = A.rider(M.look, G.S.horse, fr, D.LANCES[G.S.lance].color, { broken: M.phase === 'impact' && M.broke });
  g.save(); if (M.mFall) { g.translate(M.mx, 150); g.rotate(M.mFall * 0.9); g.drawImage(me, -38, -52 + M.mFall * 10); } else g.drawImage(me, M.mx - 38, 96 + (M.kick > 0 ? -1 : 0)); g.restore();
  for (const f of M.fx) px(g, f.x, f.y, 3, 2, f.c);
  // 速度表
  if (M.phase === 'charge' || M.phase === 'aim') {
    px(g, 8, 160, 82, 10, '#3b2a24'); px(g, 9, 161, 80 * M.spd, 8, M.spd > 0.75 ? '#ff7043' : '#ffca28');
  }
  // 特寫瞄準框
  if (M.phase === 'aim' || (M.phase === 'impact' && M.pt < 0.5)) {
    const P = PANEL;
    px(g, P.x - 2, P.y - 2, P.w + 4, P.h + 4, '#3b2a24'); px(g, P.x, P.y, P.w, P.h, '#cdeeff');
    g.save(); g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip();
    const kn = A.flip(A.knight(M.olook, 0, 'stand'));
    g.drawImage(kn, 0, 0, 28, 30, 140, 22, 28 * 3, 30 * 3);
    // 盾牌
    px(g, SHIELD.x, SHIELD.y, SHIELD.w, SHIELD.h, M.o.color); px(g, SHIELD.x, SHIELD.y, SHIELD.w, 2, '#ffd54f'); px(g, SHIELD.x, SHIELD.y, 2, SHIELD.h, '#ffd54f'); px(g, SHIELD.x + SHIELD.w - 2, SHIELD.y, 2, SHIELD.h, '#ffd54f');
    const cx = SHIELD.x + SHIELD.w / 2, cy = SHIELD.y + SHIELD.h / 2;
    for (const [r, c] of [[7, '#fff'], [4, '#e53935'], [2, '#fff']]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); }
    // 準心
    const w = M.lock || wobble();
    g.strokeStyle = M.lock ? '#ff1744' : '#1b1b1b'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(w.x, w.y, 5, 0, 7); g.moveTo(w.x - 9, w.y); g.lineTo(w.x + 9, w.y); g.moveTo(w.x, w.y - 9); g.lineTo(w.x, w.y + 9); g.stroke();
    g.restore();
  }
  top();
}

// ── 劍術比武 ─────────────────────────────────────────────────────────
const MOVES = { atk: { n: '快攻', i: '⚔' }, blk: { n: '格擋', i: '🛡' }, hvy: { n: '重擊', i: '💥' } };
const HINT = { atk: '對手腳步往前踏…（快攻？）', blk: '對手舉起了盾牌…（格擋？）', hvy: '對手深吸一口氣、把劍舉高…（重擊？）' };
// [我受到的倍率, 對手受到的倍率]
const TABLE = {
  'atk-atk': [1, 1, '互砍！'], 'atk-blk': [0.6, 0, '被格擋反擊！'], 'atk-hvy': [0, 1.2, '快攻打斷了重擊！'],
  'blk-atk': [0, 0.6, '格擋成功，反擊！'], 'blk-blk': [0, 0, '兩邊都在防守…'], 'blk-hvy': [1.6, 0, '重擊打破了格擋！'],
  'hvy-atk': [1.2, 0, '重擊被快攻打斷…'], 'hvy-blk': [0, 1.6, '重擊打破了格擋！'], 'hvy-hvy': [1.5, 1.5, '兩記重擊對撞！'],
};
function aiMove() {
  const o = M.o, h = M.hist.slice(-3);
  if (h.length && Math.random() < o.skill) {
    const cnt = { atk: 0, blk: 0, hvy: 0 }; h.forEach(m => cnt[m]++);
    const fav = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    return { atk: 'blk', blk: 'hvy', hvy: 'atk' }[fav];
  }
  return ['atk', 'blk', 'hvy'][Math.floor(Math.random() * 3)];
}
function newExchange() {
  M.omove = aiMove();
  const read = Math.max(0.15, Math.min(0.85, 0.55 + (M.st.rid - M.o.rid) * 0.03 - M.o.skill * 0.25));
  M.hint = Math.random() < read ? t(HINT[M.omove]) : t('看不出對手想幹嘛…');
  M.phase = 'choose'; M.pt = 0; M.pose = M.opose = 'idle';
  say(M.hint, 99); setButtons();
}
function dmg(att, def, mul) { return mul ? Math.max(1, Math.round(att * mul * (0.85 + Math.random() * 0.3) - def * 0.45)) : 0; }
function choose(m) {
  if (M.phase !== 'choose') return;
  M.hist.push(m); const r = TABLE[m + '-' + M.omove];
  const toMe = dmg(M.o.atk, M.st.def, r[0]), toOp = dmg(M.st.duelAtk, M.o.def, r[1]);
  M.hp = Math.max(0, M.hp - toMe); M.ohp = Math.max(0, M.ohp - toOp);
  M.pose = m === 'atk' ? 'attack' : m === 'blk' ? 'block' : 'heavy'; M.opose = M.omove === 'atk' ? 'attack' : M.omove === 'blk' ? 'block' : 'heavy';
  M.dmgs = [toMe, toOp];
  M.phase = 'clash'; M.pt = 0;
  say(`${MOVES[m].i} ${t(MOVES[m].n)} vs ${MOVES[M.omove].i} ${t(MOVES[M.omove].n)}<br>${t(r[2])}`, 1.4);
  if (toOp) for (let i = 0; i < 10; i++) M.fx.push({ x: 196, y: 118, vx: (Math.random() - 0.3) * 90, vy: -Math.random() * 70, t: 0.6, c: '#ffeb3b' });
  if (toMe) for (let i = 0; i < 10; i++) M.fx.push({ x: 124, y: 118, vx: (Math.random() - 0.7) * 90, vy: -Math.random() * 70, t: 0.6, c: '#ff8a80' });
  setButtons();
}
function duelTick(dt) {
  M.t += dt; M.pt += dt;
  if (M.phase === 'intro' && M.pt > 1.6) newExchange();
  if (M.phase === 'clash' && M.pt > 1.3) {
    if (M.hp <= 0 || M.ohp <= 0) finish(M.ohp <= 0 && M.hp > 0 ? true : M.hp <= 0 && M.ohp > 0 ? false : null);
    else newExchange();
  }
  for (const f of M.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 200 * dt; }
  M.fx = M.fx.filter(f => f.t > 0);
  bg();
  const sw = D.SWORDS[G.S.sword].color, k = M.phase === 'clash' ? Math.min(1, M.pt / 0.2) * (M.pt < 0.7 ? 1 : Math.max(0, 1 - (M.pt - 0.7) / 0.4)) : 0;
  const myPose = M.phase === 'clash' && M.pt > 0.35 && M.dmgs[0] ? 'hurt' : M.pose, opPose = M.phase === 'clash' && M.pt > 0.35 && M.dmgs[1] ? 'hurt' : M.opose;
  const me = A.fighter(M.look, myPose, sw), op = A.flip(A.fighter(M.olook, opPose, '#e0e0e0'));
  const bob = Math.floor(M.t * 3) % 2;
  g.drawImage(me, 0, 0, 48, 40, 70 + k * 40, 70 + bob, 96, 80); g.drawImage(op, 0, 0, 48, 40, 154 - k * 40, 70 + (1 - bob), 96, 80);
  for (const f of M.fx) px(g, f.x, f.y, 3, 3, f.c);
  // 傷害數字
  if (M.phase === 'clash' && M.pt > 0.3) {
    g.font = 'bold 14px monospace'; g.textAlign = 'center';
    if (M.dmgs[0]) { g.fillStyle = '#c62828'; g.fillText('-' + M.dmgs[0], 116, 72 - M.pt * 12); }
    if (M.dmgs[1]) { g.fillStyle = '#fff'; g.strokeStyle = '#3b2a24'; g.lineWidth = 3; g.strokeText('-' + M.dmgs[1], 204, 72 - M.pt * 12); g.fillText('-' + M.dmgs[1], 204, 72 - M.pt * 12); }
  }
  top();
}

// ── 共用 ─────────────────────────────────────────────────────────────
function top() {
  const el = root.querySelector('#jtop'), o = M.o;
  if (M.mode === 'joust') el.innerHTML = `<div class="jside"><b>${t('{n} 爵士', { n: esc(G.S.name) })}</b><span>${t('得分')} ${M.me}</span></div><div class="jmid">${t('第 {n} 回合', { n: M.pass })}</div><div class="jside r"><b>${t(o.n)}</b><span>${t('得分')} ${M.op}</span></div>`;
  else el.innerHTML = `<div class="jside"><b>${t('{n} 爵士', { n: esc(G.S.name) })}</b><div class="hpb"><i style="width:${M.hp / M.st.hp * 100}%"></i><span>${M.hp}/${M.st.hp}</span></div></div><div class="jmid">VS</div><div class="jside r"><b>${t(o.n)}</b><div class="hpb op"><i style="width:${M.ohp / o.hp * 100}%"></i><span>${M.ohp}/${o.hp}</span></div></div>`;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function setButtons() {
  if (!M) return;
  let h = '';
  if (M.phase === 'result') h = `<button class="btn big gold" data-jend>${t('回到村莊')}</button>`;
  else if (M.mode === 'joust') {
    if (M.phase === 'charge') h = `<button class="btn big" data-jpress>🐎 ${t('催馬！')}<small>${t('連點／空白鍵')}</small></button>`;
    else if (M.phase === 'aim') h = `<button class="btn big gold" data-jpress>🎯 ${t('出槍！')}<small>${t('空白鍵')}</small></button>`;
    else h = `<button class="btn big" disabled>…</button>`;
    h += `<button class="btn sm ghost" data-jquit>${t('棄權')}</button>`;
  } else {
    const dis = M.phase !== 'choose' ? 'disabled' : '';
    h = Object.entries(MOVES).map(([k, m], i) => `<button class="btn mid" data-jmove="${k}" ${dis}>${m.i} ${t(m.n)}<small>${i + 1}</small></button>`).join('') + `<button class="btn sm ghost" data-jquit>${t('棄權')}</button>`;
    h = `<div class="jrules">${t('快攻 克 重擊　重擊 克 格擋　格擋 克 快攻')}</div>` + h;
  }
  ui.innerHTML = h;
  ui.onclick = null;
  ui.onpointerdown = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    e.preventDefault();
    if (b.dataset.jpress != null) press();
    if (b.dataset.jmove) choose(b.dataset.jmove);
    if (b.dataset.jend != null) end();
    if (b.dataset.jquit != null) finish(false, true);
  };
}
function finish(win, quit) {
  const S = G.S, o = M.o, list = S.wins[M.mode];
  M.phase = 'result'; M.pt = 0;
  let h;
  if (win) {
    const first = !list.includes(M.idx);
    S.gold += o.reward; S.stats[M.mode]++;
    if (first) list.push(M.idx);
    h = `<b class="big">🏆 ${t('勝利！')}</b><br>💰 +${o.reward}`;
    if (first && o.pet) { G.game.addPet(S, o.pet); h += `<br>🐾 ${t('{n} 被你的英姿感動，加入了隊伍！', { n: t(D.PETS[o.pet].n) })}`; }
    if (first && M.idx + 1 < (M.mode === 'joust' ? D.JOUST : D.DUEL).length) h += `<br>${t('解鎖下一位對手！')}`;
  } else if (win === null) { h = `<b class="big">${t('平手')}</b><br>${t('裁判宣布不分勝負。')}`; }
  else { S.gold += quit ? 0 : D.CONSOLATION; S.stats.lose++; h = `<b class="big bad">${quit ? t('棄權了') : t('輸了…')}</b>${quit ? '' : `<br>💰 +${D.CONSOLATION}（${t('安慰獎')}）`}<br>${t('回去把盔甲塞滿一點再來！')}`; }
  say(h, 999); setButtons(); G.game.save();
}
J.tick = function (dt) {
  if (!M) return;
  if (M.msgT != null) { M.msgT -= dt; if (M.msgT <= 0 && M.phase !== 'result') { msgEl.innerHTML = ''; M.msgT = null; } }
  if (M.phase === 'result') { M.pt += dt; M.t += dt; if (M.mode === 'joust') drawJoust(); else { M.fx = []; duelTick(0); M.phase = 'result'; } return; }
  if (M.mode === 'joust') joustTick(dt); else duelTick(dt);
};
})();
