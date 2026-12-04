// 介面：抬頭顯示、動作按鈕、建築面板（武器盔甲店、馬廄、比武大會）、貓狗清單、設定、開場（取名→劇情）
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, A = G.A, t = (s, p) => G.t(s, p), $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const UI = G.UI = { sheet: null, tab: {} };

UI.toast = function (m, cls) {
  const box = $('#toast'), el = document.createElement('div'); el.className = cls || ''; el.textContent = m;
  box.appendChild(el); const max = (innerWidth <= 700 || matchMedia('(pointer: coarse)').matches) ? 2 : 4; while (box.children.length > max) box.firstChild.remove(); // 第 142 輪：手機最多 2 個
  setTimeout(() => el.remove(), 3000);
  return el;
};
// 第 139 輪：提示訊息搬到 body 底下，才會蓋在對話視窗上面（原本在 #app 裡，被 #modal 擋住、點不到）
if ($('#toast') && $('#toast').parentNode !== document.body) document.body.appendChild($('#toast'));
// 第 139 輪：金幣不夠的提示——先算罐罐夠不夠補差額，夠的話土司可以點，直接打開兌換
UI.goldShort = function (need) {
  const S = G.S, R = D.CAN_RATE, short = Math.ceil((+need || 0) - S.gold);
  if (!(short > 0)) return false;
  const c = Math.ceil(short / R);
  if (S.cans >= c) {
    const el = UI.toast(t('💰 金幣不夠，還差 {s}！你有 🥫{h} 罐罐，換 🥫{c} 就夠了——點這裡兌換', { s: short, h: S.cans, c }), 'gshort');
    el.onclick = () => { el.remove(); exchangeModal(); };
    setTimeout(() => el.remove(), 5500);
  } else UI.toast(t('💰 金幣不夠，還差 {s}（罐罐也不夠換）', { s: short }));
  return true;
};
// 灰色（disabled）的購買按鈕也能按：從 data-cost 或按鈕上的「💰數字」讀價格，金幣不夠就跳上面的提示
const costOf = b => { if (b.dataset.cost) return +b.dataset.cost; const m = /💰\s*([\d,]+)/.exec(b.textContent || ''); return m ? +m[1].replace(/,/g, '') : 0; };
let shortAt = 0;
addEventListener('pointerup', e => {
  const b = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches && x.matches('button:disabled, button[aria-disabled="true"]'));
  if (!b || !G.S || Date.now() - shortAt < 400) return;
  const cost = costOf(b); if (cost > G.S.gold) { shortAt = Date.now(); UI.goldShort(cost); }
}, true);
function modal(html, lock, view = '') {
  $('#modalBody').innerHTML = html;
  const el = $('#modal');
  el.dataset.view = view;
  el.hidden = false;
  UI.lock = !!lock;
}
UI.modalOpen = view => !$('#modal').hidden && $('#modal').dataset.view === view;
function closeModal() { $('#modal').hidden = true; UI.lock = false; }
UI.modal = modal; UI.closeModal = closeModal;
// 第 96 輪：遊戲內的確認／輸入視窗（取代瀏覽器的 confirm／prompt：包成 Steam 桌機版時原生對話框可能不支援或很醜）
//   用法跟 confirm 一樣寫在 click 裡：if (!UI.confirm(訊息, 按鈕元素)) return; ……
//   第一次呼叫跳出視窗並回 false；按「確定」後會再點一次同一顆按鈕，這次回 true（不用改原本的流程）
let askPass = null, askBox = null;
const askEsc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function sameEl(el) { // 原本的按鈕被重畫掉了 → 用 data-* 屬性找同一顆
  if (el.isConnected) return el;
  const sel = [...el.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
  return sel ? document.querySelector(sel) : null;
}
function ask(msg, el, input) {
  if (!askBox) {
    askBox = document.createElement('div'); askBox.id = 'askbox'; askBox.hidden = true; document.body.appendChild(askBox);
    for (const k of ['pointerdown', 'pointerup', 'click', 'keydown']) askBox.addEventListener(k, e => e.stopPropagation());
  }
  askBox.innerHTML = `<div class="askin"><p>${askEsc(msg).replace(/\n/g, '<br>')}</p>${input != null ? `<input class="askinput" maxlength="40" value="${askEsc(input)}">` : ''}
    <div class="mbtns"><button class="btn" data-ask="0">${t('取消')}</button><button class="btn gold" data-ask="1">${t('確定')}</button></div></div>`;
  askBox.hidden = false;
  const inp = askBox.querySelector('.askinput'); if (inp) { inp.focus(); inp.select(); }
  const done = ok => {
    const v = inp ? inp.value : true; askBox.hidden = true; askBox.innerHTML = '';
    if (!ok) return;
    const b = sameEl(el); if (!b) return;
    askPass = { el: b, v }; b.click(); askPass = null;
  };
  askBox.onclick = e => { const b = e.target.closest('[data-ask]'); if (b) done(b.dataset.ask === '1'); else if (e.target === askBox) done(false); };
  askBox.onkeydown = e => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); };
}
UI.confirm = (msg, el) => { if (askPass && askPass.el === el) return true; ask(msg, el); return false; };
UI.prompt = (msg, def, el) => { if (askPass && askPass.el === el) return askPass.v; ask(msg, el, def || ''); return null; };
UI.asking = () => !!(askBox && !askBox.hidden);
const r1 = v => Math.round(v * 10) / 10;
// 第 26 輪：紅點／閃爍提示
UI.newPets = () => { const S = G.S; return S.pets.filter(p => p.u > (S.petSeen || 0)).length; };
UI.busy = () => UI.asking() || !$('#modal').hidden || !$('#sheet').hidden || G.PK.isOpen() || G.TR.isOpen() || !!G.J.active() || !!(G.HM && G.HM.isOpen()) || !!(G.MM && G.MM.isOpen()) || !!(G.CB && G.CB.duel());
const img = (c, h) => `<img class="pxi" src="${c.toDataURL()}" style="height:${h}px" alt="">`;

// ── 抬頭顯示 ─────────────────────────────────────────────────────────
UI.hud = function () {
  const S = G.S;
  $('#pname').textContent = t('{n} 爵士', { n: S.name || '???' });
  // 第 21 輪：主畫面只顯示金錢、罐罐（點了進兌換），能力值不放主畫面
  $('#gold').innerHTML = `💰 ${S.gold}　🥫 ${S.cans}`;
  $('#btnKnight').classList.toggle('dot', S.sp > 0 || UI.newPets() > 0 || !!S.cardNew);
  $('#btnKnight').classList.toggle('blink', !(S.seen || {}).k && !!S.story);
  knightIcon();
  if (G.CB) G.CB.refresh();
  const hud = !G.J.active() && S.story && !(G.CB && G.CB.duel());
  $('#hudL').hidden = $('#hudR').hidden = !hud;
};
let lastNear = '';
UI.tick = function () {
  const n = G.S.story && !UI.busy() ? G.W.nearby() : null;
  const key = n ? (n.type === 'place' ? n.k : 'stray' + G.W.strays.indexOf(n.st)) + G.S.gold : '';
  if (key === lastNear) return; lastNear = key;
  const el = $('#actions');
  if (!n) { el.innerHTML = ''; return; }
  if (n.type === 'place') el.innerHTML = `<button class="btn big act" data-enter="${n.k}">${{ exchange: '📡', smith: '⚒', stable: '🐴', arena: '🏆', home: '🏠', house: '🏡', guild: '🏰', well: '⛲', egg: '🥚', tent: '⛺', crate: '📦', church: '⛪', cabin: '🤠', meryl: '📋', milly: '🍮', paul: '🏜' }[n.k] || D.PLACES[n.k].icon || (D.PLACES[n.k].chest ? '🎁' : '❔')} ${n.k === 'house' ? (G.S.house ? t('回家') : t('看看待售的房子')) : n.k === 'well' ? t('搜尋許願井') : n.k === 'egg' ? t('跟 EGG 聊天') : n.k === 'tent' ? t('掀開帳篷看看') : n.k === 'crate' ? t('打開小木箱') : n.k === 'church' ? t('跟修女說話') : n.k === 'cabin' ? t('跟神槍手威斯特說話') : D.PLACES[n.k].talk ? t('跟「{n}」說話', { n: t(D.PLACES[n.k].talkName || D.PLACES[n.k].n) }) : D.PLACES[n.k].chest ? t('打開寶箱') : t('進入') + '「' + t(D.PLACES[n.k].n) + '」'}<small>E</small></button>`;
  else { const sp = n.st.sp, pr = G.game.adoptPrice(sp); el.innerHTML = `<button class="btn big act" data-adopt>🐾 ${t('收養 {n}', { n: t(D.PETS[sp].n) })}（🥫${pr}）<small>E</small></button>`; UI._stray = n.st; }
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
    else canShort(G.game.adoptPrice(sp));
  }
}
UI.enter = function (k) {
  G.W.stop();
  if (!D.PLACES[k]) return; // 第 27 輪：寶箱消失了
  if (k === 'house') { if (G.S.house) G.HM.open(); else houseModal(); return; }
  if (k === 'well') { wellModal(); return; }
  if (k === 'shuya') { G.FQ.shuya(); return; }
  if (k === 'egg') { eggTalk(); return; }
  if (k === 'tent') { tentStory(); return; }
  if (k === 'redTent') { redTent(); return; }
  if (k === 'crate') { crateOpen(); return; }
  if (G.SC.travel(k)) return;
  if (G.CX.enter(k) || G.AT.enter(k)) return;
  if (k === 'church') { G.DG.menu(); return; }
  if (k === 'dojo') { G.DJ.menu(); return; } // 第 48 輪
  if (k === 'cabin') { G.BC.wes(); return; }
  if (D.PLACES[k] && D.PLACES[k].chest) { chestOpen(k); return; }
  if (NPC_TALK[k]) { npcTalk(k); return; }
  if (G.FR && G.FR.enter(k)) return; // 第 37 輪：皮衣老黃、愛嚕嚕貓與獵人、薇歐拉與 V
  if (k === 'arena' && !(G.S.seen ||= {}).arena) { G.S.seen.arena = 1; G.W.relabel(); }
  if (k === 'arena' && G.FR && G.FR.cupCheck()) return; // 第 82 輪：補發冠軍獎盃
  if (k === 'guild' && !G.S.guildTp) { G.S.guildTp = 1; G.game.save(); UI.toast(t('開啟傳送點：以後打開地圖點 🏰 就能直接回到冒險者公會。')); } // 第 45 輪
  if (k === 'guild') { G.GD.openBounties('home'); return; }
  if (k === 'home') k = 'shelter';
  UI.openSheet(k);
};

// ── 面板 ─────────────────────────────────────────────────────────────
UI.render = () => { if (UI.sheet) renderSheet(); };
UI.openSheet = function (k) { UI.sheet = k; $('#sheet').hidden = false; renderSheet(); $('#sheetBody').scrollTop = 0; }; // 打開時一律從最上面開始（看得到配置盔甲＋技能樹）
UI.closeSheet = function () { if (UI.petSel) UI.petSel.clear(); UI.sheet = null; // 第 56 輪：離開介面就清空貓狗勾選
  $('#sheet').hidden = true; UI.hud(); G.game.save(); };
function renderSheet() {
  const k = UI.sheet; if (!k) return;
  const title = { exchange: '📡 ' + t('納斯達克交易所'), cards: '🃏 ' + t('Boss 卡'), mate: '🤝 ' + t('夥伴'), guild: '🏰 ' + t('冒險者公會'), smith: '⚒ ' + t('武器盔甲店'), stable: '🐴 ' + t('馬廄'), arena: '🏆 ' + t('比武大會'), pets: '🐾 ' + t('我的貓狗'), shelter: '🏠 ' + t('浪浪動物之家'), knight: '🛡 ' + t('{n} 爵士', { n: esc(G.S.name || '???') }) }[k];
  $('#sheetTitle').textContent = title;
  $('#sheetBody').innerHTML = { exchange: () => G.EX.html(), cards: () => G.BC.html(), mate: () => G.GD.mateHtml(), guild: () => G.GD.html(), smith: smithHtml, stable: stableHtml, arena: arenaHtml, pets: petsHtml, shelter: shelterHtml, knight: knightHtml }[k]();
  if (k === 'guild' || k === 'mate') G.GD.afterRender();
  if (k === 'shelter') { const n = $('#adName'); if (n) n.oninput = e => { UI.ad.name = e.target.value; }; }
  if (k === 'knight') for (const el of document.querySelectorAll('[data-dollpick]')) el.oninput = e => setDoll(e.target.dataset.dollpick, e.target.value);
}
// 第 83 輪：「外觀」按鈕（裝備按鈕左邊）：只換看起來的樣子，能力值照穿著的裝備
function skinBtn(o) {
  if (!K.SKIN_TYPES.includes(o.type)) return '';
  return K.vis(G.S, o.type) === o.id ? `<span class="tag skin">👁 ${t('外觀中')}</span>` : `<button class="btn sm" data-skin="${o.type}:${o.id}">👁 ${t('外觀')}</button>`;
}
// 第 99 輪：裝備附帶的額外能力（攻速／暴擊／暴傷／閃避／吸血）
const gearX = (a, skipAspd) => [['aspd', '⚡', '攻速'], ['crit', '💥', '暴擊率'], ['critDmg', '💢', '暴擊傷害'], ['dodge', '💨', '閃避'], ['leech', '🩸', '吸血']].filter(([k]) => a[k] && !(skipAspd && k === 'aspd')).map(([k, i, n]) => `・${i}${t(n)} +${a[k]}%`).join('');
function itemRow(o) {
  const legend = ({ armor: D.ARMORS, lance: D.LANCES, sword: D.SWORDS, horse: D.HORSES, shield: D.SHIELDS }[o.type] || {})[o.id];
  if (legend?.pendingStory && !o.owned) return '';
  const isL = legend && legend.legend;
  return `<div class="row ${o.on ? 'on' : ''} ${isL ? 'legend' : ''}">${o.pic || ''}<div class="rmain"><b>${o.name}</b><small>${o.desc}</small><span class="rst">${o.stat}</span></div>
    <div class="rbtn">${o.owned ? skinBtn(o) + (o.on ? `<span class="tag">✔ ${t('使用中')}</span>` : `<button class="btn sm" data-equip="${o.type}:${o.id}">${t('裝備')}</button>`)
      : isL ? `<span class="tag">🏆 ${legend.hint ? t(legend.hint) : legend.from === 'paul' ? t('保羅送的') : legend.from ? t('打倒「{n}」掉落', { n: t(D.MOBS[legend.from].n) }) : t('衝鋒冠軍獎品')}</span>` : `<button class="btn sm gold" data-buy="${o.type}:${o.id}" ${G.S.gold < o.price ? 'disabled' : ''}>💰${o.price}</button>`}</div></div>`;
}
// 離線收入
UI.offlineModal = function (hrs, gold, cans, comfort, care) {
  modal(`<h2>🏡 ${t('歡迎回家！')}</h2><p>${t('你不在的 {h} 小時裡，貓狗們在家被照顧得很好，幫你賺了：', { h: hrs.toFixed(1) })}</p>
    <p class="big"><b>💰 +${gold}　🥫 +${cans}</b></p><p class="dim small">${t('舒適度 {c}・照顧度 {p}%：多擺家具（睡窩、飼料碗）可以賺更多，最多算 {m} 小時。', { c: comfort, p: care, m: D.OFFLINE_MAX })}</p>
    <div class="mbtns"><button class="btn gold" data-close>${t('太棒了')}</button></div>`);
};
// EGG：隨機說一句台詞
function eggTalk() {
  if (G.FQ.offer('egg')) return;
  const L = D.EGG_LINES, i = Math.floor(Math.random() * L.length);
  modal(`<div class="story talk">${img(A.npc('egg', 0), 52)}<p><b>🥚 ${t('光頭小孩 EGG')}</b><br>「${t(L[i], { name: esc(G.S.name || '???') })}」</p></div><div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button><button class="btn gold" data-egg>${t('再聊一下')}</button></div>`);
}
// 第 26 輪：比武大會最上面的帳篷 → 劇情：發現一貓一狗（都有特殊能力）
function tentStory() {
  const S = G.S, F = (S.flags ||= {});
  if (F.tent) { modal(`<h2>⛺ ${t('帳篷')}</h2><p>${t('帳篷裡空空的，只剩一些貓毛和狗毛。')}</p><div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div>`); return; }
  F.tent = 1; G.game.addPet(S, 'sp_clown'); G.game.addPet(S, 'sp_coin'); G.game.save(); UI.hud();
  const P1 = D.PETS.sp_clown, P2 = D.PETS.sp_coin;
  modal(`<h2>⛺ ${t('帳篷裡有聲音……')}</h2><div class="story talk"><div>${img(A.pet('sp_clown', 0), 52)} ${img(A.pet('sp_coin', 0), 52)}</div>
    <p>${t('你掀開比武大會最後面的帳篷，裡面躲著一隻戴小丑帽的貓，和一隻叼著金幣的柴犬。牠們是馬戲團跑出來的，看到你的盔甲就跳了進去！')}</p></div>
    <p>🐱 <b>${t(P1.n)}</b>：✨ ${t(D.MECH[P1.special])}<br>🐶 <b>${t(P2.n)}</b>：✨ ${t(D.MECH[P2.special])}</p>
    <div class="mbtns"><button class="btn gold" data-close>${t('歡迎加入！')}</button></div>`);
}
// 比武大會左下的紅帳篷：裡面的狗咬出一堆錢給你（一次；第 79 輪加劇情視窗）
function redTent() {
  const S = G.S, F = (S.flags ||= {});
  if (F.redTentGold) { modal(`<h2>⛺ ${t('紅帳篷')}</h2><div class="story talk">${img(A.pet('shiba', 1), 22)}<p>${t('柴犬趴在空空的錢堆上睡午覺，打呼的聲音像小豬。牠好像已經把壓箱寶都給你了。')}</p></div><div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div>`); return; }
  F.redTentGold = 1; S.gold += D.RED_TENT_GOLD; G.game.save(); UI.hud();
  modal(`<h2>⛺ ${t('紅帳篷裡有一隻狗……')}</h2><div class="story talk">${img(A.pet('shiba', 1), 24)}
    <p>${t('你掀開比武大會的紅帳篷，一隻柴犬抬頭看了你一眼，轉身鑽進帳篷底下的地洞，挖呀挖呀挖……')}<br>${t('過了一會兒，牠叼出一袋又一袋的金幣，一袋一袋排在你腳邊，然後得意地搖尾巴。')}<br>${t('「汪！」（好像是比武的騎士們偷藏的私房錢……）')}</p></div>
    <p class="big">💰 +${D.RED_TENT_GOLD.toLocaleString()}</p>
    <div class="mbtns"><button class="btn gold" data-close>${t('謝謝狗狗！')}</button></div>`);
}
// 鐵匠右邊的小木箱：打開會找到一隻特殊貓狗（一次）
function crateOpen() {
  const S = G.S, F = (S.flags ||= {});
  if (F.crate) { modal(`<h2>📦 ${t('小木箱')}</h2><p>${t('箱子已經空了，只有一張紙條：「謝謝你帶牠走。——鐵匠」')}</p><div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div>`); return; }
  const have = new Set(S.pets.map(p => D.PETS[p.sp] && D.PETS[p.sp].special).filter(Boolean));
  const ids = Object.keys(D.SPECIAL_PETS).filter(id => !D.PETS[id].tent), fresh = ids.filter(id => !have.has(D.PETS[id].special)), pool = fresh.length ? fresh : ids;
  const sp = pool[Math.floor(Math.random() * pool.length)];
  F.crate = 1; G.game.addPet(S, sp); G.game.save(); UI.hud();
  modal(`<h2>📦 ${t('小木箱')}</h2><div class="story talk">${img(A.pet(sp, 0), 64)}<p>${t('箱子裡縮著一隻「{n}」，一看到你就跳出來蹭你的腳！', { n: t(D.PETS[sp].n) })}<br>✨ ${t(D.MECH[D.PETS[sp].special])}</p></div><div class="mbtns"><button class="btn gold" data-close>${t('帶牠回家')}</button></div>`);
}
// 第 27 輪：王噴出來的寶箱（打開就拿罐罐＋金幣）
function chestOpen(k) {
  const S = G.S, P = G.RG.openChest(k); if (!P) return;
  const r = D.bossChest(P.lv || 30), n = t(D.MOBS[P.chest].n);
  S.cans += r.cans; S.gold += r.gold; G.game.save(); UI.hud();
  modal(`<h2>🎁 ${t('打開了寶箱！')}</h2><p class="big"><b>🥫 +${r.cans}　💰 +${r.gold}</b></p><p class="dim small">${t('是「{n}」藏起來的寶物！', { n })}</p><div class="mbtns"><button class="btn gold" data-close>${t('太棒了')}</button></div>`);
}
// 第 27 輪：保險員梅樂蒂、米朵、沙漠少年保羅（保羅第一次見面送沙蟲坐騎）
const NPC_TALK = { meryl: ['MERYL_LINES', '📋'], milly: ['MILLY_LINES', '🍮'], paul: ['PAUL_LINES', '🏜'] };
function npcTalk(k, gift) {
  const S = G.S, [lk, ic] = NPC_TALK[k], L = D[lk], P = D.PLACES[k];
  let extra = '';
  if (k === 'paul' && !S.horses.includes('sandworm')) {
    S.horses.push('sandworm'); G.W.syncStable(); G.game.save(); gift = true;
  }
  if (gift) extra = `<div class="story talk">${img(A.horse('sandworm', 0), 56)}<p>🏜 ${t('保羅吹了一聲很長的口哨，沙子底下鑽出一隻小沙蟲。「牠會跟著你。別讓牠渴到。」')}<br><b>🏆 ${t('獲得坐騎：{n}！', { n: t(D.HORSES.sandworm.n) })}</b><br><small class="dim">${t(D.HORSES.sandworm.desc)}</small></p></div>`;
  const line = gift ? t('我在沙子裡聽到你的腳步聲了。你走路沒有節奏，很好。') : t(L[Math.floor(Math.random() * L.length)]);
  modal(`<div class="story talk">${img(A.npc(k, 0), 56)}<p><b>${ic} ${t(P.n)}</b><br>「${line}」</p></div>${extra}<div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button><button class="btn gold" data-npct="${k}">${t('再聊一下')}</button></div>`);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-npct]'); if (b) npcTalk(b.dataset.npct); });
// 第 74 輪：任務道具圖示（有 GPT 畫的像素圖就用圖，沒有就用 emoji）
UI.qicon = (id, px) => { const src = (G.QUEST_ITEM_ART || {})[id], it = D.QUEST_ITEMS[id] || {}; return src ? `<img class="qimg" src="${src}" style="width:${px}px;height:${px}px" alt="">` : (it.icon || '📦'); };
// 獎勵發放後才呼叫；和一般文字提示分開，避免被同時出現的戰鬥提示擠掉。
UI.rewardToast = function (type, id) {
  const quest = type === 'quest';
  const it = quest ? D.QUEST_ITEMS[id] : G.J.legendItem([type, id]);
  if (!it) return;
  const picture = quest ? UI.qicon(id, 46) : {
    armor: gridPic, lance: lancePic, sword: swordPic,
    horse: id => img(A.horse(id, 0), 40),
    shield: id => img(A.mountGear('shield', id), 40),
  }[type](id);
  const title = t(quest ? '獲得任務道具「{n}」！' : '獲得傳說裝備：{n}！', { n: t(it.n) });
  const hint = t(quest ? '在 騎士 → 📦 任務道具 可以看到。' : '到騎士 → 裝備換上');
  const card = document.createElement('div');
  card.className = 'reward-toast' + (quest ? ' quest-reward' : '');
  card.innerHTML = `<span class="reward-picture" aria-hidden="true">${picture}</span><span class="reward-copy"><b>${esc(title)}</b><small>${esc(hint)}</small></span>`;
  $('#rewardToasts').appendChild(card);
  setTimeout(() => card.remove(), 4000);
};
// 第 73 輪：點任務道具 → 講解視窗
UI.questItemDetails = id => {
  const it = D.QUEST_ITEMS[id]; if (!it?.lore) return;
  const health = id === 'redJacket' && G.CB.player() ? G.CB.final(G.CB.player()) : null;
  const hp = health ? `<p class="dim small">${t('最大體力：{base} + {bonus} = {total}', { base: health.base.hp, bonus: health.f.hp - health.base.hp, total: health.f.hp })}</p>` : '';
  UI.modal(`<h2>${t(it.n)}</h2><div class="qlore"><div class="qbig">${UI.qicon(id, 108)}</div><p>${t(it.lore)}</p><small class="dim">${t(it.desc || '')}</small>${hp}</div>
    <div class="mbtns">${it.final ? G.FQ.button(id) : ''}<button class="btn gold" data-close>${t('好')}</button></div>`);
};
document.addEventListener('click', e => {
  const toggle = e.target.closest('[data-final-effect]');
  if (toggle) { G.FQ.toggle(toggle); return; }
  const b = e.target.closest('[data-qitem]'); if (!b) return;
  UI.questItemDetails(b.dataset.qitem);
});
// 許願井：每 D.WELL_CD 秒可以搜一次，搜到特殊貓狗（一小格，有特殊機制）
function wellModal(found) {
  const S = G.S, left = Math.ceil(((S.wellT || 0) - Date.now()) / 1000);
  let body;
  if (found) { const P = D.PETS[found]; body = `<div class="story talk">${img(A.pet(found, 0), 64)}<p><b>${t('撈到了「{n}」！', { n: t(P.n) })}</b><br>✨ ${t(D.MECH[P.special])}<br><small class="dim">${t(P.desc)}</small></p></div><p class="dim small">${t('特殊貓狗只有一小格，放進穿著的盔甲裡才有效；同一種機制重複放無效。')}</p>`; }
  else if (left > 0) body = `<p>${t('井裡暫時沒有動靜……{s} 秒後再來看看。', { s: left })}</p>`;
  else body = `<p>${t('廣場的老許願井，聽說偶爾會撈到很特別的貓狗。')}</p><div class="mbtns"><button class="btn gold big" data-well>⛲ ${t('搜尋')}</button></div>`;
  modal(`<h2>⛲ ${t('許願井')}</h2>${body}<div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div>`);
}
function searchWell() {
  const S = G.S; if ((S.wellT || 0) > Date.now()) { wellModal(); return; }
  const have = new Set(S.pets.map(p => D.PETS[p.sp] && D.PETS[p.sp].special).filter(Boolean));
  const ids = Object.keys(D.SPECIAL_PETS).filter(id => !D.PETS[id].tent), fresh = ids.filter(id => !have.has(D.PETS[id].special)), pool = fresh.length ? fresh : ids;
  const sp = pool[Math.floor(Math.random() * pool.length)];
  G.game.addPet(S, sp); S.wellT = Date.now() + D.WELL_CD * 1000; G.game.save(); UI.hud();
  wellModal(sp);
}
// 待售的房子
function houseModal() {
  const S = G.S, ok = S.gold >= D.HOUSE_PRICE;
  modal(`<h2>🏡 ${t('待售的房子')}</h2>
    <p>${t('村子東邊的小房子正在出售。買下來就是你和貓狗們的家：可以擺家具、佈置地板和牆壁，收集到的貓狗都會在家裡跑來跑去。')}</p>
    <p><b>💰 ${D.HOUSE_PRICE}</b>　<span class="dim">${t('現有')} 💰${S.gold}</span></p>
    <p class="dim small">${t('在黑暗森林打怪、比武都可以賺金幣。')}</p>
    <div class="mbtns"><button class="btn" data-close>${t('再想想')}</button><button class="btn gold" data-house ${ok ? '' : 'disabled'}>🏡 ${t('買下來！')}</button></div>`);
}
function buyHouse() {
  const S = G.S; if (S.house || S.gold < D.HOUSE_PRICE) return;
  S.gold -= D.HOUSE_PRICE; S.house = true;
  S.home.furn = D.HOME_START.map(([t_, x, y]) => ({ t: t_, x, y }));
  closeModal(); G.W.syncHouse(); G.W.relabel(); G.game.save(); UI.hud();
  UI.toast(t('買下了房子！這裡就是你們的家了'));
  G.HM.open();
}
function gridPic(id) {
  const g = D.ARMORS[id].grid, s = 6, c = A.cv(g[0].length * s + 2, g.length * s + 2), x = c.getContext('2d');
  const col = { o: '#e8d5b0', H: '#ffb3c6', A: '#ff9e80', C: '#90caf9', G: '#a5d6a7' };
  g.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch !== '.') { x.fillStyle = '#6d4c41'; x.fillRect(xx * s, yy * s, s + 2, s + 2); } }));
  g.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch !== '.') { x.fillStyle = col[ch]; x.fillRect(xx * s + 1, yy * s + 1, s, s); } }));
  return img(c, Math.min(64, c.height * 1.4));
}
function lancePic(id) {
  const c = A.cv(72, 22), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.translate(36, 11);
  g.rotate(-.17);
  const lance = A.mountGear('lance', id);
  const h = Math.round(68 * lance.height / lance.width);
  g.drawImage(lance, -34, -(h >> 1), 68, h);
  return img(c, 22);
}
function swordPic(id) {
  const c = A.cv(42, 29), g = c.getContext('2d');
  const sword = A.sword(id);
  g.imageSmoothingEnabled = false;
  g.translate(21, 14);
  g.rotate(-.42);
  g.drawImage(sword, -(sword.width >> 1), -7);
  return img(c, 34);
}
function smithHtml() {
  const S = G.S, tab = UI.tab.smith || 'armor';
  const tabs = `<div class="tabs">${[['armor', '🧥 ' + t('盔甲')], ['lance', '🔱 ' + t('長槍')], ['sword', '🗡 ' + t('劍')], ['shield', '🛡 ' + t('盾牌')]].map(([k, n]) => `<button class="btn sm ${tab === k ? 'on' : ''}" data-tab="smith:${k}">${n}</button>`).join('')}</div>`;
  let rows = '';
  if (tab === 'armor') rows = D.ARMOR_ORDER.map(id => { const a = D.ARMORS[id], cells = K.grid(id).total; return itemRow({ type: 'armor', id, name: t(a.n), desc: t(a.desc), stat: `${cells} ${t('格')}・🛡+${a.def} ❤+${a.hp}`, price: a.price, owned: S.armors.includes(id), on: S.armor === id, pic: gridPic(id) }); }).join('');
  if (tab === 'lance') rows = Object.entries(D.LANCES).map(([id, a]) => itemRow({ type: 'lance', id, name: t(a.n), desc: t(a.desc), stat: `${t('騎馬衝鋒')} ⚔+${a.atk}・⚡${t('攻速')} +${a.aspd || 0}%${gearX(a, 1)}`, price: a.price, owned: S.lances.includes(id), on: S.lance === id, pic: lancePic(id) })).join('');
  if (tab === 'sword') rows = Object.entries(D.SWORDS).map(([id, a]) => itemRow({ type: 'sword', id, name: t(a.n), desc: t(a.desc), stat: `⚔+${a.atk}${gearX(a)}`, price: a.price, owned: S.swords.includes(id), on: S.sword === id, pic: swordPic(id) })).join('');
  if (tab === 'shield') rows = Object.entries(D.SHIELDS).map(([id, a]) => itemRow({ type: 'shield', id, name: t(a.n), desc: t(a.desc), stat: `🛡+${a.def}${a.hp ? ` ❤+${a.hp}` : ''}・${t('格擋率')} ${a.blk}%${gearX(a)}`, price: a.price, owned: S.shields.includes(id), on: S.shield === id, pic: img(A.mountGear('shield', id), 40) })).join('');
  return `<p class="npc">🧔 ${t('鐵匠：「盔甲越大，能塞進去的貓狗就越多……我什麼都沒看到喔。」')}</p>${tabs}<div class="list">${rows}</div>`;
}
function stableHtml() {
  const S = G.S, shop = UI.tab.stable === 'shop';
  const horses = Object.entries(D.HORSES);
  const shown = shop ? horses.filter(([id]) => !S.horses.includes(id)) : horses.filter(([id]) => S.horses.includes(id)).slice(-9);
  const tabs = `<div class="tabs"><button class="btn sm ${shop ? '' : 'on'}" data-tab="stable:owned">${t('已獲得')}</button><button class="btn sm ${shop ? 'on' : ''}" data-tab="stable:shop">${t('購買馬匹')}</button></div>`;
  return `<p class="npc">👩‍🌾 ${t('馬廄老闆娘：「馬跑得越快，你平常走得越快，騎馬衝鋒也撞得越大力！」')}</p>${tabs}<div class="list">` +
    shown.map(([id, h]) => itemRow({ type: 'horse', id, name: t(h.n), desc: t(h.desc), stat: `🏃 ${t('走路速度')} +${h.move || 0}%${h.hp ? ' ❤+' + h.hp : ''}${gearX(h)}`, price: h.price, owned: S.horses.includes(id), on: S.horse === id, pic: img(A.horse(id, 0), 44) })).join('') + '</div>';
}
function ladder(mode) {
  const S = G.S, list = mode === 'joust' ? D.JOUST : D.DUEL, won = S.wins[mode];
  return list.map((o, i) => {
    const open = i === 0 || won.includes(i - 1), beat = won.includes(i);
    return `<div class="row ${beat ? 'on' : ''} ${open ? '' : 'locked'}"><div class="rank">${i + 1}</div><div class="rmain"><b>${open ? t(o.n) : '？？？'}</b>
      <span class="rst">${open ? `⚔${o.atk} 🛡${o.def} ❤${o.hp}` : t('打贏上一位才會出現')}</span>
      <small>💰${o.reward}${o.pet && !beat ? `　🐾 ${t('第一次打贏')}：${t(D.PETS[o.pet].n)}` : ''}${o.legend && !beat ? `　🏆 ${t(G.J.legendItem(o.legend).n)}` : ''}${beat ? '　✔ ' + t('已打贏') : ''}</small></div>
      <div class="rbtn">${open ? `<button class="btn sm gold" data-fight="${mode}:${i}">${t('挑戰')}</button>` : '🔒'}</div></div>`;
  }).join('');
}
function arenaHtml() {
  const S = G.S, st = K.stats(S), tab = UI.tab.arena || 'duel';
  const mine = tab === 'joust'
    ? `⚔${st.joustAtk}（${t('含長槍、馬速')}）🛡${st.def} ❤${st.hp}・${t(D.HORSES[S.horse].n)}（🏃+${st.move}%）・⚡+${st.aspd}%`
    : `⚔${st.atk} 🛡${st.def} ❤${st.hp} 💥${Math.round(st.crit)}%`;
  return `<p class="npc">📯 ${t('傳令官：「歡迎來到騎士比武大會！……這位騎士，你的盔甲剛剛是不是喵了一聲？」')}</p>
    <div class="tabs"><button class="btn sm ${tab === 'duel' ? 'on' : ''}" data-tab="arena:duel">⚔ ${t('劍術比武')}</button><button class="btn sm ${tab === 'joust' ? 'on' : ''}" data-tab="arena:joust">🐎 ${t('騎馬衝鋒（傳說裝備）')}</button></div>
    <div class="mine">${t('你的騎士')}：${mine}${st.fill < 1 ? `<br><span class="dim">${t('盔甲還沒塞滿（{p}%），到「騎士 → 配置盔甲」整理一下會更強。', { p: Math.round(st.fill * 100) })}</span>` : ''}</div>
    <p class="dim small">${tab === 'joust' ? t('三回合衝鋒，比誰剩下的體力比例多。第一次打贏每位騎士可以拿到「傳說裝備」！') : t('在競技場即時對打：雙方自動靠近開打，技能照「技能列」的順序自動施放。開打前可以調整要放哪些技能、順序。')}</p>
    <div class="list">${ladder(tab)}</div>`;
}
// 第 55 輪：批次勾選（一次鎖住／解鎖／刪除）；刪除會退罐罐（D.PET_REFUND）
UI.petSel = new Set();
function petsHtml() {
  const S = G.S, sel = UI.petSel;
  for (const u of [...sel]) if (!S.pets.some(p => p.u === u)) sel.delete(u);
  const chosen = S.pets.filter(p => sel.has(p.u)), delOk = chosen.filter(p => !p.lock), back = delOk.reduce((a, p) => a + D.PET_REFUND(p.sp), 0);
  return `<p class="dim small">${t('共 {n} 隻。按上面的「配置盔甲」把牠們塞進去；想要專屬的貓狗就去「浪浪動物之家」。', { n: S.pets.length })}</p>
    <div class="pbatch ${chosen.length ? 'float' : ''}"><label class="pchk"><input type="checkbox" data-pall ${chosen.length && chosen.length === S.pets.length ? 'checked' : ''}> ${t('全選')}</label>
      <span class="dim small">${t('已選 {n} 隻', { n: chosen.length })}</span>
      <button class="btn sm" data-pbatch="lock" ${chosen.length ? '' : 'disabled'}>🔒 ${t('鎖住')}</button><button class="btn sm" data-pbatch="unlock" ${chosen.length ? '' : 'disabled'}>🔓 ${t('解鎖')}</button>
      <button class="btn sm" data-pbatch="del" ${delOk.length ? '' : 'disabled'}>🗑 ${t('刪除')}${delOk.length ? ` 🥫+${back}` : ''}</button></div><div class="list">` +
    S.pets.slice().sort((a, b) => D.PET_ORDER.indexOf(a.sp) - D.PET_ORDER.indexOf(b.sp)).map(p => {
      const P = D.PETS[p.sp], inA = K.placed(S, S.armor, p.u);
      // 第 39 輪：鎖住（不能刪）／刪除（整理拼圖清單）
      return `<div class="row ${inA ? 'on' : ''} ${sel.has(p.u) ? 'pchosen' : ''}"><label class="pchk"><input type="checkbox" data-psel="${p.u}" ${sel.has(p.u) ? 'checked' : ''}></label>${img(A.pet(p.sp, 0), 40)}<div class="rmain"><b>${p.lock ? '🔒 ' : ''}${t(P.n)}</b><small>${UI.petDesc(P)}</small><span class="rst">⚔${P.atk} 🛡${P.def} ❤${P.hp}・${K.size(p.sp)}${t('格')}・${P.kind === 'cat' ? '🐱' : '🐶'}</span></div><div class="rbtn plk">${inA ? `<span class="tag">${t('在盔甲裡')}</span>` : ''}<button class="btn sm ${p.lock ? 'gold' : ''}" data-plock="${p.u}" title="${t(p.lock ? '解鎖' : '鎖住')}">${p.lock ? '🔒' : '🔓'}</button><button class="btn sm" data-pdel="${p.u}" ${p.lock ? 'disabled' : ''} title="${t('刪除')}">🗑<small>🥫${D.PET_REFUND(p.sp)}</small></button></div></div>`;
    }).join('') + '</div>';
}
// 刪除貓狗：從清單和每套盔甲拿掉，退罐罐
function delPets(list) {
  const S = G.S, us = new Set(list.map(p => p.u)); let back = 0;
  for (const p of list) back += D.PET_REFUND(p.sp);
  S.pets = S.pets.filter(x => !us.has(x.u));
  for (const a of Object.keys(S.packs || {})) S.packs[a] = S.packs[a].filter(x => !us.has(x.u));
  for (const u of us) UI.petSel.delete(u);
  S.cans += back; if (G.CB) G.CB.refresh();
  return back;
}
document.addEventListener('change', e => {
  const c = e.target.closest('[data-psel],[data-pall]'); if (!c) return;
  if (c.dataset.pall != null) { if (c.checked) for (const p of G.S.pets) UI.petSel.add(p.u); else UI.petSel.clear(); }
  else { const u = +c.dataset.psel; if (c.checked) UI.petSel.add(u); else UI.petSel.delete(u); }
  renderSheet();
});
document.addEventListener('click', e => {
  const bb = e.target.closest('[data-pbatch]');
  if (bb) {
    const S = G.S, list = S.pets.filter(p => UI.petSel.has(p.u)), k = bb.dataset.pbatch;
    if (k === 'lock' || k === 'unlock') { for (const p of list) p.lock = k === 'lock' ? 1 : 0; UI.toast(t(k === 'lock' ? '🔒 鎖住了 {n} 隻' : '🔓 解鎖了 {n} 隻', { n: list.length })); }
    if (k === 'del') {
      const ok = list.filter(p => !p.lock); if (!ok.length) return;
      const inA = ok.filter(p => Object.values(S.packs || {}).some(l => l.some(x => x.u === p.u))).length, back = ok.reduce((a, p) => a + D.PET_REFUND(p.sp), 0);
      if (!UI.confirm(t('確定要刪除 {n} 隻嗎？會退還 🥫{c}。', { n: ok.length, c: back }) + (inA ? '\n' + t('其中 {n} 隻在盔甲裡，會從盔甲拿出來。', { n: inA }) : '') + (list.length > ok.length ? '\n' + t('鎖住的 {n} 隻不會刪除。', { n: list.length - ok.length }) : ''), bb)) return;
      delPets(ok); UI.toast(t('刪除了 {n} 隻，🥫+{c}', { n: ok.length, c: back }));
    }
    G.game.save(); renderSheet(); UI.hud(); return;
  }
  const b = e.target.closest('[data-plock],[data-pdel]'); if (!b) return;
  const S = G.S, u = +(b.dataset.plock || b.dataset.pdel), p = S.pets.find(x => x.u === u); if (!p) return;
  if (b.dataset.plock) { p.lock = p.lock ? 0 : 1; UI.toast(p.lock ? t('🔒 鎖住了，不能刪除') : t('🔓 解鎖了')); }
  else {
    if (p.lock) return;
    const n = t(D.PETS[p.sp].n), inA = Object.values(S.packs || {}).some(list => list.some(x => x.u === u));
    const c = D.PET_REFUND(p.sp);
    if (!UI.confirm((inA ? t('「{n}」在盔甲裡，刪除後會從盔甲拿出來。確定要刪除嗎？', { n }) : t('確定要刪除「{n}」嗎？刪除後就不見了。', { n })) + '\n' + t('會退還 🥫{c}。', { c }), b)) return;
    delPets([p]);
    UI.toast(t('刪除了「{n}」', { n }) + ' 🥫+' + c);
  }
  G.game.save(); renderSheet(); UI.hud();
});

// 罐罐不夠：提示並打開兌換
function canShort(need) { UI.toast(t('罐罐不夠！需要 🥫{n}，現在有 🥫{h}', { n: need, h: G.S.cans })); exchangeModal(); }
// 金幣 ⇄ 罐罐 兌換（固定匯率，照天空裂洞）
function exchangeModal() {
  const S = G.S, R = D.CAN_RATE, M = G.game.exchangeMax;
  const pair = (dir, n) => dir === 'toCan' ? `💰${n * R} → 🥫${n}` : `🥫${n} → 💰${n * R}`;
  const quick = dir => [1, 10, 100].map(n => `<button class="btn sm" data-exdo="${dir}:${n}" ${M(dir) < n ? 'disabled' : ''}>${pair(dir, n)}</button>`).join('') + `<button class="btn sm gold" data-exdo="${dir}:max" ${M(dir) < 1 ? 'disabled' : ''}>${t('全部')}：${pair(dir, M(dir))}</button>`;
  modal(`<h2>⇄ ${t('金幣 ⇄ 罐罐 兌換')}</h2>
    <p class="dim small">${t('固定匯率：{r} 金幣 = 1 罐罐，兩個方向都一樣。來回換不會變多，也不會變少。', { r: R })}</p>
    <p><b>💰 ${S.gold}</b>　<b>🥫 ${S.cans}</b></p>
    <div class="exl">${t('金幣 → 罐罐（每 1 罐花 {r} 金幣）', { r: R })}</div><div class="exrow">${quick('toCan')}</div>
    <div class="exl">${t('罐罐 → 金幣（每 1 罐換 {r} 金幣）', { r: R })}</div><div class="exrow">${quick('toGold')}</div>
    <div class="exl">${t('自訂數量')}</div><div class="exrow"><input id="exN" type="number" min="1" step="1" value="1" style="width:80px"> 🥫
      <button class="btn sm" data-exdo="toCan:input">💰 → 🥫 ${t('買')}</button><button class="btn sm" data-exdo="toGold:input">🥫 → 💰 ${t('賣')}</button></div>
    <p class="dim small">🥫 ${t('罐罐用來收養路上的流浪貓狗、到浪浪動物之家認養。')}</p>
    <div class="mbtns"><button class="btn gold" data-close>${t('關閉')}</button></div>`);
}
UI.exchange = exchangeModal;
function exDo(spec) {
  const [dir, k] = spec.split(':'), n = k === 'max' ? G.game.exchangeMax(dir) : k === 'input' ? +($('#exN') || {}).value : +k;
  if (G.game.exchange(dir, n)) { UI.toast(dir === 'toCan' ? `💰${n * D.CAN_RATE} → 🥫${n}` : `🥫${n} → 💰${n * D.CAN_RATE}`); exchangeModal(); UI.hud(); if (UI.sheet) renderSheet(); }
  else UI.toast(dir === 'toCan' ? t('金幣不夠') : t('罐罐不夠'));
}

// ── 騎士面板：外觀（紙娃娃）、貓狗、裝備、比武設定；上面有「配置盔甲」「技能樹」 ──────
let kIconKey = '';
function knightIcon() {
  const look = K.look(G.S), key = JSON.stringify(look); if (key === kIconKey) return; kIconKey = key;
  const src = A.knight(look, 0, 'idle'), c = A.cv(20, 20), g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.drawImage(src, 4, 3 + src.height - 36, 20, 20, 0, 0, 20, 20);
  $('#btnKnight').innerHTML = `<img class="pxi" src="${c.toDataURL()}" alt="">`;
}
UI.openKnight = function (tab) { if (UI.petSel) UI.petSel.clear(); if (tab) UI.tab.knight = tab; (G.S.seen ||= {}).k = 1; UI.hud(); UI.openSheet('knight'); };
// 第 26 輪：詳細能力值（拼圖畫面、騎士面板共用）
const PSN = { rageAtk: '體力低於 50% 時攻擊 +{v}%', lowDr: '體力低於 {n}% 時受到傷害 -{v}%', nine: '九命：致命傷害時回復 {v}% 體力', risk: '受到傷害 +{v}%', critStack: '每次暴擊攻擊 +{v}%（最多 5 層）',
  critLeech: '暴擊時回復傷害的 {v}%', stopLoss: '停損護盾 {v}% 最大體力', healP: '受到的治療 +{v}%', summonP: '召喚物攻擊和體力 +{v}%', ooc: '脫離戰鬥每秒多回復 {v}%', castHeal: '放技能回復 {v}% 體力',
  frenzy: '每少 10% 體力攻速 +{v}%', summonLeech: '召喚物傷害的 {v}% 回到你身上', summonMax: '骷髏數量上限 +{v}', auraP: '靈氣效果 +{v}%', thornStun: '反彈時 {v}% 機率暈眩',
  rSword: '普攻變成遠程飛劍（{v}% 傷害）', circleR: '魔法陣範圍 +{v}%', skillDmg: '技能傷害 +{v}%', cdrP: '技能冷卻 -{v}%', girlRegen: '踩在魔法陣上每秒回復 {v}% 體力', girlFire: '踩在燃燒範圍裡傷害 +{v}%', girlBlk: '全體格擋 +{v}%', truth: '夥伴體力 +{v}%',
  campaign: '怪物優先打夥伴，夥伴防禦 +{v}%', campaignDodge: '夥伴閃避 +{v}%', mateDefP: '夥伴防禦 +{v}%', mateDodge: '夥伴閃避 +{v}%', mateBlk: '夥伴格擋 +{v}%', noSleep: '每種召喚物吸血 +{v}%', salvoR: '自動飛彈爆炸半徑 {v} 公尺', salvoCrit: '自動飛彈暴擊率 +{v}%', hedge: '沒暴擊就累積暴擊率 +{v}%', mateRev: '夥伴復活時間 -{v} 秒', blame: '受到的傷害 {v}% 由夥伴分攤', mateHp: '夥伴體力 +{v}%', otBoom: '夥伴倒下時爆炸 {v}%', mateDmg: '夥伴傷害 +{v}%' }; // 第 48 輪
// 第 47 輪：F＝CB.final(u)（戰鬥裡的最終數值）；有給就顯示最終值，括號是盔甲＋被動的基礎值
const finalGrid = (F, st) => {
  const f = F.f, b = F.base, row = (ic, n, v, bv) => `<div>${ic} ${t(n)}<b>${v}${bv != null && String(bv) !== String(v) ? ` <small class="sdb">(${bv})</small>` : ''}</b></div>`;
  const pc = (v, plus) => (v ? (plus && v > 0 ? '+' : '') + v + '%' : '—');
  return `<div class="sdet sd3">
    ${row('⚔', '攻擊', f.atk, b.atk)}${row('🛡', '防禦', f.def, b.def)}${row('❤', '體力', f.hp, b.hp)}
    ${row('⚡', '攻速', pc(f.aspd, 1), pc(b.aspd, 1))}${row('⏱', '攻擊間隔', f.gap + 's')}${f.move != null ? row('🏃', '走路速度', pc(f.move, 1)) : row('🛡', '受到傷害減免', pc(f.dr))}
    ${row('💥', '暴擊率', f.crit + '%', b.crit + '%')}${row('🔥', '暴擊傷害', f.critDmg + '%', b.critDmg + '%')}${row('💨', '閃避', f.dodge + '%', b.dodge + '%')}
    ${row('🔰', '格擋率', f.blk + '%', b.blk + '%')}${row('🌵', '反彈', pc(f.thorns), pc(b.thorns))}${row('🩸', '吸血', pc(f.leech), pc(b.leech))}
    ${row('💗', '回血', f.regen ? f.regen + '%/s' : '—', b.regen ? b.regen + '%/s' : '—')}${row('⏳', '技能冷卻', f.cdr ? '-' + f.cdr + '%' : '—', b.cdr ? '-' + b.cdr + '%' : '—')}${row('✨', '技能傷害', pc(f.skillDmg, 1))}
    ${f.regenHp ? row('🖨', '每秒回復', '+' + f.regenHp) : ''}${f.move != null && f.dr ? row('🛡', '受到傷害減免', pc(f.dr)) : ''}
    ${st ? row('🐎', '衝鋒攻擊', st.joustAtk) + row('🐾', '盔甲裡', t('{n} 隻', { n: st.count })) + row('🏆', '戰力', K.power(st)) : ''}</div>
    <p class="dim small">${t('顯示的是戰鬥中的最終數值（已算進靈氣、被動、夥伴、石魔人等加成），括號裡是盔甲＋自己被動的基礎值。')}${F.tmp || F.bad ? ' ' + t('目前身上有 {a} 個增益、{b} 個負面狀態，也算進去了。', { a: F.tmp, b: F.bad }) : ''}</p>
    ${F.team.length ? `<div class="sdx"><b>🌐 ${t('團隊／靈氣加成')}</b>${F.team.map(([ic, s_, v, n]) => `<span class="cdchip">${ic} ${t(s_, { v, n })}</span>`).join('')}</div>` : ''}`;
};
const psChips = ps => Object.entries(PSN).filter(([k]) => ps[k]).map(([k, s]) => `<span class="cdchip">${t(s, { v: r1(ps[k]), n: ps.lowThr || 40 })}</span>`);
UI.statsDetail = function (st, F) {
  const S = G.S, SK = G.SK, gap = D.ATK_GAP / Math.max(0.3, 1 + st.aspd / 100);
  const row = (ic, n, v) => `<div>${ic} ${t(n)}<b>${v}</b></div>`;
  const cdr = F ? F.f.cdr : st.cdr;
  const cds = SK.bar(S).filter(id => D.SKILLS[id].type === 'active').map(id => { const s = D.SKILLS[id]; return `<span class="cdchip">${G.skillIcon(s)} ${t(s.n)} <b>${r1(SK.cdv(id, SK.eff(S, id)) * (1 - cdr / 100))}s</b></span>`; });
  const auras = SK.activeAuras(S).map(id => `<span class="cdchip">${G.skillIcon(D.SKILLS[id])} ${t(D.SKILLS[id].n)}</span>`);
  const mechs = Object.keys(st.mech).filter(k => D.MECH[k]).map(k => `<span class="cdchip mech">✨ ${t(D.MECH[k])}</span>`);
  const extra = psChips(st.ps);
  return `${F ? finalGrid(F, st) : `<div class="sdet sd3">
    ${row('⚔', '攻擊', st.atk)}${row('🛡', '防禦', st.def)}${row('❤', '體力', st.hp)}
    ${row('⚡', '攻速', '+' + st.aspd + '%')}${row('⏱', '攻擊間隔', Math.round(gap * 100) / 100 + 's')}${row('🏃', '走路速度', '+' + (st.move || 0) + '%')}
    ${row('💥', '暴擊率', Math.round(st.crit) + '%')}${row('🔥', '暴擊傷害', Math.round(D.CRIT_MUL * 100 + st.critDmg) + '%')}${row('💨', '閃避', r1(st.dodge) + '%')}
    ${row('🔰', '格擋率', st.blk + '%')}${row('🌵', '反彈', st.thorns ? r1(st.thorns) + '%' : '—')}${row('🩸', '吸血', st.leech ? r1(st.leech) + '%' : '—')}
    ${row('💗', '回血', st.regen ? r1(st.regen) + '%/s' : '—')}${row('⏳', '技能冷卻', st.cdr ? '-' + st.cdr + '%' : '—')}${row('✨', '技能傷害', st.mech.skill ? '+30%' : '—')}
    ${row('🐎', '衝鋒攻擊', st.joustAtk)}${row('🐾', '盔甲裡', t('{n} 隻', { n: st.count }))}${row('🏆', '戰力', K.power(st))}</div>`}
    ${cds.length ? `<div class="sdx"><b>⏳ ${t('技能冷卻')}</b>${cds.join('')}</div>` : ''}
    ${auras.length ? `<div class="sdx"><b>🌸 ${t('開著的靈氣')}</b>${auras.join('')}</div>` : ''}
    ${mechs.length ? `<div class="sdx"><b>✨ ${t('特殊貓狗')}</b>${mechs.join('')}</div>` : ''}
    ${extra.length ? `<div class="sdx"><b>📜 ${t('被動加成')}</b>${extra.join('')}</div>` : ''}`;
};
// 第 164 輪：任務夥伴的詳細能力值
UI.unitDetail = u => (u ? finalGrid(G.CB.final(u), null) : '');
// 第 47 輪：夥伴的詳細能力值（冒險者公會 → 夥伴）
UI.mateDetail = function () {
  const u = G.CB.mate(); if (!u) return '';
  const F = G.CB.final(u), SK = G.SK, M = u.M;
  const cds = (G.GD ? G.GD.mateBar() : []).map(id => { const s = D.SKILLS[id]; return `<span class="cdchip">${G.skillIcon(s)} ${t(s.n)} <b>${r1(SK.cdv(id, SK.eff(M, id)) * (1 - F.f.cdr / 100))}s</b></span>`; });
  const auras = SK.auras(M).map(id => `<span class="cdchip">${G.skillIcon(D.SKILLS[id])} ${t(D.SKILLS[id].n)}</span>`);
  const extra = psChips(u.ps || {});
  return `${finalGrid(F, null)}
    ${cds.length ? `<div class="sdx"><b>⏳ ${t('技能冷卻')}</b>${cds.join('')}</div>` : ''}
    ${auras.length ? `<div class="sdx"><b>🌸 ${t('開著的靈氣')}</b>${auras.join('')}</div>` : ''}
    ${extra.length ? `<div class="sdx"><b>📜 ${t('被動加成')}</b>${extra.join('')}</div>` : ''}`;
};
// 這套盔甲加了什麼（拼圖畫面、記住的組合 👁）
UI.armorAdds = function (st) {
  const p = st.pets, sl = st.slot, sy = st.syn, f = v => (v ? '+' + Math.round(v) : '0'), mech = Object.keys(st.mech).filter(k => D.MECH[k]);
  return `<div class="aadd"><b>🧩 ${t('這套盔甲加了')}</b>
    <div>🐾 ${t('貓狗本身')}：⚔${f(p.atk)} 🛡${f(p.def)} ❤${f(p.hp)}</div>
    <div>🔲 ${t('格子加成')}：⚔${f(sl.atk)} 🛡${f(sl.def)} ❤${f(sl.hp)} ⚡${f(sl.aspd)}%</div>
    <div>💞 ${t(D.SYNERGY.cat.n)} ×${st.synList.cat}（❤${f(sy.hp)}）　${t(D.SYNERGY.dog.n)} ×${st.synList.dog}（🛡${f(sy.def)}）</div>
    <div>📦 ${t('塞滿加成')}：${st.fillName ? `${t(st.fillName)}（${t('全部 ×{m}', { m: (1 + st.fillBonus).toFixed(2) })}）` : t('沒有（塞到 75% 以上才有）')}</div>
    <div>🧥 ${t('盔甲本身')}：🛡+${st.armorDef} ❤+${st.armorHp}</div>
    ${mech.length ? `<div>✨ ${mech.map(k => t(D.MECH[k])).join('、')}</div>` : ''}</div>`;
};
function knightHtml() {
  const S = G.S, st = K.stats(S), np = UI.newPets(), seen = S.seen || {};
  // 第 66 輪：「技能列」分頁拿掉（技能樹裡有、自動施放在戰鬥技能列的 🤖），改成「任務道具」
  // Boss 卡固定放在騎士分頁的末尾。
  const tabs = [['look', '🎨 ' + t('外觀')], ['pets', '🐾 ' + t('貓狗')], ['gear', '⚔ ' + t('裝備')], ['items', '📦 ' + t('任務道具')], ['cards', `🃏 ${t('Boss 卡')} <small>${G.BC.list().length}/${Object.keys(D.CARDS).length}</small>`]];
  const views = { look: dollHtml, pets: petsHtml, gear: gearHtml, cards: () => G.BC.html(), items: itemsHtml }, tab = views[UI.tab.knight] ? UI.tab.knight : 'look';
  const body = views[tab]();
  return `<div class="kquick"><button class="btn gold ${seen.pack ? '' : 'blink'} ${np ? 'dot' : ''}" data-kgo="pack">🧩 ${t('配置盔甲')}<small>${np ? t('新貓狗 {n}', { n: np }) : Math.round(st.fill * 100) + '%'}</small></button><button class="btn ${S.sp ? 'gold dot' : ''}" data-kgo="tree">📜 ${t('技能樹')}<small>${S.sp ? t('技能點 {n}', { n: S.sp }) : 'Lv ' + S.lv}</small></button><button class="btn ${S.mate && S.mate.hired ? '' : 'gold'}" data-kgo="mate">🤝 ${t('夥伴')}<small>${esc(G.GD.mateTag())}</small></button></div>
    <div class="kst">${(F => `⚔${F.atk} 🛡${F.def} ❤${F.hp} ⚡+${F.aspd}% 💥${Math.round(F.crit)}%`)(G.CB && G.CB.player() ? G.CB.final(G.CB.player()).f : st)}　<button class="btn sm" data-kstat>📊 ${t('詳細能力值')}</button>　<span class="dim">${t('戰力')} ${K.power(st)}・${t('擊倒')} ${G.S.stats.kill || 0}・${t('救出')} 🐾${G.S.stats.rescue || 0}</span></div>
    <div class="tabs">${tabs.map(([k, n]) => `<button class="btn sm ${tab === k ? 'on' : ''} ${k === 'cards' && S.cardNew ? 'dot' : ''}" data-tab="knight:${k}">${n}</button>`).join('')}</div>${body}`;
}
// 裝備：只列已經擁有的，點了就換上
function gearHtml() {
  const S = G.S, sec = (title, rows) => `<div class="gsec"><b>${title}</b><div class="list">${rows}</div></div>`;
  const own = (type, tbl, list, stat, pic) => (type === 'armor' ? D.ARMOR_ORDER : Object.keys(tbl)).filter(id => list.includes(id)).map(id => itemRow({ type, id, name: t(tbl[id].n), desc: t(tbl[id].desc || ''), stat: stat(tbl[id], id), price: 0, owned: true, on: S[type] === id, pic: pic(id) })).join('');
  return `<p class="dim small">${t('這裡可以換上已經擁有的裝備；想買新的就去村子裡的「武器盔甲店」和「馬廄」。')}</p>` +
    sec('🧥 ' + t('盔甲'), own('armor', D.ARMORS, S.armors, (a, id) => `${K.grid(id).total} ${t('格')}・🛡+${a.def} ❤+${a.hp}`, id => gridPic(id))) +
    sec('🛡 ' + t('盾牌'), own('shield', D.SHIELDS, S.shields, a => `🛡+${a.def}${a.hp ? ` ❤+${a.hp}` : ''}・${t('格擋率')} ${a.blk}%${gearX(a)}`, id => img(A.mountGear('shield', id), 40))) +
    sec('🗡 ' + t('劍'), own('sword', D.SWORDS, S.swords, a => `⚔+${a.atk}${gearX(a)}`, swordPic)) +
    sec('🔱 ' + t('長槍'), own('lance', D.LANCES, S.lances, a => `${t('騎馬衝鋒')} ⚔+${a.atk}・⚡${t('攻速')} +${a.aspd || 0}%${gearX(a, 1)}`, id => lancePic(id))) +
    sec('🐴 ' + t('馬'), own('horse', D.HORSES, S.horses, h => `🏃 ${t('走路速度')} +${h.move || 0}%${h.hp ? ' ❤+' + h.hp : ''}${gearX(h)}`, id => img(A.horse(id, 0), 44)));
}
// ── 技能列：6 格（點格子 → 挑要放的技能；靈氣放進來就是開著）──────────
UI.slotSel = null;
// 第 24 輪：技能列可以直接拖：技能拖進格子＝裝備（或覆蓋）、格子拖到空白處＝拿掉、格子拖到格子＝交換
UI.barHtml = function () {
  const S = G.S, SK = G.SK, slots = SK.slots(S), live = SK.bar(S), sel = UI.slotSel;
  const cell = (id, i) => {
    const s = id && D.SKILLS[id], off = id && !live.includes(id);
    const tag = s && s.type === 'aura' ? `<em class="on">🌸 ${t('開著')}</em>` : s ? `<em>CD ${SK.cdv(id, SK.lv(S, id))}s</em>` : '';
    return `<button class="bslot ${sel === i ? 'sel' : ''} ${off ? 'off' : ''} ${s ? 't-' + s.tree : 'empty'}" data-bslot="${i}"><small>${i + 1}</small>${s ? `<span>${G.skillIcon(s)}</span><b>${t(s.n)}</b>${off ? `<em>💤 ${t('體系關閉中')}</em>` : tag}` : '<span class="plus">＋</span>'}</button>`;
  };
  const selBar = sel != null && slots[sel] ? `<div class="chips"><button class="btn sm" data-bclear>🗑 ${t('清空這格')}</button><button class="btn sm ghost" data-bslot="${sel}">${t('完成')}</button></div>` : '';
  return `<div class="bslots">${slots.map(cell).join('')}</div>${selBar}
    ${innerWidth <= 760 ? '' : `<small class="dim">${t('在技能樹把學會的技能直接拖進格子就是裝備（拖到有技能的格子會覆蓋）；把格子裡的技能拖到空白處就是拿掉，格子拖到格子是交換。靈氣放進技能列就會開著，放幾個都有效。')}</small>`}`;
};
// 第 123 輪：拖曳被動技能 → 跳出「被動 學了就有效」（騎士、鸚鵡螺各只跳 3 次）
let pasW = null;
UI.pasWatch = (e, key) => { if ((G.S.seen?.[key] || 0) < 3) pasW = { x: e.clientX, y: e.clientY, key }; };
addEventListener('pointermove', e => {
  if (!pasW || Math.hypot(e.clientX - pasW.x, e.clientY - pasW.y) < 8) return;
  const seen = (G.S.seen ||= {}), key = pasW.key; pasW = null;
  seen[key] = (seen[key] || 0) + 1; G.game.save();
  document.querySelector('.pas-tip')?.remove();
  const tip = Object.assign(document.createElement('div'), { className: 'pas-tip', innerHTML: `<b>「${t('被動')}」${t('學了就有效')}</b><small>${t('不用拖進技能列')}</small>` });
  tip.style.left = Math.min(innerWidth - 120, Math.max(120, e.clientX)) + 'px'; tip.style.top = Math.max(60, e.clientY - 20) + 'px';
  document.body.appendChild(tip); setTimeout(() => tip.remove(), 2400);
});
addEventListener('pointerup', () => { pasW = null; });
// 拖曳
let bdrag = null, bDragAt = 0;
document.addEventListener('pointerdown', e => {
  if (e.button === 2) return;
  const src = e.target.closest('[data-bslot],[data-bpick],.tnode[data-sk]'); if (!src || !G.S) return;
  let id = null, from = null;
  if (src.dataset.bslot != null) { from = +src.dataset.bslot; id = G.SK.slots(G.S)[from]; }
  else if (src.dataset.bpick) id = src.dataset.bpick;
  else { id = src.dataset.sk; if (!G.SK.slottable(id)) { if (D.SKILLS[id]?.type === 'passive') UI.pasWatch(e, 'pasTipK'); return; } if (!G.SK.eff(G.S, id)) return; }
  if (id) bdrag = { id, from, x: e.clientX, y: e.clientY, started: false };
}, true);
addEventListener('pointermove', e => {
  if (!bdrag) return;
  if (!bdrag.started) { if (Math.hypot(e.clientX - bdrag.x, e.clientY - bdrag.y) < 8) return; bdrag.started = true; const s = D.SKILLS[bdrag.id]; bdrag.el = Object.assign(document.createElement('div'), { className: 'bghost', textContent: s.icon + ' ' + t(s.n) }); document.body.appendChild(bdrag.el); }
  bdrag.el.style.left = e.clientX + 'px'; bdrag.el.style.top = e.clientY + 'px';
  document.querySelectorAll('.bslot.hov').forEach(x => x.classList.remove('hov'));
  const over = document.elementFromPoint(e.clientX, e.clientY); const sl = over && over.closest('.bslot'); if (sl) sl.classList.add('hov');
  bdrag.el.classList.toggle('del', !sl && bdrag.from != null);
});
addEventListener('pointerup', e => {
  const d = bdrag; bdrag = null; if (!d || !d.started) return;
  d.el.remove(); document.querySelectorAll('.bslot.hov').forEach(x => x.classList.remove('hov'));
  const S = G.S, over = document.elementFromPoint(e.clientX, e.clientY), sl = over && over.closest('.bslot');
  if (sl) {
    const i = +sl.dataset.bslot;
    if (d.from != null) { const b = G.SK.slots(S); [b[d.from], b[i]] = [b[i], b[d.from]]; S.bar = b; }
    else G.SK.setSlot(S, i, d.id);
  } else if (d.from != null) { G.SK.clearSlot(S, d.from); UI.toast(t('拿掉了「{n}」', { n: t(D.SKILLS[d.id].n) })); }
  bDragAt = Date.now(); UI.slotSel = null; UI.refreshBar();
});
addEventListener('pointercancel', () => { if (bdrag && bdrag.el) bdrag.el.remove(); bdrag = null; });
// 拖完放開時不要觸發點擊（例如技能樹的加點）
document.addEventListener('click', e => { if (Date.now() - bDragAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
UI.refreshBar = function () {
  G.game.save();
  if (G.TR.isOpen()) G.TR.render();
  if (UI.sheet) renderSheet();
  else if (UI._prep != null && !$('#modal').hidden) UI.duelPrep(UI._prep);
};
function barClick(d) {
  const S = G.S;
  if (d.bslot != null) {
    const i = +d.bslot, id = G.SK.slots(S)[i];
    if (id && UI._prep != null && !$('#modal').hidden) {
      const prep = UI._prep;
      UI._prep = null; UI.slotSel = null; closeModal();
      G.TR.open(id, () => UI.duelPrep(prep));
      return;
    }
    UI.slotSel = UI.slotSel === i ? null : i;
  }
  if (d.bpick) {
    if (UI.slotSel != null) G.SK.setSlot(S, UI.slotSel, d.bpick);
    else if (!G.SK.slots(S).includes(d.bpick) && G.SK.autoSlot(S, d.bpick) < 0) UI.toast(t('技能列 6 格都滿了：點上面的格子換掉一個'));
    UI.slotSel = null;
  }
  if (d.bclear != null && UI.slotSel != null) { G.SK.clearSlot(S, UI.slotSel); UI.slotSel = null; }
  UI.refreshBar();
}
// 第 66 輪：任務道具（S.qitems＝{ 道具 id: 數量 }，道具資料在 D.QUEST_ITEMS；之後做任務時加進去）
function itemsHtml() {
  if (G.QI) G.QI.clean(); // 第 136 輪
  const own = Object.entries(G.S.qitems || {}).filter(([id, n]) => n > 0 && D.QUEST_ITEMS[id]);
  if (!own.length) return `<div class="kitems empty"><div class="kiempty">📦</div><b>${t('還沒有任務道具')}</b><small class="dim">${t('接任務、打倒王或探索地圖拿到的特殊道具會放在這裡。')}</small></div>`;
  return `<div class="kitems">${own.map(([id, n]) => { const it = D.QUEST_ITEMS[id]; return `<div class="row qitem" data-qitem="${id}"><span class="emo">${UI.qicon(id, 40)}</span><div class="rmain"><b>${t(it.n)}${n > 1 ? ` ×${n}` : ''}</b><small>${t(it.desc || '')}</small></div>${it.final ? G.FQ.button(id) : it.lore ? `<span class="qmore">🔍</span>` : ''}</div>`; }).join('')}</div>`;
}
// 劍術比武開打前的技能列（第 66 輪拿掉騎士面板分頁時誤刪，第 81 輪補回）
function loadHtml() {
  const S = G.S;
  return `<div class="krow"><b>⚔ ${t('技能列（6 格）')}</b>${UI.barHtml()}<button class="btn sm gold" data-kgo="tree">📜 ${t('到技能樹拖技能進來')}</button></div>
    <div class="krow"><label class="chkrow"><input type="checkbox" data-ld="auto:" ${S.autoCast ? 'checked' : ''}> 🤖 ${t('在森林裡自動施放技能')}</label></div>`;
}
function loadSet(spec) {
  const S = G.S, [k] = spec.split(':');
  if (k === 'auto') S.autoCast = !S.autoCast;
  UI.refreshBar();
}
// 競技場比武前：調整技能列，再開打
UI.duelPrep = function (i) {
  const o = D.DUEL[i]; UI._prep = i;
  modal(`<h2>⚔ ${t('劍術比武')}：${t(o.n)}</h2><p class="dim small">⚔${o.atk} 🛡${o.def} ❤${o.hp}　${t('開打前可以調整要放哪些技能、順序')}</p>${loadHtml()}
    <div class="mbtns"><button class="btn" data-close>${t('取消')}</button><button class="btn gold big" data-duelgo="${i}">⚔ ${t('開打！')}</button></div>`);
};
UI.petDesc = P => P.special ? `✨ ${t(D.MECH[P.special])}（${t('放進盔甲才有效，同一種重複無效')}）` : P.custom ? `${t(D.BREEDS[P.kind][P.breed].n)}・${t(G.game.poseOf(P.pose).n)}` : t(P.desc);

// ── 浪浪動物之家（客製認養）─────────────────────────────────────────
UI.ad = { kind: 'cat', breed: 'mix', pose: 'sit', coat: '', pat: '', name: '', custom: false, mech: '', st: { atk: 0, def: 0, hp: 0 } };
function adOpt() { const a = UI.ad, B = D.BREEDS[a.kind][a.breed]; return { kind: a.kind, breed: a.breed, pose: a.pose, coat: a.coat || B.coat, pat: a.pat || B.pat, name: a.name, custom: a.custom, stats: a.custom ? a.st : null, mech: a.mech }; }
function previewPet(o, pose) {
  const id = '_pv_' + [o.kind, o.breed, pose || o.pose, o.coat, o.pat].join('_');
  if (!D.PETS[id]) D.PETS[id] = G.game.petDef(Object.assign({}, o, { pose: pose || o.pose, stats: null }));
  return id;
}
function shelterHtml() {
  const S = G.S, a = UI.ad, o = adOpt(), B = D.BREEDS[a.kind][a.breed], cells = G.game.poseCells(a.pose), cost = G.game.adoptCost(o);
  const [lo, hi] = G.game.statRange(cells), max = G.game.customMax(cells), used = a.st.atk + a.st.def + a.st.hp;
  const chip = (k, v, label, on) => `<button class="chip2 ${on ? 'on' : ''}" data-ad="${k}:${v}">${label}</button>`;
  const breeds = Object.entries(D.BREEDS[a.kind]).map(([id, b]) => chip('breed', id, `${t(b.n)}<small>🥫${Math.ceil(b.price / D.CAN_RATE)}</small>`, id === a.breed)).join('');
  const poses = D.POSES.map(p => { const pid = previewPet(o, p.id), n = G.game.poseCells(p.id); return `<button class="pchip ${p.id === a.pose ? 'on' : ''}" data-ad="pose:${p.id}">${img(A.pet(pid, 0), Math.min(44, 14 * p.shape.length))}<span>${t(p.n)}</span><small>${n}${t('格')}</small></button>`; }).join('');
  const coats = Object.entries(D.COATS).map(([id, c]) => `<button class="sw ${id === o.coat ? 'on' : ''}" data-ad="coat:${id}" title="${t(c.n)}" style="background:linear-gradient(135deg,${c.fur} 55%,${c.dark} 55%)"></button>`).join('');
  const pats = Object.entries(D.PATTERNS).map(([id, n]) => chip('pat', id, t(n), id === o.pat)).join('');
  const stepper = k => `<div class="stp"><span>${{ atk: '⚔', def: '🛡', hp: '❤' }[k]}</span><button class="btn sm" data-ad="st:${k}:-1" ${a.st[k] <= 0 ? 'disabled' : ''}>−</button><b>${a.st[k]}</b><button class="btn sm" data-ad="st:${k}:1" ${used >= max ? 'disabled' : ''}>＋</button></div>`;
  const pid = previewPet(o);
  return `<p class="npc">👩‍⚕️ ${t('志工：「每一隻都在等一個家……順便等一副盔甲。想要什麼樣的孩子？」')}</p>
  <div class="kadopt">
    <div class="kprev">${img(A.pet(pid, 0), 88)}<b>${esc(G.game.cleanName(a.name)) || t(B.n)}</b><small>${t(B.n)}・${t(G.game.poseOf(a.pose).n)}・${cells}${t('格')}</small></div>
    <div class="kform">
      <div class="krow"><b>1. ${t('貓還是狗')}</b><div class="chips">${chip('kind', 'cat', '🐱 ' + t('貓'), a.kind === 'cat')}${chip('kind', 'dog', '🐶 ' + t('狗'), a.kind === 'dog')}</div></div>
      <div class="krow"><b>2. ${t('品種')}</b><div class="chips">${breeds}</div></div>
      <div class="krow"><b>3. ${t('姿勢版型')}</b><div class="pchips">${poses}</div></div>
      <div class="krow"><b>4. ${t('毛色')}</b>（${t(D.COATS[o.coat].n)}）<div class="chips">${coats}</div><b>${t('花紋')}</b><div class="chips">${pats}</div></div>
      <div class="krow"><b>5. ${t('命名')}</b><input id="adName" maxlength="${D.NAME_MAX}" value="${esc(a.name)}" placeholder="${esc(t(B.n))}" autocomplete="off"></div>
      <div class="krow"><b>6. ${t('能力值')}</b><div class="chips">${chip('custom', '0', '🎲 ' + t('隨機（總和 {a}～{b}）', { a: lo, b: hi }), !a.custom)}${chip('custom', '1', '✍ ' + t('自訂（+🥫{n}）', { n: Math.ceil((D.CUSTOM_STAT_FEE + D.CUSTOM_STAT_CELL * cells) / D.CAN_RATE) }), a.custom)}</div>
        ${a.custom ? `<div class="stps">${['atk', 'def', 'hp'].map(stepper).join('')}</div><small class="dim">${t('可分配 {n} 點，剩 {r} 點', { n: max, r: max - used })}</small>` : ''}</div>
      <div class="krow"><b>7. ✨ ${t('訂製特效（很貴，+🥫{n}）', { n: Math.ceil(D.CUSTOM_MECH_FEE / D.CAN_RATE) })}</b><div class="chips">${chip('mech', '', t('不要'), !a.mech)}${Object.entries(D.MECH).map(([k, n]) => chip('mech', k, '✨ ' + t(n), a.mech === k)).join('')}</div>
        <small class="dim">${t('放進穿著的盔甲才有效，同一種重複無效')}</small></div>
      <div class="kgo"><span>${t('認養費')} <b>🥫${cost}</b>　<small class="dim">${t('現有')} 🥫${S.cans}</small> <button class="btn sm" data-exch>⇄ ${t('兌換')}</button></span>
        <button class="btn gold big" data-adgo>🐾 ${t('認養！')}</button></div>
    </div>
  </div>`;
}
function adSet(spec) {
  const a = UI.ad, [k, v, d] = spec.split(':');
  if (k === 'kind') { a.kind = v; a.breed = Object.keys(D.BREEDS[v])[0]; a.coat = ''; a.pat = ''; }
  if (k === 'breed') { a.breed = v; a.coat = ''; a.pat = ''; }
  if (k === 'pose') { a.pose = v; clampSt(); }
  if (k === 'coat') a.coat = v;
  if (k === 'mech') a.mech = v;
  if (k === 'pat') a.pat = v;
  if (k === 'custom') { a.custom = v === '1'; if (a.custom && !(a.st.atk + a.st.def + a.st.hp)) a.st = G.game.rollStats(a.kind, G.game.poseCells(a.pose)); }
  if (k === 'st') { const max = G.game.customMax(G.game.poseCells(a.pose)), used = a.st.atk + a.st.def + a.st.hp; if (+d > 0 && used < max) a.st[v]++; if (+d < 0 && a.st[v] > 0) a.st[v]--; }
  renderSheet();
}
function clampSt() { const a = UI.ad, max = G.game.customMax(G.game.poseCells(a.pose)); for (const k of ['hp', 'def', 'atk']) while (a.st.atk + a.st.def + a.st.hp > max && a.st[k] > 0) a.st[k]--; }
function adGo() {
  const o = adOpt(), p = G.game.adoptCustom(o);
  if (!p) { canShort(G.game.adoptCost(o)); return; }
  const P = D.PETS[p.sp];
  UI.toast(t('{n} 加入了隊伍！快去盔甲裡幫牠找個位置', { n: P.n }));
  UI.toast(`⚔${P.atk} 🛡${P.def} ❤${P.hp}`);
  UI.ad.name = ''; renderSheet(); UI.hud();
}

// ── 騎士外觀（紙娃娃）───────────────────────────────────────────────
function setDoll(k, v) { G.S.doll[k] = v; G.game.save(); renderSheet(); }
UI.hatChoices = function (wearer) {
  const S = G.S, equipped = S[wearer]?.hat || '';
  return [['',{n:'不戴'}],...Object.entries(D.HATS)].map(([id,h]) => {
    const owned = !id || S.hats.includes(id);
    const disabled = !owned && S.gold < h.price ? 'disabled' : '';
    return `<button class="chip2 ${equipped === id ? 'on' : ''} ${owned ? '' : 'buy'}" data-hat="${wearer}:${id}" ${disabled}>${t(h.n)}${owned ? '' : ' 💰'+h.price}</button>`;
  }).join('');
};
function dollHtml() {
  const S = G.S, dl = S.doll, look = K.look(S);
  const big = A.fighter(look, 'idle', null, 0);
  const sw = (k, list) => list.map(c => `<button class="sw ${dl[k] === c ? 'on' : ''}" data-doll="${k}:${c}" title="${c || t('原色')}" style="background:${c || 'repeating-linear-gradient(45deg,#ddd 0 4px,#fff 4px 8px)'}"></button>`).join('') + `<input type="color" data-dollpick="${k}" value="${dl[k] || '#c0c6cd'}">`;
  const logos = Object.entries(D.LOGOS).map(([id, n]) => `<button class="chip2 ${dl.logo === id ? 'on' : ''}" data-doll="logo:${id}">${t(n)}</button>`).join('');

  return `<p class="npc">🧵 ${t('裁縫：「顏色隨便換不用錢！頭飾要買，戴上去比武的時候特別帥。」')}</p>
  <div class="doll">
    <div class="dprev">${img(big, 130)}${img(A.fighter(look, "attack", null, 0), 70)}</div>
    <div class="kform">
      <div class="krow"><b>🛡 ${t('盔甲顏色')}</b><div class="chips">${sw('armor', D.ARMOR_COLORS)}</div></div>
      <div class="krow"><b>👕 ${t('身體顏色')}</b><div class="chips">${sw('tabard', D.DOLL_COLORS)}</div></div>
      <div class="krow"><b>🔰 ${t('胸口 logo')}</b><div class="chips">${logos}</div><div class="chips">${sw('logoCol', D.DOLL_COLORS)}</div></div>
      <div class="krow"><b>🦚 ${t('頭部毛飾顏色')}</b><div class="chips">${sw('plume', D.DOLL_COLORS)}</div></div>
      <div class="krow"><b>🧣 ${t('披風顏色')}</b><div class="chips">${sw('cape', D.DOLL_COLORS)}</div></div>
      <div class="krow"><b>👑 ${t('頭飾')}</b><div class="chips">${UI.hatChoices('doll')}</div></div>
      <div class="kgo"><button class="btn sm" data-dollreset>${t('恢復預設')}</button></div>
    </div>
  </div>`;
}
function buy(type, id) {
  const S = G.S, tbl = { armor: D.ARMORS, lance: D.LANCES, sword: D.SWORDS, horse: D.HORSES, shield: D.SHIELDS }[type], it = tbl[id];
  if (!it || it.pendingStory) return;
  if (S.gold < it.price) { UI.goldShort(it.price); return; }
  S.gold -= it.price; S[type + 's'].push(id); S[type] = id;
  UI.toast(t('買下了 {n}！', { n: t(it.n) }));
  if (type === 'horse') G.W.syncStable();
  if (type === 'armor') UI.toast(t('新盔甲是空的，記得點右上角的騎士 → 配置盔甲，把大家塞進去！'));
  G.game.save(); renderSheet(); UI.hud();
}

// ── 開場 ─────────────────────────────────────────────────────────────
function askName() {
  modal(`<h2>🐾 ${t('貓狗裝盔甲')}</h2><p>${t('幫你們的騎士取個名字吧！')}</p>
    <input id="nameIn" maxlength="12" placeholder="${t('例如：喵喵')}" autocomplete="off"><span class="dim">${t('爵士')}</span>
    <div class="mbtns"><button class="btn gold" data-name>${t('決定')}</button></div>`, true);
  const inp = $('#nameIn'); setTimeout(() => inp.focus(), 50);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) setName(); });
}
function setName() {
  const v = $('#nameIn').value.trim(); if (!v) { UI.toast(t('名字不能空白')); return; }
  G.S.name = v.slice(0, 12); G.game.save(); story(0);
}
function story(i) {
  const s = D.STORY[i];
  if (!s) { closeModal(); G.S.story = 1; G.S.strayT = 15; G.game.save(); UI.hud(); UI.toast(t(D.TIPS[0])); setTimeout(() => UI.toast(t('先點右上角的騎士頭像 → 配置盔甲，把大家塞進去吧！')), 1200); return; }
  modal(`<div class="story">${img(A.storyArt(s.pic, K.look(G.S)), 150)}<p>${t(s.t, { name: esc(G.S.name) })}</p></div><div class="mbtns"><button class="btn sm ghost" data-story="99">${t('跳過')}</button><button class="btn gold" data-story="${i + 1}">${i + 1 < D.STORY.length ? t('下一頁') : t('出發！')}</button></div>`, true);
}

// ── 設定 ─────────────────────────────────────────────────────────────
UI.settings = () => settings(); // 第 112 輪：深淵下潛的 ⚙ 也打開同一個設定
function settings() {
  const s = G.settings;
  modal(`<h2>⚙ ${t('設定')}</h2>
    <label class="srow">🌐 ${t('語言')} <select id="langSel">${G.LANGS.map(l => `<option value="${l.id}" ${l.id === G.lang ? 'selected' : ''}>${l.n}</option>`).join('')}</select></label>
    <label class="srow">🎵 ${t('背景音樂')} <input type="checkbox" id="bgmOn" ${s.bgmOn !== false ? 'checked' : ''}> <input type="range" id="bgmVol" min="0" max="100" value="${s.bgmVol}"></label>
    <label class="srow">🌦 ${t('天氣')} <select id="wxSel">${[['auto', '自動變化'], ['clear', '晴天'], ['rain', '下雨'], ['snow', '下雪'], ['petal', '飄花瓣']].map(([k, n]) => `<option value="${k}" ${k === (s.weather || 'auto') ? 'selected' : ''}>${t(n)}</option>`).join('')}</select></label>
    <label class="srow">💥 ${t('顯示傷害數字')} <input type="checkbox" id="dmgNum" ${s.dmgNum !== false ? 'checked' : ''}></label>
    <label class="srow">🟫 ${t('像素大小')} <select id="pixSel">${[1, 2, 3, 4].map(p => `<option value="${p}" ${p === (s.pix || 3) ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
    <div class="srow">💾 ${t('存檔')} <button class="btn sm" data-export>${t('匯出')}</button><button class="btn sm" data-import>${t('匯入')}</button></div>
    <textarea id="saveTxt" rows="3" placeholder="${t('匯出的存檔碼會出現在這裡；要匯入就貼上後按「匯入」')}"></textarea>
    <div class="srow">🔮 ${t('神秘模式')} <span class="inbtn"><input id="secret" placeholder="${t('輸入密碼')}" autocomplete="off"><button class="btn sm" data-secret>${t('確定')}</button></span></div>
    <div class="mbtns"><button class="btn sm ghost" data-reset>${t('重新開始')}</button><button class="btn sm" data-donate>☕ ${t('抖內作者')}</button><button class="btn gold" data-close>${t('關閉')}</button></div>${otherGames()}`, false, 'settings');
  $('#langSel').onchange = e => { G.settings.lang = e.target.value; G.game.saveSettings(); G.game.save(); location.reload(); };
  $('#bgmOn').onchange = e => { G.settings.bgmOn = e.target.checked; G.game.saveSettings(); };
  $('#bgmVol').oninput = e => { G.settings.bgmVol = +e.target.value; G.game.saveSettings(); };
  $('#wxSel').onchange = e => { G.settings.weather = e.target.value; G.game.saveSettings(); G.WX.set(e.target.value === 'auto' ? null : e.target.value); UI.hud(); };
  $('#dmgNum').onchange = e => { G.settings.dmgNum = e.target.checked; G.game.saveSettings(); };
  $('#pixSel').onchange = e => { G.settings.pix = +e.target.value; G.game.saveSettings(); G.W.setPix(G.settings.pix); };
}
const releasedGear = table => Object.keys(table).filter(id => !table[id].pendingStory);
function secret(code) {
  const S = G.S;
  if (code === D.SECRET_CODE) { S.gold += 9999; for (const sp of D.PET_ORDER) if (!S.pets.some(p => p.sp === sp)) G.game.addPet(S, sp); UI.toast(t('🔮 神秘力量：金幣 +9999、每種貓狗都來了！')); }
  else if (code === D.SECRET_LV) { for (let i = 0; i < 10 && S.lv < D.LV_MAX; i++) { S.lv++; S.sp += D.SP_PER_LV; } UI.toast(t('🔮 神秘力量：等級提升！')); }
  else if (code === D.SECRET_ALL) { S.armors = D.ARMOR_ORDER.slice(); S.lances = releasedGear(D.LANCES); S.swords = releasedGear(D.SWORDS); S.horses = releasedGear(D.HORSES); S.shields = releasedGear(D.SHIELDS); S.hats = Object.keys(D.HATS); S.sp += 999; G.W.syncStable(); UI.toast(t('🔮 神秘力量：全部商品＋技能點 999 都送你！')); }
  else if (code === D.SECRET_MAX) { // 第 60 輪：10250727
    for (const id of Object.keys(D.SKILLS)) S.skills[id] = D.SKILL_MAX;
    S.gold += 99999; S.cans += 99999;
    S.armors = D.ARMOR_ORDER.slice(); S.lances = releasedGear(D.LANCES); S.swords = releasedGear(D.SWORDS); S.horses = releasedGear(D.HORSES); S.shields = releasedGear(D.SHIELDS); S.hats = Object.keys(D.HATS); G.W.syncStable();
    S.house = true; S.wesUp = 1; (S.huang ||= { open: 0, sp: 0, hp: 0 }).open = 1; S.violaTp = 1; S.guildTp = 1; S.felyneGift = 1; S.jaktTp = 1;
    S.cards ||= {}; for (const id of Object.keys(D.CARDS)) S.cards[id] = { lv: D.CARD_MAX };
    G.W.syncHouse(); if (G.W.relabel) G.W.relabel(); if (G.CB) G.CB.refresh();
    UI.toast(t('🔮 神秘力量：技能全滿、💰＋🥫 99999、全部裝備、全部傳送點、Boss 卡全部強化滿！'));
  }
  else if (code === D.SECRET_RESET) { // 第 80 輪：3366 重置任務、NPC 對話、開場劇情、地點事件（裝備、貓狗、金幣、等級都留著）
    S.qs = {}; S.qitems = {}; S.finalEffects = {}; S.flags = {}; delete S.movingCity;
    G.CB.refresh();
    for (const k of ['felyneGift', 'jaktTp', 'violaTp', 'guildTp', 'wesUp']) delete S[k];
    if (S.huang) S.huang.open = 0;
    S.story = 0; S.seen = {};
    G.game.save(); closeModal(); UI.closeSheet(); UI.hud(); if (G.W.relabel) G.W.relabel();
    UI.toast(t('🔮 神秘力量：所有任務、NPC 對話、開場劇情、地點事件都重置了！'));
    setTimeout(() => story(0), 400);
    return;
  }
  else if (code === '7788') { // 第 117 輪：測試用：鸚鵡螺技能全滿、機殼99課能力值升級全部歸零
    if (!G.AD) return;
    G.AD.maxSkills().then(() => UI.toast(t('🔮 神秘力量：鸚鵡螺技能全部點滿！機殼99課的能力值升級全部歸零了'))).catch(e => console.error(e));
    return;
  }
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
  document.title = t('貓狗裝盔甲');
  const splashTitle = $('#splashTitle b');
  if (splashTitle) splashTitle.textContent = document.title;
  $('#pname').title = t('支持作者');
  $('#gold').title = t('金幣 ⇄ 罐罐');
  $('#btnKnight').title = t('騎士');
  $('#btnSet').title = t('設定');
  G.PK.bind(); G.TR.bind();
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-kstat],[data-egg],[data-well],[data-bslot],[data-bpick],[data-bclear],[data-house],[data-duelgo],[data-ad],[data-adgo],[data-doll],[data-hat],[data-dollreset],[data-exch],[data-exdo],[data-kgo],[data-ld],[data-close],[data-closesheet],[data-enter],[data-adopt],[data-tab],[data-buy],[data-equip],[data-skin],[data-fight],[data-name],[data-story],[data-export],[data-import],[data-secret],[data-reset],[data-donate]');
    if (!b) return;
    const d = b.dataset;
    if (d.bslot != null || d.bpick || d.bclear != null) { barClick(d); return; }
    if (d.house != null) buyHouse();
    if (d.well != null) searchWell();
    if (d.egg != null) eggTalk();
    if (d.kstat != null) modal(`<h2>📊 ${t('詳細能力值')}</h2>${UI.statsDetail(K.stats(G.S), G.CB && G.CB.player() ? G.CB.final(G.CB.player()) : null)}<div class="mbtns"><button class="btn gold" data-close>${t('關閉')}</button></div>`);
    if (d.duelgo != null) { closeModal(); UI._prep = null; UI.closeSheet(); G.CB.startDuel(+d.duelgo); return; }
    if (d.ad) adSet(d.ad);
    if (d.adgo != null) adGo();
    if (d.exch != null) exchangeModal();
    if (d.exdo) exDo(d.exdo);
    if (d.ld) loadSet(d.ld);
    if (d.kgo) { if (!$('#modal').hidden) { closeModal(); UI._prep = null; } if (d.kgo === 'cards') { UI.tab.knight = 'cards'; UI.openSheet('knight'); return; } if (d.kgo === 'mate') { UI.openSheet('mate'); return; } UI.closeSheet(); UI.kback = true; if (d.kgo === 'pack') G.PK.open(); else G.TR.open(); }
    if (d.doll != null) { const i = d.doll.indexOf(':'); setDoll(d.doll.slice(0, i), d.doll.slice(i + 1)); }
    if (d.hat != null) {
      const S = G.S, [wearer,id] = d.hat.split(':'), h = D.HATS[id];
      if ((wearer !== 'doll' && (wearer !== 'mate' || !S.mate?.hired)) || (id && !h)) return;
      if (h && !S.hats.includes(id)) {
        if (S.gold < h.price) { UI.goldShort(h.price); return; }
        S.gold -= h.price; S.hats.push(id); UI.toast(t('買下了 {n}！', { n: t(h.n) }));
      }
      S[wearer].hat = id;
      G.game.save(); renderSheet(); UI.hud();
    }
    if (d.dollreset != null) { G.S.doll = Object.assign({}, D.DOLL_DEFAULT, { hat: G.S.doll.hat }); G.game.save(); renderSheet(); }
    if (d.close != null) closeModal();
    if (d.closesheet != null) UI.closeSheet();
    if (d.enter) UI.enter(d.enter);
    if (d.adopt != null) act();
    if (d.tab) { const [s, k] = d.tab.split(':'); if (UI.tab[s] !== k) UI.petSel.clear(); UI.tab[s] = k; renderSheet(); } // 第 56 輪：換分頁也清空勾選
    if (d.buy) { const [ty, id] = d.buy.split(':'); buy(ty, id); }
    if (d.skin) { const [ty, id] = d.skin.split(':'), sk = (G.S.skin ||= {}); if (id === G.S[ty]) delete sk[ty]; else sk[ty] = id; G.game.save(); renderSheet(); UI.hud(); if (G.W.refreshLook) G.W.refreshLook(); UI.toast(t('外觀換成「{n}」（能力值不變）', { n: t(({ sword: D.SWORDS, shield: D.SHIELDS, lance: D.LANCES, horse: D.HORSES }[ty][id] || {}).n || id) })); return; }
    if (d.equip) { const [ty, id] = d.equip.split(':'); G.S[ty] = id; G.game.save(); renderSheet(); UI.hud(); if (ty === 'armor' && !K.pack(G.S).length) UI.toast(t('這套盔甲還是空的喔')); }
    if (d.fight) { const [m, i] = d.fight.split(':'); if (m === 'duel') { UI.closeSheet(); UI.duelPrep(+i); } else if (G.J.start(m, +i)) UI.closeSheet(); else renderSheet(); }
    if (d.name != null) setName();
    if (d.story) story(+d.story);
    if (d.export != null) { $('#saveTxt').value = G.game.exportCode(); $('#saveTxt').select(); UI.toast(t('已匯出，複製起來保存')); }
    if (d.import != null) { try { G.game.importCode($('#saveTxt').value); location.reload(); } catch (x) { UI.toast(t('存檔碼不正確')); } }
    if (d.secret != null) secret($('#secret').value.trim());
    if (d.reset != null) { if (UI.confirm(t('確定要刪除存檔、從頭開始嗎？'), b)) { G.game.locked = true; localStorage.removeItem(D.SAVE_KEY); location.reload(); } }
    if (d.donate != null) donate();
  });
  $('#pname').onclick = donate;
  $('#btnKnight').onclick = () => { if (!UI.busy()) UI.openKnight(); };
  $('#gold').onclick = () => { if (!G.J.active()) exchangeModal(); };
  $('#btnMap').onclick = () => { if (!UI.busy()) G.MM.open(); };
  $('#btnSet').onclick = () => settings();
  $('#modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal' && !UI.lock) closeModal(); });
  addEventListener('keydown', e => {
    if (e.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])') ||
        e.isComposing || e.keyCode === 229 || G.J.active()) return;
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key.toLowerCase() === 'i' && !UI.busy()) {
        e.preventDefault(); UI.openKnight(); return;
      }
      if (e.key.toLowerCase() === 'm') { e.preventDefault(); G.MM.toggle(); return; }
      if ((e.key === '~' || e.key === '`' || e.code === 'Backquote') && !UI.lock && !UI.asking()) {
        e.preventDefault();
        if (UI.modalOpen('settings')) closeModal();
        else { G.MM.close(); settings(); }
        return;
      }
    }
    if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && !UI.busy()) act();
    if ((e.key === 'k' || e.key === 'K') && !UI.busy()) G.TR.open();
    if ((e.key === 'c' || e.key === 'C') && !UI.busy()) UI.openKnight('look');
    if ((e.key === 'p' || e.key === 'P') && !UI.busy()) G.PK.open();
    if (e.key === 'Escape') { if (!$('#modal').hidden && !UI.lock) closeModal(); else if (!$('#sheet').hidden) UI.closeSheet(); }
  });
  UI.hud();
  if (!G.S.name) askName(); else if (!G.S.story) story(0);
  else { setTimeout(() => G.HM.offline(), 600); if (G.FR && G.FR.pending) setTimeout(G.FR.pending, 1500); } // 第 82 輪：補發沒拿到的任務道具（離線收益視窗先跳）
  if (G.S._refund) { const n = G.S._refund; delete G.S._refund; setTimeout(() => UI.toast(t('六大技能體系全部翻新了！退還了 {n} 點技能點，到 📜 技能樹重新點吧！', { n })), 800); }
};
})();
