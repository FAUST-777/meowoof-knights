// 比武獎盃交換與完結道具。
window.G = window.G || {};
(function () {
const { D, A } = G, F = G.FQ = {}, t = (...args) => G.t(...args);
// 第 136 輪：任務道具交換鏈（D.QUEST_TRADES）。owned(A)＝A 或 A 換成的東西已經在手上；clean＝已經有 B 就把 A 拿掉
const QI = G.QI = {};
QI.owned = (id, S = G.S, seen = new Set()) => { const Q = S?.qitems || {}; if (Q[id] > 0) return true; const b = D.QUEST_TRADES[id]; if (!b || seen.has(b)) return false; seen.add(b); return QI.owned(b, S, seen); };
QI.traded = (id, S = G.S) => !(S?.qitems?.[id] > 0) && QI.owned(id, S); // 已經換掉了（手上沒有 A，但有 B）
QI.clean = (S = G.S) => { const Q = S?.qitems; if (!Q) return 0; let n = 0; for (const a of Object.keys(D.QUEST_TRADES)) if (Q[a] && QI.owned(D.QUEST_TRADES[a], S)) { delete Q[a]; n++; } return n; };
D.QUEST_ITEMS.dragonFlute = {
  n: '瓦雷利亞龍笛', final: true,
  desc: '召喚黑色小飛龍夥伴，火焰射程 10，移動速度與騎士夥伴相同，可接受夥伴技能增益。基礎能力即時同步主角的 50%。幼龍氣息：小飛龍在場時，全隊暴擊率 +15 個百分點。',
  lore: '據說來自古老的龍之家族，笛身以稀有的瓦雷利亞鋼裝飾，看來原本的持有者出身王室……這條項鍊似乎能召喚小飛龍？'
};
D.QUEST_ITEMS.redJacket = {
  n: '復興商工 紅外套', final: true,
  desc: '主角最大體力 +77%。召喚物格擋 +37 個百分點、攻擊 +20%。每 7 秒刷新夥伴最大體力 200% 的護盾，持續 777 秒。',
  lore: '據說復興商工是遠古台灣一所有名的藝術學校。傳說當時美術產業待遇太低，許多畢業生轉行賣雞排，讓一身美術天賦無處施展。留下的紅色外套卻蘊藏著奇妙的力量。'
};
D.PLACES.shuya = { n: '八原秋也', x: 104, z: 165, npc: [104, 165], door: [104, 163.5], small: true, talk: true, h: 1.9 };
D.QUEST_ITEMS.hunterWhistle = {
  n: '獵人貓狗笛', final: true,
  desc: '召喚奶茶與珍珠作為夥伴，各同步主角基礎能力的 30%。奶茶的紅色火箭彈造成半徑 5 公尺爆炸傷害，恢復大蜜蟲令全體存活隊員回滿 HP（冷卻 20 秒）。珍珠的飛鏢在 9 公尺內尋找最近的下一個敵人，最多彈射 77 次，每跳傷害降低 1%；麻痺陷阱暈眩直徑 5 公尺內的敵人 1.5 秒（冷卻 20 秒）。',
  lore: '獵人公會的奶茶與珍珠都畢業於美國麻省理工研究所，精通物理、電機、量子、演算法、格鬥和烹飪，是可靠的戰鬥夥伴。'
};
// 第 123 輪：深淵下潛最深紀錄 2 萬公尺後，找黃昏卿用鸚鵡螺號鑰匙換「深海彈藥包」
D.QUEST_ITEMS.ammoPack = {
  n: '深海彈藥包', final: true,
  desc: '格擋減傷從 70% 強化為 80%；反彈傷害 ×1.7；走路速度 +27%；負面狀態持續時間 -50%。',
  lore: '鸚鵡螺號船員的戰術小包包，防水帆布縫滿了魔鬼氈和織帶，塞得下兩萬公尺深海用的彈藥。黃昏卿說：「舊船的鑰匙已經用不到了，這個比較適合你。」'
};
F.AMMO_DEPTH = 20000;
F.ammoShow = (S = G.S) => (S?.abyss?.best || 0) >= F.AMMO_DEPTH && !S?.qitems?.ammoPack;
F.blockTaken = u => u?.team === 0 && F.on('ammoPack') ? 0.2 : 0.3; // 格擋後剩下的傷害
F.thornMul = u => u?.team === 0 && F.on('ammoPack') ? 1.7 : 1;
F.moveMul = () => F.on('ammoPack') ? 1.27 : 1;
F.debuffMul = u => u?.team === 0 && F.on('ammoPack') ? 0.5 : 1; // 第 130 輪：我方身上的負面狀態時間 -50%
// 第 130 輪：魅魔召喚笛（凱莫堡廣場的魅魔用畢業證書交換）
D.QUEST_ITEMS.succubusFlute = {
  n: '魅魔召喚笛', final: true,
  desc: '召喚魅魔永久成為夥伴，基礎能力即時同步主角的 70%。遠程丟出愛心，射程與小飛龍相同（10）；愛心會在射程內索敵彈射 7 次，每彈一次傷害 +27%、爆擊率 +7 個百分點。命中必定掛上「魅惑脫衣」：敵人防禦再額外 -27%（跟其他降低防禦的效果分開計算）。',
  lore: '粉紅色的骨笛，笛尾掛著一顆愛心吊飾，吹起來是甜甜的旋律。凱莫堡學院魅惑學系的學生——因為曠課太多畢不了業——用你的貓狗學校畢業證書換來的。'
};
F.ammoTrade = () => {
  const items = (G.S.qitems ||= {});
  if (!F.ammoShow()) return;
  const face = `<img class="pxi" style="height:72px" src="${A.npc('canalDusk', 0).toDataURL()}" alt="">`;
  if (!items.nautKey) {
    G.UI.modal(`<h2>🌒 ${t('黃昏卿')}</h2><div class="story talk">${face}<p>「${t('兩萬公尺的深淵你都下去過了，了不起。拿鸚鵡螺號鑰匙來，我就把船員的彈藥包換給你。')}」</p></div><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
    return;
  }
  if (--items.nautKey <= 0) delete items.nautKey;
  items.ammoPack = 1;
  (G.S.finalEffects ||= {}).ammoPack = true;
  refreshDisplay();
  G.game.save();
  G.UI.rewardToast('quest', 'ammoPack');
  G.UI.modal(`<h2>${t('深海彈藥包')}</h2><div class="story talk">${G.UI.qicon('ammoPack', 72)}<p>${t('黃昏卿收下鸚鵡螺號鑰匙，從船員櫃裡拿出一個塞得鼓鼓的戰術小包包。「舊船的門以後直接為你打開。這個包包陪我下潛過兩萬公尺，現在交給你。」')}</p></div>
    <p class="dim small">${t('效果已開啟，可到「騎士 → 任務道具」切換。')}</p><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
};
const trades = {
  shuya: { cup: 'hunterProof', reward: 'hunterWhistle', name: '八原秋也',
    line: '你有獵人之證耶？奶茶、珍珠，你們也認得這個徽記嗎？',
    reply: '奶茶和珍珠的眼睛一亮，搶著接過證件。原來牠們都是獵人公會的成員，被捲入大逃殺後才被秋也救出。奶茶把獵人貓狗笛放進你手裡，珍珠則甩著尾巴走到你身旁。牠們決定跟你一起冒險。' },
  egg: { cup: 'duelCup', reward: 'dragonFlute', name: '光頭小孩 EGG',
    line: '七王國的劍術冠軍獎盃！好羨慕啊。我也想成為騎士，靠自己一路打到冠軍。這支瓦雷利亞龍笛是我從家鄉帶來的，你願意跟我交換嗎？',
    reply: '龍笛靠近時，你感受到一股溫熱的力量在笛身裡跳動。你把獎盃交給 EGG，他雙手接過，笑得像是已經站上了比武場。' },
  church: { cup: 'joustCup', reward: 'redJacket', name: '修女', floor: 66,
    line: '你連教堂地牢第 66 層都打贏了。我很欣賞你的實力，也欣賞你一路走到這裡的毅力。我有個女兒，她也想成為騎士。這件「復興商工 紅外套」跟隨我很久了，你願意用騎士風雲錄冠軍獎盃跟我交換嗎？',
    reply: '你接過紅外套，布料在手中微微發暖。修女小心捧著獎盃，說她要帶回家給女兒看看。' }
};
F.on = (id, S = G.S) => !!(S?.qitems?.[id] && S.finalEffects?.[id]);
F.jacketHp = (base, S = G.S) => F.on('redJacket', S) ? Math.round(base * 77 / 100) : 0;
function refreshDisplay() {
  G.CB.refresh();
  G.UI.hud();
  G.UI.render();
}
function eligible(trade) {
  return trade && G.S.qitems?.[trade.cup] > 0 && !G.S.qitems[trade.reward] && (G.S.dgMax || 0) >= (trade.floor || 0);
}
F.tradeAvailable = npc => !!eligible(trades[npc]);
F.offer = function (npc) {
  const trade = trades[npc];
  if (!eligible(trade)) return false;
  G.UI.modal(`<h2>${t(trade.name)}</h2><div class="story talk"><img class="pxi" style="height:52px" src="${A.npc(npc, 0).toDataURL()}" alt=""><p>「${t(trade.line)}」</p></div>
    <div class="mbtns"><button class="btn" data-close>${t('改天再說')}</button><button class="btn gold" data-final-trade="${npc}">${t(npc === 'shuya' ? '交出獵人之證' : '交換獎盃')}</button></div>`);
  return true;
};
F.shuya = () => {
  if (F.offer('shuya')) return;
  const joined = G.S.qitems?.hunterWhistle;
  G.UI.modal(`<h2>${t('八原秋也')}</h2><div class="story talk"><img class="pxi" style="height:56px" src="${A.npc('shuya').toDataURL()}" alt=""><p>「${t(joined ? '奶茶和珍珠還好嗎？替我向牠們打聲招呼。' : '我從大逃殺逃了出來，還救了一隻暹羅貓和一隻藍色獵狗。牠們叫奶茶和珍珠，我們在這裡歇腳。')}」</p></div><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
};
function exchange(npc) {
  const trade = trades[npc];
  if (!eligible(trade)) return;
  const items = G.S.qitems;
  if (--items[trade.cup] <= 0) delete items[trade.cup];
  items[trade.reward] = 1;
  (G.S.finalEffects ||= {})[trade.reward] = true;
  refreshDisplay();
  G.game.save();
  G.UI.rewardToast('quest', trade.reward);
  G.UI.modal(`<h2>${t(D.QUEST_ITEMS[trade.reward].n)}</h2><div class="story talk">${G.UI.qicon(trade.reward, 72)}<p>${t(trade.reply)}</p></div>
    <p class="dim small">${t('效果已開啟，可到「騎士 → 任務道具」切換。')}</p><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
}
F.toggle = function (button) {
  const id = button.dataset.finalEffect;
  if (!D.QUEST_ITEMS[id]?.final || !G.S.qitems?.[id]) return;
  const effects = (G.S.finalEffects ||= {});
  effects[id] = !effects[id];
  const inModal = !!button.closest('#modalBody');
  refreshDisplay();
  G.game.save();
  if (inModal) G.UI.questItemDetails(id);
  const selector = `[data-final-effect="${id}"]`;
  document.querySelector(inModal ? '#modalBody ' + selector : '#sheetBody ' + selector)?.focus({ preventScroll: true });
};
F.button = id => {
  const on = F.on(id);
  return `<button type="button" class="quest-switch" data-final-effect="${id}" role="switch" aria-checked="${on}" aria-label="${t(D.QUEST_ITEMS[id].n)}｜${t('任務道具效果')}" title="${t(on ? '效果開啟' : '效果關閉')}"><span aria-hidden="true"></span></button>`;
};
document.addEventListener('click', e => {
  const trade = e.target.closest('[data-final-trade]');
  if (trade) exchange(trade.dataset.finalTrade);
});
})();
