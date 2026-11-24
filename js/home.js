// 第 18 輪：自己的家（G.HM）— 參考「喵汪星人吸貓擼狗店」：格子房間擺家具、換地板牆壁，收集到的貓狗會在家裡跑來跑去、去用家具
window.G = window.G || {};
(function () {
const D = G.D, A = G.A, t = (s, p) => G.t(s, p), HM = G.HM = {}, px = A.px;
const TS = 16, WALL = 40;
let root, cv, g, zoom = 1, pinch = null, scale = 3, build = false, hold = null, hover = null, pets = [], fx = [], info = '', infoT = 0, time = 0, cat = 'furn';
const fl = new WeakMap(), flip = c => { if (!fl.has(c)) fl.set(c, A.flip(c)); return fl.get(c); };
const COLS = () => D.HOME.cols, ROWS = () => D.HOME.rows;
const W = () => COLS() * TS, H = () => WALL + ROWS() * TS;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

HM.isOpen = () => root && !root.hidden;
// 舒適度＝家具舒適度加總；照顧度＝睡覺／吃飯的家具夠不夠所有貓狗用
HM.comfort = S => (S.home.furn || []).reduce((a, f) => a + ((D.FURN[f.t] && D.FURN[f.t].comfort) || 0), 0);
HM.care = S => { let c = 0; for (const f of S.home.furn || []) { const F = D.FURN[f.t]; if (!F) continue; if (F.act === 'sleep') c += F.w * F.h * 2; else if (F.act === 'eat') c += 3; else if (F.act) c += 1; } return Math.min(1, c / Math.max(1, S.pets.length)); };
HM.rate = S => D.offlineRate(HM.comfort(S), S.pets.length, HM.care(S));
// 讀檔時結算離線收入
HM.offline = function () {
  const S = G.S, last = G.game.lastSeen; G.game.lastSeen = 0;
  if (!S.house || !last) return;
  const hrs = Math.min(D.OFFLINE_MAX, (Date.now() - last) / 3600000);
  if (hrs * 60 < D.OFFLINE_MIN) return;
  const r = HM.rate(S), gold = Math.floor(r.gold * hrs), cans = Math.floor(r.cans * hrs);
  if (gold <= 0 && cans <= 0) return;
  S.gold += gold; S.cans += cans; G.game.save(); G.UI.hud();
  G.UI.offlineModal(hrs, gold, cans, HM.comfort(S), Math.round(HM.care(S) * 100));
};
HM.open = function () {
  root = document.getElementById('home'); root.hidden = false; build = false; hold = null;
  G.W.stop();
  initPets(); render(); G.UI.hud();
};
HM.close = function () { if (hold && !hold.isNew) place(hold.x, hold.y, true); hold = null; root.hidden = true; root.innerHTML = ''; G.game.save(); G.UI.hud(); };

// ── 版面 ─────────────────────────────────────────────────────────────
function render() {
  const S = G.S, F = S.home;
  const comfort = F.furn.reduce((a, f) => a + (D.FURN[f.t].comfort || 0), 0);
  const rt = HM.rate(S);
  // 第 26 輪：上面的資訊改成折疊小卡片（手機畫面以家裡為主）
  const card = (sum, body) => `<details class="hcard"><summary>${sum}</summary><small>${body}</small></details>`;
  root.innerHTML = `<div class="hhead"><div class="hcards">
      ${card('🏡 ' + esc(S.name || '???'), t('{n} 的家', { n: esc(S.name || '???') }) + `<br>💰 ${S.gold}　🥫 ${S.cans}`)}
      ${card('🐾 ' + S.pets.length, t('家裡有 {n} 隻貓狗跑來跑去', { n: S.pets.length }))}
      ${card('🛋 ' + comfort, t('舒適度') + '：' + t('家具越多越舒適，離線收入越多'))}
      ${card('💗 ' + Math.round(HM.care(S) * 100) + '%', t('照顧度') + '：' + t('睡窩、飼料碗夠不夠所有貓狗用'))}
      ${card('💤 💰' + rt.gold + '/h', t('離線收入：每小時 💰{g} 🥫{c}（最多 {h} 小時）', { g: rt.gold, c: rt.cans, h: D.OFFLINE_MAX }))}</div>
      <span class="hbtns"><button class="btn sm" data-hzoom="-1" title="${t('縮小')}">🔍−</button><button class="btn sm" data-hzoom="1" title="${t('放大')}">🔍＋</button>
      <button class="btn sm ${build ? 'gold' : ''}" data-hbuild>${build ? '✔ ' + t('佈置完成') : '🛠 ' + t('佈置')}</button><button class="btn sm" data-hclose>✕</button></span></div>
    <div class="hmain"><div class="hroom"><canvas id="hcv" width="${W()}" height="${H()}"></canvas><div class="hmsg" id="hmsg"></div></div>
    ${build ? `<div class="hpanel">${panel()}</div>` : `<div class="hhint dim small">${t('點貓狗可以摸摸牠。按「佈置」可以買家具、移動家具、換地板和牆壁。')}</div>`}</div>`;
  cv = root.querySelector('#hcv'); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  fit();
  bind();
}
function panel() {
  const S = G.S;
  const tabs = `<div class="tabs"><button class="btn sm ${cat === 'furn' ? 'on' : ''}" data-hcat="furn">🛋 ${t('家具')}</button><button class="btn sm ${cat === 'deco' ? 'on' : ''}" data-hcat="deco">🎨 ${t('地板／牆壁')}</button></div>`;
  const holdBar = hold ? `<div class="hhold">${t('拿著：{n}', { n: t(D.FURN[hold.t].n) })}　<small class="dim">${t('點房間的格子放下')}</small>
      ${hold.isNew ? `<button class="btn sm" data-hcancel>${t('不買了')}</button>` : `<button class="btn sm" data-hsell>💰 ${t('賣掉（+{n}）', { n: Math.floor(D.FURN[hold.t].price * D.FURN_SELL) })}</button><button class="btn sm" data-hcancel>${t('放回原位')}</button>`}</div>` : `<div class="dim small">${t('點家具可以拿起來移動；點下面的家具買一個新的。')}</div>`;
  if (cat === 'deco') {
    const bg = (c, pat) => pat === 'stripe' ? `repeating-linear-gradient(90deg,${c} 0 5px,#fff 5px 9px)` : pat === 'panel' ? `linear-gradient(${c} 50%,${A.shade(c, -0.25)} 50%)` : c;
    const sw = (k, tbl, cur) => Object.entries(tbl).map(([id, [n, c, pat]]) => `<button class="sw ${cur === id ? 'on' : ''} ${pat ? 'tex' : ''}" data-hdeco="${k}:${id}" title="${t(n)}" style="background:${bg(c, pat)}"></button>`).join('');
    return tabs + `<div class="adrow"><b>${t('地板')}</b>（${t('免費')}）<div class="chips">${sw('floor', D.HOME_FLOORS, S.home.floor)}</div></div>
      <div class="adrow"><b>${t('牆壁')}</b>（${t('免費')}）<div class="chips">${sw('wall', D.HOME_WALLS, S.home.wall)}</div><small class="dim">${t('最後兩個是有花紋的材質：條紋壁紙、木頭護牆板')}</small></div>`;
  }
  const cards = D.FURN_ORDER.map(id => {
    const F = D.FURN[id], c = A.furn(id), who = F.who === 'cat' ? '🐱' : F.who === 'dog' ? '🐶' : F.who === 'any' ? '🐱🐶' : '';
    return `<button class="fcard ${hold && hold.isNew && hold.t === id ? 'on' : ''}" data-hbuy="${id}" ${S.gold < F.price ? 'disabled' : ''}><img class="pxi" src="${c.toDataURL()}" style="height:${Math.min(40, c.height * 1.3)}px"><b>${t(F.n)}</b><small>💰${F.price} ${who}</small></button>`;
  }).join('');
  return tabs + holdBar + `<div class="fcards">${cards}</div>`;
}
function fit() {
  const room = root.querySelector('.hroom'), r = room.getBoundingClientRect();
  const aw = Math.max(200, r.width - 8), ah = Math.max(160, (innerHeight - (build ? (innerWidth < 760 ? 300 : 90) : 120)));
  scale = Math.max(1, Math.min(6, Math.min(aw / W(), ah / H()))) * zoom;
  cv.style.width = W() * scale + 'px'; cv.style.height = H() * scale + 'px';
  room.classList.toggle('zoomed', zoom > 1.01);
}
function bind() {
  root.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset, S = G.S;
    if (d.hclose != null) HM.close();
    if (d.hbuild != null) { if (build && hold) cancelHold(); build = !build; hold = null; render(); }
    if (d.hcat) { cat = d.hcat; render(); }
    if (d.hzoom) setZoom(zoom * (+d.hzoom > 0 ? 1.25 : 0.8));
    if (d.hbuy) { if (hold && !hold.isNew) cancelHold(); hold = { t: d.hbuy, isNew: true }; render(); }
    if (d.hcancel != null) { cancelHold(); render(); }
    if (d.hsell != null && hold) { const v = Math.floor(D.FURN[hold.t].price * D.FURN_SELL); S.gold += v; G.UI.toast(t('賣掉了 {n}（+💰{v}）', { n: t(D.FURN[hold.t].n), v })); hold = null; G.game.save(); render(); }
    if (d.hdeco) { const [k, v] = d.hdeco.split(':'); if (S.home[k] === v) return; S.home[k] = v; G.game.save(); render(); } // 第 26 輪：裝潢免費
  };
  // 縮放：按鈕、滑鼠滾輪、雙指捏合
  const room = root.querySelector('.hroom');
  room.onwheel = e => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.12 : 0.89)); };
  const pts = new Map(); root._room = room;
  cv.onpointerdown = e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom }; return; }
    const p = tileAt(e); if (!p) return; e.preventDefault(); tap(p, e);
  };
  cv.onpointerup = cv.onpointercancel = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  cv.onpointermove = e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d); return; }
    // 一根手指拖：放大後可以拖著看（拿著家具時不拖）
    if (pts.size === 1 && pts.has(e.pointerId) && !hold && zoom > 1.01) { const o = pts.get(e.pointerId); room.scrollLeft -= e.movementX || 0; room.scrollTop -= e.movementY || 0; }
    hover = tileAt(e);
  };
  cv.onpointerleave = () => { hover = null; };
}
function setZoom(z) { zoom = Math.max(0.6, Math.min(3, z)); fit(); }
function tileAt(e) {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W(), y = (e.clientY - r.top) / r.height * H();
  return { px: x, py: y, x: Math.floor(x / TS), y: Math.floor((y - WALL) / TS) };
}
// ── 家具擺放 ─────────────────────────────────────────────────────────
function furnAt(x, y) { const L = G.S.home.furn; for (let i = L.length - 1; i >= 0; i--) { const f = L[i], F = D.FURN[f.t]; if (x >= f.x && x < f.x + F.w && y >= f.y && y < f.y + F.h) return i; } return -1; }
function fits(id, x, y) {
  const F = D.FURN[id]; if (x < 0 || y < 0 || x + F.w > COLS() || y + F.h > ROWS()) return false;
  for (const f of G.S.home.furn) { const E = D.FURN[f.t]; if (!!E.floor !== !!F.floor) continue; if (x < f.x + E.w && x + F.w > f.x && y < f.y + E.h && y + F.h > f.y) return false; }
  return true;
}
function place(x, y, back) {
  const S = G.S, F = D.FURN[hold.t];
  if (!fits(hold.t, x, y)) { if (!back) G.UI.toast(t('那裡放不下')); return false; }
  if (hold.isNew) { if (S.gold < F.price) { G.UI.toast(t('金幣不夠')); return false; } S.gold -= F.price; G.UI.toast(t('買了 {n}！', { n: t(F.n) })); }
  S.home.furn.push({ t: hold.t, x, y });
  const keep = hold.isNew && S.gold >= F.price ? hold.t : null;
  hold = keep ? { t: keep, isNew: true } : null; G.game.save();
  return true;
}
function cancelHold() { if (hold && !hold.isNew) { G.S.home.furn.push({ t: hold.t, x: hold.x, y: hold.y }); } hold = null; G.game.save(); }
function tap(p, e) {
  if (build) {
    if (hold) { const F = D.FURN[hold.t]; if (place(p.x - Math.floor((F.w - 1) / 2), p.y - (F.h - 1), false)) render(); return; }
    const i = furnAt(p.x, p.y);
    if (i >= 0) { const f = G.S.home.furn.splice(i, 1)[0]; hold = { t: f.t, x: f.x, y: f.y }; render(); }
    return;
  }
  // 摸貓狗
  let best = null, bd = 14;
  for (const q of pets) { const d = Math.hypot(q.x - p.px, q.y - 6 - q.lift - p.py); if (d < bd) { bd = d; best = q; } }
  if (best) { fx.push({ x: best.x, y: best.y - 20 - best.lift, t: 1, txt: '❤' }); const P = D.PETS[best.sp]; say(t('{n}：呼嚕呼嚕～', { n: t(P.n) })); best.state = 'idle'; best.timer = 1.5; best.happy = 1.2; }
}
function say(s) { info = s; infoT = 2.5; const el = root.querySelector('#hmsg'); if (el) { el.textContent = s; el.style.opacity = 1; } }

// ── 貓狗 ─────────────────────────────────────────────────────────────
function initPets() {
  pets = G.S.pets.slice(0, 40).map((p, i) => ({ u: p.u, sp: p.sp, kind: D.PETS[p.sp].kind, x: 20 + (i * 37) % (W() - 40), y: WALL + 20 + (i * 23) % (ROWS() * TS - 30), tx: 0, ty: 0, state: 'idle', timer: Math.random() * 2, f: 0, dir: 1, lift: 0, act: '', happy: 0 }));
}
function spotOf(f) { const F = D.FURN[f.t]; return { x: (f.x + F.w / 2) * TS, y: WALL + (f.y + F.h) * TS - 3, lift: f.t === 'tower' ? 22 : f.t === 'sofa' ? 6 : f.t === 'dogbed' || f.t === 'catbed' ? 2 : 0 }; }
function decide(q) {
  const L = G.S.home.furn.filter(f => { const F = D.FURN[f.t]; return F.act && (F.who === 'any' || F.who === q.kind); });
  if (L.length && Math.random() < 0.6) {
    const f = L[Math.floor(Math.random() * L.length)], s = spotOf(f), F = D.FURN[f.t];
    const busy = pets.filter(o => o !== q && o.furn === f).length;
    if (busy < Math.max(1, F.w * F.h)) { q.furn = f; q.tx = s.x + (busy ? (busy % 2 ? 7 : -7) : 0); q.ty = s.y; q.state = 'walk'; q.act = F.act; return; }
  }
  q.furn = null; q.act = ''; q.tx = 12 + Math.random() * (W() - 24); q.ty = WALL + 14 + Math.random() * (ROWS() * TS - 18); q.state = 'walk';
}
function petTick(q, dt) {
  q.timer -= dt; q.happy = Math.max(0, q.happy - dt);
  if (q.state === 'walk') {
    const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy), sp = q.kind === 'cat' ? 26 : 30;
    if (Math.abs(dx) > 0.5) q.dir = dx < 0 ? -1 : 1;
    q.lift = Math.max(0, q.lift - dt * 40);
    if (d < 1.5) {
      if (q.furn && G.S.home.furn.includes(q.furn)) { q.state = 'act'; q.timer = 4 + Math.random() * 6; q.lift = spotOf(q.furn).lift; }
      else { q.state = 'idle'; q.timer = 1 + Math.random() * 3; }
    } else { q.x += dx / d * Math.min(d, sp * dt); q.y += dy / d * Math.min(d, sp * dt); q.f += dt * 8; }
  } else if (q.state === 'act') {
    if (!q.furn || !G.S.home.furn.includes(q.furn)) { q.state = 'idle'; q.timer = 0.5; q.lift = 0; }
    if (q.timer <= 0) { q.state = 'idle'; q.timer = 0.5 + Math.random(); q.lift = 0; q.furn = null; }
    if (q.act === 'play') q.f += dt * 6;
    if (q.act === 'eat') q.f += dt * 3;
  } else if (q.timer <= 0) decide(q);
}

// ── 畫房間 ───────────────────────────────────────────────────────────
function drawRoom() {
  const S = G.S, WL = D.HOME_WALLS[S.home.wall] || D.HOME_WALLS.cream, wc = WL[1], fc = (D.HOME_FLOORS[S.home.floor] || D.HOME_FLOORS.wood)[1];
  px(g, 0, 0, W(), WALL, wc);
  if (WL[2] === 'stripe') { for (let x = 0; x < W(); x += 8) { px(g, x, 0, 4, WALL - 9, '#fff6f9'); px(g, x + 5, 0, 1, WALL - 9, A.shade(wc, -0.12)); } for (let y = 4; y < WALL - 10; y += 10) for (let x = 2; x < W(); x += 16) px(g, x, y, 1, 1, '#e57ba0'); }
  else if (WL[2] === 'panel') { const top = Math.floor(WALL * 0.45); for (let x = 0; x < W(); x += 8) px(g, x, 0, 1, top, A.shade(wc, 0.15)); px(g, 0, top, W(), WALL - top - 9, A.shade(wc, -0.22)); px(g, 0, top, W(), 2, A.shade(wc, -0.45)); for (let x = 0; x < W(); x += 12) { px(g, x, top + 2, 1, WALL - top - 11, A.shade(wc, -0.4)); px(g, x + 1, top + 2, 1, WALL - top - 11, A.shade(wc, 0)); } }
  else for (let x = 0; x < W(); x += 8) px(g, x, 0, 1, WALL - 8, A.shade(wc, -0.05));
  px(g, 0, WALL - 9, W(), 9, A.shade(wc, -0.18)); px(g, 0, WALL - 9, W(), 1, A.shade(wc, 0.3)); px(g, 0, WALL - 2, W(), 2, A.shade(wc, -0.4));
  // 窗戶（外面依時間變色）
  for (const wx of [40, W() - 64]) { px(g, wx - 1, 5, 26, 20, '#6d4c41'); px(g, wx, 6, 24, 18, '#9fdcff'); px(g, wx + 11, 6, 2, 18, '#6d4c41'); px(g, wx, 14, 24, 2, '#6d4c41'); px(g, wx + 2, 8, 4, 2, '#e3f6ff'); }
  // 地板
  const tiled = S.home.floor === 'cream' || S.home.floor === 'mint' || S.home.floor === 'gray';
  for (let y = 0; y < ROWS(); y++) for (let x = 0; x < COLS(); x++) {
    const X = x * TS, Y = WALL + y * TS;
    if (tiled) { px(g, X, Y, TS, TS, (x + y) % 2 ? fc : A.shade(fc, -0.06)); px(g, X, Y, TS, 1, A.shade(fc, -0.15)); px(g, X, Y, 1, TS, A.shade(fc, -0.15)); }
    else { px(g, X, Y, TS, TS, fc); px(g, X, Y + TS - 1, TS, 1, A.shade(fc, -0.2)); if ((x + y * 3) % 4 === 0) px(g, X, Y, 1, TS, A.shade(fc, -0.2)); }
  }
  px(g, 0, WALL, W(), 2, 'rgba(0,0,0,.18)');
}
function drawFurn(f, ghost, ok) {
  const F = D.FURN[f.t], c = A.furn(f.t), x = f.x * TS, y = WALL + (f.y + F.h) * TS - c.height;
  if (ghost) { g.globalAlpha = 0.6; if (!ok) { g.fillStyle = 'rgba(255,0,0,.35)'; g.fillRect(f.x * TS, WALL + f.y * TS, F.w * TS, F.h * TS); } }
  g.drawImage(c, x, y); g.globalAlpha = 1;
}
function drawPet(q) {
  let c = A.stray(q.sp, q.state === 'walk' ? Math.floor(q.f) % 2 : 0);
  if (q.dir < 0) c = flip(c);
  let y = q.y - c.height - q.lift;
  const rest = q.state === 'act' && (q.act === 'sleep' || q.act === 'lie' || q.act === 'warm');
  if (q.state === 'act' && q.act === 'play') y -= Math.abs(Math.sin(q.f)) * 4;
  if (q.happy > 0) y -= Math.abs(Math.sin(time * 14)) * 3;
  if (rest) { g.drawImage(c, 0, 0, c.width, c.height, q.x - c.width / 2, y + 4, c.width, c.height - 4); }
  else g.drawImage(c, q.x - c.width / 2, y);
  g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillStyle = '#fff';
  if (rest && Math.floor(time * 1.5 + q.u) % 2) { g.fillStyle = '#5c6bc0'; g.fillText('z', q.x + 8, y + 2); }
  if (q.state === 'act' && q.act === 'eat' && Math.floor(q.f) % 2) { g.fillStyle = '#8d6e63'; g.fillText('♪', q.x + 9, y + 4); }
  if (q.state === 'act' && q.act === 'watch') { g.fillStyle = '#4fc3f7'; g.fillText('?', q.x + 8, y + 2); }
}
function draw() {
  drawRoom();
  const S = G.S, L = S.home.furn.slice();
  // 地毯先畫，其他家具和貓狗依照底部 y 排序
  for (const f of L) if (D.FURN[f.t].floor) drawFurn(f);
  const items = L.filter(f => !D.FURN[f.t].floor).map(f => ({ y: WALL + (f.y + D.FURN[f.t].h) * TS - 1, f }))
    .concat(pets.map(q => ({ y: q.y + (q.lift ? 1 : 0), q })));
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f ? drawFurn(it.f) : drawPet(it.q);
  if (build && hold && hover && hover.y >= 0) { const F = D.FURN[hold.t], x = hover.x - Math.floor((F.w - 1) / 2), y = hover.y - (F.h - 1); drawFurn({ t: hold.t, x, y }, true, fits(hold.t, x, y)); }
  if (build) { g.strokeStyle = 'rgba(255,255,255,.18)'; for (let x = 0; x <= COLS(); x++) { g.beginPath(); g.moveTo(x * TS + 0.5, WALL); g.lineTo(x * TS + 0.5, H()); g.stroke(); } for (let y = 0; y <= ROWS(); y++) { g.beginPath(); g.moveTo(0, WALL + y * TS + 0.5); g.lineTo(W(), WALL + y * TS + 0.5); g.stroke(); } }
  for (const e of fx) { g.globalAlpha = Math.min(1, e.t * 2); g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff4d79'; g.fillText(e.txt, e.x, e.y); g.globalAlpha = 1; }
}
HM.tick = function (dt) {
  if (!HM.isOpen() || !g) return;
  time += dt;
  for (const q of pets) petTick(q, dt);
  for (const e of fx) { e.t -= dt; e.y -= dt * 14; }
  fx = fx.filter(e => e.t > 0);
  if (infoT > 0) { infoT -= dt; if (infoT <= 0) { const el = root.querySelector('#hmsg'); if (el) el.style.opacity = 0; } }
  draw();
};
addEventListener('resize', () => { if (HM.isOpen() && cv) fit(); });
addEventListener('keydown', e => { if (HM.isOpen() && e.key === 'Escape') { if (hold) { cancelHold(); render(); } else HM.close(); } });
})();
