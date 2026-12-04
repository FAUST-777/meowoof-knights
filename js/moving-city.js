// 七娜米：鬼島西岸的護送與考古調查。
(function () {
const { A, D, W, NC } = G;
const MC = G.MC = {};
const name = '七娜米', cityName = '移動城市', item = 'ancientEasyCard';
const plans = [
  { x: -102, z: 161 },
  { x: -96, z: 155, scan: true },
  { x: -62, z: 113 }, { x: -62, z: 110 },
  { x: -75, z: 78, scan: true },
  { x: -55, z: 39 }, { x: -55, z: 36 },
  { x: -68, z: -17, scan: true },
  { x: -64, z: -25 },
];
const route = [], raid = new Set();
const maxHP = 36000, scanTime = 4;
const artRoot = 'assets/pending-areas/moving-city/';
const walk = [1, 2, 3, 2];
const t = (s, p) => G.t(s, p);
let art, town, npc, shadow, beam, runtime, burst = 0, notice;
const traversal = { leg: -1, path: null };
let assetFailed = false;

D.QUEST_ITEMS[item] = { n: '古代悠遊卡', desc: '這座島的古代人會搭乘像地底沙蟲一樣的東西，在地下高速移動。據說要餵牠吃這種悠遊卡，才能進到沙蟲肚子裡？' };
{
  const c = A.cv(36, 36), g = c.getContext('2d');
  const p = (x, y, w, h, color) => A.px(g, x, y, w, h, color);
  p(3, 7, 30, 22, '#202630'); p(5, 5, 26, 26, '#202630');
  p(5, 8, 26, 20, '#277b75'); p(7, 7, 22, 2, '#b3e4cb');
  p(7, 10, 22, 15, '#83c3b6'); p(9, 13, 6, 6, '#e7be6b');
  p(10, 15, 4, 1, '#8f6737'); p(11, 13, 1, 6, '#8f6737');
  p(17, 14, 8, 2, '#f4e4a8'); p(20, 16, 6, 2, '#f4e4a8');
  p(17, 18, 5, 2, '#f4e4a8'); p(15, 20, 4, 2, '#f4e4a8');
  p(9, 23, 17, 1, '#345c67'); p(6, 10, 2, 1, '#f2d18b'); p(27, 24, 3, 2, '#c19762');
  G.QUEST_ITEM_ART[item] = c.toDataURL();
}

function loadFrames(src, width, height, count, bottomPad = 0) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      if (image.width !== width * count || image.height !== height) { reject(new Error(src)); return; }
      resolve(Array.from({ length: count }, (_, i) => {
        const c = A.cv(width, height - bottomPad), ctx = c.getContext('2d');
        ctx.drawImage(image, i * width, 0, width, c.height, 0, 0, width, c.height);
        return c;
      }));
    };
    image.onerror = reject;
    image.src = artRoot + src;
  });
}
Promise.all([loadFrames('city-frames.png', 160, 128, 4, 2), loadFrames('nanami/nanami-frames.png', 72, 56, 8, 2)])
  .then(([city, nani]) => { art = { city, nani }; })
  .catch(() => { assetFailed = true; });

const state = () => G.S.movingCity;
const hasPouch = () => G.QI.owned('bearPouch');
const canExchange = () => !!G.S.qitems?.tsmcChip && !hasPouch();
MC.nanamiReady = () => !!art;
MC.nanamiArt = (f, pose) => art.nani[(pose === 'walk' ? 2 : pose === 'hurt' ? 4 : pose === 'attack' ? 6 : 0) + f % 2];
const active = () => state()?.phase === 'escort';
const rest = () => state() || route[0] || plans[0];
const spot = () => {
  const p = rest();
  return W.freeNear(p.x + 2.9, p.z + 2.2, 5) || p;
};
D.PLACES.nanamiEscort = { n: name, x: plans[0].x, z: plans[0].z, door: [plans[0].x, plans[0].z], h: 2.6, labelH: 3.65, talk: true, small: true, nolabel: true, available: () => !!npc?.visible && !active() };
MC.marker = () => !!art && !active() && (state()?.phase !== 'done' || canExchange());
const enter = G.AT.enter;
G.AT.enter = id => {
  if (id !== 'nanamiEscort') return enter(id);
  if (D.PLACES.nanamiEscort.available()) talk();
  return true;
};
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const say = (lines, buttons) => NC.say(t(name), f => art.nani[f],
  hasPouch() ? ['（七娜米的聲音從通訊器傳來。）', ...lines] : lines, buttons);
const exchange = () => canExchange() ? `<button class="btn gold" data-city-trade>${t('交換 TSMC 晶片')}</button>` : '';
function talk() {
  const s = state(), trade = canExchange();
  const chipLine = '那是 TSMC 晶片！我一直在研究這種古代科技。你願意用晶片換我的白熊娃包嗎？按下熊身上的按鈕就能聯絡我。';
  if (trade && s?.phase === 'arrived') {
    say([chipLine], close() + exchange() + `<button class="btn" data-city-finish>${t('領取護送謝禮')}</button>`);
    return;
  }
  finishTalk(trade ? [chipLine] : []);
}
function finishTalk(extra = []) {
  const s = state();
  if (s?.phase === 'arrived') {
    s.phase = 'done';
    (G.S.qitems ||= {})[item] = 1;
    G.game.save();
    G.UI.rewardToast('quest', item);
    say(['謝謝你把移動城市護送到 101！第一階段的考古調查完成了。', '這張古代悠遊卡是在路上的遺跡找到的，送給你。傳說古人拿它餵地底沙蟲，就能搭著沙蟲走。'], close());
    return;
  }
  if (s?.phase === 'done') {
    say(extra.length ? extra : ['101 上方的光還亮著。謝謝你護送我們到這裡，接下來我得整理這一路的考古資料。'], close() + exchange());
    return;
  }
  const intro = [
    '我叫七娜米，是研究古代遺跡技術復興的考古科學家。我把各地古文明留下的技術重新拼起來，這座會走路的城就是目前最大的成果。',
    '古代人會把一種叫「代碼」的文字儲存在 GitHub 的異空間。公開的代碼誰都能讀，也能照作者留下的規則使用。很有趣吧？我還想挖出更多這樣的古代技術。',
    '島上以前最高的建築叫 101，我看到頂樓有奇怪的光。能幫我護送移動城市到 101 左下方嗎？沿路我會停下來掃描，得請你擋住怪物。',
  ];
  say([...extra, ...(s?.phase === 'repair' ? ['我在原地把城修好了。要是你準備好了，我們要再挑戰一次嗎？'] : intro)],
    close() + exchange() + `<button class="btn gold" data-city-start>${t(s?.phase === 'repair' ? '再挑戰一次' : '接受護送任務')}</button>`);
}

function makeRoute() {
  for (const p of plans) {
    // Move decorative points onto walkable ground, keeping the actual mountain passes fixed when open.
    const pt = W.blocked(p.x, p.z) ? W.freeNear(p.x, p.z, 8) : p;
    if (!pt) { route.length = 0; return false; }
    route.push({ ...p, ...pt });
  }
  return true;
}
function clearRaid() {
  for (const mob of raid) if (G.CB.units.includes(mob)) G.CB.api.removeUnit(mob);
  raid.clear();
}
function clearTown() {
  if (town && G.CB.units.includes(town)) G.CB.api.removeUnit(town);
  town = null;
  clearRaid();
}
function start() {
  const prior = state();
  if (!art || !route.length || (prior && prior.phase !== 'repair')) return;
  const pos = prior || route[0];
  G.S.movingCity = { phase: 'escort', x: pos.x, z: pos.z, hp: maxHP, leg: prior?.leg || 1, scan: prior?.scan || 0, wave: 5, boarding: hasPouch() ? 0 : .85 };
  G.UI.closeModal();
  G.UI.toast(t('委託：護送移動城市到 101'));
  G.game.save();
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-city-start]')) start();
  if (e.target.closest('[data-city-finish]') && state()?.phase === 'arrived' && D.PLACES.nanamiEscort.available()) finishTalk();
  if (!e.target.closest('[data-city-trade]') || !canExchange() || !D.PLACES.nanamiEscort.available()) return;
  delete G.S.qitems.tsmcChip;
  G.AC.grant('bearPouch');
  say(['謝謝你！白熊娃包是你的了。現在我先回去整理晶片，有事就用通訊器找我。'],
    close() + `<button class="btn" data-city-continue>${t('查看護送任務')}</button>`);
});
document.addEventListener('click', e => {
  if (e.target.closest('[data-city-continue]') && D.PLACES.nanamiEscort.available()) talk();
});

function spawnCity(s) {
  town = G.CB.api.mkUnit({
    x: s.x, z: s.z, kind: 'escort', escortCity: true, team: 0, fixed: true,
    hp: s.hp, max: maxHP, def: 280, rad: 2.5, h: 7.5, noRegen: true,
    art: (frame, pose) => art.city[pose === 'walk' ? walk[frame] : 0],
    tdBar: t(cityName),
  });
}
function emit(u, colors, height, count, radius) {
  for (let i = 0; i < count; i++) {
    const angle = i * Math.PI * 2 / count;
    G.CB.api.fxSpr(A.puff(colors[i % colors.length]), .55 + (i % 3) * .28,
      [u.x + Math.cos(angle) * radius, height + Math.sin(angle) * radius, u.z + Math.sin(angle) * .7], .45 + .07 * (i % 4));
  }
}
MC.fail = u => {
  if (u !== town || !active()) return;
  const s = state();
  Object.assign(s, { phase: 'repair', x: u.x, z: u.z, hp: 0, scan: s.scan > 0 ? scanTime : 0, boarding: 0 });
  burst = 1.4;
  notice = '移動城市的鍋爐炸了！我會留在這裡整修。等你準備好，再來挑戰一次。';
  emit(u, ['#ff8134', '#ffd67a', '#55545b'], 2.3, 20, 2.1);
  G.game.save();
};
MC.target = mob => {
  if (!town?.alive) return null;
  const player = G.CB.player();
  return mob.escortRaid === 'player' && player.hp > 0 && G.CB.api.dist(player, mob) < 23 ? player : town;
};
function wave(s) {
  const region = D.FOREST.zones.find(q => s.x >= q.x0 && s.x < q.x1 && s.z >= q.z0 && s.z < q.z1);
  if (!region) return;
  for (const mob of raid) if (!mob.alive) raid.delete(mob);
  const tier = 2 + Math.floor(Math.random() * 3);
  const count = Math.min(tier * (region.dens || 1), 12 - raid.size);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, r = 7 + Math.random() * 4;
    const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r;
    const pt = W.blocked(x, z) ? W.freeNear(x, z, 3) : { x, z };
    if (!pt) continue;
    const id = region.mobs[Math.floor(Math.random() * region.mobs.length)];
    const lv = Math.round((region.lv[0] + region.lv[1]) / 2);
    const u = G.CB.spawnMob(id, lv, pt.x, pt.z);
    u.max *= 2; u.hp = u.max; u.atk *= 2; u.def *= 2;
    // Stationary native monsters can advance with the raid.
    u.spd = Math.max(u.spd, 2.2);
    u.escortRaid = i % 2 ? 'player' : 'city';
    u.tg = MC.target(u);
    raid.add(u);
  }
}

function drawScene(s, near) {
  const p = D.PLACES.nanamiEscort, boarding = s.boarding > 0, remote = hasPouch();
  const label = remote ? '移動城市通訊器' : name;
  const relabel = p.n !== label;
  p.n = label;
  if (near && !npc) {
    npc = W.spr(art.nani[0], p.h, p.x, p.z);
    shadow = W.shadow(p.x, p.z, .4);
  }
  const on = near && (!active() || boarding) && burst <= 0;
  if (npc) {
    if (on) {
      if (p.nolabel) W.pickable(npc, 'nanamiEscort');
      const pos = spot();
      p.x = pos.x; p.z = pos.z; p.door = [pos.x, pos.z];
      const jump = boarding ? 1 - s.boarding / .85 : 0;
      npc.position.set(pos.x + (s.x - pos.x) * jump, Math.sin(jump * Math.PI / 2) * 4, pos.z + (s.z - pos.z) * jump);
      shadow.position.set(pos.x, .03, pos.z);
      npc.userData.h = remote ? 1.4 : p.h;
      W.setSpr(npc, remote ? G.AC.intercom : art.nani[boarding ? 2 : Math.floor(performance.now() / 620) % 2]);
    } else if (!p.nolabel) W.unpick(npc);
    npc.visible = on; shadow.visible = on && !boarding;
  }
  if (p.nolabel === on || relabel) { p.nolabel = !on; W.relabel(); }
}
function scanFx(s) {
  if (!beam) {
    const T = THREE;
    beam = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)),
      new T.MeshBasicMaterial({ color: 0x6deef2, transparent: true, opacity: .32, depthWrite: false, side: T.DoubleSide }));
    beam.frustumCulled = false;
    W.scene.add(beam);
  }
  const edge = s.x + 9 * Math.sin((scanTime - s.scan) * 3);
  const a = beam.geometry.attributes.position;
  a.setXYZ(0, s.x + 1.7, 4.3, s.z);
  a.setXYZ(1, edge - 2, .06, s.z + 7);
  a.setXYZ(2, edge + 2, .06, s.z + 7);
  a.needsUpdate = true;
  beam.visible = true;
}
// Both escorts advance through saved route legs while keeping the computed path transient.
MC.walkRoute = (s, driver, goal, step, unit) => {
  if (driver.leg !== s.leg || !driver.path) {
    driver.leg = s.leg;
    driver.path = W.findPath(s.x, s.z, goal.x, goal.z, undefined, driver.clear);
    if (!driver.path?.length) return 'blocked';
  }
  const pt = driver.path[0], dx = pt.x - s.x, dz = pt.z - s.z;
  const distance = Math.hypot(dx,dz);
  if (Math.abs(dx) > .04) unit.face = Math.sign(dx);
  if (distance > step) {
    s.x += dx * step / distance;
    s.z += dz * step / distance;
    unit.moving = true;
    return 'moving';
  }
  s.x = pt.x;
  s.z = pt.z;
  driver.path.shift();
  if (driver.path.length) return 'moving';
  driver.path = null;
  return 'reached';
};
function move(s, dt) {
  const goal = route[s.leg];
  if (!goal) {
    s.phase = 'arrived';
    s.fireworks = 2.7;
    town.peace = true;
    clearRaid();
    G.UI.toast(t('移動城市抵達 101！跟七娜米交談領取謝禮。'));
    G.game.save();
    return;
  }
  const result = MC.walkRoute(s, traversal, goal, 2.25 * dt, town);
  if (result === 'blocked') {
    MC.fail(town);
    notice = '這段路被堵住了。我先在這裡停靠，準備好再試一次。';
  }
  if (result === 'reached') {
    s.leg++;
    s.scan = goal.scan ? scanTime : 0;
    if (goal.scan) G.UI.toast(t('七娜米正在掃描古代遺跡。'));
    G.game.save();
  }
}
MC.tick = dt => {
  if (assetFailed) return;
  if (!art || !W.scene) return;
  if (!route.length && !makeRoute()) { assetFailed = true; return; }
  const s = rest(), player = G.CB.player();
  if (runtime !== state()) {
    runtime = state();
    clearTown(); traversal.path = null;
  }
  const near = !G.CB.duel() && !G.CB.down() && Math.hypot(player.x - s.x, player.z - s.z) < 42;
  if (beam) beam.visible = false;
  if (burst > 0) burst = Math.max(0, burst - dt);
  drawScene(s, near);
  if (!near || (town && !G.CB.units.includes(town)) || (town && !town.alive)) {
    clearTown(); traversal.path = null;
  }
  if (!near) return;
  if (notice && !G.UI.busy()) { say([notice]); notice = null; }
  if (!active()) {
    if (town && !town.peace) clearTown();
    if (!town && burst <= 0) {
      spawnCity({ ...s, hp: maxHP });
      town.peace = true; town.tdBar = '';
    }
    if (s.fireworks > 0) {
      const next = Math.max(0, s.fireworks - dt);
      if (Math.ceil(s.fireworks * 2) !== Math.ceil(next * 2)) emit(s, ['#ffc46c', '#77e9d5', '#fff4c7'], 8 + Math.random() * 2, 13, 2);
      s.fireworks = next;
    }
    return;
  }
  if (!town) spawnCity(s);
  s.hp = town.hp;
  town.moving = false;
  if (s.boarding > 0) { s.boarding = Math.max(0, s.boarding - dt); return; }
  if (G.UI.busy() || Math.hypot(player.x - s.x, player.z - s.z) > 26) return;
  s.wave -= dt;
  if (s.wave <= 0) { wave(s); s.wave = 6.5; }
  if (s.scan > 0) { scanFx(s); s.scan = Math.max(0, s.scan - dt); }
  else move(s, dt);
  town.x = s.x; town.z = s.z;
};
MC.sync = () => { if (town?.alive && active()) state().hp = town.hp; };
})();
