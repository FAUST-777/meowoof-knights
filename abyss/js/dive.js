// 鸚鵡螺號 II・深淵下潛（貓狗騎士的 3D 船冒險階段）
//   玩法沿用《漂浮國度》：45° 斜上方自由航行、區塊無限生成、靠近怪物自動開火、機庫整備
//   跟貓狗騎士共用：金幣（G.S.gold）、存檔（G.S.abyss）、設定視窗、語言、配樂、提示訊息、對話視窗樣式
//   比的是「下潛深度」：停著每秒 +1、航行每秒 +5；越深怪物越強、越痛，Boss 越多（非人形的騎士 Boss 都會下來追殺）
//   第 113 輪：海盜船、水生小怪、鸚鵡螺技能 5 體系（skilldata.js）、無人艇、機殼99課潛艇優化、起始深度、下潛紀錄、手機搖桿
import { createMissiles } from './missiles.js';
import { parts } from './catalog.js';
import { buildShip, buildDrone, pirateFlag, DRONE_COLOR, mountCounts, sample, starters, weaponLoadout } from './ship.js?rev=r140';
import { createWorld, radarRange } from './world.js';
import { thumb } from './thumbs.js';
import * as SD from './skilldata.js?rev=r139';
import { skillIcon } from './skill-icons.js?rev=r124';
import { costOf as baseCost } from './base.js?rev=r139'; // 第 140 輪：深海島嶼取消，只留建築價目給舊存檔退款
const T=THREE, G=window.G, D=G.D, t=(s,p)=>G.t(s,p);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const fmt=n=>Math.round(n).toLocaleString();
const pct=v=>(v>=0?'+':'')+(Math.round(v*1000)/10)+'%';
const slots=Object.keys(sample), weaponSlots=Object.keys(mountCounts);
const SLOT_N={hull:'船體',bow:'船頭',bridge:'駕駛台',cargo:'貨倉',wing:'側翼',engine:'引擎',main:'主炮',gun:'副炮',missile:'飛彈盒'};
export const SHOP={parts:['hull','bow','bridge','cargo','wing','engine'],weapons:['main','gun','missile']};
const ESCORT_COST=777777; // 第 140 輪：2 號、3 號船一台 💰777,777
const FLEET_UP=[300000,500000,800000,1200000,1800000, // 第 140 輪：艦隊強化 60→62→64→66→68→70%
  2500000,3000000,3500000,4000000,5000000,6000000,7000000,8000000,9000000,10000000]; // 第 141 輪：70→72→…→90%（更貴）
const fleetK=()=>(60+2*clamp((A&&A.fleetLv)|0,0,FLEET_UP.length))/100; // 2、3 號船＝本船的 60%～70%
const LOOK_SLOTS=3; // 第 140 輪：外觀紀錄（本船、2 號、3 號各自 3 格）
const FLEET_KEYS=['escort','third','ship4','ship5','ship6'],FLEET_NAME={escort:'2號船',third:'3號船',ship4:'4號船',ship5:'5號船',ship6:'6號船'}; // 第 141 輪：可以買到 6 號船
const FLEET_SPOT=[[13,13],[-13,13],[25,24],[-25,24],[0,30]]; // 跟隨位置（本船後方兩側）
const MC=['#e53935','#1e88e5','#43a047','#fb8c00','#8e24aa','#00acc1']; // 砲位按鈕的顏色（機庫）

// ── 價格：參考星際快遞的定價；送的、合成的用能力估價 ─────────────────────────
export function price(id){
  const p=parts[id]; if(!p||Object.values(starters).includes(id))return 0;
  if(p.cost)return Math.round(p.cost*2/100)*100;
  const v=p.slot==='hull'?p.hp*90+p.armor*1500:p.slot==='bridge'?(p.eva||0)*4000+(p.acc||0)*900+(p.armor||0)*3000+(p.repr||0)*5000:p.slot==='bow'?(p.armor||0)*2600+(p.eva||0)*2500+(p.rock||0)*120+(p.hpF||0)*400
    :p.slot==='engine'?p.thrust*150+(p.repr||0)*5000:p.slot==='cargo'?p.cap*380:p.type==='missile'?p.dmg/p.cd*2200:p.type==='main'?p.dmg/p.cd*1250:p.dmg/p.cd*900;
  return Math.round(v*1.6/100)*100;
}
// ── 存檔（放在騎士的存檔裡）──────────────────────────────────────────
const WEAK3=s=>[...sample[s]].sort((a,b)=>power(a)-power(b)).slice(0,3); // 第 139 輪：初始武裝＝最弱的 3 把（主炮、副炮、飛彈各 3 個）
const NEW_WPN=s=>Array.from({length:mountCounts[s]},(_,i)=>WEAK3(s)[i]||null);
export function state(){
  const S=G.S, A=S.abyss||(S.abyss={});
  if(!A.equipment){A.equipment={...starters};for(const s of weaponSlots)A.equipment[s]=NEW_WPN(s);}
  for(const s of slots){
    if(mountCounts[s]){ // 第 113 輪：同一把武器只能裝在一個砲位（重複的變空砲位）
      const raw=weaponLoadout(A.equipment,s), seen=new Set(), l=[];
      for(let i=0;i<mountCounts[s];i++){const id=raw[i];if(id&&parts[id]&&!seen.has(id)){seen.add(id);l.push(id);}else l.push(null);}
      if(!l.some(Boolean))l[0]=starters[s];
      A.equipment[s]=l;
    } else if(!parts[A.equipment[s]])A.equipment[s]=starters[s];
  }
  A.owned=[...new Set([...(A.owned||[]),...Object.values(starters)])].filter(id=>parts[id]);
  if(!A.weak3){A.weak3=1; // 第 139 輪：舊存檔也送最弱的 3 把，裝到空砲位（不換掉已經裝的）
    for(const s of weaponSlots){const l=A.equipment[s];for(const id of WEAK3(s)){if(!A.owned.includes(id))A.owned.push(id);if(l.includes(id))continue;const i=l.indexOf(null);if(i>=0)l[i]=id;}}}
  A.look=A.look||{}; for(const key of FLEET_KEYS)A[key]=A[key]&&typeof A[key]==='object'?A[key]:{owned:false};
  A.fleetLv=clamp(A.fleetLv|0,0,FLEET_UP.length); A.looks=Array.isArray(A.looks)?A.looks.slice(0,LOOK_SLOTS):[];
  if(A.base&&!A.baseRefund){A.baseRefund=1; // 第 140 輪：深海島嶼取消：蓋過的建築全額退錢
    const back=(A.base.built||[]).concat((A.base.saved||[]).filter(x=>!(A.base.built||[]).some(b=>b.type===x.type&&b.gx===x.gx&&b.gz===x.gz))).reduce((n,b)=>{try{return n+(baseCost(b)||0);}catch(e){return n;}},0);
    if(back>0){G.S.gold+=back;setTimeout(()=>G.UI.toast('🏝 '+t('深海島嶼關閉了，蓋過的建築退回 💰{g}',{g:fmt(back)})),900);}
    delete A.base;}
  for(const key of FLEET_KEYS){const E=A[key];if(!E.owned)continue;
    delete E.equipment;Object.defineProperty(E,'equipment',{get:()=>A.equipment,configurable:true,enumerable:false}); // 第 140 輪：2、3 號船的零件、武器永遠跟本船一樣（不存檔）
    E.looks=Array.isArray(E.looks)?E.looks.slice(0,LOOK_SLOTS):[];
    E.skin=E.skin&&typeof E.skin==='object'&&!Array.isArray(E.skin)?E.skin:{};
    E.look=E.look&&typeof E.look==='object'?E.look:{...A.look};
    E.skillCd=E.skillCd&&typeof E.skillCd==='object'?E.skillCd:{};
    E.passiveCd=E.passiveCd&&typeof E.passiveCd==='object'?E.passiveCd:{};
  }
  A.best=A.best||0; A.depth=A.depth||0; A.skills=A.skills||{}; A.upg=A.upg||{}; A.log=A.log||[];
  A.treesOn=(A.treesOn||[]).filter(x=>SD.TREES.some(tr=>tr.id===x)); A.spBought=A.spBought||0; if(A.autoCast==null)A.autoCast=true;
  for(const id of Object.keys(A.skills))if(!SD.SKILLS[id])delete A.skills[id];
  SD.fixBar(A);
  // 第 116 輪：外觀（只換船的樣子、不換能力值）、技能組合
  A.skin=A.skin&&typeof A.skin==='object'&&!Array.isArray(A.skin)?A.skin:{};
  for(const k of Object.keys(A.skin)){const ok=id=>id&&parts[id]&&A.owned.includes(id);
    if(mountCounts[k]){if(!Array.isArray(A.skin[k]))delete A.skin[k];else{A.skin[k]=Array.from({length:mountCounts[k]},(_,i)=>ok(A.skin[k][i])?A.skin[k][i]:null);if(!A.skin[k].some(Boolean))delete A.skin[k];}}
    else if(!slots.includes(k)||!ok(A.skin[k]))delete A.skin[k];}
  for(const key of FLEET_KEYS)if(A[key].owned)for(const k of Object.keys(A[key].skin)){const skin=A[key].skin,ok=id=>id&&parts[id]&&A.owned.includes(id);
    if(mountCounts[k]){if(!Array.isArray(skin[k]))delete skin[k];else{skin[k]=Array.from({length:mountCounts[k]},(_,i)=>ok(skin[k][i])?skin[k][i]:null);if(!skin[k].some(Boolean))delete skin[k];}}
    else if(!slots.includes(k)||!ok(skin[k]))delete skin[k];}
  A.presets=Array.isArray(A.presets)?A.presets.filter(p=>p&&typeof p==='object'&&p.skills).slice(0,PRESET_MAX):[];
  A.trainCfg=A.trainCfg||{n:1,d:30};
  if(!Number.isFinite(A.x)){A.x=0;A.z=10;A.yaw=0;}
  if(!Number.isFinite(A.hp))A.hp=stats(A.equipment).hp;
  return A;
}
// ── 船的能力：零件（星際快遞數值）＋機殼99課優化＋鸚鵡螺技能（被動、增益）──────────────
const L=id=>A?SD.eff(A,id):0, V=(id,k)=>SD.val(id,k,L(id)), U=k=>A?SD.upg(A,k):0;
const PRESET_MAX=8;
const tea=()=>!!(G.FQ&&G.FQ.on('leviTea')), TEA=()=>D.BOBA.tea; // 第 138 輪：利維坦珍珠奶茶（完結道具，凱莫堡珍奶店）
const B={}; // 增益剩餘秒數：fort 堡壘、whale 鯨魚、escape 逃逸、flare 照明、wall 盾牆、overheat 過熱、gpu 超載、dash 衝刺、inv 無敵
let drones=[],sailT=0; // sailT：最近有在移動（第 119 輪：衛星鎖定、渦輪艇「移動的時候」）
const sailing=()=>sailT>0;
const alive=k=>drones.some(d=>d.kind===k&&d.hp>0);
const count=(eq,s)=>(eq[s]||[]).filter(Boolean).length;
export function stats(eq=A.equipment){
  const P=s=>parts[eq[s]]||{}, h=P('hull'),b=P('bow'),br=P('bridge'),e=P('engine'),c=P('cargo'),w=P('wing');
  const nMain=count(eq,'main'), nGun=count(eq,'gun');
  const armor=(h.armor||0)+(b.armor||0)+(br.armor||0)+(e.armor||0)+(c.armor||0)+(w.armor||0)+(b.rock||0)/10+U('armor');
  const still=!sailing(); // 第 120 輪：海綿與海星 很多效果分「移動／不移動」
  const defP=V('w2','a')/100+V('c8','a')/100*nMain+(alive('def')?V('d2','a')/100:0)+(B.fort?V('w1','a')/100:0)+(B.know?V('s2','a')/100:0)+(still?V('s5','a')/100:0)+(tea()&&still?TEA().stillDef/100:0);
  const armorEff=armor*(1+defP);
  const hpP=U('hp')+V('g3','hp')/100+V('g5','hp')/100*nGun+V('w2','hp')/100;
  const eva=(h.eva||0)+(b.eva||0)+(br.eva||0)+(w.eva||0);
  const spdK=(b.spdK||0)+(w.spdK||0)+U('spd')+(alive('turbo')?V('d5','s')/100:0)+(B.escape?V('w5','s')/100:0)+(B.fort?V('w1','s')/100:0)+(still?0:V('s5','sp')/100);
  return {
    hp:Math.round((h.hp||150)*(1+(b.hpF||0)/100)*(1+hpP)*(tea()?TEA().hp:1)),
    armor:armorEff, guard:Math.min(.85,armorEff/(armorEff+22)),
    dodge:Math.min(.75,eva*.04+U('dodge')+V('g5','e')/100*nGun+(B.escape?V('w5','e')/100:0)+(sailing()?V('m4','e')/100:0)+(still?V('s5','e')/100:0)+(B.become&&!still?V('s3','e')/100:0)),
    acc:(br.acc||0)+U('acc'),
    repr:(br.repr||0)+(e.repr||0)+U('repr'), regen:V('w3','r')+(alive('sup')?V('d3','r'):0),
    speed:(8.4+(e.thrust||60)*.025+(c.thrust||0)*.05)*(h.spd||1)*Math.max(.2,1+spdK), // 第 113 輪：基本航速調低，側翼補回來；第 114 輪：引擎提供的速度 -50%
    atk:atk(), crit:.05+U('crit'), critDmg:1.5+U('critDmg'), aspd:U('aspd'),
    dmgP:U('dmg')+V('c8','d')/100*nMain, // 第 118 輪：堡壘模式不再降傷害；照明彈改成各武器分開加成（在 srcMods）
    wpn:B.whale?1+V('w4','d')/100:1, cdr:U('cdr'), loot:(c.cap||0)*.5+U('loot')*100+V('c8','g')*nMain+V('s8','g'), nMain, nGun,
  };
}
export function statLine(id){ // 第 114 輪：一律用中文標示，不用符號
  const p=parts[id], bits=[];
  const add=(label,v,suf='')=>{if(v)bits.push(t(label)+' '+v+suf);};
  const def=v=>v?+v.toFixed(1):0;
  if(p.slot==='hull'){add('HP',p.hp);add('防禦',p.armor);add('閃避',p.eva);add('航速',p.spd&&'×'+p.spd);}
  else if(p.slot==='bow'){add('防禦',def((p.armor||0)+(p.rock||0)/10));add('閃避',p.eva);add('HP',p.hpF&&'+'+p.hpF+'%');add('航速',p.spdK&&Math.round(p.spdK*100)+'%');}
  else if(p.slot==='wing'){add('防禦',p.armor);add('閃避',p.eva);add('航速',p.spdK&&(p.spdK>0?'+':'')+Math.round(p.spdK*100)+'%');}
  else if(p.slot==='bridge'){add('閃避',p.eva);add('命中',p.acc&&'+'+p.acc+'%');add('防禦',p.armor);add('維修',p.repr);}
  else if(p.slot==='engine'){add('推力',p.thrust);add('防禦',p.armor);add('維修',p.repr);}
  else if(p.slot==='cargo'){add('金幣',p.cap&&'+'+Math.round(p.cap*.5)+'%');add('防禦',p.armor);add('推力',p.thrust);}
  else{add('傷害',p.dmg);add('冷卻',p.cd,t('秒'));add('每秒傷害',+dps(id).toFixed(1));add('命中',Math.round(p.acc*100)+'%');add('射程',Math.round(p.range*.09),t('公尺'));}
  return bits.join('　');
}
const dps=id=>parts[id].dmg/parts[id].cd;
// 武器照每秒傷害排序（越強越下面），其他照原本順序
// 第 114 輪：零件總體強度（把每項能力換算成同一個分數）；武器用每秒傷害。列表一律越強越下面
export function power(id){
  const p=parts[id];if(weaponSlots.includes(p.slot)||['main','gun','missile'].includes(p.type))return dps(id);
  return (p.slot==='hull'?(p.hp||0)*90+((p.spd||1)-1)*60000:0)+(p.slot==='cargo'?(p.cap||0)*380:0)+(p.armor||0)*1500+(p.rock||0)*150+(p.eva||0)*2500+(p.acc||0)*900+(p.repr||0)*8000+(p.thrust||0)*150+(p.hpF||0)*400+(p.spdK||0)*60000;
}
const listOf=slot=>[...sample[slot]].sort((a,b)=>power(a)-power(b));
// 重畫同一個列表時保持捲動位置（買完東西不要跳回最上面）
function keepScroll(sel,key,draw){
  const old=document.querySelector(sel),box=old&&old.closest('.mbox,.ab-hangar'),same=old&&old.dataset.key===key;
  const y=same?old.scrollTop:0,y2=same&&box?box.scrollTop:0;
  draw();
  const now=document.querySelector(sel);if(!now)return;now.dataset.key=key;
  if(same){now.scrollTop=y;const b2=now.closest('.mbox,.ab-hangar');if(b2)b2.scrollTop=y2;}
}
const pname=id=>id?t(parts[id].n):t('空砲位');

// ── 3D 場景 ─────────────────────────────────────────────────────────
let root,view,renderer,scene,camera,world,missileFx,ship=null,peaceFish=null,A=null,on=false,last=0,elapsed=0,uiTimer=0;
let angle=Math.PI,elevation=Math.PI/4,zoom=40,destination=null,focus=null,lock=null,lockRing=null,pointer=null,hangarOpen=false,preview=false,previewPart=null,selected='hull',selectedMount=0,hangarTarget='main',skillSource='main';
const keys=new Set(), monsters=[], projectiles=[], damageLabels=[], chains=[], cooldown=Object.fromEntries(weaponSlots.map(s=>[s,Array(mountCounts[s]).fill(0)]));
const fleetShips={},fleetCd={},cdOfFleet=key=>fleetCd[key]||(fleetCd[key]=Object.fromEntries(weaponSlots.map(s=>[s,Array(mountCounts[s]).fill(0)])));
const mapCenter=new T.Vector3(), ray=new T.Raycaster(), origin=new T.Vector3(), flightPlane=new T.Plane(new T.Vector3(0,1,0),0);
const shotGeo=new T.SphereGeometry(1,8,6), shotMats=new Map(), loader=new T.TextureLoader(), monsterTextures=new Map();
const SEA={shark:{n:'深淵鯊魚',w:5,h:2.1,s:1.85},squid:{n:'巨型魷魚',w:5.6,h:3,s:2.25},serpent:{n:'深海巨蛇',w:6,h:3,s:2.75}};
// 非人形的騎士 Boss（深海版）、大世界的水生小怪
const BOSSES=['frogking','hydra','bigworm','mspider','cerberus','lavacrab','firespider','tortoise','amm','isopod','nautilus','rjelly','angler','cwhale','bdragon','wdragon','tardi','gshark','plobster','soctopus','seaslug','deepdread','steamClam','steamCrab','steamMantis'];
const SMALL=['pjelly','octo','ammo','urchin','crabby','miniammo','tropfish','archer','lionfish','blowfish','coela','moray','mstar','barnspider','frog','croc'];
// 第 115 輪：近戰型（沒有遠程攻擊，但跑得快）
const MELEE=new Set(['steamMantis','gshark','plobster','cerberus','lavacrab','steamCrab','firespider','mspider','shark','crabby','moray','croc','barnspider','lionfish']);
const bossIds=()=>BOSSES.filter(id=>D.MOBS[id]), smallIds=()=>SMALL.filter(id=>D.MOBS[id]);
const tier=()=>1+A.depth/420;
let bossT=8, waveT=6, pirateT=25, saveT=0, rhythm=0, dockCd=0, boatCd=0, joy=null, run=null;
const skillCd={}, attackers=new Map();
let viewShift=false, dashDir=null, dashTg=null, flashT=0, flashSel=null, flashMarks=[];

function $(id){return root.querySelector('#'+id);}
const zMax=()=>innerWidth<=700?230:180; // 第 128 輪：深海島嶼鏡頭可再拉遠
function buildDom(){
  root=document.createElement('div');root.id='abyss';
  root.innerHTML=`<canvas id="abView" tabindex="0"></canvas>
  <div class="ab-l"><div class="chip ab-title">⚓ ${t('鸚鵡螺號 II・深淵下潛')}</div>
    <div class="ab-card" id="abCard"><div class="ab-depth"><small>${t('下潛深度')}</small><b id="abDepth">0</b><span>m</span><i class="ab-fold">▾</i></div>
      <div class="ab-sub ab-more">🏆 ${t('最深紀錄')} <b id="abBest">0</b> m　💰 <b id="abGold">0</b></div>
      <div class="ab-sub" id="abDanger"></div></div>
    <div class="ab-train" id="abTrain" hidden></div></div>
  <div class="ab-r"><button class="ibtn" id="abHangar" title="${t('機庫整備')}">🔧</button><button class="ibtn" id="abSkill" title="${t('鸚鵡螺技能')}">⚓</button><button class="ibtn" id="abSet" title="${t('設定')}">⚙</button><button class="btn sm gold" id="abExit">⬆ ${t('浮上返回')}</button></div>
  <div class="ab-radar"><div class="ab-rh">📡 ${t('聲納')}</div><canvas id="abRadar" width="156" height="134"></canvas><div id="abTarget" hidden><span id="abTName"></span><div class="ab-bar"><i id="abTHp"></i></div></div></div>
  <div class="ab-zoom"><button class="ibtn" id="abZin">＋</button><button class="ibtn" id="abZout">－</button></div>
  <div class="ab-hull"><button class="ab-hfold" id="abHFold" title="${t('摺疊')}">▼</button><div>🚢 <span class="ab-hl">${t('船體')} </span><b id="abHp"></b></div><div class="ab-bar hp"><i id="abHpBar"></i></div><div id="abFleetHp"></div><div id="abDr" class="ab-drones"></div></div>
  <div class="ab-bar6" id="abBar"></div>
  <div class="ab-ctrl"><span class="chip">${t('點擊航行・WASD 移動・拖曳旋轉・滾輪縮放・1～6 放技能')}</span></div>
  <div class="ab-joy" id="abJoy"><i id="abKnob"></i></div>
  <div id="abDmg"></div>
  <aside id="abHangarBox" class="ab-hangar" hidden><div class="ab-hh"><b>🔧 ${t('機庫整備')}</b><button class="btn sm" id="abHClose">✕</button></div>
    <p id="abHangarNote" class="dim small">${t('沒有的零件，到新鸚鵡螺號找卡蒂雅（船體、配件）或約翰斯（武器）購買。每把武器只能裝在一個砲位。')}</p>
    <div id="abVessels" class="ab-tabs" hidden></div><div id="abSlots" class="ab-tabs"></div><div id="abMounts" class="ab-tabs"></div><div id="abParts" class="ab-parts"></div><div id="abPaint" class="ab-parts" hidden></div>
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
  peaceFish=buildPeaceFish();scene.add(peaceFish);peaceFish.visible=false;
  lockRing=new T.Mesh(new T.RingGeometry(3,3.7,6),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false,fog:false}));lockRing.rotation.x=-Math.PI/2;lockRing.renderOrder=15;lockRing.visible=false;scene.add(lockRing);
  resize();addEventListener('resize',resize);controls();bindUI();
}
function buildPeaceFish(){
  const g=new T.Group(), mat=(color)=>new T.MeshStandardMaterial({color,roughness:.62,metalness:.03});
  const body=new T.Mesh(new T.SphereGeometry(.56,8,6),mat(0x58c6d0));body.scale.set(.82,.58,1.22);g.add(body);
  const belly=new T.Mesh(new T.SphereGeometry(.39,7,5),mat(0xc7f0dd));belly.position.set(0,-.17,.08);belly.scale.set(.72,.35,.92);g.add(belly);
  const snout=new T.Mesh(new T.SphereGeometry(.2,6,4),mat(0x82d9dc));snout.position.set(0,-.02,.62);snout.scale.set(.8,.7,.8);g.add(snout);
  const eyeMat=new T.MeshBasicMaterial({color:0x182a37}), shine=new T.MeshBasicMaterial({color:0xffffff});
  for(const side of [-1,1]){const eye=new T.Mesh(new T.SphereGeometry(.055,5,4),eyeMat);eye.position.set(side*.29,.14,.3);g.add(eye);const glint=new T.Mesh(new T.SphereGeometry(.018,4,3),shine);glint.position.set(side*.30,.16,.34);g.add(glint);}
  const finMat=mat(0x339cae), finLight=mat(0x72d5d9);
  const tail=new T.Group();tail.position.z=-.61;
  const tailFin=new T.Mesh(new T.ConeGeometry(.25,.55,4),finMat);tailFin.rotation.x=Math.PI/2;tailFin.position.z=-.23;tail.add(tailFin);g.add(tail);g.userData.tail=tail;
  const dorsal=new T.Mesh(new T.ConeGeometry(.2,.38,4),finLight);dorsal.position.set(0,.34,-.03);dorsal.rotation.x=-Math.PI/2;g.add(dorsal);
  for(const side of [-1,1]){const fin=new T.Mesh(new T.ConeGeometry(.16,.42,4),finMat);fin.rotation.z=side*.78;fin.rotation.x=Math.PI/2;fin.position.set(side*.34,-.11,-.02);g.add(fin);}
  return g;
}
const touchUI=()=>innerWidth<=700||matchMedia('(pointer: coarse)').matches;
function resize(){ if(!renderer||!on)return; const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;viewShift=null;camera.clearViewOffset();root.classList.toggle('touch',touchUI()); }

// ── 開始／結束 ───────────────────────────────────────────────────────
// 黃昏卿「開始下潛」：先選從幾公尺開始（最多到自己的最深紀錄）
export function startMenu(){
  A=state();const best=Math.floor(A.best/10)*10, d0=Math.min(best,Math.floor((A.depth||0)/10)*10);
  const danger=d=>'×'+(1+d/420).toFixed(2);
  G.UI.modal(`<div class="ab-start"><h2>🌊 ${t('開始下潛')}</h2>
    <p class="dim small">${t('可以從 0 公尺到自己的最深紀錄之間選一個深度開始。越深危險度越高，怪物越強、金幣越多。')}</p>
    <div class="ab-sd"><b id="abSdV">${fmt(d0)}</b> m　⚠ ${t('危險度')} <b id="abSdK">${danger(d0)}</b></div>
    <input type="range" id="abSd" min="0" max="${best}" step="10" value="${d0}" ${best?'':'disabled'}>
    <div class="ab-tabs">${[0,.25,.5,.75,1].map(k=>`<button class="btn sm" data-abd="${Math.floor(best*k/10)*10}">${fmt(Math.floor(best*k/10)*10)} m</button>`).join('')}</div>
    <p class="dim small">🏆 ${t('最深紀錄')} ${fmt(A.best)} m</p>
    <div class="mbtns"><button class="btn" data-close>${t('取消')}</button><button class="btn gold" data-abgo>🌊 ${t('開始下潛')}</button></div></div>`);
  const box=document.querySelector('.ab-start'), sl=box.querySelector('#abSd');
  const sync=()=>{box.querySelector('#abSdV').textContent=fmt(+sl.value);box.querySelector('#abSdK').textContent=danger(+sl.value);};
  sl.oninput=sync;box.querySelectorAll('[data-abd]').forEach(b=>b.onclick=()=>{sl.value=b.dataset.abd;sync();});
  box.querySelector('[data-abgo]').onclick=()=>{G.UI.closeModal();begin(+sl.value);};
}
export function begin(from=0){
  A=state();
  if(!root)init();
  if(train)endTrain();
  endCt();
  root.hidden=false;on=true;resize();
  A.depth=clamp(from,0,A.best);A.x=0;A.z=10;A.yaw=0;A.hp=stats(A.equipment).hp;
  for(const key of FLEET_KEYS){const E=A[key];if(E?.owned){E.hp=Math.max(1,Math.round(stats(A.equipment).hp*fleetK()));E.max=E.hp;E.respawn=0;E.passiveCd={};}}
  run={from:A.depth,best0:A.best,t0:Date.now(),kills:0,bosses:0,pirates:0,gold:0,butcherT:60+Math.random()*180}; // 第 139 輪：深海屠夫 1～4 分鐘內隨機出現
  for(const k of Object.keys(B))delete B[k];for(const k of Object.keys(skillCd))delete skillCd[k];for(const key of FLEET_KEYS)if(A[key]?.owned)A[key].skillCd={};
  resetField();clearDrones();rebuildShip();mapCenter.set(A.x,0,A.z);
  FLEET_KEYS.forEach((key,i)=>{const v=fleetShips[key];if(v){v.model.position.copy(new T.Vector3(FLEET_SPOT[i][0],0,FLEET_SPOT[i][1]).applyAxisAngle(new T.Vector3(0,1,0),A.yaw).add(new T.Vector3(A.x,0,A.z)));v.model.rotation.y=A.yaw;v.model.visible=true;}}); // 第 141 輪：重新下潛，2～6 號船滿血出現在身邊
  world.stream(A.x,A.z,spawnEnemy,despawnSector);
  last=performance.now();drawBar();updateHud();
  G.UI.toast(t('鸚鵡螺號 II，從 {d} 公尺開始下潛！打倒怪物就會往下推進。',{d:fmt(A.depth)}));
}
export const start=begin;

// ── 第 116 輪：木頭訓練場（黃昏卿）：安全的圓形場地，1～4 個木頭人、站位距離 10～50 公尺，測 DPS 和攻擊距離 ──
const TR_R=95, TR_C={x:0,z:25}; // 鏡頭預設在 -z 那邊，木頭人放在船的 +z（畫面上方）
let train=null, trainObjs=[], trainUi=0;
let dummyProto=null;
function dummyModel(){
  if(!dummyProto){
    const g=new T.Group(),M=c=>new T.MeshStandardMaterial({color:c,roughness:.85});
    const add=(geo,mat,x,y,z,rx=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,0,rz);g.add(m);return m;};
    const wood=M('#a8743f'),dark=M('#6b4423'),rope=M('#d9c08a');
    add(new T.CylinderGeometry(1.5,1.9,.7,10),M('#7d8a8f'),0,.35,0);           // 石座
    add(new T.CylinderGeometry(.42,.5,4.2,10),wood,0,2.7,0);                     // 樁身
    add(new T.CylinderGeometry(.22,.22,3.6,8),dark,0,3.6,0,0,Math.PI/2);         // 橫桿手臂
    for(const x of [-1.8,1.8])add(new T.SphereGeometry(.3,8,6),wood,x,3.6,0);
    add(new T.SphereGeometry(.78,12,10),wood,0,5.35,0);                          // 頭
    for(const y of [2.1,3.05,4.3])add(new T.TorusGeometry(.47,.07,6,16),rope,0,y,0,Math.PI/2);
    const ring=(r,c,z)=>add(new T.CircleGeometry(r,24),new T.MeshStandardMaterial({color:c,roughness:.6,side:T.DoubleSide}),0,2.8,z);
    ring(1.05,'#f4ecd8',.52);ring(.75,'#d9412b',.53);ring(.45,'#f4ecd8',.54);ring(.2,'#d9412b',.55); // 胸口靶心（朝出發點）
    dummyProto=g;
  }
  return dummyProto.clone(true);
}
function label(text,color='#fff4d6'){
  const c=document.createElement('canvas');c.width=128;c.height=48;const g=c.getContext('2d');
  g.font='bold 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=6;g.strokeStyle='rgba(20,14,10,.85)';g.strokeText(text,64,25);g.fillStyle=color;g.fillText(text,64,25);
  const tx=new T.CanvasTexture(c);const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false}));sp.scale.set(6,2.25,1);sp.renderOrder=16;return sp;
}
function trainClearObjs(){ for(const o of trainObjs){scene.remove(o);o.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material){x.material.map?.dispose();x.material.dispose();}});}trainObjs=[]; }
function trainBuild(){ // 場地：邊界圈、以木頭人為中心的距離圈（每 10 公尺）、出發點
  trainClearObjs();if(!train)return;
  const add=o=>{scene.add(o);trainObjs.push(o);return o;};
  const flat=(r0,r1,color,op,x,z,seg=64)=>{const m=new T.Mesh(new T.RingGeometry(r0,r1,seg),new T.MeshBasicMaterial({color,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.12,z);return add(m);};
  flat(TR_R-1.2,TR_R,0xffa64d,.75,TR_C.x,TR_C.z,96);
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2,post=new T.Mesh(new T.CylinderGeometry(.35,.45,3,6),new T.MeshStandardMaterial({color:'#a8743f'}));post.position.set(TR_C.x+Math.sin(a)*TR_R,1.2,TR_C.z+Math.cos(a)*TR_R);add(post);}
  const cz=train.d;
  for(let r=10;r<=60;r+=10){flat(r-.18,r+.18,r===train.d?0xffd23f:0xffffff,r===train.d?.55:.22,0,cz);const l=add(label(r+' m',r===train.d?'#ffd23f':'#fff4d6'));l.position.set(-6,1.4,cz-r);}
  flat(0,1.6,0x4fe3ff,.5,0,0,24); // 出發點
}
function trainSpawn(){
  for(const m of monsters.slice())removeMonster(m);
  const n=train.n,cz=train.d;
  for(let i=0;i<n;i++){const x=(i-(n-1)/2)*8;const m=makeMonster({id:'dummy',dummy:1,x,z:cz,homeX:x,homeZ:cz,hp:9e9,max:9e9,reward:0,damage:0,name:'木頭人',speed:0,def:0});m.group.position.y=.2;m.model.rotation.y=Math.PI;}
  trainBuild();
}
function trainReset(){ // 傷害、技能冷卻、增益、無人艇、木頭人身上的狀態全部歸零
  train.total=0;train.time=0;train.br={};
  for(const k of Object.keys(B))delete B[k];for(const k of Object.keys(skillCd))delete skillCd[k];
  for(const s of weaponSlots){cooldown[s].fill(0);for(const c of Object.values(fleetCd))c[s].fill(0);}clearDrones();rhythm=0;
  for(const m of monsters){m.fx={};m.hp=m.max;}
  for(const s of projectiles)scene.remove(s.mesh);projectiles.length=0;missileFx.clear();
}
export function training(){
  A=state();
  if(!root)init();
  endCt();
  if(on&&!train)endRun('up');
  root.hidden=false;on=true;resize();root.classList.add('train');
  run=null;A.x=0;A.z=0;A.yaw=0;A.hp=stats(A.equipment).hp;destination=null;
  resetField();clearDrones();for(const m of monsters.slice())removeMonster(m);world.clear(despawnSector);
  const c=A.trainCfg;train={n:clamp(c.n|0||1,1,4),d:clamp(Math.round((c.d||30)/5)*5,10,50),run:false,total:0,time:0,br:{}};
  trainReset();trainSpawn();rebuildShip();mapCenter.set(A.x,0,A.z);zoom=Math.max(zoom,innerWidth<=700?78:56);
  last=performance.now();drawBar();updateHud();trainPanel();
  $('abExit').textContent='🏃 '+t('離開訓練場');
  G.UI.toast(t('木頭訓練場：選好木頭人數量和距離，按「開始」就會自動打'));
}
function endTrain(){
  train=null;trainClearObjs();for(const m of monsters.slice())if(m.dummy)removeMonster(m);
  root.classList.remove('train');$('abTrain').hidden=true;$('abExit').textContent='⬆ '+t('浮上返回');
}
// 第 140 輪：吸貓嚕狗店長改賣 2 號、3 號船（艦隊）；深海島嶼建設取消。
const baseMode=null; function endBase(){}
// ── 第 130 輪：湖底古神（克蘇魯）：狼嚎雪松林的幽暗湖泊下潛，單挑 3D 大型古神（體積跟水中島嶼差不多）──
//   HP 很厚、防禦很高；4 種大範圍攻擊都先用紅圈標出範圍，時間到才結算（觸手拍擊／深淵漩渦／墨汁衝擊／古神凝視）
const CT_R=16, CT_ARENA=118;
let ct=null, ctObjs=[], ctProto=null;
export const ctOn=()=>!!ct;
function ctMat(color,o={}){ return new T.MeshStandardMaterial({color,roughness:.72,metalness:.08,flatShading:true,...o}); }
function ctTentacle(n,len,r0,mat,sucker){ // 一節一節巢狀的觸手（每節繞 x 彎曲，動畫時擺動）
  const root=new T.Group(), segs=[];let parent=root;
  for(let i=0;i<n;i++){
    const g=new T.Group(), r=r0*(1-i/n*.82), seg=new T.Mesh(new T.CylinderGeometry(r*.86,r,len,8),mat);seg.position.y=len/2;g.add(seg);
    if(sucker&&i%2===0&&i<n-2){const s=new T.Mesh(new T.SphereGeometry(r*.32,6,4),sucker);s.position.set(0,len*.5,r*.82);s.scale.set(1,.6,.45);g.add(s);}
    if(i)g.position.y=len;parent.add(g);segs.push(g);parent=g;
  }
  const tip=new T.Mesh(new T.ConeGeometry(r0*.2,len*1.2,6),mat);tip.position.y=len*1.1;parent.add(tip);
  return {root,segs};
}
function ctModel(){
  const g=new T.Group(), skin=ctMat(0x263f3c,{emissive:0x080b16}), dark=ctMat(0x111f28), pale=ctMat(0x7f9a83), violet=ctMat(0x453044,{emissive:0x170819}), wing=new T.MeshStandardMaterial({color:0x35273c,roughness:.9,side:T.DoubleSide,flatShading:true,emissive:0x100818});
  const eye=new T.MeshBasicMaterial({color:0xff2a2a}), tents=[];
  // 半沉在水裡的身軀（像一座島）＋藤壺
  const hump=new T.Mesh(new T.SphereGeometry(CT_R*.95,20,12,0,Math.PI*2,0,Math.PI/2),dark);hump.scale.set(1,.5,1);g.add(hump);
  for(let i=0;i<26;i++){const a=i*2.4,r=CT_R*(.35+(i%5)*.12),b=new T.Mesh(new T.ConeGeometry(.7+(i%3)*.3,1.4,6),pale);b.position.set(Math.cos(a)*r,CT_R*.5*Math.sqrt(Math.max(0,1-(r/CT_R/.95)**2))+.2,Math.sin(a)*r);g.add(b);}
  // 胸口＋頭（章魚頭，朝 -z 是臉）
  const chest=new T.Mesh(new T.SphereGeometry(7.4,16,12),skin);chest.position.set(0,8.5,0);chest.scale.set(1.35,1,1.15);g.add(chest);
  const mantle=new T.Mesh(new T.SphereGeometry(8.1,16,10),violet);mantle.position.set(0,12,2.1);mantle.scale.set(1.14,.63,1.1);g.add(mantle);
  for(let i=0;i<9;i++){const a=(i/9)*Math.PI*2, rib=new T.Mesh(new T.ConeGeometry(.42,5.2,5),pale);rib.position.set(Math.cos(a)*7.2,10+Math.sin(a)*2,Math.sin(a)*6.5);rib.rotation.z=Math.cos(a)*.48;rib.rotation.x=Math.sin(a)*.5;g.add(rib);}
  const head=new T.Group();head.position.set(0,15.5,-1);g.add(head);
  const skull=new T.Mesh(new T.SphereGeometry(6,18,14),skin);skull.scale.set(1,1.3,1.05);head.add(skull);
  const back=new T.Mesh(new T.SphereGeometry(5,14,10),dark);back.position.set(0,3.2,3);back.scale.set(1,1.2,1.1);head.add(back);
  for(const s of [-1,1]){
    const brow=new T.Mesh(new T.BoxGeometry(3.2,.9,1.2),dark);brow.position.set(s*2.2,1.6,-5.2);brow.rotation.z=s*.35;head.add(brow);
    const e=new T.Mesh(new T.SphereGeometry(.9,10,8),eye);e.position.set(s*2.2,.6,-5.6);head.add(e);
    const e2=new T.Mesh(new T.SphereGeometry(.72,8,6),eye);e2.position.set(s*3.9,-.6,-4.6);head.add(e2);
    const e3=new T.Mesh(new T.SphereGeometry(.48,8,6),eye);e3.position.set(s*1.1,-2.2,-5.25);head.add(e3);
    const horn=new T.Mesh(new T.ConeGeometry(1.05,4.2,6),dark);horn.position.set(s*4.1,5.1,-1.5);horn.rotation.z=-s*.42;head.add(horn);
  }
  const maw=new T.Mesh(new T.SphereGeometry(2.4,10,8),dark);maw.scale.set(1.45,.65,.5);maw.position.set(0,-3.1,-5.05);head.add(maw);
  for(let i=0;i<7;i++){const tooth=new T.Mesh(new T.ConeGeometry(.33,1.15,5),pale);tooth.position.set(-2.1+i*.7,-3.4,-5.5);tooth.rotation.x=Math.PI;head.add(tooth);}
  const eyes=head.children.filter(c=>c.material===eye);
  // 臉上的觸鬚（下垂）
  for(let i=0;i<6;i++){const tt=ctTentacle(9,1.5,.9,skin,pale);tt.root.position.set((i-2.5)*1.25,-4.2,-4.2+Math.abs(i-2.5)*.4);tt.root.rotation.x=Math.PI*.92;tt.root.rotation.z=(i-2.5)*.08;head.add(tt.root);tents.push({...tt,amp:.18,sp:1.6,ph:i*.9,bx:.06,face:1});}
  // 背部破損的鰭狀外套膜，收在身體兩側，避免蝙蝠翅膀輪廓
  const wings=[];
  for(const s of [-1,1]){
    const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(s*7,5);sh.lineTo(s*8,1);sh.lineTo(s*6,-1);sh.lineTo(s*7,-4);sh.lineTo(s*2,-2);
    const w=new T.Mesh(new T.ShapeGeometry(sh),wing);const p=new T.Group();p.position.set(s*5,12,3.5);p.add(w);p.rotation.y=s*.75;g.add(p);wings.push({p,s});
    const bone=new T.Mesh(new T.CylinderGeometry(.22,.38,9,6),dark);bone.position.set(s*3.5,1,0);bone.rotation.z=-s*.8;p.add(bone);
  }
  // 從水中伸出的粗長觸手：分節肌肉、吸盤與勾爪，前方觸手抬高包圍玩家
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2+.12,front=Math.cos(a)<-.15,tt=ctTentacle(front?15:13,front?2.05:2.25,front?2.05:1.8,i%3?skin:dark,pale);
    tt.root.position.set(Math.cos(a)*CT_R*.88,-.3,Math.sin(a)*CT_R*.88);
    tt.root.rotation.y=-a+Math.PI/2;
    tt.root.rotation.z=front?-.34:((i%2)?-.12:.12);
    if(front)tt.root.rotation.x=-.22;
    g.add(tt.root);tents.push({...tt,amp:front?.24:.2,sp:.72+i%4*.16,ph:i*1.17,bx:front?-.24:-.12,ring:1});
    const barb=new T.Mesh(new T.ConeGeometry(.75,2.1,5),violet);barb.position.set(Math.cos(a)*CT_R*.88,1,Math.sin(a)*CT_R*.88);barb.rotation.z=-.5;g.add(barb);
  }
  // 水面泡沫圈
  const foam=new T.Mesh(new T.RingGeometry(CT_R*.9,CT_R*1.15,40),new T.MeshBasicMaterial({color:0xbfeee0,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));foam.rotation.x=-Math.PI/2;foam.position.y=.15;g.add(foam);
  g.userData={head,eyes,eye,tents,wings,foam};
  return g;
}
function ctAdd(o){scene.add(o);ctObjs.push(o);return o;}
function ctClear(){ for(const o of ctObjs){scene.remove(o);o.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material&&x.material.dispose)x.material.dispose();});}ctObjs=[]; }
export function cthulhu(cb={}){
  A=state();
  if(!root)init();
  if(train)endTrain();
  endBase();
  if(on&&!ct)endRun('up');
  root.hidden=false;on=true;resize();root.classList.add('ct');
  run=null;A.x=0;A.z=-44;A.yaw=Math.PI;A.hp=stats(A.equipment).hp;destination=null;
  for(const k of Object.keys(B))delete B[k];for(const k of Object.keys(skillCd))delete skillCd[k];
  resetField();clearDrones();for(const m of monsters.slice())removeMonster(m);world.clear(despawnSector);ctClear();
  const k=1+Math.max(2000,A.best||0)/420, hp=Math.round(3600*k**1.3*4.5); // 第 133 輪：再減半（9 倍→4.5 倍）
  const group=new T.Group();ctAdd(group);
  const model=ctModel();group.add(model);
  const sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,opacity:0,depthWrite:false}));sprite.scale.set(26,26,1);sprite.position.y=10;group.add(sprite);
  const m={group,sprite,model,attack:2.5,respawn:0,ft:0,fx:{},def:.55,id:'cthulhu',boss:1,ct:1,rad:CT_R,x:0,z:0,homeX:0,homeZ:0,hp,max:hp,reward:Math.round(4200*k*12),damage:0,name:'湖底古神・克蘇魯',speed:0};
  sprite.userData.monster=m;monsters.push(m);
  // 場地邊界（紅黑色的圈）
  const edge=new T.Mesh(new T.RingGeometry(CT_ARENA-1.4,CT_ARENA,96),new T.MeshBasicMaterial({color:0x7a1f3d,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));edge.rotation.x=-Math.PI/2;edge.position.y=.12;ctAdd(edge);
  ct={cb,boss:m,t:0,next:5,warns:[],n:0,done:false,shoot:3};
  rebuildShip();mapCenter.set(A.x*.6,0,A.z*.6);zoom=Math.max(zoom,innerWidth<=700?120:95);
  last=performance.now();drawBar();updateHud();
  $('abExit').textContent='🏃 '+t('撤退');
  G.UI.toast('🐙 '+t('湖底古神甦醒了！注意紅圈——那是牠要攻擊的範圍，快離開！'));
}
function endCt(){ if(!ct)return; for(const w of ct.warns)for(const o of w.objs)scene.remove(o);ct=null;ctClear();for(const m of monsters.slice())if(m.ct)removeMonster(m);root.classList.remove('ct');$('abExit').textContent='⬆ '+t('浮上返回'); }
// 紅圈：x,z 中心、r 半徑、dur 幾秒後結算、frac 船體上限的幾成傷害、grp 同一招只會打中一次
function ctWarn(x,z,r,dur,frac,grp,name){
  const fill=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0xff1f3a,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}));fill.rotation.x=-Math.PI/2;fill.position.set(x,.2,z);fill.scale.setScalar(r);fill.renderOrder=12;
  const grow=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0xff1f3a,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));grow.rotation.x=-Math.PI/2;grow.position.set(x,.22,z);grow.scale.setScalar(.01);grow.renderOrder=13;
  const ring=new T.Mesh(new T.RingGeometry(.96,1,48),new T.MeshBasicMaterial({color:0xff3b3b,transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.24,z);ring.scale.setScalar(r);ring.renderOrder=14;
  for(const o of [fill,grow,ring])scene.add(o);
  ct.warns.push({x,z,r,t:0,dur,frac,grp,name,objs:[fill,grow,ring],grow,fill});
}
const CT_ATK=['tentacle','vortex','ink','gaze'];
function ctCast(kind,quick){
  const s=quick?.82:1, bx=0, bz=0, g=++ct.n;
  if(kind==='tentacle'){ // 觸手拍擊：船的位置＋周圍 4 個
    ctWarn(A.x,A.z,9,1.9*s,.32,g,'觸手拍擊');
    for(let i=0;i<4;i++){const a=Math.random()*Math.PI*2,d=12+Math.random()*16,x=A.x+Math.cos(a)*d,z=A.z+Math.sin(a)*d;if(Math.hypot(x,z)>CT_R+4&&Math.hypot(x,z)<CT_ARENA)ctWarn(x,z,9,1.9*s+.25*i,.32,g,'觸手拍擊');}
  }else if(kind==='vortex'){ // 深淵漩渦：以古神為中心的超大圈，要往外逃
    ctWarn(bx,bz,CT_R+30,3.1*s,.55,g,'深淵漩渦');
  }else if(kind==='ink'){ // 墨汁衝擊：從古神朝船噴出一整排
    const a=Math.atan2(A.z-bz,A.x-bx);for(let d=CT_R+5;d<CT_ARENA;d+=10)ctWarn(bx+Math.cos(a)*d,bz+Math.sin(a)*d,7,2.1*s,.4,g,'墨汁衝擊');
  }else{ // 古神凝視：船腳下一個巨大的圈
    ctWarn(A.x,A.z,19,2.8*s,.7,g,'古神凝視');
  }
  G.UI.toast('⚠ '+t({tentacle:'古神舉起觸手……',vortex:'湖底開始旋轉！快往外逃！',ink:'古神吸了一大口氣……',gaze:'古神盯上你了！'}[kind]));
}
function ctAI(m,dt,st){
  const p=m.group.position, u=m.model.userData, stun=m.fx.stun;
  // 臉轉向船
  const face=Math.atan2(-(A.x-p.x),-(A.z-p.z));m.model.rotation.y+=Math.atan2(Math.sin(face-m.model.rotation.y),Math.cos(face-m.model.rotation.y))*Math.min(1,dt*.8);
  if(stun||ct.done)return;
  const half=m.hp<m.max*.5, rage=m.hp<m.max*.25;
  ct.next-=dt;
  if(ct.next<=0){
    const kind=CT_ATK[ct.n%4===3?3:Math.floor(Math.random()*4)];ctCast(kind,half);
    if(rage){const k2=CT_ATK.filter(x=>x!==kind&&x!=='vortex');ctCast(k2[Math.floor(Math.random()*k2.length)],true);}
    ct.next=(half?3.4:4.6)+Math.random()*1.2;
  }
  // 平常的觸手彈幕（不用躲，但會一直磨血）
  ct.shoot-=dt*(1-Math.min(.9,fv(m,'aslow')));
  if(ct.shoot<=0){ct.shoot=half?1.6:2.2;const dmg=stats(A.equipment).hp*.05;for(let k=-1;k<=1;k++)enemyFire(m,p.clone().add(new T.Vector3(k*4,14,0)),dmg,'#7dff9a',26,1.6);}
}
function ctTick(dt){
  const m=ct.boss,u=m.model.userData,tm=elapsed;
  for(const tt of u.tents)for(const [i,sg] of tt.segs.entries()){sg.rotation.x=(i?tt.bx:0)+Math.sin(tm*tt.sp+i*.55+tt.ph)*tt.amp;sg.rotation.z=Math.cos(tm*tt.sp*.7+i*.4+tt.ph)*tt.amp*.6;}
  for(const w of u.wings)w.p.rotation.z=w.s*(Math.sin(tm*1.3)*.18);
  u.head.position.y=15.5+Math.sin(tm*.9)*.5;u.foam.rotation.z=tm*.2;u.foam.material.opacity=.25+Math.sin(tm*2)*.1;
  const hot=ct.warns.length>0;for(const e of u.eyes)e.scale.setScalar(hot?1.25+Math.sin(tm*14)*.15:1);
  for(const w of ct.warns.slice()){
    w.t+=dt;const k=Math.min(1,w.t/w.dur);w.grow.scale.setScalar(Math.max(.01,w.r*k));w.fill.material.opacity=.14+k*.18;
    if(w.t<w.dur)continue;
    ct.warns.splice(ct.warns.indexOf(w),1);for(const o of w.objs){scene.remove(o);o.geometry.dispose();o.material.dispose();}
    missileFx.boom(new T.Vector3(w.x,1,w.z),Math.min(6,w.r/3));
    if(Math.hypot(A.x-w.x,A.z-w.z)<=w.r+1.2&&!ct.hitG?.has(w.grp)){(ct.hitG||(ct.hitG=new Set())).add(w.grp);hurtShip(stats(A.equipment).hp*w.frac,stats(A.equipment),m);floatDamage(0,ship.model.position.clone().add(new T.Vector3(0,6,0)),true,'💢 '+t(w.name),'crit');}
    for(const d of drones)if(d.hp>0&&Math.hypot(d.mesh.position.x-w.x,d.mesh.position.z-w.z)<=w.r)hurtDrone(d,d.max*w.frac,true);
  }
}
function ctWin(){
  if(!ct||ct.done)return;ct.done=true;
  for(const w of ct.warns)for(const o of w.objs)scene.remove(o);ct.warns=[];
  G.UI.toast('🏆 '+t('打倒了湖底古神！'));
  const cb=ct.cb;setTimeout(()=>{if(!ct)return;stop();cb&&cb.win&&cb.win();},2600);
}
const TAGN={main:'💥 主炮',gun:'⚔ 副炮',missile:'🚀 飛彈',drone:'🛸 無人艇',skill:'✨ 技能','dot:poison':'🟢 中毒','dot:bleed':'🩸 流血',unattributed:'💥 未標記的船艦傷害',fleet:'🚢 艦隊主炮','fleet-explosion':'💥 艦隊殉爆',teaBlast:'🧋 利維坦珍珠奶茶・屍爆',t:'🎯 測試攻擊'};
const tagName=k=>SD.SKILLS[k]?SD.SKILLS[k].icon+' '+t(SD.SKILLS[k].n)+(SD.SKILLS[k].ult?`<small class="dim">（${t('大招')}）</small>`:''):(TAGN[k]?TAGN[k].split(' ')[0]+' '+t(TAGN[k].split(' ').slice(1).join(' ')||TAGN[k]):esc(k));
function trainNear(){ let d=Infinity;for(const m of monsters)if(m.dummy)d=Math.min(d,dist(m));return d; }
function trainStat(){ const dps=train.time>.5?train.total/train.time:0,nd=trainNear();
  return `<span>⚔ DPS <b>${fmt(dps)}</b></span><span>💥 <b>${fmt(train.total)}</b></span><span>⏱ <b>${train.time.toFixed(1)}s</b></span><span>📏 <b>${Number.isFinite(nd)?nd.toFixed(1):'-'}</b> m</span>`; }
function trainPanel(){
  const box=$('abTrain');if(!train){box.hidden=true;return;}
  box.hidden=false;
  box.innerHTML=`<div class="ab-trh" data-tr="fold"><b>🪵 ${t('木頭訓練場')}</b><i class="ab-fold">▾</i></div>
    <div class="ab-trb">
      <div class="ab-trrow"><span>${t('木頭人')}</span>${[1,2,3,4].map(n=>`<button class="btn sm ${train.n===n?'gold':''}" data-tr="n:${n}">${n}</button>`).join('')}</div>
      <div class="ab-trrow"><span>${t('站位距離')}</span><input type="range" min="10" max="50" step="5" value="${train.d}" data-trd><b data-trdv>${train.d}</b>m</div>
      <div class="ab-trrow">${train.run?`<button class="btn sm" data-tr="stop">⏹ ${t('停止')}</button>`:`<button class="btn sm gold" data-tr="start">▶ ${t('開始')}</button>`}<button class="btn sm" data-tr="reset">🧹 ${t('清空')}</button><button class="btn sm" data-tr="dist">📊 ${t('分布')}</button></div>
    </div>
    <div class="ab-trstat" data-trstat>${trainStat()}</div>`;
}
function trainDist(){
  const rows=Object.entries(train.br).sort((a,b)=>b[1].sum-a[1].sum),sum=rows.reduce((a,[,r])=>a+r.sum,0)||1;
  const body=rows.length?rows.map(([k,r],i)=>`<tr><td>${i+1}</td><td>${tagName(k)}</td><td><div class="djpct"><i style="width:${(r.sum/sum*100).toFixed(1)}%"></i><span>${(r.sum/sum*100).toFixed(1)}%</span></div></td><td>${fmt(r.sum)}</td><td>${r.n?fmt(r.max):'—'}</td><td>${r.n||'—'}</td></tr>`).join('')
    :`<tr><td colspan="6" class="dim">${t('還沒有傷害紀錄，按「開始」打木頭人吧')}</td></tr>`;
  G.UI.modal(`<h2>📊 ${t('傷害分布')}</h2>
    <p class="dim small">⚔ DPS ${fmt(train.time>.5?train.total/train.time:0)}　💥 ${t('總傷害')} ${fmt(train.total)}　⏱ ${train.time.toFixed(1)}s　🪵 ${t('木頭人 {n} 個・距離 {d} 公尺',{n:train.n,d:train.d})}</p>
    <div class="djtabw"><table class="djtab"><thead><tr><th>${t('排行')}</th><th>${t('傷害方式')}</th><th>${t('佔比')}</th><th>${t('總傷害')}</th><th>${t('最高單下')}</th><th>${t('次數')}</th></tr></thead><tbody>${body}</tbody></table></div>
    <p class="dim small">${t('主炮、副炮、飛彈是裝備的武器；技能用名字列出。中毒、流血是持續傷害，沒有單下傷害。')}</p>
    <div class="mbtns"><button class="btn gold" data-close>${t('關閉')}</button></div>`);
}
function trainAct(k){
  if(!train)return;const [a,v]=k.split(':');
  if(a==='fold'){$('abTrain').classList.toggle('mini');return;}
  if(a==='n'){train.n=+v;A.trainCfg.n=train.n;train.run=false;trainReset();trainSpawn();}
  if(a==='start'){trainReset();train.run=true;if(!lock)focus=null;}
  if(a==='stop'){train.run=false;for(const m of monsters){m.fx={};}}
  if(a==='reset'){trainReset();G.UI.toast(t('傷害紀錄清空了，重新計算'));}
  if(a==='dist'){trainDist();return;}
  trainPanel();
}
function trainTick(){
  for(const m of monsters)if(m.dummy&&m.hp<m.max)m.hp=m.max;
  if((trainUi-=1)<=0){trainUi=8;const el=root.querySelector('[data-trstat]');if(el)el.innerHTML=trainStat();}
}
function endRun(end){ // 記錄這次下潛（黃昏卿可以查）
  if(!run)return;const d=Math.floor(A.depth);if(d>A.best)A.best=d;
  const gain=Math.max(0,d-Math.floor(run.from)),bonus=gain*10; // 第 139 輪：這次下潛增加的深度 ×10 變成金幣
  if(bonus>0){G.S.gold+=bonus;run.gold+=bonus;G.UI.toast('⬇ '+t('這次下潛推進了 {d} 公尺，深度獎勵 💰+{g}',{d:fmt(gain),g:fmt(bonus)}));}
  A.log.unshift({t:Date.now(),from:Math.floor(run.from),to:d,kills:run.kills,bosses:run.bosses,pirates:run.pirates,gold:Math.round(run.gold),sec:Math.round((Date.now()-run.t0)/1000),end});
  A.log=A.log.slice(0,30);run=null;
}
export function stop(){
  if(!on)return; if(train)endTrain(); endCt(); endRun('up'); on=false; hangarClose(); root.hidden=true; keys.clear(); destination=null; joy=null; clearDrones(); G.game.save();
}
export const active=()=>on;
export function mood(){ if(train)return 'service';return monsters.some(m=>m.boss&&m.hp>0&&dist(m)<70)?'joust':'arena'; }
const fleetModel=key=>FLEET_KEYS.includes(key)?fleetShips[key]||null:ship;
const skillOrigin=()=>fleetModel(skillSource)?.model.position||ship?.model.position||{x:A.x,z:A.z};
const dist=m=>{const p=skillOrigin();return Math.max(0,Math.hypot(m.group.position.x-p.x,m.group.position.z-p.z)-(m.rad||0));}; // 第 130 輪：古神很大，量到身體邊緣
const dxz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function records(){
  A=state();
  const rows=A.log.map((r,i)=>`<tr><td>${new Date(r.t).toLocaleString([], {month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</td><td>${fmt(r.from)} → <b>${fmt(r.to)}</b> m</td><td>${fmt(r.kills)} / ☠${r.bosses} / 🏴‍☠️${r.pirates}</td><td>💰${fmt(r.gold)}</td><td>${r.end==='sunk'?'💥 '+t('擊沉'):'⬆ '+t('浮上')}</td></tr>`).join('');
  G.UI.modal(`<div class="ab-log"><h2>📜 ${t('下潛紀錄')}</h2><p>🏆 ${t('最深紀錄')} <b>${fmt(A.best)}</b> m　·　${t('共 {n} 次下潛',{n:A.log.length})}</p>
    ${rows?`<div class="ab-logt"><table><tr><th>${t('時間')}</th><th>${t('深度')}</th><th>${t('擊倒／Boss／海盜')}</th><th>${t('金幣')}</th><th>${t('結果')}</th></tr>${rows}</table></div>`:`<p class="dim">${t('還沒有下潛紀錄。')}</p>`}
    <div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div></div>`);
}

// ── 船 ─────────────────────────────────────────────────────────────
function equipment(base=A.equipment,skin=A.skin,previewOverride=null){
  const eq={...base};for(const s of weaponSlots)eq[s]=[...base[s]];
  for(const [s,v] of Object.entries(skin||{}))if(mountCounts[s])v.forEach((id,i)=>{if(id)eq[s][i]=id;});else eq[s]=v; // 外觀只改模型，不參與 stats
  const pv=previewOverride;
  if(pv&&mountCounts[pv.slot])eq[pv.slot][pv.mount]=pv.id;
  else if(pv)eq[pv.slot]=pv.id;
  return eq;
}
function rebuildShip(){
  if(!scene)return;
  if(ship){scene.remove(ship.model);ship.disposePaint();}
  const inPreview=hangarOpen&&hangarTarget==='main';
  ship=buildShip(equipment(A.equipment,A.skin,inPreview?previewPart:null),A.look);scene.add(ship.model);
  ship.kinds=missileKinds(); syncShip(0,0); for(const key of FLEET_KEYS)rebuildFleetShip(key);
}
// 每個飛彈台發射不同款的騎士飛彈
const KIND_OF={s_swarm:'s_swarm',s_spiral:'cruise',s_bio:'s_bio',s_drill:'s_drill',s_chick:'auto',s_nova:'s_fat',s_hive:'s_tri',s_xeno:'para',s_fat:'s_fat',s_tri:'s_tri'};
const KINDS=['s_swarm','s_bio','s_drill','s_tri','s_fat','cruise','auto','para'];
const AOE={s_bio:4,s_xeno:4,s_fat:6,s_nova:5,s_drill:3}; // 本來就有範圍傷害的飛彈（半徑公尺）
function missileKinds(eq=A.equipment){
  const used=new Set();
  return (eq.missile||[]).map(id=>{if(!id)return null;let k=KIND_OF[id]||'s_swarm';if(used.has(k))k=KINDS.find(x=>!used.has(x))||k;used.add(k);return k;});
}
function syncShip(moving,sway){
  ship.model.position.set(A.x,Math.sin(elapsed*2.1)*0.17,A.z);
  ship.model.rotation.set(0,A.yaw,Math.sin(elapsed*1.13)*0.016+sway*0.07);
  for(const [i,jet] of ship.jets.entries())jet.scale.y=0.83+moving*0.7+Math.sin(elapsed*13+i*1.4)*0.13;
  for(const e of ship.eyes)e.position.x=e.userData.eye.x+Math.sin(elapsed*1.4)*e.userData.eye.amp; // 夜梟的單眼左右掃視
}
function fleetIds(){return [];} // 第 140 輪：2、3 號船跟本船共用零件，不會占用
function equipmentIds(eq){return Object.values(eq||{}).flatMap(v=>Array.isArray(v)?v:[v]).filter(Boolean);}
function rebuildFleetShip(key){
  if(!scene)return;
  const E=A?.[key],old=fleetModel(key),previous=old?.model.position.clone();
  if(old){scene.remove(old.model);old.disposePaint();}
  delete fleetShips[key];
  if(!E?.owned||!E.equipment)return;
  const inPreview=hangarOpen&&hangarTarget===key,model=buildShip(equipment(E.equipment,E.skin,inPreview?previewPart:null),E.look||A.look);model.model.scale.setScalar(.76);model.kinds=missileKinds(E.equipment);model.model.position.copy(previous||new T.Vector3(A.x,0,A.z));scene.add(model.model);
  const max=Math.max(1,Math.round(stats(A.equipment).hp*fleetK()));
  if(!Number.isFinite(E.hp)||!E.max)E.hp=max;else E.hp=Math.min(max,E.hp);
  E.max=max;model.model.visible=E.hp>0||inPreview;fleetShips[key]=model;
}
function rebuildEscortShip(){rebuildFleetShip('escort');}
function rebuildThirdShip(){rebuildFleetShip('third');}
function syncFleet(dt){
  for(const [i,key] of FLEET_KEYS.entries()){const E=A?.[key],vessel=fleetModel(key);if(!vessel||!E?.owned)continue;
  const offset=new T.Vector3(FLEET_SPOT[i][0],0,FLEET_SPOT[i][1]).applyAxisAngle(new T.Vector3(0,1,0),A.yaw),goal=new T.Vector3(A.x,0,A.z).add(offset),pos=vessel.model.position,delta=goal.clone().sub(pos);delta.y=0;
  const d=delta.length(),speed=stats(A.equipment).speed*1.25;if(d>.01)pos.addScaledVector(delta.normalize(),Math.min(d,speed*Math.max(0,dt)));
  pos.y=Math.sin(elapsed*2.1+1.2+i)*.17;vessel.model.rotation.y+=Math.atan2(Math.sin(A.yaw-vessel.model.rotation.y),Math.cos(A.yaw-vessel.model.rotation.y))*Math.min(1,dt*4);
  vessel.model.visible=E.hp>0||(hangarOpen&&hangarTarget===key);vessel.model.updateMatrixWorld(true);}
}

// ── 操作 ─────────────────────────────────────────────────────────────
function blocked(x,z){ if(ct&&(Math.hypot(x,z)<CT_R+3||Math.hypot(x,z)>CT_ARENA-2))return true; if(train&&Math.hypot(x-TR_C.x,z-TR_C.z)>TR_R-3)return true; return world.islands.some(i=>Math.hypot(x-i.x,z-i.z)<i.r*0.93+1.4); }
function pickMonster(cx,cy,rect){ // 點得不夠準也算：螢幕上 42px 內最近的怪
  let best=null,bd=42;const v=new T.Vector3();
  for(const m of monsters){if(m.hp<=0||!m.group.visible)continue;v.copy(m.group.position);v.y+=m.boss?4:1.8;v.project(camera);if(v.z>1)continue;
    const d=Math.hypot((v.x+1)/2*rect.width-cx,(1-v.y)/2*rect.height-cy);if(d<bd){bd=d;best=m;}}
  return best;
}
function controls(){
  const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  addEventListener('keydown',e=>{
    if(!on||e.isComposing||G.UI.busy())return;
    if(e.code==='Escape'&&hangarOpen){hangarClose();return;}
    if(hangarOpen||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
    const n=/^Digit([1-6])$/.exec(e.code);if(n){const id=A.bar[+n[1]-1];if(id)cast(id,true);return;}
    if(!movement.includes(e.code))return;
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
    const hm=hit?hit.object.userData.monster:pickMonster(e.clientX-rect.left,e.clientY-rect.top,rect);
    // 第 116 輪：點怪物＝鎖定（武器、技能、子母彈都優先打它）；再點一次取消
    if(hm){if(lock===hm){lock=null;G.UI.toast(t('取消鎖定'));}else{lock=hm;focus=hm;G.UI.toast('🔒 '+t('鎖定「{n}」：武器和技能都優先打它',{n:t(hm.name)}));}}
    else if(ray.ray.intersectPlane(flightPlane,origin))destination={x:origin.x,z:origin.z};
    keys.clear();
  };
  view.onpointercancel=()=>{pointer=null;};
  view.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom+Math.sign(e.deltaY)*4,16,zMax());},{passive:false});
  // 手機：左下的半透明搖桿
  const pad=$('abJoy'),knob=$('abKnob');
  const jmove=e=>{const r=pad.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width/2;let x=(e.clientX-cx)/R,y=(e.clientY-cy)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}joy={x,y};knob.style.transform=`translate(${x*R*.55}px,${y*R*.55}px)`;};
  pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);destination=null;jmove(e);};
  pad.onpointermove=e=>{if(joy)jmove(e);};
  pad.onpointerup=pad.onpointercancel=()=>{joy=null;knob.style.transform='';};
}
function bindUI(){
  $('abTrain').addEventListener('click',e=>{const b=e.target.closest('[data-tr]');if(b){e.stopPropagation();trainAct(b.dataset.tr);}});
  $('abTrain').addEventListener('input',e=>{if(!e.target.matches('[data-trd]')||!train)return;root.querySelector('[data-trdv]').textContent=e.target.value;});
  $('abTrain').addEventListener('change',e=>{if(!e.target.matches('[data-trd]')||!train)return;train.d=+e.target.value;A.trainCfg.d=train.d;train.run=false;trainReset();trainSpawn();trainPanel();});
  $('abExit').onclick=()=>G.AD.stop();
  $('abSet').onclick=()=>G.UI.settings&&G.UI.settings();
  const fold=v=>{root.classList.toggle('hfold',v);$('abHFold').textContent=v?'▲':'▼';}; // 第 142 輪：手機版艦隊 HP 摺疊（只留本船）
  $('abHFold').onclick=e=>{e.stopPropagation();A.hullFold=!A.hullFold;fold(A.hullFold);G.game.save();};fold(!!(G.S.abyss&&G.S.abyss.hullFold));
  $('abSkill').onclick=()=>skills();
  $('abHangar').onclick=()=>hangarOpen?hangarClose():hangarShow();
  $('abHClose').onclick=hangarClose;
  $('abRotate').onclick=()=>{preview=!preview;$('abRotate').classList.toggle('on',preview);};
  $('abZin').onclick=()=>{zoom=clamp(zoom-6,16,zMax());};
  $('abZout').onclick=()=>{zoom=clamp(zoom+8,16,zMax());};
  $('abCard').onclick=()=>$('abCard').classList.toggle('mini');
  $('abBar').onclick=e=>{const b=e.target.closest('[data-abk]');if(!b)return;if(b.dataset.abk==='auto'){A.autoCast=!A.autoCast;drawBar();return;}const id=A.bar[+b.dataset.abk];if(id)cast(id,true);};
}
function move(dt,st){
  if(dashTg&&(dashTg.hp<=0||!monsters.includes(dashTg)))dashTg=null;
  if(dashTg&&(dist(dashTg)<=(dashTg.boss?13:dashTg.pirate?12:10.5)||!B.dash)){ // 第 117 輪：全速接近撞上目標：傷害＋暈眩 1.5 秒
    if(dist(dashTg)<=16){const m=dashTg;missileFx.boom(m.group.position.clone().add(new T.Vector3(0,1.4,0)),1.6);hit(m,atk()*V('g2','d')/100,'gun',{tag:'g2',fx:x=>addFx(x,'stun',1.5)});floatDamage(0,m.group.position.clone().add(new T.Vector3(0,7,0)),false,'💫 '+t('暈眩'),'skill');B.dash=0;}
    dashTg=null;
  }
  let dx=0,dz=0;
  if(B.dash&&dashDir){dx=dashDir.x;dz=dashDir.z;}
  else if(joy&&Math.hypot(joy.x,joy.y)>.15){const hz=-joy.y,hx=joy.x;dx=hx*Math.cos(angle)-hz*Math.sin(angle);dz=-hx*Math.sin(angle)-hz*Math.cos(angle);destination=null;}
  else if(keys.size){
    const hz=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
    const hx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    dx=hx*Math.cos(angle)-hz*Math.sin(angle);dz=-hx*Math.sin(angle)-hz*Math.cos(angle);
  }else if(destination){dx=destination.x-A.x;dz=destination.z-A.z;}
  const d=Math.hypot(dx,dz);
  if(d<(destination?1.1:0.01)){if(destination)destination=null;syncShip(0,0);return 0;}
  const sp=st.speed*(B.dash?SD.val('g2','s',SD.lv(A,'g2'))/100:1)*(joy&&!B.dash?Math.min(1,Math.hypot(joy.x,joy.y)*1.2):1);
  const step=Math.min(sp*dt,destination&&!B.dash?d:Infinity),x=A.x+dx/d*step,z=A.z+dz/d*step;
  const desired=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(desired-A.yaw),Math.cos(desired-A.yaw));
  A.yaw+=clamp(delta,-dt*(B.dash?8:3.2),dt*(B.dash?8:3.2));
  let moving=0;
  if(!blocked(x,A.z)){A.x=x;moving=1;}
  if(!blocked(A.x,z)){A.z=z;moving=1;}
  if(!moving){destination=null;B.dash=0;}
  syncShip(moving,clamp(delta,-0.55,0.55));
  return moving;
}

// ── 怪物：中型（鯊魚、魷魚、巨蛇）、小型（大世界水生怪）、Boss、海盜船 ─────────────────
function seaTexture(id){
  if(!monsterTextures.has(id)){const tx=loader.load('abyss/assets/'+id+'.png');tx.colorSpace=T.SRGBColorSpace;tx.magFilter=tx.minFilter=T.NearestFilter;tx.generateMipmaps=false;monsterTextures.set(id,tx);}
  const tx=monsterTextures.get(id).clone();tx.repeat.set(1/4,1);return tx;
}
const mobTex=new Map();
function mobFrame(id,f,pose){
  const key=id+f+pose;if(mobTex.has(key))return mobTex.get(key);
  const c=G.A.mob(id,f,pose)||G.A.mob(id,0,'idle');const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.magFilter=tx.minFilter=T.NearestFilter;tx.generateMipmaps=false;
  mobTex.set(key,tx);return tx;
}
const pirateProto={};
const PIRATES={ // 海盜：用低階配件組的 3D 船（三種打法）
  kite:{n:'海盜飛彈艇',hp:1400,dmg:15,reward:1600,def:.1,speed:7.5,eq:{hull:'h_dart',bow:'w_spike',bridge:'b_cab',cargo:'c_small',wing:'f_delta',engine:'e_twin',main:[null,null,null,null],gun:[null,null,null,null,null,null],missile:['s_swarm','s_chick',null,null,null]}},
  gunner:{n:'海盜炮艇',hp:2000,dmg:22,reward:1900,def:.2,speed:6.2,eq:{hull:'h_old',bow:'w_blunt',bridge:'b_tac',cargo:'c_std',wing:'f_basic',engine:'e_ion',main:['m_rail','m_rail',null,null],gun:['g_pulse',null,null,null,null,null],missile:[null,null,null,null,null]}},
  ghost:{n:'鬼盜船',elite:1,hp:7200,dmg:34,reward:9000,def:.4,speed:8.6,look:{hull:'#2a2240',wpn:'#1c1830',lights:'#b57bff',glass:'#c9a0ff',glow:'#b57bff',flame:'#9d6bff'},eq:{hull:'h_wraith',bow:'w_core',bridge:'b_stalker2',cargo:'c_small',wing:'f_wraith',engine:'e_plasma',main:['m_beam','m_beam',null,null],gun:['g_mini','g_laser',null,null,null,null],missile:['s_bio','s_drill',null,null,null]}},
  brawler:{n:'海盜突擊艦',hp:3200,dmg:8,reward:2400,def:.45,speed:7.8,eq:{hull:'h_haul',bow:'w_drill',bridge:'b_cab',cargo:'c_small',wing:'f_armor',engine:'e_twin',main:[null,null,null,null],gun:['g_pulse','g_laser','g_pulse','g_laser','g_pulse','g_laser'],missile:[null,null,null,null,null]}},
};
// 第 140 輪：海盜航空母艦（殺 10 艘海盜後來復仇；體型 ×4、強度≈深海屠夫）
PIRATES.carrier={n:'海盜航空母艦',elite:1,hp:0,dmg:0,reward:0,def:.3,speed:9,look:{hull:'#3a1a1a',wpn:'#2a2a2a',lights:'#ff3030',glass:'#ff5040',glow:'#ff6a3c',flame:'#ff7a2a'},
  eq:{hull:'h_blade',bow:'w_field',bridge:'b_ai',cargo:'c_anchor',wing:'f_delta',engine:'e_tri',main:['m_beam','m_beam','m_beam','m_beam'],gun:['g_pulse','g_laser','g_pulse','g_laser','g_pulse','g_laser'],missile:[null,null,null,null,null]}}; // 第 141 輪：航母不帶飛彈
const piratePick=list=>{const options=list.slice(-7);return options[Math.floor(Math.random()*options.length)];};
for(let i=1;i<=6;i++){
  const style=['kite','gunner','brawler'][(i-1)%3],base=PIRATES[style],eq={};
  for(const slot of slots){if(mountCounts[slot]){const mounts=Array(mountCounts[slot]).fill(null);mounts[0]=piratePick(sample[slot]);eq[slot]=mounts;}else eq[slot]=piratePick(sample[slot]);}
  PIRATES['raider'+i]={...base,n:`海盜突擊艇 ${i}`,style,eq,look:{hull:['#412d2a','#343c46','#453444','#2e4543','#51442b','#3a2f45'][i-1],wpn:'#292d35',lights:['#ff4059','#ffb347','#c879ff','#5be0ca','#ff6354','#65b8ff'][i-1],glass:'#ff977f'}};
}
function pirateModel(type){
  if(!pirateProto[type]){const s=buildShip(PIRATES[type].eq,PIRATES[type].look||{hull:'#3b2424',wpn:'#2a2a2a',lights:'#ff3030',glass:'#ff5040'});const f=pirateFlag();f.position.set(0,2.4,1.6);s.model.add(f);pirateProto[type]=s.model;}
  return pirateProto[type].clone();
}
const TURRET_R=42; // 砲台射程（公尺）
let turretProto=null;
function turretModel(){
  if(!turretProto){
    const g=new T.Group(),M=c=>new T.MeshStandardMaterial({color:c,roughness:.7,metalness:.2}),E=c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.6});
    const add=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;};
    add(new T.CylinderGeometry(2.1,2.6,1.2,8),M('#6f8f8a'),0,.6,0);
    add(new T.CylinderGeometry(2.25,2.25,.18,8),M('#c9a24e'),0,1.25,0);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(new T.BoxGeometry(.35,.9,.35),M('#8fb3ad'),Math.cos(a)*1.9,1.0,Math.sin(a)*1.9);}
    const head=new T.Group();head.position.y=1.9;g.add(head);
    const dome=new T.Mesh(new T.SphereGeometry(1.25,14,8,0,Math.PI*2,0,Math.PI/2),M('#5c7f7a'));head.add(dome);
    const band=new T.Mesh(new T.TorusGeometry(1.22,.08,6,20),M('#c9a24e'));band.rotation.x=Math.PI/2;head.add(band);
    for(const s2 of [-.32,.32]){const b=new T.Mesh(new T.CylinderGeometry(.16,.2,2.6,8),M('#3d4f55'));b.rotation.x=Math.PI/2;b.position.set(s2,.55,-1.5);head.add(b);const tip=new T.Mesh(new T.TorusGeometry(.2,.06,6,10),M('#c9a24e'));tip.position.set(s2,.55,-2.8);head.add(tip);}
    const core=new T.Mesh(new T.SphereGeometry(.42,12,8),E('#4fe3ff'));core.position.set(0,1.15,0);head.add(core);
    g.userData.head=head;g.userData.core=core;turretProto=g;
  }
  const c=turretProto.clone(true);c.userData.head=c.children.find(x=>x.isGroup);c.userData.core=c.userData.head.children[c.userData.head.children.length-1];c.userData.core.material=c.userData.core.material.clone();return c;
}
function makeMonster(o){
  const group=new T.Group();group.position.set(o.x,0,o.z);
  let sprite;
  if(o.turret){ // 亞特蘭提斯防禦砲台：古代石座＋金邊、會轉的砲塔、發光的能量核心
    const m=turretModel();group.add(m);o.model=m;o.head=m.userData.head;o.core=m.userData.core;
    sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,opacity:0,depthWrite:false}));sprite.scale.set(5,5,1);sprite.position.y=2;
    const ring=new T.Mesh(new T.RingGeometry(TURRET_R-.4,TURRET_R,48),new T.MeshBasicMaterial({color:0x4fe3ff,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.15;group.add(ring);o.range=ring; // 射程圈
  }else if(o.dummy){ // 第 116 輪：木頭人
    const m=dummyModel();group.add(m);o.model=m;
    sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,opacity:0,depthWrite:false}));sprite.scale.set(4,5.5,1);sprite.position.y=2.6;
  }else if(o.pirate){
    const big=o.carrier?4:1,m=pirateModel(o.pirate);m.scale.setScalar((o.pirate==='ghost'?.85:.72)*big);group.add(m);o.model=m;
    sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,opacity:0,depthWrite:false}));sprite.scale.set(8*big,5*big,1);sprite.position.y=1.5*big;
    const ring=new T.Mesh(new T.RingGeometry(5*big,5.5*big,28*big),new T.MeshBasicMaterial({color:o.carrier?0xff2a2a:o.pirate==='ghost'?0xb57bff:0xff7043,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=-1.5;group.add(ring);
  }else if(o.butcher){ // 第 139 輪：深海屠夫——克蘇魯章魚怪的外型（湖底古神的模型縮小）
    const m=ctModel();m.scale.setScalar(.9);m.position.y=-1.8;group.add(m);o.model=m; // 第 140 輪：體型放大 3 倍
    sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,opacity:0,depthWrite:false}));sprite.scale.set(27,27,1);sprite.position.y=10.5;
    const ring=new T.Mesh(new T.RingGeometry(16.8,19.2,48),new T.MeshBasicMaterial({color:0x9b1b3a,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=-1.4;group.add(ring);
  }else if(o.boss||o.small){
    const tx=mobFrame(o.id,0,'idle'), img=tx.image, hgt=o.boss?7+Math.min(4,(D.MOBS[o.id].h||2)*1.2):2.6+(D.MOBS[o.id].h||1)*1.1;
    sprite=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,alphaTest:.2}));sprite.scale.set(hgt*img.width/img.height,hgt,1);sprite.position.y=hgt*.4;
    if(o.boss){const ring=new T.Mesh(new T.RingGeometry(3.2,3.8,24),new T.MeshBasicMaterial({color:0xff4060,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=-1.5;group.add(ring);}
  }else{
    const tx=seaTexture(o.id),S=SEA[o.id];
    sprite=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,alphaTest:.24}));sprite.scale.set(S.w*S.s,S.h*S.s,1);sprite.position.y=S.h*S.s*.33;o.texture=tx;
  }
  group.add(sprite);scene.add(group);
  const m=Object.assign({group,sprite,attack:1.5,respawn:0,ft:0,fx:{},def:o.boss?.2:o.small?.05:.1},o);
  if(MELEE.has(o.id)&&!o.pirate)m.speed=(m.speed||4)*(o.boss?1.8:1.6); // 近戰型跑得快
  sprite.userData.monster=m;monsters.push(m);return m;
}
const SMALL_STAT=[220,260,6];
function spawnEnemy([id,x,z,hp,reward,damage,y],sector){
  const k=tier();
  if(id==='turret'){const m=makeMonster({id,turret:1,x,z,homeX:x,homeZ:z,sector,y:y||4,hp:Math.round(hp*k**1.25),max:Math.round(hp*k**1.25),reward:Math.round(reward*k),damage:damage*k,name:'亞特蘭提斯防禦砲台',speed:0,def:.3});m.group.position.y=(y||4)+.3;return;}
  if(id==='small'){const ids=smallIds();if(!ids.length)return;const sid=ids[Math.abs(Math.floor(x*7+z*13))%ids.length];
    makeMonster({id:sid,small:1,x,z,homeX:x,homeZ:z,sector,hp:Math.round(hp*k**1.25),max:Math.round(hp*k**1.25),reward:Math.round(reward*k),damage:damage*k,name:D.MOBS[sid].n,speed:5.5});return;}
  makeMonster({id,x,z,homeX:x,homeZ:z,sector,hp:Math.round(hp*k**1.25),max:Math.round(hp*k**1.25),reward:Math.round(reward*k),damage:damage*k,name:SEA[id].n,speed:id==='shark'?5:3});
}
function around(r0,r1){const a=Math.random()*Math.PI*2,r=r0+Math.random()*(r1-r0);return [A.x+Math.cos(a)*r,A.z+Math.sin(a)*r];}
function spawnBoss(){
  const ids=bossIds();if(!ids.length)return;
  const id=ids[Math.floor(Math.random()*ids.length)], k=tier(), [x,z]=around(75,95);
  const m=makeMonster({id,boss:1,x,z,homeX:x,homeZ:z,hp:Math.round(3600*k**1.3),reward:Math.round(4200*k),damage:24*k,name:D.MOBS[id].n,speed:7.5+Math.random()*3+Math.min(4,A.depth/900)});
  m.max=m.hp;G.UI.toast('☠ '+t('深淵 Boss「{n}」盯上你了！',{n:t(m.name)}));
}
// 第 139 輪：深海屠夫——強度＝這個深度一般 Boss 的 15 倍；速度＝目前最快的 Boss（近戰、滿速）再快 15%
const BOSS_TOP=(7.5+3+4)*1.8;
function spawnButcher(forced){
  if(run&&!forced)run.carrierN=0; // 第 142 輪：屠夫單獨出現＝航母連續次數歸零
  const k=tier(), [x,z]=around(70,90), K=15;
  const m=makeMonster({id:'butcher',boss:1,butcher:1,rad:10.5,x,z,homeX:x,homeZ:z,hp:Math.round(3600*k**1.3*K),reward:Math.round(4200*k*K),damage:24*k*K,name:'深海屠夫',speed:BOSS_TOP*1.15,def:.3});
  m.max=m.hp;m.aggro=elapsed;
  G.UI.toast('🐙 '+t('「深海屠夫」從深淵裡衝出來了！牠又快又狠——小心！'),);
}
// 第 140 輪：深海屠夫、海盜航母不會同時出現：條件達成時另一隻還在（或航母倒數中）就排隊，前一隻死掉馬上出現
const bigBusy=()=>monsters.some(m=>(m.butcher||m.carrier)&&m.hp>0)||!!(run&&run.carrierT>0);
function queueBig(kind){ if(!run)return; if(bigBusy()){(run.bigQ||(run.bigQ=[])).push(kind);return;} startBig(kind,false); }
function startBig(kind,now){
  if(kind==='butcher'){spawnButcher();return;}
  if(now){spawnCarrier();return;}
  run.carrierT=10;G.UI.toast('🏴‍☠️ '+t('海盜航母憤怒了！要來為牠的手下復仇——10 秒後抵達！'));
}
function bigDied(){ if(run&&run.bigQ&&run.bigQ.length&&!bigBusy())startBig(run.bigQ.shift(),true); }
function spawnCarrier(){
  // 第 142 輪：航母連續第 5 次（中間沒有單獨出現過屠夫）→ 強制把深海屠夫一起叫出來
  if(run){run.carrierN=(run.carrierN||0)+1;if(run.carrierN>=5){run.carrierN=0;if(run.bigQ)run.bigQ=run.bigQ.filter(k=>k!=='butcher');run.butcher=1;spawnButcher(true);G.UI.toast('☠ '+t('海盜航母連續第 5 次來襲——深海屠夫也一起出現了！'));}}
  const k=tier(), [x,z]=around(75,95), K=15;
  const m=makeMonster({id:'carrier',pirate:'carrier',carrier:1,boss:1,rad:8,x,z,homeX:x,homeZ:z,hp:Math.round(3600*k**1.3*K*.5), /* 第 141 輪：HP -50% */reward:Math.round(4200*k*K),damage:24*k*K,name:'海盜航空母艦',speed:9,def:.3});
  m.max=m.hp;m.aggro=elapsed;m.cMain=2;m.cGun=1;m.cMsl=3;m.cChain=5;
  G.UI.toast('🏴‍☠️ '+t('「海盜航空母艦」來復仇了！主砲、副砲、飛彈、海盜鎖鏈——小心！'));
}
function carrierAI(m,dt,st,p,dx,dz,d,step,stun){
  if(d<34)step(-1);else if(d>50)step(1,1.25);
  const face=Math.atan2(-dx,-dz);m.model.rotation.y+=Math.atan2(Math.sin(face-m.model.rotation.y),Math.cos(face-m.model.rotation.y))*Math.min(1,dt*2);
  p.y=Math.sin(elapsed*1.2)*.5;
  if(m.chainT>0){ // 海盜鎖鏈：把船往航母拉、每秒扣血、看得到的鐵鏈
    m.chainT-=dt;const s=ship.model.position,e=p.clone().add(new T.Vector3(0,4,0)),v=s.clone().add(new T.Vector3(0,1,0)).sub(e),len=v.length()||.01;
    if(!m.chainLine){m.chainLine=new T.Mesh(new T.CylinderGeometry(.35,.35,1,6,1,true),new T.MeshBasicMaterial({color:0x8a8f98,transparent:true,opacity:.95,depthWrite:false,fog:false}));m.chainLine.renderOrder=14;scene.add(m.chainLine);}
    m.chainLine.visible=true;m.chainLine.position.copy(e).addScaledVector(v,.5);m.chainLine.scale.set(1,len,1);m.chainLine.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.divideScalar(len));
    if(d>22){const k=Math.min(d-22,15*dt);A.x-=dx/d*k;A.z-=dz/d*k;}
    if((m.chainHit=(m.chainHit||0)-dt)<=0){m.chainHit=1;if(!B.inv&&!B.peace)hurtShip(m.damage*.12*(1-fv(m,'weak')),st,m);}
    if(m.chainT<=0&&m.chainLine)m.chainLine.visible=false;
  }
  if(stun)return;
  const from=(x,y)=>p.clone().add(new T.Vector3(x,y,0)),weak=(1-fv(m,'weak'))*(1-fv(m,'chainAtk'));
  if((m.cMain-=dt)<=0&&d<85){m.cMain=3;for(let i=0;i<5;i++)enemyFire(m,from((i-2)*4,9),m.damage*.25,'#ff5a3c',36,1.9);} // 主砲 ×5
  if((m.cGun-=dt)<=0&&d<65){m.cGun=1.2;for(let i=0;i<8;i++)enemyFire(m,from((i%4-1.5)*5,6+(i<4?0:2)),m.damage*.06,'#ffd23f',46,.75);} // 副砲 ×8
  if(false&&(m.cMsl-=dt)<=0&&d<100){ // 第 141 輪：航母取消飛彈
 m.cMsl=5;['s_swarm','s_bio','s_drill'].forEach((kind,i)=>{if(Math.random()<cmiss(m)+fv(m,'blind'))return;const tg=enemyTarget(m),dm=m.damage*.3*weak;missileFx.shoot(from((i-1)*6,10),tg.pos,()=>tg.hurt(dm,m,1),kind,1.3,i*.25,1,live(m));});} // 飛彈 3 種
  if((m.cChain-=dt)<=0&&d<80&&!(m.chainT>0)){m.cChain=10;m.chainT=4;m.chainHit=0;G.UI.toast('⛓ '+t('海盜鎖鏈勾住了鸚鵡螺號！'));}
}
function butcherAI(m,dt,st,p,dx,dz,d,step,stun){
  const u=m.model.userData,tm=elapsed;
  for(const tt of u.tents)for(const [i,sg] of tt.segs.entries()){sg.rotation.x=(i?tt.bx:0)+Math.sin(tm*tt.sp*2.2+i*.55+tt.ph)*tt.amp;sg.rotation.z=Math.cos(tm*tt.sp*1.6+i*.4+tt.ph)*tt.amp*.6;}
  u.head.position.y=15.5+Math.sin(tm*2)*.6;
  for(const e of u.eyes)e.scale.setScalar(d<12?1.3+Math.sin(tm*14)*.2:1);
  const face=Math.atan2(-dx,-dz);m.model.rotation.y+=Math.atan2(Math.sin(face-m.model.rotation.y),Math.cos(face-m.model.rotation.y))*Math.min(1,dt*5);
  p.y=.4+Math.sin(tm*1.8)*.4;
  if(d>12)step(1,d>48?1.2:1); // 第 140 輪：體型 ×3，咬人距離跟著變大
  if(stun)return;
  const weak=(1-fv(m,'weak'))*(1-fv(m,'chainAtk'));
  if(d<20&&(m.bite=(m.bite||0)-dt)<=0){m.bite=.9;if(Math.random()>=cmiss(m)){hurtShip(m.damage*weak,st,m);floatDamage(0,p.clone().add(new T.Vector3(0,12,0)),true,'🔪 '+t('屠宰'),'crit');}}
  if(d<55&&m.attack<=0){m.attack=2.4;for(let k=-1;k<=1;k++)enemyFire(m,p.clone().add(new T.Vector3(k*7.5,15,0)),m.damage*.35,'#7dff9a',34,1.3);}
}
function spawnWave(){ // 獵殺小隊（第 113 輪：數量 ×2.5，混進小怪）
  const n=Math.round((1+Math.floor(Math.random()*Math.min(4,1+A.depth/500)))*2.5), kinds=['shark','squid','serpent','small','small'], k=tier();
  for(let i=0;i<n;i++){
    const id=kinds[Math.floor(Math.random()*kinds.length)], [x,z]=around(60,85);
    if(id==='small'){const ids=smallIds(),sid=ids[Math.floor(Math.random()*ids.length)];makeMonster({id:sid,small:1,hunter:1,x,z,homeX:x,homeZ:z,hp:Math.round(SMALL_STAT[0]*k**1.25),max:Math.round(SMALL_STAT[0]*k**1.25),reward:Math.round(SMALL_STAT[1]*k),damage:SMALL_STAT[2]*k,name:D.MOBS[sid].n,speed:8});continue;}
    const base={shark:[390,420,9],squid:[980,820,14],serpent:[2450,1700,21]}[id];
    makeMonster({id,hunter:1,x,z,homeX:x,homeZ:z,hp:Math.round(base[0]*k**1.25),max:Math.round(base[0]*k**1.25),reward:Math.round(base[1]*k),damage:base[2]*k,name:SEA[id].n,speed:id==='shark'?7:5});
  }
}
const pirateMul=()=>A.depth>=10000?3:A.depth>=5000?2:1; // 第 140 輪：深度 5000m 海盜數量 ×2、10000m ×3
function spawnPirates(){
  const n=pirateMul()*(1+(Math.random()<Math.min(.7,A.depth/1500)?1:0)+(A.depth>900&&Math.random()<.4?1:0)), k=tier(), types=Object.keys(PIRATES).filter(x=>!PIRATES[x].elite);
  const ghost=A.depth>=300&&Math.random()<Math.min(.45,.15+A.depth/4000); // 第 115 輪：精英「鬼盜船」帶頭
  const [cx,cz]=around(80,100);
  for(let i=0;i<n;i++){
    const type=ghost&&i===0?'ghost':types[Math.floor(Math.random()*types.length)],P=PIRATES[type],x=cx+(i%3-1)*9+Math.floor(i/3)*4,z=cz+(i%2)*7+Math.floor(i/3)*8;
    const m=makeMonster({id:type,pirate:type,hunter:1,x,z,homeX:x,homeZ:z,hp:Math.round(P.hp*k**1.25),reward:Math.round(P.reward*k),damage:P.dmg*k,name:P.n,speed:P.speed,def:P.def});m.max=m.hp;
  }
  G.UI.toast(ghost?'👻 '+t('鬼盜船帶著海盜出現了！'):'🏴‍☠️ '+t('海盜出現了！'));
}
function removeMonster(m){ if(m.chainLine){scene.remove(m.chainLine);m.chainLine.geometry.dispose();m.chainLine.material.dispose();m.chainLine=null;} const i=monsters.indexOf(m);if(i>=0)monsters.splice(i,1);if(focus===m)focus=null;if(lock===m)lock=null;scene.remove(m.group);m.sprite.material.dispose();if(m.texture)m.texture.dispose(); }
function despawnSector(key){ for(const m of monsters.slice())if(m.sector===key)removeMonster(m); }

// ── 狀態異常（敵人）：spawn 飛彈產卵、poison 中毒、bleed 流血、brk 破甲、slow 緩速、weak 傷害下降、aslow 攻速下降、blind 致盲、
//    stun 暈眩、curse 鬼盜詛咒、defDown 防禦下降、vuln 受傷增加、hook 鉤索、chainAtk 鎖鏈（攻擊下降、不能爆擊）──
const fxK=()=>1+V('s9','t')/100; // 第 120 輪：深海鳳梨 負面狀態持續時間
function addFx(m,k,sec,v=1,extra){ if(!m||m.hp<=0)return;sec*=fxK();const f=m.fx[k];if(f){f.t=Math.max(f.t,sec);f.v=Math.max(f.v,v);if(extra)Object.assign(f,extra);}else m.fx[k]=Object.assign({t:sec,v},extra||{}); }
function dot(m,k,sec,dps){ sec*=fxK();const f=m.fx[k];if(f){f.t=Math.max(f.t,sec);f.dps=Math.max(f.dps,dps);}else m.fx[k]={t:sec,v:1,dps,tick:1}; }
const fv=(m,k)=>m.fx[k]?m.fx[k].v:0;
function tickFx(m,dt){
  for(const [k,f] of Object.entries(m.fx)){
    f.t-=dt;
    if(f.dps&&(f.tick-=dt)<=0){f.tick=1;damageEnemy(m,f.dps,false,k==='poison'?'tox':'bleed','dot:'+k);}
    if(f.t<=0){delete m.fx[k];if(k==='hook')unchain(m);}
    if(m.hp<=0)return;
  }
}

// ── 戰鬥 ─────────────────────────────────────────────────────────────
// 每一種傷害來源的加成（每幀算一次）
let mods={};
function srcMods(st){
  const nMain=st.nMain;
  const base=()=>({dmg:(1+st.dmgP)*st.wpn,crit:st.crit,cd:st.critDmg,acc:st.acc/100,aspd:st.aspd,rng:0,rngK:1});
  const main=base(),gun=base(),missile=base(),drone=base();
  // 被動（飛彈／主炮／副炮體系）
  const mv=sailing(); // 第 120 輪：甩槍狙擊只在移動的時候
  main.dmg*=1+V('c4','d')/100;main.crit+=(mv?V('c1','c')/100:0)+V('c3','c')/100+rhythm/100;main.cd+=V('c3','cd')/100+V('c7','cd')/100;
  main.acc+=(mv?V('c1','a')/100:0)+V('c7','a')/100;main.aspd+=V('c8','s')/100*nMain+V('c3','s')/100;main.rng+=mv?V('c1','r'):0;
  gun.dmg*=1+V('m5','g')/100;gun.crit+=V('g8','c')/100;gun.acc+=V('g4','a')/100;gun.aspd+=V('g4','s')/100;gun.rng+=V('g4','r');
  missile.dmg*=(1+V('m5','d')/100)*(sailing()?(L('m4')?V('m4','mx'):1)*(alive('turbo')?V('d5','mx'):1):1);missile.cd+=V('m5','cd')/100; // 第 119 輪：移動的時候 衛星鎖定／渦輪艇 飛彈傷害倍率（無人艇也吃）
 missile.acc+=V('m4','a')/100;missile.rngK=1+V('m4','r')/100;missile.cdr=V('m5','mc');
  // 第 118 輪：無人艇開的主炮／副炮／飛彈也吃上面這些被動（跳舞子彈除外：無人艇副炮不彈射）＋無人艇派對的加成
  const gpu=B.gpu?V('d10','x'):1,dm=x=>({...x,dmg:x.dmg/st.wpn*gpu});
  const dmain=dm(main),dgun=dm(gun),dmissile=dm(missile);
  dmissile.dmg*=1+V('d8','md')/100;dmain.crit+=V('d8','mc')/100;dgun.acc+=V('d8','ga')/100;
  // 主動、增益（只給本船；照明彈全體都有）
  if(B.overheat){main.cd+=V('c10','cd')/100;main.aspd+=V('c10','s')/100;main.sure=main.sureCrit=true;} // 第 118 輪：過熱超載必定爆擊
  main.aspd+=V('d4','ms')/100;missile.cd+=V('d4','mcd')/100;gun.crit+=V('d4','gc')/100; // 第 119 輪：TSMC 列印機 本船加成
  if(alive('melee')){gun.dmg*=1+V('d7','g')/100;gun.aspd+=V('d7','s')/100;}
  // 第 120 輪：海綿與海星（只給本船）
  if(B.hate){gun.aspd+=V('s1','s')/100;gun.rng+=V('s1','r');}
  if(L('s4')){if(mv){missile.rng+=V('s4','mr');gun.acc+=V('s4','ga')/100;main.dmg*=1+V('s4','cd')/100;}else{missile.aspd+=V('s4','ms')/100;gun.rng+=V('s4','gr');main.rng+=V('s4','cr');}}
  if(L('s5')&&mv){main.cd+=V('s5','cd')/100;missile.rngK*=.5;missile.dmg*=1+V('s5','md')/100;gun.rng-=5;gun.acc+=.25;}
  if(mv&&alive('jelly')){main.dmg*=1+V('s7','cd')/100;missile.rng+=V('s7','mr');gun.rng+=V('s7','gr');}
  if(B.flare)for(const [m,g,x] of [[main,gun,missile],[dmain,dgun,dmissile]]){x.dmg*=1+V('w7','d')/100;m.rng+=V('w7','r');g.crit+=V('w7','c')/100;} // 第 118 輪：照明彈 飛彈傷害／主炮射程；第 121 輪：副炮命中改成副炮爆擊率
  if(alive('atk')){missile.cdr+=V('d1','mc');main.rng+=V('d1','mr');gun.acc+=V('d1','ga')/100;} // 第 117 輪：攻擊無人艇在場的加成
  drone.dmg=(1+st.dmgP)*gpu;drone.aspd=st.aspd+(B.gpu?V('d10','s')/100:0);
  mods={main,gun,missile,drone,skill:base(),dmain,dgun,dmissile};
}
// 第 114 輪：技能傷害一律用「船的基礎攻擊」算（20 起跳，機殼99課可升級），不再看裝了哪把武器
const atk=()=>(SD.ATK_BASE+U('atk'))*(skillSource!=='main'?fleetK():1); // 第 140 輪：2、3 號船放的技能＝本船的 60%～70%
const atkK=()=>atk()/SD.ATK_BASE; // 武器（含無人艇開的炮）也吃基礎攻擊：基礎攻擊 20 時 ×1，升到 40 就 ×2
const HITS=['m1','m7','m8','m9','m10','c2','c5','c6','c9','d6','g2']; // 直接打出「基礎攻擊 ×%」傷害的技能
const battery=src=>((A.equipment[src]||[]).filter(Boolean).reduce((a,id)=>a+parts[id].dmg,0)*{main:.75,gun:.67,missile:.6}[src]||{main:16,gun:2,missile:18}[src])*atkK();
function shot(from,goal,onHit,{slot='main',color='#7df4ff',speed,enemy=false,big=1,owner=null}={}){
  if(!shotMats.has(color))shotMats.set(color,new T.MeshBasicMaterial({color}));
  const o=new T.Mesh(shotGeo,shotMats.get(color));
  if(slot==='gun')o.scale.set(.09,.75,.09); // 第 113 輪：副炮子彈改長條型
  else o.scale.setScalar((slot==='main'?0.33:enemy?0.42:0.22)*big);
  o.position.copy(from);scene.add(o);
  projectiles.push({mesh:o,goal,onHit,age:0,speed:speed||(enemy?20:slot==='main'?65:80),bounce:slot==='bounce',owner});
}
const enemyPos=m=>()=>m.hp>0?m.group.position.clone().add(new T.Vector3(0,m.ct?9:1.4,0)):null;
function floatDamage(amount,point,player,txt,cls=''){
  if(!txt&&amount<=0)return;
  if(G.settings&&G.settings.dmgNum===false&&(amount>0||/^(crit|heal|tox|bleed)$/.test(cls)))return; // 第 129 輪：設定「顯示傷害數字」關掉時，下潛／深海島嶼也不顯示傷害、補血數字
  if(damageLabels.length>70)return;
  const n=document.createElement('span');n.className='ab-num'+(player?' me':'')+(cls?' '+cls:'');n.textContent=txt||'−'+fmt(amount);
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
// 打敵人：src＝main／gun／missile／drone／skill；o.mul 倍率、o.crit 額外爆擊、o.sureCrit、o.noDef、o.fx(敵人, 傷害)
function hit(m,base,src,o={}){
  if(!m||m.hp<=0)return 0;
  const M=(o.drone&&mods['d'+src])||mods[src]||mods.skill;let d=base*M.dmg*(o.mul||1),cc=M.crit+(o.crit||0),cx=0; // o.drone：無人艇開的炮
  if(src==='missile'&&m.fx.spawn&&L('m2')){d*=1+V('m2','d')/100;cc+=V('m2','c')/100;cx+=V('m2','cd')/100;}
  if(src==='missile'&&m.fx.brk&&L('m3'))d*=1+V('m3','b')/100; // 第 118 輪：飛彈約會 打破甲敵人
  if(src==='main'&&m.boss&&L('c3'))d*=V('c3','bx'); // 第 118 輪：要害砲擊 對 Boss
  const crit=o.sureCrit||M.sureCrit||Math.random()<cc;if(crit)d*=M.cd+(o.critDmg||0)+cx;
  if(src==='main'&&L('c7')){if(crit)rhythm=0;else rhythm=Math.min(100,rhythm+1);}
  let def=m.def;if(m.fx.defDown)def*=1-m.fx.defDown.v;if(m.fx.hook)def*=1-m.fx.hook.v;if(m.fx.brk)def*=1-m.fx.brk.v;
  let vul=1+fv(m,'vuln');if(src==='gun'&&m.fx.hook)vul+=m.fx.hook.g||0;
  d*=vul*(o.noDef||(src==='main'&&B.become&&!o.drone)?1:1-def); // 第 120 輪：成為章魚 主炮無視防禦
  m.mainKill=src==='main';damageEnemy(m,d,crit,'',o.tag||src);m.mainKill=false; // 深海鳳梨：被主炮打死才屍爆
  // 第 118 輪：鬼盜詛咒改成 主炮→防禦 -25%、副炮→受到傷害 +27%、飛彈→攻擊 -25%
  if(src==='missile'){if(L('m1')&&Math.random()<V('m1','ch')/100)addFx(m,'spawn',8);if(m.fx.curse)addFx(m,'weak',5,.25);}
  if(src==='main'){if(L('c4')&&Math.random()<V('c4','ch')/100)dot(m,'bleed',5,d*.2);if(m.fx.curse)addFx(m,'defDown',5,.25);}
  if(src==='missile'&&B.know)healShip(d*V('s2','l')/100); // 第 121 輪：理解章魚 飛彈吸血
  if(src==='main'&&B.overheat&&sailing()&&!o.drone)healShip(d*V('c10','l')/100); // 第 122 輪：過熱超載 移動時主炮吸血
  if(src==='gun'){if(L('g3'))healShip(d*V('g3','l')/100);if(m.fx.curse)addFx(m,'vuln',5,.27);}
  if(o.fx)o.fx(m,d);
  return d;
}
// 範圍傷害：point 半徑 r 內全部敵人
function splash(point,r,base,src,o={}){ for(const m of monsters.slice())if(m.hp>0&&dxz(m.group.position,point)-(m.rad||0)<=r)hit(m,base,src,o); }
const nearEnemies=(p,r,except)=>monsters.filter(m=>m.hp>0&&m!==except&&dxz(m.group.position,p)-(m.rad||0)<=r).sort((a,b)=>dxz(a.group.position,p)-dxz(b.group.position,p));
const DEPTH_GAIN={small:4,medium:10,turret:12,pirate:20,ghost:45,boss:60};
const depthGain=m=>(m.carrier||m.butcher)?666:DEPTH_GAIN[m.boss?'boss':m.pirate==='ghost'?'ghost':m.pirate?'pirate':m.turret?'turret':m.small?'small':'medium'];
function damageEnemy(m,damage,crit,cls,tag){
  if(tag!=='teaBlast'&&tea()&&damage>0)damage*=TEA().dmg*(sailing()?1+TEA().moveDmg/100:1); // 第 138 輪：珍奶傷害 ×1.7、移動再 +25%
  if(m.dummy){ // 第 116 輪：木頭訓練場的木頭人：不會死、只記傷害
    m.trainSum=(m.trainSum||0)+damage;if(train&&train.run&&damage>0){train.total+=damage;const k=tag||'unattributed',r=train.br[k]||(train.br[k]={sum:0,max:0,n:0});r.sum+=damage;if(!/^dot:/.test(k)){r.max=Math.max(r.max,damage);r.n++;}}
    floatDamage(damage,m.group.position.clone().add(new T.Vector3(0,5.4,0)),false,crit?'💥'+fmt(damage):null,crit?'crit':cls||'');return;
  }
  m.aggro=elapsed; // 第 114 輪：被打到就會朝船衝過來反擊
  if(m.hp<=0)return;const before=m.hp;m.hp=Math.max(0,m.hp-damage);
  floatDamage(before-m.hp,m.group.position.clone().add(new T.Vector3(0,m.boss?8:4.6,0)),false,crit?'💥'+fmt(before-m.hp):null,crit?'crit':cls||'');
  if(m.hp>0)return;
  const st=stats(A.equipment), gold=Math.round(m.reward*(1+st.loot/100)*(run?(m.boss?2.7:1.5):1));G.S.gold+=gold; // 第 139 輪：下潛中打怪 ×1.5、Boss ×2.7
  if(run){run.kills++;run.gold+=gold;if(m.boss)run.bosses++;if(m.pirate)run.pirates++;
    if(m.pirate&&!m.carrier&&!monsters.some(x=>x.carrier&&x.hp>0)&&!(run.carrierT>0)&&!(run.bigQ||[]).includes('carrier')&&(run.pk=(run.pk||0)+1)>=10){run.pk=0;queueBig('carrier');} // 第 140 輪：殺 10 艘海盜→航母復仇
  }
  if(!m.ct){ // 第 115 輪：下潛深度＝打死怪物往下推進，越強的怪推進越多（第 124 輪：島嶼防衛不算）
    const g=depthGain(m);A.depth+=g;if(A.depth>A.best)A.best=Math.floor(A.depth);
    floatDamage(0,m.group.position.clone().add(new T.Vector3(0,m.boss?12:7.5,0)),false,'⬇ +'+g+' m','depth');
  }
  floatDamage(0,m.group.position.clone().add(new T.Vector3(0,m.boss?10:6,0)),false,'💰+'+fmt(gold));
  onDeath(m);teaBlast(m);
  unchain(m);m.fx={};
  if(m.ct){removeMonster(m);ctWin();}
  else if(m.boss){G.UI.toast('🏆 '+t('擊敗深淵 Boss「{n}」！💰+{g}',{n:t(m.name),g:fmt(gold)}));removeMonster(m);}
  else if(m.pirate){G.UI.toast('🏴‍☠️ '+t('擊沉「{n}」！💰+{g}',{n:t(m.name),g:fmt(gold)}));removeMonster(m);}
  else if(m.hunter||m.turret)removeMonster(m);
  else{m.respawn=17;m.group.visible=false;}
}
// 第 141 輪：利維坦珍珠奶茶：打死的敵人自爆，90m 內其他敵人受到「自己目前 HP 的 7%」傷害（另外結算，不影響屍爆、寄生飛彈等技能）
function teaBlast(m){
  if(!tea()||m.dummy)return;const p=m.group.position;missileFx.boom(p.clone().add(new T.Vector3(0,1.5,0)),5);
  for(const o of monsters.slice())if(o!==m&&o.hp>0&&!o.dummy&&dxz(o.group.position,p)<=90)damageEnemy(o,o.hp*.07,false,'','teaBlast');
}
function onDeath(m){
  if(m.butcher||m.carrier){if(m.chainLine)m.chainLine.visible=false;setTimeout(bigDied,0);} // 第 140 輪：排隊的那隻馬上出現
  const p=m.group.position.clone().add(new T.Vector3(0,1.5,0));
  if(m.fx.spawn&&L('m1')){ // 飛彈幼崽
    const n=V('m1','n'),d=atk()*V('m1','d')/100,list=lock&&lock.hp>0&&lock!==m&&dxz(lock.group.position,p)<60?[lock]:nearEnemies(p,40,m);
    for(let i=0;i<n&&list.length;i++){const tg=list[i%list.length];missileFx.shoot(p,enemyPos(tg),()=>{if(tg.hp>0)hit(tg,d,'missile',{tag:'m1',fx:x=>L('m1')&&addFx(x,'spawn',8)});},'auto',.7,i*.06,.6);}
  }
  if(m.fx.curse)for(const x of nearEnemies(p,50,m))addFx(x,'curse',m.fx.curse.t||5);
  if(m.mainKill&&L('s9')){m.mainKill=false;missileFx.boom(p,V('s9','r')/3);splash(p,V('s9','r'),atk()*V('s9','d')/100,'skill',{tag:'s9',noDef:true});} // 第 120 輪：深海鳳梨 屍爆
}
// ── 我方受傷 ───────────────────────────────────────────────────────
function healShip(v){ const st=stats(A.equipment);A.hp=Math.min(st.hp,A.hp+v);for(const key of FLEET_KEYS){const E=A[key];if(E?.owned&&E.hp>0)E.hp=Math.min(E.max,E.hp+v*fleetK());} }
function hurtShip(dmg,st,from,ranged){
  if(!on||B.inv||B.peace)return;
  if(Math.random()<st.dodge){floatDamage(0,ship.model.position.clone().add(new T.Vector3(0,4.3,0)),true,t('閃避'));return;}
  if(from)attackers.set(from,elapsed);
  let dr=1;
  if(tea())dr*=1-TEA().dr/100; // 第 138 輪：珍奶額外減傷
  if(B.dash)dr*=1-V('g2','dr')/100;
  if(B.whale)dr*=1-V('w4','dr')/100;
  if(B.wall)dr*=1-V('w10','dr')/100;
  if(B.know&&!sailing())dr*=1-V('s2','dr')/100; // 第 120 輪：理解章魚 不移動減傷
  if(ranged&&alive('def'))dr*=1-V('d2','rr')/100; // 第 120 輪：防禦無人艇 遠程減傷
  if(L('w6')){let n=0;for(const [m,tm] of attackers)if(elapsed-tm<3&&m.hp>0)n++;else attackers.delete(m);dr*=1-Math.min(V('w6','m'),n*V('w6','d'))/100;}
  let real=dmg*(1-st.guard)*dr;
  const ds=drones.filter(d=>d.hp>0);
  if(L('d9')&&ds.length){const share=real*V('d9','s')/100;real-=share;for(const d of ds)hurtDrone(d,share/ds.length,true);}
  const js=sailing()?ds.filter(d=>d.kind==='jelly'):[];if(js.length){const share=real*.4;real-=share;for(const d of js)hurtDrone(d,share/js.length,true);} // 第 121 輪：水母共舞 移動時 40% 分給水母
  const before=A.hp;A.hp=Math.max(0,A.hp-real);
  floatDamage(before-A.hp,ship.model.position.clone().add(new T.Vector3(0,4.3,0)),true);
  if(L('w3')&&dockCd<=0&&A.hp>0){dockCd=V('w3','cd');healShip(st.hp*.05);}
  if(!A.hp){
    if(L('w9')&&boatCd<=0){boatCd=V('w9','cd');A.hp=st.hp*.5;B.inv=V('w9','t');G.UI.toast('🛟 '+t('逃生艇！鸚鵡螺號 II 重新出發'));return;}
    sunk();
  }
}
function fleetExplosion(key){
  const E=A?.[key],vessel=fleetModel(key);if(!E||!vessel)return;
  const point=vessel.model.position.clone();missileFx.boom(point,25);
  for(const m of monsters.slice())if(m.hp>0&&dxz(m.group.position,point)<=90)damageEnemy(m,E.max,false,'','fleet-explosion');
  floatDamage(0,point.clone().add(new T.Vector3(0,5,0)),false,'💥 90m 爆炸','skill');
}
function hurtFleet(key,dmg,from,ranged){
  const E=A?.[key],vessel=fleetModel(key);if(!E?.owned||!vessel||E.hp<=0)return;
  if(B.inv||B.peace)return;
  if(from)attackers.set(from,elapsed);
  const st=stats(A.equipment);if(Math.random()<st.dodge*fleetK()){floatDamage(0,vessel.model.position.clone().add(new T.Vector3(0,3.2,0)),true,t('閃避'));return;}
  let dr=1;if(B.dash)dr*=1-V('g2','dr')/100;if(B.whale)dr*=1-V('w4','dr')/100;if(B.wall)dr*=1-V('w10','dr')/100;if(B.know&&!sailing())dr*=1-V('s2','dr')/100;if(ranged&&alive('def'))dr*=1-V('d2','rr')/100;
  if(L('w6')){let n=0;for(const [m,tm] of attackers)if(elapsed-tm<3&&m.hp>0)n++;else attackers.delete(m);dr*=1-Math.min(V('w6','m'),n*V('w6','d'))/100;}
  const armor=st.armor*fleetK(),guard=Math.min(.85,armor/(armor+22));let real=dmg*(1-guard)*dr;
  const ds=drones.filter(d=>d.hp>0);if(L('d9')&&ds.length){const share=real*V('d9','s')/100;real-=share;for(const d of ds)hurtDrone(d,share/ds.length,true);}
  const js=sailing()?ds.filter(d=>d.kind==='jelly'):[];if(js.length){const share=real*.4;real-=share;for(const d of js)hurtDrone(d,share/js.length,true);}
  E.hp=Math.max(0,E.hp-real);floatDamage(real,vessel.model.position.clone().add(new T.Vector3(0,3.2,0)),true,undefined,'escort');
  E.passiveCd=E.passiveCd||{};
  if(L('w3')&&(E.passiveCd.w3||0)<=0&&E.hp>0){E.passiveCd.w3=V('w3','cd');E.hp=Math.min(E.max,E.hp+E.max*.05);}
  if(E.hp<=0&&L('w9')&&(E.passiveCd.w9||0)<=0){E.passiveCd.w9=V('w9','cd');E.hp=E.max*.5;B.inv=V('w9','t');G.UI.toast(`🛟 ${FLEET_NAME[key]}逃生艇啟動，恢復一半 HP！`);return;}
  if(E.hp<=0){E.respawn=10;vessel.model.visible=false;G.UI.toast(`💥 ${FLEET_NAME[key]}爆炸！90 公尺內造成 ${fmt(E.max)} 點無視防禦傷害，10 秒後重建。`);fleetExplosion(key);}
}
const hurtEscort=(...args)=>hurtFleet('escort',...args),hurtThird=(...args)=>hurtFleet('third',...args);
function sunk(){ // 船體全毀：這次下潛結束，記錄深度
  if(ct){ // 第 130 輪：湖底古神：可以再挑戰或撤退
    destination=null;keys.clear();joy=null;A.hp=stats(A.equipment).hp;clearDrones();on=false;root.hidden=true;G.game.save();
    G.UI.modal(`<h2>💥 ${t('鸚鵡螺號 II 被古神擊沉了')}</h2><p>${t('古神剩下 {p}% 的體力。躲開紅圈、換更強的裝備再來吧！',{p:Math.ceil(ct.boss.hp/ct.boss.max*100)})}</p><div class="mbtns"><button class="btn" data-abx="ctExit">🏃 ${t('撤退')}</button><button class="btn gold" data-abx="ctAgain">🐙 ${t('再挑戰一次')}</button></div>`);
    return;
  }
  const d=Math.floor(A.depth), rec=run&&d>run.best0;endRun('sunk');
  destination=null;keys.clear();joy=null;
  A.x=0;A.z=10;A.yaw=0;A.hp=stats(A.equipment).hp;resetField();clearDrones();mapCenter.set(0,0,10);G.game.save();
  on=false;root.hidden=true;
  G.UI.modal(`<h2>💥 ${t('鸚鵡螺號 II 受損，緊急浮上')}</h2><p>${t('這次下潛到 {d} 公尺',{d:fmt(d)})}${rec?'　🏆 '+t('新紀錄！'):''}</p><p class="dim small">${t('最深紀錄')} ${fmt(A.best)} m</p><div class="mbtns"><button class="btn" data-abx="again">🌊 ${t('再潛一次')}</button><button class="btn gold" data-abx="exit">⬆ ${t('浮上返回')}</button></div>`);
}
// 敵人開火：挑目標（船或無人艇）
function enemyTarget(m){ const fleet=FLEET_KEYS.map(key=>({key,E:A?.[key],vessel:fleetModel(key)})).filter(x=>x.E?.owned&&x.E.hp>0&&x.vessel);if(fleet.length&&Math.random()<.25){const {key,vessel}=fleet[Math.floor(Math.random()*fleet.length)];return {pos:()=>vessel.model.position.clone().add(new T.Vector3(0,.8,0)),hurt:(v,attacker,ranged)=>hurtFleet(key,v,attacker,ranged)};} const ds=drones.filter(d=>d.hp>0);if(ds.length&&Math.random()<.4){const d=ds[Math.floor(Math.random()*ds.length)];return {pos:()=>d.hp>0?d.mesh.position.clone():ship.model.position.clone(),hurt:(v,m,r)=>d.hp>0?hurtDrone(d,v,false,r):hurtShip(v,stats(A.equipment),m,r)};}
  return {pos:()=>ship.model.position.clone().add(new T.Vector3(0,.8,0)),hurt:(v,m,r)=>hurtShip(v,stats(A.equipment),m,r)}; }
function enemyFire(m,from,dmg,color,speed=20,big=1){
  if(Math.random()<fv(m,'blind')+fv(m,'chainBlind')+cmiss(m)){floatDamage(0,m.group.position.clone().add(new T.Vector3(0,3,0)),false,t('沒打中'));return;}
  const tg=enemyTarget(m), real=dmg*(1-fv(m,'weak'))*(1-fv(m,'chainAtk'))*(m.boss&&!m.fx.chainAtk&&Math.random()<.1?1.5:1);
  shot(from,tg.pos,()=>tg.hurt(real,m,1),{enemy:true,color,speed,big,owner:m});
}
const cmiss=m=>m.fx.curse?.5:0; // 第 122 輪：鬼盜詛咒 命中率 -50%
const live=m=>()=>m.hp>0&&monsters.includes(m); // 第 122 輪：敵人死了，牠發射的子彈、飛彈馬上消失
// ── 無人艇（加班列印）─────────────────────────────────────────────────
const DK={atk:'d1',def:'d2',sup:'d3',turbo:'d5',melee:'d7',shark:'s6',jelly:'s7'}; // 第 120 輪：鯨鯊、水母也走無人艇的規則
const droneProto={}, JELLY_C=['#ff4a4a','#4a8cff','#4ade6a','#ffd23f'];
function summon(kind,owner=skillSource){
  const id=DK[kind],n=V(id,'n'),have=drones.filter(d=>d.kind===kind&&d.owner===owner&&d.hp>0).length;if(have>=n)return false;
  const st=stats(A.equipment);
  for(let i=have;i<n;i++){
    // 第 122 輪：水母四隻四種顏色（紅藍綠黃），挑還沒用到的顏色
    const used=drones.filter(d=>d.kind==='jelly'&&d.owner===owner&&d.hp>0).map(d=>d.color),color=kind==='jelly'?JELLY_C.find(c=>!used.includes(c))||JELLY_C[i%4]:null,key=kind+(color||'');
    if(!droneProto[key])droneProto[key]=buildDrone(kind,color);
    const vessel=fleetModel(owner)||ship,mesh=droneProto[key].clone();mesh.scale.setScalar(1.4);mesh.position.copy(vessel.model.position);scene.add(mesh);
    let max=(owner==='main'?1:fleetK())*st.hp*(kind==='atk'?V('d1','hp')/100:kind==='shark'?V('s6','hp')/100:kind==='jelly'?V('s7','hp')/100:.2)*(kind==='melee'?1+V('d7','hp')/100:1)*(1+V('d4','hp')/100+V('d8','hp')/100);
    drones.push({kind,color,owner,mesh,hp:max,max,cd:Math.random(),cd2:2+Math.random()*2,heal:3,a:Math.random()*6});
  }
  drones=drones.filter(d=>d.hp>0);return true;
}
function pruneDrones(){ // 第 117 輪：體系關掉、重置、換技能組合 → 那種無人艇的技能不生效了就全部消失
  if(!A)return;for(const d of drones.slice())if(!L(DK[d.kind])){scene&&scene.remove(d.mesh);drones.splice(drones.indexOf(d),1);}
}
function clearDrones(){ for(const d of drones)scene&&scene.remove(d.mesh);drones=[];for(const c of chains.slice())unchain(c.m); }
function hurtDrone(d,v,raw,ranged){
  if(d.hp<=0||(B.peace&&!baseMode))return;
  if(!raw&&Math.random()<V('d4','e')/100+V('d8','e')/100+(d.kind==='turbo'?V('d5','e')/100:0)+(sailing()?V('m4','e')/100:0)){floatDamage(0,d.mesh.position.clone().add(new T.Vector3(0,1.5,0)),true,t('閃避'));return;}
  const st=stats(A.equipment),arm=st.armor*.5*(1+V('d4','a')/100+(d.kind==='melee'?V('d7','a')/100:0)),g=raw?0:Math.min(.85,arm/(arm+22));
  const real=v*(1-g)*(B.gpu?1-V('d10','r')/100:1)*(d.kind==='shark'?1-V('s6','dr')/100:1)*(ranged&&!raw&&alive('def')?1-V('d2','rr')/100:1);d.hp-=real;floatDamage(real,d.mesh.position.clone().add(new T.Vector3(0,1.5,0)),true);
  if(d.hp<=0){
    scene.remove(d.mesh);missileFx.boom(d.mesh.position,1.2);
    if(L('d6')){missileFx.boom(d.mesh.position,14);splash(d.mesh.position,45,atk()*V('d6','d')/100,'drone',{tag:'d6',noDef:true,fx:m=>{addFx(m,'slow',V('d6','t'),V('d6','s')/100);addFx(m,'weak',6,V('d6','w')/100);}});} // 第 120 輪：半徑 45 公尺＋攻擊下降
  }
}
// 第 118 輪：無人艇的小飛彈也吃飛彈體系被動：污染擴散變範圍、飛彈約會分裂、寄生、胎動……
function droneMissile(from,tg,dmg,tag){
  const aoe=L('m6')?V('m6','r'):0,o={drone:1,tag};
  const go=delay=>missileFx.shoot(from.clone(),enemyPos(tg),pt=>{if(aoe){missileFx.boom(pt,Math.min(3,aoe/3));splash(pt,aoe,dmg,'missile',o);}else if(tg.hp>0)hit(tg,dmg,'missile',o);},'auto',.6,delay);
  go(0);if(L('m3')&&Math.random()<V('m3','ch')/100)go(.25);
}
function droneTick(dt,st){
  const ds=drones.filter(d=>d.hp>0);if(drones.length!==ds.length)drones=ds;
  const M=mods.drone,range=32+V('d8','r'),regen=alive('sup')?V('d3','r'):0;
  ds.forEach((d,i)=>{
    d.a+=dt*.7;const a=d.a+i*Math.PI*2/ds.length,R=7+(i%2)*2,vessel=d.owner==='main'||A?.[d.owner]?.hp>0?fleetModel(d.owner):ship,home=(vessel||ship).model.position;
    const goal=new T.Vector3(home.x+Math.cos(a)*R,3.2+Math.sin(elapsed*2+i)*.4,home.z+Math.sin(a)*R);
    d.mesh.position.lerp(goal,Math.min(1,dt*3));d.mesh.rotation.y=(vessel||ship).model.rotation.y;
    if(regen)d.hp=Math.min(d.max,d.hp+regen*dt);
    const tg=focus&&focus.hp>0&&dxz(focus.group.position,d.mesh.position)<range?focus:nearEnemies(d.mesh.position,range)[0];
    const sp=1+M.aspd;d.cd-=dt*sp;d.cd2-=dt*sp;
    if(d.kind==='sup'){d.heal-=dt;if(d.heal<=0){d.heal=15;const team=[{hp:A.hp,max:st.hp,kind:'main',model:ship.model},...FLEET_KEYS.filter(key=>A[key]?.owned&&A[key].hp>0).map(key=>({hp:A[key].hp,max:A[key].max,kind:key,model:fleetModel(key).model})),...ds.map(dr=>({hp:dr.hp,max:dr.max,kind:'drone',drone:dr,model:dr.mesh}))],low=team.sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];if(low.hp/low.max<.85){const heal=low.max*V('d3','h')/100;if(low.kind==='main')A.hp=Math.min(st.hp,A.hp+heal);else if(low.kind==='drone')low.drone.hp=Math.min(low.drone.max,low.drone.hp+heal);else A[low.kind].hp=Math.min(A[low.kind].max,A[low.kind].hp+heal);floatDamage(0,low.model.position.clone().add(new T.Vector3(0,3,0)),false,'🩹','heal');}}}
    if(d.kind==='shark'){d.heal-=dt;if(d.heal<=0&&!sailing()&&A.hp<st.hp){d.heal=10;healShip(st.hp*.25);floatDamage(0,ship.model.position.clone().add(new T.Vector3(0,3,0)),false,'🦈 +25%','heal');}} // 第 120 輪：鯨鯊不移動時補血
    if(B.peace&&!baseMode)return; // 和平漫遊停用一般下潛武裝，基地友軍仍可防守
    if((d.kind==='def'||d.kind==='turbo')&&d.cd2<=0){ // 第 117 輪：防禦無人艇、渦輪艇會發射小飛彈（90 公尺）
      const ft=focus&&focus.hp>0&&dxz(focus.group.position,d.mesh.position)<90?focus:nearEnemies(d.mesh.position,90)[0];
      if(ft){d.cd2=1;const sk=DK[d.kind];droneMissile(d.mesh.position,ft,battery('missile')*V(sk,'m')/100,sk);}
    }
    if(!tg)return;
    const from=d.mesh.position.clone(),c=DRONE_COLOR[d.kind];
    if(d.kind==='atk'){
      if(d.cd<=0){d.cd=1.6;shot(from,enemyPos(tg),()=>hit(tg,battery('main')*V('d1','m')/100,'main',{drone:1,tag:'d1'}),{slot:'main',color:c,big:.6});}
      if(d.cd2<=0){d.cd2=1;droneMissile(from,tg,battery('missile')*V('d1','s')/100,'d1');} // 第 118 輪：全部無人艇飛彈冷卻 1 秒
    }else if(d.kind==='def'||d.kind==='melee'){
      if(d.cd<=0){d.cd=d.kind==='melee'?.4:.5;const sk=DK[d.kind];
        if(!flareHit(tg)&&Math.random()>Math.min(1,.8+mods.dgun.acc))floatDamage(0,tg.group.position.clone().add(new T.Vector3(0,3,0)),false,t('沒打中'));
        else shot(from,enemyPos(tg),()=>hit(tg,battery('gun')*V(sk,d.kind==='melee'?'dg':'g')/100,'gun',{drone:1,tag:sk}),{slot:'gun',color:c});}
    }
  });
}

// ── 鸚鵡螺技能：施放 ───────────────────────────────────────────────────
function cdOf(id,st){ const s=SD.SKILLS[id];return Math.max(1,s.cd*(1-st.cdr)*(s.gunCd?1-V('g8','cd')/100:1)-(s.tree==='msl'?V('m5','mc')+(alive('atk')?V('d1','mc'):0):0)); }
const inRange=r=>{if(lock&&lock.hp>0&&dist(lock)<=r)return lock;if(focus&&focus.hp>0&&dist(focus)<=r)return focus;return monsters.filter(m=>m.hp>0&&dist(m)<=r).sort((a,b)=>dist(a)-dist(b))[0]||null;};
const shipPos=(y=2)=>(fleetModel(skillSource)||ship).model.position.clone().add(new T.Vector3(0,y,0));
function minRange(slotsList){ let r=Infinity;for(const s of slotsList)for(const id of A.equipment[s]||[])if(id){const p=parts[id];r=Math.min(r,p.range*.09+(s==='gun'?mods.gun.rng:s==='main'?mods.main.rng:0));}return Number.isFinite(r)?r:20; }
function hook(m,sec,keep,extra={},color=0x3fa9ff){ addFx(m,'hook',sec,V('g1','a')/100||.1,{g:(V('g1','d')||5)/100,keep,...extra});const old=chains.find(c=>c.m===m);if(old){old.line.material.color.setHex(color);old.source=skillSource;}if(!old){ // 第 117 輪：鎖鏈畫成看得到的光束（鉤索藍、鎖鏈風暴紅），持續時間到才消失
    const line=new T.Mesh(new T.CylinderGeometry(.13,.13,1,6,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity:.9,depthWrite:false,fog:false}));line.renderOrder=14;scene.add(line);chains.push({m,line,source:skillSource});} }
function unchain(m){ const i=chains.findIndex(c=>c.m===m);if(i<0)return;scene.remove(chains[i].line);chains[i].line.geometry.dispose();chains[i].line.material.dispose();chains.splice(i,1);if(m.fx)delete m.fx.hook; }
function useful(id,st){ // 自動施放的時機
  const s=SD.SKILLS[id],near=r=>inRange(r);
  if(s.drone)return drones.filter(d=>d.kind===s.drone&&d.owner===skillSource&&d.hp>0).length<V(id,'n');
  switch(id){
    case 'm7':case 'm8':case 'm9':case 'm10':return !!near(85*mods.missile.rngK);
    case 'c2':return !!near(70);case 'c5':return !!near(100);case 'c6':return !!near(V('c6','r'));case 'c9':return !!near(50);
    case 'c10':case 'w7':return !!near(60);
    case 'd10':return drones.some(d=>d.owner===skillSource&&d.hp>0)&&!!near(45);
    case 'g1':return !!near(V('g1','r'));case 'g10':return !!near(V('g10','r'));
    case 'g2':{const m=near(V('g2','r'));return !!m&&dist(m)>25;}
    case 'g6':case 'g7':return !!near(40);
    case 'w1':return !!near(45)&&(A.hp/st.hp<.6||monsters.some(m=>m.boss&&m.hp>0&&dist(m)<60));
    case 'w4':return A.hp/st.hp<.75&&!!near(50);
    case 'w5':return A.hp/st.hp<.4&&!!near(50);
    case 'w8':return A.hp/st.hp<.6||FLEET_KEYS.some(key=>A[key]?.owned&&A[key].hp/A[key].max<.6)||drones.some(d=>d.hp>0&&d.hp/d.max<.5);
    case 'w10':return A.hp/st.hp<.45&&!!near(50);
    case 's1':case 's2':case 's3':return !(B.hate||B.know||B.become)&&!!near(60); // 章魚型態：沒有型態時才自動放
    case 's10':return A.hp/st.hp<.35&&!!near(50);
  }
  return false;
}
function cast(id,manual,source='main'){
  const cds=source==='main'?skillCd:(A[source].skillCd||(A[source].skillCd={}));
  if(!on||hangarOpen||!SD.SKILLS[id]||!L(id)||(cds[id]||0)>0)return false;
  if(B.peace){if(manual)G.UI.toast(t('和平漫遊中，不能放技能'));return false;} // 第 120 輪
  const st=stats(A.equipment), s=SD.SKILLS[id],prevSource=skillSource;skillSource=source;
  try{
    if(!manual&&!useful(id,st))return false;
    const ok=doCast(id,st);
    if(ok){cds[id]=cdOf(id,st);floatDamage(0,shipPos(5.5),false,'✦ '+t(s.n),'skill');}
    else if(manual)G.UI.toast(t('附近沒有目標'));
    return ok;
  }finally{skillSource=prevSource;}
}
function doCast(id,st){
  const s=SD.SKILLS[id],aM=atk(),aC=aM,aG=aM,mr=85*mods.missile.rngK;
  if(s.drone)return summon(s.drone,skillSource);
  const mslAt=(tg,d,o,kind='s_bio',size=1,delay=0)=>missileFx.shoot(shipPos(2.5),enemyPos(tg),()=>{if(tg.hp>0)hit(tg,d,'missile',{tag:id,...o});},kind,size,delay);
  switch(id){
    case 'm7':{const tg=inRange(mr);if(!tg)return false;const list=tg===lock?[tg]:[tg,...nearEnemies(tg.group.position,30,tg)];for(let i=0;i<V(id,'n');i++){const x=list[i%list.length];missileFx.shoot(shipPos(2.5),enemyPos(x),p=>{missileFx.boom(p,2.5);splash(p,8,aM*V(id,'d')/100,'missile',{tag:id,fx:m=>{const tt=V(id,'t');addFx(m,'weak',tt,V(id,'w')/100);addFx(m,'aslow',tt,V(id,'s')/100);addFx(m,'blind',tt,V(id,'b')/100);}});},'s_tri',1,i*.12);}return true;}
    case 'm8':{const tg=inRange(mr);if(!tg)return false;let done=false;for(let i=0;i<V(id,'n');i++)mslAt(tg,aM*V(id,'d')/100,{fx:m=>{if(done)return;done=true;let tot=0;for(const k of ['poison','bleed'])if(m.fx[k]){tot+=m.fx[k].dps*Math.max(1,m.fx[k].t);delete m.fx[k];}if(tot)damageEnemy(m,tot*V(id,'x'),true,'','m8');}},'s_drill',1,i*.08);return true;}
    case 'm9':{const tg=inRange(mr);if(!tg)return false;missileFx.shoot(shipPos(3),enemyPos(tg),p=>{missileFx.boom(p,10);splash(p,22,aM*V(id,'d')/100,'missile',{tag:id,fx:(m,d)=>{addFx(m,'slow',V(id,'t'),.33);dot(m,'poison',V(id,'t'),d*.15);}});},'s_fat',3.2,0,1.4);return true;}
    case 'm10':{if(!inRange(mr))return false;const n=V(id,'n'),lk=lock&&lock.hp>0&&dist(lock)<=mr?lock:null; // 第 116 輪：從甲板垂直狂射；有鎖定就全部打鎖定的
      const pick=()=>{if(lk&&lk.hp>0)return lk;const list=monsters.filter(m=>m.hp>0&&dist(m)<=mr);return focus&&focus.hp>0&&Math.random()<.5?focus:list[Math.floor(Math.random()*list.length)]||null;};
      for(let i=0;i<n;i++){let tg=pick();if(!tg)break;
        missileFx.rain(()=>shipPos(1.6),()=>{if(!(tg&&tg.hp>0))tg=pick();return tg?enemyPos(tg)():null;},()=>{if(tg&&tg.hp>0)hit(tg,aM*V(id,'d')/100,'missile',{tag:id,crit:V(id,'c')/100,fx:(m,d)=>{dot(m,'poison',7,d*.12);dot(m,'bleed',7,d*.1);addFx(m,'brk',7,.3);addFx(m,'slow',7,.25);}});},KINDS[i%KINDS.length],i*3/n);}
      return true;}
    case 'c2':{const tg=inRange(70);if(!tg)return false;shot(shipPos(2),enemyPos(tg),()=>{const p=tg.group.position.clone();missileFx.boom(p,2.5);splash(p,8,aC*V(id,'d')/100,'main',{tag:id,fx:(m,d)=>dot(m,'bleed',5,d*.2)});},{slot:'main',color:'#ffd23f',big:1.6});return true;}
    case 'c5':{const tg=inRange(100);if(!tg)return false;shot(shipPos(2),enemyPos(tg),()=>{if(tg.hp<=0)return; // 第 118 輪：先結算目標身上原本的流血（×x），再打這一發（對 Boss 再 ×bx）
      if(tg.fx.bleed){const tot=tg.fx.bleed.dps*Math.max(1,tg.fx.bleed.t);delete tg.fx.bleed;damageEnemy(tg,tot*V(id,'x'),true,'bleed','c5');}
      hit(tg,aC*V(id,'d')/100,'main',{tag:id,sureCrit:1,mul:tg.boss?V(id,'bx'):1});},{slot:'main',color:'#ffffff',big:1.3,speed:120});return true;}
    case 'c6':{const tg=inRange(V(id,'r'));if(!tg)return false;shot(shipPos(2),enemyPos(tg),()=>hit(tg,aC*V(id,'d')/100,'main',{tag:id,fx:m=>addFx(m,'curse',V(id,'t'),1,{t:V(id,'t')})}),{slot:'main',color:'#9d6bff',big:1.5});return true;}
    case 'c9':{const tg=inRange(50);if(!tg)return false;shot(shipPos(2),enemyPos(tg),()=>hit(tg,aC*V(id,'d')/100,'main',{tag:id,fx:m=>addFx(m,'stun',2)}),{slot:'main',color:'#ffeb3b',big:1.5});return true;}
    case 'c10':B.overheat=7;return true;
    case 'g1':{const tg=inRange(V(id,'r'));if(!tg)return false;hook(tg,8,Math.max(6,minRange(['gun'])*.8));return true;}
    case 'g2':{const tg=inRange(V(id,'r'));if(!tg)return false;const p=tg.group.position,o=skillOrigin(),d=Math.max(1,dist(tg));dashDir={x:(p.x-o.x)/d,z:(p.z-o.z)/d};dashTg=tg;const sp=st.speed*V(id,'s')/100;B.dash=Math.min(V(id,'r'),Math.max(0,d-10))/sp;destination=null;return B.dash>0;}
    case 'g6':case 'g7':{const tg=inRange(40);if(!tg)return false;const list=tg===lock?[tg]:[tg,...nearEnemies(tg.group.position,20,tg)];for(let i=0;i<4;i++){const x=list[i%list.length];if(!flareHit(x)&&Math.random()>Math.min(1,.7+mods.gun.acc+V(id,'a')/100)){floatDamage(0,x.group.position.clone().add(new T.Vector3(0,3,0)),false,t('沒打中'));continue;}
      gunShot(shipPos(1),x,aG*V(id,'d')/100*3,id==='g6'?'#ffd23f':'#7cff4f',0,{tag:id,fx:(m,d)=>{if(id==='g6'){addFx(m,'slow',V(id,'t'),V(id,'s')/100);dot(m,'bleed',V(id,'t'),d*.2);}else{dot(m,'poison',10,d*.12);addFx(m,'blind',10,V(id,'b')/100);if(m.fx.bleed){const tot=m.fx.bleed.dps*Math.max(1,m.fx.bleed.t);delete m.fx.bleed;damageEnemy(m,tot*V(id,'x'),true,'bleed','g7');}}}});}return true;}
    case 'g10':{const tg=inRange(V(id,'r'));if(!tg)return false;const keep=Math.max(6,minRange(weaponSlots)*.8),tt=V(id,'t');for(const m of [tg,...nearEnemies(tg.group.position,V(id,'c'),tg)]){hook(m,tt,keep,{},0xff3b3b);addFx(m,'chainAtk',tt,V(id,'a')/100);addFx(m,'chainBlind',tt,V(id,'b')/100);}return true;}
    case 'w1':B.fort=10;return true;case 'w4':B.whale=10;return true;case 'w5':B.escape=5;return true;case 'w7':B.flare=10;missileFx.boom(shipPos(14),3);return true;
    case 'w10':B.wall=V(id,'t');return true;
    case 's1':case 's2':case 's3':{delete B.hate;delete B.know;delete B.become;B[{s1:'hate',s2:'know',s3:'become'}[id]]=10;return true;} // 三招章魚互斥：換成新的型態
    case 's10':B.peace=V(id,'t');return true;case 'd10':if(!drones.some(d=>d.owner===skillSource&&d.hp>0))return false;B.gpu=8;return true;
    case 'w8':{const team=[{hp:A.hp,max:st.hp,kind:'main'},...FLEET_KEYS.filter(key=>A[key]?.owned&&A[key].hp>0).map(key=>({hp:A[key].hp,max:A[key].max,kind:key})),...drones.filter(d=>d.hp>0).map(dr=>({hp:dr.hp,max:dr.max,kind:'drone',drone:dr}))],low=team.sort((x,y)=>x.hp/x.max-y.hp/y.max)[0],heal=low.max*V(id,'h')/100;if(low.kind==='main')healShip(heal);else if(low.kind==='drone')low.drone.hp=Math.min(low.drone.max,low.drone.hp+heal);else A[low.kind].hp=Math.min(A[low.kind].max,A[low.kind].hp+heal);return true;}
  }
  return false;
}
// 第 122 輪：照明彈期間 船周圍 25 公尺內的敵人一定打得中
const flareHit=m=>!!(B.flare&&m&&dist(m)<=25);
// 第 120 輪：章魚型態、和平漫遊 讓武裝停火
const silent=s=>!!(B.peace||(B.hate&&s!=='gun')||(B.know&&s!=='missile')||(B.become&&s!=='main'));
// ── 開火 ─────────────────────────────────────────────────────────────
function fireMissile(kind,mount,target,damage,aoe){
  const position=m=>m.group.position.clone().add(new T.Vector3(0,1.4,0));
  const landed=(enemy,amount,point)=>{
    if(aoe>0){missileFx.boom(point,Math.min(3,aoe/3));splash(point,aoe,amount,'missile');}
    else if(enemy?.hp>0&&enemy.group.position.distanceTo(point)<7)hit(enemy,amount,'missile');
  };
  const split=L('m3')?V('m3','ch')/100:0;
  if(mount.userData.salvoPorts){
    const ports=mount.userData.salvoPorts.map(p=>mount.localToWorld(p.clone()));
    missileFx.salvo(ports,()=>target.hp>0?position(target):null,(_,point)=>landed(target,damage/4,point),kind);
    ports.forEach((p,i)=>{if(Math.random()<split)missileFx.shoot(p,()=>target.hp>0?position(target):null,pt=>landed(target,damage/4,pt),kind,1,.2+i*.14);});
    return;
  }
  const targets=target===lock?Array(5).fill(target):[target]; // 第 116 輪：鎖定的目標＝5 顆子彈全部打它
  const locate=i=>{if(!(targets[i]?.hp>0)&&lock&&lock.hp>0&&dist(lock)<95){targets[i]=lock;}if(!targets[i]?.hp){const act=monsters.filter(m=>m.hp>0&&dist(m)<95);targets[i]=act[i%act.length]||null;}return targets[i]?position(targets[i]):null;};
  const from=mount.localToWorld(mount.userData.muzzle.clone());
  missileFx.cluster(from,locate,(i,point)=>landed(targets[i],damage/5,point),kind);
  for(let i=0;i<5;i++)if(Math.random()<split)missileFx.shoot(from.clone().add(new T.Vector3(0,14,0)),()=>locate(i),pt=>landed(targets[i],damage/5,pt),kind,1,.7+i*.05);
}
// 第 127 輪：量產機使用與本船相同的掛載、武器零件、射程、攻速及彈道；技能組固定，不依玩家目前技能欄變動。
function fleetAttack(a,target,dt){
  const eq=A.equipment, built=a.ship, model=built?.model;if(!built||!target)return;
  for(const slot of weaponSlots)for(let i=0;i<(a.weaponCd[slot]||[]).length;i++)a.weaponCd[slot][i]-=dt*(1+(mods[slot]?.aspd||0)+(slot==='main'&&a.skillTimers.c10?SD.SKILLS.c10.v.s[1]/100:0));
  const p=model.position,tp=target.group.position,d=Math.hypot(tp.x-p.x,tp.z-p.z);if(!d)return;
  const aimWorld=Math.atan2(-(tp.x-p.x),-(tp.z-p.z)),aim=Math.atan2(Math.sin(aimWorld-model.rotation.y),Math.cos(aimWorld-model.rotation.y));
  const fire=(slot,index,mount,mul)=>{
    const id=eq[slot][index],part=parts[id],M=mods[slot];if(!part||!M)return;
    const range=(part.range*.09+M.rng)*M.rngK;if(d>range||a.weaponCd[slot][index]>0)return;
    a.weaponCd[slot][index]=slot==='missile'?Math.max(1,part.cd-(M.cdr||0)):part.cd;
    if(!M.sure&&!flareHit(target)&&Math.random()>Math.min(1,part.acc+M.acc+.3))return;
    if(slot==='missile'){const aoe=AOE[id]||0;fireMissile(built.kinds?.[index]||'s_swarm',mount,target,part.dmg*mul*atkK(),aoe);}
    else if(slot==='gun')gunShot(mount.localToWorld(mount.userData.muzzle.clone()),target,part.dmg*mul*atkK(),part.fxc,0);
    else {const hot=!!a.skillTimers.c10;shot(mount.localToWorld(mount.userData.muzzle.clone()),enemyPos(target),()=>hit(target,part.dmg*mul*atkK(),'main',{sureCrit:hot,critDmg:hot?SD.SKILLS.c10.v.cd[1]/100:0,tag:'fleet'}),{slot:'main',color:part.fxc||'#7df4ff',big:1});}
  };
  for(const [i,mount] of built.mounts.main.entries()){if(!eq.main[i])continue;mount.rotation.y=clamp(aim,-1.22,1.22);fire('main',i,mount,3/mountCounts.main);}
  const side=aim>0?-1:1;
  for(const mount of built.mounts.gun){const i=mount.userData.mountIndex;if(!eq.gun[i])continue;const out=-mount.userData.side*Math.PI/2,off=Math.atan2(Math.sin(aim-out),Math.cos(aim-out));mount.rotation.y=out+clamp(off,-.74,.74);if(mount.userData.side!==side)continue;fire('gun',i,mount,4/mountCounts.gun);}
  for(const [i,mount] of built.mounts.missile.entries())if(eq.missile[i])fire('missile',i,mount,3/mountCounts.missile);
}
function fleetSkill(a,id,target){
  if(!target||target.hp<=0)return;const val=(key)=>SD.SKILLS[id]?.v?.[key]?.[1]||0,from=a.mesh.position.clone().add(new T.Vector3(0,3,0));
  if(id==='m10'){const n=val('n'),dmg=atk()*val('d')/100;for(let i=0;i<n;i++)missileFx.rain(()=>from.clone(),()=>target.hp>0?enemyPos(target)():null,()=>{if(target.hp>0)hit(target,dmg,'missile',{crit:val('c')/100,tag:'m10'});},KINDS[i%KINDS.length],i*3/n);}
  if(id==='g10'){const radius=val('c');for(const m of monsters)if(m.raid&&m.hp>0&&m.group.position.distanceTo(target.group.position)<=radius){hook(m,val('t'),Math.max(6,Math.min(...Object.values(parts).filter(x=>weaponSlots.includes(x.slot)).map(x=>x.range))*.09*.8),{},0xff3b3b);addFx(m,'chainAtk',val('t'),val('a')/100);addFx(m,'chainBlind',val('t'),val('b')/100);hit(m,atk()*1.5,'gun',{tag:'g10'});}}
}
function enemyAI(m,dt,st){
  const p=m.group.position,dx=A.x-p.x,dz=A.z-p.z,d=Math.hypot(dx,dz)||.01;
  const stun=m.fx.stun, slow=1-Math.min(.9,fv(m,'slow')), aspd=1-Math.min(.9,fv(m,'aslow'));
  if(m.dummy||(B.peace&&!baseMode))return; // 第 120 輪：和平漫遊 隱形，敵人找不到船
  if(m.ct){ctAI(m,dt,st);return;} // 第 130 輪：湖底古神
  if(!stun)m.attack-=dt*aspd;
  if(m.turret){ // 不會動；船進到射程才開火，離開就打不到
    m.head.rotation.y+=Math.atan2(Math.sin(Math.atan2(-dx,-dz)-m.head.rotation.y),Math.cos(Math.atan2(-dx,-dz)-m.head.rotation.y))*Math.min(1,dt*4);
    m.core.material.emissiveIntensity=d<TURRET_R?1.6+Math.sin(elapsed*8)*.6:.6;m.range.material.opacity=d<TURRET_R+15?.3:.12;
    if(!stun&&d<TURRET_R&&m.attack<=0){m.attack=2.2;enemyFire(m,p.clone().add(new T.Vector3(0,3,0)),m.damage,'#4fe3ff',30,1.2);}
    return;
  }
  const step=(dir,mul=1)=>{if(stun)return;const sp=m.speed*slow*mul*dt;let x=p.x+dx/d*sp*dir,z=p.z+dz/d*sp*dir;
    if(m.boss||m.pirate||!blocked(x,z))p.set(x,p.y,z);};
  if(m.fx.hook){ // 鉤索：拉到指定距離
    const keep=m.fx.hook.keep||10;if(d>keep){const sp=Math.max(25,m.speed*3)*dt,k=Math.min(d-keep,sp);p.set(p.x+dx/d*k,p.y,p.z+dz/d*k);}
  }
  if(m.butcher){butcherAI(m,dt,st,p,dx,dz,d,step,stun);return;}
  if(m.carrier){carrierAI(m,dt,st,p,dx,dz,d,step,stun);return;}
  if(m.pirate){
    const P=m.pirate,style=PIRATES[P]?.style||P,from=p.clone().add(new T.Vector3(0,1.5,0));
    if(style==='kite'){if(d<38)step(-1,1.35);else if(d>62)step(1);if(m.attack<=0&&d<85){m.attack=3.2;for(let i=0;i<2;i++){const tg=enemyTarget(m),dm=m.damage*(1-fv(m,'weak'))*(1-fv(m,'chainAtk'));if(Math.random()<fv(m,'blind')+fv(m,'chainBlind')+cmiss(m))continue;missileFx.shoot(from,tg.pos,()=>tg.hurt(dm,m,1),'s_swarm',.8,i*.2,1,live(m));}}}
    else if(style==='ghost'){if(d<30)step(-1);else if(d>40)step(1,1.2);if(m.attack<=0&&d<60){m.attack=1.4;enemyFire(m,from,m.damage,'#c9a0ff',42,1.3);if((m.salvo=(m.salvo||0)+1)%3===0){const tg=enemyTarget(m),dm=m.damage*.8*(1-fv(m,'weak'));if(Math.random()>=cmiss(m))missileFx.shoot(from,tg.pos,()=>tg.hurt(dm,m,1),'s_bio',.9,0,1,live(m));}}}
    else if(style==='gunner'){if(d<26)step(-1);else if(d>34)step(1);if(m.attack<=0&&d<48){m.attack=1.8;enemyFire(m,from,m.damage,'#ff9a3c',38,1);}}
    else{if(d>9)step(1);if(m.attack<=0&&d<18){m.attack=.45;enemyFire(m,from,m.damage,'#ffd23f',45,.6);}}
    const face=style==='kite'&&d<38?Math.atan2(dx,dz):Math.atan2(-dx,-dz);
    m.model.rotation.y+=Math.atan2(Math.sin(face-m.model.rotation.y),Math.cos(face-m.model.rotation.y))*Math.min(1,dt*3);
    p.y=Math.sin(elapsed*1.8+m.homeX)*.3;
    if(d>180&&!m.raid){removeMonster(m);}
    return;
  }
  const melee=MELEE.has(m.id), angry=m.aggro!=null&&elapsed-m.aggro<20, chase0=m.boss?110:m.hunter?80:45, chase=angry?Infinity:chase0, keep=melee?(m.boss?5:2.5):m.boss?9:m.small?6:21;
  if(melee&&!stun&&d<(m.boss?10:5.5)&&(m.bite=(m.bite||0)-dt)<=0&&(m.bite=m.boss?1:1.4,m.attack=2,Math.random()>=cmiss(m))){hurtShip(m.damage*(m.boss?1.4:.8)*(1-fv(m,'weak'))*(1-fv(m,'chainAtk')),st,m);floatDamage(0,p.clone().add(new T.Vector3(0,2.5,0)),false,'💢','');}
  if(d<chase&&d>keep)step(1,angry&&d>chase0*.6?1.5:1);
  if(m.boss){
    if(!melee&&d<40&&m.attack<=0&&!stun){m.attack=2.1;for(let k=-1;k<=1;k++)enemyFire(m,p.clone().add(new T.Vector3(k*2,3,0)),m.damage*.6,'#ff4fd8');}
    if(!melee&&d<10&&!stun&&(m.bite=(m.bite||0)-dt)<=0&&(m.bite=1.4,Math.random()>=cmiss(m))){hurtShip(m.damage*1.3*(1-fv(m,'weak'))*(1-fv(m,'chainAtk')),st,m);}
    m.ft+=dt;const pose=m.attack>1.7?'attack':d<chase?'walk':'idle',f=Math.floor(m.ft*4)%2;m.sprite.material.map=mobFrame(m.id,f,pose);
    p.y=1+Math.sin(elapsed*1.6+m.homeX)*0.8;
  }else if(m.small){
    if(!melee&&d<20&&m.attack<=0&&!stun){m.attack=1.8;enemyFire(m,p.clone().add(new T.Vector3(0,1,0)),m.damage,'#7cff4f',22,.7);}
    m.ft+=dt;m.sprite.material.map=mobFrame(m.id,Math.floor(m.ft*4)%2,d<chase?'walk':'idle');
    p.y=.6+Math.sin(elapsed*2.4+m.homeX)*0.5;
  }else{
    if(!melee&&d<29&&m.attack<=0&&!stun){m.attack=m.id==='shark'?2.3:3.3;enemyFire(m,p.clone().add(new T.Vector3(0,1.2,0)),m.damage,'#ff9d69');}
    p.y=0.7+Math.sin(elapsed*2.1+m.homeX)*0.61;
    m.texture.offset.x=(d<29&&m.attack>(m.id==='shark'?2.05:3.05)?3:d<29&&m.attack<0.35?2:d<45?1:0)/4;
  }
}
function fleetCombat(key){
  const E=A?.[key],vessel=fleetModel(key),cd=cdOfFleet(key);if(!vessel||!E?.owned||E.hp<=0||!focus||focus.hp<=0)return;
  const p=focus.group.position,sp=vessel.model.position,d=Math.hypot(p.x-sp.x,p.z-sp.z),aim=Math.atan2(sp.x-p.x,sp.z-p.z)-vessel.model.rotation.y;
  const fire=(slot,index,mount,mul)=>{
    const id=E.equipment[slot][index],part=parts[id],M=mods[slot];if(!part||silent(slot))return;
    const range=(part.range*.09+M.rng)*M.rngK*fleetK();if(d>range||cd[slot][index]>0)return;
    cd[slot][index]=part.cd/(Math.max(.2,1+M.aspd)*fleetK());
    if(!M.sure&&!flareHit(focus)&&Math.random()>Math.min(1,(part.acc+M.acc+.3)*fleetK()))return;
    const damage=part.dmg*mul*atkK()*fleetK(),tg=focus;
    if(slot==='missile'){let aoe=AOE[id]||0;if(L('m6'))aoe=aoe?aoe*(1+V('m6','k')/100):V('m6','r');fireMissile(vessel.kinds[index]||'s_swarm',mount,tg,damage,aoe);}
    else if(slot==='gun')gunShot(mount.localToWorld(mount.userData.muzzle.clone()),tg,damage,part.fxc,0,{escort:1});
    else shot(mount.localToWorld(mount.userData.muzzle.clone()),enemyPos(tg),()=>hit(tg,damage,'main',{escort:1}),{slot:'main',color:part.fxc||'#7df4ff'});
  };
  for(const [i,mount] of vessel.mounts.main.entries())if(E.equipment.main[i]){mount.rotation.y=clamp(aim,-1.22,1.22);fire('main',i,mount,3/mountCounts.main);}
  const side=aim>0?-1:1;
  for(const mount of vessel.mounts.gun){const i=mount.userData.mountIndex;if(!E.equipment.gun[i])continue;const out=-mount.userData.side*Math.PI/2,off=Math.atan2(Math.sin(aim-out),Math.cos(aim-out));mount.rotation.y=out+clamp(off,-.74,.74);if(mount.userData.side===side)fire('gun',i,mount,4/mountCounts.gun);}
  for(const [i,mount] of vessel.mounts.missile.entries())if(E.equipment.missile[i])fire('missile',i,mount,3/mountCounts.missile);
}
function combat(dt,st){
  let nearest=null,nd=Infinity;
  for(const m of monsters.slice()){
    if(m.hp<=0){m.respawn-=dt;if(m.respawn<=0&&!m.boss&&!m.hunter){m.hp=m.max;m.fx={};m.group.position.set(m.homeX,0,m.homeZ);m.group.visible=true;m.attack=2;}continue;}
    tickFx(m,dt);if(m.hp<=0)continue;
    const d=dist(m);
    if(m.boss&&!m.butcher&&!m.carrier&&d>170){removeMonster(m);G.UI.toast(t('甩掉了「{n}」',{n:t(m.name)}));continue;}
    if(m.hunter&&!m.pirate&&d>150){removeMonster(m);continue;}
    if(d<nd){nearest=m;nd=d;}
    enemyAI(m,dt,st);
  }
  if(lock&&(lock.hp<=0||!monsters.includes(lock)))lock=null;
  let rMax=20;for(const s of weaponSlots){const M=mods[s];for(const id of A.equipment[s])if(id&&parts[id])rMax=Math.max(rMax,(parts[id].range*.09+M.rng)*M.rngK);}
  if(lock&&dist(lock)<=rMax)focus=lock; // 鎖定的敵人在射程內就優先打
  else if(!focus||focus.hp<=0||focus===lock||dist(focus)>65)focus=nd<65?nearest:null;
  if(train&&!train.run)focus=null; // 訓練場：按「開始」才開打
  for(const s of weaponSlots){const sp=1+(mods[s]?.aspd||0);for(let i=0;i<cooldown[s].length;i++){cooldown[s][i]-=dt*sp;for(const c of Object.values(fleetCd))c[s][i]-=dt*sp;}}
  if(focus){
    const p=focus.group.position,d=Math.hypot(p.x-A.x,p.z-A.z);
    const wa=Math.atan2(A.x-p.x,A.z-p.z)-A.yaw,aim=Math.atan2(Math.sin(wa),Math.cos(wa));
    const fire=(slot,index,mount,mul)=>{
      const part=parts[A.equipment[slot][index]],M=mods[slot];if(!part||silent(slot))return;
      const range=(part.range*0.09+M.rng)*M.rngK;if(d>range||cooldown[slot][index]>0)return;
      cooldown[slot][index]=slot==='missile'?Math.max(1,part.cd-(M.cdr||0)):part.cd; // 第 116 輪：飛彈交易 全飛彈冷卻 -秒
      if(!M.sure&&!flareHit(focus)&&Math.random()>Math.min(1,part.acc+M.acc+.3)){if(slot!=='gun')floatDamage(0,p.clone().add(new T.Vector3(0,3,0)),false,t('沒打中'));return;}
      const tg=focus;
      if(slot==='missile'){const id=A.equipment.missile[index];let aoe=AOE[id]||0;if(L('m6'))aoe=aoe?aoe*(1+V('m6','k')/100):V('m6','r');fireMissile(ship.kinds[index]||'s_swarm',mount,tg,part.dmg*mul*atkK(),aoe);}
      else if(slot==='gun')gunShot(mount.localToWorld(mount.userData.muzzle.clone()),tg,part.dmg*mul*atkK(),part.fxc,0);
      else shot(mount.localToWorld(mount.userData.muzzle.clone()),enemyPos(tg),()=>hit(tg,part.dmg*mul*atkK(),'main'),{slot:'main',color:part.fxc||'#7df4ff',big:B.become?2:1}); // 第 121 輪：成為章魚 主炮子彈 2 倍大
    };
    for(const [i,mount] of ship.mounts.main.entries()){if(!A.equipment.main[i])continue;mount.rotation.y=clamp(aim,-1.22,1.22);fire('main',i,mount,3/mountCounts.main);}
    const side=aim>0?-1:1;
    for(const mount of ship.mounts.gun){
      const i=mount.userData.mountIndex;if(!A.equipment.gun[i])continue;
      const out=-mount.userData.side*Math.PI/2,off=Math.atan2(Math.sin(aim-out),Math.cos(aim-out));
      mount.rotation.y=out+clamp(off,-0.74,0.74);if(mount.userData.side!==side)continue;
      const part=parts[A.equipment.gun[i]];if(mount.userData.rotor&&d<=part.range*0.09+mods.gun.rng)mount.userData.rotor.rotation.z+=dt*12;
      fire('gun',i,mount,4/mountCounts.gun);
    }
    for(const [i,mount] of ship.mounts.missile.entries())if(A.equipment.missile[i])fire('missile',i,mount,3/mountCounts.missile);
  }
  for(const key of FLEET_KEYS)fleetCombat(key);
  updateShots(dt);missileFx.update(dt);
  // 鎖鏈線
  for(const c of chains.slice()){if(c.m.hp<=0||!c.m.fx.hook){unchain(c.m);continue;}const base=fleetModel(c.source)?.model.position||ship.model.position,s=base.clone().add(new T.Vector3(0,1,0)),e=c.m.group.position.clone().add(new T.Vector3(0,1.2,0)),v=e.clone().sub(s),len=v.length()||.01;c.line.position.copy(s).addScaledVector(v,.5);c.line.scale.set(1+Math.sin(elapsed*12)*.25,len,1+Math.sin(elapsed*12)*.25);c.line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.divideScalar(len));}
}
// 副炮子彈（跳舞子彈會彈射）
let bounceLive=0;
// 第 117 輪：跳舞子彈修正：以前沒打到（目標先死）的彈射不會扣計數，整場下潛累積到上限後就再也不彈；
//   而且只找「最近的另一隻」，兩隻之間來回彈。改成先彈這一串還沒打過的敵人，全部打過才重新輪
function gunShot(from,tg,dmg,color,bounce,o={},hitSet){
  shot(from,enemyPos(tg),()=>{
    const done=hit(tg,dmg*(1+bounce*V('g9','d')/100),'gun',bounce?{...o,tag:'g9'}:o);
    if(L('g9')&&bounce<V('g9','n')&&projectiles.length<400){
      const seen=hitSet||new Set();seen.add(tg);
      const list=nearEnemies(tg.group.position,V('g9','r'),tg);let next=list.find(m=>!seen.has(m));
      if(!next&&list.length){seen.clear();seen.add(tg);next=list[0];}
      if(next)gunShot(tg.group.position.clone().add(new T.Vector3(0,1.4,0)),next,dmg,color,bounce+1,o,seen);
    }
    return done;
  },{slot:'gun',color:color||'#ffd23f',speed:bounce?95:80});
}
function updateShots(dt){
  const up=new T.Vector3(0,1,0);
  for(let i=projectiles.length-1;i>=0;i--){
    const it=projectiles[i];if(!it)continue; // 船被擊沉時清單會被清空
    it.age+=dt;
    const drop=()=>{scene.remove(it.mesh);const k=projectiles.indexOf(it);if(k>=0)projectiles.splice(k,1);};
    const goal=it.goal();
    if(it.age>5||!goal||(it.owner&&!(it.owner.hp>0&&monsters.includes(it.owner)))){drop();continue;} // 第 122 輪：發射的敵人死了就消失
    const delta=goal.sub(it.mesh.position),d=delta.length(),step=it.speed*dt;
    if(d<step+0.6){drop();it.onHit();continue;}
    delta.normalize();it.mesh.position.addScaledVector(delta,step);it.mesh.quaternion.setFromUnitVectors(up,delta);
  }
}
function resetField(){
  focus=null;lock=null;for(const s of projectiles)scene?.remove(s.mesh);projectiles.length=0;missileFx?.clear();bounceLive=0;
  for(const l of damageLabels)l.node.remove();damageLabels.length=0;
  for(const c of chains.slice())unchain(c.m);
  for(const m of monsters.slice())if(m.boss||m.hunter)removeMonster(m);else{m.hp=m.max;m.fx={};m.group.visible=true;m.group.position.set(m.homeX,0,m.homeZ);}
  for(const s of weaponSlots){cooldown[s].fill(0);for(const c of Object.values(fleetCd))c[s].fill(0);}bossT=10;waveT=8;pirateT=25;rhythm=0;attackers.clear();
}

// ── 每一幀（由貓狗騎士的主迴圈呼叫）────────────────────────────────────
export function tick(){
  if(!on)return;
  const now=performance.now(),dt=Math.min(0.05,(now-last)/1000||0);last=now;elapsed+=dt;
  const paused=hangarOpen||G.UI.busy();
  if(!paused)for(const k of Object.keys(B)){if(baseMode&&k==='peace')continue;B[k]-=dt;if(B[k]<=0)delete B[k];}
  if(baseMode)B.peace=1e9; // 第 127 輪：深海島嶼中強制維持「和平漫遊」，本船不參戰
  const st=stats(A.equipment);srcMods(st);
  A.hp=Math.min(A.hp,st.hp);
  if(!paused){
    const moving=move(dt,st);sailT=moving?.4:Math.max(0,sailT-dt);combat(dt,st);if(!on)return;
    droneTick(dt,st);
    if(A.depth>A.best)A.best=Math.floor(A.depth);
    const hpBefore=A.hp;
    A.hp=Math.min(st.hp,A.hp+(st.hp*.01*st.repr+st.regen+(tea()?st.hp*(TEA().regen+(sailing()?0:TEA().stillRegen))/100:0)+(B.whale?st.hp*V('w4','h')/100:0)+(B.wall?st.hp*V('w10','h')/100:0)
      +(B.know&&!sailing()?st.hp*V('s2','h')/100:0)+(B.become&&sailing()?st.hp*V('s3','h')/100:0)+(sailing()?drones.filter(d=>d.kind==='jelly'&&d.hp>0).length*V('s7','h'):0))*dt); // 第 120 輪：理解／成為章魚、水母
    if(A.hp>hpBefore)for(const key of FLEET_KEYS){const E=A[key];if(E?.owned&&E.hp>0)E.hp=Math.min(E.max,E.hp+(A.hp-hpBefore)*fleetK());}
    dockCd-=dt;boatCd-=dt;for(const k of Object.keys(skillCd))skillCd[k]-=dt;
    for(const key of FLEET_KEYS)for(const k of Object.keys(A[key]?.skillCd||{}))A[key].skillCd[k]-=dt;
    for(const key of FLEET_KEYS)for(const k of Object.keys(A[key]?.passiveCd||{}))A[key].passiveCd[k]-=dt;
    if(train&&train.run)train.time+=dt;
    if(A.autoCast&&(!train||train.run))for(const id of A.bar)if(id){if((skillCd[id]||0)<=0)cast(id,false,'main');for(const key of FLEET_KEYS)if(A[key]?.owned&&A[key].hp>0&&(A[key].skillCd?.[id]||0)<=0)cast(id,false,key);}
    // 越深 Boss 越多（第 113 輪：上限、頻率都提高）
    if(!train&&!ct){
    const bosses=monsters.filter(m=>m.boss&&m.hp>0).length, cap=Math.min(8,Math.floor(A.depth/150));
    if(run&&!run.butcher&&(run.butcherT-=dt)<=0){run.butcher=1;queueBig('butcher');}
    if(run&&run.carrierT>0&&(run.carrierT-=dt)<=0){run.carrierT=0;spawnCarrier();}
    bossT-=dt;if(bossT<=0){bossT=cap?Math.max(7,26-A.depth/80)*(0.7+Math.random()*0.6):4;if(bosses<cap)spawnBoss();if(A.depth>700&&bosses+1<cap&&Math.random()<.55)spawnBoss();}
    waveT-=dt;if(waveT<=0){waveT=Math.max(5,16-A.depth/150);if(monsters.filter(m=>m.hunter&&!m.pirate&&m.hp>0).length<10+A.depth/120)spawnWave();}
    pirateT-=dt;if(pirateT<=0){pirateT=Math.max(14,42-A.depth/60)*(0.7+Math.random()*0.6)*(A.depth>=10000?.45:A.depth>=5000?.6:1);if(A.depth>=120&&monsters.filter(m=>m.pirate&&!m.carrier&&m.hp>0).length<Math.min(6,2+A.depth/400)*pirateMul())spawnPirates();} // 第 140 輪：5000m 以上海盜更常出現
    }
  }else syncShip(0,0);
  for(const key of FLEET_KEYS){const E=A[key];if(E?.owned){
    const max=Math.max(1,Math.round(stats(A.equipment).hp*fleetK()));
    if(E.max&&E.max!==max)E.hp=Math.min(max,E.hp/E.max*max); // 保留血量比例
    E.max=max;
    if(E.hp<=0&&!paused){E.respawn=Math.max(0,(E.respawn||0)-dt);if(E.respawn<=0){E.hp=max;E.respawn=0;G.UI.toast(`🛠 ${FLEET_NAME[key]}已修復並歸隊！`);}}
  }}
  syncFleet(paused?0:dt);
  if((saveT+=dt)>8){saveT=0;G.game.save();}
  if(hangarOpen&&preview)angle+=dt*0.62;
  flashTick(dt);
  const peaceful=!!B.peace&&!hangarOpen;
  for(const d of drones)d.mesh.visible=!hangarOpen;
  if(ship)ship.model.visible=!B.peace;for(const key of FLEET_KEYS){const E=A[key],vessel=fleetModel(key);if(vessel)vessel.model.visible=!B.peace&&(E?.hp>0||(hangarOpen&&hangarTarget===key));}
  if(peaceFish){peaceFish.visible=peaceful;if(peaceful){peaceFish.position.set(A.x,1.15+Math.sin(elapsed*2.2)*.09,A.z);peaceFish.rotation.y=A.yaw;peaceFish.userData.tail.rotation.y=Math.sin(elapsed*7)*.25;}}
  if(!train&&!ct)world.stream(A.x,A.z,spawnEnemy,despawnSector);
  if(ct&&!paused)ctTick(dt);
  if(lockRing){lockRing.visible=!!(lock&&lock.hp>0)&&!hangarOpen;if(lockRing.visible){const p=lock.group.position,k=lock.boss?2.1:lock.pirate?1.7:lock.turret?1.4:1;lockRing.position.set(p.x,p.y+.25,p.z);lockRing.scale.setScalar(k*(1+Math.sin(elapsed*6)*.08));lockRing.rotation.z=elapsed*1.5;}}
  if(train)trainTick();
  const selectedVessel=fleetModel(hangarTarget),hangarPos=hangarOpen&&hangarTarget!=='main'&&selectedVessel?selectedVessel.model.position:null;
  const target=hangarPos?new T.Vector3(hangarPos.x,0.7,hangarPos.z):new T.Vector3(A.x,hangarOpen?0.7:0,A.z+(hangarOpen?0:innerWidth<=700?-3:-8));
  if(train&&!hangarOpen){target.x=A.x*.55;target.z=A.z+(train.d-A.z)*.45;} // 訓練場：鏡頭對在船跟木頭人中間，兩邊都看得到
  if(ct&&!hangarOpen){target.x=A.x*.6;target.z=A.z*.6;} // 第 130 輪：鏡頭在船跟古神中間
  mapCenter.lerp(target,Math.min(1,dt*5));
  if(scene.fog)scene.fog.density=.0072*Math.min(1,60/Math.max(60,hangarOpen?0:zoom)); // 拉遠時霧變淡，遠處的怪還看得到
  const mob=innerWidth<=700,d=hangarOpen?(mob?40:Math.min(zoom,24)):zoom,side=d*Math.cos(elevation);
  const shift=hangarOpen&&mob; // 手機：機庫面板在下半部，船畫在上半部
  if(shift!==viewShift){viewShift=shift;if(shift)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.27,innerWidth,innerHeight);else camera.clearViewOffset();}
  camera.position.set(mapCenter.x+Math.sin(angle)*side,mapCenter.y+Math.sin(elevation)*d,mapCenter.z+Math.cos(angle)*side);
  camera.lookAt(mapCenter);
  if(hangarOpen&&innerWidth>700)camera.lookAt(mapCenter.clone().add(new T.Vector3(Math.cos(angle)*5.4,0,-Math.sin(angle)*5.4)));
  world.animate(elapsed,A.x,A.z);camera.updateMatrixWorld();updateDamageLabels(dt);
  renderer.render(scene,camera);
  uiTimer-=dt;if(uiTimer<=0){uiTimer=0.12;drawRadar();updateHud(st);}
}
function updateHud(st=stats(A.equipment)){
  $('abDepth').textContent=fmt(A.depth);$('abBest').textContent=fmt(Math.max(A.best,A.depth));$('abGold').textContent=fmt(G.S.gold);
  const b=monsters.filter(m=>m.boss&&m.hp>0&&dist(m)<110).length, pr=monsters.filter(m=>m.pirate&&m.hp>0&&dist(m)<110).length;
  $('abDanger').innerHTML=`⚠ ${t('危險度')} ×${tier().toFixed(2)}${b?`　<span class="ab-boss">☠×${b}</span>`:''}${pr?`　<span class="ab-boss">🏴‍☠️×${pr}</span>`:''}${run&&run.carrierT>0?`　<span class="ab-boss">⚓ ${t('航母')} ${Math.ceil(run.carrierT)}s</span>`:''}`;
  $('abHp').textContent=Math.ceil(A.hp)+' / '+st.hp;$('abHpBar').style.width=(A.hp/st.hp*100)+'%';
  $('abFleetHp').innerHTML=FLEET_KEYS.filter(key=>A[key]?.owned).map(key=>{const E=A[key];return `<div class="ab-fhp">🚢 ${t(FLEET_NAME[key])} <b>${E.hp>0?Math.ceil(E.hp)+' / '+E.max:'💥 '+Math.ceil(E.respawn||0)+'s'}</b><div class="ab-bar hp"><i style="width:${E.hp/E.max*100}%"></i></div></div>`;}).join(''); // 第 141 輪：2～6 號船
  $('abDr').innerHTML=drones.filter(d=>d.hp>0).map(d=>`<i style="--c:${d.color||DRONE_COLOR[d.kind]};--w:${Math.round(d.hp/d.max*100)}%"></i>`).join('')+Object.keys(B).filter(k=>!['dash','inv'].includes(k)).map(k=>`<span>${{fort:'🏰',whale:'🐋',escape:'💨',flare:'🎇',wall:'🌊',overheat:'♨',gpu:'🔥',hate:'😖',know:'🤔',become:'🐙',peace:'🕊'}[k]||''}${Math.ceil(B[k])}</span>`).join('');
  const act=focus&&focus.hp>0;$('abTarget').hidden=!act;
  if(act){$('abTName').textContent=(focus===lock?'🔒 ':'')+(focus.dummy?'🪵 ':'')+(focus.boss?'☠ ':focus.pirate?'🏴‍☠️ ':'')+t(focus.name)+' · '+(focus.dummy?'∞':fmt(focus.hp)+' / '+fmt(focus.max));$('abTHp').style.width=(focus.hp/focus.max*100)+'%';}
  if(hangarOpen)$('abHGold').textContent=fmt(G.S.gold);
  // 技能列冷卻
  root.querySelectorAll('#abBar [data-abk]').forEach(b=>{const id=A.bar[+b.dataset.abk];if(!id)return;const cd=skillCd[id]||0,full=cdOf(id,st);b.style.setProperty('--cd',cd>0?Math.min(100,cd/full*100)+'%':'0%');b.querySelector('em').textContent=cd>0?Math.ceil(cd):'';});
}
function drawBar(){
  if(!root)return;
  $('abBar').innerHTML=A.bar.map((id,i)=>{const s=id&&SD.SKILLS[id];return `<button class="ab-sk ${s?'':'empty'}" data-abk="${i}" title="${s?t(s.n):''}">${s?skillIcon(id):''}<em></em><small>${i+1}</small></button>`;}).join('')+`<button class="ab-sk auto ${A.autoCast?'on':''}" data-abk="auto" title="${t('自動施放')}">🤖</button>`;
}
function drawRadar(){
  const radar=$('abRadar'),cx=radar.getContext('2d'),{width:w,height:h}=radar,scale=h/(radarRange*2);
  const mp=(x,z)=>[w/2+(x-A.x)*scale,h/2+(z-A.z)*scale];
  cx.clearRect(0,0,w,h);cx.strokeStyle='#6d4c4140';for(const r of [17,35,52,65]){cx.beginPath();cx.arc(w/2,h/2,r,0,Math.PI*2);cx.stroke();}
  for(const i of world.islands){cx.fillStyle='#7a9a8a';cx.beginPath();cx.arc(...mp(i.x,i.z),i.r*scale,0,Math.PI*2);cx.fill();}
  if(destination){const [x,z]=mp(destination.x,destination.z);cx.strokeStyle='#2e9e4f';cx.strokeRect(x-2,z-2,4,4);}
  for(const m of monsters){if(m.hp<=0)continue;const [x,z]=mp(m.group.position.x,m.group.position.z);cx.fillStyle=m.boss?'#d81b60':m.pirate?'#212121':m===focus?'#ffb300':'#e2735a';cx.beginPath();cx.arc(clamp(x,3,w-3),clamp(z,3,h-3),m.boss||m.pirate?4:m===focus?3:2,0,Math.PI*2);cx.fill();}
  cx.save();cx.translate(...mp(A.x,A.z));cx.rotate(-A.yaw);cx.fillStyle='#4a3226';cx.beginPath();cx.moveTo(0,-5);cx.lineTo(3.5,4);cx.lineTo(0,2);cx.lineTo(-3.5,4);cx.closePath();cx.fill();cx.restore();
}

// ── 機庫整備（下潛中；只換已經買的零件、調外觀）──────────────────────────────
const bodyColors=['#3f5f5c','#2f4a4f','#4a5560','#28304a','#3a2346','#5a3a3a','#2b2b2b','#6b6f5a','#c8ccd8','#4a2a22','#b8932a','#6f9ea8'];
const neonColors=['#ff4d5a','#2fe6ff','#ff4fd8','#ff9a3c','#ffd23f','#7cff4f','#b57bff','#ffffff'];
const paintFields={hull:'船身塗裝',wpn:'武器',lights:'燈光',glass:'玻璃',glow:'引擎光',flame:'噴火'};
const hangarEq=()=>hangarTarget==='main'?A.equipment:A[hangarTarget].equipment;
const hangarSkin=()=>hangarTarget==='main'?A.skin:A[hangarTarget].skin;
const hangarLook=()=>hangarTarget==='main'?A.look:A[hangarTarget].look;
const hangarModel=()=>fleetModel(hangarTarget);
function rebuildHangarModel(){if(hangarTarget==='main')rebuildShip();else rebuildFleetShip(hangarTarget);}
const skinOf=(s,i)=>mountCounts[s]?((hangarSkin()||{})[s]||[])[i]||null:(hangarSkin()||{})[s]||null;
function setSkin(s,i,id){ const skin=hangarSkin();
  if(mountCounts[s]){const a=skin[s]||(skin[s]=Array(mountCounts[s]).fill(null));a[i]=id||null;if(!a.some(Boolean))delete skin[s];}
  else if(id)skin[s]=id;else delete skin[s]; }
function hangarShow(){ hangarTarget='main';hangarOpen=true;root.classList.add('hangar');destination=null;keys.clear();angle=A.yaw+2.31;elevation=Math.PI/4;$('abHangarBox').hidden=false;drawHangar(); }
function hangarClose(){ if(!hangarOpen)return;hangarOpen=false;root.classList.remove('hangar');preview=false;previewPart=null;$('abHangarBox').hidden=true;$('abVessels').hidden=true;$('abRotate').classList.remove('on');clearFlash();hangarTarget='main';rebuildShip(); }
// 選砲位時，船上對應的砲位閃 3 下（顏色跟按鈕一樣）
function flashMount(slot,i){ clearFlash();flashSel={slot,i};flashT=.9;
  const targetShip=hangarModel();if(!targetShip)return;
  const groups=(targetShip.mounts[slot]||[]).filter(g=>(g.userData.mountIndex??targetShip.mounts[slot].indexOf(g))===i);
  for(const g of groups){const m=new T.Mesh(new T.SphereGeometry(1.1,12,8),new T.MeshBasicMaterial({color:MC[i%MC.length],transparent:true,opacity:.55,depthTest:false}));m.renderOrder=30;g.add(m);m.position.y=.4;flashMarks.push({m,g});}
}
function clearFlash(){ for(const {m,g} of flashMarks){g.remove(m);m.geometry.dispose();m.material.dispose();g.visible=true;}flashMarks=[];flashT=0; }
function flashTick(dt){ if(flashT<=0)return;flashT-=dt;const on2=Math.floor(flashT/.15)%2===0;for(const {m,g} of flashMarks){m.visible=on2;g.visible=on2||flashT<=0;}if(flashT<=0)clearFlash(); }
const CAM_AT={hull:2.31,bow:Math.PI-.75,bridge:2.0,cargo:1.4,wing:1.9,engine:.75,main:2.31,gun:2.0,missile:1.7,paint:2.31}; // 選哪一類就轉到看得清楚的角度（船頭＝前方）
function drawHangar(){
  const vesselButtons=$('abVessels'),hasFleet=FLEET_KEYS.some(key=>A[key]?.owned);vesselButtons.hidden=!hasFleet;
  $('abHangarNote').textContent=hangarTarget==='main'?t('沒有的零件，到新鸚鵡螺號找卡蒂雅（船體、配件）或約翰斯（武器）購買。每把武器只能裝在一個砲位。'):t('{n}的零件、武器永遠跟本船一樣（能力 {p}%）；這裡只能換外觀：「外觀」套任何已擁有的零件、「外觀配色」改顏色，各艘船分開存。',{n:t(FLEET_NAME[hangarTarget]),p:Math.round(fleetK()*100)});
  if(hasFleet){vesselButtons.innerHTML=`<button class="btn sm ${hangarTarget==='main'?'gold':''}" data-vessel="main">🚢 ${t('本船')}</button>`+FLEET_KEYS.filter(key=>A[key]?.owned).map(key=>`<button class="btn sm ${hangarTarget===key?'gold':''}" data-vessel="${key}">🛟 ${t(FLEET_NAME[key])}</button>`).join('');
    vesselButtons.querySelectorAll('[data-vessel]').forEach(b=>b.onclick=()=>{if(hangarTarget===b.dataset.vessel)return;hangarTarget=b.dataset.vessel;preview=false;previewPart=null;clearFlash();angle=A.yaw+2.31;mapCenter.copy(fleetModel(hangarTarget).model.position);rebuildShip();drawHangar();});}
  const tabs=[...slots,'paint'];
  $('abSlots').innerHTML=tabs.map(s=>`<button class="btn sm ${selected===s?'gold':''}" data-s="${s}">${t(s==='paint'?'外觀配色':SLOT_N[s])}</button>`).join('');
  $('abSlots').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{selected=b.dataset.s;if(CAM_AT[selected]!=null)angle=A.yaw+CAM_AT[selected];selectedMount=0;previewPart=null;rebuildHangarModel();drawHangar();if(mountCounts[selected])flashMount(selected,0);});
  const paint=selected==='paint';$('abParts').hidden=paint;$('abPaint').hidden=!paint;$('abHGold').textContent=fmt(G.S.gold);
  if(paint){$('abMounts').innerHTML='';drawPaint();return;}
  const mc=mountCounts[selected],eq=hangarEq();
  $('abMounts').innerHTML=mc?Array.from({length:mc},(_,i)=>`<button class="btn sm ab-mount ${i===selectedMount?'on':''}" style="--mc:${MC[i%MC.length]}" data-m="${i}">${t('砲位 {n}',{n:i+1})}${eq[selected][i]?'':' ∅'}</button>`).join('')+(eq[selected].some(Boolean)?`<button class="btn sm" data-unm>⊘ ${t('卸下全部{n}',{n:t(SLOT_N[selected])})}</button>`:''):'';
  $('abMounts').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{selectedMount=+b.dataset.m;previewPart=null;rebuildHangarModel();drawHangar();flashMount(selected,selectedMount);});
  const un=$('abMounts').querySelector('[data-unm]');if(un&&hangarTarget!=='main')un.remove();else if(un)un.onclick=()=>{for(let i=0;i<mc;i++)if(eq[selected][i])equipHangar(selected,null,i);rebuildShip();drawHangar();updateHud();};
  const eqId=mc?eq[selected][selectedMount]:eq[selected];
  const lookId=skinOf(selected,selectedMount)||eqId; // 第 116 輪：現在船上看到的樣子（有套外觀就是外觀，不然就是裝備本身）
  const scrollY=$('abParts').dataset.key===selected?$('abParts').scrollTop:0;
  $('abParts').innerHTML=listOf(selected).map(id=>{
    const owned=A.owned.includes(id),equipped=eqId===id,other=mc?eq[selected].indexOf(id):-1,available=hangarTarget==='main';
    const occupiedBy=FLEET_KEYS.find(key=>A[key]?.owned&&equipmentIds(A[key].equipment).includes(id));
    const where=hangarTarget==='main'&&occupiedBy?`<small class="ab-at">${t(FLEET_NAME[occupiedBy])} ${t('使用中')}</small>`:other>=0&&!equipped?`<small class="ab-at" style="--mc:${MC[other%MC.length]}">${t('在砲位 {n}',{n:other+1})}</small>`:hangarTarget!=='main'&&equipped?`<small class="ab-at">${t('同本船')}</small>`:'';
    return `<article class="ab-part ${equipped?'on':''}"><img src="${thumb(selected,id)}" alt=""><div><b>${pname(id)}</b><small>${statLine(id)}</small>${where}</div>
      <div class="ab-pa"><button class="btn sm ab-look ${previewPart?.id===id?'gold':''} ${lookId===id&&!previewPart?'on':''}" data-pv="${id}">${previewPart?.id===id?'👁 '+t('預覽中'):t('外觀')+(lookId===id&&!previewPart?' <i>✔</i>':'')}</button>${equipped?`<button class="btn sm" disabled>${t('已裝備')}</button>`:owned&&available?`<button class="btn sm gold" data-eq="${id}">${other>=0?t('換過來'):t('裝備')}</button>`:owned?`<button class="btn sm" disabled>${t('同本船')}</button>`:`<button class="btn sm" disabled>🔒 ${t('未擁有')}</button>`}</div></article>`;
  }).join('');
  $('abParts').dataset.key=selected;$('abParts').scrollTop=scrollY;
  $('abParts').querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const id=b.dataset.pv;
    // 第 116 輪：「外觀」只換船的樣子（能力值照裝備算）；再按一次、或按裝備本身＝還原。沒擁有的只能試看，關掉機庫就變回來
    if(A.owned.includes(id)){const cur=skinOf(selected,selectedMount),back=cur===id||id===eqId;setSkin(selected,selectedMount,back?null:id);previewPart=null;rebuildHangarModel();drawHangar();G.game.save();
      G.UI.toast(back?t('外觀還原成裝備本身的樣子'):t('外觀套用「{n}」（只換樣子，能力值不變）',{n:pname(id)}));if(mc)flashMount(selected,selectedMount);return;}
    previewPart=previewPart?.id===id?null:{slot:selected,id,mount:selectedMount};rebuildHangarModel();drawHangar();
    if(previewPart&&!A.owned.includes(id))G.UI.toast(t('試穿預覽：還沒擁有，關掉機庫就會變回來'));});
  $('abParts').querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{equipHangar(selected,b.dataset.eq,selectedMount);previewPart=null;rebuildShip();drawHangar();updateHud();if(mc)flashMount(selected,selectedMount);});
}
function drawPaint(){
  const look=hangarLook(),set=(k,v)=>{if(v)look[k]=v;else delete look[k];rebuildHangarModel();drawPaint();};
  $('abPaint').innerHTML=Object.entries(paintFields).map(([k,label],i)=>`<div class="ab-paint"><b>${t(label)}</b><div>${(i<2?bodyColors:neonColors).map(c=>`<button style="background:${c}" class="${look[k]===c?'on':''}" data-pk="${k}" data-pc="${c}"></button>`).join('')}<button class="btn sm" data-pk="${k}" data-pc="">${t('原色')}</button><label class="ab-custom">${t('自訂')} <input type="color" value="${look[k]||((i<2?bodyColors:neonColors)[0])}" data-custom-pk="${k}" aria-label="${t(label)}${t('自訂顏色')}"></label></div></div>`).join('')
    +`<div class="ab-paint"><b>${t('材質')}</b><div>${[['', '原色'],['metal','金屬'],['matte','消光']].map(([v,n])=>`<button class="btn sm ${(look.finish||'')===v?'gold':''}" data-pk="finish" data-pc="${v}">${t(n)}</button>`).join('')}</div></div>`;
  $('abPaint').querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{set(b.dataset.pk,b.dataset.pc);G.game.save();});
  $('abPaint').querySelectorAll('[data-custom-pk]').forEach(input=>input.onchange=()=>{const k=input.dataset.customPk;look[k]=input.value;rebuildHangarModel();G.game.save();});
  // 第 140 輪：外觀紀錄：本船、2 號、3 號各自 3 格（配色＋零件外觀）
  const box=hangarTarget==='main'?A:A[hangarTarget],looks=box.looks||(box.looks=[]);
  const div=document.createElement('div');div.className='ab-paint ab-looks';
  div.innerHTML=`<b>💾 ${t('外觀紀錄')}（${hangarTarget==='main'?t('本船'):t(FLEET_NAME[hangarTarget])}）</b><div>`+Array.from({length:LOOK_SLOTS},(_,i)=>{const L=looks[i];
    return `<span class="ab-lslot"><i style="background:${L?.look?.hull||'#8a8a8a'}"></i>${t('紀錄 {n}',{n:i+1})}${L?'':' ∅'} <button class="btn sm" data-lsave="${i}">${t('儲存')}</button><button class="btn sm gold" data-lload="${i}" ${L?'':'disabled'}>${t('套用')}</button></span>`;}).join('')+`</div>`;
  $('abPaint').appendChild(div);
  const copy=o=>JSON.parse(JSON.stringify(o||{}));
  div.querySelectorAll('[data-lsave]').forEach(b=>b.onclick=()=>{looks[+b.dataset.lsave]={look:copy(hangarLook()),skin:copy(hangarSkin())};G.game.save();drawPaint();G.UI.toast(t('外觀已存到紀錄 {n}',{n:+b.dataset.lsave+1}));});
  div.querySelectorAll('[data-lload]').forEach(b=>b.onclick=()=>{const L=looks[+b.dataset.lload];if(!L)return;
    const lk=hangarLook(),sk=hangarSkin();for(const k of Object.keys(lk))delete lk[k];Object.assign(lk,copy(L.look));for(const k of Object.keys(sk))delete sk[k];
    for(const [k,v] of Object.entries(copy(L.skin))){if(mountCounts[k]?Array.isArray(v)&&v.every(id=>!id||A.owned.includes(id)):A.owned.includes(v))sk[k]=v;}
    rebuildHangarModel();G.game.save();drawPaint();G.UI.toast(t('套用了外觀紀錄 {n}',{n:+b.dataset.lload+1}));});
}
// ── 換裝／購買（機庫和 NPC 商店共用）─────────────────────────────────────
// 武器：同一把只能在一個砲位；換到別的砲位時，兩個砲位互換
export function equip(slot,id,mount=0){
  A=state();if(id&&!A.owned.includes(id))return false;
  const before=stats(A.equipment).hp, ratio=A.hp/before;
  if(mountCounts[slot]){const l=A.equipment[slot],j=id?l.indexOf(id):-1;if(j>=0&&j!==mount)l[j]=l[mount];l[mount]=id||null;}
  else A.equipment[slot]=id;
  const after=stats(A.equipment).hp;A.hp=clamp(Math.round(ratio*after),1,after);
  if(on){rebuildShip();}G.game.save();return true;
}
function equipHangar(slot,id,mount=0){
  if(hangarTarget==='main')return equip(slot,id,mount);
  G.UI.toast(t('2～6 號船的零件、武器跟本船一樣，請切到「本船」換裝'));return false;
}
export function buy(id){
  A=state();const p=price(id);if(A.owned.includes(id)||G.S.gold<p)return false;
  G.S.gold-=p;A.owned.push(id);G.game.save();return true;
}
export function escortStore(){ // 第 140 輪：吸貓嚕狗店長：打造自己的龐大艦隊（2 號、3 號船）
  A=state();
  const render=()=>{
    const st=stats(A.equipment),k=fleetK(),lv=A.fleetLv|0,next=FLEET_UP[lv];
    const cards=FLEET_KEYS.map(key=>{const E=A[key];
      if(!E?.owned)return `<div class="sky-escort-card"><h3>🛟 ${t(FLEET_NAME[key])}</h3><p>${t('價格')} 💰 ${fmt(ESCORT_COST)}</p><button class="btn gold" data-fleet-buy="${key}">${t('購買{n}',{n:t(FLEET_NAME[key])})}</button></div>`;
      return `<div class="sky-escort-card"><b>🛟 ${t(FLEET_NAME[key])}</b> ✔ ${t('已擁有')}　HP ${fmt(st.hp*k)} · ${t('防禦')} ${Math.round(st.armor*k)} · ${t('閃避')} ${Math.round(st.dodge*k*100)}% · ${t('攻擊')} ${Math.round(atk()*k)}</div>`;}).join('');
    G.UI.modal(`<div class="sky-escort"><h2>🚢 ${t('吸貓嚕狗店長')} · ${t('艦隊工坊')}</h2>
      <p>${t('想下潛到更深的地方嗎？一艘船太孤單了——在我這裡打造你自己的龐大艦隊吧！')}</p>
      <p class="small">${t('2～6 號船的船體、零件、武器全部跟本船一樣（本船換什麼，它們就跟著換），鸚鵡螺技能也一樣（共用技能樹、技能列，各自冷卻、各自召喚無人艇／列印召喚物）。只有外觀不同：到 🔧 機庫整備切換船，就能各自換外觀、配色、存外觀紀錄。')}</p>
      <p class="small">${t('能力：HP、防禦、閃避、命中、射程、攻速、武器傷害、技能傷害都是本船的 {p}%。被擊沉會爆炸傷害周圍敵人，10 秒後重建。',{p:Math.round(k*100)})}</p>
      ${cards}
      <div class="sky-escort-card"><b>⚙ ${t('艦隊強化')}</b>　${t('目前 {p}%',{p:Math.round(k*100)})}（60 → 90%）<br>${next?`<button class="btn gold" data-fleet-up>${t('強化到 {p}%',{p:Math.round(k*100)+2})}　💰 ${fmt(next)}</button>`:`<span class="dim">${t('已經強化到最高 90%')}</span>`}</div>
      <div class="mbtns"><button class="btn" data-close>${t('返回')}</button></div></div>`);
    document.querySelectorAll('[data-fleet-buy]').forEach(button=>button.addEventListener('click',()=>{
      const key=button.dataset.fleetBuy,E=A[key];if(E.owned)return;if(G.S.gold<ESCORT_COST){G.UI.goldShort?G.UI.goldShort(ESCORT_COST):G.UI.toast(t('金幣不夠'));return;}
      G.S.gold-=ESCORT_COST;A[key]={owned:true,look:{...A.look},skin:{}};state();A=G.S.abyss;const N=A[key];N.hp=Math.max(1,Math.round(st.hp*fleetK()));N.max=N.hp;N.respawn=0;
      if(on)rebuildFleetShip(key);G.game.save();G.UI.hud&&G.UI.hud();G.UI.toast('🎉 '+t('{n}加入艦隊！',{n:t(FLEET_NAME[key])}));render();
    }));
    const up=document.querySelector('[data-fleet-up]');if(up)up.onclick=()=>{const c=FLEET_UP[A.fleetLv|0];if(!c)return;if(G.S.gold<c){G.UI.goldShort?G.UI.goldShort(c):G.UI.toast(t('金幣不夠'));return;}
      G.S.gold-=c;A.fleetLv=(A.fleetLv|0)+1;G.game.save();G.UI.hud&&G.UI.hud();G.UI.toast('⚙ '+t('艦隊強化到 {p}%',{p:Math.round(fleetK()*100)}));render();};
  };
  render();
}
// ── NPC 商店：卡蒂雅（船體、配件、側翼）、約翰斯（武器）───────────────────────────
export function shop(kind,tab){ keepScroll('.ab-shop .ab-parts',kind+':'+(tab||''),()=>shopDraw(kind,tab)); }
function shopDraw(kind,tab){
  A=state();const list=SHOP[kind];tab=tab&&list.includes(tab)?tab:list[0];
  const who=kind==='parts'?'💎 '+t('卡蒂雅的船具舖'):'🔧 '+t('約翰斯的武器工坊');
  const mounts=mountCounts[tab]||0;
  G.UI.modal(`<div class="ab-shop"><h2>${who}</h2><div class="ab-tabs">${list.map(s=>`<button class="btn sm ${s===tab?'gold':''}" data-abshop="${kind}:${s}">${t(SLOT_N[s])}</button>`).join('')}</div>
    <p class="dim small">💰 ${fmt(G.S.gold)}　${mounts?t('每把武器只能裝在一個砲位。買了會自動裝到空的砲位；要換位置到下潛時的「機庫整備」。'):t('買了之後可以直接裝上。')}</p>
    <div class="ab-parts">${listOf(tab).map(id=>{
      const owned=A.owned.includes(id),pr=price(id),at=mounts?A.equipment[tab].indexOf(id):-1,eq=mounts?at>=0:A.equipment[tab]===id;
      return `<article class="ab-part ${eq?'on':''}"><img src="${thumb(tab,id)}" alt=""><div><b>${pname(id)}</b><small>${statLine(id)}</small>${at>=0?`<small class="ab-at" style="--mc:${MC[at%MC.length]}">${t('在砲位 {n}',{n:at+1})}</small>`:''}</div><div class="ab-pa">${
        !owned?`<button class="btn sm gold" data-abbuy="${kind}:${tab}:${id}" ${G.S.gold<pr?'disabled':''}>💰 ${fmt(pr)}</button>`
        :eq?`<button class="btn sm" disabled>${t('已裝備')}</button>`:`<button class="btn sm" data-abequip="${kind}:${tab}:${id}">${t('裝備')}</button>`}</div></article>`;}).join('')}</div>
    <div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div></div>`);
  const box=document.querySelector('.ab-shop');
  const put=(s,id)=>{if(!mountCounts[s])return equip(s,id);const free=A.equipment[s].indexOf(null);if(free<0){G.UI.toast(t('砲位都裝滿了，到機庫整備換下來'));return false;}return equip(s,id,free);};
  box.querySelectorAll('[data-abshop]').forEach(b=>b.onclick=()=>{const [k,s]=b.dataset.abshop.split(':');shop(k,s);});
  box.querySelectorAll('[data-abbuy]').forEach(b=>b.onclick=()=>{const [k,s,id]=b.dataset.abbuy.split(':');if(buy(id)){G.UI.toast(t('買到了「{n}」',{n:pname(id)}));put(s,id);}shop(k,s);});
  box.querySelectorAll('[data-abequip]').forEach(b=>b.onclick=()=>{const [k,s,id]=b.dataset.abequip.split(':');put(s,id);shop(k,s);});
}
// ── 鸚鵡螺技能（歌迪斯／下潛畫面的 ⚓ 共用）────────────────────────────────
export const TREES=SD.TREES;
let skSel=null, skTab=null, skAgain=null, skDrag=null, skDragAt=0;
// 第 114 輪：技能拖曳（跟騎士一樣）：技能樹的主動技能拖進格子＝裝備、格子拖到格子＝交換、格子拖到空白處＝拿掉
document.addEventListener('pointerdown',e=>{
  const n=e.target.closest&&e.target.closest('.ab-skill [data-skn],.ab-skill [data-skslot]');if(!n||!A)return;
  let id,from=null;
  if(n.dataset.skslot!=null){from=+n.dataset.skslot;id=A.bar[from];}else{id=n.dataset.skn;if(SD.SKILLS[id].p){G.UI.pasWatch(e,'pasTipA');return;}if(!SD.lv(A,id))return;}
  if(id)skDrag={id,from,x:e.clientX,y:e.clientY,started:false};
},true);
addEventListener('pointermove',e=>{
  if(!skDrag)return;
  if(!skDrag.started){if(Math.hypot(e.clientX-skDrag.x,e.clientY-skDrag.y)<8)return;skDrag.started=true;const s=SD.SKILLS[skDrag.id];skDrag.el=Object.assign(document.createElement('div'),{className:'bghost',innerHTML:`<span class="ab-skill-art">${skillIcon(skDrag.id)}</span> ${t(s.n)}`});document.body.appendChild(skDrag.el);}
  skDrag.el.style.left=e.clientX+'px';skDrag.el.style.top=e.clientY+'px';
  document.querySelectorAll('.ab-skill .ab-sk.hov').forEach(x=>x.classList.remove('hov'));
  const over=document.elementFromPoint(e.clientX,e.clientY),sl=over&&over.closest('.ab-skill [data-skslot]');if(sl)sl.classList.add('hov');
  skDrag.el.classList.toggle('del',!sl&&skDrag.from!=null);
});
addEventListener('pointerup',e=>{
  const d=skDrag;skDrag=null;if(!d||!d.started)return;d.el.remove();
  const over=document.elementFromPoint(e.clientX,e.clientY),sl=over&&over.closest('.ab-skill [data-skslot]');
  if(sl){const i=+sl.dataset.skslot;if(d.from!=null)[A.bar[d.from],A.bar[i]]=[A.bar[i],A.bar[d.from]];else{const j=A.bar.indexOf(d.id);if(j>=0)A.bar[j]=A.bar[i];A.bar[i]=d.id;}}
  else if(d.from!=null){A.bar[d.from]=null;G.UI.toast(t('拿掉了「{n}」',{n:t(SD.SKILLS[d.id].n)}));}
  skDragAt=Date.now();if(skAgain)skAgain();
});
addEventListener('pointercancel',()=>{if(skDrag&&skDrag.el)skDrag.el.remove();skDrag=null;});
document.addEventListener('click',e=>{if(Date.now()-skDragAt<350&&e.target.closest&&e.target.closest('.ab-skill')){e.stopPropagation();e.preventDefault();}},true);
export function skills(tab){ keepScroll('.ab-skill .ab-tree2','sk:'+(tab||''),()=>skillsDraw(tab)); }
const ptsOf=sk=>Object.entries(sk||{}).reduce((a,[id,v])=>a+(SD.SKILLS[id]?v:0),0);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function skillsDraw(tab){
  A=state();tab=tab||A.treesOn[0]||'msl';const tr=SD.TREES.find(x=>x.id===tab),onT=SD.on(A,tab);
  const ids=Object.keys(SD.SKILLS).filter(id=>SD.SKILLS[id].tree===tab);
  if(!skSel||SD.SKILLS[skSel].tree!==tab)skSel=ids[0];
  const pts=SD.treePts(A,tab),rows=[0,1,2,3].map(r=>ids.filter(id=>SD.SKILLS[id].row===r));
  const node=id=>{const s=SD.SKILLS[id],l=SD.lv(A,id),lock=pts<SD.ROW_PTS[s.row];return `<button class="ab-node2 ${s.p?'pas':'act'} ${skSel===id?'sel':''} ${l?'have':''} ${lock?'lock':''} ${s.ult?'ult':''}" data-skn="${id}"><span class="ab-skill-art">${skillIcon(id)}</span><b>${t(s.n)}</b><small>${s.p?t('被動'):s.ult?t('大招'):t('主動')} · ${l}/${SD.SKILL_MAX}</small>${s.p?`<em class="ab-pas">${t('被動')}・${t('學了就有效')}</em>`:''}</button>`;};
  const s=SD.SKILLS[skSel],l=SD.lv(A,skSel),why=SD.why(A,skSel);
  const st=on?stats(A.equipment):null;
  G.UI.modal(`<div class="ab-skill"><h2>⚓ ${t('鸚鵡螺技能')}</h2>
    <div class="ab-sp">⭐ ${t('技能點')} <b>${SD.spLeft(A)}</b> / ${SD.spTotal(A)}　<span class="small">⚔ ${t('基礎攻擊')} <b>${fmt(atk())}</b></span>　<span class="dim small">${t('最深紀錄每 500 公尺 1 點，也可以跟歌迪斯買（每點 {p} 金幣）',{p:SD.SP_PRICE})}</span>
      <span class="ab-buysp">${[1,10,100].map(n=>`<button class="btn sm gold" data-skbuy="${n}" ${G.S.gold<n*SD.SP_PRICE?'disabled':''}>+${n} 💰${fmt(n*SD.SP_PRICE)}</button>`).join('')}</span></div>
    <div class="ab-tabs">${SD.TREES.map(x=>`<button class="btn sm ${x.id===tab?'gold':''}" data-sk="${x.id}">${x.icon} ${t(x.n)}${SD.on(A,x.id)?' ✅':''}</button>`).join('')}</div>
    <div class="ab-th"><b>${tr.icon} ${t(tr.n)}</b>　<span class="dim small">${t('已投入 {n} 點',{n:pts})} · ${t('最多同時開啟 {n} 個體系',{n:SD.TREE_ON_MAX})}</span>
      <span class="ab-tog"><label class="tree-switch ${onT?'on':''}"><button type="button" class="quest-switch" data-sktog role="switch" aria-checked="${onT}" aria-label="${t('開啟這個體系')}"><span aria-hidden="true"></span></button><b>${onT?t('體系開啟中'):t('體系關閉中')}</b></label><button class="btn sm" data-skreset>${t('重置')}</button></span></div>
    <p class="ab-legend"><span class="lp">● ${t('被動')}：<b>${t('學了就有效')}</b>，${t('不用放技能列')}</span>　■ ${t('主動')}／${t('大招')}：${t('放進技能列')}</p>
    <div class="ab-tree2">${rows.map((r,i)=>`<div class="ab-row2"><em>${SD.ROW_PTS[i]?t('需要 {n} 點',{n:SD.ROW_PTS[i]}):''}</em>${r.map(node).join('')}</div>`).join('')}</div>
    <div class="ab-detail"><b class="ab-skill-title"><span class="ab-skill-art large">${skillIcon(skSel)}</span>${t(s.n)}</b> ${s.p?`<span class="pas-badge">${t('被動')}・${t('學了就有效')}</span> `:''}<span class="dim small">${s.p?t('被動'):(s.ult?t('大招'):t('主動'))+' · '+t('冷卻 {n} 秒',{n:+(st?cdOf(skSel,st):s.cd).toFixed(1)})} · Lv ${l}/${SD.SKILL_MAX}</span>
      <p>${SD.desc(skSel,l||1,t)}</p>${HITS.includes(skSel)?`<p class="small">⚔ ${t('以基礎攻擊 {a} 計算：每發約 {n}',{a:fmt(atk()),n:fmt(Math.round(atk()*SD.val(skSel,'d',l||1)/100))})}</p>`:''}${l&&l<SD.SKILL_MAX?`<p class="dim small">${t('下一級')}：${SD.desc(skSel,l+1,t)}</p>`:''}
      <div class="mbtns"><button class="btn gold" data-sklearn ${why?'disabled':''}>⬆ ${t('升級')}</button>${why?`<span class="dim small">${t(why,{n:SD.ROW_PTS[s.row]})}</span>`:''}</div>
      ${!s.p&&l?(A.bar.includes(skSel)?`<div class="ab-barin">✔ ${t('在技能槽第 {n} 格',{n:A.bar.indexOf(skSel)+1})} <button class="btn sm" data-skout>${t('拿下來')}</button></div>`
        :`<div class="ab-barin"><button class="btn gold" data-skput>＋ ${t('放入技能槽')}</button>${A.bar.includes(null)?'':`<span class="dim small">${t('技能槽滿了，點一格換掉：')}</span>${A.bar.map((id,i)=>`<button class="btn sm" data-skrep="${i}">${i+1} ${SD.SKILLS[id]?.icon||''}</button>`).join('')}`}</div>`):''}</div>
    <div class="ab-th"><b>🎛 ${t('技能列（主動技能放上去才會用，照順序自動施放）')}</b></div>
    <div class="ab-bar6 in">${A.bar.map((id,i)=>{const x=id&&SD.SKILLS[id];const off=x&&!SD.on(A,x.tree);return `<button class="ab-sk ${x?'':'empty'} ${off?'off':''}" data-skslot="${i}" title="${x?t(x.n)+(off?' · '+t('體系關閉中'):''):''}">${x?skillIcon(id):'＋'}<small>${i+1}</small>${off?'<em>💤</em>':''}</button>`;}).join('')}</div>
    <p class="dim small">${t('把學會的主動技能拖進格子就是裝備；格子拖到格子是交換，拖到空白處就是拿掉。沒開啟的體系也可以先加點，開啟後才會生效。')}</p>
    <p class="dim small">${!s.p&&l?t('點技能列的格子：把「{n}」放進去；點已經有技能的格子就拿下來。',{n:t(s.n)}):t('先選一招學過的主動技能，再點技能列的格子放進去。')}</p>
    <div class="ab-th"><b>💾 ${t('技能組合')}</b><button class="btn sm gold" data-skpsave ${A.presets.length>=PRESET_MAX?'disabled':''}>＋ ${t('紀錄當下組合')}</button></div>
    <div class="ab-pres">${A.presets.length?A.presets.map((p,i)=>`<div class="ab-pre"><div><b>${esc(p.name||'?')}</b><small>${(p.trees||[]).map(x=>SD.TREES.find(y=>y.id===x)?.icon||'').join('')} · ${t('{n} 點',{n:ptsOf(p.skills)})} · ${(p.bar||[]).map(id=>SD.SKILLS[id]?.icon||'').join('')}</small></div>
      <button class="btn sm gold" data-skpload="${i}">${t('套用')}</button><button class="btn sm" data-skpover="${i}">${t('覆蓋')}</button><button class="btn sm" data-skpdel="${i}">✕</button></div>`).join('')
      :`<p class="dim small">${t('把現在的技能點、開啟的體系、技能槽存起來，之後一鍵切換（最多 {n} 組）。',{n:PRESET_MAX})}</p>`}</div>
    <div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div></div>`);
  const box=document.querySelector('.ab-skill'),again=()=>{pruneDrones();G.game.save();skills(tab);if(on)drawBar();};
  const put=i=>{const j=A.bar.indexOf(skSel);if(j>=0)A.bar[j]=null;A.bar[i]=skSel;G.UI.toast(t('「{n}」放進技能槽第 {i} 格',{n:t(SD.SKILLS[skSel].n),i:i+1}));again();};
  box.querySelector('[data-skput]')?.addEventListener('click',()=>{const i=A.bar.indexOf(null);if(i<0)return G.UI.toast(t('技能槽 6 格都滿了：點一格換掉'));put(i);});
  box.querySelectorAll('[data-skrep]').forEach(b=>b.onclick=()=>put(+b.dataset.skrep));
  box.querySelector('[data-skout]')?.addEventListener('click',()=>{const i=A.bar.indexOf(skSel);if(i>=0)A.bar[i]=null;again();});
  const snap=name=>({name,skills:{...A.skills},trees:[...A.treesOn],bar:[...A.bar]});
  box.querySelector('[data-skpsave]').onclick=e=>{if(A.presets.length>=PRESET_MAX)return;const name=G.UI.prompt(t('幫這組技能取個名字'),t('組合 {n}',{n:A.presets.length+1}),e.currentTarget);if(name==null)return;
    A.presets.push(snap(name.trim().slice(0,20)||t('組合 {n}',{n:A.presets.length+1})));G.UI.toast(t('技能組合存好了'));again();};
  box.querySelectorAll('[data-skpload]').forEach(b=>b.onclick=()=>{const p=A.presets[+b.dataset.skpload];if(!p)return;
    const sk={};for(const [id,v] of Object.entries(p.skills||{}))if(SD.SKILLS[id]&&v>0)sk[id]=Math.min(SD.SKILL_MAX,v|0);
    if(ptsOf(sk)>SD.spTotal(A))return G.UI.toast(t('技能點不夠，套用不了'));
    A.skills=sk;A.treesOn=(p.trees||[]).filter(x=>SD.TREES.some(y=>y.id===x)).slice(0,SD.TREE_ON_MAX);A.bar=(p.bar||[]).slice();SD.fixBar(A);
    for(const k of Object.keys(skillCd))delete skillCd[k];G.UI.toast(t('套用了「{n}」',{n:p.name}));skSel=null;again();});
  box.querySelectorAll('[data-skpover]').forEach(b=>b.onclick=e=>{const i=+b.dataset.skpover,p=A.presets[i];if(!p||!G.UI.confirm(t('用現在的技能覆蓋「{n}」？',{n:p.name}),e.currentTarget))return;A.presets[i]=snap(p.name);G.UI.toast(t('技能組合存好了'));again();});
  box.querySelectorAll('[data-skpdel]').forEach(b=>b.onclick=e=>{const i=+b.dataset.skpdel,p=A.presets[i];if(!p||!G.UI.confirm(t('刪除「{n}」？',{n:p.name}),e.currentTarget))return;A.presets.splice(i,1);again();});
  box.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>skills(b.dataset.sk));
  box.querySelectorAll('[data-skn]').forEach(b=>b.onclick=()=>{skSel=b.dataset.skn;skills(tab);});
  box.querySelectorAll('[data-skbuy]').forEach(b=>b.onclick=()=>{const n=+b.dataset.skbuy;if(G.S.gold<n*SD.SP_PRICE)return;G.S.gold-=n*SD.SP_PRICE;A.spBought+=n;G.UI.toast(t('買了 {n} 個技能點',{n}));again();});
  box.querySelector('[data-sktog]').onclick=()=>{const r=SD.toggle(A,tab);if(r==='full')G.UI.toast(t('最多同時開啟 {n} 個體系，先關掉一個',{n:SD.TREE_ON_MAX}));again();};
  box.querySelector('[data-skreset]').onclick=e=>{if(!pts)return;if(!G.UI.confirm(t('重置「{n}」的技能點？',{n:t(tr.n)}),e.currentTarget))return;SD.resetTree(A,tab);again();};
  box.querySelector('[data-sklearn]').onclick=()=>{if(SD.learn(A,skSel))again();};
  skTab=tab;skAgain=again;
  box.querySelectorAll('[data-skslot]').forEach(b=>b.onclick=()=>{const i=+b.dataset.skslot;
    if(A.bar[i]&&(A.bar[i]===skSel||SD.SKILLS[skSel].p||!SD.lv(A,skSel))){A.bar[i]=null;again();return;}
    if(SD.SKILLS[skSel].p||!SD.lv(A,skSel))return;
    const j=A.bar.indexOf(skSel);if(j>=0)A.bar[j]=A.bar[i];A.bar[i]=skSel;again();});
}
// ── 機殼99課：潛艇性能優化（全部能力值攤開、買升級）──────────────────────────
export function upgrades(){ keepScroll('.ab-upg .ab-ulist','upg',upgradesDraw); }
function upgradesDraw(){
  A=state();const st=stats(A.equipment);
  const rows=[
    ['⚡',t('航速'),st.speed.toFixed(1)+' m/s'],['⏱',t('技能冷卻'),'-'+Math.round(st.cdr*100)+'%'],['❤',t('船體 HP'),fmt(st.hp)],
    ['🎯',t('命中'),'+'+Math.round(st.acc)+'%'],['🛡',t('防禦'),st.armor.toFixed(1)+' · '+t('減傷 {n}%',{n:Math.round(st.guard*100)})],
    ['🔧',t('航行維修'),(st.repr).toFixed(1)+'%/s'+(st.regen?' +'+st.regen.toFixed(1)+'/s':'')],['💨',t('閃避'),Math.round(st.dodge*100)+'%'],
    ['⚔',t('基礎攻擊'),fmt(st.atk)],['✴',t('爆擊率'),(st.crit*100).toFixed(1)+'%'],['💢',t('爆擊傷害'),Math.round(st.critDmg*100)+'%'],['💥',t('傷害加成'),pct(st.dmgP)],
    ['🔁',t('攻擊速度'),pct(st.aspd)],['💰',t('金幣加成'),'+'+Math.round(st.loot)+'%'],
  ];
  const show=(u,l)=>u.id==='cdr'?'-'+Math.round(u.per*l*100)+'%':u.unit==='%'?'+'+Math.round(u.per*l*1000)/10+'%':u.unit==='pt'?'+'+(u.per*l)+'%':u.unit==='r'?'+'+(u.per*l).toFixed(1)+'%/s':'+'+(u.per*l);
  G.UI.modal(`<div class="ab-upg"><h2>🚓 ${t('機殼99課・潛艇性能優化')}</h2>
    <div class="ab-stats">${rows.map(([i,n,v])=>`<div><span>${i} ${n}</span><b>${v}</b></div>`).join('')}</div>
    <p class="dim small">💰 ${fmt(G.S.gold)}　${t('每一項都有等級上限；數值會加進潛艇的能力。')}</p>
    <div class="ab-ulist">${SD.UPG.map(u=>{const l=(A.upg[u.id]||0),c=SD.upgCost(u,l),max=l>=u.max;return `<div class="ab-u"><span>${u.icon}</span><div><b>${t(u.n)}</b> <small>Lv ${l}/${u.max}</small><small>${show(u,l)}${max?'':' → '+show(u,l+1)}</small></div><button class="btn sm gold" data-abup="${u.id}" ${max||G.S.gold<c?'disabled':''}>${max?t('已滿級'):'💰 '+fmt(c)}</button></div>`;}).join('')}</div>
    <div class="mbtns"><button class="btn" data-close>${t('關閉')}</button></div></div>`);
  document.querySelectorAll('.ab-upg [data-abup]').forEach(b=>b.onclick=()=>{const u=SD.UPG.find(x=>x.id===b.dataset.abup),l=A.upg[u.id]||0,c=SD.upgCost(u,l);if(l>=u.max||G.S.gold<c)return;
    const before=stats(A.equipment).hp,ratio=A.hp/before;G.S.gold-=c;A.upg[u.id]=l+1;A.hp=Math.round(ratio*stats(A.equipment).hp);G.game.save();upgrades();(on&&updateHud());});
}
document.addEventListener('click',e=>{ const b=e.target.closest('[data-abx]');if(!b)return;G.UI.closeModal();if(b.dataset.abx==='ctAgain'){const cb=ct&&ct.cb;cthulhu(cb||{});return;}if(b.dataset.abx==='ctExit'){on=true;stop();G.UI.toast(t('撤退回湖邊'));return;}if(b.dataset.abx==='exit'){G.AD.stop();G.UI.toast(t('回到了新鸚鵡螺號'));}else if(b.dataset.abx==='again'){on=false;startMenu();} });

export function maxSkills(){ // 第 117 輪：密碼 7788（測試用）：鸚鵡螺技能全部點滿，機殼99課的能力值升級全部歸零
  A=state();for(const id of Object.keys(SD.SKILLS))A.skills[id]=SD.SKILL_MAX;
  const need=ptsOf(A.skills);if(SD.spTotal(A)<need)A.spBought+=need-SD.spTotal(A);
  A.upg={};A.hp=Math.min(A.hp,stats(A.equipment).hp);G.game.save();if(on){drawBar();updateHud();}
}
export const _debug=()=>({ct:()=>ct,ctCast:k=>ctCast(k),A,B,monsters,drones,skillCd,boss:()=>spawnBoss(),butcher:()=>spawnButcher(),carrier:()=>spawnCarrier(),queueBig:k=>queueBig(k),run:()=>run,pirates:()=>spawnPirates(),wave:()=>spawnWave(),setBossT:v=>{bossT=v;},cast:id=>cast(id,true),stats:()=>stats(A.equipment),lock:v=>{if(v!==undefined)lock=v;return lock;},train:()=>train,focus:()=>focus,fx:()=>missileFx,hit:(m,b,src,o)=>hit(m,b,src,o),mods:()=>mods,hurt:(v,r)=>hurtShip(v,stats(A.equipment),null,r),hurtDrone:(d,v)=>hurtDrone(d,v,true),addFx:(m,k,t,v)=>addFx(m,k,t,v),silent:s=>silent(s),flareHit:m=>flareHit(m),efire:m=>enemyFire(m,m.group.position.clone().add(new T.Vector3(0,1.5,0)),1,'#f00',3),proj:()=>projectiles.filter(x=>x.owner).length,kill:m=>damageEnemy(m,1e12,false,'','t'),chains:()=>chains.map(c=>[c.m.name,c.line.material.color.getHexString(),+(c.m.fx.hook?.t||0).toFixed(1)])}); // 測試用
