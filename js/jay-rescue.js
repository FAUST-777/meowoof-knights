// 賽博實驗基地的居民，以及兩段補給之後的救援任務。
(function () {
const { A, D, W, NC, CB, FUEL } = G;
const JAY = G.JAY = {}, t = (...args) => G.t(...args);
const { reward, route, site, lv, convoy, tales } = D.JAY_RESCUE;
const leader = 'cyberSq_motoko';
const icon = A.cv(32,32), ctx = icon.getContext('2d');
const dot = (x,y,w,h,c) => A.px(ctx,x,y,w,h,c);
for (let y=1; y<31; y++) for (let x=1; x<31; x++) {
  const r = Math.hypot(x-15.5,y-15.5);
  if (r>9.3 && r<14.8) dot(x,y,1,1,r>13.6||r<10.2 ? '#27202a' : y<16 ? '#b89162' : '#714734');
}
dot(6,15,20,3,'#59414a'); dot(14,18,4,9,'#59414a'); dot(7,15,4,1,'#ce9e62'); dot(21,15,4,1,'#ce9e62');
dot(10,10,12,11,'#29222d'); dot(12,9,8,2,'#29222d'); dot(12,20,8,4,'#29222d');
dot(11,12,10,7,'#cfbf9d'); dot(12,10,8,3,'#eee0bf'); dot(13,19,6,3,'#ac967b');
dot(12,15,3,2,'#332b33'); dot(17,15,3,2,'#332b33'); dot(15,18,2,1,'#59414a');
dot(14,21,1,1,'#59414a'); dot(17,21,1,1,'#59414a');
(G.QUEST_ITEM_ART ||= {})[reward] = icon.toDataURL();

const bearName = '股海沉浮者', bullName = '上色者';
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
function citizenArt(hair, light, outfit, bridal = false) {
  const frames = [0,1].map(f => {
    const c = A.cv(28,37), g = c.getContext('2d');
    const p = (x,y,w,h,color) => A.px(g,x,y,w,h,color);
    const y = 5+f, skin = '#dca385', shine = '#f3c8a4';
    if (bridal) {
      p(7,y-2,14,13,'#c5d8e7'); p(5,y+4,5,15,'#e0e9f1'); p(18,y+4,5,15,'#c7dbe6');
      p(9,y-3,10,2,'#eef1eb'); p(12,y-3,4,1,'#ffffff');
      p(8,16+f,12,10,'#e2e7ef'); p(10,16+f,8,9,'#fff7ee'); p(8,23,12,5,'#eef3ef');
      p(6,27,16,4,'#e5e8ef'); p(4,31,20,4,'#cdd6e4'); p(7,30,12,3,'#f9f4e9');
      p(4,34,20,1,'#fff5e9'); p(9,28,2,5,'#ffffff'); p(15,26,1,7,'#b9c5db');
      p(5,23+f,6,2,skin); p(17,23+f,6,2,skin); p(10,21+f,8,5,'#58866d');
      p(10,21+f,3,2,light); p(14,20+f,3,2,'#fff6e0'); p(15,23+f,3,2,light);
    } else {
      p(7,28,6,7,'#30313b'); p(15,28,6,7,'#30313b'); p(6,34,7,2,'#222330'); p(15,34,7,2,'#222330');
      p(6,16+f,16,14-f,outfit); p(8,18+f,2,9,light); p(18,18+f,2,9,light);
      p(4,20+f,3,8,skin); p(21,20+f,3,8,skin); p(7,27,14,2,'#554339');
      p(11,17+f,6,3,'#efe2d1'); p(12,20+f,4,4,hair);
    }
    p(8,y,12,11,hair); p(9,y+2,10,10,skin); p(10,y+3,8,8,shine);
    p(8,y+1,5,4,hair); p(13,y,7,3,hair); p(9,y-1,8,2,light);
    p(7,y+2,3,7,hair); p(18,y+1,3,10,hair);
    p(10,y+6,2,1,'#332b36'); p(16,y+6,2,1,'#332b36'); p(13,y+9,2,1,'#a95553');
    if (bridal) {
      p(7,y+8,3,6,hair); p(19,y+9,2,5,light); p(8,y,3,2,'#f9e9db'); p(7,y+1,2,2,'#fff6eb');
    } else {
      p(8,y+5,5,2,'#778c94'); p(15,y+5,5,2,'#778c94'); p(13,y+5,2,1,'#44445a');
      p(10,y+5,2,1,'#d1eeef'); p(17,y+5,2,1,'#d1eeef');
    }
    A.outline(c,'#302738');
    return c;
  });
  return f => frames[f%2];
}
function atEye(id,eye,n,dx,dz,art,enter,cond,fn) {
  const {x,z} = D.PLACES[eye];
  NC.add(id,{area:'cyberBase', n, x:x+dx, z:z+dz, h:1.9, art, enter, cond, fn});
}
const bearArt = citizenArt('#50404b','#b7a080','#5b594c');
const bullArt = citizenArt('#723f48','#da7966','#3e7880');
const near = id => {
  const p = W.pos(), [x,z] = D.PLACES[id].door;
  return Math.hypot(p.x-x,p.z-z) <= 3.5;
};
function stockTalk() {
  const i = (G.S.seen.marketTale || 0) % tales.length;
  const [title,line,source] = tales[i];
  G.S.seen.marketTale = (i+1)%tales.length;
  G.game.save();
  NC.say(t(bearName)+' · '+t(title),bearArt,[line],close()
    + `<a class="btn" href="${source}" target="_blank" rel="noopener noreferrer">${t('歷史資料')}</a>`
    + `<button class="btn gold" data-market-tale>${t('再聽一個故事')}</button>`);
}
atEye('bearHistorian','bearEye',bearName,-8,5,bearArt,stockTalk);
atEye('bullColorist','bullEye',bullName,8,5,bullArt,() => NC.say(t(bullName),bullArt,[
  '我的專業是翻滾閃身！一天可以翻十幾萬次，自己都數不完。',
  '我覺得翻滾很健康。來吧，要不要和我一起翻滾運動？',
]));

const state = () => G.S?.jayRescue;
const rescued = () => state()?.phase === 'done' || G.QI.owned(reward);
// 第 166 輪：站在眼球兩側（不被南邊的飛空艇擋住），頭上符號：小紅／小綠 🎆 放煙火、小綠／小紫 🚗 買車、小藍 🎤
const brides = [
  ['jayBrideBlue','小藍','#2553aa','#69a9f9',-7.5,0.5,'🎤',[]],
  ['jayBrideRed','小紅','#af333b','#ef7a73',-5.5,4,'🎆',['fw']],
  ['jayBrideGreen','小綠','#34855a','#8ad491',5.5,4,'🎆🚗',['fw','car']],
  ['jayBridePurple','小紫','#6842a0','#b784ea',7.5,0.5,'🚗',['car']],
];
const mask = 'oldJayOxygenMask', fwOpen = () => !!G.S.seen?.jayFireworks;
const money = n => '💰' + n.toLocaleString();
function brideTalk(n, art, roles) {
  const lines = [
    '謝謝你把我們救出來！我們本來只是吃著火鍋、唱著歌，突然就被打劫擄走了。',
    '還好你馬上就來救我們。回到廣場，總算能安心把那首歌唱完了。',
  ];
  let btns = '';
  if (roles.includes('fw')) {
    if (fwOpen()) { lines.push('要放煙火慶祝打贏不死老Jay嗎？'); btns += D.JAY_FIREWORKS.map((c,i) => `<button class="btn ${i===2?'gold':''}" data-jay-fw="${i}">🎆 ${t(c.n)} ${money(c.price)}</button>`).join(''); }
    else if (G.QI.owned(mask)) { lines.push('咦，那是不死老Jay的氧氣面罩？交給我們，就來放煙火慶祝打贏不死老Jay！'); btns += `<button class="btn gold" data-jay-fwopen>🎆 ${t('交出氧氣面罩，開啟放煙火')}</button>`; }
  }
  if (roles.includes('car')) {
    if (G.S.jayCar) lines.push('戰鬥車開起來怎麼樣？到「騎士 → 任務道具」的骷髏頭方向盤可以開關。');
    else if (G.QI.owned(reward)) { lines.push('你有骷髏頭方向盤了！有方向盤，就可以把剛剛打贏的戰鬥車買回來開。'); btns += `<button class="btn gold" data-jay-car>🚗 ${t('買回戰鬥車')} ${money(D.JAY_CAR.price)}</button>`; }
  }
  NC.say(t(n),art,lines,close()+btns);
}
const brideAt = {};
for (const [id,n,hair,light,dx,dz,fn,roles] of brides) {
  const art = citizenArt(hair,light,null,true);
  brideAt[id] = () => brideTalk(n,art,roles);
  atEye(id,'cyberEye',n,dx,dz,art,brideAt[id],rescued,fn);
}
const nearBride = () => brides.find(([id]) => near(id));
document.addEventListener('click',e => {
  const b = nearBride(); if (!b) return;
  if (e.target.closest('[data-jay-fwopen]') && !fwOpen() && G.QI.owned(mask)) {
    const q = G.S.qitems; if (q[mask] > 0 && --q[mask] <= 0) delete q[mask];
    (G.S.seen ||= {}).jayFireworks = 1; G.game.save();
    G.UI.toast('🎆 ' + t('交出了氧氣面罩，可以放煙火了！'));
    brideAt[b[0]]();
  }
  const fw = e.target.closest('[data-jay-fw]'); if (fw) G.FW.buy(+fw.dataset.jayFw);
  if (e.target.closest('[data-jay-car]') && G.CAR.buy()) brideAt[b[0]]();
});
const delivered = () => FUEL.state()?.stage === 2 && FUEL.state().phase === 'done';
const active = () => state()?.phase === 'active' && !rescued();
JAY.marker = () => delivered() && !state() && !rescued();
JAY.pin = () => active() ? site : null;
JAY.offer = () => {
  if (!delivered() || rescued()) return false;
  const { n, art } = NC.entry(leader);
  if (active()) {
    NC.say(t(n),art,['不死老 Jay 的車隊就在牙當出沒地點的右上方。我把那個區域標在基地地圖上了。']);
  } else {
    NC.say(t(n),art,[
      '兩座城鎮的補給都送到了，謝謝你們。剛剛又收到消息：不死老 Jay 的拾荒者車隊擄走了四個女孩。',
      '車隊正在牙當出沒地點的右上方繞圈。有三台大型戰鬥車，附近還有他們的小車接應。得把三台都打倒，趁亂把女孩救出來。',
    ],close()+`<button class="btn gold" data-jay-start>${t('接受救援委託')}</button>`);
  }
  return true;
};
function start() {
  if (!JAY.marker() || !near(leader)) return;
  const units = Object.fromEntries(convoy.map(({id,mob},i) => [id,{
    ...route[i], hp:Math.round(mob.hp*D.mobScale(lv).hp), leg:(i+1)%route.length, yaw:i*Math.PI/2,
  }]));
  G.S.jayRescue = {phase:'active', units, engaged:false, wave:0, waveLeft:0};
  G.UI.closeModal();
  G.UI.toast(t('委託：救援被不死老 Jay 擄走的女孩'));
  G.game.save();
}
document.addEventListener('click',e => {
  if (e.target.closest('[data-jay-start]')) start();
  if (e.target.closest('[data-market-tale]') && near('bearHistorian')) stockTalk();
});

const cars = new Map(), raiders = new Set();
function saveCar(s, id, u) {
  if (!s?.units[id]) return;
  const saved = s.units[id];
  Object.assign(saved,{x:u.x,z:u.z,hp:Math.max(0,u.hp),yaw:u.yaw,leg:u.leg});
}
JAY.sync = () => { if (active()) for (const [id,u] of cars) saveCar(state(),id,u); };
function unload() {
  if (!cars.size && !raiders.size) return;
  for (const u of [...cars.values(),...raiders]) if (CB.units.includes(u)) CB.api.removeUnit(u);
  cars.clear();
  raiders.clear();
}
function onDeath(u) {
  if (!active()) return;
  const s = state();
  saveCar(s,u.mob,u);
  if (Object.values(s.units).every(saved => saved.hp <= 0)) {
    s.phase = 'done';
    const grant = !G.QI.owned(reward);
    if (grant) (G.S.qitems ||= {})[reward] = 1;
    G.game.save();
    W.relabel();
    G.UI.toast(t('救援成功！四個女孩已到賽博主城廣場。'));
    if (grant) G.UI.rewardToast('quest',reward);
  } else {
    s.engaged = true;
    s.waveLeft = Math.min(s.waveLeft,2);
    G.game.save();
  }
}
function hostilePlayer() {
  const p = CB.player();
  return p.alive && !G.CY.safe(p.x,p.z) ? p : null;
}
function patrol(driver, u, dt, attack) {
  const p = hostilePlayer(), distance = p ? CB.api.dist(p,u) : Infinity;
  const {x,z} = u;
  u.tg = distance < 19 ? p : null;
  if (distance < 17 || u.hurtT < 1) state().engaged = true;
  if (u.pose === 'attack') { u.moving = false; return; }
  if (p && distance <= u.range + (p.rad || 0) && u.t <= 0) {
    attack(u,p);
    u.moving = false;
    return;
  }
  const result = G.MC.walkRoute(u,driver,route[u.leg],u.spd*dt,u);
  u.moving = x !== u.x || z !== u.z;
  if (u.moving) u.yaw = Math.atan2(u.x-x,u.z-z);
  if (result === 'reached') u.leg = (u.leg+1)%route.length;
}
function spawnCar(s, {id,model}) {
  const saved = s.units[id];
  if (saved.hp <= 0 || cars.has(id) && CB.units.includes(cars.get(id))) return;
  const driver = {leg:-1,path:null,clear:2.5};
  const u = CB.spawnMob(id,lv,saved.x,saved.z,true,false,{
    art:null, model:G.JayVehicles.make(model), escortRaid:'rescue',
    hp:saved.hp, yaw:saved.yaw, leg:saved.leg, onDeath,
    patrolDrive:(unit,dt,attack) => patrol(driver,unit,dt,attack),
  });
  cars.set(id,u);
}
JAY.tick = dt => {
  const p = W.pos();
  if (!active() || !G.CY.here() || CB.duel() || CB.down() || Math.hypot(p.x-site.x,p.z-site.z)>50) {
    JAY.sync();
    unload();
    return;
  }
  const s = state();
  for (const car of convoy) spawnCar(s,car);
  if (!s.engaged || !hostilePlayer() || Math.hypot(p.x-site.x,p.z-site.z)>38) return;
  s.waveLeft -= dt;
  if (s.waveLeft > 0) return;
  s.wave++;
  s.waveLeft = 6.5;
  FUEL.spawnRaid(site,24,raiders,hostilePlayer,'rescue');
};
})();
