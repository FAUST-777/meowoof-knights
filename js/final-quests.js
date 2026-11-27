// 比武獎盃交換與完結道具。
window.G = window.G || {};
(function () {
const { D, A } = G, F = G.FQ = {}, t = (...args) => G.t(...args);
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
