// 第 111 輪（實驗版）：鸚鵡螺號 II 深淵下潛（G.AD）
//   玩法直接沿用《漂浮國度》（abyss/ 資料夾，原 repo 3d-airship）：45° 斜上方鏡頭自由航行、區塊無限生成、靠近怪物自動開火、機庫換船件
//   差別：場景改成克蘇魯深淵；船件全部重新建模成星際快遞那種深色多邊形＋霓虹的機構塊狀風格
//   新鸚鵡螺號駕駛台跟黃昏卿說「開始下潛」→ 全螢幕 iframe 打開 abyss/index.html；裡面按「返回鸚鵡螺號」關掉
window.G = window.G || {};
(function () {
const AD = G.AD = {}, t = (s, p) => G.t(s, p);
let on = false, frame = null;
AD.active = () => on;
AD.tick = () => {}; // 打開時貓狗騎士的主迴圈暫停
AD.start = () => {
  if (on) return;
  if (G.UI && G.UI.closeModal) G.UI.closeModal();
  frame = document.createElement('iframe');
  frame.src = 'abyss/index.html?embed=1&name=' + encodeURIComponent((G.S && G.S.name) || '') + '&lang=' + encodeURIComponent(G.lang || 'zh-TW');
  frame.title = t('深淵下潛'); frame.allow = 'fullscreen; autoplay';
  frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9000;background:#062231';
  document.body.appendChild(frame); on = true;
  frame.addEventListener('load', () => frame && frame.contentWindow && frame.contentWindow.focus());
};
AD.stop = () => {
  if (!on) return;
  frame.remove(); frame = null; on = false;
  if (G.UI && G.UI.toast) G.UI.toast(t('回到了新鸚鵡螺號'));
};
addEventListener('message', e => { if (e.source === (frame && frame.contentWindow) && e.data && e.data.type === 'abyss-exit') AD.stop(); });
// 預覽／本機網址存檔不共用：網址加 ?dive=1 直接打開
if (/[?&]dive\b/.test(location.search)) addEventListener('load', () => setTimeout(() => { if (G.S) AD.start(); }, 1800));
})();
