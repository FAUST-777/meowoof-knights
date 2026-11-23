// 介面：抬頭顯示、動作按鈕、建築面板（武器盔甲店、馬廄、比武大會）、貓狗清單、設定、開場（取名→劇情）
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, A = G.A, t = (s, p) => G.t(s, p), $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const UI = G.UI = { sheet: null, tab: {} };

UI.toast = function (m, cls) {
  const box = $('#toast'), el = document.createElement('div'); el.className = cls || ''; el.textContent = m;
  box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => el.remove(), 3000);
};
function modal(html, lock) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; UI.lock = !!lock; }
function closeModal() { $('#modal').hidden = true; UI.lock = false; }
UI.busy = () => !$('#modal').hidden || !$('#sheet').hidden || G.PK.isOpen() || G.TR.isOpen() || !!G.J.active();
const img = (c, h) => `<img class="pxi" src="${c.toDataURL()}" style="height:${h}px" alt="">`;

// ── 抬頭顯示 ─────────────────────────────────────────────────────────
UI.hud = function () {
  const S = G.S, st = K.stats(S);
  $('#pname').textContent = t('{n} 爵士', { n: S.name || '???' });
  $('#gold').innerHTML = `💰 ${S.gold}　🥫 ${S.cans}　<span class="lvt">Lv ${S.lv}</span>　<span title="${t('天氣')}">${G.WX ? G.WX.icon() : ''}</span>`;
  $('#btnTree').classList.toggle('dot', S.sp > 0);
  $('#kstat').innerHTML = `<span>⚔${st.atk}</span><span>🛡${st.def}</span><span>🐴${st.rid}</span><span>❤${st.hp}</span><span class="fillp ${st.fill >= 1 ? 'ok' : ''}">🧩${Math.round(st.fill * 100)}%</span>`;
  const hud = !G.J.active() && S.story;
  $('#hudL').hidden = $('#hudR').hidden = !hud;
};
let lastNear = '';
UI.tick = function () {
  const n = G.S.story && !UI.busy() ? G.W.nearby() : null;
  const key = n ? (n.type === 'place' ? n.k : 'stray' + G.W.strays.indexOf(n.st)) + G.S.gold : '';
  if (key === lastNear) return; lastNear = key;
  const el = $('#actions');
  if (!n) { el.innerHTML = ''; return; }
  if (n.type === 'place') el.innerHTML = `<button class="btn big act" data-enter="${n.k}">${{ smith: '⚒', stable: '🐴', arena: '🏆', home: '🏠' }[n.k]} ${t('進入')}「${t(D.PLACES[n.k].n)}」<small>E</small></button>`;
  else { const sp = n.st.sp, pr = G.game.adoptPrice(sp); el.innerHTML = `<button class="btn big act" data-adopt>🐾 ${t('收養 {n}', { n: t(D.PETS[sp].n) })}（💰${pr}）<small>E</small></button>`; UI._stray = n.st; }
};
function act() {
  const n = G.W.nearby(); if (!n || UI.busy()) return;
  doAct(n);
}
// 點擊走到目的地後自動觸發
UI.autoAct = function (n) { if (!UI.busy() && G.S.story) doAct(n); };
function doAct(n) {
  if (n.type === 'place') UI.enter(n.k);
  else {
    const sp = n.st.sp;
    if (G.game.adopt(n.st)) { UI.toast(t('{n} 加入了隊伍！快去盔甲裡幫牠找個位置', { n: t(D.PETS[sp].n) })); UI.hud(); lastNear = '#'; }
    else UI.toast(t('金幣不夠'));
  }
}
UI.enter = function (k) {
  G.W.stop();
  if (k === 'home') { G.PK.open(); return; }
  UI.openSheet(k);
};

// ── 面板 ─────────────────────────────────────────────────────────────
UI.openSheet = function (k) { UI.sheet = k; $('#sheet').hidden = false; renderSheet(); };
UI.closeSheet = function () { UI.sheet = null; $('#sheet').hidden = true; UI.hud(); G.game.save(); };
function renderSheet() {
  const k = UI.sheet; if (!k) return;
  const title = { smith: '⚒ ' + t('武器盔甲店'), stable: '🐴 ' + t('馬廄'), arena: '🏆 ' + t('比武大會'), pets: '🐾 ' + t('我的貓狗') }[k];
  $('#sheetTitle').textContent = title;
  $('#sheetBody').innerHTML = { smith: smithHtml, stable: stableHtml, arena: arenaHtml, pets: petsHtml }[k]();
}
function itemRow(o) {
  return `<div class="row ${o.on ? 'on' : ''}">${o.pic || ''}<div class="rmain"><b>${o.name}</b><small>${o.desc}</small><span class="rst">${o.stat}</span></div>
    <div class="rbtn">${o.owned ? (o.on ? `<span class="tag">✔ ${t('使用中')}</span>` : `<button class="btn sm" data-equip="${o.type}:${o.id}">${t('裝備')}</button>`)
      : `<button class="btn sm gold" data-buy="${o.type}:${o.id}" ${G.S.gold < o.price ? 'disabled' : ''}>💰${o.price}</button>`}</div></div>`;
}
function gridPic(id) {
  const g = D.ARMORS[id].grid, s = 6, c = A.cv(g[0].length * s + 2, g.length * s + 2), x = c.getContext('2d');
  const col = { o: '#e8d5b0', H: '#ffb3c6', A: '#ff9e80', C: '#90caf9', G: '#a5d6a7' };
  g.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch !== '.') { x.fillStyle = '#6d4c41'; x.fillRect(xx * s, yy * s, s + 2, s + 2); } }));
  g.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch !== '.') { x.fillStyle = col[ch]; x.fillRect(xx * s + 1, yy * s + 1, s, s); } }));
  return img(c, Math.min(64, c.height * 1.4));
}
function shieldPic(col) {
  const c = A.cv(18, 20), x = c.getContext('2d'), px = A.px;
  px(x, 2, 2, 14, 10, col); px(x, 4, 12, 10, 3, col); px(x, 6, 15, 6, 2, col); px(x, 2, 2, 14, 1, '#ffd54f'); px(x, 7, 5, 4, 6, '#fff'); px(x, 5, 7, 8, 2, '#fff');
  A.outline(c, '#3b2a24'); return img(c, 40);
}
function smithHtml() {
  const S = G.S, tab = UI.tab.smith || 'armor';
  const tabs = `<div class="tabs">${[['armor', '🧥 ' + t('盔甲')], ['lance', '🔱 ' + t('長槍')], ['sword', '🗡 ' + t('劍')], ['shield', '🛡 ' + t('盾牌')]].map(([k, n]) => `<button class="btn sm ${tab === k ? 'on' : ''}" data-tab="smith:${k}">${n}</button>`).join('')}</div>`;
  let rows = '';
  if (tab === 'armor') rows = D.ARMOR_ORDER.map(id => { const a = D.ARMORS[id], cells = K.grid(id).total; return itemRow({ type: 'armor', id, name: t(a.n), desc: t(a.desc), stat: `${cells} ${t('格')}・🛡+${a.def} ❤+${a.hp}`, price: a.price, owned: S.armors.includes(id), on: S.armor === id, pic: gridPic(id) }); }).join('');
  if (tab === 'lance') rows = Object.entries(D.LANCES).map(([id, a]) => itemRow({ type: 'lance', id, name: t(a.n), desc: t(a.desc), stat: `${t('騎馬衝鋒')} ⚔+${a.atk}`, price: a.price, owned: S.lances.includes(id), on: S.lance === id, pic: `<span class="emo">🔱</span>` })).join('');
  if (tab === 'sword') rows = Object.entries(D.SWORDS).map(([id, a]) => itemRow({ type: 'sword', id, name: t(a.n), desc: t(a.desc), stat: `${t('劍術比武')} ⚔+${a.atk}`, price: a.price, owned: S.swords.includes(id), on: S.sword === id, pic: `<span class="emo">🗡</span>` })).join('');
  if (tab === 'shield') rows = Object.entries(D.SHIELDS).map(([id, a]) => itemRow({ type: 'shield', id, name: t(a.n), desc: t(a.desc), stat: `🛡+${a.def}${a.hp ? ` ❤+${a.hp}` : ''}・${t('格擋率')} ${a.blk}%`, price: a.price, owned: S.shields.includes(id), on: S.shield === id, pic: shieldPic(a.color) })).join('');
  return `<p class="npc">🧔 ${t('鐵匠：「盔甲越大，能塞進去的貓狗就越多……我什麼都沒看到喔。」')}</p>${tabs}<div class="list">${rows}</div>`;
}
function stableHtml() {
  const S = G.S;
  return `<p class="npc">👩‍🌾 ${t('馬廄老闆娘：「速度快，衝鋒就撞得大力；穩定好，瞄準就不會晃。」')}</p><div class="list">` +
    Object.entries(D.HORSES).map(([id, h]) => itemRow({ type: 'horse', id, name: t(h.n), desc: t(h.desc), stat: `${t('速度')} ${h.spd}・${t('穩定')} ${h.steady}`, price: h.price, owned: S.horses.includes(id), on: S.horse === id, pic: img(A.horse(id, 0), 44) })).join('') + '</div>';
}
function ladder(mode) {
  const S = G.S, list = mode === 'joust' ? D.JOUST : D.DUEL, won = S.wins[mode];
  return list.map((o, i) => {
    const open = i === 0 || won.includes(i - 1), beat = won.includes(i);
    return `<div class="row ${beat ? 'on' : ''} ${open ? '' : 'locked'}"><div class="rank">${i + 1}</div><div class="rmain"><b>${open ? t(o.n) : '？？？'}</b>
      <span class="rst">${open ? `⚔${o.atk} 🛡${o.def} 🐴${o.rid}${mode === 'duel' ? ` ❤${o.hp}` : ''}` : t('打贏上一位才會出現')}</span>
      <small>💰${o.reward}${o.pet && !beat ? `　🐾 ${t('第一次打贏')}：${t(D.PETS[o.pet].n)}` : ''}${beat ? '　✔ ' + t('已打贏') : ''}</small></div>
      <div class="rbtn">${open ? `<button class="btn sm gold" data-fight="${mode}:${i}">${t('挑戰')}</button>` : '🔒'}</div></div>`;
  }).join('');
}
function arenaHtml() {
  const S = G.S, st = K.stats(S), tab = UI.tab.arena || 'joust';
  const mine = tab === 'joust'
    ? `⚔${st.joustAtk}（${t('含長槍')}）🛡${st.def} ❤${st.hp}・${t(D.HORSES[S.horse].n)}（${t('速度')}${st.horse.spd}／${t('穩定')}${st.horse.steady}）`
    : `⚔${st.duelAtk}（${t('含劍')}）🛡${st.def} ❤${st.hp} 🐴${st.rid}`;
  return `<p class="npc">📯 ${t('傳令官：「歡迎來到騎士比武大會！……這位騎士，你的盔甲剛剛是不是喵了一聲？」')}</p>
    <div class="tabs"><button class="btn sm ${tab === 'joust' ? 'on' : ''}" data-tab="arena:joust">🐎 ${t('騎馬衝鋒')}</button><button class="btn sm ${tab === 'duel' ? 'on' : ''}" data-tab="arena:duel">⚔ ${t('劍術比武')}</button></div>
    <div class="mine">${t('你的騎士')}：${mine}<br>🥫 ${t('出場薪水')} <b>${st.salary}</b>（${t('現有')} ${S.cans}）${S.cans < st.salary ? ` <button class="btn sm gold" data-fillcans>${t('一鍵補足（💰{g} 換 🥫{n}）', { g: (st.salary - S.cans) * D.CAN_PRICE, n: st.salary - S.cans })}</button>` : ''}${st.fill < 1 ? `<br><span class="dim">${t('盔甲還沒塞滿（{p}%），回貓狗小屋整理一下會更強。', { p: Math.round(st.fill * 100) })}</span>` : ''}</div>
    <p class="dim small">${tab === 'joust' ? t('衝鋒前從學會的技能挑最多 3 個 buff，雙方自動衝鋒、比數值。最多三回合，體力先歸零的輸；三回合都沒人倒就是平手。') : t('雙方自動對打，你可以即時施放學會的主動技能（冷卻好了就按）。騎術越高攻擊越快；60 秒內沒分出勝負就是平手。')}</p>
    <div class="list">${ladder(tab)}</div>`;
}
function petsHtml() {
  const S = G.S;
  return `<p class="dim small">${t('共 {n} 隻。到「貓狗小屋」或按 🧩 把牠們塞進盔甲。', { n: S.pets.length })}</p><div class="list">` +
    S.pets.slice().sort((a, b) => D.PET_ORDER.indexOf(a.sp) - D.PET_ORDER.indexOf(b.sp)).map(p => {
      const P = D.PETS[p.sp], inA = K.placed(S, S.armor, p.u);
      return `<div class="row ${inA ? 'on' : ''}">${img(A.pet(p.sp, 0), 40)}<div class="rmain"><b>${t(P.n)}</b><small>${t(P.desc)}</small><span class="rst">⚔${P.atk} 🛡${P.def} 🐴${P.rid} ❤${P.hp}・${K.size(p.sp)}${t('格')}・${P.kind === 'cat' ? '🐱' : '🐶'}・🥫${D.salary(P)}/${t('場')}</span></div><div class="rbtn">${inA ? `<span class="tag">${t('在盔甲裡')}</span>` : ''}</div></div>`;
    }).join('') + '</div>';
}
function buy(type, id) {
  const S = G.S, tbl = { armor: D.ARMORS, lance: D.LANCES, sword: D.SWORDS, horse: D.HORSES, shield: D.SHIELDS }[type], it = tbl[id];
  if (S.gold < it.price) { UI.toast(t('金幣不夠')); return; }
  S.gold -= it.price; S[type + 's'].push(id); S[type] = id;
  UI.toast(t('買下了 {n}！', { n: t(it.n) }));
  if (type === 'horse') G.W.syncStable();
  if (type === 'armor') UI.toast(t('新盔甲是空的，記得去貓狗小屋把大家塞進去！'));
  G.game.save(); renderSheet(); UI.hud();
}

// ── 開場 ─────────────────────────────────────────────────────────────
function askName() {
  modal(`<h2>🐾 ${t('貓狗騎士')}</h2><p>${t('幫你們的騎士取個名字吧！')}</p>
    <input id="nameIn" maxlength="12" placeholder="${t('例如：喵喵')}" autocomplete="off"><span class="dim">${t('爵士')}</span>
    <div class="mbtns"><button class="btn gold" data-name>${t('決定')}</button></div>`, true);
  const inp = $('#nameIn'); setTimeout(() => inp.focus(), 50);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) setName(); });
}
function setName() {
  const v = $('#nameIn').value.trim(); if (!v) { UI.toast(t('名字不能空白')); return; }
  G.S.name = v.slice(0, 12); G.game.save(); story(0);
}
function storyPic(kind) {
  const c = A.cv(120, 64), g = c.getContext('2d'), px = A.px;
  px(g, 0, 0, 120, 64, '#cdeeff'); px(g, 0, 48, 120, 16, '#8fd36a');
  if (kind === 'castle') { px(g, 40, 18, 40, 30, '#c5c9d3'); px(g, 34, 10, 12, 38, '#b0b6c3'); px(g, 74, 10, 12, 38, '#b0b6c3'); px(g, 55, 34, 10, 14, '#6d4c41'); px(g, 38, 4, 4, 6, '#e53935'); px(g, 78, 4, 4, 6, '#1e88e5'); for (let x = 40; x < 80; x += 6) px(g, x, 15, 4, 3, '#c5c9d3'); }
  if (kind === 'sign') { g.drawImage(A.board(), 46, 22); g.drawImage(A.stray('calico', 0), 18, 40); g.drawImage(A.stray('shiba', 1), 80, 40); g.drawImage(A.stray('kitten', 0), 96, 42); }
  if (kind === 'armor') { g.drawImage(A.knight({ body: '#a1887f', trim: '#6d4c41', ears: null, tail: null, plume: '#ff5a6e', tabard: '#4f8de0', human: true }, 0, 'stand'), 46, 14); g.drawImage(A.stray('loaf', 0), 20, 40); g.drawImage(A.stray('dachs', 1), 76, 42); }
  if (kind === 'knight') { g.drawImage(A.knight(K.look(G.S), 0, 'stand'), 46, 14); for (let i = 0; i < 5; i++) px(g, 20 + i * 18, 6 + (i % 2) * 4, 3, 3, '#ffd54f'); }
  return img(c, 150);
}
function story(i) {
  const s = D.STORY[i];
  if (!s) { closeModal(); G.S.story = 1; G.S.strayT = 15; G.game.save(); UI.hud(); UI.toast(t(D.TIPS[0])); setTimeout(() => UI.toast(t('先去「貓狗小屋」把大家塞進盔甲吧！')), 1200); return; }
  modal(`<div class="story">${storyPic(s.pic)}<p>${t(s.t, { name: esc(G.S.name) })}</p></div><div class="mbtns"><button class="btn sm ghost" data-story="99">${t('跳過')}</button><button class="btn gold" data-story="${i + 1}">${i + 1 < D.STORY.length ? t('下一頁') : t('出發！')}</button></div>`, true);
}

// ── 設定 ─────────────────────────────────────────────────────────────
function settings() {
  const s = G.settings;
  modal(`<h2>⚙ ${t('設定')}</h2>
    <label class="srow">🌐 ${t('語言')} <select id="langSel">${G.LANGS.filter(l => ['zh-TW', 'zh-CN', 'en'].includes(l.id)).map(l => `<option value="${l.id}" ${l.id === G.lang ? 'selected' : ''}>${l.n}</option>`).join('')}</select></label>
    <label class="srow">🎵 ${t('背景音樂')} <input type="checkbox" id="bgmOn" ${s.bgmOn !== false ? 'checked' : ''}> <input type="range" id="bgmVol" min="0" max="100" value="${s.bgmVol}"></label>
    <label class="srow">🌦 ${t('天氣')} <select id="wxSel">${[['auto', '自動變化'], ['clear', '晴天'], ['rain', '下雨'], ['snow', '下雪'], ['petal', '飄花瓣']].map(([k, n]) => `<option value="${k}" ${k === (s.weather || 'auto') ? 'selected' : ''}>${t(n)}</option>`).join('')}</select></label>
    <label class="srow">🟫 ${t('像素大小')} <select id="pixSel">${[1, 2, 3, 4].map(p => `<option value="${p}" ${p === (s.pix || 3) ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
    <div class="srow">💾 ${t('存檔')} <button class="btn sm" data-export>${t('匯出')}</button><button class="btn sm" data-import>${t('匯入')}</button></div>
    <textarea id="saveTxt" rows="3" placeholder="${t('匯出的存檔碼會出現在這裡；要匯入就貼上後按「匯入」')}"></textarea>
    <div class="srow">🔮 ${t('神秘模式')} <input id="secret" placeholder="${t('輸入密碼')}" autocomplete="off"><button class="btn sm" data-secret>${t('確定')}</button></div>
    <div class="mbtns"><button class="btn sm ghost" data-reset>${t('重新開始')}</button><button class="btn sm" data-donate>☕ ${t('抖內作者')}</button><button class="btn gold" data-close>${t('關閉')}</button></div>${otherGames()}`);
  $('#langSel').onchange = e => { G.settings.lang = e.target.value; G.game.saveSettings(); G.game.save(); location.reload(); };
  $('#bgmOn').onchange = e => { G.settings.bgmOn = e.target.checked; G.game.saveSettings(); };
  $('#bgmVol').oninput = e => { G.settings.bgmVol = +e.target.value; G.game.saveSettings(); };
  $('#wxSel').onchange = e => { G.settings.weather = e.target.value; G.game.saveSettings(); G.WX.set(e.target.value === 'auto' ? null : e.target.value); UI.hud(); };
  $('#pixSel').onchange = e => { G.settings.pix = +e.target.value; G.game.saveSettings(); G.W.setPix(G.settings.pix); };
}
function secret(code) {
  const S = G.S;
  if (code === D.SECRET_CODE) { S.gold += 9999; for (const sp of D.PET_ORDER) if (!S.pets.some(p => p.sp === sp)) G.game.addPet(S, sp); UI.toast(t('🔮 神秘力量：金幣 +9999、每種貓狗都來了！')); }
  else if (code === D.SECRET_LV) { for (let i = 0; i < 10 && S.lv < D.LV_MAX; i++) { S.lv++; S.sp++; } UI.toast(t('🔮 神秘力量：等級提升！')); }
  else if (code === D.SECRET_ALL) { S.armors = D.ARMOR_ORDER.slice(); S.lances = Object.keys(D.LANCES); S.swords = Object.keys(D.SWORDS); S.horses = Object.keys(D.HORSES); S.shields = Object.keys(D.SHIELDS); S.sp += 999; G.W.syncStable(); UI.toast(t('🔮 神秘力量：全部商品＋技能點 999 都送你！')); }
  else { UI.toast(t('密碼不對')); return; }
  G.game.save(); UI.hud();
}
// 作者其他遊戲（設定＋抖內視窗）
const otherGames = () => `<div class="ogames"><div class="oglabel">🎮 ${t('作者其他遊戲')}</div><div class="oglist">${D.OTHER_GAMES.map(g => `<a class="oglink" href="${g.url}" target="_blank" rel="noopener noreferrer">${g.i} ${t(g.n)}</a>`).join('')}</div></div>`;
function donate() {
  modal(`<h2>☕ ${t('支持作者')}</h2><p>${t('喜歡這個遊戲的話，可以請作者喝杯咖啡，貓狗們也會很開心！')}</p><div class="mbtns"><a class="btn gold" href="${D.DONATE_URL}" target="_blank" rel="noopener">PayPal</a><button class="btn" data-close>${t('關閉')}</button></div>${otherGames()}`);
}

// ── 綁定 ─────────────────────────────────────────────────────────────
UI.init = function () {
  G.PK.bind(); G.TR.bind();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fillcans],[data-close],[data-closesheet],[data-enter],[data-adopt],[data-tab],[data-buy],[data-equip],[data-fight],[data-name],[data-story],[data-export],[data-import],[data-secret],[data-reset],[data-donate]');
    if (!b) return;
    const d = b.dataset;
    if (d.close != null) closeModal();
    if (d.closesheet != null) UI.closeSheet();
    if (d.enter) UI.enter(d.enter);
    if (d.adopt != null) act();
    if (d.tab) { const [s, k] = d.tab.split(':'); UI.tab[s] = k; renderSheet(); }
    if (d.buy) { const [ty, id] = d.buy.split(':'); buy(ty, id); }
    if (d.equip) { const [ty, id] = d.equip.split(':'); G.S[ty] = id; G.game.save(); renderSheet(); UI.hud(); if (ty === 'armor' && !K.pack(G.S).length) UI.toast(t('這套盔甲還是空的喔')); }
    if (d.fight) { const [m, i] = d.fight.split(':'); if (G.J.start(m, +i)) UI.closeSheet(); else renderSheet(); }
    if (d.fillcans != null) { const S = G.S, lack = Math.max(0, K.salary(S) - S.cans), cost = lack * D.CAN_PRICE; if (S.gold < cost) UI.toast(t('金幣不夠')); else { S.gold -= cost; S.cans += lack; UI.toast(t('買了 🥫{n}', { n: lack })); G.game.save(); renderSheet(); UI.hud(); } }
    if (d.name != null) setName();
    if (d.story) story(+d.story);
    if (d.export != null) { $('#saveTxt').value = G.game.exportCode(); $('#saveTxt').select(); UI.toast(t('已匯出，複製起來保存')); }
    if (d.import != null) { try { G.game.importCode($('#saveTxt').value); location.reload(); } catch (x) { UI.toast(t('存檔碼不正確')); } }
    if (d.secret != null) secret($('#secret').value.trim());
    if (d.reset != null) { if (confirm(t('確定要刪除存檔、從頭開始嗎？'))) { localStorage.removeItem(D.SAVE_KEY); G.game.save = () => {}; location.reload(); } }
    if (d.donate != null) donate();
  });
  $('#pname').onclick = donate;
  $('#btnPack').onclick = () => { if (!UI.busy()) G.PK.open(); };
  $('#btnPets').onclick = () => { if (!UI.busy()) UI.openSheet('pets'); };
  $('#btnSet').onclick = () => settings();
  $('#btnTree').onclick = () => { if (!UI.busy()) G.TR.open(); };
  $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && !UI.lock) closeModal(); });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || G.J.active()) return;
    if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && !UI.busy()) act();
    if ((e.key === 'k' || e.key === 'K') && !UI.busy()) G.TR.open();
    if (e.key === 'Escape') { if (!$('#modal').hidden && !UI.lock) closeModal(); else if (!$('#sheet').hidden) UI.closeSheet(); }
  });
  UI.hud();
  if (!G.S.name) askName(); else if (!G.S.story) story(0);
  if (G.S._refund) { const n = G.S._refund; delete G.S._refund; setTimeout(() => UI.toast(t('技能改版成五大系統，退還了 {n} 點技能點，到 📜 重新點吧！', { n })), 800); }
};
})();
