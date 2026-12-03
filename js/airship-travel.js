// 世界航線與運河之都。第 90 輪：初始地圖叫「福爾摩沙鬼島」、第一座城叫「運河之都」；市長任務接湖中女神防衛戰（js/tower-defense.js）
window.G = window.G || {};
(function () {
const {A, D, W} = G, T = window.THREE, t = (...args) => G.t(...args);
const AT = G.AT = {};
const centerZ = -645;
const room = {x0:-35, x1:35, z0:centerZ-29, z1:centerZ+29};
const arrival = [0, centerZ+18];
D.SECRET_SCENES.rooms.canalTown = {room, spawn: arrival};
const place = (n, x, z, icon, h = 1.8) => ({
  n, x, z: centerZ+z, npc:[x, centerZ+z], door:[x,centerZ+z+1.3], small:true, talk:true, icon, h
});
Object.assign(D.PLACES, {
  canalDock: place('飛空艇碼頭', 0, 20, '⚓'),
  canalMayor: place('市長', 5.8, -1, '⛲', 2),
  canalBoatman: place('船伕', -21, -3, '🛶'), // 第 105 輪：從房子中間的窄巷移到左邊運河的河岸（橋的北邊）
  canalFlorist: place('花店老闆', 24, -9, '🌷'),
  canalGuard: place('守橋衛兵', 12.2, -13.6, '🛡') // 第 129 輪：原本貼著馬廄，往右移到橋頭
});

const capitalName = '?????';
const NAMES = { home: '福爾摩沙鬼島', canal: '運河之都', kaer: '凱莫堡', cyber: '賽博實驗基地' }; // 第 123 輪：運河之都左下方的凱莫堡 // 第 90 輪：飛過的地方才有名字
const nameOf = id => NAMES[id] ? t(NAMES[id]) : capitalName;
const destinations = [
  {id:'home', x:86, y:64, route:true},
  {id:'canal', x:25, y:40, route:true},
  {id:'north', x:49, y:26},
  {id:'south', x:66, y:78},
  {id:'cyber', x:73, y:39, route:true},
  {id:'kaer', x:15, y:58, route:true} // 第 123 輪：原本的 west 空站改成凱莫堡（要學院學生證）
];
const lighthouse = '<span class="air-beacon" aria-hidden="true"></span>';
const KAER = ['kaer', 'kaerCastle', 'kaerDeep', 'kaerWest', 'kaerEast', 'kaerSouth']; // 第 129 輪：城堡、凱莫堡周邊、運河的船艙都算各自那一站
const current = () => { const r = G.SC.roomAt(W.pos().x, W.pos().z); return r === 'cyberBase' ? 'cyber' : KAER.includes(r) ? 'kaer' : (D.CANAL_ROOMS.includes(r) || r === 'nautilusShip' || r === 'abyssShip') ? 'canal' : 'home'; };
// 第 129 輪：每一張地圖都只有這一顆「飛空艇地圖」按鈕
AT.mapBtn = (sm = false) => `<button class="btn ${sm ? 'sm ' : ''}gold" data-at-open="1">✈ ${t('飛空艇地圖')}</button>`;
AT.isTown = () => D.CANAL_ROOMS.includes(G.SC.roomAt(W.pos().x, W.pos().z));
function showDestination(id, focus = false) {
  const here = current(), selected = destinations.find(d => d.id === id);
  if (!selected) return;
  const thisPort = selected.id === here, available = selected.route;
  const state = thisPort ? '可飛回當地停靠點' : available ? '航線開放' : '目前站台整修，無法過去';
  G.UI.modal(`<section class="air-atlas"><header><h2>${t('飛空艇世界地圖')}</h2><span>${t('目前位置')} · ${nameOf(here)}</span></header>
    <div class="air-atlas-map"><img src="assets/airship-world-map-small.jpg" alt="${t('飛空艇世界地圖')}">
    ${destinations.map(d => `<button type="button" title="${nameOf(d.id)}" aria-label="${nameOf(d.id)} · ${t(d.id === here ? '目前位置' : d.route ? '航線開放' : '目前站台整修，無法過去')}" aria-pressed="${d.id === id}" class="air-atlas-pin ${d.route ? 'open' : ''} ${d.id === here ? 'here' : ''}" style="left:${d.x}%;top:${d.y}%" data-at-dest="${d.id}">${lighthouse}${d.id === id || d.id === here || NAMES[d.id] ? `<small>${nameOf(d.id)}</small>` : ''}</button>`).join('')}</div>
    <footer><div aria-live="polite"><strong>${nameOf(id)}</strong><span>${t(state)}</span></div>
      <div class="mbtns"><button class="btn" data-close>${t('關閉')}</button>${id === 'cyber' ? `<button class="btn" data-cyber-atlas>${t('查看基地地圖')}</button>` : ''}<button class="btn gold" data-at-fly="${id}" ${available ? '' : 'disabled'}>${id==='cyber' && thisPort ? t('飛回賽博主城') : t('飛往 {n}', {n:nameOf(id)})}</button></div></footer></section>`);
  if (focus) document.querySelector(`[data-at-dest="${id}"]`)?.focus();
}
AT.open = () => showDestination(current());
// 第 123 輪：凱莫堡要「學院學生證」（貓學派＋狗學派項鏈）；飛行船長把關
const captainId = () => ({ home: 'airshipStation', canal: 'canalDock', kaer: 'kmDock', cyber: 'canalDock' })[current()];
function captain(lines, buttons) {
  const id = captainId(), img = id === 'kmDock' ? A.npc('canalDock') : A.npc(id);
  G.UI.modal(`<h2>✈ ${t('飛行船長')}</h2><div class="story talk"><img class="pxi canal-portrait" src="${img.toDataURL()}" alt=""><p>${lines.map(s => `「${t(s)}」`).join('<br>')}</p></div><div class="mbtns">${buttons}</div>`);
}
function kaerGate() {
  if (!G.KM.pass()) {
    captain(['凱莫堡？那裡是學院的地盤，沒有「學院學生證」可不能載你過去。', '聽說貓學派和狗學派的學生，身上都會掛著學派的項鏈……'], close());
    return false;
  }
  if (!(G.S.seen ||= {}).kaerPass) {
    captain(['喔？貓學派、狗學派的項鏈你都有了，那就是學院的學生嘛！', '上船吧，我載你過去。到了凱莫堡就乖乖上課，不要再翹課了！'], close() + `<button class="btn gold" data-at-kaer="1">${t('出發')}</button>`);
    return false;
  }
  return true;
}
function fly(id, homeDoor = false, ok = false) {
  if (!destinations.some(d => d.id === id && d.route) || G.CB.duel()) return;
  if (G.DG.active()) { G.UI.toast(t('在地牢裡不能傳送')); return; }
  if (G.DJ.active()) { G.UI.toast(t('在訓練場裡不能傳送，先離開')); return; }
  if (G.TD.active()) { G.UI.toast(t('防衛戰中不能看大地圖、也不能傳送')); return; }
  if (id === 'home') homeDoor = true; // 第 129 輪：飛回鬼島一律到自宅門口（有房子的話）
  if (id === 'kaer' && !ok && !kaerGate()) return;
  const station = D.PLACES.airshipStation.door, house = D.PLACES.house.door;
  const [x,z] = id === 'cyber' ? G.CY.arrival : id === 'kaer' ? G.KM.arrival : id === 'canal' ? arrival : homeDoor ? (G.S.house ? [house[0], house[1]+0.8] : [station[0], station[1]+1]) : [station[0], station[1]+1]; // 第 90 輪：「飛回鬼島」直接到自宅門口
  G.UI.closeModal();
  G.CB.clearMobs();
  W.teleport(x,z);
  for (const [i,u] of G.CB.units.filter(u => u.companion || u.owner).entries()) {
    const near = W.freeNear(x + (i%2 ? 1 : -1) * (1.4 + (i%4)*0.4), z+1.2, 3);
    if (near) { u.x = near.x; u.z = near.z; u.tg = null; }
  }
  G.S.pos = {x,z};
  G.game.save();
  G.UI.hud();
  G.UI.toast(t('抵達 {n}', {n: nameOf(id)}));
}
const lines = {
  canalBoatman:'沿河走可以找到橋。出門前記得看一眼水位，這裡的運河可比街道忙多了。',
  canalFlorist:'河岸的鬱金香開得正好。貓喜歡在花箱旁曬太陽，狗狗每天都要跑過兩座橋。',
  canalGuard:'百鬼夜行要是從水路進來，我們就得守住這幾座橋。市長在廣場等你。'
};
const citizen = (id, body, buttons) => G.UI.modal(`<h2>${t(D.PLACES[id].n)}</h2><div class="story talk"><img class="pxi canal-portrait" src="${A.npc(id).toDataURL()}" alt=""><p>${t(body)}</p></div><div class="mbtns">${buttons}</div>`);
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
AT.enter = id => {
  if (id === 'airshipStation' || id === 'canalDock') AT.open();
  else if (id === 'canalMayor') {
    W.markMayorSeen();
    citizen(id, '每年百鬼夜行，大批怪物都會進攻我們的城鎮。今年怪物海直接湧向城外的湖──守護運河之都的湖中女神被困住了，她一個人擋不住！請你去湖邊營救她，幫她抵禦怪物海。你願意幫忙嗎？',
    `<button class="btn" data-at-mayor="later">${t('好 下次一定')}</button><button class="btn gold" data-at-mayor="start">${t('來吧 現在開打')}</button>`);
  } else if (lines[id]) citizen(id, lines[id], close());
  else return false;
  return true;
};
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.atDest) showDestination(button.dataset.atDest, true);
  if (button.dataset.atFly) fly(button.dataset.atFly);
  if (button.dataset.atKaer) { (G.S.seen ||= {}).kaerPass = 1; fly('kaer', false, true); }
  if (button.dataset.atMayor === 'later') citizen('canalMayor','那就等你準備好了再來。橋上的守衛會先維持巡邏。', close());
  if (button.dataset.atMayor === 'start') G.TD.enter(); // 第 90 輪：湖中女神防衛戰
  if (button.dataset.atHome) fly('home', true);
  if (button.dataset.atOpen) { if (G.MM) G.MM.close(); AT.open(); }
});

const portraits = {};
const npc0 = A.npc;
const wardrobe = {canalDock:['#354f68','#9cb8b1'], canalMayor:['#633c49','#e7bc74'], canalBoatman:['#446b69','#b5a06f'], canalFlorist:['#7d5c79','#e2ac8d'], canalGuard:['#565d6e','#b6bbaf']};
A.npc = (kind, frame = 0) => {
  if (!wardrobe[kind]) return npc0(kind, frame);
  const key = kind + frame%2;
  if (portraits[key]) return portraits[key];
  const c = A.cv(20, 28), g = c.getContext('2d'), [coat, trim] = wardrobe[kind], px = (color,x,y,w,h) => { g.fillStyle=color; g.fillRect(x,y,w,h); };
  px('#292538',5,4,10,22); px('#292538',3,14,14,9); px('#292538',4,6,12,7);
  px(coat,6,14,8,10); px(coat,4,15,3,6); px(coat,13,15,3,6);
  px('#ecbd9d',6,7,8,7); px('#654453',7,10,1,2); px('#654453',12,10,1,2);
  px(coat,5,3,10,5); px(trim,4,7,12,2); px(trim,8,15,4,2); px(trim,9,18,2,4);
  px('#f3c7a9',4,20-(frame%2),2,2); px('#f3c7a9',14,20,2,2);
  px('#3d3647',6,25,3,2); px('#3d3647',11,25,3,2);
  portraits[key]=c;
  return c;
};

const water = [], jets = [];
const bridges = [-12, 1, 15], canals = [-15,15];
AT.localMap = () => { // 第 100 輪：連左右兩邊的淹水淺灘一起畫
  G.UI.modal(`<h2>${t('運河之都')}</h2><canvas class="canal-local-map" width="321" height="147" aria-label="${t('運河之都小地圖')}"></canvas>
    <p class="dim small">⛲ ${t('市長')}　⚓ ${t('飛空艇碼頭')}　🐠 ${t('淹水淺灘')}　● ${t('目前位置')}</p><div class="mbtns">${close()}${G.MM.townBtn('canal')}${AT.mapBtn()}</div>`);
  const canvas = document.querySelector('.canal-local-map'), g = canvas.getContext('2d'), S = 1.5, X0 = -107, Z0 = centerZ - 49;
  const px = x => (x-X0)*S, pz = zz => (zz-Z0)*S;
  g.fillStyle='#24323a'; g.fillRect(0,0,321,147);
  for (const [x0,x1,sand,wat] of [[-107,-35,'#cdbb8a','#6fb2ab'],[35,107,'#b2ae86','#5a9488']]) {
    g.fillStyle=sand; g.fillRect(px(x0),0,(x1-x0)*S,147);
    g.fillStyle=wat; for (let i=0;i<18;i++) { g.beginPath(); g.ellipse(px(x0+4+A.hash(i,1,x0&255)*(x1-x0-8)), pz(Z0+6+A.hash(i,2,x0&255)*86), 4+A.hash(i,3,1)*7, 3+A.hash(i,4,1)*4, 0, 0, Math.PI*2); g.fill(); }
  }
  g.fillStyle='#d6c6a9'; g.fillRect(px(room.x0),pz(room.z0),(room.x1-room.x0)*S,(room.z1-room.z0)*S);
  for(const x of canals) {
    g.fillStyle='#67949a'; g.fillRect(px(x-3.4),pz(room.z0),6.8*S,(room.z1-room.z0)*S);
    g.fillStyle='#967662';
    for(const bridge of bridges) g.fillRect(px(x-3.7),pz(centerZ+bridge-2),7.4*S,4*S);
  }
  g.font='12px sans-serif'; g.textAlign='center'; g.textBaseline='middle';
  g.fillText('⛲',px(0),pz(centerZ)); g.fillText('⚓',px(0),pz(centerZ+22)); g.fillText('🐠',px(-71),pz(centerZ)); g.fillText('🐡',px(71),pz(centerZ));
  const p=W.pos();
  g.beginPath(); g.fillStyle='#b94f31'; g.arc(px(p.x),pz(p.z),4,0,Math.PI*2); g.fill();
};
const z = local => centerZ + local;
function texture(w,h,base,detail) {
  const c = A.cv(w,h), g = c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,w,h); detail(g);
  return c;
}
function facade(x, sz, color, variant) {
  const width=3.6, height=5.3+(variant%3)*.5, depth=4.2;
  W.box(x,0,z(sz),width,height-1.1,depth,color,true);
  const art=texture(28,48,'rgba(0,0,0,0)', g=>{
    const ink='#483940', fill=color, box=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a,b,w,h);};
    for(let i=0;i<4;i++) { const m=i*3; box(ink,2+m,i===3?3:13-m,24-m*2,48-(i===3?3:13-m)); }
    box(fill,3,14,22,34);
    for(let i=0;i<3;i++) box(fill,6+i*3,12-i*3,16-i*6,5);
    for(let j=15;j<47;j+=3) box('#4e3c402a',4+(j%2),j,20,1);
    for(const yy of [17,25,33]) for(const xx of [6,17]) {
      box('#493f49',xx,yy,5,6); box('#e8d9b2',xx+1,yy+1,3,4);
      box('#8da2a4',xx+1,yy+2,3,2); box('#fbe6b0',xx,yy+5,5,1);
    }
    box(ink,11,39,6,9); box('#9a795d',12,40,4,8);
    box('#d5a67b',12,11,4,4);
  });
  const front = new T.Mesh(new T.PlaneGeometry(width+0.15,height), new T.MeshLambertMaterial({map:W.tex(art), alphaTest:.5, side:T.DoubleSide}));
  front.position.set(x,height/2,z(sz)+depth/2+.025); W.scene.add(front);
  W.box(x,height-1.12,z(sz)-.2,width+.2,.22,depth+.15,'#3a3d49');
}
function cylinder(x, y, zz, r, h, color) {
  const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,12),new T.MeshLambertMaterial({color}));
  mesh.position.set(x,y,z(zz)); W.scene.add(mesh); return mesh;
}
AT.build = () => {
  const pavers=texture(128,128,'#aea28f',g=>{
    for(let y=0;y<128;y+=6) for(let x=-6;x<128;x+=12) {
      const u=x+(y%12?6:0);
      g.fillStyle=['#c1b6a2','#b3aa9b','#c8baa4','#a89e91'][(x+y+Math.floor(A.hash(x,y,7)*11)+20)%4];
      g.fillRect(u,y,11,5);
      g.fillStyle='#ded1b53d'; g.fillRect(u,y,8,1);
    }
  });
  const river=texture(64,64,'#426f79',g=>{
    for(let i=0;i<42;i++) {
      g.fillStyle=i%4?'#548690':'#78a5a2';
      g.fillRect(Math.floor(A.hash(i,4,3)*64),Math.floor(A.hash(i,5,3)*64),3+i%8,1);
    }
  });
  W.patch(pavers,0,centerZ,70,58,[7,6],0);
  for(const x of canals) {
    const surface = W.patch(river,x,centerZ,6.8,58,[1,6],.026);
    // 各河段共用水面圖，但持有自己的 UV 位移。
    surface.material.map = surface.material.map.clone(); surface.material.map.needsUpdate = true; water.push(surface.material.map);
    for (const side of [-1,1]) W.box(x+side*3.45,.01,centerZ,.22,.13,58,'#e0cbaa');
    let from = -29;
    for(const bridge of [...bridges,31]) {
      W.solid({x0:x-3.35,x1:x+3.35,z0:z(from),z1:z(bridge-2)});
      from=bridge+2;
      if(bridge>29) continue;
      G.CX.bridge(x,z(bridge));
    }
    for(const [i,bz] of [-21,8,23].entries())G.CX.boat(x,z(bz),i%2);
  }
  const colors=['#a76b58','#9e7865','#74666c','#b48d6a','#886158','#81928b'];
  for(const [row, sz] of [-22, -10, 8, 24].entries()) {
    const xs=row===0 ? [-30,-8,-4,4,8,22,26,30] /* 第 101 輪：-26、-22 讓給冒險者公會 */ : row===2 ? [-30,-26,-22,22,26,30] : [-30,-26,26,30];
    xs.forEach((x,i)=>facade(x,sz,colors[(row+i)%colors.length],i+row));
  }
  facade(-10.4,-5.5,colors[0],1);
  facade(10.4,-5.5,colors[2],2);
  // 中央廣場噴泉、花圃、河邊路燈。
  const plaza=texture(64,64,'#bbaa94',g=>{
    for(let r=5;r<45;r+=5) { g.strokeStyle=r%10?'#d0c0a5':'#ac9a88'; g.lineWidth=1; g.beginPath(); g.arc(32,32,r,0,Math.PI*2); g.stroke(); }
    for(let i=0;i<36;i++) {
      const a=i*Math.PI/18; g.fillStyle=i%2?'#d3c2a3':'#a59180';
      g.fillRect(31+25*Math.cos(a),31+25*Math.sin(a),2,2);
    }
  });
  W.patch(plaza,0,z(1),20,20,[1,1],.014);
  G.CF.build(); // 第 100 輪：三層華麗噴水池＋旁邊的湖中女神（js/canal-fountain.js）
  const flower=texture(28,22,'rgba(0,0,0,0)',g=>{
    g.fillStyle='#795b51';g.fillRect(1,15,26,6);
    for(let i=0;i<6;i++){ const x=4+i*4,y=6+(i%3)*2; g.fillStyle='#667950';g.fillRect(x,y+3,2,10);g.fillStyle=i%2?'#d36977':'#e5ad66';g.fillRect(x-1,y,4,5); }
  });
  for(const [x,zz] of [[-6,3],[7,5],[9,-6],[-10,-7],[-25,6],[25,5],[-5,16],[4,16]]) W.spr(flower,.92,x,z(zz));
  for(const x of [-20,-10,10,20]) for(const zz of [-15,4,18]) {
    W.box(x,0,z(zz),.15,2.45,.15,'#5d5559');
    W.box(x,2.29,z(zz),.37,.39,.37,'#e5be7c');
    W.box(x,2.64,z(zz),.46,.12,.46,'#5d5559');
  }
  G.CX.dock(0,z(24.4));
  G.CX.shops();
  // 第 90 輪：碼頭旁邊漂浮的飛空艇（在碼頭左後方，不擋 NPC）
  dockShip = W.spr(G.AIR.zeppelin(), 3.6, -11, z(25.5), 3.2); dockShip.name = 'canal-zeppelin'; W.pickable(dockShip, 'canalDock');
  for(const [sp,x,zz] of [['kitten',-6,4],['shiba',7,7],['tabby',-23,-4],['husky',22,3],['tabby',-7,-3],['shiba',4,4]]) {
    if (!D.PETS[sp]) continue;
    W.spr(A.stray(sp,0),.88,x,z(zz)); W.shadow(x,z(zz),.3);
  }
};
let time=0, dockShip=null;
AT.tick = dt => {
  if (!AT.isTown()) return;
  time += dt;
  for(const map of water) map.offset.y = (time*.09)%1;
  if (dockShip) { dockShip.position.y = 3.2 + Math.sin(time*1.2)*.3; dockShip.position.x = -11 + Math.sin(time*.7)*.25; dockShip.material.rotation = Math.sin(time*.8)*.015; }
  G.CF.tick(dt, time);
};
})();
