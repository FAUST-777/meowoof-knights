// 第 21 輪：冒險者公會（G.GD）— 懸賞任務（打完當場領獎）＋雇用夥伴騎士（外觀、技能體系選 1 個、加點）
window.G = window.G || {};
(function () {
const D = G.D, SK = G.SK, A = G.A, t = (s, p) => G.t(s, p), GD = G.GD = {};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (c, h) => `<img class="pxi" src="${c.toDataURL()}" style="height:${h}px" alt="">`;
let tab = 'bounty', bountyRegion = 'home';
const localBounties = () => D.BOUNTIES.filter(B => !!B.canal === (bountyRegion === 'canal'));

// ── 懸賞 ─────────────────────────────────────────────────────────────
const Q = () => (G.S.quests ||= {});
GD.onKill = function (mob) {
  const S = G.S, q = Q();
  for (const B of D.BOUNTIES) {
    if (q[B.id] == null || B.mob !== mob) continue;
    q[B.id]++;
    if (q[B.id] >= B.need) {
      delete q[B.id];
      S.gold += B.gold; if (B.cans) S.cans += B.cans;
      const up = SK.gainXp(S, B.xp);
      G.UI.toast(`📜 ${t('懸賞完成！')}「${title(B)}」 💰+${B.gold} ⭐+${B.xp}${B.cans ? ' 🥫+' + B.cans : ''}`);
      if (up) { G.UI.toast(t('升級！Lv {n}', { n: S.lv })); G.CB.refresh(); }
      S.stats.bounty = (S.stats.bounty || 0) + 1;
    }
  }
  if (G.UI.sheet === 'guild') G.UI.render();
};
const title = B => (B.boss ? t('討伐王：{n}', { n: t(D.MOBS[B.mob].n) }) : t('打倒 {n} ×{c}', { n: t(D.MOBS[B.mob].n), c: B.need }));
const zoneOf = mob => { const z = D.FOREST.zones.find(q => q.mobs.includes(mob)); if (z) return `${t(z.n)} Lv${z.lv[0]}～${z.lv[1]}`; const b = D.FOREST.bosses.find(x => x.id === mob); return b ? `Lv${b.lv}` : ''; };
function bountyHtml() {
  const q = Q(), n = Object.keys(q).length;
  return `<p class="dim small">${t('接下懸賞（最多 {n} 個），打完數量或打倒王就當場領獎，可以重複接。', { n: D.BOUNTY_MAX })}</p><div class="list">` + localBounties().map(B => {
    const on = q[B.id] != null;
    return `<div class="row ${on ? 'on' : ''}"><span class="emo">${B.boss ? '👑' : '📜'}</span><div class="rmain"><b>${title(B)}</b><small>${zoneOf(B.mob)}</small>
      <span class="rst">💰${B.gold} ⭐${B.xp}${B.cans ? ' 🥫' + B.cans : ''}</span>${on ? `<div class="fbar"><i style="width:${q[B.id] / B.need * 100}%"></i></div><small>${q[B.id]} / ${B.need}</small>` : ''}</div>
      <div class="rbtn">${on ? `<button class="btn sm" data-gd="drop:${B.id}">${t('放棄')}</button>` : `<button class="btn sm gold" data-gd="take:${B.id}" ${n >= D.BOUNTY_MAX ? 'disabled' : ''}>${t('接受')}</button>`}</div></div>`;
  }).join('') + '</div>';
}

// ── 夥伴 ─────────────────────────────────────────────────────────────
const mateM = () => {
  const m = (G.S.mate ||= Object.assign({ hired: false }, JSON.parse(JSON.stringify(D.MATE_DEFAULT))));
  // 精神異常依賴跨體系搭配，不開放給只能選單一體系的夥伴；舊存檔自動轉回躺著曬太陽。
  if (m.tree === 'mad') { m.tree = 'sun'; m.skills = {}; m.bar = []; }
  return m;
};
GD.spTotal = () => D.SP_PER_LV * G.S.lv;
// 夥伴的主動技能：最多 D.MATE_ACT 個，自己選（新學會的自動補進空位）
GD.mateBar = function () {
  const m = mateM(), M = G.CB.mateState();
  m.bar = (m.bar || []).filter(id => D.SKILLS[id] && D.SKILLS[id].type === 'active' && SK.eff(M, id)).slice(0, D.MATE_ACT);
  return m.bar;
};
GD.spUsed = () => Object.values(mateM().skills || {}).reduce((a, b) => a + b, 0);
// ── 第 164 輪：夥伴下拉選單＋動畫預覽 ─────────────────────────────
// GD.view＝目前看哪一位（'mate'＝夥伴騎士，其他是 CB.pals() 的 key）；GD.pose[key]＝預覽動作
GD.view = 'mate'; GD.pose = {};
const POSES = [['idle', '🧍', '站立'], ['walk', '🚶', '走動'], ['attack', '⚔', '攻擊'], ['hurt', '💥', '被打']];
const pals = () => (G.CB.pals ? G.CB.pals() : []);
function palPick() {
  const list = pals(); if (!list.length) return '';
  const m = mateM(), opt = (k, n) => `<option value="${k}" ${GD.view === k ? 'selected' : ''}>${esc(n)}</option>`;
  return `<div class="palpick"><b>🤝</b><select data-palpick>${opt('mate', (m.hired ? (m.name || t('夥伴')) : t('夥伴')) + '（' + t('夥伴騎士') + '）')}${list.map(p => opt(p.key, t(p.name))).join('')}</select></div>`;
}
function pvBox(key) {
  const cur = GD.pose[key] || 'idle';
  return `<canvas class="pvcan" data-pv="${key}" width="336" height="248"></canvas>
    <div class="pvposes">${POSES.map(([p, ic, n]) => `<button class="pvp ${cur === p ? 'on' : ''}" data-pvpose="${key}:${p}" title="${t(n)}" aria-label="${t(n)}">${ic}<small>${t(n)}</small></button>`).join('')}</div>`;
}
const pvArt = key => {
  if (key === 'mate') { const m = mateM(); return (f, pose) => A.mate(m, f, pose); }
  const p = pals().find(q => q.key === key); if (!p || (p.ready && !p.ready())) return null;
  return p.art;
};
// Fit the actual sprite pixels so different margins in source art do not change the display size.
const pvBounds = new WeakMap();
function visiblePixels(image) {
  if (pvBounds.has(image)) return pvBounds.get(image);
  const { width, height } = image;
  const pixels = image.getContext('2d').getImageData(0, 0, width, height).data;
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (pixels[(y * width + x) * 4 + 3] < 32) continue;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  const bounds = bottom < 0 ? null : { left, top, width: right-left+1, height: bottom-top+1 };
  pvBounds.set(image, bounds);
  return bounds;
}
let pvTimer = null, pvF = 0;
function pvDraw() {
  const cs = document.querySelectorAll('canvas[data-pv]');
  if (!cs.length) { clearInterval(pvTimer); pvTimer = null; return; }
  pvF++;
  for (const c of cs) {
    const key = c.dataset.pv, pose = GD.pose[key] || 'idle', art = pvArt(key), g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    const fr = art && art(pvF, pose); if (!fr || !fr.width) continue;
    const body = visiblePixels(fr);
    if (!body) continue;
    const idle = visiblePixels(art(0, 'idle')) || body;
    const k = Math.min(212 / idle.height, (c.width - 24) / body.width, (c.height - 22) / body.height);
    const w = Math.round(body.width * k), h = Math.round(body.height * k);
    const shake = pose === 'hurt' ? (pvF % 2 ? 3 : -3) : 0;
    g.imageSmoothingEnabled = false;
    g.drawImage(fr, body.left, body.top, body.width, body.height, Math.round((c.width - w) / 2) + shake, c.height - h - 11, w, h);
    if (pose === 'hurt' && pvF % 2) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,60,60,.38)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
  }
}
GD.pvStart = () => { pvDraw(); if (!pvTimer) pvTimer = setInterval(pvDraw, 170); };
// 任務夥伴：動畫、能力值、詳細能力值、固定技能
function palHtml(p) {
  const u = p.unit, P = G.CB.player(), r = p.ratio;
  const X = G.CB.api, atk = u ? Math.round(X.atkOf(u)) : P ? Math.round(X.atkOf(P) * r) : '-';
  const def = u ? Math.round(X.defOf(u)) : P ? Math.round(X.defOf(P) * r) : '-';
  const hp = u ? Math.round(u.max) : P ? Math.round(P.max * r) : '-';
  const it = D.QUEST_ITEMS[p.item] || {};
  const skills = (p.skills || []).filter(id => D.SKILLS[id]).map(id => `<div class="mskill has"><span class="emo">${G.skillIcon(D.SKILLS[id])}</span><div class="rmain"><b>${t(D.SKILLS[id].n)} <small>Lv ${D.SKILL_MAX}</small></b><small>${SK.desc(id, D.SKILL_MAX)}</small></div></div>`).join('');
  return `${palPick()}<div class="mate">
    <div class="mprev">${pvBox(p.key)}
      <div class="kst">⚔${atk} 🛡${def} ❤${hp}</div>
      <small class="dim">${t('基礎能力同步主角的 {n}%', { n: Math.round(r * 100) })}</small>
      ${u ? `<button class="btn sm gold" data-gd="palstat:${p.key}">📊 ${t('詳細能力值')}</button>` : `<small class="dim">${t('出戰中（效果開著、在野外）才看得到詳細能力值')}</small>`}</div>
    <div class="kform"><b>📜 ${t('固定技能')}</b>
      <div class="mskill has"><span class="emo">${G.UI.qicon(p.item, 28)}</span><div class="rmain"><b>${t(it.n || p.name)}</b><small>${t(it.desc || '')}</small></div></div>
      ${skills}</div></div>`;
}
function mateHtml() {
  const S = G.S, m = mateM();
  if (GD.view !== 'mate' && pals().some(p => p.key === GD.view)) return palHtml(pals().find(p => p.key === GD.view));
  GD.view = 'mate';
  if (!m.hired) {
    const prev = A.mate(Object.assign({}, D.MATE_DEFAULT), 0, 'idle');
    return `${palPick()}<div class="matehire">${img(prev, 120)}<div><p>${t('雇用一位夥伴騎士和你一起冒險：等級跟你一樣，攻擊是你的 60%、防禦 100%、體力 200%。可以改外觀、選 1 個技能體系加點。')}</p>
      <p class="dim small">${t('戰鬥時：你打誰牠就跟著打；你被誰打牠就去打誰；怪物靠近也會主動出手。只會在你身邊活動。')}</p>
      <button class="btn gold big" data-gd="hire" ${S.gold < D.MATE_PRICE ? 'disabled' : ''}>🤝 ${t('雇用夥伴')} 💰${D.MATE_PRICE}</button></div></div>`;
  }
  const u = G.CB.mate(), M = G.CB.mateState(), avail = GD.spTotal() - GD.spUsed();
  const sw = (k, list) => list.map(c => `<button class="sw ${m[k] === c ? 'on' : ''}" data-gd="look:${k}:${c}" style="background:${c || 'repeating-linear-gradient(45deg,#ddd 0 4px,#fff 4px 8px)'}"></button>`).join('');
  const trees = D.TREES.filter(tr => tr.id !== 'mate' && tr.id !== 'mad').map(tr => `<button class="chip2 ${m.tree === tr.id ? 'on' : ''}" data-gd="tree:${tr.id}">${tr.icon} ${t(tr.n)}</button>`).join('');
  const mbar = GD.mateBar();
  const slots = Array.from({ length: D.MATE_ACT }, (_, i) => { const id = mbar[i], s = id && D.SKILLS[id]; return `<div class="bslot ${s ? 't-' + s.tree : 'empty'}" style="cursor:default"><small>${i + 1}</small>${s ? `<span>${G.skillIcon(s)}</span><b>${t(s.n)}</b>` : '<span class="plus">＋</span>'}</div>`; }).join('');
  const skills = Object.keys(D.SKILLS).filter(id => D.SKILLS[id].tree === m.tree).sort((a, b) => D.SKILLS[a].row - D.SKILLS[b].row || D.SKILLS[a].col - D.SKILLS[b].col).map(id => {
    const s = D.SKILLS[id], l = SK.lv(M, id), M2 = Object.assign({}, M, { sp: avail }), why = SK.why(M2, id);
    const eq = s.type === 'aura' && l ? `<span class="tag aon">✔ ${t('生效中')}</span>` : s.type === 'active' && l ? (mbar.includes(id) ? `<button class="btn sm gold" data-gd="unequip:${id}">✔ ${t('使用中')}</button>` : `<button class="btn sm" data-gd="equip:${id}" ${mbar.length >= D.MATE_ACT ? 'disabled' : ''}>${t('裝上')}</button>`) : '';
    return `<div class="mskill ${l ? 'has' : ''}"><span class="emo">${G.skillIcon(s)}</span><div class="rmain"><b>${t(s.n)} <small>Lv ${l}/${D.SKILL_MAX}</small></b><small>${SK.desc(id, Math.max(1, l))}</small>${why && !l ? `<small class="bad">${t(why)}</small>` : ''}</div>
      ${eq}<button class="btn sm ${why ? '' : 'gold'}" data-gd="learn:${id}" ${why ? 'disabled' : ''}>＋</button></div>`;
  }).join('');
  return `${palPick()}<div class="mate">
    <div class="mprev">${pvBox('mate')}
      <div class="kst">Lv ${S.lv}　⚔${u ? Math.round(u.atk) : '-'} 🛡${u ? Math.round(u.def) : '-'} ❤${u ? u.max : '-'}</div>${u ? `<button class="btn sm gold" data-gd="stat">📊 ${t('詳細能力值')}</button>` : ''}</div>
    <div class="kform">
      <div class="krow"><b>${t('名字')}</b><input id="mateName" maxlength="${D.NAME_MAX}" value="${esc(m.name)}" placeholder="${t('夥伴')}" autocomplete="off"></div>
      <div class="krow"><b>${t('性別')}</b><div class="chips"><button class="chip2 ${m.gender !== 'f' ? 'on' : ''}" data-gd="look:gender:m">👦 ${t('男生')}</button><button class="chip2 ${m.gender === 'f' ? 'on' : ''}" data-gd="look:gender:f">👧 ${t('女生')}</button></div></div>
      <div class="krow"><b>${t('膚色')}</b><div class="chips">${sw('skin', D.MATE_SKINS)}</div><b>${t('髮色')}</b><div class="chips">${sw('hairCol', D.MATE_HAIRS)}</div></div>
      <div class="krow"><b>🛡 ${t('盔甲顏色')}</b><div class="chips">${sw('armor', D.ARMOR_COLORS)}</div><b>👕 ${t('身體顏色')}</b><div class="chips">${sw('tabard', D.DOLL_COLORS)}</div><b>🧣 ${t('披風顏色')}</b><div class="chips">${sw('cape', D.DOLL_COLORS)}</div></div>
      <div class="krow"><b>👑 ${t('頭飾')}</b><div class="chips">${G.UI.hatChoices('mate')}</div></div>
      <div class="krow"><b>📜 ${t('技能體系（選 1 個開啟）')}</b><div class="chips">${trees}</div>
        <p class="dim small">${t('技能點 {a} / {b}（跟你一樣多，換體系會免費退點）', { a: avail, b: GD.spTotal() })}　<button class="btn sm" data-gd="reset">${t('重置')}</button></p>
        ${m.tree === 'aura' ? `<div class="auranote">🌸 ${t('費洛蒙靈氣：夥伴學了就自動生效（學幾個就全部一起開），不用、也不能放進技能列。')}</div>` : ''}
        <b>⚔ ${t('夥伴的主動技能（自選 {n} 個，被動和靈氣學了就有效）', { n: D.MATE_ACT })}</b><div class="bslots mbslots">${slots}</div>
        <div class="mskills">${skills}</div>
        ${matePresetHtml()}</div>
    </div></div>`;
}
// 第 55 輪：夥伴技能組合存檔（3 格）：體系、技能點、主動技能
const MP_N = 3;
const mps_ = () => { const S = G.S; if (!Array.isArray(S.matePresets)) S.matePresets = []; while (S.matePresets.length < MP_N) S.matePresets.push(null); return S.matePresets; };
function matePresetHtml() {
  const L = mps_();
  return `<div class="tpreset mpreset"><div class="tphead"><b>💾 ${t('夥伴技能組合')}</b><small class="dim">${t('最多 {n} 組', { n: MP_N })}</small></div>
    ${L.map((p, i) => { const tr = p && D.TREES.find(x => x.id === p.tree), pts = p ? Object.values(p.skills || {}).reduce((a, b) => a + b, 0) : 0;
      return `<div class="tprow"><div class="tpmain"><b>${i + 1}. ${p ? (tr ? tr.icon + ' ' + t(tr.n) : '?') : `<span class="dim">${t('（空的）')}</span>`}</b>${p ? `<small>${t('{n} 點', { n: pts })} · ${(p.bar || []).filter(id => D.SKILLS[id]).map(id => G.skillIcon(D.SKILLS[id])).join('')}</small>` : ''}</div>
        <button class="btn sm ${p ? '' : 'gold'}" data-gd="mpsave:${i}">${t(p ? '覆蓋' : '紀錄當下配置')}</button>${p ? `<button class="btn sm gold" data-gd="mpload:${i}">${t('套用')}</button><button class="btn sm" data-gd="mpdel:${i}">✕</button>` : ''}</div>`; }).join('')}</div>`;
}
function mpSave(i) { const m = mateM(); mps_()[i] = { tree: m.tree, skills: JSON.parse(JSON.stringify(m.skills || {})), bar: GD.mateBar().slice() }; G.UI.toast(t('配置存好了')); }
function mpLoad(i) {
  const m = mateM(), p = mps_()[i]; if (!p || !D.TREES.some(x => x.id === p.tree)) return;
  const sk = {}; for (const [id, l] of Object.entries(p.skills || {})) if (D.SKILLS[id] && D.SKILLS[id].tree === p.tree && l > 0) sk[id] = Math.min(D.SKILL_MAX, l);
  const need = Object.values(sk).reduce((a, b) => a + b, 0);
  if (need > GD.spTotal()) { G.UI.toast(t('技能點不夠，套用不了')); return; }
  if (Object.keys(sk).some(id => G.S.lv < SK.reqLv(id))) { G.UI.toast(t('等級不夠，套用不了')); return; }
  m.tree = p.tree; m.skills = sk; m.bar = (p.bar || []).filter(id => sk[id] && D.SKILLS[id].type === 'active').slice(0, D.MATE_ACT);
  G.CB.refresh(); G.UI.toast(t('套用了「{n}」', { n: t(D.TREES.find(x => x.id === p.tree).n) }));
}

// 第 124 輪：夥伴（能力、外觀、技能）搬到騎士面板上方（原本 Boss 卡的位置），公會只剩懸賞
GD.html = () => `<p class="npc">🧝 ${t('公會櫃台：「歡迎！要接懸賞嗎？」')}</p>
  <p class="dim small">🤝 ${t('夥伴的能力、外觀、技能改到「騎士」面板上方的「夥伴」按鈕設定。')} <button class="btn sm" data-gomate>🤝 ${t('夥伴')}</button></p>
  ${bountyHtml()}`;
GD.mateHtml = () => mateHtml();
GD.openBounties = region => { bountyRegion = region; tab = 'bounty'; G.UI.openSheet('guild'); };
GD.openMate = () => G.UI.openSheet('mate'); // 第 48 輪：訓練場的設定直接開夥伴頁（第 124 輪：獨立面板）
GD.mateTag = () => { const m = mateM(); return m.hired ? (m.name || t('夥伴')) : t('未雇用'); };
GD.afterRender = function () {
  GD.pvStart();
  const sel = document.querySelector('[data-palpick]');
  if (sel) sel.onchange = e => { GD.view = e.target.value; G.UI.render(); };
  const el = document.getElementById('mateName');
  if (el) { el.oninput = e => { mateM().name = G.game.cleanName(e.target.value); }; el.onchange = () => { G.CB.syncMate(); G.game.save(); }; }
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-gomate]')) { GD.openMate(); return; }
  const pv = e.target.closest('[data-pvpose]');
  if (pv) { const [key, pose] = pv.dataset.pvpose.split(':'); GD.pose[key] = pose; for (const b of pv.parentNode.children) b.classList.toggle('on', b === pv); pvDraw(); return; }
  const b = e.target.closest('[data-gd]'); if (!b) return;
  const S = G.S, [k, a, c] = b.dataset.gd.split(':'), m = mateM();
  if (k === 'palstat') { const p = pals().find(q => q.key === a); if (p && p.unit) G.UI.modal(`<h2>📊 ${t('{n} 的詳細能力值', { n: t(p.name) })}</h2>${G.UI.unitDetail(p.unit)}<div class="mbtns"><button class="btn gold" data-close>${t('關閉')}</button></div>`); return; }
  if (k === 'stat') { G.UI.modal(`<h2>📊 ${t('{n} 的詳細能力值', { n: esc(m.name || t('夥伴')) })}</h2>${G.UI.mateDetail()}<div class="mbtns"><button class="btn gold" data-close>${t('關閉')}</button></div>`); return; } // 第 47 輪
  if (k === 'mpsave') { const i = +a; if (mps_()[i] && !G.UI.confirm(t('用現在的配置覆蓋「{n}」？', { n: String(i + 1) }), b)) return; mpSave(i); } // 第 55 輪
  if (k === 'mpload') mpLoad(+a);
  if (k === 'mpdel') { const i = +a; if (!G.UI.confirm(t('刪除「{n}」？', { n: String(i + 1) }), b)) return; mps_()[i] = null; }
  if (k === 'tab') tab = a;
  if (k === 'take') {
    const B = localBounties().find(x => x.id === a);
    if (B && Q()[a] == null && Object.keys(Q()).length < D.BOUNTY_MAX) {
      Q()[a] = 0;
      if (G.RG && !B.canal) { G.RG.guideFor(B.mob); G.UI.toast(t('🟡 跟著地上的黃色點點走，就會到要去的地方')); }
    }
  }
  if (k === 'drop') delete Q()[a];
  if (k === 'hire') { if (S.gold < D.MATE_PRICE) { G.UI.goldShort(D.MATE_PRICE); return; } S.gold -= D.MATE_PRICE; m.hired = true; G.CB.syncMate(); G.UI.toast(t('雇用了夥伴！幫牠取個名字、選個技能體系吧')); }
  if (k === 'look') { m[a] = c; G.CB.syncMate(); }
  if (k === 'tree') { if (m.tree !== a) { m.tree = a; m.skills = {}; m.bar = []; G.CB.refresh(); } }
  if (k === 'reset') { m.skills = {}; m.bar = []; G.CB.refresh(); }
  if (k === 'equip') { const b_ = GD.mateBar(); if (b_.length < D.MATE_ACT && !b_.includes(a)) b_.push(a); }
  if (k === 'unequip') { m.bar = GD.mateBar().filter(x => x !== a); }
  if (k === 'learn') {
    const M = Object.assign(G.CB.mateState(), { sp: GD.spTotal() - GD.spUsed() });
    if (!SK.why(M, a)) { m.skills[a] = (m.skills[a] || 0) + 1; if (m.skills[a] === 1 && D.SKILLS[a].type === 'active') { const b_ = GD.mateBar(); if (b_.length < D.MATE_ACT) b_.push(a); } G.CB.refresh(); }
  }
  G.game.save(); G.UI.render(); G.UI.hud();
});
})();
