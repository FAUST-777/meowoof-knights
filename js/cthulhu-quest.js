// 第 130 輪：湖底古神任務（G.CQ）
//   三個學生都救回來 → 凱莫堡廣場的傑克特給新任務：狼嚎雪松林右下角的幽暗湖泊（js/kaer-fields.js 的 kfLake）
//   沒有新鸚鵡螺號（NA.unlocked）→ 傑克特提示去找潛艇（星際貨運、運河之都右邊的淺灘）
//   有 → 湖邊項鏈劇烈晃動 → 下潛（G.AD.cthulhu，abyss/js/dive.js 的 3D 古神戰）→ 打贏 → 傑克特下方出現魅魔
//   魅魔：學生、曠課畢不了業、釣魚被抓 → 用「貓狗學校畢業證書」換「魅魔召喚笛」，說完就消失
//   進度存 G.S.cq：0/無＝還沒接、1＝接了任務、2＝古神倒下（魅魔在廣場）、3＝換到召喚笛
window.G = window.G || {};
(function () {
const { A, D, W } = G, CQ = G.CQ = {}, t = (s, p) => G.t(s, p), px = A.px, NC = G.NC;
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const stage = () => G.S.cq || 0;
const hasSub = () => !!(G.NA && G.NA.unlocked());

// ── 魅魔像素圖（js/succubus-pixels.js，朝右）＋小圖示 ─────────────────────
const SP = G.SUCCUBUS_PIXELS, frames = SP.frames.map(b64 => {
  const c = A.cv(SP.w, SP.h), g = c.getContext('2d'), img = g.createImageData(SP.w, SP.h), raw = atob(b64);
  const rgb = SP.pal.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  for (let i = 0; i < raw.length; i++) { const k = raw.charCodeAt(i); if (!k) continue; const [r, gg, b] = rgb[k - 1]; img.data.set([r, gg, b, 255], i * 4); }
  g.putImageData(img, 0, 0); return c;
});
G.FQ.succArt = (f, pose) => frames[pose === 'attack' ? 4 + f % 2 : pose === 'hurt' ? 6 + f % 2 : pose === 'walk' ? 2 + f % 2 : f % 2];
CQ.art = f => frames[f % 2];
// 愛心子彈
G.FQ.heartArt = (() => {
  const c = A.cv(12, 11), g = c.getContext('2d'), p = (x, y, w, h, col) => px(g, x, y, w, h, col);
  p(1, 1, 4, 4, '#6a0f3a'); p(7, 1, 4, 4, '#6a0f3a'); p(0, 2, 12, 4, '#6a0f3a'); p(1, 6, 10, 2, '#6a0f3a'); p(3, 8, 6, 2, '#6a0f3a'); p(5, 10, 2, 1, '#6a0f3a');
  p(2, 2, 3, 3, '#ff4fa8'); p(7, 2, 3, 3, '#ff4fa8'); p(1, 3, 10, 3, '#ff4fa8'); p(2, 6, 8, 2, '#ff4fa8'); p(4, 8, 4, 1, '#ff4fa8'); p(5, 9, 2, 1, '#ff4fa8');
  p(2, 3, 2, 1, '#ffd1ea'); p(3, 2, 1, 1, '#ffffff');
  return c;
})();
// 魅魔召喚笛 36×36：粉紅骨笛、金色吹口、笛孔、尾端掛愛心吊飾、紫色緞帶
{
  const c = A.cv(36, 36), g = c.getContext('2d'), p = (x, y, w, h, col) => px(g, x, y, w, h, col);
  for (let i = 0; i < 24; i++) { const x = 4 + i, y = 25 - i * 0.8 | 0; p(x, y - 2, 2, 5, '#4a1730'); p(x, y - 1, 2, 3, '#f59ac6'); p(x, y - 1, 2, 1, '#ffd6ea'); } // 笛身
  p(26, 4, 6, 5, '#4a1730'); p(27, 5, 4, 3, '#e8b54a'); p(27, 5, 4, 1, '#fff0b0');                    // 金色吹口
  for (const [x, y] of [[10, 18], [14, 15], [18, 12], [22, 9]]) { p(x, y, 2, 2, '#4a1730'); }          // 笛孔
  p(5, 22, 3, 6, '#4a1730'); p(6, 23, 1, 5, '#8e3fb8');                                               // 緞帶
  p(2, 28, 3, 3, '#6a0f3a'); p(6, 28, 3, 3, '#6a0f3a'); p(1, 29, 9, 3, '#6a0f3a'); p(3, 32, 5, 2, '#6a0f3a'); p(4, 34, 3, 1, '#6a0f3a'); // 愛心吊飾
  p(3, 29, 2, 2, '#ff3d8f'); p(6, 29, 2, 2, '#ff3d8f'); p(2, 30, 7, 2, '#ff3d8f'); p(4, 32, 3, 1, '#ff3d8f'); p(3, 29, 1, 1, '#ffd1ea');
  p(12, 23, 2, 2, '#c58bff'); p(13, 24, 1, 1, '#ffffff'); p(30, 12, 2, 2, '#ff8fc8');                   // 閃光
  G.QUEST_ITEM_ART.succubusFlute = c.toDataURL();
}

// ── 傑克特：救完三個學生、拿到證書之後給新任務 ──────────────────────────
const jaktArt = f => A.npc('jakt', f);
const go = () => `<button class="btn gold" data-cq="hint">🗺 ${t('凱莫堡周邊地圖')}</button>`;
function jakt(prev) {
  const S = G.S;
  if (!NC.allSaved() || (!(S.qitems || {}).petDiploma && !stage())) return prev(); // 先拿畢業證書
  const s = stage();
  if (s >= 2) return NC.say('⚔ ' + t('惡魔獵人傑克特'), jaktArt, D.CTHULHU.done);
  const first = !s;
  if (first) { S.cq = 1; G.game.save(); }
  NC.say('⚔ ' + t('惡魔獵人傑克特'), jaktArt, [...(first ? D.CTHULHU.quest : D.CTHULHU.again), ...(hasSub() ? D.CTHULHU.hasSub : D.CTHULHU.noSub)], close() + go());
}
{ const ja = NC.entry('kmJakt'), j0 = ja.enter; ja.enter = () => jakt(j0); }

// ── 狼嚎雪松林右下角的幽暗湖泊 ───────────────────────────────────────
const lakeImg = () => `<div class="center" style="font-size:42px;line-height:1">🌊🐙</div>`;
function lake() {
  const s = stage();
  if (s >= 2) return G.UI.modal(`<h2>🌊 ${t('幽暗的湖')}</h2><p>${t(D.CTHULHU.lakeDone)}</p><p>${t('要重溫對戰回憶嗎？')}</p><div class="mbtns">${close()}<button class="btn gold" data-cq="dive">🌊 ${t('是，再挑戰一次')}</button></div>`);
  if (!s) return G.UI.modal(`<h2>🌊 ${t('幽暗的湖')}</h2><p>${t(D.CTHULHU.lake0)}</p><div class="mbtns">${close()}</div>`);
  if (!hasSub()) return G.UI.modal(`<h2>🌊 ${t('幽暗的湖')}</h2>${lakeImg()}<p>${t(D.CTHULHU.lakeNoSub)}</p><p class="dim small">${t('（傑克特說：潛艇跟星際貨運有關，在運河之都右邊的淺灘。）')}</p><div class="mbtns">${close()}</div>`);
  G.UI.modal(`<h2>🌊 ${t('幽暗的湖')}</h2>${lakeImg()}<p>${t(D.CTHULHU.lakeShake)}</p><p class="dim small">${t('⚠ 湖底的東西非常強：體力很厚、防禦很高，紅圈是牠要攻擊的範圍，被打到很痛。')}</p>
    <div class="mbtns">${close()}<button class="btn gold" data-cq="dive">🌊 ${t('用新鸚鵡螺號下潛')}</button></div>`);
}
CQ.dive = () => {
  G.UI.closeModal(); G.CB.clearMobs();
  G.AD.cthulhu({ win: CQ.win });
};
CQ.win = () => {
  const S = G.S; if ((S.cq || 0) < 2) S.cq = 2; G.game.save();
  G.UI.modal(`<h2>🏆 ${t('打倒了湖底古神！')}</h2><div class="story"><p>${D.CTHULHU.win.map(l => t(l)).join('<br>')}</p><p class="dim small">${t('回到凱莫堡廣場，傑克特下方好像多了一個人……')}</p></div><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
};

// ── 魅魔（傑克特下方；古神倒下後才出現，換完笛子就消失）──────────────────
const KZ = -1175 + 8;
function succTalk() {
  const has = !!(G.S.qitems || {}).petDiploma;
  NC.say('😈 ' + t('魅魔'), CQ.art, has ? D.CTHULHU.succ : [...D.CTHULHU.succ.slice(0, 3), ...D.CTHULHU.succNo], close() + (has ? `<button class="btn gold" data-cq="trade">📜 ${t('交出貓狗學校畢業證書')}</button>` : ''));
}
function trade() {
  const S = G.S, Q = (S.qitems ||= {});
  if (stage() !== 2 || !Q.petDiploma) return;
  if (--Q.petDiploma <= 0) delete Q.petDiploma;
  Q.succubusFlute = 1; (S.finalEffects ||= {}).succubusFlute = true; S.cq = 3;
  G.CB.refresh(); G.UI.hud(); G.UI.render(); G.game.save();
  G.UI.rewardToast('quest', 'succubusFlute');
  G.UI.modal(`<h2>${t('魅魔召喚笛')}</h2><div class="story talk">${G.UI.qicon('succubusFlute', 72)}<p>${t(D.CTHULHU.succGive)}</p></div>
    <p class="dim small">${t('效果已開啟，可到「騎士 → 任務道具」切換。')}</p><div class="mbtns"><button class="btn gold" data-close>${t('好')}</button></div>`);
}
NC.add('kmSucc', { area: 'kaer', n: '魅魔', fn: '', x: -3.4, z: KZ + 9.4, art: CQ.art, enter: succTalk, cond: () => stage() === 2, h: 1.75 });
delete D.PLACES.kmSucc.fn;

const at0 = G.AT.enter;
G.AT.enter = id => { if (id === 'kfLake') { lake(); return true; } return at0(id); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cq]'); if (!b) return;
  const a = b.dataset.cq;
  if (a === 'dive') CQ.dive();
  else if (a === 'trade') trade();
  else if (a === 'hint') { G.UI.closeModal(); G.KF.map(); }
});
})();
