// 機殼99課的補給油車。戰鬥單位和 3D 模型共用存檔座標。
(function () {
const { A, D, W, NC } = G, T = THREE;
const FUEL = G.FUEL = {}, cfg = D.FUEL_ESCORT, t = (...args) => G.t(...args);
const leader = 'cyberSq_motoko', raidIds = ['fuelRaidJeep','fuelRaidCoupe','fuelRaidBike'];
const crew = Object.keys(D.TD_SQUAD).map(id => {
  const key = 'cyberSq_'+id, {x,z} = D.PLACES[key];
  return {id,key,x,z};
});
const leaderEntry = NC.entry(leader), caravan = new Set(), guards = new Map(), driver = {leg:-1,path:null,clear:cfg.clear};
const bull = {...cfg,...D.FUEL_ESCORT_BULL}, plans = {1:cfg,2:bull}, reward = 'oldJayOxygenMask';
let routes, truck, ambusher, model, wheels, shadow, notice, wreckTime = 0, placedPhase, bearRig;
const PARK = cfg.park;
// 第 163 輪：送達（arrived／done）的油罐車一律停在固定車位，舊存檔停在眼球上的也會移過去。
const parkOf = s => s?.phase==='arrived' || s?.phase==='done' ? PARK[stageOf(s)===2?'bull':'bear'] : null;
const stageOf = s => s?.stage === 2 ? 2 : 1;
const p0 = () => W.pos();
const resumeLegacy = s => stageOf(s)===2 && s.route!=='capital';
const state = FUEL.state = () => G.S?.fuelEscort;
const active = () => state()?.phase === 'escort';
const ready = () => !!G.FUEL_RAID_ART;
const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
FUEL.marker = () => ready() && !active() && (stageOf(state()) === 1 || state()?.phase !== 'done');
FUEL.npcVisible = id => !active() || (stageOf(state()) === 1 && id !== 'motoko');

const mask = A.cv(32,32), paintMask = mask.getContext('2d');
const dot = (x,y,w,h,c) => A.px(paintMask,x,y,w,h,c);
dot(17,19,7,7,'#161d23'); dot(21,24,7,5,'#161d23'); dot(24,27,6,3,'#161d23');
for(const [x,y] of [[19,19],[19,22],[22,25],[25,26],[28,27]]) dot(x,y,2,2,'#70818a');
dot(2,9,28,6,'#161d23'); dot(4,10,24,2,'#596c74');
dot(7,7,18,14,'#243239'); dot(9,5,14,3,'#243239'); dot(8,8,16,10,'#71888f');
dot(10,9,12,6,'#315762'); dot(10,9,11,2,'#9cd8dc'); dot(11,12,4,1,'#6dafb1');
dot(7,16,18,5,'#364951'); dot(11,20,10,4,'#243239');
dot(13,17,6,5,'#172127'); dot(14,18,4,2,'#9c9c79'); dot(11,21,3,1,'#c68f53');
(G.QUEST_ITEM_ART ||= {})[reward] = mask.toDataURL();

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
  const model=new T.Group(), wheels=[];
  model.name='fuel-escort-truck';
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
  const shadow=W.shadow(0,0,2.4);
  shadow.scale.set(1.3,2.15,1);
  return {model,wheels,shadow};
}
function place(rig,at) {
  rig.model.position.set(at.x,0,at.z);
  rig.model.rotation.y = at.yaw ?? -Math.PI/2;
  rig.shadow.position.set(at.x,.03,at.z);
  rig.shadow.rotation.z = -rig.model.rotation.y;
}
// 熊市那台：第一段送達後就一直停在熊市。
function paintBear(show) {
  if (!show) { if (bearRig) bearRig.model.visible = bearRig.shadow.visible = false; return; }
  bearRig ||= buildTruck();
  bearRig.model.visible = bearRig.shadow.visible = true;
  place(bearRig,PARK.bear);
}
function paint(s, near, dt) {
  if (!near) {
    if (model) model.visible = shadow.visible = false;
    return;
  }
  if (!model) ({model,wheels,shadow}=buildTruck());
  model.visible = shadow.visible = wreckTime <= 0;
  place({model,shadow},s);
  if(truck?.moving) for(const wheel of wheels) wheel.rotation.x += dt*cfg.speed/.78;
}
function clearRaid() {
  for(const m of caravan) if(G.CB.units.includes(m)) G.CB.api.removeUnit(m);
  caravan.clear();
}
function clearAmbush() {
  if(!ambusher) return;
  for(const u of G.CB.units.slice()) {
    if(u===ambusher || u.minionOf===ambusher) G.CB.api.removeUnit(u);
  }
  ambusher=null;
}
function clearGuards() {
  for(const {unit} of guards.values()) if(G.CB.units.includes(unit)) G.CB.api.removeUnit(unit);
  guards.clear();
}
function unload() {
  clearRaid();
  clearAmbush();
  clearGuards();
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
const around = (s,i,r) => {
  const a=2*Math.PI*i/crew.length;
  return atStop([s.x+Math.cos(a)*r,s.z+Math.sin(a)*r]);
};
function moveCrew(s) {
  const stage=stageOf(s), phase=s.phase;
  const key=stage+':'+phase;
  if(placedPhase===key) return;
  placedPhase=key;
  let changed=false;
  const gathered=phase==='arrived' || (stage===2 && phase==='repair');
  for(const [i,member] of crew.entries()) {
    let at=member;
    if(gathered) at=around(parkOf(s)||s,i,8) || member;
    else if(phase==='repair' && member.key===leader) at=atStop([s.x+3.2,s.z+2.2]) || member;
    if(NC.move(member.key,at.x,at.z)) changed=true;
  }
  if(changed) W.relabel();
}
function say(lines, buttons=close()) {
  NC.say('🚓 '+t('機殼99課'),leaderEntry.art,lines,buttons);
}
const accept = (stage, label) => close()+`<button class="btn gold" data-fuel-start="${stage}">${t(label)}</button>`;
const rosterTalk = leaderEntry.enter;
leaderEntry.enter = () => {
  if (!ready()) { rosterTalk(); return; }
  const s=state(), stage=stageOf(s), plan=plans[stage];
  if(s?.phase==='arrived') {
    s.phase='done';
    const give=stage===2 && !G.QI.owned(reward);
    if(give) (G.S.qitems ||= {})[reward]=1;
    G.game.save();
    if(give) G.UI.rewardToast('quest',reward);
    moveCrew(s);
    say(plan.done);
    return;
  }
  if(s?.phase==='done') {
    if(stage===1) {
      const p=W.pos(), [x,z]=D.PLACES[leader].door;
      if(Math.hypot(p.x-x,p.z-z)>3.5) say([plan.done.at(-1)]);
      else say(bull.intro,accept(2,'接受牛市補給護送'));
    } else if (!G.JAY?.offer()) rosterTalk();
    return;
  }
  const retry=s?.phase==='repair';
  say(retry?[plan.retry]:plan.intro,accept(stage,retry?'再挑戰一次':'接受補給護送'));
};
function start(stage) {
  const p=W.pos(), [x,z]=D.PLACES[leader].door, prior=state();
  const retry=prior?.phase==='repair', expected=!prior?1:retry?stageOf(prior):prior.phase==='done' && stageOf(prior)===1?2:0;
  if(!ready() || stage!==expected || !routes?.[stage]?.length || Math.hypot(p.x-x,p.z-z)>3.5) return;
  const plan=plans[stage], origin=retry?prior:routes[stage][0];
  unload();
  const s=G.S.fuelEscort={stage,x:origin.x,z:origin.z,yaw:retry?prior.yaw:-Math.PI/2,leg:retry?prior.leg:1,hp:plan.hp,wave:4,phase:'escort'};
  if(stage===2 && (!retry || !resumeLegacy(prior))) s.route='capital';
  if(retry && prior.ambush) scheduleAmbush(s,plan.ambushes,prior.ambush);
  wreckTime=0; notice=null;
  G.UI.closeModal();
  G.UI.toast(t(stage===1?'委託：護送補給油罐車到熊市':'委託：護送補給油罐車到牛市'));
  G.game.save();
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-fuel-start]');
  if(button) start(+button.dataset.fuelStart);
});
function target(mob) {
  if(!truck?.alive || truck.peace) return null;
  const p=G.CB.player();
  if(mob.escortRaid==='player' && p.alive && !G.CY.safe(p.x,p.z) && Math.hypot(p.x-mob.x,p.z-mob.z)<23) return p;
  return truck;
}
FUEL.spawnRaid = (s, cap, group, chooseTarget, raidKind) => {
  if(G.CY.safe(s.x,s.z)) return;
  const region=D.FOREST.zones.find(q=>q.cyber&&s.x>=q.x0&&s.x<q.x1&&s.z>=q.z0&&s.z<q.z1);
  if(!region) return;
  for (const mob of group) if (!mob.alive || !G.CB.units.includes(mob)) group.delete(mob);
  const count = Math.min(8 + Math.floor(Math.random()*3), cap - group.size);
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
    u.escortRaid = raidKind || (i%3===0?'player':'truck');
    u.escortTarget = chooseTarget;
    u.tg = chooseTarget(u);
    group.add(u);
  }
};
function spawnWave(s, plan) { FUEL.spawnRaid(s, plan.raidCap, caravan, target); }
function scheduleAmbush(s,ambushes,index) {
  const fight=ambushes[index];
  Object.assign(s,{ambush:index,ambushHp:fight.hp,ambushLeft:fight.time});
}
function ambushTick(s,dt,plan) {
  if(!s.ambush) return false;
  const fight=plan.ambushes[s.ambush], name=t(D.MOBS[fight.id].n);
  if(s.ambushHp<=0 || s.ambushLeft<=0) {
    clearAmbush();
    delete s.ambush; delete s.ambushHp; delete s.ambushLeft;
    G.UI.toast(t('「{n}」已退去，補給車隊繼續前進。',{n:name}));
    G.game.save();
    return false;
  }
  if(!ambusher || !G.CB.units.includes(ambusher)) {
    const pt=around(s,0,11);
    const at=pt && !G.CY.safe(pt.x,pt.z) ? pt : s;
    const base=D.FOREST.bosses.find(b=>b.id===fight.id);
    ambusher=G.CB.spawnMob(fight.id,base.lv,at.x,at.z,true);
    Object.assign(ambusher,{max:fight.hp,hp:s.ambushHp,atk:ambusher.atk*fight.atk,escortRaid:'truck',escortTarget:target,tg:truck});
    G.UI.toast(t('「{n}」正在攔截車隊！守住油罐車。',{n:name}));
  }
  s.ambushLeft-=dt;
  return true;
}
function escortGuards(s,dt) {
  const base=bull.guards, p=G.CB.player();
  const leaderAlive=()=>!!guards.get('motoko')?.unit.alive;
  for(const [i,{id}] of crew.entries()) {
    const spot=around(s,i,5.5) || {x:s.x,z:s.z};
    const guard=guards.get(id);
    if(guard?.unit.alive && G.CB.units.includes(guard.unit)) {
      guard.unit.spot=spot;
      if(Math.hypot(guard.unit.x-spot.x,guard.unit.z-spot.z)>17) Object.assign(guard.unit,spot);
      continue;
    }
    if(guard && (guard.wait-=dt)>0) continue;
    const member=D.TD_SQUAD[id];
    const stats={atk:Math.max(base.atk,p.atk)*member.atk,max:Math.round(Math.max(base.hp,p.max)*member.hp),def:Math.max(base.def,p.def)*member.def};
    guards.set(id,{unit:G.TD.convoyGuard(id,spot,stats,leaderAlive),wait:base.revive});
  }
}
function arrive(s,stage) {
  s.phase='arrived';
  Object.assign(s,PARK[stage===2?'bull':'bear']);
  truck.peace=true;
  truck.moving=false;
  clearRaid();
  clearAmbush();
  clearGuards();
  G.UI.toast(t(stage===1?'補給已抵達熊市。跟草刈肉子交談。':'補給已抵達牛市。跟草刈肉子交談。'));
  G.game.save();
}
FUEL.sync = () => {
  const s=state();
  if(!active()) return;
  if(truck?.alive) s.hp=truck.hp;
  if(s.ambush && ambusher) s.ambushHp=ambusher.hp;
};
FUEL.tick = dt => {
  if(!routes) routes={1:cfg.stops.map(atStop),2:bull.stops.map(atStop),legacy:bull.legacyStops.map(atStop)};
  if(truck && !G.CB.units.includes(truck)) unload();
  const s=state()||{...routes[1][0],phase:'waiting'}, stage=stageOf(s), plan=plans[stage];
  const park=parkOf(s);
  if(park && (s.x!==park.x || s.z!==park.z || s.yaw!==park.yaw)) Object.assign(s,park);
  const parked=stage===1 && s.phase==='done' ? routes[2][0] : s;
  const inCity=G.CY.here() && !G.CB.duel() && !G.CB.down();
  paintBear(inCity && (stage===2 || s.phase==='done') && Math.hypot(p0().x-PARK.bear.x,p0().z-PARK.bear.z)<90);
  const stops=resumeLegacy(s) ? routes.legacy : routes[stage];
  const p=W.pos(), dist=Math.hypot(p.x-parked.x,p.z-parked.z);
  moveCrew(s);
  wreckTime=Math.max(0,wreckTime-dt);
  const near=G.CY.here() && dist<48 && !G.CB.duel() && !G.CB.down();
  FUEL.sync();
  if(!near || !active()) {
    if(truck) unload();
    paint(parked,near,dt);
    if(near && notice && !G.UI.busy() && wreckTime<=0) { say([notice]); notice=null; }
    return;
  }
  if(!truck) {
    truck=G.CB.api.mkUnit({x:s.x,z:s.z,hp:s.hp,max:plan.hp,def:plan.def,rad:2.35,h:4.7,team:0,
      kind:'escort',escortCity:true,escortFail:fail,fixed:true,noRegen:true,tdBar:t(plan.name)});
  }
  truck.moving=false;
  const following=dist<28;
  truck.peace=!following;
  if(!following) { clearRaid(); clearAmbush(); clearGuards(); }
  if(following && !G.UI.busy()) {
    if(stage===2) escortGuards(s,dt);
    s.wave-=dt;
    if(s.wave<=0) { spawnWave(s,plan);s.wave=plan.wave; }
    if(!ambushTick(s,dt,plan)) {
      const pt=stops[s.leg];
      if(!pt) { fail(truck,cfg.blocked); return; }
      const x=s.x,z=s.z, result=G.MC.walkRoute(s,driver,pt,plan.speed*dt,truck);
      if(result==='blocked') { fail(truck,cfg.blocked); return; }
      const dx=s.x-x,dz=s.z-z;
      if(Math.hypot(dx,dz)>.01) s.yaw=Math.atan2(dx,dz);
      truck.x=s.x;truck.z=s.z;
      if(result==='reached') {
        const reached=s.leg++;
        if(s.leg>=stops.length) arrive(s,stage);
        else {
          if(plan.ambushes?.[reached]) scheduleAmbush(s,plan.ambushes,reached);
          G.game.save();
        }
      }
    }
  }
  paint(s,true,dt);
};
})();
