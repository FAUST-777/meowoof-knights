// 盔甲配置：把貓狗拖進盔甲格子（類似背包整理＋俄羅斯方塊）
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, A = G.A, t = (s, p) => G.t(s, p), PK = G.PK = {};
let root, armorId, cs = 48, hold = null, ghost = null, lastPt = null, down = null, filter = 'all';
const SLOT_BG = { o: '#f6ead2', H: '#ffd6e0', A: '#ffd2c2', C: '#d4e6ff', G: '#d6f2cf' };

PK.open = function () {
  root = document.getElementById('pack'); root.hidden = false; armorId = G.S.armor; hold = null;
  render();
};
PK.close = function () { if (hold) drop(null); root.hidden = true; G.game.save(); G.W.refreshPlayer(); G.UI.hud(); };
PK.isOpen = () => root && !root.hidden;

function statLine(o) { return `⚔${o.atk} 🛡${o.def} 🐴${o.rid} ❤${o.hp}`; }
function render() {
  const S = G.S, g = K.grid(armorId), st = K.stats(S, armorId);
  const owned = S.armors;
  root.innerHTML = `
  <div class="phead"><b>🧩 ${t('盔甲配置')}</b>
    <div class="atabs">${owned.map(a => `<button class="btn sm ${a === armorId ? 'on' : ''}" data-armor="${a}">${t(D.ARMORS[a].n)}${a === S.armor ? ' ✔' : ''}</button>`).join('')}</div>
    <button class="btn sm" data-pclose>✕</button></div>
  <div class="pmain">
    <div class="pleft"><div class="board" id="board"></div>
      <div class="pbtns"><button class="btn" data-rot>⟳ ${t('旋轉')}</button><button class="btn" data-clear>${t('全部拿出來')}</button>${armorId !== S.armor ? `<button class="btn gold" data-wear>${t('穿這套')}</button>` : ''}</div>
      <div class="hint">${t('拖曳貓狗到格子裡；拖著的時候按 R／滑鼠右鍵／⟳ 可以旋轉。點一下也能拿起來再點格子放下。')}</div>
    </div>
    <div class="pright">
      <div class="pstats">${statsHtml(st)}</div>
      <div class="pcans">${cansHtml(st)}</div>
      <div class="ptray-t">${t('還沒塞進去的貓狗')}（${S.pets.filter(p => !K.placed(S, armorId, p.u)).length}）
        <span class="pfilter">${[['all', '全部'], ['cat', '🐱 只看貓'], ['dog', '🐶 只看狗']].map(([k, n]) => `<button class="btn sm ${filter === k ? 'on' : ''}" data-filter="${k}">${t(n)}</button>`).join('')}</span></div>
      <div class="tray" id="tray"></div>
    </div>
  </div>`;
  // 格子大小
  const box = root.querySelector('.pleft'), mobile = innerWidth < 760;
  const availW = mobile ? innerWidth - 28 : Math.min(innerWidth * 0.55, 620), availH = mobile ? innerHeight * 0.42 : innerHeight - 220;
  cs = Math.max(26, Math.min(64, Math.floor(Math.min(availW / g.w, availH / g.h))));
  const board = root.querySelector('#board');
  board.style.width = g.w * cs + 'px'; board.style.height = g.h * cs + 'px';
  let html = '';
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const s = g.slot(x, y); if (!s) continue;
    html += `<div class="cell" data-c="${x},${y}" style="left:${x * cs}px;top:${y * cs}px;width:${cs}px;height:${cs}px;background:${SLOT_BG[s]}">${D.SLOT[s].icon ? `<i style="font-size:${cs * 0.42}px">${D.SLOT[s].icon}</i>` : ''}</div>`;
  }
  board.innerHTML = html;
  for (const p of K.pack(S, armorId)) {
    const pet = K.pet(S, p.u), c = A.pet(pet.sp, p.r), img = new Image();
    const el = document.createElement('canvas'); el.width = c.width; el.height = c.height; el.getContext('2d').drawImage(c, 0, 0);
    el.className = 'ppet'; el.dataset.u = p.u;
    Object.assign(el.style, { left: p.x * cs + 'px', top: p.y * cs + 'px', width: c.width / A.CELL * cs + 'px', height: c.height / A.CELL * cs + 'px' });
    board.appendChild(el);
  }
  const tray = root.querySelector('#tray');
  const free = S.pets.filter(p => !K.placed(S, armorId, p.u) && !(hold && hold.u === p.u) && (filter === 'all' || D.PETS[p.sp].kind === filter));
  free.sort((a, b) => K.size(b.sp) - K.size(a.sp));
  for (const p of free) {
    const P = D.PETS[p.sp], c = A.pet(p.sp, 0), card = document.createElement('div');
    card.className = 'tcard'; card.dataset.u = p.u;
    const cv = document.createElement('canvas'); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0);
    const sc = Math.min(2.2 * 14 / A.CELL, 56 / Math.max(c.width, c.height) * 1.6);
    cv.style.width = c.width * sc + 'px'; cv.style.height = c.height * sc + 'px';
    card.appendChild(cv);
    card.insertAdjacentHTML('beforeend', `<div><b>${t(P.n)}</b><small>${statLine(P)} · ${K.size(p.sp)}${t('格')} · 🥫${D.salary(P)}</small></div>`);
    tray.appendChild(card);
  }
  if (!free.length) tray.innerHTML = `<div class="empty">${t('全部都塞進去了！')}</div>`;
  if (hold) showGhost();
}
// 罐罐：這套盔甲每次出場的薪水、一鍵補足
function cansHtml(st) {
  const S = G.S, need = st.salary, lack = Math.max(0, need - S.cans), cost = lack * D.CAN_PRICE;
  const kinds = new Set(K.pack(S, armorId).map(p => D.PETS[K.pet(S, p.u).sp].kind));
  const team = kinds.size === 1 ? (kinds.has('cat') ? '🐱 ' + t('純貓隊') : '🐶 ' + t('純狗隊')) : kinds.size === 2 ? '🐱🐶 ' + t('貓狗混合隊') : '';
  return `<div class="crow"><b>🥫 ${t('罐罐')} ${S.cans}</b><span>${t('這套盔甲每次出場要付薪水')} <b class="${lack ? 'bad' : 'ok'}">🥫${need}</b></span>${team ? `<span class="team">${team}</span>` : ''}</div>
    <div class="crow"><button class="btn sm gold" data-fillcans ${lack ? '' : 'disabled'}>${lack ? t('一鍵補足（💰{g} 換 🥫{n}）', { g: cost, n: lack }) : t('罐罐夠了')}</button>
    <button class="btn sm" data-buycans="10">${t('買 🥫{n}（💰{g}）', { n: 10, g: 10 * D.CAN_PRICE })}</button>
    <label class="small"><input type="checkbox" data-autocan ${S.autoCan ? 'checked' : ''}> ${t('出場時不夠自動用金幣兌換')}</label></div>`;
}
function statsHtml(st) {
  const fb = st.fillName ? `<b class="ok">${t(st.fillName)} +${Math.round(st.fillBonus * 100)}%</b>` : `<span class="dim">${t('塞到 75% 以上有加成')}</span>`;
  const syn = [];
  if (st.synList.cat) syn.push(`${t(D.SYNERGY.cat.n)} ×${st.synList.cat}（🐴+${st.synList.cat}）`);
  if (st.synList.dog) syn.push(`${t(D.SYNERGY.dog.n)} ×${st.synList.dog}（🛡+${st.synList.dog}）`);
  return `<div class="fill"><div class="fbar"><i style="width:${Math.round(st.fill * 100)}%"></i></div><span>${t('塞滿')} ${st.filled}/${st.total}（${Math.round(st.fill * 100)}%）</span> ${fb}</div>
    <div class="sgrid">
      <div>⚔ ${t('攻擊')}<b>${st.atk}</b></div><div>🛡 ${t('防禦')}<b>${st.def}</b></div>
      <div>🐴 ${t('騎術')}<b>${st.rid}</b></div><div>❤ ${t('體力')}<b>${st.hp}</b></div>
    </div>
    <div class="dim small">${t('格子加成')}：⛑${t('頭盔')} ❤+2／${t('格')}　⚔${t('手臂')} ⚔+1　🛡${t('胸甲')} 🛡+1　🐴${t('腿甲')} 🐴+1</div>
    ${syn.length ? `<div class="small ok">${syn.join('　')}</div>` : `<div class="dim small">${t('貓貼貓、狗貼狗有額外加成')}</div>`}`;
}

// ── 拖曳 ─────────────────────────────────────────────────────────────
function boardRect() { return root.querySelector('#board').getBoundingClientRect(); }
function targetCell(pt) {
  if (!hold) return null;
  const r = boardRect(), R = K.rot(K.pet(G.S, hold.u).sp, hold.r);
  const x = Math.round((pt.x - r.left) / cs - R.w / 2), y = Math.round((pt.y - r.top) / cs - R.h / 2);
  return { x, y, inside: pt.x >= r.left - cs && pt.x <= r.right + cs && pt.y >= r.top - cs && pt.y <= r.bottom + cs };
}
function showGhost() {
  if (!ghost) { ghost = document.createElement('canvas'); ghost.className = 'dragghost'; document.body.appendChild(ghost); }
  const pet = K.pet(G.S, hold.u), c = A.pet(pet.sp, hold.r);
  ghost.width = c.width; ghost.height = c.height; ghost.getContext('2d').drawImage(c, 0, 0);
  ghost.style.width = c.width / A.CELL * cs + 'px'; ghost.style.height = c.height / A.CELL * cs + 'px';
  moveGhost(lastPt || { x: innerWidth / 2, y: innerHeight / 2 });
}
function moveGhost(pt) {
  lastPt = pt; if (!ghost || !hold) return;
  const tc = targetCell(pt), r = boardRect();
  root.querySelectorAll('.cell.ok,.cell.bad').forEach(e => e.classList.remove('ok', 'bad'));
  if (tc && tc.inside) {
    const okp = K.canPlace(G.S, armorId, hold.u, tc.x, tc.y, hold.r);
    for (const c of K.rot(K.pet(G.S, hold.u).sp, hold.r).cells) {
      const el = root.querySelector(`.cell[data-c="${tc.x + c.x},${tc.y + c.y}"]`); if (el) el.classList.add(okp ? 'ok' : 'bad');
    }
    // 吸附到格子
    ghost.style.left = r.left + tc.x * cs + 'px'; ghost.style.top = r.top + tc.y * cs + 'px';
    ghost.style.opacity = okp ? 0.85 : 0.55;
  } else {
    ghost.style.left = pt.x - parseFloat(ghost.style.width) / 2 + 'px'; ghost.style.top = pt.y - parseFloat(ghost.style.height) / 2 + 'px'; ghost.style.opacity = 0.9;
  }
}
function pick(u, pt) {
  const pl = K.placed(G.S, armorId, u);
  hold = { u, r: pl ? pl.r : 0, from: pl ? { x: pl.x, y: pl.y, r: pl.r } : null };
  if (pl) K.remove(G.S, armorId, u);
  lastPt = pt; render();
}
function drop(pt) {
  if (!hold) return;
  const tc = pt && targetCell(pt);
  let ok = false;
  if (tc && tc.inside) ok = K.place(G.S, armorId, hold.u, tc.x, tc.y, hold.r);
  if (!ok && tc && tc.inside && hold.from) K.place(G.S, armorId, hold.u, hold.from.x, hold.from.y, hold.from.r); // 放不下就回原位
  if (!ok && tc && tc.inside) G.UI.toast(t('那裡放不下'));
  hold = null; if (ghost) { ghost.remove(); ghost = null; }
  render(); G.game.save();
}
function rotate() {
  if (!hold) return;
  hold.r = (hold.r + 1) % 4; showGhost();
}

PK.bind = function () {
  root = document.getElementById('pack');
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pclose != null) PK.close();
    if (b.dataset.armor) { if (hold) drop(null); armorId = b.dataset.armor; render(); }
    if (b.dataset.rot != null) {
      if (hold) rotate();
      else G.UI.toast(t('先拿起一隻貓狗再旋轉'));
    }
    if (b.dataset.filter) { filter = b.dataset.filter; render(); }
    if (b.dataset.fillcans != null) { const S = G.S, lack = Math.max(0, K.salary(S, armorId) - S.cans), cost = lack * D.CAN_PRICE; if (S.gold < cost) G.UI.toast(t('金幣不夠')); else { S.gold -= cost; S.cans += lack; G.UI.toast(t('買了 🥫{n}', { n: lack })); G.game.save(); render(); G.UI.hud(); } }
    if (b.dataset.buycans) { const S = G.S, n = +b.dataset.buycans, cost = n * D.CAN_PRICE; if (S.gold < cost) G.UI.toast(t('金幣不夠')); else { S.gold -= cost; S.cans += n; G.game.save(); render(); G.UI.hud(); } }
    if (b.dataset.clear != null) { G.S.packs[armorId] = []; render(); G.game.save(); }
    if (b.dataset.wear != null) { G.S.armor = armorId; render(); G.game.save(); G.UI.toast(t('換上了 {n}', { n: t(D.ARMORS[armorId].n) })); }
  });
  root.addEventListener('change', e => { if (e.target.dataset.autocan != null) { G.S.autoCan = e.target.checked; G.game.save(); } });
  root.addEventListener('contextmenu', e => { if (hold) { e.preventDefault(); rotate(); } });
  root.addEventListener('wheel', e => { if (hold) { e.preventDefault(); rotate(); } }, { passive: false });
  root.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    const pt = { x: e.clientX, y: e.clientY };
    if (hold) { down = { pt, carry: true }; return; }
    const card = e.target.closest('.tcard'), pp = e.target.closest('.ppet');
    const el = card || pp; if (!el) return;
    e.preventDefault();
    down = { pt, u: +el.dataset.u, started: false };
  });
  addEventListener('pointermove', e => {
    if (!PK.isOpen()) return;
    const pt = { x: e.clientX, y: e.clientY };
    if (down && !down.carry && !down.started && Math.hypot(pt.x - down.pt.x, pt.y - down.pt.y) > 6) { down.started = true; pick(down.u, pt); }
    if (hold) moveGhost(pt);
  });
  addEventListener('pointerup', e => {
    if (!PK.isOpen() || !down) return;
    const pt = { x: e.clientX, y: e.clientY }, d = down; down = null;
    if (d.carry) { if (!e.target.closest('button')) drop(pt); return; }
    if (d.started) drop(pt);
    else { pick(d.u, pt); } // 點一下＝拿起來，再點格子放
  });
  addEventListener('keydown', e => {
    if (!PK.isOpen()) return;
    if (e.key === 'r' || e.key === 'R') rotate();
    if (e.key === 'Escape') { if (hold) drop(null); else PK.close(); }
  });
  addEventListener('resize', () => { if (PK.isOpen()) render(); });
};
})();
