// 第 37 輪：新地圖的 NPC（G.FR）
//   皮衣老黃（城市遺跡右上角）：問你要不要 GPU → 你只要罐罐 → 開神秘商店（技能點、夥伴體力最多 +200%），之後可以傳送過來
//   愛嚕嚕貓與獵人（火山地帶）：台詞跟《死前去一趟馬爾地夫》一樣，聊完送一隻有特殊能力的貓
//   星際快遞船長（第 38 輪改名，原本叫薇歐拉）＋V（陸生珊瑚礁）：聊完送罐罐、開傳送點
window.G = window.G || {};
(function () {
const D = G.D, A = G.A, t = (s, p) => G.t(s, p), FR = G.FR = {};
const img = (c, h) => `<img class="pxi" src="${c.toDataURL()}" style="height:${h}px" alt="">`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const done = () => { G.game.save(); G.UI.hud(); };
const hu = () => {
  const H = (G.S.huang ||= { open: 0, sp: 0, hp: 0 });
  if (H.rv) { // 第 38 輪拿掉「夥伴回來的時間」：照原價退錢
    let back = 0; for (let l = 0; l < H.rv; l++) back += D.HUANG.rvOld(l);
    G.S.gold += back; H.rv = 0; G.UI.toast(t('皮衣老黃：「回來時間」這項商品下架了，退你 💰{n}', { n: back }));
  }
  return H;
};

FR.enter = function (k) {
  if (k === 'huang') { huang(); return true; }
  if (k === 'felyne' || k === 'hunter') { talk('felyne', 0); return true; }
  if (k === 'viola' || k === 'vgirl') { talk('viola', 0); return true; }
  if (k === 'jakt') { talk('jakt', 0); return true; }
  if (k === 'kali') { kali(); return true; }
  return false;
};

// ── 皮衣老黃 ─────────────────────────────────────────────────────────
function huang(ans) {
  const H = hu(), pic = img(A.npc('huang', 0), 60);
  if (!H.open) {
    const reply = ans === 'gpu' ? `<p class="dim">「${t('嗯……可是你的盔甲裡面只有貓狗，沒有插槽啊。你要插在哪裡？貓的屁股嗎？')}」</p>` : '';
    G.UI.modal(`<div class="story talk">${pic}<p><b>🧥 ${t('皮衣老黃')}</b><br>「${t(D.HUANG_ASK)}」</p></div>${reply}
      <div class="mbtns"><button class="btn" data-fr="gpu">🖥 ${t('我要 GPU！')}</button><button class="btn gold" data-fr="cans">🥫 ${t('我只要罐罐')}</button></div>`);
    return;
  }
  shop(ans === 'cans' ? t('……罐罐？哈哈哈！你是第一個不要 GPU 的人。好，我喜歡你。我的秘密商店開給你，以後打開地圖點 🧥 就能直接傳送過來。') : t(D.HUANG_LINES[Math.floor(Math.random() * D.HUANG_LINES.length)]));
}
function shop(line) {
  const S = G.S, H = hu(), HP = D.HUANG.hp;
  const row = (icon, name, now, cost, key, max) => `<div class="hrow"><span class="emo">${icon}</span><div class="rmain"><b>${name}</b><small>${now}</small></div>
    ${max ? `<button class="btn sm" disabled>${t('已經滿級')}</button>` : `<button class="btn sm gold" data-fr="buy:${key}" ${S.gold < cost ? 'disabled' : ''}>💰${cost}</button>`}</div>`;
  G.UI.modal(`<div class="story talk">${img(A.npc('huang', 0), 60)}<p><b>🧥 ${t('皮衣老黃的神秘商店')}</b><br>「${line}」</p></div>
    <div class="hshop">
      ${row('📜', t('額外技能點 +1'), t('已經買了 {n} 點', { n: H.sp }), D.HUANG.sp, 'sp', false)}
      ${row('❤', t('夥伴體力 +{v}%', { v: HP.v }), t('目前 +{n}%（Lv {l}/{m}）', { n: H.hp * HP.v, l: H.hp, m: HP.max }), HP.cost(H.hp), 'hp', H.hp >= HP.max)}
    </div>
    <p class="dim small">💰 ${S.gold}</p>
    <div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button></div>`);
}
function buy(k) {
  const S = G.S, H = hu();
  if (k === 'sp') { if (S.gold < D.HUANG.sp) return; S.gold -= D.HUANG.sp; S.sp++; H.sp++; G.UI.toast(t('技能點 +{n}', { n: 1 })); }
  else { const C = D.HUANG[k], cost = C.cost(H[k]); if (H[k] >= C.max || S.gold < cost) return; S.gold -= cost; H[k]++; if (G.CB) G.CB.refresh(); }
  done(); shop(t('買越多、省越多。'));
}

// ── 對話（兩個人輪流講；講完送東西）────────────────────────────────────
const TALK = {
  felyne: { L: () => D.FELYNE_TALK, who: { '愛嚕嚕貓': 'felyne', '獵人': 'hunter' }, icon: { '愛嚕嚕貓': '🐱', '獵人': '🗡' }, flag: 'felyneGift', end: '謝謝你們' },
  jakt: { L: () => D.JAKT_TALK.map(l => ['惡魔獵人傑克特', l]), who: { '惡魔獵人傑克特': 'jakt' }, icon: { '惡魔獵人傑克特': '⚔' }, flag: 'jaktTp', end: '一起狩獵吧' },
  pig: { L: () => D.PIG_TALK, who: { '愛嚕嚕貓': 'felyne', '獵人': 'hunter' }, icon: { '愛嚕嚕貓': '🐱', '獵人': '🗡' }, flag: '_pig', end: '包在我身上' },
  pigThx: { L: () => D.PIG_THANKS, who: { '愛嚕嚕貓': 'felyne', '獵人': 'hunter' }, icon: { '愛嚕嚕貓': '🐱', '獵人': '🗡' }, flag: '_pigThx', end: '謝謝你們' },
  kali: { L: () => [...D.KALI_TALK.map(l => ['卡莉', l]), ...(G.S.jaktTp ? [['卡莉', D.KALI_JAKT]] : [])], who: { '卡莉': 'kali' }, icon: { '卡莉': '🗡' }, flag: '_kali', end: '交給我們' },
  kaliThx: { L: () => D.KALI_THANKS.map(l => ['卡莉', l]), who: { '卡莉': 'kali' }, icon: { '卡莉': '🗡' }, flag: '_kaliThx', end: '謝謝妳' },
  vcargo: { L: () => D.VIOLA_CARGO, who: { '星際快遞船長': 'viola', 'V': 'vgirl' }, icon: { '星際快遞船長': '🚀', 'V': '💾' }, flag: '_vcargo', end: '收下鑰匙' },
  viola: { L: () => D.VIOLA_TALK, who: { '星際快遞船長': 'viola', 'V': 'vgirl' }, icon: { '星際快遞船長': '🚀', 'V': '💾' }, flag: 'violaTp', end: '簽收！' },
};
function talk(k, i, force) {
  const T_ = TALK[k], S = G.S, L = T_.L();
  if (S[T_.flag] && i === 0 && !force) { again(k); return; }
  const [who, line] = L[i], last = i >= L.length - 1;
  G.UI.modal(`<div class="story talk">${img(A.npc(T_.who[who], 0), 60)}<p><b>${T_.icon[who]} ${t(who)}</b>　<small class="dim">${i + 1}/${L.length}</small><br>「${esc(t(line))}」</p></div>
    <div class="mbtns">${last ? `<button class="btn gold" data-fr="end:${k}">${t(T_.end)}</button>` : `<button class="btn" data-close>${t('掰掰')}</button><button class="btn gold" data-fr="next:${k}:${i + 1}">${t('下一句 ▶')}</button>`}</div>`);
}
// 聊完了：送東西
function finish(k) {
  const S = G.S;
  if (k === 'felyne') {
    if (S.felyneGift) { G.UI.closeModal(); return; }
    const cats = Object.keys(D.SPECIAL_PETS).filter(id => D.PETS[id].kind === 'cat' && !D.PETS[id].tent);
    const have = new Set((S.pets || []).map(p => p.sp)), pool = cats.filter(id => !have.has(id));
    const sp = (pool.length ? pool : cats)[Math.floor(Math.random() * (pool.length || cats.length))];
    S.felyneGift = sp; G.game.addPet(S, sp); done();
    G.UI.modal(`<h2>🐱 ${t('愛嚕嚕貓的禮物')}</h2><div class="story talk">${img(A.pet(sp, 0), 64)}<p>「${t('這隻小傢伙一直跟著我們，可是牠比較想當騎士喵。帶牠走吧喵！')}」<br><b>🐾 ${t('獲得 {n}！', { n: t(D.PETS[sp].n) })}</b><br>✨ ${t(D.MECH[D.PETS[sp].special])}<br>🐱 ${t('開啟傳送點：以後打開地圖點 🐱 就能直接回到愛嚕嚕貓這裡。')}</p></div>
      <div class="mbtns"><button class="btn gold" data-close>${t('謝謝你們')}</button></div>`);
  }
  // 第 73 輪：任務劇情
  const Q = (S.qs ||= {}), K = Q.kill || {};
  if (k === 'pig') { Q.pig = 1; done(); G.UI.closeModal(); G.UI.toast('🐷 ' + t('委託：從黑龍手上搶回火山豬')); return; }
  if (k === 'kali') { Q.kali = 1; done(); G.UI.closeModal(); G.UI.toast('🗡 ' + t('委託：找到白龍王的實驗室，打倒牠')); return; }
  if (k === 'pigThx') { if (Q.hunterProof) { G.UI.closeModal(); return; } Q.hunterProof = 1; giveItem('hunterProof', 'hunter', t('愛嚕嚕貓和獵人的謝禮')); return; }
  if (k === 'kaliThx') { if (Q.dogMedal) { G.UI.closeModal(); return; } Q.dogMedal = 1; giveItem('dogMedal', 'kali', t('卡莉的謝禮')); return; }
  if (k === 'vcargo') { if (Q.nautKey) { G.UI.closeModal(); return; } Q.nautKey = 1; giveItem('nautKey', 'viola', t('星際快遞的謝禮')); return; }
  if (k === 'jakt') { // 第 72 輪：送任務道具「貓學派項鏈」＋開傳送點
    if (S.jaktTp) { G.UI.closeModal(); return; }
    S.jaktTp = 1; const Q = (S.qitems ||= {}), newItem = !Q.catMedal;
    Q.catMedal = Math.max(1, Q.catMedal || 0); done();
    if (newItem) G.UI.rewardToast('quest', 'catMedal');
    const it = D.QUEST_ITEMS.catMedal;
    G.UI.modal(`<h2>⚔ ${t('惡魔獵人的約定')}</h2><div class="story talk">${img(A.npc('jakt', 0), 64)}<p>「${t('以後有機會，我們一起去狩獵妖怪。')}」<br><b>${t('獲得任務道具「{n}」！', { n: t(it.n) })}</b><br>${G.UI.qicon('catMedal', 56)}<br><small class="dim">${t('在 騎士 → 📦 任務道具 可以看到。')}</small><br>⚔ ${t('開啟傳送點：以後打開地圖點 ⚔ 就能直接回到傑克特這裡。')}</p></div>
      <div class="mbtns"><button class="btn gold" data-close>${t('一起狩獵吧')}</button></div>`);
  }
  if (k === 'viola') {
    if (S.violaTp) { G.UI.closeModal(); return; }
    S.violaTp = 1; S.cans += D.VIOLA_CANS; done();
    G.UI.modal(`<h2>📦 ${t('星際快遞送達！')}</h2><div class="story talk">${img(A.npc('viola', 0), 60)}${img(A.npc('vgirl', 0), 60)}<p><b>🥫 +${D.VIOLA_CANS}</b><br>🚀 ${t('開啟傳送點：以後打開地圖點 🚀 就能直接飛到星際快遞船長這裡。')}</p></div>
      <div class="mbtns"><button class="btn gold" data-close>${t('太棒了')}</button></div>`);
  }
}
// 第 73 輪：送任務道具
function giveItem(id, who, title) {
  if (G.QI.traded(id)) { G.UI.closeModal(); return; } // 第 136 輪：已經換成別的道具了，不再發
  const S = G.S, it = D.QUEST_ITEMS[id], Qi = (S.qitems ||= {}), newItem = !Qi[id];
  Qi[id] = Math.max(1, Qi[id] || 0); done();
  if (newItem) G.UI.rewardToast('quest', id);
  G.UI.modal(`<h2>${title}</h2><div class="story talk">${who ? img(A.npc(who, 0), 64) : ''}<div class="qgift">${G.UI.qicon(id, 72)}</div><p><b>${t('獲得任務道具「{n}」！', { n: t(it.n) })}</b><br>${t(it.desc)}<br><small class="dim">${t('在 騎士 → 📦 任務道具 可以看到，點道具看說明。')}</small></p></div>
    <div class="mbtns"><button class="btn gold" data-close>${t('太棒了')}</button></div>`);
}
// 第 74 輪：任務 Boss 第一次倒下時的劇情（combat.js reward 呼叫）
// 第 82 輪：有沒有拿到晶片看道具本身（以前先記 Q.chip 再跳視窗，視窗被點外面關掉就永遠拿不到）；視窗鎖住不能點外面關
const hasChip = () => !!(G.S.qitems || {}).tsmcChip;
function chipModal() {
  if (hasChip()) return;
  const L = D.BKNIGHT_CHIP;
  G.UI.modal(`<h2>🛡 ${t('黑騎士')}</h2><div class="story"><p>${L.map(l => t(l)).join('<br>')}</p></div>
    <div class="mbtns"><button class="btn gold" data-fr="chip">🔧 ${t('把晶片拔下來')}</button></div>`, true);
}
FR.questKill = function (id) {
  if (id === 'bknight' && !hasChip()) setTimeout(chipModal, 900);
};
// 進遊戲時補發：打倒過黑騎士但沒拿到晶片（舊存檔、視窗被關掉）
FR.pending = function () {
  const K = ((G.S.qs || {}).kill) || {}, chip = () => K.bknight && !hasChip(), cup = () => cupMissing().length;
  if (!chip() && !cup()) return;
  const tryShow = (n) => {                                        // 等其他視窗關掉再跳
    if (!chip() && !cup()) return;
    if (G.UI.busy()) { if (n < 60) setTimeout(() => tryShow(n + 1), 2000); return; }
    if (chip()) chipModal(); else FR.cupCheck();
    setTimeout(() => tryShow(n + 1), 2000);                        // 晶片拿完接著補獎盃
  };
  tryShow(0);
};
// 第 82 輪：比武 8 位都贏過、但沒有獎盃（3366 重置後、或第 79 輪前就全破）→ 直接補發，不用再贏一場
const CUPS = { duel: 'duelCup', joust: 'joustCup' };
const CUP_REWARDS = { duelCup: 'dragonFlute', joustCup: 'redJacket' };
const cupClaimed = id => !!(G.S.qitems?.[id] || G.S.qitems?.[CUP_REWARDS[id]]);
const cupMissing = () => Object.keys(CUPS).filter(m => { const list = (G.S.wins || {})[m] || []; return !cupClaimed(CUPS[m]) && D[m === 'joust' ? 'JOUST' : 'DUEL'].every((_, i) => list.includes(i)); });
FR.cupCheck = function () {
  const m = cupMissing()[0]; if (!m) return false;
  giveItem(CUPS[m], null, '🏆 ' + t(m === 'joust' ? '騎馬衝鋒全破！' : '劍術比武全破！'));
  return true;
};
// 第 80 輪：從火山口出來時，打倒過黑龍、還沒拿謝禮 → secret-scenes.js 改成傳送到愛嚕嚕貓身邊，接著道謝
FR.pigReturn = function () { const Q = G.S.qs || {}; return !!((Q.kill || {}).bdragon && !Q.hunterProof); };
FR.pigThanks = function () { talk('pigThx', 0, true); };
// 第 79 輪：比武大會 8 位對手全部打贏 → 冠軍獎盃（任務道具）；回傳結果畫面要加的一行
FR.arenaCup = function (mode) {
  const S = G.S, list = (S.wins || {})[mode] || [], N = (mode === 'joust' ? D.JOUST : D.DUEL).length, id = mode === 'joust' ? 'joustCup' : 'duelCup', Qi = (S.qitems ||= {});
  if (cupClaimed(id) || !D[mode === 'joust' ? 'JOUST' : 'DUEL'].every((_, i) => list.includes(i))) return '';
  Qi[id] = 1; G.UI.rewardToast('quest', id); G.game.save();
  return `<br>${G.UI.qicon(id, 40)} <b>${t('全部對手都被你打敗了！獲得任務道具「{n}」！', { n: t(D.QUEST_ITEMS[id].n) })}</b><br><small>${t('在 騎士 → 📦 任務道具 可以看到，點道具看說明。')}</small>`;
};
// 卡莉：第一次聊→委託；打倒白龍王之後→謝禮；之後隨機一句
function kali() {
  const Q = G.S.qs || {}, K = Q.kill || {};
  if (!Q.kali) { talk('kali', 0, true); return; }
  if (K.wdragon && !Q.dogMedal) { talk('kaliThx', 0, true); return; }
  const L = Q.dogMedal ? D.KALI_LINES : D.KALI_WAIT;
  G.UI.modal(`<div class="story talk">${img(A.npc('kali', 0), 60)}<p><b>🗡 ${t('卡莉')}</b><br>「${t(L[Math.floor(Math.random() * L.length)])}」</p></div>
    <div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button><button class="btn gold" data-fr="next:kali:0">${t('從頭聽一次')}</button></div>`);
}
// 已經聊過：隨機一句
function again(k) {
  const Q = G.S.qs || {}, K = Q.kill || {};
  if (k === 'felyne' && K.bdragon && !Q.hunterProof) { talk('pigThx', 0, true); return; } // 第 80 輪：打完黑龍道謝
  if (k === 'felyne' && !Q.pig) { talk('pig', 0, true); return; }               // 第 73 輪：火山豬委託
  if (k === 'viola' && K.tardi && !Q.nautKey) { talk('vcargo', 0, true); return; } // 第 73 輪：清完貨艙
  if (k === 'felyne' && Math.random() < 0.6) {
    const L = K.bdragon ? D.PIG_DONE : D.PIG_WAIT;
    G.UI.modal(`<div class="story talk">${img(A.npc('felyne', 0), 60)}<p><b>🐱 ${t('愛嚕嚕貓')}</b><br>「${t(L[Math.floor(Math.random() * L.length)])}」</p></div>
      <div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button><button class="btn gold" data-fr="next:${K.bdragon ? 'felyne' : 'pig'}:0">${t('從頭聽一次')}</button></div>`);
    return;
  }
  if (k === 'felyne') {
    const [who, line] = D.FELYNE_TALK[Math.floor(Math.random() * D.FELYNE_TALK.length)];
    G.UI.modal(`<div class="story talk">${img(A.npc(who === '獵人' ? 'hunter' : 'felyne', 0), 60)}<p><b>${who === '獵人' ? '🗡' : '🐱'} ${t(who)}</b><br>「${t(line)}」</p></div>
      <div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button><button class="btn gold" data-fr="next:felyne:0">${t('從頭聽一次')}</button></div>`);
    return;
  }
  if (k === 'jakt') {
    G.UI.modal(`<div class="story talk">${img(A.npc('jakt', 0), 60)}<p><b>⚔ ${t('惡魔獵人傑克特')}</b><br>「${t(D.JAKT_LINES[Math.floor(Math.random() * D.JAKT_LINES.length)])}」</p></div>
      <div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button><button class="btn gold" data-fr="next:jakt:0">${t('從頭聽一次')}</button></div>`);
    return;
  }
  const v = Math.random() < 0.5, L = v ? D.V_LINES : D.VIOLA_LINES;
  G.UI.modal(`<div class="story talk">${img(A.npc(v ? 'vgirl' : 'viola', 0), 60)}<p><b>${v ? '💾 V' : '🚀 ' + t('星際快遞船長')}</b><br>「${t(L[Math.floor(Math.random() * L.length)])}」</p></div>
    <div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button><button class="btn gold" data-fr="next:viola:0">${t('從頭聽一次')}</button></div>`);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fr]'); if (!b) return;
  const [a, k, n] = b.dataset.fr.split(':');
  if (a === 'gpu') huang('gpu');
  if (a === 'cans') { hu().open = 1; done(); huang('cans'); }
  if (a === 'buy') buy(k);
  if (a === 'next') talk(k, +n, true);
  if (a === 'end') finish(k);
  if (a === 'chip') (G.S.qs ||= {}).chip = 1, giveItem('tsmcChip', null, t('空蕩蕩的盔甲'));
});
})();
