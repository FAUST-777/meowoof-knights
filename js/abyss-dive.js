// 第 112 輪（113 輪擴充：起始深度、下潛紀錄、機殼99課優化）：鸚鵡螺號 II 深淵下潛（G.AD）——貓狗騎士的 3D 船冒險階段
//   玩法沿用《漂浮國度》（abyss/js/，ES module，第一次用到才載入），但不是另一款遊戲：
//   直接畫在騎士的頁面上，設定、語言、配樂、金幣、存檔（G.S.abyss）、對話視窗、提示訊息全部共用
//   入口：新鸚鵡螺號 → 黃昏卿「開始下潛」；卡蒂雅賣船體與配件、約翰斯賣武器、歌迪斯打開鸚鵡螺技能
window.G = window.G || {};
(function () {
const AD = G.AD = {}, t = (s, p) => G.t(s, p);
let mod = null, loading = null;
const load = () => mod ? Promise.resolve(mod) : (loading ||= import('../abyss/js/dive.js?rev=r139').then(m => (mod = m)));
AD.active = () => !!(mod && mod.active());
AD.tick = () => mod && mod.tick();
AD.mood = () => mod ? mod.mood() : 'arena';
const fail = e => { console.error(e); G.UI.toast(t('3D 畫面載入失敗')); };
AD.start = () => { if (G.UI && G.UI.closeModal) G.UI.closeModal(); load().then(m => m.startMenu()).catch(fail); }; // 第 113 輪：先選起始深度
AD.begin = d => { if (G.UI && G.UI.closeModal) G.UI.closeModal(); load().then(m => m.begin(d)).catch(fail); };
AD.records = () => load().then(m => m.records());
AD.upgrades = () => load().then(m => m.upgrades());
AD.stop = () => { if (!mod || !mod.active()) return; const lake = mod.ctOn && mod.ctOn(); mod.stop(); G.UI.toast(t(lake ? '撤退回湖邊' : '回到了新鸚鵡螺號')); };
AD.cthulhu = cb => { if (G.UI && G.UI.closeModal) G.UI.closeModal(); load().then(m => m.cthulhu(cb)).catch(fail); }; // 第 130 輪：幽暗湖泊的湖底古神
AD.shop = kind => load().then(m => m.shop(kind));
AD.skills = () => load().then(m => m.skills());
AD.train = () => { if (G.UI && G.UI.closeModal) G.UI.closeModal(); load().then(m => m.training()).catch(fail); }; // 第 116 輪：木頭訓練場
AD.base = () => { if (G.UI && G.UI.closeModal) G.UI.closeModal(); load().then(m => m.base()).catch(fail); }; // 第 124 輪：吸貓嚕狗店長的深海島嶼
AD.load = load;
AD.maxSkills = () => load().then(m => m.maxSkills()); // 第 117 輪：密碼 7788
// 預覽／本機網址存檔不共用：網址加 ?dive=1 直接開始
if (/[?&]dive\b/.test(location.search) && location.hostname !== 'meowoof-knights.vercel.app') addEventListener('load', () => setTimeout(() => { if (G.S) AD.begin(0); }, 1800));
})();
