// 貝妮法與學院墓園的冷凍膠囊。
(function () {
const { A, D, W, NC } = G, CQ = G.CRYO = {};
const id = 'metalLocket', grave = 'kaerCryoGrave', name = '台灣人－威力';
const x = -132, z = -1197;
const t = s => G.t(s);
const state = () => (G.S.qs ||= {});
const eligible = () => !!G.S.kcSaved?.kcBenifa && G.QI.owned('ancientEasyCard');
const complete = () => G.QI.owned(id);
CQ.marker = () => eligible() && !complete() && !state().cryoAwake;

D.QUEST_ITEMS[id] = { n: '金屬吊飾', final: true,
  desc: '召喚台灣人－威力。基礎能力是主角的 70%。狙擊射程 15 公尺，可彈射 77 次，每跳增加首擊基礎傷害的 77%、暴擊率 7 個百分點、暴擊傷害 17 個百分點。飛彈雨每 7 秒可施放，並具備滿級自動飛彈艙與飽和裝填。',
  lore: '打開吊飾可看到一張模糊的男女合照，背後刻著「W&V」。威力說，拿著它就能聯絡到他。' };
D.PLACES[grave] = { n: '墓碑', x, z, door: [x, z + 1.25], small: true, talk: true, hiddenEntry: true, nolabel: true };

function pixelArt(w, h, draw) {
  const c = A.cv(w, h), g = c.getContext('2d');
  draw((color, x, y, width, height) => A.px(g, x, y, width, height, color));
  return c;
}
G.QUEST_ITEM_ART[id] = pixelArt(36, 36, p => {
  p('#292d3e', 4, 10, 28, 20); p('#748392', 5, 11, 26, 18);
  p('#adc3cb', 6, 12, 11, 15); p('#9dabb3', 19, 12, 11, 15);
  p('#4f5d6a', 17, 11, 2, 17); p('#d9cb9e', 8, 14, 7, 11); p('#668196', 20, 14, 8, 11);
  p('#8a715e', 9, 16, 2, 4); p('#ab9280', 12, 17, 2, 4);
  p('#5c5b67', 9, 20, 2, 4); p('#91797c', 12, 20, 2, 4);
  p('#d6dbe0', 21, 17, 1, 3); p('#d6dbe0', 23, 17, 1, 3); p('#d6dbe0', 22, 19, 1, 2);
  p('#d6dbe0', 25, 18, 1, 2); p('#d6dbe0', 27, 18, 1, 2); p('#d6dbe0', 26, 20, 1, 2);
  p('#7d8793', 13, 7, 8, 3); p('#d7e2e7', 14, 7, 6, 1);
}).toDataURL();
CQ.bullet = pixelArt(23, 5, p => {
  p('#a34a36', 1, 2, 18, 1); p('#ffbc79', 9, 1, 12, 3); p('#fff4d5', 14, 2, 9, 1);
});
const capsuleArt = pixelArt(36, 55, p => {
  p('#242d42', 6, 6, 24, 47); p('#242d42', 10, 2, 16, 53);
  p('#738eab', 8, 7, 20, 43); p('#9eb6ca', 10, 4, 16, 7);
  p('#233d58', 11, 12, 14, 32); p('#355c76', 12, 13, 12, 28);
  p('#88b8be', 13, 15, 8, 3); p('#7598a8', 18, 19, 3, 15);
  p('#c2f3ee', 12, 14, 1, 8); p('#54eacb', 14, 46, 8, 2);
  p('#96a7bb', 10, 50, 16, 2); p('#9df9e1', 7, 24, 2, 8); p('#526780', 27, 15, 2, 28);
});
const blank = A.cv(70, 52);
let frames, tomb, capsule, npc, time = 0, opening = false;
const art = new Image();
art.onload = () => {
  frames = Array.from({length: 4}, (_, i) => {
    const c = A.cv(70, 52);
    c.getContext('2d').drawImage(art, i*70, 0, 70, 52, 0, 0, 70, 52);
    return c;
  });
};
art.src = 'assets/kaer-cryogenic/weili.png';
CQ.ready = () => !!frames;
CQ.art = (_, pose) => frames?.[pose === 'attack' ? 3 : pose === 'hurt' ? 2 : pose === 'walk' ? 1 : 0] || blank;

const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const benifa = NC.entry('kcBenifaPz');
const previous = benifa.enter;
benifa.enter = () => {
  if (!eligible() || complete()) return previous();
  state().cryoHint = 1; G.game.save();
  NC.say(t('貝妮法'), benifa.art, [
    '我在研究死靈術時，廣場左邊的學院墓園傳來奇怪的反應。跟亡靈的反應不一樣，倒像有活人被埋在底下。',
    '你身上的古代悠遊卡靠近那裡時好像會發亮。能幫我去墓園西北角看看嗎？',
  ], close());
};
CQ.build = () => {
  tomb = W.spr(A.tomb(0), 1.55, x, z);
  capsule = W.spr(capsuleArt, 3.1, x, z);
  npc = W.spr(CQ.art(0), 2.6, x + 1.6, z + .4);
  showGrave(!!state().cryoAwake);
  W.pickable(npc, grave);
};
function showGrave(awake) {
  tomb.visible = !awake; tomb.position.y = 0;
  capsule.visible = awake; capsule.position.y = 0;
  npc.visible = awake && !complete() && CQ.ready();
  W.unpick(tomb); W.unpick(capsule);
  W.pickable(awake ? capsule : tomb, grave);
}
function speak() {
  NC.say(t(name), CQ.art, [
    '謝謝你把我救出來。我叫威力，遠古時期住在台灣。因為殺了長期虐待我的母親和她的男友，我被判了冰凍千年的重刑。',
    '我以為醒來還會看見原本的世界，沒想到連城鎮都變了。說真的，我也不知道接下來該去哪裡。',
    '不過，你身邊這些貓狗真可愛。我一直很喜歡牠們。讓我加入吧，你需要幫忙時，用這個吊飾呼叫我就好。',
  ], close() + `<button class="btn gold" data-cryo-claim>${t('收下金屬吊飾')}</button>`);
}
const enter = G.AT.enter;
G.AT.enter = key => {
  if (key !== grave) return enter(key);
  if (complete() || opening) return true;
  if (state().cryoAwake) { if (CQ.ready()) speak(); return true; }
  if (!eligible()) {
    G.UI.modal(`<h2>${t('冰封的墓碑')}</h2><p>${t('碑上結滿薄冰，石縫深處像是藏著一個小小的感應器。')}</p><div class="mbtns">${close()}</div>`);
    return true;
  }
  if (!CQ.ready()) return true;
  G.UI.closeModal();
  state().cryoAwake = 1; opening = true; time = 0;
  G.game.save();
  G.UI.toast(t('悠遊卡刷卡成功。冷凍膠囊啟動。'));
  return true;
};
CQ.tick = dt => {
  if (!tomb) return;
  if (!state().cryoAwake && !tomb.visible) { opening = false; showGrave(false); }
  if (opening) {
    time += dt;
    tomb.position.y = -1.8 * Math.min(1, time / .8);
    tomb.visible = time < .8;
    capsule.visible = time > .48;
    capsule.position.y = -3.1 * (1 - Math.min(1, Math.max(0, (time - .48) / 1.15)));
    if (time < 1.75) return;
    opening = false;
    showGrave(true);
    if (Math.hypot(W.pos().x - x, W.pos().z - z) < 5 && !G.UI.busy()) speak();
  }
  npc.visible = !!state().cryoAwake && !complete() && CQ.ready();
  if (npc.visible) W.setSpr(npc, CQ.art(0));
};
document.addEventListener('click', e => {
  if (!e.target.closest('[data-cryo-claim]') || !state().cryoAwake || complete() || Math.hypot(W.pos().x - x, W.pos().z - z) > 5) return;
  G.AC.grant(id); npc.visible = false;
  G.UI.modal(`<h2>${t('金屬吊飾')}</h2><p class="center">${G.UI.qicon(id, 62)}</p><p>${t(D.QUEST_ITEMS[id].lore)}</p><div class="mbtns">${close()}</div>`);
});
})();
