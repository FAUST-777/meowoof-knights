// 遊戲狀態、存檔、主迴圈
window.G = window.G || {};
(function () {
const D = G.D, K = G.K, game = G.game = {};

game.newState = function () {
  const S = {
    v: 1, name: '', story: 0, gold: D.START_GOLD, pets: [], nid: 1,
    armor: 'scare', armors: ['scare'], lance: 'wood', lances: ['wood'], sword: 'wood', swords: ['wood'],
    horse: 'donkey', horses: ['donkey'], shield: 'wood', shields: ['wood'],
    lv: 1, xp: 0, sp: 1, skills: {}, bar: [], auras: [], autoCast: true, cans: D.START_CANS, packs: {}, wins: { joust: [], duel: [] }, stats: { joust: 0, duel: 0, lose: 0, kill: 0, rescue: 0 },
    house: false, home: { furn: [], floor: 'wood', wall: 'cream' }, quests: {}, exchange: {}, mate: null, wellT: 0,
    seen: { cyberMapRules:1 }, petSeen: 0, cards: {}, cardNew: 0, chests: {}, flags: {}, dgMax: 0, guide: null, wesT: 0, wesUp: 0,
    bossUpReset: 1, pos: { x: 0, z: 6 }, strayT: 20, custom: {}, doll: Object.assign({}, D.DOLL_DEFAULT), hats: [], presets: [], tpresets: [], qitems: {},
  };
  for (const sp of D.START_PETS) game.addPet(S, sp);
  return S;
};
game.addPet = function (S, sp) { const p = { u: S.nid++, sp }; S.pets.push(p); return p; };
game.load = function () {
  let S = null;
  try { S = JSON.parse(localStorage.getItem(D.SAVE_KEY)); } catch (e) { S = null; }
  if (!S || !S.v) { const n = game.newState(); G.SK.migrate(n); return n; }
  const base = game.newState();
  // 第 147 輪：一次性清除舊版秒殺階級；這版之後累積的階級繼續存檔。
  if (!S.bossUpReset) {
    delete S.bossUp;
    S.bossUpReset = base.bossUpReset;
  }
  // 第 26 輪：舊存檔不要整排紅點、閃爍
  if (S.seen == null && S.story) S.seen = { k: 1, pack: 1, arena: (S.wins && (S.wins.duel || []).length + (S.wins.joust || []).length) ? 1 : 0 };
  if (S.petSeen == null) S.petSeen = (S.nid || 1) - 1;
  for (const k of Object.keys(base)) if (S[k] == null) S[k] = base[k];
  // 舊版賽博區可直接返城，保留已在當地的舊存檔權限；岸線內縮時也能從陸地繼續。
  if (!S.seen.cyberMapRules) {
    if (G.CY.inside(S.pos.x,S.pos.z)) S.seen.cyberEyeTp=1;
    S.seen.cyberMapRules=1;
  }
  if (G.CY.water(S.pos.x,S.pos.z)) {
    const [x,z]=G.CY.arrival;
    S.pos={x,z};
  }
  if (S.pos && ((S.pos.z < -46 && !G.SC.roomAt(S.pos.x, S.pos.z)) || !isFinite(S.pos.x))) S.pos = { x: D.PLACES.church.door[0], z: D.PLACES.church.door[1] + 0.8 }; // 在地牢裡關掉遊戲 → 回到教堂
  S.wins = Object.assign({ joust: [], duel: [] }, S.wins);
  if (G.QI) G.QI.clean(S); // 第 136 輪：舊存檔裡已經換過的道具清掉
  if (!D.ARMORS[S.armor]) S.armor = 'scare'; if (!D.LANCES[S.lance]) S.lance = 'wood'; if (!D.SWORDS[S.sword]) S.sword = 'wood'; if (!D.HORSES[S.horse]) S.horse = 'donkey'; if (!D.SHIELDS[S.shield]) S.shield = 'wood';
  for (const [id, P] of Object.entries(S.custom || {})) { if (!P || !Array.isArray(P.shape) || !P.look) { delete S.custom[id]; continue; } P.n = game.cleanName(P.n) || '???'; D.ridToStats(P); D.PETS[id] = P; }
  S.doll = Object.assign({}, D.DOLL_DEFAULT, S.doll || {});
  if (S.duel && !S.bar.length) S.bar = (S.duel.sk || []).slice(); delete S.duel; delete S.autoCan;
  S.stats = Object.assign({ kill: 0, rescue: 0 }, S.stats);
  S.home = Object.assign({ furn: [], floor: 'wood', wall: 'cream' }, S.home || {}); S.home.furn = (S.home.furn || []).filter(f => f && D.FURN[f.t]);
  game.lastSeen = S.lastSeen || 0; // 離線收入用（存檔時會更新成現在）
  S._refund = G.SK.migrate(S);
  S.pets = S.pets.filter(p => D.PETS[p.sp]);
  K.clean(S);
  // 第 59 輪：技能樹配置以前也寫在 S.presets（跟拼圖「記住組合」打架）→ 拆開：有 items 的是拼圖、有 skills 的搬到 S.tpresets
  if (!Array.isArray(S.tpresets)) S.tpresets = [];
  if (Array.isArray(S.presets)) {
    for (const p of S.presets) if (p && typeof p === 'object' && !Array.isArray(p.items) && p.skills) S.tpresets.push(p);
    S.presets = S.presets.map(p => (p && typeof p === 'object' && Array.isArray(p.items) ? p : null));
  } else S.presets = [];
  return S;
};
// 金幣 ⇄ 罐罐（固定匯率，兩個方向一樣，來回換不會變多也不會變少）
//   dir 'toCan'：花 n×10 金幣換 n 罐；'toGold'：花 n 罐換 n×10 金幣
game.exchange = function (dir, n) {
  const S = G.S; n = Math.floor(n); if (!(n > 0)) return false;
  const g = n * D.CAN_RATE;
  if (dir === 'toCan') { if (S.gold < g) return false; S.gold -= g; S.cans += n; }
  else { if (S.cans < n) return false; S.cans -= n; S.gold += g; }
  game.save(); return true;
};
game.exchangeMax = dir => (dir === 'toCan' ? Math.floor(G.S.gold / D.CAN_RATE) : Math.floor(G.S.cans));
game.save = function () { if (game.locked) return; G.MC?.sync(); G.FUEL?.sync(); G.JAY?.sync(); if (G.S) { G.S.lastSeen = Date.now(); if (G.QI) G.QI.clean(G.S); } // 第 136 輪：已經換到 B 的 A 自動消失
  try { localStorage.setItem(D.SAVE_KEY, JSON.stringify(G.S)); } catch (e) { /* 無痕模式 */ } };
game.exportCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(G.S))));
game.importCode = function (txt) {
  const S = JSON.parse(decodeURIComponent(escape(atob(txt.trim()))));
  if (!S || !S.v || !Array.isArray(S.pets)) throw new Error('bad');
  localStorage.setItem(D.SAVE_KEY, JSON.stringify(S));
  game.locked = true;   // 第 45 輪：重新整理前不要再存，不然 beforeunload 會用舊進度蓋掉剛匯入的存檔
};

// 設定
G.settings = Object.assign({ bgmOn: true, bgmVol: 50, pix: 3, lang: G.lang }, (() => { try { return JSON.parse(localStorage.getItem(D.SET_KEY)) || {}; } catch (e) { return {}; } })());
game.saveSettings = () => { try { localStorage.setItem(D.SET_KEY, JSON.stringify(G.settings)); } catch (e) { /* 無痕 */ } };

// 背景音樂要放哪首
game.mood = function () {
  if (G.TD && G.TD._run && G.TD._run()?.state === 'prep') return 'service';
  if (G.UI && ['shelter', 'smith', 'stable'].includes(G.UI.sheet)) return 'service';
  if (!document.getElementById('modal')?.hidden && document.querySelector('#modal .ab-shop')) return 'service';
  if (G.DJ && G.DJ.active()) return 'service';
  if (G.AD && G.AD.active()) return G.AD.mood(); // 第 112 輪：深淵下潛（Boss 追殺時換緊張的曲子）
  if (G.J && G.J.active()) return G.J.active() === 'joust' ? 'joust' : 'duel';
  if (G.CB && G.CB.duel()) return 'duel';
  if (G.AT?.isTown()) return 'village';
  if (G.S && G.S.pos && (G.S.pos.z > D.FOREST.z0 || Math.abs(G.S.pos.x) > 44 || G.S.pos.z < -60)) return 'duel';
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
game.adoptPrice = sp => Math.max(1, Math.ceil(D.PETS[sp].price * D.ADOPT_MUL / D.CAN_RATE)); // 收養要罐罐
game.adopt = function (st) {
  const S = G.S, price = game.adoptPrice(st.sp);
  if (S.cans < price) return false;
  S.cans -= price; game.addPet(S, st.sp); G.W.removeStray(st); game.save();
  return true;
};

// ── 浪浪動物之家：客製認養 ──────────────────────────────────────────
// o：{ kind, breed, pose, coat, pat, name, stats(自訂才有) }
game.poseOf = id => D.POSES.find(p => p.id === id) || D.POSES[0];
game.poseCells = id => game.poseOf(id).shape.join('').replace(/\./g, '').length;
game.statRange = cells => [Math.round(D.statBudget(cells) * 0.85), Math.round(D.statBudget(cells) * 1.15)];
game.customMax = cells => Math.round(D.statBudget(cells) * D.CUSTOM_MAX);
game.rollStats = function (kind, cells) {
  const tot = Math.max(1, Math.round(D.statBudget(cells) * (0.85 + Math.random() * 0.3)));
  const base = kind === 'cat' ? [1.4, 0.8, 1] : [1, 1.2, 1.2], w = base.map(x => x * (0.3 + Math.random() * 1.4)), sw = w.reduce((a, b) => a + b, 0);
  const raw = w.map(x => x / sw * tot), out = raw.map(Math.floor);
  let left = tot - out.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  if (!out[2]) { const j = out.indexOf(Math.max(...out)); out[j]--; out[2]++; }
  return { atk: out[0], def: out[1], hp: out[2] };
};
game.adoptCost = function (o) {
  const cells = game.poseCells(o.pose);
  return Math.ceil((D.BREEDS[o.kind][o.breed].price + D.ADOPT_CELL * cells + (o.custom ? D.CUSTOM_STAT_FEE + D.CUSTOM_STAT_CELL * cells : 0) + (o.mech && D.MECH[o.mech] ? D.CUSTOM_MECH_FEE : 0)) / D.CAN_RATE); // 罐罐
};
game.cleanName = s => String(s || '').replace(/[<>&"'`\\{}]/g, '').trim().slice(0, D.NAME_MAX);
game.petDef = function (o) {
  const B = D.BREEDS[o.kind][o.breed], P = game.poseOf(o.pose), C = D.COATS[o.coat] || D.COATS[B.coat], pat = D.PATTERNS[o.pat] ? o.pat : B.pat;
  const style = Object.assign({}, B.style);
  if (pat === 'point') { style.darkLeg = true; style.darkTail = true; }
  if (o.kind === 'cat' && pat === 'tabby') style.ringTail = true;
  const st = o.stats || { atk: 0, def: 0, hp: 0 };
  return { n: game.cleanName(o.name) || B.n, kind: o.kind, shape: P.shape.slice(), atk: st.atk, def: st.def, hp: st.hp, price: game.adoptCost(o),
    look: { fur: C.fur, dark: C.dark, belly: C.belly, pat, ear: style.ear === 'dog' ? 'point' : style.ear }, style, custom: true, breed: o.breed, pose: P.id, desc: '', special: o.mech && D.MECH[o.mech] ? o.mech : undefined };
};
game.adoptCustom = function (o) {
  const S = G.S, cost = game.adoptCost(o);
  if (S.cans < cost) return null;
  const cells = game.poseCells(o.pose);
  let stats = o.custom ? Object.assign({}, o.stats) : game.rollStats(o.kind, cells);
  if (o.custom) { stats = { atk: stats.atk | 0, def: stats.def | 0, hp: stats.hp | 0 }; const tot = stats.atk + stats.def + stats.hp; if (tot > game.customMax(cells) || Object.values(stats).some(v => v < 0)) return null; }
  const def = game.petDef(Object.assign({}, o, { stats })), id = 'c' + S.nid;
  S.cans -= cost; S.custom[id] = def; D.PETS[id] = def;
  const p = game.addPet(S, id); game.save();
  return p;
};

// ── 主迴圈 ───────────────────────────────────────────────────────────
let last = 0, saveT = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (G.AD && G.AD.active()) { G.AD.tick(dt); return; } // 第 111 輪：深淵下潛（實驗版）的 3D 畫面
  if (G.J && G.J.active()) { G.J.tick(dt); return; }
  if (G.HM && G.HM.isOpen()) { G.HM.tick(dt); return; }
  if (!(G.DJ && G.DJ.frame(dt)) && G.CB) G.CB.tick(dt); // 第 48 輪：訓練場按「設定」時暫停戰鬥
  G.EX.tick();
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
  if (G.CB) G.CB.init();
  G.UI.init();
  if (G.BGM) G.BGM.init();
  requestAnimationFrame(loop);
  addEventListener('beforeunload', game.save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) game.save(); });
};
addEventListener('DOMContentLoaded', game.start);
})();
