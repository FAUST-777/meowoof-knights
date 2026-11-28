// 鸚鵡螺號 II・深淵下潛（貓狗騎士的 3D 船冒險階段）
//   玩法沿用《漂浮國度》：45° 斜上方自由航行、區塊無限生成、靠近怪物自動開火、機庫整備
//   跟貓狗騎士共用：金幣（G.S.gold）、存檔（G.S.abyss）、設定視窗、語言、配樂、提示訊息、對話視窗樣式
//   比的是「下潛深度」：停著每秒 +1、航行每秒 +5；越深怪物越強、越痛，Boss 越多（非人形的騎士 Boss 都會下來追殺）
import { createMissiles } from './missiles.js';
import { parts } from './catalog.js';
import { buildShip, mountCounts, sample, starters, weaponLoadout } from './ship.js';
import { createWorld, radarRange } from './world.js';
import { thumb } from './thumbs.js';
const T=THREE, G=window.G, D=G.D, t=(s,p)=>G.t(s,p);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const fmt=n=>Math.round(n).toLocaleString();
const slots=Object.keys(sample), weaponSlots=Object.keys(mountCounts);
const SLOT_N={hull:'船體',bow:'船頭',bridge:'駕駛台',cargo:'貨倉',engine:'引擎',main:'主炮',gun:'副炮',missile:'飛彈盒'};
export const SHOP={parts:['hull','bow','bridge','cargo','engine'],weapons:['main','gun','missile']};

// ── 價格：參考星際快遞的定價；送的、合成的用能力估價 ─────────────────────────
export function price(id){
  const p=parts[id]; if(!p||Object.values(starters).includes(id))return 0;
  if(p.cost)return Math.round(p.cost*2/100)*100;
  const v=p.slot==='hull'?p.hp*90+p.armor*1500:p.slot==='bridge'?(p.eva||0)*4000+(p.acc||0)*900+(p.armor||0)*3000+(p.repr||0)*5000:p.slot==='bow'?(p.armor||0)*2600+(p.eva||0)*2500+(p.rock||0)*120+(p.hpF||0)*400
    :p.slot==='engine'?p.thrust*150+(p.repr||0)*5000:p.slot==='cargo'?p.cap*380:p.type==='missile'?p.dmg/p.cd*2200:p.type==='main'?p.dmg/p.cd*1250:p.dmg/p.cd*900;
  return Math.round(v*1.6/100)*100;
}
// ── 存檔（放在騎士的存檔裡）──────────────────────────────────────────
const allLoadouts=eq=>Object.fromEntries(weaponSlots.map(s=>[s,weaponLoadout(eq,s).filter(id=>parts[id])]));
export function state(){
  const S=G.S, A=S.abyss||(S.abyss={});
  if(!A.equipment){A.equipment={...starters,...allLoadouts(starters)};}
  for(const s of slots){ if(mountCounts[s]){const l=weaponLoadout(A.equipment,s).map(id=>parts[id]?id:starters[s]);while(l.length<mountCounts[s])l.push(starters[s]);A.equipment[s]=l.slice(0,mountCounts[s]);} else if(!parts[A.equipment[s]])A.equipment[s]=starters[s]; }
  A.owned=[...new Set([...(A.owned||[]),...Object.values(starters)])].filter(id=>parts[id]);
  A.look=A.look||{}; A.best=A.best||0; A.depth=A.depth||0; A.skills=A.skills||{};
  if(!Number.isFinite(A.x)){A.x=0;A.z=10;A.yaw=0;}
  if(!Number.isFinite(A.hp))A.hp=stats(A.equipment).hp;
  return A;
}
// ── 船的能力（星際快遞的數值換成潛艇的效果）──────────────────────────────
export function stats(eq){
  const P=s=>parts[eq[s]]||{}, h=P('hull'),b=P('bow'),br=P('bridge'),e=P('engine'),c=P('cargo');
  const armor=(h.armor||0)+(b.armor||0)+(br.armor||0)+(e.armor||0)+(c.armor||0)+(b.rock||0)/10;
  return {
    hp:Math.round((h.hp||150)*(1+(b.hpF||0)/100)),
    armor, guard:Math.min(.6,armor*.025),
    eva:(h.eva||0)+(b.eva||0)+(br.eva||0), dodge:Math.min(.4,((h.eva||0)+(b.eva||0)+(br.eva||0))*.04),
    acc:(br.acc||0), repr:(br.repr||0)+(e.repr||0),
    speed:(10.2+((e.thrust||60)+(c.thrust||0))*.06)*(h.spd||1)*(1+(b.spdK||0)),
    loot:(c.cap||0)*.5,
  };
}
export function statLine(id){
  const p=parts[id], bits=[];
  const add=(icon,v,suf='')=>{if(v)bits.push(icon+' '+v+suf);};
  if(p.slot==='hull'){add('❤',p.hp);add('🛡',p.armor);add('💨',p.eva);add('⚡',p.spd&&'×'+p.spd);}
  else if(p.slot==='bow'){add('🛡',p.armor);add('💨',p.eva);add('🪨',p.rock);add('❤',p.hpF&&'+'+p.hpF+'%');add('⚡',p.spdK&&(p.spdK*100)+'%');}
  else if(p.slot==='bridge'){add('💨',p.eva);add('🎯',p.acc&&'+'+p.acc+'%');add('🛡',p.armor);add('🔧',p.repr);}
  else if(p.slot==='engine'){add('⚡',p.thrust);add('🛡',p.armor);add('🔧',p.repr);}
  else if(p.slot==='cargo'){add('💰',p.cap&&'+'+Math.round(p.cap*.5)+'%');add('🛡',p.armor);add('⚡',p.thrust);}
  else{add('⚔',p.dmg);add('⏱',p.cd+'s');add('🎯',Math.round(p.acc*100)+'%');add('📏',Math.round(p.range*.09)+'m');}
  return bits.join('　');
}
const pname=id=>t(parts[id].n);

// ── 3D 場景 ─────────────────────────────────────────────────────────
let root,view,renderer,scene,camera,world,missileFx,ship=null,A=null,on=false,last=0,elapsed=0,uiTimer=0;
let angle=Math.PI,elevation=Math.PI/4,zoom=40,destination=null,focus=null,pointer=null,hangarOpen=false,preview=false,previewPart=null,selected='hull',selectedMount=0;
const keys=new Set(), monsters=[], projectiles=[], damageLabels=[], cooldown=Object.fromEntries(weaponSlots.map(s=>[s,Array(mountCounts[s]).fill(0)]));
const mapCenter=new T.Vector3(), ray=new T.Raycaster(), origin=new T.Vector3(), flightPlane=new T.Plane(new T.Vector3(0,1,0),0);
const shotGeo=new T.SphereGeometry(1,8,6), shotMats=new Map(), loader=new T.TextureLoader(), monsterTextures=new Map();
const SEA={shark:{n:'深淵鯊魚',w:5,h:2.1,s:1.85},squid:{n:'巨型魷魚',w:5.6,h:3,s:2.25},serpent:{n:'深海巨蛇',w:6,h:3,s:2.75}};
// 非人形的騎士 Boss（深海版）
const BOSSES=['frogking','hydra','bigworm','mspider','cerberus','lavacrab','firespider','tortoise','amm','isopod','nautilus','rjelly','angler','cwhale','bdragon','wdragon','tardi','gshark','plobster','soctopus','seaslug','deepdread','steamClam','steamCrab','steamMantis'];
const bossIds=()=>BOSSES.filter(id=>D.MOBS[id]);
const tier=()=>1+A.depth/420;
let bossT=8, waveT=6, runBossKills=0, saveT=0;

function $(id){return root.querySelector('#'+id);}
function buildDom(){
  root=document.createElement('div');root.id='abyss';
  root.innerHTML=`<canvas id="abView" tabindex="0"></canvas>
  <div class="ab-l"><div class="chip ab-title">⚓ ${t('鸚鵡螺號 II・深淵下潛')}</div>
    <div class="ab-card"><div class="ab-depth"><small>${t('下潛深度')}</small><b id="abDepth">0</b><span>m</span></div>
      <div class="ab-sub">🏆 ${t('最深紀錄')} <b id="abBest">0</b> m　💰 <b id="abGold">0</b></div>
      <div class="ab-sub" id="abDanger"></div></div></div>
  <div class="ab-r"><button class="ibtn" id="abHangar" title="${t('機庫整備')}">🔧</button><button class="ibtn" id="abSkill" title="${t('鸚鵡螺技能')}">⚓</button><button class="ibtn" id="abSet" title="${t('設定')}">⚙</button><button class="btn sm gold" id="abExit">⬆ ${t('浮上返回')}</button></div>
  <div class="ab-radar"><div class="ab-rh">📡 ${t('聲納')}</div><canvas id="abRadar" width="156" height="134"></canvas><div id="abTarget" hidden><span id="abTName"></span><div class="ab-bar"><i id="abTHp"></i></div></div></div>
  <div class="ab-hull"><div>🚢 ${t('船體')} <b id="abHp"></b></div><div class="ab-bar hp"><i id="abHpBar"></i></div></div>
  <div class="ab-ctrl"><span class="chip">${t('點擊航行・WASD 移動・拖曳旋轉・滾輪縮放')}</span><button class="btn sm" id="abStop">⏹ ${t('停船')}</button></div>
  <div id="abDmg"></div>
  <aside id="abHangarBox" class="ab-hangar" hidden><div class="ab-hh"><b>🔧 ${t('機庫整備')}</b><button class="btn sm" id="abHClose">✕</button></div>
    <p class="dim small">${t('沒有的零件，到新鸚鵡螺號找卡蒂雅（船體、配件）或約翰斯（武器）購買。')}</p>
    <div id="abSlots" class="ab-tabs"></div><div id="abMounts" class="ab-tabs"></div><div id="abParts" class="ab-parts"></div><div id="abPaint" class="ab-parts" hidden></div>
    <div class="ab-hf"><button class="btn sm" id="abRotate">⟳ ${t('旋轉預覽')}</button><span>💰 <b id="abHGold"></b></span></div></aside>`;
  document.body.appendChild(root);
  view=$('abView');
}
function init(){
  buildDom();
  renderer=new T.WebGLRenderer({canvas:view,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
  scene=new T.Scene();camera=new T.PerspectiveCamera(48,1,0.15,3100);
  missileFx=createMissiles(scene,camera);
  world=createWorld(scene);
  resize();addEventListener('resize',resize);controls();bindUI();
}
function resize(){ if(!renderer||!on)return; const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix(); }

// ── 開始／結束 ───────────────────────────────────────────────────────
export function start(){
  A=state();
  if(!root)init();
  root.hidden=false;on=true;resize();
  resetField();rebuildShip();mapCenter.set(A.x,0,A.z);
  world.stream(A.x,A.z,spawnEnemy,despawnSector);
  last=performance.now();updateHud();
  G.UI.toast(t('鸚鵡螺號 II，開始下潛！停著每秒 +1 公尺，航行每秒 +5 公尺。'));
}
export function stop(){
  if(!on)return; on=false; hangarClose(); root.hidden=true; keys.clear(); destination=null; G.game.save();
}
export const active=()=>on;
export function mood(){ return monsters.some(m=>m.boss&&m.hp>0&&dist(m)<70)?'joust':'arena'; }
const dist=m=>Math.hypot(m.group.position.x-A.x,m.group.position.z-A.z);

// ── 船 ─────────────────────────────────────────────────────────────
function equipment(){
  const eq={...A.equipment,...allLoadouts(A.equipment)};
  if(previewPart&&mountCounts[previewPart.slot]){eq[previewPart.slot]=[...eq[previewPart.slot]];eq[previewPart.slot][previewPart.mount]=previewPart.id;}
  else if(previewPart)eq[previewPart.slot]=previewPart.id;
  return eq;
}
function rebuildShip(){
  if(!scene)return;
  if(ship){scene.remove(ship.model);ship.disposePaint();}
  ship=buildShip(equipment(),A.look);scene.add(ship.model);
  ship.kinds=missileKinds(); syncShip(0,0);
}
// 每個飛彈台發射不同款的騎士飛彈
const KIND_OF={s_swarm:'s_swarm',s_spiral:'cruise',s_bio:'s_bio',s_drill:'s_drill',s_chick:'auto',s_nova:'s_fat',s_hive:'s_tri',s_xeno:'para',s_fat:'s_fat',s_tri:'s_tri'};
const KINDS=['s_swarm','s_bio','s_drill','s_tri','s_fat','cruise','auto','para'];
function missileKinds(){
  const used=new Set();
  return A.equipment.missile.map(id=>{let k=KIND_OF[id]||'s_swarm';if(used.has(k))k=KINDS.find(x=>!used.has(x))||k;used.add(k);return k;});
}
function syncShip(moving,sway){
  ship.model.position.set(A.x,Math.sin(elapsed*2.1)*0.17,A.z);
  ship.model.rotation.set(0,A.yaw,Math.sin(elapsed*1.13)*0.016+sway*0.07);
  for(const [i,jet] of ship.jets.entries())jet.scale.y=0.83+moving*0.7+Math.sin(elapsed*13+i*1.4)*0.13;
}

// ── 操作 ─────────────────────────────────────────────────────────────
function blocked(x,z){ return world.islands.some(i=>Math.hypot(x-i.x,z-i.z)<i.r*0.93+1.4); }
function controls(){
  const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  addEventListener('keydown',e=>{
    if(!on||e.isComposing||G.UI.busy())return;
    if(e.code==='Escape'&&hangarOpen){hangarClose();return;}
    if(hangarOpen||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||!movement.includes(e.code))return;
    e.preventDefault();e.stopImmediatePropagation();destination=null;keys.add(e.code);
  },true);
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>keys.clear());
  const radar=$('abRadar');
  radar.addEventListener('click',e=>{
    if(hangarOpen)return;const rect=radar.getBoundingClientRect(),scale=radar.height/(radarRange*2);
    destination={x:A.x+((e.clientX-rect.left)*radar.width/rect.width-radar.width/2)/scale,z:A.z+((e.clientY-rect.top)*radar.height/rect.height-radar.height/2)/scale};keys.clear();
  });
  view.onpointerdown=e=>{ if(!e.isPrimary||e.button!==0)return; pointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false}; view.setPointerCapture(e.pointerId); view.focus(); };
  view.onpointermove=e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>6)pointer.moved=true;
    if(pointer.moved){angle-=(e.clientX-pointer.lastX)*0.008;elevation=clamp(elevation+(e.clientY-pointer.lastY)*0.005,0.16,1.18);}
    pointer.lastX=e.clientX;pointer.lastY=e.clientY;
  };
  view.onpointerup=e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    const moved=pointer.moved;pointer=null;if(moved||hangarOpen)return;
    const rect=view.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*2-1,y=1-(e.clientY-rect.top)/rect.height*2;
    ray.setFromCamera(new T.Vector2(x,y),camera);
    const hit=ray.intersectObjects(monsters.filter(m=>m.hp>0).map(m=>m.sprite))[0];
    if(hit){focus=hit.object.userData.monster;const p=focus.group.position;destination={x:p.x+(A.x-p.x)*.45,z:p.z+(A.z-p.z)*.45};}
    else if(ray.ray.intersectPlane(flightPlane,origin))destination={x:origin.x,z:origin.z};
    keys.clear();
  };
  view.onpointercancel=()=>{pointer=null;};
  view.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom+Math.sign(e.deltaY)*4,16,78);},{passive:false});
}
function bindUI(){
  $('abExit').onclick=()=>G.AD.stop();
  $('abSet').onclick=()=>G.UI.settings&&G.UI.settings();
  $('abSkill').onclick=()=>skills();
  $('abHangar').onclick=()=>hangarOpen?hangarClose():hangarShow();
  $('abHClose').onclick=hangarClose;
  $('abStop').onclick=()=>{destination=null;keys.clear();};
  $('abRotate').onclick=()=>{preview=!preview;$('abRotate').classList.toggle('on',preview);};
}
function move(dt,st){
  let dx=0,dz=0;
  if(keys.size){
    const hz=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
    const hx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    dx=hx*Math.cos(angle)-hz*Math.sin(angle);dz=-hx*Math.sin(angle)-hz*Math.cos(angle);
  }else if(destination){dx=destination.x-A.x;dz=destination.z-A.z;}
  const d=Math.hypot(dx,dz);
  if(d<(destination?1.1:0.01)){if(destination)destination=null;syncShip(0,0);return 0;}
  const step=Math.min(st.speed*dt,destination?d:Infinity),x=A.x+dx/d*step,z=A.z+dz/d*step;
  const desired=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(desired-A.yaw),Math.cos(desired-A.yaw));
  A.yaw+=clamp(delta,-dt*3.2,dt*3.2);
  let moving=0;
  if(!blocked(x,A.z)){A.x=x;moving=1;}
  if(!blocked(A.x,z)){A.z=z;moving=1;}
  if(!moving)destination=null;
  syncShip(moving,clamp(delta,-0.55,0.55));
  return moving;
}

// ── 怪物 ─────────────────────────────────────────────────────────────
function seaTexture(id){
  if(!monsterTextures.has(id)){const tx=loader.load('abyss/assets/'+id+'.png');tx.colorSpace=T.SRGBColorSpace;tx.magFilter=tx.minFilter=T.NearestFilter;tx.generateMipmaps=false;monsterTextures.set(id,tx);}
  const tx=monsterTextures.get(id).clone();tx.repeat.set(1/4,1);return tx;
}
const bossTex=new Map();
function bossFrame(id,f,pose){
  const key=id+f+pose;if(bossTex.has(key))return bossTex.get(key);
  const c=G.A.mob(id,f,pose)||G.A.mob(id,0,'idle');const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.magFilter=tx.minFilter=T.NearestFilter;tx.generateMipmaps=false;
  bossTex.set(key,tx);return tx;
}
function makeMonster(o){
  const group=new T.Group();group.position.set(o.x,0,o.z);
  let sprite;
  if(o.boss){
    const tx=bossFrame(o.id,0,'idle'), img=tx.image, hgt=7+Math.min(4,(D.MOBS[o.id].h||2)*1.2);
    sprite=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,alphaTest:.2}));sprite.scale.set(hgt*img.width/img.height,hgt,1);sprite.position.y=hgt*.4;
    const ring=new T.Mesh(new T.RingGeometry(3.2,3.8,24),new T.MeshBasicMaterial({color:0xff4060,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=-1.5;group.add(ring);
  }else{
    const tx=seaTexture(o.id),S=SEA[o.id];
    sprite=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,alphaTest:.24}));sprite.scale.set(S.w*S.s,S.h*S.s,1);sprite.position.y=S.h*S.s*.33;o.texture=tx;
  }
  group.add(sprite);scene.add(group);
  const m=Object.assign({group,sprite,attack:1.5,respawn:0,ft:0},o);sprite.userData.monster=m;monsters.push(m);return m;
}
function spawnEnemy([id,x,z,hp,reward,damage],sector){
  const k=tier();
  makeMonster({id,x,z,homeX:x,homeZ:z,sector,hp:Math.round(hp*k**1.25),max:Math.round(hp*k**1.25),reward:Math.round(reward*k),damage:damage*k,name:SEA[id].n,speed:id==='shark'?5:3});
}
function spawnBoss(){
  const ids=bossIds();if(!ids.length)return;
  const id=ids[Math.floor(Math.random()*ids.length)], a=Math.random()*Math.PI*2, r=75+Math.random()*20, k=tier();
  const x=A.x+Math.cos(a)*r,z=A.z+Math.sin(a)*r;
  const m=makeMonster({id,boss:1,x,z,homeX:x,homeZ:z,hp:Math.round(3600*k**1.3),reward:Math.round(4200*k),damage:24*k,name:D.MOBS[id].n,speed:7.5+Math.random()*3+Math.min(4,A.depth/900)});
  m.max=m.hp;G.UI.toast('☠ '+t('深淵 Boss「{n}」盯上你了！',{n:t(m.name)}));
}
function spawnWave(){
  const n=1+Math.floor(Math.random()*Math.min(4,1+A.depth/500)), kinds=['shark','squid','serpent'], k=tier();
  for(let i=0;i<n;i++){
    const id=kinds[Math.floor(Math.random()*kinds.length)], a=Math.random()*Math.PI*2, r=60+Math.random()*25, base={shark:[390,420,9],squid:[980,820,14],serpent:[2450,1700,21]}[id];
    const x=A.x+Math.cos(a)*r,z=A.z+Math.sin(a)*r;
    makeMonster({id,hunter:1,x,z,homeX:x,homeZ:z,hp:Math.round(base[0]*k**1.25),max:Math.round(base[0]*k**1.25),reward:Math.round(base[1]*k),damage:base[2]*k,name:SEA[id].n,speed:id==='shark'?7:5});
  }
}
function removeMonster(m){ const i=monsters.indexOf(m);if(i>=0)monsters.splice(i,1);if(focus===m)focus=null;scene.remove(m.group);m.sprite.material.dispose();if(m.texture)m.texture.dispose(); }
function despawnSector(key){ for(const m of monsters.slice())if(m.sector===key)removeMonster(m); }

// ── 戰鬥 ─────────────────────────────────────────────────────────────
function shot(from,target,slot,damage,color,enemyShot=false){
  if(!shotMats.has(color))shotMats.set(color,new T.MeshBasicMaterial({color}));
  const o=new T.Mesh(shotGeo,shotMats.get(color));o.scale.setScalar(slot==='main'?0.33:enemyShot?0.42:0.2);o.position.copy(from);scene.add(o);
  projectiles.push({mesh:o,target,damage,enemyShot,age:0,speed:enemyShot?20:slot==='main'?65:75});
}
function floatDamage(amount,point,player,txt){
  if(!txt&&amount<=0)return;
  const n=document.createElement('span');n.className='ab-num'+(player?' me':'');n.textContent=txt||'−'+fmt(amount);
  $('abDmg').append(n);damageLabels.push({node:n,point:point.clone(),age:0,spread:(damageLabels.length%5-2)*9});
}
function updateDamageLabels(dt){
  const p=new T.Vector3(),w=innerWidth,h=innerHeight;
  for(let i=damageLabels.length-1;i>=0;i--){
    const l=damageLabels[i];l.age+=dt;
    if(l.age>=.9){l.node.remove();damageLabels.splice(i,1);continue;}
    p.copy(l.point).project(camera);l.node.hidden=p.z<-1||p.z>1;
    l.node.style.transform=`translate(${(p.x+1)*w/2+l.spread}px,${(1-p.y)*h/2-l.age*39}px) translate(-50%,-50%)`;l.node.style.opacity=String(Math.min(1,(.9-l.age)*4));
  }
}
function hurtShip(dmg,st){
  if(Math.random()<st.dodge){floatDamage(0,ship.model.position.clone().add(new T.Vector3(0,4.3,0)),true,t('閃避'));return;}
  const real=dmg*(1-st.guard), before=A.hp;A.hp=Math.max(0,A.hp-real);
  floatDamage(before-A.hp,ship.model.position.clone().add(new T.Vector3(0,4.3,0)),true);
  if(!A.hp)sunk();
}
function sunk(){ // 船體全毀：這次下潛結束，記錄深度、回到起點
  const d=Math.floor(A.depth), rec=d>A.best;if(rec)A.best=d;
  destination=null;keys.clear();
  A.depth=0;A.x=0;A.z=10;A.yaw=0;A.hp=stats(A.equipment).hp;resetField();mapCenter.set(0,0,10);G.game.save();
  G.UI.modal(`<h2>💥 ${t('鸚鵡螺號 II 受損，緊急浮上')}</h2><p>${t('這次下潛到 {d} 公尺',{d:fmt(d)})}${rec?'　🏆 '+t('新紀錄！'):''}</p><p class="dim small">${t('最深紀錄')} ${fmt(A.best)} m</p><div class="mbtns"><button class="btn" data-close>${t('繼續下潛')}</button><button class="btn gold" data-ad="exit">⬆ ${t('浮上返回')}</button></div>`);
}
function fireMissile(kind,mount,target,damage){
  const position=m=>m.group.position.clone().add(new T.Vector3(0,1.4,0));
  const landed=(enemy,amount,point)=>{if(enemy?.hp>0&&enemy.group.position.distanceTo(point)<7)damageEnemy(enemy,amount);};
  if(mount.userData.salvoPorts){missileFx.salvo(mount.userData.salvoPorts.map(p=>mount.localToWorld(p.clone())),()=>target.hp>0?position(target):null,(_,point)=>landed(target,damage/4,point),kind);return;}
  const targets=[target];
  const locate=i=>{if(!targets[i]?.hp){const act=monsters.filter(m=>m.hp>0&&dist(m)<95);targets[i]=act[i%act.length]||null;}return targets[i]?position(targets[i]):null;};
  missileFx.cluster(mount.localToWorld(mount.userData.muzzle.clone()),locate,(i,point)=>landed(targets[i],damage/5,point),kind);
}
function damageEnemy(m,damage){
  if(m.hp<=0)return;const before=m.hp;m.hp=Math.max(0,m.hp-damage);
  floatDamage(before-m.hp,m.group.position.clone().add(new T.Vector3(0,m.boss?8:4.6,0)),false);
  if(m.hp>0)return;
  const st=stats(A.equipment), gold=Math.round(m.reward*(1+st.loot/100));G.S.gold+=gold;
  floatDamage(0,m.group.position.clone().add(new T.Vector3(0,m.boss?10:6,0)),false,'💰+'+fmt(gold));
  if(m.boss){runBossKills++;G.UI.toast('🏆 '+t('擊敗深淵 Boss「{n}」！💰+{g}',{n:t(m.name),g:fmt(gold)}));removeMonster(m);}
  else if(m.hunter)removeMonster(m);
  else{m.respawn=17;m.group.visible=false;}
}
function updateShots(dt,st){
  const up=new T.Vector3(0,1,0);
  for(let i=projectiles.length-1;i>=0;i--){
    const it=projectiles[i];if(!it)continue; // 船被擊沉時清單會被清空
    const {mesh,target,enemyShot}=it;it.age+=dt;
    const drop=()=>{scene.remove(mesh);projectiles.splice(i,1);};
    if(it.age>5||(!enemyShot&&target.hp<=0)){drop();continue;}
    const goal=enemyShot?ship.model.position.clone():target.group.position.clone().add(new T.Vector3(0,1.4,0));
    const delta=goal.sub(mesh.position),d=delta.length(),step=it.speed*dt;
    if(d<step+0.6){drop();if(enemyShot)hurtShip(it.damage,st);else damageEnemy(target,it.damage);continue;}
    delta.normalize();mesh.position.addScaledVector(delta,step);mesh.quaternion.setFromUnitVectors(up,delta);
  }
}
function combat(dt,st){
  let nearest=null,nd=Infinity;
  for(const m of monsters.slice()){
    if(m.hp<=0){m.respawn-=dt;if(m.respawn<=0&&!m.boss&&!m.hunter){const k=tier();m.max=Math.round(m.max*1.0);m.hp=m.max;m.group.position.set(m.homeX,0,m.homeZ);m.group.visible=true;m.attack=2;}continue;}
    const p=m.group.position,dx=A.x-p.x,dz=A.z-p.z,d=Math.hypot(dx,dz);
    if(m.boss&&d>170){removeMonster(m);G.UI.toast(t('甩掉了「{n}」',{n:t(m.name)}));continue;}
    if(m.hunter&&d>150){removeMonster(m);continue;}
    if(d<nd){nearest=m;nd=d;}
    m.attack-=dt;
    const chase=m.boss?110:m.hunter?80:45, keep=m.boss?9:21;
    if(d<chase&&d>keep){const sp=m.speed*dt,x=p.x+dx/d*sp,z=p.z+dz/d*sp;if(m.boss||!blocked(x,z))p.set(x,p.y,z);}
    if(m.boss){
      if(d<40&&m.attack<=0){m.attack=2.1;for(let k=-1;k<=1;k++){const from=p.clone().add(new T.Vector3(k*2,3,0));shot(from,null,'enemy',m.damage*.6,'#ff4fd8',true);}}
      if(d<10&&(m.bite=(m.bite||0)-dt)<=0){m.bite=1.4;hurtShip(m.damage*1.3,st);}
      m.ft+=dt;const pose=m.attack>1.7?'attack':d<chase?'walk':'idle',f=Math.floor(m.ft*4)%2;m.sprite.material.map=bossFrame(m.id,f,pose);m.sprite.material.needsUpdate=false;
      m.sprite.material.rotation=0;p.y=1+Math.sin(elapsed*1.6+m.homeX)*0.8;
    }else{
      if(d<29&&m.attack<=0){m.attack=m.id==='shark'?2.3:3.3;shot(p.clone().add(new T.Vector3(0,1.2,0)),null,'enemy',m.damage,'#ff9d69',true);}
      p.y=0.7+Math.sin(elapsed*2.1+m.homeX)*0.61;
      m.texture.offset.x=(d<29&&m.attack>(m.id==='shark'?2.05:3.05)?3:d<29&&m.attack<0.35?2:d<45?1:0)/4;
    }
  }
  if(!focus||focus.hp<=0||dist(focus)>65)focus=nd<65?nearest:null;
  for(const s of weaponSlots)for(let i=0;i<cooldown[s].length;i++)cooldown[s][i]-=dt;
  if(focus){
    const p=focus.group.position,d=Math.hypot(p.x-A.x,p.z-A.z);
    const wa=Math.atan2(A.x-p.x,A.z-p.z)-A.yaw,aim=Math.atan2(Math.sin(wa),Math.cos(wa));
    const fire=(slot,index,mount,mul)=>{
      const part=parts[A.equipment[slot][index]];if(!part||d>part.range*0.09||cooldown[slot][index]>0)return;
      cooldown[slot][index]=part.cd;
      if(Math.random()>Math.min(1,part.acc+st.acc/100+.3)){if(slot!=='gun')floatDamage(0,p.clone().add(new T.Vector3(0,3,0)),false,t('沒打中'));return;}
      if(slot==='missile')fireMissile(ship.kinds[index],mount,focus,part.dmg*mul);
      else shot(mount.localToWorld(mount.userData.muzzle.clone()),focus,slot,part.dmg*mul,part.fxc||'#7df4ff');
    };
    for(const [i,mount] of ship.mounts.main.entries()){mount.rotation.y=clamp(aim,-1.22,1.22);fire('main',i,mount,3/mountCounts.main);}
    const side=aim>0?-1:1;
    for(const mount of ship.mounts.gun){
      const i=mount.userData.mountIndex,out=-mount.userData.side*Math.PI/2,off=Math.atan2(Math.sin(aim-out),Math.cos(aim-out));
      mount.rotation.y=out+clamp(off,-0.74,0.74);if(mount.userData.side!==side)continue;
      const part=parts[A.equipment.gun[i]];if(mount.userData.rotor&&d<=part.range*0.09)mount.userData.rotor.rotation.z+=dt*12;
      fire('gun',i,mount,4/mountCounts.gun);
    }
    for(const [i,mount] of ship.mounts.missile.entries())fire('missile',i,mount,3/mountCounts.missile);
  }
  updateShots(dt,st);missileFx.update(dt);
}
function resetField(){
  focus=null;for(const s of projectiles)scene?.remove(s.mesh);projectiles.length=0;missileFx?.clear();
  for(const l of damageLabels)l.node.remove();damageLabels.length=0;
  for(const m of monsters.slice())if(m.boss||m.hunter)removeMonster(m);else{m.hp=m.max;m.group.visible=true;m.group.position.set(m.homeX,0,m.homeZ);}
  for(const s of weaponSlots)cooldown[s].fill(0);bossT=10;waveT=8;
}

// ── 每一幀（由貓狗騎士的主迴圈呼叫）────────────────────────────────────
export function tick(){
  if(!on)return;
  const now=performance.now(),dt=Math.min(0.05,(now-last)/1000||0);last=now;elapsed+=dt;
  const st=stats(A.equipment), paused=hangarOpen||G.UI.busy();
  A.hp=Math.min(A.hp,st.hp);
  if(!paused){
    const moving=move(dt,st);combat(dt,st);
    A.depth+=dt*(moving?5:1);
    if(st.repr)A.hp=Math.min(st.hp,A.hp+st.hp*.01*st.repr*dt);
    // 越深 Boss 越多：同時追殺的 Boss 上限、出現頻率都跟著深度變
    const bosses=monsters.filter(m=>m.boss&&m.hp>0).length, cap=Math.min(6,Math.floor(A.depth/220));
    bossT-=dt;if(bossT<=0){bossT=cap?Math.max(9,32-A.depth/80)*(0.7+Math.random()*0.6):4;if(bosses<cap)spawnBoss();if(A.depth>900&&bosses+1<cap&&Math.random()<.5)spawnBoss();}
    waveT-=dt;if(waveT<=0){waveT=Math.max(5,16-A.depth/150);if(monsters.filter(m=>m.hunter&&m.hp>0).length<4+A.depth/300)spawnWave();}
  }else syncShip(0,0);
  if((saveT+=dt)>8){saveT=0;G.game.save();}
  if(hangarOpen&&preview)angle+=dt*0.62;
  world.stream(A.x,A.z,spawnEnemy,despawnSector);
  const target=new T.Vector3(A.x,hangarOpen?0.7:0,A.z+(hangarOpen?0:innerWidth<=700?-3:-8));
  mapCenter.lerp(target,Math.min(1,dt*5));
  const d=hangarOpen?Math.min(zoom,innerWidth<=700?27:24):zoom,side=d*Math.cos(elevation);
  camera.position.set(mapCenter.x+Math.sin(angle)*side,mapCenter.y+Math.sin(elevation)*d,mapCenter.z+Math.cos(angle)*side);
  camera.lookAt(mapCenter);
  if(hangarOpen&&innerWidth>700)camera.lookAt(mapCenter.clone().add(new T.Vector3(Math.cos(angle)*5.4,0,-Math.sin(angle)*5.4)));
  world.animate(elapsed,A.x,A.z);camera.updateMatrixWorld();updateDamageLabels(dt);
  renderer.render(scene,camera);
  uiTimer-=dt;if(uiTimer<=0){uiTimer=0.12;drawRadar();updateHud(st);}
}
function updateHud(st=stats(A.equipment)){
  $('abDepth').textContent=fmt(A.depth);$('abBest').textContent=fmt(Math.max(A.best,A.depth));$('abGold').textContent=fmt(G.S.gold);
  const b=monsters.filter(m=>m.boss&&m.hp>0&&dist(m)<110).length;
  $('abDanger').innerHTML=`⚠ ${t('危險度')} ×${tier().toFixed(2)}${b?`　<span class="ab-boss">☠ Boss ×${b}</span>`:''}`;
  $('abHp').textContent=Math.ceil(A.hp)+' / '+st.hp;$('abHpBar').style.width=(A.hp/st.hp*100)+'%';
  const act=focus&&focus.hp>0;$('abTarget').hidden=!act;
  if(act){$('abTName').textContent=(focus.boss?'☠ ':'')+t(focus.name)+' · '+fmt(focus.hp)+' / '+fmt(focus.max);$('abTHp').style.width=(focus.hp/focus.max*100)+'%';}
  if(hangarOpen)$('abHGold').textContent=fmt(G.S.gold);
}
function drawRadar(){
  const radar=$('abRadar'),cx=radar.getContext('2d'),{width:w,height:h}=radar,scale=h/(radarRange*2);
  const mp=(x,z)=>[w/2+(x-A.x)*scale,h/2+(z-A.z)*scale];
  cx.clearRect(0,0,w,h);cx.strokeStyle='#6d4c4140';for(const r of [17,35,52,65]){cx.beginPath();cx.arc(w/2,h/2,r,0,Math.PI*2);cx.stroke();}
  for(const i of world.islands){cx.fillStyle='#7a9a8a';cx.beginPath();cx.arc(...mp(i.x,i.z),i.r*scale,0,Math.PI*2);cx.fill();}
  if(destination){const [x,z]=mp(destination.x,destination.z);cx.strokeStyle='#2e9e4f';cx.strokeRect(x-2,z-2,4,4);}
  for(const m of monsters){if(m.hp<=0)continue;const [x,z]=mp(m.group.position.x,m.group.position.z);cx.fillStyle=m.boss?'#d81b60':m===focus?'#ffb300':'#e2735a';cx.beginPath();cx.arc(clamp(x,3,w-3),clamp(z,3,h-3),m.boss?4:m===focus?3:2,0,Math.PI*2);cx.fill();}
  cx.save();cx.translate(...mp(A.x,A.z));cx.rotate(-A.yaw);cx.fillStyle='#4a3226';cx.beginPath();cx.moveTo(0,-5);cx.lineTo(3.5,4);cx.lineTo(0,2);cx.lineTo(-3.5,4);cx.closePath();cx.fill();cx.restore();
}

// ── 機庫整備（下潛中；只換已經買的零件、調外觀）──────────────────────────────
const bodyColors=['#3f5f5c','#2f4a4f','#4a5560','#28304a','#3a2346','#5a3a3a','#2b2b2b','#6b6f5a','#c8ccd8','#4a2a22','#b8932a','#6f9ea8'];
const neonColors=['#ff4d5a','#2fe6ff','#ff4fd8','#ff9a3c','#ffd23f','#7cff4f','#b57bff','#ffffff'];
const paintFields={hull:'船身塗裝',wpn:'武器',lights:'燈光',glass:'玻璃',glow:'引擎光',flame:'噴火'};
function hangarShow(){ hangarOpen=true;destination=null;keys.clear();angle=A.yaw+2.31;elevation=Math.PI/4;$('abHangarBox').hidden=false;drawHangar(); }
function hangarClose(){ if(!hangarOpen)return;hangarOpen=false;preview=false;previewPart=null;$('abHangarBox').hidden=true;$('abRotate').classList.remove('on');rebuildShip(); }
function drawHangar(){
  const tabs=[...slots,'paint'];
  $('abSlots').innerHTML=tabs.map(s=>`<button class="btn sm ${selected===s?'gold':''}" data-s="${s}">${t(s==='paint'?'外觀配色':SLOT_N[s])}</button>`).join('');
  $('abSlots').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{selected=b.dataset.s;selectedMount=0;previewPart=null;rebuildShip();drawHangar();});
  const paint=selected==='paint';$('abParts').hidden=paint;$('abPaint').hidden=!paint;$('abHGold').textContent=fmt(G.S.gold);
  if(paint){$('abMounts').innerHTML='';drawPaint();return;}
  $('abMounts').innerHTML=mountCounts[selected]?Array.from({length:mountCounts[selected]},(_,i)=>`<button class="btn sm ${i===selectedMount?'on':''}" data-m="${i}">${t('砲位 {n}',{n:i+1})}</button>`).join(''):'';
  $('abMounts').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{selectedMount=+b.dataset.m;previewPart=null;rebuildShip();drawHangar();});
  const eqId=mountCounts[selected]?A.equipment[selected][selectedMount]:A.equipment[selected];
  $('abParts').innerHTML=sample[selected].map(id=>{
    const owned=A.owned.includes(id),eq=eqId===id;
    return `<article class="ab-part ${eq?'on':''}"><img src="${thumb(selected,id)}" alt=""><div><b>${pname(id)}</b><small>${statLine(id)}</small></div>
      <div class="ab-pa"><button class="btn sm ${previewPart?.id===id?'on':''}" data-pv="${id}">👁</button>${eq?`<button class="btn sm" disabled>${t('已裝備')}</button>`:owned?`<button class="btn sm gold" data-eq="${id}">${t('裝備')}</button>`:`<button class="btn sm" disabled>🔒 ${t('未擁有')}</button>`}</div></article>`;
  }).join('');
  $('abParts').querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const id=b.dataset.pv;previewPart=previewPart?.id===id?null:{slot:selected,id,mount:selectedMount};rebuildShip();drawHangar();});
  $('abParts').querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{equip(selected,b.dataset.eq,selectedMount);previewPart=null;rebuildShip();drawHangar();updateHud();});
}
function drawPaint(){
  const set=(k,v)=>{if(v)A.look[k]=v;else delete A.look[k];rebuildShip();drawPaint();};
  $('abPaint').innerHTML=Object.entries(paintFields).map(([k,label],i)=>`<div class="ab-paint"><b>${t(label)}</b><div>${(i<2?bodyColors:neonColors).map(c=>`<button style="background:${c}" class="${A.look[k]===c?'on':''}" data-pk="${k}" data-pc="${c}"></button>`).join('')}<button class="btn sm" data-pk="${k}" data-pc="">${t('原色')}</button></div></div>`).join('')
    +`<div class="ab-paint"><b>${t('材質')}</b><div>${[['', '原色'],['metal','金屬'],['matte','消光']].map(([v,n])=>`<button class="btn sm ${(A.look.finish||'')===v?'gold':''}" data-pk="finish" data-pc="${v}">${t(n)}</button>`).join('')}</div></div>`;
  $('abPaint').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>set(b.dataset.pk,b.dataset.pc));
}
// ── 換裝／購買（機庫和 NPC 商店共用）─────────────────────────────────────
export function equip(slot,id,mount=0){
  A=state();if(!A.owned.includes(id))return false;
  const before=stats(A.equipment).hp, ratio=A.hp/before;
  if(mountCounts[slot])A.equipment[slot][mount]=id;else A.equipment[slot]=id;
  const after=stats(A.equipment).hp;A.hp=clamp(Math.round(ratio*after),1,after);
  if(on){rebuildShip();}G.game.save();return true;
}
export function buy(id){
  A=state();const p=price(id);if(A.owned.includes(id)||G.S.gold<p)return false;
  G.S.gold-=p;A.owned.push(id);G.game.save();return true;
}
// ── NPC 商店：卡蒂雅（船體、配件）、約翰斯（武器）───────────────────────────
export function shop(kind,tab){
  A=state();const list=SHOP[kind];tab=tab&&list.includes(tab)?tab:list[0];
  const who=kind==='parts'?'💎 '+t('卡蒂雅的船具舖'):'🔧 '+t('約翰斯的武器工坊');
  const mounts=mountCounts[tab]||0;
  G.UI.modal(`<div class="ab-shop"><h2>${who}</h2><div class="ab-tabs">${list.map(s=>`<button class="btn sm ${s===tab?'gold':''}" data-abshop="${kind}:${s}">${t(SLOT_N[s])}</button>`).join('')}</div>
    <p class="dim small">💰 ${fmt(G.S.gold)}　${mounts?t('武器買了之後，到下潛時的「機庫整備」選砲位裝上，或在這裡直接裝到第 1 個砲位。'):t('買了之後可以直接裝上。')}</p>
    <div class="ab-parts">${sample[tab].map(id=>{
      const owned=A.owned.includes(id),pr=price(id),eq=mounts?A.equipment[tab].includes(id):A.equipment[tab]===id;
      return `<article class="ab-part ${eq?'on':''}"><img src="${thumb(tab,id)}" alt=""><div><b>${pname(id)}</b><small>${statLine(id)}</small></div><div class="ab-pa">${
        !owned?`<button class="btn sm gold" data-abbuy="${kind}:${tab}:${id}" ${G.S.gold<pr?'disabled':''}>💰 ${fmt(pr)}</button>`
        :eq?`<button class="btn sm" disabled>${t('已裝備')}</button>`:`<button class="btn sm" data-abequip="${kind}:${tab}:${id}">${t('裝備')}</button>`}</div></article>`;}).join('')}</div>
    <div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div></div>`);
  const box=document.querySelector('.ab-shop');
  box.querySelectorAll('[data-abshop]').forEach(b=>b.onclick=()=>{const [k,s]=b.dataset.abshop.split(':');shop(k,s);});
  box.querySelectorAll('[data-abbuy]').forEach(b=>b.onclick=()=>{const [k,s,id]=b.dataset.abbuy.split(':');if(buy(id)){G.UI.toast(t('買到了「{n}」',{n:pname(id)}));equip(s,id,0);}shop(k,s);});
  box.querySelectorAll('[data-abequip]').forEach(b=>b.onclick=()=>{const [k,s,id]=b.dataset.abequip.split(':');equip(s,id,0);shop(k,s);});
}
// ── 鸚鵡螺技能（結構照騎士的技能樹；技能內容之後再加，先留空）──────────────────
export const TREES=[{id:'hull',n:'船體強化',icon:'🛡'},{id:'arms',n:'武裝火控',icon:'🎯'},{id:'abyss',n:'深淵航法',icon:'🌀'}];
export function skills(tab){
  A=state();tab=tab||'hull';const sp=Math.floor(A.best/500)-Object.values(A.skills).reduce((a,b)=>a+b,0);
  G.UI.modal(`<div class="ab-skill"><h2>⚓ ${t('鸚鵡螺技能')}</h2>
    <p class="dim small">${t('技能點：每下潛 500 公尺（最深紀錄）得到 1 點')}　<b>⭐ ${Math.max(0,sp)}</b></p>
    <div class="ab-tabs">${TREES.map(tr=>`<button class="btn sm ${tr.id===tab?'gold':''}" data-sk="${tr.id}">${tr.icon} ${t(tr.n)}</button>`).join('')}</div>
    <div class="ab-tree">${[0,1,2,3].map(r=>`<div class="ab-row">${[0,1,2].map(()=>`<div class="ab-node">？<small>${t('準備中')}</small></div>`).join('')}</div>`).join('')}</div>
    <p class="dim small">${t('新的鸚鵡螺技能還在設計中，敬請期待。')}</p>
    <div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div></div>`);
  document.querySelectorAll('.ab-skill [data-sk]').forEach(b=>b.onclick=()=>skills(b.dataset.sk));
}
document.addEventListener('click',e=>{ if(e.target.closest('[data-ad="exit"]')){G.UI.closeModal();G.AD.stop();} });

export const _debug=()=>({A,monsters,boss:()=>spawnBoss(),setBossT:v=>{bossT=v;}}); // 測試用
