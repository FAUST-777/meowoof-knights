// 盔甲配置：把貓狗拖進盔甲格子（類似背包整理＋俄羅斯方塊）
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, A = G.A, t = (s, p) => G.t(s, p), PK = G.PK = {};
let detOpen = false;
let root, armorId, cs = 48, hold = null, ghost = null, lastPt = null, down = null, filter = 'all', shape = 'all';
const SLOT_BG = { o: '#f6ead2', H: '#ffd6e0', A: '#ffd2c2', C: '#d4e6ff', G: '#d6f2cf' };

PK.open = function () {
  root = document.getElementById('pack'); root.hidden = false; armorId = G.S.armor; hold = null;
  (G.S.seen ||= {}).pack = 1; G.S.petSeen = G.S.nid - 1; // 第 26 輪：看過了 → 不再閃、新貓狗紅點消掉
  render();
};
PK.close = function () { if (hold) cancelHold(); root.hidden = true; G.game.save(); G.W.refreshPlayer(); G.UI.hud();  if (G.UI.kback) { G.UI.kback = false; G.UI.openKnight(); } };
PK.isOpen = () => root && !root.hidden;

// 形狀分類（拼圖篩選用）：單格、直條、方塊、L、T、Z/S、其他
const SHAPES = [['dot', '▪', '單格'], ['I', '┃', '直條'], ['box', '■', '方塊'], ['L', '┗', 'L 形'], ['T', '┻', 'T 形'], ['Z', '⚡', 'Z／S 形'], ['other', '✦', '其他']];
const shapeCache = {};
PK.shapeOf = function (sp) {
  if (shapeCache[sp]) return shapeCache[sp];
  const R = K.rot(sp, 0), cs_ = R.cells, n = cs_.length, has = new Set(cs_.map(c => c.x + ',' + c.y));
  let k;
  if (n === 1) k = 'dot';
  else if (R.w === 1 || R.h === 1) k = 'I';
  else if (n === R.w * R.h) k = 'box';
  else if (cs_.some(c => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => has.has((c.x + dx) + ',' + (c.y + dy))).length >= 3)) k = 'T';
  else {
    const line = Math.max(...[...Array(R.h).keys()].map(y => cs_.filter(c => c.y === y).length), ...[...Array(R.w).keys()].map(x => cs_.filter(c => c.x === x).length));
    k = line === n - 1 ? 'L' : n === 4 && R.w * R.h === 6 ? 'Z' : 'other';
  }
  return (shapeCache[sp] = k);
};
function trayHtml(S, mobile) {
  const free = S.pets.filter(p => !K.placed(S, armorId, p.u) && !(hold && hold.u === p.u));
  const kindOk = p => filter === 'all' || D.PETS[p.sp].kind === filter, cnt = {};
  for (const p of free.filter(kindOk)) { const k = PK.shapeOf(p.sp); cnt[k] = (cnt[k] || 0) + 1; }
  // 第 27 輪：貓／狗、形狀改成下拉選單，跟標題排在同一行（省空間，拼圖區變大）
  if (shape !== 'all' && !cnt[shape]) shape = 'all';
  const sel = (k, opts, v) => `<select class="psel" data-psel="${k}">${opts.map(([o, n]) => `<option value="${o}" ${o === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const kinds = sel('kind', [['all', t('全部')], ['cat', '🐱 ' + t('只看貓')], ['dog', '🐶 ' + t('只看狗')]], filter);
  const shapes = sel('shape', [['all', t('全部形狀')], ...SHAPES.filter(([k]) => cnt[k]).map(([k, ic, n]) => [k, `${ic} ${t(n)}（${cnt[k]}）`])], shape);
  return `<div class="ptray-t"><span>${t('還沒塞進去的貓狗')}（${free.length}）</span><span class="pfilter">${kinds}${shapes}</span></div>
      <div class="tray ${mobile ? 'mtray' : ''}" id="tray"></div>`;
}
// 第 27 輪：擁有的盔甲照強弱排（越強越後面）
const ownedArmors = () => D.ARMOR_ORDER.filter(id => G.S.armors.includes(id));
function statLine(o) { return `⚔${o.atk} 🛡${o.def} ❤${o.hp}` + (o.special ? `<em class="mech">✨ ${t(D.MECH[o.special])}</em>` : ''); }
// 第 58 輪：手機（尤其 iPhone Safari）canvas 總記憶體有上限，以前每次重畫都替每隻貓狗新開 canvas，
//   貓狗一多就爆 → getContext 回傳 null → 拼圖畫面整個空白。改成每種貓狗×方向只轉一次圖片網址，之後都用 <img>。
const imgUrl = {};
function petImg(sp, r, c) {
  const k = sp + '|' + r;
  if (!imgUrl[k]) { try { imgUrl[k] = c.toDataURL(); } catch (e) { imgUrl[k] = ''; } }
  const im = document.createElement('img'); im.src = imgUrl[k]; im.draggable = false; im.alt = '';
  return im;
}
// 畫面出錯也不要整個空白：至少留標題和 ✕，並提示錯誤
function render() {
  try { renderInner(); }
  catch (e) {
    console.error(e);
    if (!root.querySelector('[data-pclose]')) root.innerHTML = `<div class="phead"><b>🧩 ${t('盔甲配置')}</b><button class="btn sm" data-pclose>✕</button></div>`;
    root.insertAdjacentHTML('beforeend', `<div class="hint" style="color:#c0392b">⚠ ${String(e && e.message || e).replace(/[<>&]/g, '')}</div>`);
  }
}
function renderInner() {
  const S = G.S, g = K.grid(armorId), st = K.stats(S, armorId);
  const owned = ownedArmors(), mob = innerWidth < 760;
  root.innerHTML = `
  <div class="phead"><b>🧩 ${t('盔甲配置')}</b>
    <div class="asel">${owned.length > 1 ? `<button class="btn sm" data-aprev>◀</button>` : ''}<span class="aname"><b>${t(D.ARMORS[armorId].n)}${armorId === S.armor ? ' ✔' : ''}</b><small>${owned.indexOf(armorId) + 1}/${owned.length}・${g.total}${t('格')}</small></span>${owned.length > 1 ? `<button class="btn sm" data-anext>▶</button>` : ''}</div>
    <button class="btn sm" data-pclose>✕</button></div>
  <div class="pmain">
    <div class="pleft"><div class="board" id="board"></div>${mob ? `<div class="mtrayw">${trayHtml(S, true)}</div>` : ''}
      <div class="pbtns"><button class="btn" data-rot>⟳ ${t('旋轉')}</button><button class="btn" data-clear>${t('全部拿出來')}</button>${armorId !== S.armor ? `<button class="btn gold" data-wear>${t('穿這套')}</button>` : ''}</div>
      <div class="hint">${t('拖曳貓狗到格子裡；拖著的時候按 R／滑鼠右鍵／⟳ 可以旋轉。點一下也能拿起來再點格子放下。')}</div>
    </div>
    <div class="pright">
      <div class="pstats">${statsHtml(st)}</div>
      ${cansHtml() ? `<div class="pcans">${cansHtml()}</div>` : ''}
      <div class="presets"><div class="prt"><b>💾 ${t('記住組合')}</b><small class="dim">${t('空的＝記住目前這套；存過的＝一鍵套用並穿上')}</small></div>
        <div class="pslots">${presetsHtml()}</div></div>
      ${mob ? '' : trayHtml(S, false)}
    </div>
  </div>`;
  // 格子大小
  const box = root.querySelector('.pleft'), mobile = innerWidth < 760;
  const availW = mobile ? innerWidth - 28 : Math.min(innerWidth * 0.55, 620), availH = mobile ? innerHeight * 0.36 : innerHeight - 220;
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
    const pet = K.pet(S, p.u); if (!pet || !D.PETS[pet.sp]) continue;
    const c = A.pet(pet.sp, p.r), el = petImg(pet.sp, p.r, c);
    el.className = 'ppet' + (D.PETS[pet.sp].special ? ' special' : ''); el.dataset.u = p.u; // 特殊貓狗：紫色螢光框
    Object.assign(el.style, { left: p.x * cs + 'px', top: p.y * cs + 'px', width: c.width / A.CELL * cs + 'px', height: c.height / A.CELL * cs + 'px' });
    board.appendChild(el);
  }
  const tray = root.querySelector('#tray');
  const free = S.pets.filter(p => !K.placed(S, armorId, p.u) && !(hold && hold.u === p.u) && (filter === 'all' || D.PETS[p.sp].kind === filter) && (shape === 'all' || PK.shapeOf(p.sp) === shape));
  free.sort((a, b) => K.size(b.sp) - K.size(a.sp));
  for (const p of free) {
    const P = D.PETS[p.sp], c = A.pet(p.sp, 0), card = document.createElement('div');
    card.className = 'tcard' + (P.special ? ' special' : ''); card.dataset.u = p.u;
    const cv = petImg(p.sp, 0, c);
    const lim = tray.classList.contains('mtray') ? 30 : 56, sc = Math.min((lim === 30 ? 1.3 : 2.2) * 14 / A.CELL, lim / Math.max(c.width, c.height) * 1.6);
    cv.style.width = c.width * sc + 'px'; cv.style.height = c.height * sc + 'px';
    card.appendChild(cv);
    card.insertAdjacentHTML('beforeend', `<div><b>${t(P.n)}</b><small>${statLine(P)} · ${K.size(p.sp)}${t('格')}</small></div>`);
    tray.appendChild(card);
  }
  if (!free.length) tray.innerHTML = `<div class="empty">${shape !== 'all' || filter !== 'all' ? t('這個篩選沒有貓狗了') : t('全部都塞進去了！')}</div>`;
  if (hold) showGhost();
}
// ── 記住組合（最多 6 組）：存盔甲種類＋每隻貓狗的位置和方向 ─────────
function presets() { const S = G.S; if (!Array.isArray(S.presets)) S.presets = []; S.presets = S.presets.map(p => (p && Array.isArray(p.items) ? p : null)); while (S.presets.length < D.PRESET_MAX) S.presets.push(null); return S.presets; }
function presetsHtml() {
  return presets().map((p, i) => p
    ? `<div class="pslot on"><button class="pload" data-pre="load:${i}"><b>${i + 1}. ${p.name ? p.name.replace(/[<>&"]/g, '') : t('組合 {n}', { n: i + 1 })}</b><small>${t(D.ARMORS[p.armor] ? D.ARMORS[p.armor].n : '?')}・${t('{n} 隻', { n: p.items.length })}</small></button><span><button class="btn sm" data-pre="eye:${i}" title="${t('看這套加了什麼')}">👁</button><button class="btn sm" data-pre="save:${i}" title="${t('用目前這套覆蓋')}">💾</button><button class="btn sm" data-pre="del:${i}" title="${t('刪除')}">✕</button></span></div>`
    : `<div class="pslot"><button class="pload" data-pre="save:${i}"><b>${i + 1}. ＋ ${t('記住這套')}</b><small class="dim">${t('空的')}</small></button></div>`).join('');
}
function presetDo(spec, el) {
  const S = G.S, [k, i] = spec.split(':'), list = presets(), n = +i;
  if (k === 'save') {
    const items = K.pack(S, armorId).map(p => ({ u: p.u, x: p.x, y: p.y, r: p.r }));
    if (!items.length) { G.UI.toast(t('這套盔甲是空的，先塞幾隻貓狗再記住')); return; }
    if (list[n] && !G.UI.confirm(t('要用目前這套覆蓋「組合 {n}」嗎？', { n: n + 1 }), el)) return;
    list[n] = { armor: armorId, items, name: '' }; G.UI.toast(t('記住了！組合 {n}', { n: n + 1 }));
  }
  if (k === 'eye') { // 👁：看這組加了什麼（不用套用）
    const p = list[n]; if (!p || !D.ARMORS[p.armor]) return;
    const S2 = Object.assign({}, S, { packs: Object.assign({}, S.packs, { [p.armor]: p.items.filter(it => K.pet(S, it.u)).map(it => Object.assign({}, it)) }) });
    const st = K.stats(S2, p.armor);
    G.UI.modal(`<h2>👁 ${t('組合 {n}', { n: n + 1 })}：${t(D.ARMORS[p.armor].n)}</h2><div class="pstats">${G.UI.armorAdds(st)}${G.UI.statsDetail(st)}</div><div class="mbtns"><button class="btn gold" data-close>${t('關閉')}</button></div>`);
    return;
  }
  if (k === 'del') { if (!G.UI.confirm(t('刪除「組合 {n}」？', { n: n + 1 }), el)) return; list[n] = null; }
  if (k === 'load') {
    const p = list[n]; if (!p) return;
    if (!S.armors.includes(p.armor)) { G.UI.toast(t('還沒有這套盔甲')); return; }
    if (hold) cancelHold();
    S.packs[p.armor] = [];
    let miss = 0;
    for (const it of p.items) { if (K.pet(S, it.u) && K.canPlace(S, p.armor, it.u, it.x, it.y, it.r)) S.packs[p.armor].push(Object.assign({}, it)); else miss++; }
    armorId = p.armor; S.armor = p.armor;
    G.UI.toast(t('套用了組合 {n}', { n: n + 1 }) + (miss ? '　' + t('（{m} 隻已經不在了）', { m: miss }) : ''));
  }
  G.game.save(); render(); G.UI.hud();
}
// 隊伍組成（純貓／純狗／混合）
function cansHtml() {
  const S = G.S, kinds = new Set(K.pack(S, armorId).map(p => K.pet(S, p.u)).filter(p => p && D.PETS[p.sp]).map(p => D.PETS[p.sp].kind));
  const team = kinds.size === 1 ? (kinds.has('cat') ? '🐱 ' + t('純貓隊') : '🐶 ' + t('純狗隊')) : kinds.size === 2 ? '🐱🐶 ' + t('貓狗混合隊') : '';
  return team ? `<div class="crow"><span class="team">${team}</span></div>` : '';
}
function statsHtml(st) {
  const fb = st.fillName ? `<b class="ok">${t(st.fillName)} +${Math.round(st.fillBonus * 100)}%</b>` : `<span class="dim">${t('塞到 75% 以上有加成')}</span>`;
  const syn = [];
  if (st.synList.cat) syn.push(`${t(D.SYNERGY.cat.n)} ×${st.synList.cat}（❤+${Math.round(st.synList.cat * D.SYNERGY.cat.v * st.mult)}）`);
  if (st.synList.dog) syn.push(`${t(D.SYNERGY.dog.n)} ×${st.synList.dog}（🛡+${st.synList.dog * D.SYNERGY.dog.v}）`);
  const M = D.PET_MUL;
  return `<div class="fill"><div class="fbar"><i style="width:${Math.round(st.fill * 100)}%"></i></div><span>${t('塞滿')} ${st.filled}/${st.total}（${Math.round(st.fill * 100)}%）</span> ${fb}</div>
    <div class="pquick">⚔${st.atk} 🛡${st.def} ❤${st.hp} ⚡+${st.aspd}% 💥${Math.round(st.crit)}%　<span class="dim">${t('戰力')} ${K.power(st)}</span></div>
    <details class="pdet" ${detOpen ? 'open' : ''}><summary>📊 ${t('詳細能力值・這套盔甲加了什麼')}</summary>
    ${G.UI.armorAdds(st)}
    ${G.UI.statsDetail(st)}
    <div class="dim small">${t('貓狗能力在盔甲裡：⚔×{a}、🛡×{d}、❤×{h}（再乘上塞滿加成）。武器只是小加成。', { a: M.atk, d: M.def, h: M.hp })}</div>
    <div class="dim small">${t('格子加成')}：⛑${t('頭盔')} ❤+${D.SLOT.H.v}／${t('格')}　⚔${t('手臂')} ⚔+${D.SLOT.A.v}　🛡${t('胸甲')} 🛡+${D.SLOT.C.v}　👢${t('腿甲')} ⚡+${D.SLOT.G.v}%</div>
    ${syn.length ? `<div class="small ok">${syn.join('　')}</div>` : `<div class="dim small">${t('貓貼貓、狗貼狗有額外加成')}</div>`}</details>`;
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
  holdBar();
}
// 拿著貓狗時，畫面底部固定一條按鈕（手機上旋轉按鈕常常被擠到看不到的地方）
function holdBar() {
  let bar = document.getElementById('holdbar');
  if (!hold) { if (bar) bar.remove(); return; }
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'holdbar'; bar.className = 'holdbar';
    bar.innerHTML = `<button class="btn gold" data-hb="rot">⟳ ${t('旋轉')}</button><button class="btn" data-hb="put">✓ ${t('放下')}</button><button class="btn" data-hb="back">↩ ${t('擺回')}</button><small>${t('綠色＝可以放，點一下就放下；紅色＝放不下，點一下會旋轉。「放下」放到選好的位置（放不下就放回原位）；「擺回」把牠拿出盔甲、放回下面的清單。')}</small>`;
    // 用 pointerdown 處理並擋掉，避免被當成「點格子放下」
    bar.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      const b = e.target.closest('[data-hb]'); if (!b || !hold) return;
      if (b.dataset.hb === 'rot') rotate();
      else if (b.dataset.hb === 'put') { if (tryPlace(lastPt) !== 'placed') { if (hold.from) cancelHold(); else G.UI.toast(t('紅色的地方放不下：換個位置或旋轉看看')); } } // 放下：放到選好的位置；放不下就放回原本的位置
      else toTray(); // 擺回：拿出盔甲、放回下面的清單
    });
    document.body.appendChild(bar);
  }
}
function inGhost(pt) {
  if (!ghost) return false;
  const r = ghost.getBoundingClientRect(), pad = 6;
  return pt.x >= r.left - pad && pt.x <= r.right + pad && pt.y >= r.top - pad && pt.y <= r.bottom + pad;
}
// 擺回：從盔甲拿出來，放回下面的清單
function toTray() {
  if (!hold) return;
  const n = t(D.PETS[K.pet(G.S, hold.u).sp].n);
  hold = null; if (ghost) { ghost.remove(); ghost = null; } holdBar();
  render(); G.game.save(); G.UI.toast(t('{n} 回到清單了', { n }));
}
// 放回：原本在格子上就放回原位，原本在清單就回清單
function cancelHold() {
  if (!hold) return;
  if (hold.from) K.place(G.S, armorId, hold.u, hold.from.x, hold.from.y, hold.from.r);
  hold = null; if (ghost) { ghost.remove(); ghost = null; } holdBar();
  render(); G.game.save();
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
    ghost.style.opacity = okp ? 0.9 : 0.6; ghost.classList.toggle('ok', okp); ghost.classList.toggle('bad', !okp);
  } else {
    ghost.style.left = pt.x - parseFloat(ghost.style.width) / 2 + 'px'; ghost.style.top = pt.y - parseFloat(ghost.style.height) / 2 + 'px'; ghost.style.opacity = 0.9; ghost.classList.remove('ok', 'bad');
  }
}
function pick(u, pt) {
  const pl = K.placed(G.S, armorId, u);
  hold = { u, r: pl ? pl.r : 0, from: pl ? { x: pl.x, y: pl.y, r: pl.r } : null };
  if (pl) K.remove(G.S, armorId, u);
  lastPt = pt; render();
}
// 試著放下：放得下就放（'placed'）；放不下就繼續拿著、維持紅色（'bad'）；不在盔甲上（'out'）
function tryPlace(pt) {
  if (!hold || !pt) return 'out';
  const tc = targetCell(pt);
  if (!tc || !tc.inside) return 'out';
  if (!K.place(G.S, armorId, hold.u, tc.x, tc.y, hold.r)) return 'bad';
  hold = null; if (ghost) { ghost.remove(); ghost = null; } holdBar();
  render(); G.game.save(); return 'placed';
}
function drop(pt) {
  if (!hold) return;
  const tc = pt && targetCell(pt);
  let ok = false;
  if (tc && tc.inside) ok = K.place(G.S, armorId, hold.u, tc.x, tc.y, hold.r);
  if (!ok && tc && tc.inside && hold.from) K.place(G.S, armorId, hold.u, hold.from.x, hold.from.y, hold.from.r); // 放不下就回原位
  if (!ok && tc && tc.inside) G.UI.toast(t('那裡放不下'));
  hold = null; if (ghost) { ghost.remove(); ghost = null; } holdBar();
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
    if (b.dataset.armor) { if (hold) cancelHold(); armorId = b.dataset.armor; render(); }
    if (b.dataset.rot != null) {
      if (hold) rotate();
      else G.UI.toast(t('先拿起一隻貓狗再旋轉'));
    }
    if (b.dataset.aprev != null || b.dataset.anext != null) { if (hold) cancelHold(); const o = ownedArmors(), i = o.indexOf(armorId); armorId = o[(i + (b.dataset.anext != null ? 1 : o.length - 1)) % o.length]; render(); }
    if (b.dataset.pre) presetDo(b.dataset.pre, b);
    if (b.dataset.clear != null) { G.S.packs[armorId] = []; render(); G.game.save(); }
    if (b.dataset.wear != null) { G.S.armor = armorId; render(); G.game.save(); G.UI.toast(t('換上了 {n}', { n: t(D.ARMORS[armorId].n) })); }
  });
  root.addEventListener('change', e => { const s = e.target.closest('[data-psel]'); if (!s) return; if (s.dataset.psel === 'kind') filter = s.value; else shape = s.value; render(); });
  root.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('pdet')) detOpen = e.target.open; }, true);
  root.addEventListener('contextmenu', e => { if (hold) { e.preventDefault(); rotate(); } });
  root.addEventListener('wheel', e => { if (hold) { e.preventDefault(); rotate(); } }, { passive: false });
  root.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    const pt = { x: e.clientX, y: e.clientY };
    if (hold) { if (e.target.closest('#holdbar')) return; down = { pt, carry: true }; return; }
    const card = e.target.closest('.tcard'), pp = e.target.closest('.ppet');
    const el = card || pp; if (!el) return;
    if (!(card && e.pointerType === 'touch')) e.preventDefault(); // 第 27 輪：手機在清單上可以上下滑

    down = { pt, u: +el.dataset.u, started: false };
  });
  addEventListener('pointermove', e => {
    if (!PK.isOpen()) return;
    const pt = { x: e.clientX, y: e.clientY };
    if (down && !down.carry && !down.started && Math.hypot(pt.x - down.pt.x, pt.y - down.pt.y) > 6) { down.started = true; pick(down.u, pt); }
    if (down && down.carry && Math.hypot(pt.x - down.pt.x, pt.y - down.pt.y) > 6) down.moved = true;
    // 手指按著才跟著動（手機上沒有滑鼠懸停）；滑鼠則一直跟著
    if (hold && (e.pointerType === 'mouse' || (down && (down.started || down.moved)))) moveGhost(pt);
  });
  addEventListener('pointercancel', () => { if (PK.isOpen() && down && !down.carry && !down.started) down = null; });
  addEventListener('pointerup', e => {
    if (!PK.isOpen() || !down) return;
    const pt = { x: e.clientX, y: e.clientY }, d = down; down = null;
    if (d.carry) {
      if (e.target.closest('button')) return;
      moveGhost(pt);
      // 放得下＝放下；放不下（紅色）＝點一下才是旋轉；拖著放開時放不下就繼續拿著
      if (tryPlace(pt) === 'bad' && !d.moved) rotate();
      return;
    }
    if (d.started) { moveGhost(pt); tryPlace(pt); }
    else { pick(d.u, pt); } // 點一下＝拿起來，再點格子放
  });
  addEventListener('keydown', e => {
    if (!PK.isOpen()) return;
    if (e.key === 'r' || e.key === 'R') rotate();
    if (e.key === 'Escape') { if (hold) cancelHold(); else PK.close(); }
  });
  addEventListener('resize', () => { if (PK.isOpen()) render(); });
};
})();
