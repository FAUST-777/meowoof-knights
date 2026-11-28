// 第 100 輪：運河之都的三層華麗噴水池、噴水池旁的湖中女神（守女神打過 10 波才出現）、噴水池的「湖中女神」故事（拿金銀裝備）
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, t = (...a) => G.t(...a), AT = G.AT, CF = G.CF = {};
const CZ = -645, GX = -5.1, GZ = CZ + 0.4; // 女神站在噴水池左邊
Object.assign(D.PLACES, {
  canalFountain: { n: '噴水池', x: 0, z: CZ, door: [0, CZ + 4.3], small: true, talk: true, nolabel: true },
  canalGoddess: { n: '湖中女神', x: GX, z: GZ, door: [GX, GZ + 1.5], small: true, talk: true, nolabel: true, labelH: 3.2 },
});
const best = () => (G.S.td && G.S.td.max) || 0;
CF.unlocked = () => best() >= D.CANAL_GOD.need;
D.CANAL_GOD = {
  need: 10,
  // 丟東西進噴水池：守女神打到幾波才會出現這個選項 → 女神送的裝備
  gifts: [
    { id: 'horse', w: 10, icon: '🐴', opt: '故意把一隻普通馬丟進噴水池，讓牠洗個澡……', items: [['horse', 'goldenPegasus'], ['horse', 'silverPegasus']],
      ask: '你掉的，是這匹金色的天馬？還是這匹銀色的天馬？', gold: '金色的天馬', silver: '銀色的天馬',
      give: '呵呵，好貪心的騎士……不過你幫我擋下了那麼多怪物海，兩匹都送給你吧！你那匹普通的馬我也幫牠洗得香香的，還給你了。' },
    { id: 'lance', w: 27, icon: '🔱', opt: '把一根路邊攤買的騎士矛丟進噴水池……', items: [['lance', 'spiralLance']],
      ask: '你掉的，是這根金色的騎士矛？還是這根銀色的騎士矛？', gold: '金色的騎士矛', silver: '銀色的騎士矛',
      give: '全都要？那……就這樣吧！（女神把金色和銀色的騎士矛扭在一起，變成了一根螺旋交織的長矛）兩根合成一根，比較好拿。路邊攤那根我就沒收了。' },
    { id: 'shield', w: 77, icon: '🛡', opt: '把紙糊的盾牌丟進噴水池……', items: [['shield', 'sunKite'], ['shield', 'moonKite']],
      ask: '你掉的，是這面金色的太陽盾？還是這面銀色的月亮盾？', gold: '金色的太陽盾', silver: '銀色的月亮盾',
      give: '你已經陪我守了 77 波怪物海……太陽和月亮，兩面都是你的了。紙糊的盾牌……泡爛了，對不起喔。' },
  ],
};
const has = (type, id) => (G.S[type + 's'] || []).includes(id);
const got = g => g.items.every(([ty, id]) => has(ty, id));

// ── 美術：雕花石材、水面、水簾 ─────────────────────────────────────────
function cv(w, h, fn) { const c = A.cv(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn((x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }, g); return c; }
// 一格雕花面板：上下飾帶＋捲草紋＋中間玫瑰花
const carved = cv(32, 16, p => {
  p(0, 0, 32, 16, '#b8c7d3');
  p(0, 0, 32, 2, '#eef4f8'); p(0, 2, 32, 1, '#c08a1e'); p(0, 13, 32, 1, '#c08a1e'); p(0, 14, 32, 2, '#6d7f90');
  p(1, 4, 30, 8, '#9aaebe'); p(2, 5, 28, 6, '#d3dee6'); p(1, 4, 30, 1, '#55687a'); p(1, 4, 1, 8, '#55687a');
  for (let x = 3; x < 13; x++) { const y = 8 + Math.round(Math.sin(x * 0.9) * 2); p(x, y, 1, 1, '#3f5366'); p(x, y + 1, 1, 1, '#f4f8fb'); }
  for (let x = 19; x < 29; x++) { const y = 8 - Math.round(Math.sin(x * 0.9) * 2); p(x, y, 1, 1, '#3f5366'); p(x, y + 1, 1, 1, '#f4f8fb'); }
  for (const [x, y] of [[5, 6], [9, 10], [21, 6], [25, 10]]) { p(x, y, 2, 1, '#6f8f5a'); p(x + 1, y - 1, 1, 1, '#8fb070'); }
  for (const [x, y] of [[16, 5], [16, 10], [13, 7], [19, 7]]) p(x - 1, y, 2, 2, '#c98f2a');
  p(14, 7, 4, 2, '#e0a92e'); p(15, 6, 2, 4, '#e0a92e'); p(15, 7, 2, 2, '#fff3c4');
  for (let x = 0; x < 32; x += 4) p(x + 1, 0, 2, 1, '#d6c7ad');
});
const water = cv(32, 32, p => {
  p(0, 0, 32, 32, '#2f8fb8');
  for (let i = 0; i < 30; i++) p(Math.floor(A.hash(i, 3, 71) * 30), Math.floor(A.hash(i, 4, 71) * 32), 2 + i % 4, 1, i % 3 ? '#58b6d8' : '#c4f1f4');
});
const curtain = cv(16, 32, p => {
  for (let x = 0; x < 16; x++) for (let y = 0; y < 32; y++) {
    const v = A.hash(x, Math.floor(y / 3), 72);
    if (v > 0.45) p(x, y, 1, 1, v > 0.85 ? 'rgba(225,248,255,.95)' : 'rgba(70,170,215,.8)');
  }
});
let anim = [], drops = [], spray = null, glint = [];
function build() {
  const add = (geo, mat, y, x = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, CZ + z); W.scene.add(m); return m; };
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const marble = lam(0xe4ecf2), marble2 = lam(0x9fb2c2), stone = lam(0x5d6b7a), gold = lam(0xf0b52a), gold2 = lam(0xb07a12);
  const carvedMat = rep => new T.MeshLambertMaterial({ map: W.tex(carved, [rep, 1]) });
  const waterMat = () => { const tx = W.tex(water, [3, 3]); anim.push(tx); return new T.MeshBasicMaterial({ map: tx }); };
  const curtainMat = rep => { const tx = W.tex(curtain, [rep, 1]); anim.push(tx); return new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }); };
  const cyl = (rt, rb, h, seg = 32) => new T.CylinderGeometry(rt, rb, h, seg);
  const ring = (r, y, h, mat, seg = 40) => add(cyl(r, r, h, seg), mat, y);
  const rim = (r, y, tube, mat) => { const m = add(new T.TorusGeometry(r, tube, 8, 48), mat, y); m.rotation.x = -Math.PI / 2; return m; }; // 池緣（空心，看得到水）
  // 底座：兩層台階
  ring(3.85, 0.07, 0.14, stone); ring(3.6, 0.19, 0.12, marble2);
  // 第一層大水池：雕花池壁、金邊池緣
  add(cyl(3.32, 3.42, 0.62, 40), carvedMat(10), 0.56);
  rim(3.4, 0.9, 0.11, marble); ring(3.47, 0.8, 0.07, gold); ring(3.48, 0.27, 0.04, gold2);
  add(new T.CircleGeometry(3.3, 40), waterMat(), 0.88).rotation.x = -Math.PI / 2;
  // 池緣 8 個金頂小石柱＋石球
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + Math.PI / 8, x = Math.cos(a) * 3.5, z = Math.sin(a) * 3.5;
    add(cyl(0.13, 0.16, 0.26, 8), marble, 1.08, x, z); add(new T.SphereGeometry(0.15, 10, 8), marble2, 1.3, x, z); add(new T.ConeGeometry(0.07, 0.16, 8), gold, 1.5, x, z);
  }
  // 中柱 1：花瓶形，上下金環
  add(cyl(0.42, 0.7, 0.5, 24), carvedMat(4), 1.03); add(cyl(0.5, 0.42, 0.62, 24), carvedMat(4), 1.59);
  ring(0.74, 0.8, 0.07, gold, 24); ring(0.56, 1.3, 0.06, gold, 24); ring(0.55, 1.9, 0.08, marble, 24);
  // 第二層：貝殼形大碗
  add(cyl(1.95, 0.55, 0.46, 36), carvedMat(7), 2.17);
  rim(1.96, 2.43, 0.08, marble); ring(1.96, 2.34, 0.06, gold);
  add(new T.CircleGeometry(1.93, 36), waterMat(), 2.41).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, s = add(new T.SphereGeometry(0.16, 8, 6), i % 2 ? marble : marble2, 2.12, Math.cos(a) * 1.78, Math.sin(a) * 1.78); s.scale.set(1, 0.7, 1); } // 碗底的貝殼花邊
  // 4 個朝外吐水的金色魚頭
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4, m = add(new T.ConeGeometry(0.13, 0.32, 8), gold, 2.33, Math.cos(a) * 2.06, Math.sin(a) * 2.06); m.rotation.z = Math.cos(a) * -1.3; m.rotation.x = Math.sin(a) * 1.3; }
  // 中柱 2
  add(cyl(0.28, 0.4, 0.75, 20), carvedMat(3), 2.8); ring(0.36, 3.15, 0.06, gold, 20); ring(0.42, 2.48, 0.06, gold, 20);
  // 第三層小碗
  add(cyl(1.12, 0.3, 0.34, 28), carvedMat(5), 3.36);
  rim(1.1, 3.55, 0.06, marble); ring(1.1, 3.48, 0.04, gold, 28);
  add(new T.CircleGeometry(1.1, 28), waterMat(), 3.54).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, s = add(new T.SphereGeometry(0.1, 8, 6), marble2, 3.27, Math.cos(a) * 1.0, Math.sin(a) * 1.0); s.scale.set(1, 0.7, 1); }
  // 頂端：金色蓮花＋尖頂＋寶珠
  add(cyl(0.12, 0.2, 0.45, 14), marble, 3.78); ring(0.22, 3.98, 0.05, gold, 14);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, m = add(new T.SphereGeometry(0.12, 8, 6), gold, 4.08, Math.cos(a) * 0.16, Math.sin(a) * 0.16); m.scale.set(0.6, 1.3, 0.6); }
  add(new T.SphereGeometry(0.16, 14, 10), gold, 4.22); add(new T.ConeGeometry(0.07, 0.3, 10), gold2, 4.45);
  // 水簾：第三層 → 第二層、第二層 → 第一層
  add(new T.CylinderGeometry(1.2, 1.32, 1.12, 28, 1, true), curtainMat(6), 2.97);
  add(new T.CylinderGeometry(2.08, 2.3, 1.56, 36, 1, true), curtainMat(10), 1.6);
  // 水珠：頂端噴泉往上噴、落回小碗；魚頭吐水的拋物線
  const dm = new T.MeshBasicMaterial({ color: 0xbfeeff });
  for (let i = 0; i < 40; i++) { const d = new T.Mesh(new T.BoxGeometry(0.08, 0.12, 0.08), dm); W.scene.add(d); drops.push({ d, k: i < 16 ? 0 : 1, i }); }
  W.solid({ x0: -3.65, x1: 3.65, z0: CZ - 3.65, z1: CZ + 3.65 });
  // 點噴水池（看不見的點擊範圍）
  const hit = new T.Mesh(new T.CylinderGeometry(3.6, 3.6, 4.6, 16), new T.MeshBasicMaterial({ visible: false }));
  hit.position.set(0, 2.3, CZ); W.scene.add(hit); W.pickable(hit, 'canalFountain');
  // 噴水池左邊的湖中女神（打過 10 波才出現）
  god = W.spr(G.TD.goddessArt(0), 2.6, GX, GZ); god.visible = false; godSh = W.shadow(GX, GZ, 0.5); godSh.visible = false;
}
let god = null, godSh = null, godOn = null, ft = 0, gf = 0;
CF.build = build;
CF.tick = (dt, time) => {
  for (const tx of anim) tx.offset.y = tx.repeat.y === 1 ? (time * 0.9) % 1 : (time * 0.05) % 1;
  for (const o of drops) {
    if (o.k === 0) { const a = o.i / 16 * Math.PI * 2, q = (time * 0.9 + (o.i % 4) * 0.25) % 1, r = q * 0.9; o.d.position.set(Math.cos(a) * r, 4.4 + Math.sin(q * Math.PI) * 0.9 - q * 0.9, CZ + Math.sin(a) * r); }
    else { const j = o.i - 16, f = j % 4, a = f / 4 * Math.PI * 2 + Math.PI / 4, q = (time * 1.1 + Math.floor(j / 4) / 6) % 1, r = 2.15 + q * 0.9; o.d.position.set(Math.cos(a) * r, 2.3 + Math.sin(q * Math.PI) * 0.25 - q * 1.5, CZ + Math.sin(a) * r); }
  }
  const on = CF.unlocked();
  if (on !== godOn) {
    godOn = on; if (god) { god.visible = on; godSh.visible = on; if (on) W.pickable(god, 'canalGoddess'); else W.unpick(god); }
    D.PLACES.canalGoddess.nolabel = !on; W.relabel();
  }
  if (on && god) { ft += dt; if (ft > 0.6) { ft = 0; gf = 1 - gf; W.setSpr(god, G.TD.goddessArt(gf)); } god.position.y = Math.sin(time * 1.6) * 0.06; }
};

// ── 對話 ────────────────────────────────────────────────────────────
const pic = (f = 0) => `<img class="pxi" style="height:72px" src="${G.TD.goddessArt(f).toDataURL()}" alt="">`;
const say = (title, body, btns, face = true) => G.UI.modal(`<h2>${title}</h2><div class="story talk">${face ? pic() : '<span class="big">⛲</span>'}<p>${body}</p></div><div class="mbtns">${btns}</div>`);
const closeBtn = () => `<button class="btn" data-close>${t('關閉')}</button>`;
function goddessTalk() {
  say('💧 ' + t('湖中女神'), `「${t('騎士！謝謝你。多虧你陪我守住了湖，怪物海已經退回去了，運河之都也平安了。我終於可以離開湖邊，到噴水池這裡曬曬太陽。')}」<br>「${t('如果還想一起守湖，隨時跟我說一聲，我們馬上出發！')}」<br><small class="dim">${t('（她偷偷看了一眼噴水池：「要是有東西不小心掉進去……我會幫你撿起來的喔。」）')}</small>`,
    closeBtn() + `<button class="btn gold" data-cf="td">💧 ${t('一起去守湖')}</button>`);
}
function fountainTalk() {
  if (!CF.unlocked()) { say('⛲ ' + t('噴水池'), t('什麼都沒有發生。'), closeBtn(), false); return; }
  const w = best(), opts = D.CANAL_GOD.gifts.filter(g => w >= g.w);
  const btns = opts.map(g => got(g) ? `<button class="btn" disabled>✅ ${t(g.opt)}</button>` : `<button class="btn gold" data-cf="throw:${g.id}">${g.icon} ${t(g.opt)}</button>`).join('');
  G.UI.modal(`<h2>⛲ ${t('噴水池')}</h2><p>${t('三層的噴水池嘩啦嘩啦地流著，池水清澈得發亮。好像可以丟點什麼進去……')}</p><div class="mbtns col">${btns}${closeBtn()}</div>`);
}
function ask(g, again) {
  say('💧 ' + t('湖中女神'), `${again ? '' : `<small class="dim">${t('撲通！池水冒出一陣金色和銀色的光，湖中女神從噴水池裡緩緩升了起來，兩手各捧著一樣東西……')}</small><br>`}「${t(again ? '真的只要一個嗎？你可是幫我守了那麼多波的騎士喔……再想想？' : g.ask)}」`,
    `<button class="btn" data-cf="pick:${g.id}">🥇 ${t(g.gold)}</button><button class="btn" data-cf="pick:${g.id}">🥈 ${t(g.silver)}</button><button class="btn gold big" data-cf="all:${g.id}">✨ ${t('我全都要')}</button>`);
}
function giveAll(g) {
  const S = G.S;
  for (const [ty, id] of g.items) { const k = ty + 's'; (S[k] ||= []); if (!S[k].includes(id)) { S[k].push(id); G.UI.rewardToast(ty, id); } }
  G.game.save(); G.UI.hud();
  const names = g.items.map(([ty, id]) => '🏆 ' + t(G.J.legendItem([ty, id]).n)).join('<br>');
  say('💧 ' + t('湖中女神'), `「${t(g.give)}」<br><b>${names}</b><br><small class="dim">${t('到騎士 → 裝備換上')}</small>`, `<button class="btn gold" data-close>${t('謝謝女神！')}</button>`);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cf]'); if (!b) return;
  const [k, v] = b.dataset.cf.split(':'), g = D.CANAL_GOD.gifts.find(x => x.id === v);
  if (k === 'td') G.TD.enter();
  if (k === 'throw' && g && best() >= g.w && !got(g)) ask(g);
  if (k === 'pick' && g) ask(g, true);
  if (k === 'all' && g && best() >= g.w) giveAll(g);
});
const enter0 = AT.enter;
AT.enter = id => {
  if (id === 'canalFountain') { fountainTalk(); return true; }
  if (id === 'canalGoddess') { if (CF.unlocked()) goddessTalk(); return true; }
  return enter0(id);
};
})();
