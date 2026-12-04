// 第 21 輪：小地圖（G.MM）— 看整張地圖；可以點「自己的家」「浪浪動物之家」直接傳送回去
window.G = window.G || {};
(function () {
const D = G.D, t = (s, p) => G.t(s, p), MM = G.MM = {};
const X0 = -D.SIDE.x1 - 2, X1 = D.SIDE.x1 + 2, Z0 = -48, Z1 = () => D.WORLD_Z + 2;
let root, cv, g, timer = null, k = 2;
const overlayOpen = () => !!root && !root.hidden;
MM.isOpen = () => overlayOpen() || !!G.UI?.modalOpen('map');
MM.modal = html => G.UI.modal(html, false, 'map');
MM.toggle = () => {
  if (G.UI.asking()) return;
  if (MM.isOpen()) MM.close();
  else if (!G.UI.busy()) MM.open();
};
// 可以傳送的地點
const TP = () => [
  ...(G.S.house ? [{ k: 'house', icon: '🏡', n: t('{n} 的家', { n: G.S.name || '???' }) }] : []),
  { k: 'home', icon: '🏠', n: t('浪浪動物之家') },
  ...(G.S.wesUp ? [{ k: 'cabin', icon: '🤠', n: t('神槍手威斯特') }] : []),   // 第 27 輪：開啟 Boss 卡強化之後可以直接飛過去
  ...(G.S.huang && G.S.huang.open ? [{ k: 'huang', icon: '🧥', n: t('皮衣老黃') }] : []),   // 第 37 輪：神秘商店
  ...(G.S.violaTp ? [{ k: 'viola', icon: '🚀', n: t('星際快遞船長') }] : []),                    // 第 37 輪：星際快遞
  ...(G.S.guildTp ? [{ k: 'guild', icon: '🏰', n: t('冒險者公會') }] : []),                      // 第 45 輪：去過公會就能傳送
  ...(G.S.felyneGift ? [{ k: 'felyne', icon: '🐱', n: t('愛嚕嚕貓') }] : []),                      // 第 45 輪：跟愛嚕嚕貓聊完就能傳送
  ...(G.S.jaktTp ? [{ k: 'jakt', icon: '⚔', n: t('惡魔獵人傑克特') }] : []),                     // 第 72 輪：黑暗森林深處
];
// 共用小地圖上的實體傳送點邏輯；區域小地圖（例如凱莫堡校長傳送點）也呼叫這裡。
MM.teleport = (key, label) => {
  const entry = TP().find(p => p.k === key), pl = entry && (entry.at || D.PLACES[key]);
  if (!pl) return false;
  if (G.CB && G.CB.duel()) return false;
  if (G.DG && G.DG.active()) { G.UI.toast(t('在地牢裡不能傳送')); return false; }
  if (G.DJ && G.DJ.active()) { G.UI.toast(t('在訓練場裡不能傳送，先離開')); return false; }
  G.W.teleport(pl.door[0], pl.door[1] + 0.8);
  MM.close();
  G.S.pos = { x: pl.door[0], z: pl.door[1] + 0.8 };
  G.game.save(); G.UI.hud();
  G.UI.toast(t('傳送到「{n}」', { n: label || entry.n }));
  return true;
};
// 第 136 輪：地區村子傳送（D.TOWN_TP）：在某個地區（凱莫堡、運河之都…）打開小地圖，只能傳回「該地區的村子」，不會傳回鬼島
MM.town = () => { const p = G.W.pos(), r = G.SC.roomAt(p.x, p.z); return Object.keys(D.TOWN_TP).find(k => D.TOWN_TP[k].rooms().includes(r)) || null; };
const townLabel=T=>T.label?t(T.label):t('傳送到「{n}」',{n:t(T.n)});
MM.unlockTown=k=>{
  const T=D.TOWN_TP[k];
  if(!T?.flag||T.ok(G.S)) return false;
  (G.S.seen ||= {})[T.flag]=1;
  G.game.save();
  return true;
};
MM.townBtn=(k=MM.town())=>{
  const T=D.TOWN_TP[k];
  return T?.ok(G.S)?`<button class="btn gold" data-mm-town="${k}">${T.icon} ${townLabel(T)}</button>`:'';
};
MM.townMarker=(k,room)=>{
  const T=D.TOWN_TP[k];
  if(!T?.ok(G.S)) return '';
  const [x,z]=T.at(), left=(x-room.x0)/(room.x1-room.x0)*100, top=(z-room.z0)/(room.z1-room.z0)*100;
  if(left<0||left>100||top<0||top>100) return '';
  const label=townLabel(T);
  return `<button class="mmtp mm-town-pin" data-mm-town="${k}" title="${label}" aria-label="${label}" style="left:${left}%;top:${top}%">${T.icon}</button>`;
};
MM.mapActions=(k=MM.town(),overlay=false)=>`<div class="mbtns mm-actions">${MM.townBtn(k)}${G.AT.mapBtn()}<button class="btn" ${overlay?'data-mmclose':'data-close'}>${t('關閉')}</button></div>`;
MM.travelTo=([x,z])=>{
  if (G.CB && G.CB.duel()) return false;
  if (G.DG && G.DG.active()) { G.UI.toast(t('在地牢裡不能傳送')); return false; }
  if (G.DJ && G.DJ.active()) { G.UI.toast(t('在訓練場裡不能傳送，先離開')); return false; }
  if (G.TD && G.TD.active()) { G.UI.toast(t('防衛戰中不能看大地圖、也不能傳送')); return false; }
  G.UI.closeModal(); MM.close(); G.CB.clearMobs(); G.W.teleport(x, z);
  for (const [i, u] of G.CB.units.filter(u => u.owner || u.companion || u===G.CB.mate()).entries()) { const s = G.W.freeNear(x + (i % 2 ? 1 : -1) * (1.2 + (i % 3) * .4), z + 1, 3); if (s) { u.x = s.x; u.z = s.z; u.tg = null; } }
  G.S.pos = { x, z }; G.game.save(); G.UI.hud();
  return true;
};
MM.toTown=k=>{
  const T=D.TOWN_TP[k];
  if (!T?.ok(G.S)||MM.town()!==k||!MM.travelTo(T.at())) return false;
  G.UI.toast(t('傳送到「{n}」',{n:t(T.n)}));
  return true;
};
document.addEventListener('click', e => { const b = e.target.closest('[data-mm-town]'); if (b) MM.toTown(b.dataset.mmTown); });
function showMap(title,width,height,town,markers,paint,click) {
  root = document.getElementById('minimap'); root.hidden = false;
  root.innerHTML = `<div class="mmbox"><div class="mmhead"><b>🗺 ${title}</b></div>
    <div class="mmwrap"><canvas id="mmcv" aria-label="${title}" width="${width}" height="${height}"></canvas>${markers}</div>${MM.mapActions(town,true)}</div>`;
  cv = root.querySelector('#mmcv'); g = cv.getContext('2d');
  clearInterval(timer);
  paint();
  timer = setInterval(() => { if (overlayOpen()) paint(); },300);
  root.onclick=e=>{
    if (e.target===root || e.target.closest('[data-mmclose]')) { MM.close(); return; }
    click?.(e);
  };
}
MM.openCyber = (art,room,towns) => {
  G.UI.closeModal();
  const w=room.x1-room.x0,h=room.z1-room.z0;
  const scale=Math.min(740/w,(innerWidth-36)/w,(innerHeight-120)/h);
  const point=(x,z)=>({x:(x-room.x0)*scale,y:(z-room.z0)*scale});
  showMap(t('賽博實驗基地'),Math.round(w*scale),Math.round(h*scale),'cyber',MM.townMarker('cyber',room),()=>{
    g.imageSmoothingEnabled=false;
    g.drawImage(art,0,0,cv.width,cv.height);
    g.textAlign='center'; g.textBaseline='middle';
    for (const town of towns) {
      const pos=point(town.x,town.z), name=t(town.n);
      const hasPin=town.key==='capital'&&D.TOWN_TP.cyber.ok(G.S), labelY=pos.y-(hasPin?31:22);
      g.font='bold 11px sans-serif';
      const labelW=g.measureText(name).width+10;
      g.fillStyle='#f5ead1'; g.strokeStyle='#6f5841'; g.lineWidth=1.5;
      g.beginPath(); g.roundRect(pos.x-labelW/2,labelY,labelW,18,4); g.fill(); g.stroke();
      g.fillStyle='#513d31'; g.fillText(name,pos.x,labelY+9);
      if(!hasPin) { g.font='15px sans-serif'; g.fillText(town.icon,pos.x,pos.y+5); }
    }
    for (const boss of D.FOREST.bosses.filter(b=>b.cyber)) {
      const q=point(boss.x,boss.z);
      g.beginPath(); g.arc(q.x,q.y,7,0,Math.PI*2);
      g.fillStyle='#352a35'; g.fill(); g.strokeStyle='#e9ba62'; g.lineWidth=1; g.stroke();
      g.font='11px sans-serif'; g.fillStyle='#fff'; g.fillText('👑',q.x,q.y);
    }
    const rescue = G.JAY?.pin();
    if (rescue) {
      const q=point(rescue.x,rescue.z);
      g.beginPath(); g.arc(q.x,q.y,7,0,Math.PI*2);
      g.fillStyle='#693739'; g.fill(); g.strokeStyle='#ffd993'; g.lineWidth=1; g.stroke();
      g.font='bold 12px sans-serif'; g.fillStyle='#fff'; g.fillText('!',q.x,q.y);
    }
    frameMap();
    if (G.CY.here()) drawParty(point,4);
  });
};
MM.open = function () {
  const here = G.W.pos();
  if (G.CY.inside(here.x, here.z)) { G.CY.openMap(); return; }
  if (G.SC.roomAt(here.x, here.z) === 'nautilusShip') { G.NT.cabinMap(); return; } // 第 101 輪
  if (G.SC.roomAt(here.x, here.z) === 'abyssShip') { G.NA.map(); return; } // 第 109 輪：新鸚鵡螺號
  if (G.SC.roomAt(here.x, here.z) === 'kaer') { G.KM.map(); return; } // 第 123 輪
  if (G.KF && G.KF.here()) { G.KF.map(); return; } // 第 129 輪：凱莫堡左右下的怪物地圖
  if (G.SC.roomAt(here.x, here.z) === 'kaerDeep' && G.KD) { G.KD.map(); return; } // 第 137 輪
  if (G.SC.roomAt(here.x, here.z) === 'kaerCastle') { G.KC.map(); return; } // 第 124 輪
  if (G.TD && G.TD.active()) { G.UI.toast(t('防衛戰中不能看大地圖、也不能傳送')); return; } // 第 90 輪
  if (G.AT.isTown()) { G.AT.localMap(); return; }
  const H = Z1() - Z0, W = X1 - X0;
  k = Math.max(1.2, Math.min(3.2, Math.min((innerHeight - 150) / H, (innerWidth - 40) / W)));
  const markers = TP().map(p => {
    const pl=p.at||D.PLACES[p.k],q=pos(pl.x,pl.z);
    return `<button class="mmtp" data-mmtp="${p.k}" style="left:${q.x}px;top:${q.y}px">${p.icon}<small>${p.n}</small></button>`;
  }).join('');
  showMap(t('地圖'),Math.round(W*k),Math.round(H*k),null,markers,draw,e=>{
    const b=e.target.closest('[data-mmtp]');
    if (!b) return;
    if (b.dataset.mmtp==='canal') { MM.close(); G.NT.toCanal(); return; } // 第 103 輪
    MM.teleport(b.dataset.mmtp,b.querySelector('small')?.textContent);
  });
  root.querySelector('.mmbox').insertAdjacentHTML('beforeend',`<p class="dim small">${TP().length > 2 ? t('點地圖上的圖示可以直接傳送過去。') : t('點 🏡／🏠 可以直接傳送回去。')}</p>`);
};
MM.close = function () {
  if (root) { root.hidden = true; root.innerHTML = ''; }
  clearInterval(timer);
  if (G.UI?.modalOpen('map')) G.UI.closeModal();
};
// 第 27 輪：區域名字放的位置（火山地帶的名字放在中間）
const pos = (x, z) => ({ x: (x - X0) * k, y: (z - Z0) * k });
function rect(x0, z0, x1, z1, col) { const a = pos(x0, z0), b = pos(x1, z1); g.fillStyle = col; g.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); }
function draw() {
  const F = D.FOREST;
  const SD = D.SIDE;
  g.fillStyle = '#1b1a20'; g.fillRect(0, 0, cv.width, cv.height);
  rect(-42, Z0, 42, F.z0, '#8fd36a'); rect(-42, F.z0, 42, D.SWAMP_Z, '#2f4d2b'); rect(-42, D.SWAMP_Z, 42, D.GRAVE_Z, '#4a4a2c'); rect(-42, D.GRAVE_Z, 42, Z1(), '#3d3741');
  rect(SD.x0 - 4, SD.z0, SD.x1, SD.z1, '#e6c88c'); rect(D.VOLC.x0 - 4, D.VOLC.z0, D.VOLC.x1, D.VOLC.z1, '#5a3a30'); rect(D.VOLC.pass[0], D.VOLC.z0 - 1, D.VOLC.pass[1], D.VOLC.z0 + 1, '#e6c88c');
  rect(D.ICE.x0 - 4, D.ICE.z0, D.ICE.x1, D.ICE.z1, '#dcebf3'); rect(D.ICE.pass[0], D.ICE.z0 - 1, D.ICE.pass[1], D.ICE.z0 + 1, '#5a3a30');
  rect(D.RUINS.x0, D.RUINS.z0, D.RUINS.x1 + 4, D.RUINS.z1, '#cfc6b2'); rect(D.RUINS.pass[0], D.RUINS.z0 - 1, D.RUINS.pass[1], D.RUINS.z0 + 1, '#e7b9a8'); // 第 84 輪：遠古遺跡
  rect(D.REEF.x0, D.REEF.z0, D.REEF.x1 + 4, D.REEF.z1, '#e7b9a8'); rect(D.REEF.pass[0], D.REEF.z0 - 1, D.REEF.pass[1], D.REEF.z0 + 1, '#62666e'); rect(-SD.x1, SD.z0, -SD.x0 + 4, SD.z1, '#62666e');
  rect(40, -SD.gate, SD.x0, SD.gate, '#e9c98f'); rect(-SD.x0, -SD.gate, -40, SD.gate, '#e9c98f');
  // Fixed terrain detail and fine grid keep the markers readable as the player moves.
  g.strokeStyle = 'rgba(244,222,177,.12)'; g.lineWidth = 1;
  g.beginPath();
  for (let x = -100; x <= 100; x += 10) { const p = pos(x, Z0); g.moveTo(p.x, 0); g.lineTo(p.x, cv.height); }
  for (let z = Z0 + 8; z < Z1(); z += 10) { const p = pos(X0, z); g.moveTo(0, p.y); g.lineTo(cv.width, p.y); }
  g.stroke();
  for (let i = 0; i < 530; i++) {
    const x = X0 + (X1 - X0) * G.A.hash(i, 21), z = Z0 + (Z1() - Z0) * G.A.hash(i, 46);
    const p = pos(x, z);
    g.fillStyle = G.A.hash(i, 87) > .5 ? '#fff3cb26' : '#1d252734';
    g.fillRect(Math.floor(p.x), Math.floor(p.y), Math.max(1, Math.round(k)), 1);
  }
  // 路
  g.strokeStyle = '#e9c98f'; g.lineWidth = Math.max(2, k * 1.6); g.beginPath();
  const L = (x0, z0, x1, z1) => { const a = pos(x0, z0), b = pos(x1, z1); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); };
  L(-50, 1.2, 50, 1.4); L(0, -16, 0, 16); L(-2, 12, -2, F.z0); L(-2, 16, 7, 16);
  g.stroke(); g.beginPath();
  for (let z = F.z0; z < Z1() - 2; z += 2) { const a = pos(F.pathX(z), z), b = pos(F.pathX(z + 2), z + 2); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); }
  g.strokeStyle = 'rgba(233,201,143,.55)'; g.stroke();
  // 比武場
  const A_ = D.PLACES.arena, c = pos(A_.x, A_.z); g.fillStyle = '#f2dfae'; g.beginPath(); g.ellipse(c.x, c.y, 15 * k, 11 * k, 0, 0, Math.PI * 2); g.fill();
  // 建築
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${Math.round(10 + k * 2)}px sans-serif`;
  const icon = { airshipStation: '⚓', exchange: '📡', smith: '⚒', stable: '🐴', arena: '🏆', home: '🏠', house: '🏡', guild: '🏰', church: '⛪', dojo: '🥋', cabin: '🤠', paul: '🏜', huang: '🧥', felyne: '🐱', viola: '🚀', jakt: '⚔' };
  for (const [id, p] of Object.entries(D.PLACES)) { if (!icon[id] && !p.chest) continue; const q = pos(p.x, p.z); g.fillText(p.chest ? '🎁' : icon[id], q.x, q.y); }
  for (const B of F.bosses) { if (B.noMap) continue; const q = pos(B.x, B.z); g.fillStyle = '#32222c'; g.beginPath(); g.arc(q.x, q.y, 7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#e9ba62'; g.lineWidth = 1; g.stroke(); g.fillText('👑', q.x, q.y); }
  // 區域名
  g.font = `bold ${Math.round(8 + k * 2)}px sans-serif`; g.fillStyle = 'rgba(255,255,255,.75)';
  for (const z of F.zones) { if (z.noMap) continue; const q = z.depthZ ? pos((z.x0 + z.x1) / 2, z.z0 + 10) : z.x0 != null ? pos((z.x0 + z.x1) / 2, SD.z0 + 6) : pos(30, (z.z0 + z.z1) / 2); g.fillText(t(z.n), q.x - (z.x0 != null ? 0 : 20), q.y); }
  frameMap();
  drawParty(pos,4+k);
}
function frameMap() {
  g.textAlign='left'; g.fillStyle='#ffedc5'; g.font='bold 11px serif'; g.fillText('↑ N',8,12);
  g.lineWidth=2; g.strokeStyle='#c49858'; g.strokeRect(1,1,cv.width-2,cv.height-2);
}
function drawParty(point,radius) {
  const mt=G.CB?.mate();
  if (mt?.alive) {
    const q=point(mt.x,mt.z);
    g.fillStyle='#69f0ae'; g.beginPath(); g.arc(q.x,q.y,radius-1,0,7); g.fill();
  }
  const p=G.W.pos(),q=point(p.x,p.z);
  g.fillStyle='#ff1744'; g.strokeStyle='#fff'; g.lineWidth=2;
  g.beginPath(); g.arc(q.x,q.y,radius,0,7); g.fill(); g.stroke();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && overlayOpen()) MM.close(); });
})();
