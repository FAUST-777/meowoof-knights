// 第 166 輪：骷髏頭方向盤的戰鬥車（G.CAR）與小紅／小綠的煙火（G.FW）。
// 開車：方向盤是完結道具且效果開著 → 一走出村莊／安全區域就上車。車子體力＝主角 30%，防禦、閃避用主角的（傷害照常走 hit()，
// 扣到主角身上時改扣車子，見 combat.js damage()）。夥伴、召喚物收進車裡（u.stowed：不動、不打、不被打、不畫）。
// 下車或被打爆 → 鎖住，要回到村莊或安全區域（CB.wild() 為 false）才解鎖。
(function () {
const { D, W } = G, T = THREE, t = (...a) => G.t(...a);
const CAR = G.CAR = {}, cfg = D.JAY_CAR, reward = D.JAY_RESCUE.reward;
let driving = false, locked = false, hp = 0, max = 1, model = null, modelId = null, yaw = 0, wasWild = false;
const own = () => !!G.S?.jayCar;
const on = () => own() && G.FQ.on(reward);
CAR.driving = () => driving;
CAR.hp = () => hp; CAR.max = () => max;
const lengths = {};
function build(id) {
  if (model) { W.scene.remove(model); model = null; }
  model = G.JayVehicles.make(id); modelId = id;
  if (!lengths[id]) { // 照實際模型量長寬，縮到約主角身高兩倍
    const box = new T.Box3().setFromObject(model), size = box.getSize(new T.Vector3());
    lengths[id] = Math.max(size.x, size.z) / model.scale.x;
  }
  model.scale.setScalar(cfg.length / lengths[id]);
  W.scene.add(model);
}
const allowed = () => { // 能開車的地方：野外，而且不是比武、守女神、地牢、訓練場
  const CB = G.CB;
  return CB.wild() && !CB.duel() && !CB.down() && !G.TD?.active() && !G.DG?.active() && !G.DJ?.active();
};
function stowable(u, P) { return u !== P && u.team === 0 && u.alive && !u.tdKind && u.kind !== 'escort' && !u.fixed; }
function stow() {
  const P = G.CB.player();
  for (const u of G.CB.units) if (stowable(u, P) && !u.stowed) {
    u.stowed = true; u.peace = true; u.tg = null;
    if (u.s) u.s.visible = false; if (u.sh) u.sh.visible = false; if (u.model) u.model.visible = false; if (u.bar) u.bar.style.display = 'none';
  }
}
function unstow() {
  const P = G.CB.player();
  let i = 0;
  for (const u of G.CB.units) if (u.stowed) {
    u.stowed = false; u.peace = false;
    const a = i++ * 0.9, spot = W.freeNear(P.x + Math.cos(a) * 2, P.z + Math.sin(a) * 2, 3) || P;
    u.x = spot.x; u.z = spot.z;
    if (u.s) u.s.visible = true; if (u.sh) u.sh.visible = true; if (u.model) u.model.visible = true; if (u.bar) u.bar.style.display = '';
  }
}
function enter() {
  const P = G.CB.player();
  driving = true; max = Math.max(1, Math.round(P.max * cfg.hpRatio)); hp = max;
  build(G.S.jayCar.model || 'jeep');
  yaw = Math.atan2(W.travelHeading.x, W.travelHeading.z);
  stow();
  G.CB.refreshBar?.();
  G.UI.toast('🚗 ' + t('上車！夥伴和召喚物都收進車裡了'));
}
CAR.exit = function (why) {
  if (!driving) return;
  driving = false;
  if (model) { W.scene.remove(model); model = null; }
  unstow();
  if (why !== 'town') locked = true;
  if (why === 'wreck') {
    const P = G.CB.player();
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; G.CB.api.fxSpr(G.A.puff(i % 2 ? '#ff9e40' : '#5d4037'), 1.4, [P.x + Math.cos(a) * 2.4, 1.2 + (i % 3) * 0.6, P.z + Math.sin(a) * 2.4], 0.7); }
    G.UI.toast('💥 ' + t('戰鬥車被打爆了！大家被迫下車（回村莊或安全區域再出來才能上車）'));
  } else if (why === 'off') G.UI.toast('🚶 ' + t('下車了（回村莊或安全區域再出來才能上車）'));
  G.CB.refreshBar?.();
};
// 主角受到的傷害改扣車子
CAR.hurt = function (v) {
  if (!driving) return;
  hp -= v;
  if (hp <= 0) { hp = 0; CAR.exit('wreck'); }
};
CAR.tick = function () {
  if (!G.CB.player()) return;
  const wild = allowed();
  if (!on()) { if (driving) CAR.exit('town'); locked = false; wasWild = wild; return; }
  if (!wild) { if (driving) CAR.exit('town'); locked = false; wasWild = false; return; } // 回到村莊／安全區域：解鎖
  if (!driving && !locked) enter();
  if (driving) stow(); // 開車時才出現的（夥伴復活、任務夥伴重生）也收進來
  wasWild = wild;
};
// world.js 每格呼叫：開車時藏主角、擺車子，回傳要不要藏主角
CAR.place = function (p, dt) {
  if (!driving || !model) return false;
  const h = W.travelHeading, want = Math.atan2(h.x, h.z);
  let d = want - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
  yaw += d * Math.min(1, dt * 10);
  model.position.set(p.x, 0, p.z); model.rotation.y = yaw;
  return true;
};
CAR.speedMul = () => (driving ? cfg.speed : 1);
CAR.swapMenu = function () {
  const cur = G.S.jayCar.model || 'jeep';
  G.UI.modal(`<h2>🚗 ${t('換車')}</h2><div class="mbtns" style="flex-direction:column">${cfg.models.map(([id, n]) =>
    `<button class="btn ${id === cur ? 'gold' : ''}" data-carpick="${id}">${id === cur ? '✔ ' : ''}${t(n)}</button>`).join('')}</div>
    <div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div>`);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-carpick]'); if (!b || !own()) return;
  G.S.jayCar.model = b.dataset.carpick; G.game.save(); G.UI.closeModal();
  if (driving) build(G.S.jayCar.model);
  G.UI.toast('🚗 ' + t('換成「{n}」', { n: t(cfg.models.find(m => m[0] === b.dataset.carpick)[1]) }));
});
CAR.buy = function () {
  if (own() || !G.QI.owned(reward)) return false;
  if (G.S.gold < cfg.price) { G.UI.goldShort ? G.UI.goldShort(cfg.price) : G.UI.toast(t('金幣不夠（需要 💰{n}）', { n: cfg.price.toLocaleString() })); return false; }
  G.S.gold -= cfg.price;
  G.S.jayCar = { model: 'jeep' };
  (G.S.finalEffects ||= {})[reward] = true;
  G.game.save(); G.UI.hud();
  G.UI.rewardToast('quest', reward);
  return true;
};

// ── 煙火 ───────────────────────────────────────────────────────────
// 一個 Points 裝全部火花（一次 draw call）。每發煙火：升空的亮點 → 爆開成一圈火花（加重力、慢慢變暗）。
const FW = G.FW = {}, MAXP = 9000;
let pts = null, pos, col, vel, life, life0, base, used = 0, shells = [], running = false, flashEl = null, launchQ = [];
const PALETTE = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb', '#ffab40', '#ffffff', '#ff80ab', '#b2ff59'];
function setup() {
  if (pts) return;
  const geo = new T.BufferGeometry();
  pos = new Float32Array(MAXP * 3); col = new Float32Array(MAXP * 3); vel = new Float32Array(MAXP * 3);
  life = new Float32Array(MAXP); life0 = new Float32Array(MAXP); base = new Float32Array(MAXP * 3);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  pts = new T.Points(geo, new T.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true }));
  pts.frustumCulled = false;
}
function spark(x, y, z, vx, vy, vz, c, l) {
  let i = -1;
  for (let k = 0; k < MAXP; k++) { const j = (used + k) % MAXP; if (life[j] <= 0) { i = j; break; } }
  if (i < 0) return;
  used = (i + 1) % MAXP;
  pos.set([x, y, z], i * 3); vel.set([vx, vy, vz], i * 3); base.set([c.r, c.g, c.b], i * 3); life[i] = life0[i] = l;
}
function burst(x, y, z, size, big) {
  const a = new T.Color(PALETTE[Math.floor(Math.random() * PALETTE.length)]), b = new T.Color(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
  const n = big ? 260 : 150, ring = Math.random() < 0.3;
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    let dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
    if (ring) { dy = 0.15 * (Math.random() - 0.5); const m = Math.hypot(dx, dz) || 1; dx /= m; dz /= m; }
    const sp = size * (0.75 + Math.random() * 0.35);
    spark(x, y, z, dx * sp, dy * sp + 1, dz * sp * 0.6, i % 3 ? a : b, 1.3 + Math.random() * 0.9);
  }
  if (big) for (let i = 0; i < 40; i++) spark(x, y, z, (Math.random() - 0.5) * size * 2, (Math.random() - 0.3) * size * 2, (Math.random() - 0.5) * size, new T.Color('#ffffff'), 0.5 + Math.random() * 0.4);
  if (flashEl && big) { flashEl.style.opacity = '0.35'; setTimeout(() => { if (flashEl) flashEl.style.opacity = '0'; }, 90); }
}
function step(dt) {
  for (const s of shells.slice()) { // 升空
    s.t += dt; const k = Math.min(1, s.t / s.dur);
    const y = s.y0 + (s.y1 - s.y0) * (1 - (1 - k) * (1 - k));
    if (Math.random() < 0.8) spark(s.x + (Math.random() - 0.5) * 0.2, y, s.z, 0, -1.5, 0, s.trail, 0.35);
    if (k >= 1) { burst(s.x, s.y1, s.z, s.size, s.big); shells.splice(shells.indexOf(s), 1); }
  }
  let alive = 0;
  for (let i = 0; i < MAXP; i++) {
    if (life[i] <= 0) { if (col[i * 3] || col[i * 3 + 1] || col[i * 3 + 2]) col.fill(0, i * 3, i * 3 + 3); continue; }
    alive++; life[i] -= dt;
    const j = i * 3, drag = 1 - dt * 1.4;
    vel[j] *= drag; vel[j + 1] = vel[j + 1] * drag - 4.2 * dt; vel[j + 2] *= drag;
    pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt;
    const f = Math.max(0, life[i] / life0[i]), tw = 0.75 + Math.random() * 0.25;
    col[j] = base[j] * f * tw; col[j + 1] = base[j + 1] * f * tw; col[j + 2] = base[j + 2] * f * tw;
  }
  pts.geometry.attributes.position.needsUpdate = true; pts.geometry.attributes.color.needsUpdate = true;
  return alive;
}
function loop(now) {
  const dt = Math.min(0.05, (now - (loop.last || now)) / 1000); loop.last = now;
  const p = W.pos();
  for (const q of launchQ.slice()) if ((q.at -= dt) <= 0) {
    launchQ.splice(launchQ.indexOf(q), 1);
    const c = new T.Color(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
    shells.push({ x: p.x + q.dx, z: p.z + q.dz, y0: 0.5, y1: q.h, t: 0, dur: 0.9 + Math.random() * 0.4, size: q.size, big: q.big, trail: c });
  }
  const alive = step(dt);
  if (alive || shells.length || launchQ.length) { requestAnimationFrame(loop); return; }
  running = false; loop.last = 0; W.scene.remove(pts);
  if (flashEl) { flashEl.remove(); flashEl = null; }
}
FW.launch = function (tier) {
  const c = D.JAY_FIREWORKS[tier]; setup();
  if (!running) { running = true; W.scene.add(pts); requestAnimationFrame(loop); }
  if (c.full && !flashEl) {
    flashEl = document.createElement('div');
    flashEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:#fff8e1;opacity:0;transition:opacity .25s;z-index:40;mix-blend-mode:screen';
    document.body.appendChild(flashEl);
  }
  // 鏡頭在主角南邊 19 公尺、高 21 公尺往北看：煙火放在主角北邊、高 6～15 公尺，整個畫面都看得到
  for (let i = 0; i < c.shells; i++) {
    const big = c.full ? Math.random() < 0.55 : tier === 1 ? Math.random() < 0.3 : false;
    launchQ.push({ at: (i / c.shells) * c.time + Math.random() * 0.25, dx: (Math.random() - 0.5) * 2 * c.spread, dz: -2 - Math.random() * (c.full ? 16 : 10),
      h: 6 + Math.random() * (c.full ? 10 : 7), size: (big ? 7.5 : 5) * (c.full ? 1.2 : 1), big });
    if (c.full && i % 6 === 5) launchQ.push({ at: (i / c.shells) * c.time + 0.15, dx: (Math.random() - 0.5) * c.spread, dz: -6, h: 13, size: 11, big: true }); // 超大朵
  }
};
FW.buy = function (tier) {
  const c = D.JAY_FIREWORKS[tier];
  if (!G.S.seen?.jayFireworks) return false;
  if (G.S.gold < c.price) { G.UI.goldShort ? G.UI.goldShort(c.price) : G.UI.toast(t('金幣不夠（需要 💰{n}）', { n: c.price.toLocaleString() })); return false; }
  G.S.gold -= c.price; G.game.save(); G.UI.hud();
  G.UI.closeModal();
  FW.launch(tier);
  G.UI.toast('🎆 ' + t('慶祝打贏不死老Jay！'));
  return true;
};
})();
