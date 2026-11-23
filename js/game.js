// 遊戲狀態、存檔、主迴圈
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, game = G.game = {};

game.newState = function () {
  const S = {
    v: 1, name: '', story: 0, gold: D.START_GOLD, pets: [], nid: 1,
    armor: 'scare', armors: ['scare'], lance: 'wood', lances: ['wood'], sword: 'wood', swords: ['wood'],
    horse: 'donkey', horses: ['donkey'], shield: 'wood', shields: ['wood'],
    lv: 1, xp: 0, sp: 1, skills: {}, jsel: [], packs: {}, wins: { joust: [], duel: [] }, stats: { joust: 0, duel: 0, lose: 0 },
    pos: { x: 0, z: 6 }, strayT: 20,
  };
  for (const sp of D.START_PETS) game.addPet(S, sp);
  return S;
};
game.addPet = function (S, sp) { const p = { u: S.nid++, sp }; S.pets.push(p); return p; };
game.load = function () {
  let S = null;
  try { S = JSON.parse(localStorage.getItem(D.SAVE_KEY)); } catch (e) { S = null; }
  if (!S || !S.v) return game.newState();
  const base = game.newState();
  for (const k of Object.keys(base)) if (S[k] == null) S[k] = base[k];
  S.wins = Object.assign({ joust: [], duel: [] }, S.wins);
  if (!D.ARMORS[S.armor]) S.armor = 'scare'; if (!D.LANCES[S.lance]) S.lance = 'wood'; if (!D.SWORDS[S.sword]) S.sword = 'wood'; if (!D.HORSES[S.horse]) S.horse = 'donkey'; if (!D.SHIELDS[S.shield]) S.shield = 'wood';
  for (const id of Object.keys(S.skills)) if (!D.SKILLS[id]) delete S.skills[id];
  S.pets = S.pets.filter(p => D.PETS[p.sp]);
  K.clean(S);
  return S;
};
game.save = function () { try { localStorage.setItem(D.SAVE_KEY, JSON.stringify(G.S)); } catch (e) { /* 無痕模式 */ } };
game.exportCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(G.S))));
game.importCode = function (txt) {
  const S = JSON.parse(decodeURIComponent(escape(atob(txt.trim()))));
  if (!S || !S.v || !Array.isArray(S.pets)) throw new Error('bad');
  localStorage.setItem(D.SAVE_KEY, JSON.stringify(S));
};

// 設定
G.settings = Object.assign({ bgmOn: true, bgmVol: 50, pix: 3, lang: G.lang }, (() => { try { return JSON.parse(localStorage.getItem(D.SET_KEY)) || {}; } catch (e) { return {}; } })());
game.saveSettings = () => { try { localStorage.setItem(D.SET_KEY, JSON.stringify(G.settings)); } catch (e) { /* 無痕 */ } };

// 背景音樂要放哪首
game.mood = function () {
  if (G.J && G.J.active()) return G.J.active() === 'joust' ? 'joust' : 'duel';
  return G.S && G.S.pos && G.S.pos.z < -14 ? 'arena' : 'village';
};

// ── 流浪貓狗 ─────────────────────────────────────────────────────────
game.strayTick = function (dt) {
  const S = G.S;
  if (!S.story || G.W.strays.length >= D.STRAY_MAX) return;
  S.strayT -= dt;
  if (S.strayT > 0) return;
  S.strayT = D.STRAY_EVERY * (0.7 + Math.random() * 0.6);
  const pool = D.PET_ORDER.filter(sp => D.PETS[sp].price <= 180);
  G.W.addStray(pool[Math.floor(Math.random() * pool.length)]);
};
game.adoptPrice = sp => Math.round(D.PETS[sp].price * D.ADOPT_MUL);
game.adopt = function (st) {
  const S = G.S, price = game.adoptPrice(st.sp);
  if (S.gold < price) return false;
  S.gold -= price; game.addPet(S, st.sp); G.W.removeStray(st); game.save();
  return true;
};

// ── 主迴圈 ───────────────────────────────────────────────────────────
let last = 0, saveT = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (G.J && G.J.active()) { G.J.tick(dt); return; }
  G.W.tick(dt);
  game.strayTick(dt);
  G.UI.tick(dt);
  saveT += dt; if (saveT > 5) { saveT = 0; game.save(); }
}
game.start = function () {
  G.S = game.load();
  G.W.pix = G.settings.pix || 3;
  G.W.init(document.getElementById('view'));
  G.W.syncStable();
  G.UI.init();
  if (G.BGM) G.BGM.init();
  requestAnimationFrame(loop);
  addEventListener('beforeunload', game.save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) game.save(); });
};
addEventListener('DOMContentLoaded', game.start);
})();
