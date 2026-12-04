// 機殼99課的補給油車。戰鬥單位和 3D 模型共用存檔座標。
(function () {
const { A, D, W, NC } = G, T = THREE;
const FUEL = G.FUEL = {}, cfg = D.FUEL_ESCORT, t = (...args) => G.t(...args);
const leader = 'cyberSq_motoko', raidIds = ['fuelRaidJeep','fuelRaidCoupe','fuelRaidBike'];
const crew = Object.keys(D.TD_SQUAD).map(id => {
  const key = 'cyberSq_'+id, {x,z} = D.PLACES[key];
  return {key,x,z};
});
const leaderEntry = NC.entry(leader), caravan = new Set(), driver = {leg:-1,path:null};
let stops, truck, model, wheels, shadow, notice, wreckTime = 0, placedPhase;
const state = FUEL.state = () => G.S?.fuelEscort;
const active = () => state()?.phase === 'escort';
const ready = () => !!G.FUEL_RAID_ART;
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
FUEL.marker = () => ready() && !active() && state()?.phase !== 'done';

const raiderFrames = new Map();
A.registerMobArt(Object.fromEntries(raidIds.map(id => [id,(f,pose) => {
  const sprites = G.FUEL_RAID_ART?.[id];
  if (!sprites) return A.mob('cyber_ruin_0',f,pose);
  const [w,h,palette,frames] = sprites, i = (pose==='attack'?4:pose==='hurt'?6:pose==='walk'?2:0)+(f%2);
  const key=id+i;
  if (raiderFrames.has(key)) return raiderFrames.get(key);
  const art=A.cv(w,h), ctx=art.getContext('2d'), image=ctx.createImageData(w,h);
  const pixels=atob(frames[i]), rgb=atob(palette);
  for(let k=0;k<pixels.length;k++){
    const code=pixels.charCodeAt(k);
    if(!code) continue;
    const offset=(code-1)*3;
    image.data.set([rgb.charCodeAt(offset),rgb.charCodeAt(offset+1),rgb.charCodeAt(offset+2),255],k*4);
  }
  ctx.putImageData(image,0,0);
  raiderFrames.set(key,art);
  return art;
}])));

function rustMaterial() {
  const canvas=A.cv(128,64), g=canvas.getContext('2d'), p=(x,y,w,h,c)=>A.px(g,x,y,w,h,c);
  p(0,0,128,64,'#9f7253');
  for(let y=0;y<64;y+=2) for(let x=0;x<128;x+=2) {
    const grain=A.hash(x,y,159), streak=Math.sin(x*.16+y*.11)*Math.cos(y*.14);
    const c=streak>.54?'#ab7e58':streak<-.35?'#855337':grain>.79?'#b38a61':'#98674a';
    p(x,y,2,2,c);
  }
  for(const x of [12,48,88,116]) {
    p(x,0,2,64,'#554842');
    p(x+2,0,1,64,'#c38d52');
    for(let y=2;y<64;y+=7)p(x-1,y,2,2,'#c49666');
  }
  return new T.MeshLambertMaterial({map:W.tex(canvas)});
}
function buildTruck() {
  model=new T.Group();
  model.name='fuel-escort-truck';
  wheels=[];
  const rust=rustMaterial(), iron='#625b50', warm='#98613c', trim='#b59876', metal='#484541', dark='#302e2c';
  const materials=new Map();
  const material=(color,glow=false)=>{
    if (color?.isMaterial) return color;
    const k=color+glow;
    if (!materials.has(k)) materials.set(k,new T.MeshLambertMaterial({color,flatShading:true,emissive:glow?color:0,emissiveIntensity:glow?.85:0}));
    return materials.get(k);
  };
  const part=(geo,color,x,y,z,parent=model,glow=false)=>{
    const m=new T.Mesh(geo,material(color,glow));
    m.position.set(x,y,z);parent.add(m);return m;
  };
  const plate=(w,h,d,c,x,y,z,parent,glow)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,parent,glow);
  const tube=(r1,r2,h,c,x,y,z,parent)=>part(new T.CylinderGeometry(r1,r2,h,16),c,x,y,z,parent);
  plate(3.75,.56,10.75,metal,0,1.04,-.4);
  plate(3.4,.18,6.75,trim,0,1.38,-1.72);
  tube(1.46,1.46,6.38,rust,0,2.89,-1.63).rotation.x=Math.PI/2;
  for(const z of [-4.87,-3.75,-1.1,1.58]) tube(1.5,1.5,.18,iron,0,2.89,z).rotation.x=Math.PI/2;
  for(const z of [-4.96,1.66]) tube(1.29,1.46,.15,warm,0,2.89,z).rotation.x=Math.PI/2;
  tube(.44,.52,.26,trim,0,4.35,-.96);
  tube(.32,.34,.08,metal,0,4.51,-.96);
  plate(3.2,2.06,2.7,rust,0,2.47,3.05);
  plate(3.26,.24,2.74,trim,0,3.61,3.03);
  plate(2.93,.88,1.24,rust,0,1.94,4.59);
  plate(3.66,.36,.38,iron,0,1.23,5.2);
  plate(1.52,.56,.12,dark,0,1.97,5.24);
  for(let x=-.66;x<.72;x+=.18) plate(.055,.51,.09,trim,x,1.97,5.34);
  for(const sign of [-1,1]) {
    plate(.73,.59,.13,iron,sign*1.14,1.99,5.23);
    plate(.49,.32,.06,'#ffe0a0',sign*1.14,2.01,5.32,undefined,true);
    plate(.37,.38,.15,'#cf462d',sign*1.44,1.42,-5.85,undefined,true);
    plate(.08,.82,1.34,'#47585b',sign*1.62,3.05,3.13);
    plate(.12,1.02,1.49,iron,sign*1.67,3.05,3.13);
    plate(.13,.7,1.25,'#536366',sign*1.71,3.05,3.13);
    for(let z=2.62;z<3.77;z+=.27) plate(.08,.79,.08,iron,sign*1.81,3.05,z);
    for(const y of [2.82,3.23]) plate(.09,.07,1.38,trim,sign*1.82,y,3.13);
    plate(.21,.22,5.87,iron,sign*1.56,3.0,-1.6);
    plate(.16,.17,5.82,iron,sign*1.56,3.72,-1.6);
    for(const z of [-4.29,-3.3,-2.33,-1.36,-.39,.58,1.16]) plate(.14,1.28,.11,trim,sign*1.57,3.1,z);
    for(const z of [-3.83,-1.89,3.68]) {
      const wheel=new T.Group();wheel.position.set(sign*1.78,.79,z);model.add(wheel);wheels.push(wheel);
      tube(.78,.78,.61,dark,0,0,0,wheel).rotation.z=Math.PI/2;
      tube(.48,.56,.12,iron,sign*.34,0,0,wheel).rotation.z=Math.PI/2;
      tube(.25,.27,.14,warm,sign*.4,0,0,wheel).rotation.z=Math.PI/2;
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        plate(.06,.06,.06,trim,sign*.43,Math.cos(a)*.38,Math.sin(a)*.38,wheel);
      }
    }
  }
  plate(2.48,.68,.09,'#81908b',0,3.07,4.43);
  for(let x=-1.18;x<=1.22;x+=.25) plate(.06,.76,.055,iron,x,3.08,4.5);
  plate(2.55,.08,.07,iron,0,3.13,4.51);
  tube(.16,.18,2.16,metal,-1.45,3.49,1.51);
  tube(.21,.2,.11,trim,-1.45,4.62,1.51);
  for(const x of [-.42,.42]) plate(.12,2.2,.16,trim,x,2.67,-5.11);
  for(let y=1.7;y<=3.7;y+=.32) plate(.86,.11,.14,iron,0,y,-5.17);
  plate(3.15,.23,.24,iron,0,1.3,-5.72);
  W.scene.add(model);
  shadow=W.shadow(0,0,2.4);
  shadow.scale.set(1.3,2.15,1);
}
function paint(s, near, dt) {
  if (!near) {
    if (model) model.visible = shadow.visible = false;
    return;
  }
  if (!model) buildTruck();
  model.visible = shadow.visible = wreckTime <= 0;
  model.position.set(s.x,0,s.z);
  model.rotation.y = s.yaw ?? -Math.PI/2;
  shadow.position.set(s.x,.03,s.z);
  shadow.rotation.z = -model.rotation.y;
  if(truck?.moving) for(const wheel of wheels) wheel.rotation.x += dt*cfg.speed/.78;
}
function clearRaid() {
  for(const m of caravan) if(G.CB.units.includes(m)) G.CB.api.removeUnit(m);
  caravan.clear();
}
function unload() {
  clearRaid();
  if(truck && G.CB.units.includes(truck)) G.CB.api.removeUnit(truck);
  truck=null;
  driver.path=null;
}
function fail(unit, message = cfg.failed) {
  if(unit!==truck || !active()) return;
  const s = state();
  Object.assign(s,{phase:'repair',hp:0,x:unit.x,z:unit.z});
  wreckTime=1.1;
  notice=message;
  for(let i=0;i<18;i++) {
    const a=i*Math.PI/9;
    G.CB.api.fxSpr(A.puff(i%3===0?'#78635b':i%3===1?'#ffb454':'#e75833'),1.25,
      [s.x+Math.cos(a)*2.5,2+Math.sin(a)*1.3,s.z+Math.sin(a)*2.6],.6);
  }
  G.game.save();
}
const atStop = ([x,z]) => W.blocked(x,z) ? W.freeNear(x,z,7) : {x,z};
function moveCrew(s) {
  const phase=s.phase;
  if(placedPhase===phase) return;
  placedPhase=phase;
  let changed=false;
  const arrived=phase==='arrived';
  for(const [i,member] of crew.entries()) {
    if(!arrived && phase!=='done' && member.key!==leader) continue;
    let at=member;
    if(arrived) {
      const a=2*Math.PI*i/crew.length;
      at=atStop([s.x+Math.cos(a)*8,s.z+Math.sin(a)*8]) || member;
    } else if(phase==='repair') {
      at=atStop([s.x+3.2,s.z+2.2]) || member;
    }
    if(NC.move(member.key,at.x,at.z)) changed=true;
  }
  if(changed) W.relabel();
}
function say(lines, buttons=close()) {
  NC.say('🚓 '+t('機殼99課'),leaderEntry.art,lines,buttons);
}
const rosterTalk = leaderEntry.enter;
leaderEntry.enter = () => {
  if (!ready()) { rosterTalk(); return; }
  const s=state();
  if(s?.phase==='arrived') {
    s.phase='done';
    G.game.save();
  }
  if(s?.phase==='done') { say(cfg.done); return; }
  const retry=s?.phase==='repair';
  say(retry?[cfg.retry]:cfg.intro,close()+`<button class="btn gold" data-fuel-start>${t(retry?'再挑戰一次':'接受補給護送')}</button>`);
};
function start() {
  const p=W.pos(), [x,z]=D.PLACES[leader].door, prior=state();
  if(!ready() || !stops?.length || (prior && prior.phase!=='repair') || Math.hypot(p.x-x,p.z-z)>3.5) return;
  const origin=prior||stops[0];
  G.S.fuelEscort={x:origin.x,z:origin.z,yaw:prior?.yaw??-Math.PI/2,leg:prior?.leg||1,hp:cfg.hp,wave:4,phase:'escort'};
  wreckTime=0; notice=null; driver.path=null;
  G.UI.closeModal();
  G.UI.toast(t('委託：護送補給油罐車到熊市'));
  G.game.save();
}
document.addEventListener('click',e=>{ if(e.target.closest('[data-fuel-start]')) start(); });
function target(mob) {
  if(!truck?.alive || truck.peace) return null;
  const p=G.CB.player();
  if(mob.escortRaid==='player' && p.alive && !G.CY.safe(p.x,p.z) && Math.hypot(p.x-mob.x,p.z-mob.z)<23) return p;
  return truck;
}
function spawnWave(s) {
  if(G.CY.safe(s.x,s.z)) return;
  const region=D.FOREST.zones.find(q=>q.cyber&&s.x>=q.x0&&s.x<q.x1&&s.z>=q.z0&&s.z<q.z1);
  if(!region) return;
  for(const mob of caravan) if(!mob.alive || !G.CB.units.includes(mob)) caravan.delete(mob);
  const count=Math.min(8+Math.floor(Math.random()*3),cfg.raidCap-caravan.size);
  const lv=Math.round((region.lv[0]+region.lv[1])/2), scale=D.mobScale(lv), locals=region.mobs.map(id=>D.MOBS[id]);
  const mean=k=>locals.reduce((total,mob)=>total+mob[k],0)/locals.length;
  for(let i=0;i<count;i++) {
    const a=(i/count+Math.random()*.13)*Math.PI*2,r=8+Math.random()*4;
    const pt=atStop([s.x+Math.cos(a)*r,s.z+Math.sin(a)*r]);
    if(!pt || G.CY.safe(pt.x,pt.z)) continue;
    const u=G.CB.spawnMob(raidIds[i%raidIds.length],lv,pt.x,pt.z);
    u.max=u.hp=Math.round(mean('hp')*scale.hp*1.5);
    u.atk=mean('atk')*scale.atk*1.5;
    u.def=mean('def')*scale.def*1.5;
    u.h=u.s.userData.h=mean('h')*2;
    u.escortRaid=i%3===0?'player':'truck';
    u.escortTarget=target;
    u.tg=target(u);
    caravan.add(u);
  }
}
function arrive(s) {
  s.phase='arrived';
  truck.peace=true;
  truck.moving=false;
  clearRaid();
  G.UI.toast(t('補給已抵達熊市。跟草刈肉子交談。'));
  G.game.save();
}
FUEL.tick = dt => {
  if(!stops) stops=cfg.stops.map(atStop);
  if(truck && !G.CB.units.includes(truck)) unload();
  const s=state()||{...stops[0],phase:'waiting'};
  const p=W.pos(), dist=Math.hypot(p.x-s.x,p.z-s.z);
  moveCrew(s);
  wreckTime=Math.max(0,wreckTime-dt);
  const near=G.CY.here() && dist<48 && !G.CB.duel() && !G.CB.down();
  if(!near || !active()) {
    if(truck) unload();
    paint(s,near,dt);
    if(near && notice && !G.UI.busy() && wreckTime<=0) { say([notice]); notice=null; }
    return;
  }
  if(!truck) {
    truck=G.CB.api.mkUnit({x:s.x,z:s.z,hp:s.hp,max:cfg.hp,def:cfg.def,rad:2.35,h:4.7,team:0,
      kind:'escort',escortCity:true,escortFail:fail,fixed:true,noRegen:true,tdBar:t(cfg.name)});
  }
  s.hp=truck.hp;
  truck.moving=false;
  const following=dist<28;
  truck.peace=!following;
  if(!following) clearRaid();
  if(following && !G.UI.busy()) {
    s.wave-=dt;
    if(s.wave<=0) { spawnWave(s);s.wave=cfg.wave; }
    const pt=stops[s.leg];
    if(!pt) { fail(truck,cfg.blocked); return; }
    const x=s.x,z=s.z, result=G.MC.walkRoute(s,driver,pt,cfg.speed*dt,truck);
    if(result==='blocked') { fail(truck,cfg.blocked); return; }
    const dx=s.x-x,dz=s.z-z;
    if(Math.hypot(dx,dz)>.01) s.yaw=Math.atan2(dx,dz);
    truck.x=s.x;truck.z=s.z;
    if(result==='reached') {
      if(++s.leg>=stops.length) arrive(s);
      else G.game.save();
    }
  }
  paint(s,true,dt);
};
FUEL.sync = () => { if(truck?.alive && active()) state().hp=truck.hp; };
})();
