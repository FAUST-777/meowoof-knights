import { createMissiles } from './missiles.js';
import { avatarDefaults, fields as avatarFields, factions, nameLimit, normalizeCaptain, paintAvatar, paintFullCaptain } from './captain.js';
import { parts } from './catalog.js';
import { art } from './monster-art.js';
import { buildShip, mountCounts, sample, starters, weaponLoadout } from './ship.js';
import { createWorld, radarRange } from './world.js';
import { languages, partName, translate } from './locale.js';

const T=THREE;
const $=id=>document.getElementById(id);
const SAVE='meowoof-abyss.save.v1', PREF='meowoof-abyss.preferences.v1';
// 貓狗騎士的深淵下潛：從新鸚鵡螺號的黃昏卿打開（iframe，?embed=1&name=騎士名字&lang=語言）
const Q=new URLSearchParams(location.search), EMBED=Q.has('embed');
const slots=Object.keys(sample);
const getLocal=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
const putLocal=(key,data)=>{try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const prefs=getLocal(PREF)||{};
const settings=window.G.settings={
  lang:languages.includes(prefs.lang)?prefs.lang:({'zh-TW':'zh-Hant','zh-Hant':'zh-Hant','zh-CN':'zh-CN',en:'en',ja:'ja',ko:'ko'})[Q.get('lang')]||'zh-Hant',
  bgmOn:prefs.bgmOn!==false,
  bgmVol:Number.isFinite(prefs.bgmVol)?clamp(prefs.bgmVol,0,100):38,
};
const t=(key,values)=>translate(key,settings.lang,values);
const credit=new Map(slots.flatMap(slot=>sample[slot].map((id,i)=>[id,i===0?0:Math.min(590,140+Math.round(parts[id].cost/110)+i*65)])));
const links={
  water:'https://maldives-before-i-die.vercel.app',
  freight:'https://star-freight-game.vercel.app',
  sky:'https://sky-rift-idle.vercel.app',
  pets:'https://meowoof-shop-2.vercel.app',
  zombie:'https://zombie-king.vercel.app',
  knights:'https://github.com/FAUST-777/meowoof-knights',
};
const bodyColors=['#3f5f5c','#2f4a4f','#4a5560','#28304a','#3a2346','#5a3a3a','#2b2b2b','#6b6f5a','#c8ccd8','#4a2a22','#b8932a','#6f9ea8','#7a7f8c','#c86a9e','#2a5a8a','#8a2a2a'];
const neonColors=['#ff4d5a','#2fe6ff','#ff4fd8','#ff9a3c','#ffd23f','#7cff4f','#b57bff','#ffffff'];
const paintFields={hull:'paintBody',bridge:'bridge',bow:'bow',engine:'engine',cargo:'cargo',wpn:'paintWeapons',main:'main',gun:'gun',missile:'missile',glow:'glow',flame:'flame',lights:'lights',glass:'glass'};
const finishes={ '':'original',metal:'metal',matte:'matte' };
function validLook(value){
  const look={};
  for(const key of Object.keys(paintFields))if(typeof value?.[key]==='string'&&/^#[0-9a-f]{6}$/i.test(value[key]))look[key]=value[key].toLowerCase();
  if(value?.finish==='metal'||value?.finish==='matte')look.finish=value.finish;
  return look;
}
const weaponSlots=Object.keys(mountCounts);
const missileId=id=>({s_bio:'s_swarm',s_drill:'s_spiral',s_chick:'s_spiral'})[id]||id;
const allLoadouts=equipment=>Object.fromEntries(weaponSlots.map(slot=>[slot,weaponLoadout(equipment,slot).map(id=>slot==='missile'?missileId(id):id)]));
const fresh=()=>({version:1,look:{},captain:null,credits:1800,hp:parts[starters.hull].hp,equipment:{...starters,...allLoadouts(starters)},owned:Object.values(starters),x:0,z:10,yaw:0});
function validSave(value) {
  if(value?.version!==1||!Number.isSafeInteger(value.credits)||value.credits<0||!Array.isArray(value.owned)) return null;
  if(!value.equipment) return null;
  const loadouts=allLoadouts(value.equipment);
  const owned=value.owned.map(missileId);
  const ownedPart=(slot,id)=>sample[slot].includes(id)&&(owned.includes(id)||id===starters[slot]);
  if(!weaponSlots.every(slot=>loadouts[slot].length===mountCounts[slot]&&loadouts[slot].every(id=>ownedPart(slot,id)))) return null;
  if(!slots.every(slot=>mountCounts[slot]||ownedPart(slot,value.equipment[slot]))) return null;
  if(![value.x,value.z,value.yaw,value.hp].every(Number.isFinite)||Math.abs(value.x)>1e9||Math.abs(value.z)>1e9) return null;
  const {equipment,credits,x,z,yaw}=value;
  return {version:1,look:validLook(value.look),captain:normalizeCaptain(value.captain),equipment:{...equipment,...loadouts},credits,x,z,yaw:yaw%(2*Math.PI),
    hp:clamp(value.hp,1,parts[equipment.hull].hp),owned:[...new Set([...Object.values(starters),...owned.filter(id=>credit.has(id))])]};
}
let state=validSave(getLocal(SAVE))||fresh();
if(EMBED&&!state.captain)state.captain=normalizeCaptain({name:(Q.get('name')||'騎士').slice(0,20),avatar:{},faction:''});
let renderer, ship, scene, camera, world, missileFx, ashore=null, character=null, focus=null, destination=null, preview=false, previewPart=null, selected='hull', selectedMount=0;
let angle=0.86, elevation=0.45, zoom=47, elapsed=0, toastTimer, uiTimer=0, targetTimer=0;
let pointer=null;
const keys=new Set(), origin=new T.Vector3(), ray=new T.Raycaster(), flightPlane=new T.Plane(new T.Vector3(0,1,0),0);
const projectiles=[], monsters=[], damageLabels=[];
const cooldown=Object.fromEntries(weaponSlots.map(slot=>[slot,Array(mountCounts[slot]).fill(0)]));
const mapCenter=new T.Vector3();
const radar=$('radar'), radarCtx=radar.getContext('2d'), view=$('view');
const hangar=$('hangar-dialog'), preferences=$('settings-dialog');
const captainDialog=$('captain-dialog');
let captainDraft;
const factionLabel=id=>id?t('faction'+id[0].toUpperCase()+id.slice(1)):t('independent');
function updateCaptain(){
  const captain=state.captain;
  $('captain-profile').hidden=!captain;
  if(!captain)return;
  $('captain-name').textContent=captain.name;
  $('captain-profile').setAttribute('aria-label',t('captainEdit')+' · '+captain.name+' · '+factionLabel(captain.faction));
  paintAvatar($('captain-icon'),captain.avatar);
  const emblem=$('captain-faction');
  emblem.hidden=!captain.faction;
  if(captain.faction)emblem.src='assets/logo/'+captain.faction+'.png';
}
function drawCaptainControls(){
  const fields={...avatarFields,eyes:null,background:null};
  $('captain-fields').replaceChildren(...Object.entries(fields).map(([key,choices])=>{
    const label=document.createElement('label'),title=document.createElement('span');
    const control=document.createElement(choices?'select':'input');
    title.textContent=t(key);
    control.id='avatar-'+key;
    if(choices)choices.forEach((option,index)=>control.add(new Option(t(option),index)));
    else control.type='color';
    control.value=captainDraft.avatar[key];
    control.oninput=()=>{
      captainDraft.avatar[key]=choices?Number(control.value):control.value;
      paintAvatar($('captain-preview'),captainDraft.avatar);
    };
    label.append(title,control);
    return label;
  }));
  const factionOptions=$('faction-options');
  factionOptions.replaceChildren(...['',...Object.keys(factions)].map(id=>{
    const button=document.createElement('button');
    button.type='button';button.dataset.faction=id;
    button.setAttribute('aria-pressed',String(captainDraft.faction===id));
    if(id){
      const emblem=document.createElement('img');
      emblem.src='assets/logo/'+id+'.png';emblem.alt='';
      button.append(emblem);
    }
    button.append(factionLabel(id));
    button.onclick=()=>{
      captainDraft.faction=id;
      for(const option of factionOptions.children)option.setAttribute('aria-pressed',String(option.dataset.faction===id));
    };
    return button;
  }));
  paintAvatar($('captain-preview'),captainDraft.avatar);
}
function openCaptain(){
  if(captainDialog.open)return;
  stop();
  if(hangar.open)hangar.close();
  const current=state.captain;
  captainDraft={faction:current?.faction||'',avatar:{...avatarDefaults,...current?.avatar}};
  const title=$('captain-title');
  title.dataset.t=current?'captainEdit':'captainSetup';title.textContent=t(title.dataset.t);
  $('captain-cancel').hidden=!current;
  composingName=false;
  const input=$('captain-input');input.value=current?.name||'';input.setCustomValidity('');
  drawCaptainControls();captainDialog.showModal();input.focus();
}
const monsterTextures=new Map();
const loader=new T.TextureLoader();
let composingName=false;
function nearbyIsland(){
  return world?.islands.filter(i=>Math.hypot(i.x-state.x,i.z-state.z)<=i.r+9)
    .sort((a,b)=>Math.hypot(a.x-state.x,a.z-state.z)-a.r-(Math.hypot(b.x-state.x,b.z-state.z)-b.r))[0];
}
function leaveIsland(){
  ashore=null;
  if(!character)return;
  scene.remove(character);character.material.map.dispose();character.material.dispose();character=null;
}
function dock(){
  if(ashore){stop();leaveIsland();return;}
  const island=nearbyIsland();
  if(!island||!state.captain)return;
  stop();
  const dx=state.x-island.x,dz=state.z-island.z,d=Math.hypot(dx,dz)||1;
  ashore={island,x:island.x+dx/d*island.r*.69,z:island.z+dz/d*island.r*.69};
  for(const shot of projectiles)scene.remove(shot.mesh);
  projectiles.length=0;missileFx?.clear();focus=null;
  const canvas=document.createElement('canvas');
  paintFullCaptain(canvas,state.captain.avatar);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;
  character=new T.Sprite(new T.SpriteMaterial({map:texture,alphaTest:.28,toneMapped:false}));
  character.scale.set(3.2,4.96,1);character.center.set(.5,.04);
  character.position.set(ashore.x,island.y+.32,ashore.z);scene.add(character);
}
const materials=new Map();
const shotGeo=new T.SphereGeometry(1,7,5);
const format=n=>Math.floor(n).toLocaleString(settings.lang);
function announce(key,values){
  const out=$('toast'); out.textContent=t(key,values); out.hidden=false;
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>out.hidden=true,2700);
}
function setupLocale(){
  document.documentElement.lang=settings.lang; document.title=t('title');
  for(const el of document.querySelectorAll('[data-t]')) el.textContent=t(el.dataset.t);
  for(const el of document.querySelectorAll('[data-aria]')) el.setAttribute('aria-label',t(el.dataset.aria));
  view.setAttribute('aria-label',t('sector'));
  $('games').replaceChildren(...Object.entries(links).map(([name,href])=>{
    const li=document.createElement('li'), link=document.createElement('a');
    link.href=href; link.target='_blank'; link.rel='noopener noreferrer'; link.textContent=t(name); li.append(link);
    return li;
  }));
  $('lang').value=settings.lang;$('captain-language').value=settings.lang; $('bgm').checked=settings.bgmOn;
  $('volume').value=settings.bgmVol; $('volume-out').value=settings.bgmVol+'%';
  redrawHangar(); updateHud();updateCaptain();
  if(captainDialog.open)drawCaptainControls();
}
function drawPaint(){
  const panel=$('paint-options');
  function set(key,value){
    state.look=validLook({...state.look,[key]:value});
    rebuildShip();drawPaint();
  }
  const row=(key,label)=>{
    const el=document.createElement('div'),title=document.createElement('label');
    el.className='paint-row';title.textContent=t(label);title.htmlFor='paint-'+key;el.append(title);
    return el;
  };
  const colors=Object.entries(paintFields).map(([key,label],index)=>{
    const el=row(key,label),input=document.createElement('input'),reset=document.createElement('button'),swatches=document.createElement('div');
    const palette=index<9?bodyColors:neonColors;
    input.id='paint-'+key;input.type='color';input.value=state.look[key]||palette[0];
    input.onchange=()=>set(key,input.value);
    reset.textContent=t('original');reset.onclick=()=>set(key,'');
    swatches.className='paint-swatches';
    for(const color of palette){
      const swatch=document.createElement('button');
      swatch.style.backgroundColor=color;swatch.title=color;
      swatch.setAttribute('aria-label',t(label)+' '+color);
      swatch.setAttribute('aria-pressed',String(state.look[key]===color));
      swatch.onclick=()=>set(key,color);swatches.append(swatch);
    }
    el.append(input,reset,swatches);return el;
  });
  const selects=Object.entries({finish:finishes}).map(([key,choices])=>{
    const el=row(key,key),input=document.createElement('select');
    input.id='paint-'+key;
    for(const [value,label] of Object.entries(choices))input.add(new Option(t(label),value));
    input.value=state.look[key]??'';
    input.onchange=()=>set(key,input.value);
    el.append(input);return el;
  });
  panel.replaceChildren(...colors,...selects);
}
function redrawHangar(){
  $('slots').replaceChildren(...[...slots,'paint'].map(slot=>{
    const button=document.createElement('button'); button.dataset.slot=slot;
    button.textContent=t(slot); button.setAttribute('aria-pressed',String(selected===slot));
    button.onclick=()=>{selected=slot;selectedMount=0;previewPart=null;rebuildShip();redrawHangar();};
    return button;
  }));
  const mountList=$('weapon-mounts');
  const paint=selected==='paint';
  $('parts').hidden=paint;$('paint-options').hidden=!paint;
  $('hangar-credits').textContent=format(state.credits);
  if(paint){mountList.hidden=true;drawPaint();return;}
  mountList.hidden=!mountCounts[selected];
  if(!mountList.hidden) mountList.replaceChildren(...Array.from({length:mountCounts[selected]},(_,index)=>{
    const button=document.createElement('button');
    button.textContent=t('mount',{n:index+1});button.dataset.mount=index;
    button.setAttribute('aria-pressed',String(index===selectedMount));
    button.onclick=()=>{selectedMount=index;previewPart=null;rebuildShip();redrawHangar();};
    return button;
  }));
  const equippedId=mountCounts[selected]?state.equipment[selected][selectedMount]:state.equipment[selected];
  $('parts').replaceChildren(...sample[selected].map(id=>{
    const part=parts[id], price=credit.get(id), equipped=equippedId===id, owned=state.owned.includes(id);
    const row=document.createElement('article'), img=document.createElement('img'), texts=document.createElement('div');
    const name=document.createElement('strong'), detail=document.createElement('small'), button=document.createElement('button');
    const actions=document.createElement('div'), inspect=document.createElement('button');
    actions.className='part-actions';
    inspect.textContent=t('inspect');inspect.setAttribute('aria-pressed',String(previewPart?.id===id));
    inspect.onclick=()=>{
      previewPart=previewPart?.id===id?null:{slot:selected,id,mount:selectedMount};
      rebuildShip();redrawHangar();
    };
    row.className='part'; img.src=selected==='missile'?(id==='s_swarm'?'assets/missile.png':'assets/carrier.png'):'assets/ship/'+(part.craft&&part.as||id)+'.webp'; img.alt='';
    name.textContent=partName(id,settings.lang); detail.textContent=owned?'':('◆ '+format(price));
    texts.append(name,detail); button.textContent=t(equipped?'equipped':owned?'equip':'buy');
    button.dataset.part=id; button.disabled=equipped||(!owned&&state.credits<price);
    button.onclick=()=>equip(selected,id); actions.append(inspect,button); row.append(img,texts,actions);
    return row;
  }));
  $('hangar-credits').textContent=format(state.credits);
}
function equip(slot,id){
  if(!sample[slot]?.includes(id)||(mountCounts[slot]?state.equipment[slot][selectedMount]:state.equipment[slot])===id) return;
  if(!state.owned.includes(id)){
    const price=credit.get(id);
    if(state.credits<price) return;
    state.credits-=price; state.owned.push(id);
  }
  const ratio=state.hp/parts[state.equipment.hull].hp;
  if(mountCounts[slot]) state.equipment[slot][selectedMount]=id;
  else state.equipment[slot]=id;
  previewPart=null;
  if(slot==='hull') state.hp=clamp(Math.round(ratio*parts[id].hp),1,parts[id].hp);
  rebuildShip(); redrawHangar(); updateHud(); announce('paid');
}
function updateHud(){
  const button=$('dock');
  button.hidden=!ashore&&!nearbyIsland();
  button.textContent=t(ashore?'board':'land');
  const max=parts[state.equipment.hull].hp;
  $('hpText').textContent=Math.ceil(state.hp)+' / '+max;
  $('hp').max=max; $('hp').value=state.hp; $('credits').textContent=format(state.credits);
  const active=focus&&focus.hp>0;
  $('target').hidden=!active;
  if(active){
    $('target-name').textContent=t(focus.id)+' · '+Math.ceil(focus.hp)+' / '+focus.max;
    $('target-hp').max=focus.max; $('target-hp').value=focus.hp;
  }
}
function rebuildShip(){
  if(!scene) return;
  if(ship){scene.remove(ship.model);ship.disposePaint();}
  const equipment={...state.equipment,...allLoadouts(state.equipment)};
  if(previewPart&&mountCounts[previewPart.slot]) equipment[previewPart.slot][previewPart.mount]=previewPart.id;
  else if(previewPart) equipment[previewPart.slot]=previewPart.id;
  ship=buildShip(equipment,state.look);
  scene.add(ship.model);
  syncShip(0,0);
}
function syncShip(moving,sway){
  ship.model.position.set(state.x,Math.sin(elapsed*2.1)*0.17,state.z);
  ship.model.rotation.set(0,state.yaw,Math.sin(elapsed*1.13)*0.016+sway*0.07);
  for(const [i,jet] of ship.jets.entries()) jet.scale.y=0.83+moving*0.7+Math.sin(elapsed*13+i*1.4)*0.13;
}
function stop(){ destination=null;keys.clear(); }
function resetField(){
  focus=null;
  for(const shot of projectiles) scene?.remove(shot.mesh);
  projectiles.length=0;missileFx?.clear();
  for(const label of damageLabels)label.node.remove();
  damageLabels.length=0;
  for(const m of monsters){m.hp=m.max;m.group.visible=true;m.group.position.set(m.homeX,0,m.homeZ);m.attack=1;}
  for(const slot of weaponSlots)cooldown[slot].fill(0);
}
function applySave(value){
  stop();leaveIsland();previewPart=null;state=value;resetField();rebuildShip();
  mapCenter.set(state.x,0,state.z);
  updateHud(); redrawHangar();updateCaptain();
  if(!state.captain)openCaptain();
}
function rescue(message='rescued'){
  stop();leaveIsland();resetField();
  state.x=0;state.z=10;state.yaw=0;state.hp=parts[state.equipment.hull].hp;
  mapCenter.set(0,0,10);
  updateHud(); announce(message);
}
function save(){
  announce(putLocal(SAVE,state)?'saved':'saveError');
}
function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='3d-airship-save.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function loadValue(value){
  const next=validSave(value);
  if(!next){announce('invalid');return;}
  applySave(next); announce('loaded');
}
function bindUI(){
  $('captain-language').replaceChildren(...Array.from($('lang').options,option=>option.cloneNode(true)));
  $('captain-language').onchange=e=>{$('lang').value=e.target.value;$('lang').dispatchEvent(new Event('change'));};
  $('captain-profile').onclick=openCaptain;
  $('captain-cancel').onclick=()=>captainDialog.close();
  const captainInput=$('captain-input');
  captainInput.addEventListener('compositionstart',()=>{composingName=true;});
  captainInput.addEventListener('compositionend',()=>{composingName=false;captainInput.setCustomValidity('');});
  captainInput.oninput=()=>captainInput.setCustomValidity('');
  $('dock').onclick=dock;
  captainDialog.addEventListener('cancel',e=>{if(!state.captain)e.preventDefault();});
  $('captain-form').onsubmit=e=>e.preventDefault();
  $('captain-confirm').onclick=()=>{
    if(composingName)return;
    const input=$('captain-input');
    if(Array.from(input.value.trim()).length>nameLimit){input.setCustomValidity(t('nameTooLong'));input.reportValidity();return;}
    const captain=normalizeCaptain({...captainDraft,name:input.value});
    if(!captain){input.setCustomValidity(t('captainName'));input.reportValidity();return;}
    const saved=validSave(getLocal(SAVE));
    state.captain=captain;
    if(character){
      const texture=character.material.map;paintFullCaptain(texture.image,captain.avatar);texture.needsUpdate=true;
    }
    if(!putLocal(SAVE,saved?{...saved,captain}:state))announce('saveError');
    updateCaptain();captainDialog.close();
  };
  $('hangar').onclick=()=>{if(hangar.open){hangar.close();return;}stop();angle=state.yaw+2.31;elevation=Math.PI/4;redrawHangar();hangar.show();$('rotate').focus();};
  $('settings').onclick=()=>{if(hangar.open)hangar.close();stop();preferences.showModal();};
  $('stop').onclick=stop;
  document.querySelectorAll('.drawer .close').forEach(el=>el.onclick=()=>el.closest('dialog').close());
  hangar.addEventListener('close',()=>{preview=false;previewPart=null;rebuildShip();$('rotate').setAttribute('aria-pressed','false');});
  $('rotate').onclick=()=>{preview=!preview;$('rotate').setAttribute('aria-pressed',String(preview));};
  $('lang').onchange=e=>{settings.lang=e.target.value;putLocal(PREF,settings);setupLocale();};
  $('volume').oninput=e=>{settings.bgmVol=Number(e.target.value);$('volume-out').value=settings.bgmVol+'%';putLocal(PREF,settings);G.BGM.update();};
  $('bgm').onchange=e=>{settings.bgmOn=e.target.checked;putLocal(PREF,settings);G.BGM.update();};
  $('save').onclick=save;
  $('load').onclick=()=>loadValue(getLocal(SAVE));
  $('export').onclick=download;
  $('import').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file) return;
    try{loadValue(JSON.parse(await file.text()));}catch{announce('invalid');}
  };
  $('rescue').onclick=()=>{rescue();preferences.close();};
  $('reset').onclick=()=>{
    if(!confirm(t('confirm')))return;
    try{localStorage.removeItem(SAVE);}catch{announce('saveError');return;}
    applySave(fresh());preferences.close();
  };
  $('hangar').setAttribute('aria-controls','hangar-dialog');
  $('settings').setAttribute('aria-controls','settings-dialog');
  $('rotate').setAttribute('aria-pressed','false');
}
function mapPoint(x,z) {
  const scale=radar.height/(radarRange*2);
  return [radar.width/2+(x-state.x)*scale,radar.height/2+(z-state.z)*scale];
}
function drawRadar(){
  const {width:w,height:h}=radar, cx=radarCtx;
  cx.clearRect(0,0,w,h);cx.strokeStyle='#78a6ac27';cx.lineWidth=1;
  for(const r of [17,35,52,65]){
    cx.beginPath();cx.arc(w/2,h/2,r,0,Math.PI*2);cx.stroke();
  }
  for(const i of world.islands){
    cx.fillStyle='#729777';cx.beginPath();cx.arc(...mapPoint(i.x,i.z),i.r*h/(radarRange*2),0,Math.PI*2);cx.fill();
  }
  if(destination){
    const [x,z]=mapPoint(destination.x,destination.z);
    cx.strokeStyle='#8df3ce';cx.strokeRect(x-2,z-2,4,4);
  }
  for(const m of monsters){
    if(m.hp<=0)continue;
    cx.fillStyle=m===focus?'#ffdd80':'#e78769';
    cx.beginPath();cx.arc(...mapPoint(m.group.position.x,m.group.position.z),m===focus?3:2,0,Math.PI*2);cx.fill();
  }
  cx.save();cx.translate(...mapPoint(state.x,state.z));cx.rotate(-state.yaw);
  cx.fillStyle='#baf9f2';cx.beginPath();cx.moveTo(0,-5);cx.lineTo(3.5,4);cx.lineTo(0,2);cx.lineTo(-3.5,4);cx.closePath();cx.fill();cx.restore();
}
function blocked(x,z){
  return world.islands.some(i=>Math.hypot(x-i.x,z-i.z)<i.r*0.93+1.4);
}
function travel(x,z){
  destination={x,z};
  keys.clear();
}
function controls(){
  const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  addEventListener('keydown',event=>{
    if(event.isComposing||event.keyCode===229)return;
    if(event.code==='Escape'&&hangar.open)hangar.close();
    if(captainDialog.open||preferences.open||hangar.open||/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(event.target.tagName)||!movement.includes(event.code))return;
    event.preventDefault();destination=null;keys.add(event.code);
  });
  addEventListener('keyup',event=>keys.delete(event.code));
  addEventListener('blur',()=>keys.clear());
  radar.addEventListener('click',event=>{
    if(hangar.open||ashore)return;
    const rect=radar.getBoundingClientRect(), scale=radar.height/(radarRange*2);
    travel(state.x+((event.clientX-rect.left)*radar.width/rect.width-radar.width/2)/scale,state.z+((event.clientY-rect.top)*radar.height/rect.height-radar.height/2)/scale);
  });
  view.onpointerdown=event=>{
    if(!event.isPrimary||event.button!==0)return;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:false};
    view.setPointerCapture(event.pointerId);view.focus();
  };
  view.onpointermove=event=>{
    if(!pointer||pointer.id!==event.pointerId)return;
    if(Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>6) pointer.moved=true;
    if(pointer.moved){
      angle-= (event.clientX-pointer.lastX)*0.008;
      elevation=clamp(elevation+(event.clientY-pointer.lastY)*0.005,0.16,1.18);
    }
    pointer.lastX=event.clientX;pointer.lastY=event.clientY;
  };
  view.onpointerup=event=>{
    if(!pointer||pointer.id!==event.pointerId)return;
    const moved=pointer.moved;pointer=null;
    if(moved||hangar.open)return;
    const rect=view.getBoundingClientRect(), x=(event.clientX-rect.left)/rect.width*2-1, y=1-(event.clientY-rect.top)/rect.height*2;
    ray.setFromCamera(new T.Vector2(x,y),camera);
    if(ashore){
      const plane=new T.Plane(new T.Vector3(0,1,0),-ashore.island.y);
      if(ray.ray.intersectPlane(plane,origin))travel(origin.x,origin.z);
      return;
    }
    const hit=ray.intersectObjects(monsters.filter(m=>m.hp>0).map(m=>m.sprite))[0];
    if(hit){
      focus=hit.object.userData.monster;
      const pos=focus.group.position;
      travel(pos.x+(state.x-pos.x)*0.45,pos.z+(state.z-pos.z)*0.45);
    }else if(ray.ray.intersectPlane(flightPlane,origin))travel(origin.x,origin.z);
  };
  view.onpointercancel=()=>{pointer=null;};
  view.addEventListener('wheel',event=>{
    event.preventDefault();zoom=clamp(zoom+Math.sign(event.deltaY)*4,16,78);
  },{passive:false});
}
function move(dt){
  let dx=0,dz=0;
  if(keys.size){
    const hz=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
    const hx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    dx=hx*Math.cos(angle)-hz*Math.sin(angle);dz=-hx*Math.sin(angle)-hz*Math.cos(angle);
  }else if(destination){dx=destination.x-(ashore?.x??state.x);dz=destination.z-(ashore?.z??state.z);}
  const d=Math.hypot(dx,dz);
  if(d<(destination?1.1:0.01)){if(destination)destination=null;syncShip(0,0);return;}
  if(ashore){
    const step=Math.min(4.8*dt,d),x=ashore.x+dx/d*step,z=ashore.z+dz/d*step;
    const i=ashore.island;
    if(Math.hypot(x-i.x,z-i.z)>i.r*.79){destination=null;return;}
    ashore.x=x;ashore.z=z;character.position.set(x,i.y+.29+Math.abs(Math.sin(elapsed*13))*.12,z);
    return;
  }
  const max=1.2+parts[state.equipment.engine].thrust*0.06;
  const speed=(9+max)*parts[state.equipment.hull].spd;
  const step=Math.min(speed*dt,destination?d:Infinity), x=state.x+dx/d*step,z=state.z+dz/d*step;
  const desired=Math.atan2(-dx,-dz), delta=Math.atan2(Math.sin(desired-state.yaw),Math.cos(desired-state.yaw));
  state.yaw+=clamp(delta,-dt*3.2,dt*3.2);
  let moving=0;
  if(!blocked(x,state.z)){state.x=x;moving=1;}
  if(!blocked(state.x,z)){state.z=z;moving=1;}
  if(!moving) destination=null;
  syncShip(moving,clamp(delta,-0.55,0.55));
}
function spawnEnemy([id,x,z,hp,reward,damage],sector){
  if(!monsterTextures.has(id)){
    const texture=loader.load('assets/'+id+'.png');texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.NearestFilter;texture.minFilter=T.NearestFilter;texture.generateMipmaps=false;
    monsterTextures.set(id,texture);
  }
  const texture=monsterTextures.get(id).clone();
  texture.repeat.set(1/4,1);
  const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,alphaTest:0.24}));
  const {w,h}=art[id], scale=id==='serpent'?2.75:id==='squid'?2.25:1.85;
  sprite.position.y=h*scale*0.33;sprite.scale.set(w*scale,h*scale,1);
  const group=new T.Group();group.position.set(x,0,z);group.add(sprite);scene.add(group);
  const enemy={id,hp,max:hp,reward,damage,group,sprite,homeX:x,homeZ:z,texture,respawn:0,attack:1,sector};
  sprite.userData.monster=enemy;monsters.push(enemy);
}
function despawnSector(key){
  for(let i=monsters.length-1;i>=0;i--){
    const m=monsters[i];
    if(m.sector!==key)continue;
    if(focus===m)focus=null;
    m.hp=0;scene.remove(m.group);m.sprite.material.dispose();m.texture.dispose();monsters.splice(i,1);
  }
}
function shot(from,target,slot,damage,color,enemyShot=false){
  if(!materials.has(color))materials.set(color,new T.MeshBasicMaterial({color}));
  const object=new T.Mesh(shotGeo,materials.get(color));
  object.scale.setScalar(slot==='main'?0.33:enemyShot?0.38:0.2);
  object.position.copy(from);scene.add(object);
  projectiles.push({mesh:object,target,damage,enemyShot,age:0,speed:enemyShot?19:slot==='main'?65:75});
}
function floatDamage(amount,point,player){
  if(amount<=0)return;
  const node=document.createElement('span');
  node.className=player?'damage-number player':'damage-number';
  node.textContent='−'+Number(amount.toFixed(1)).toLocaleString(settings.lang);
  $('damage-layer').append(node);
  damageLabels.push({node,point:point.clone(),age:0,spread:(damageLabels.length%5-2)*9});
}
function updateDamageLabels(dt){
  const p=new T.Vector3(),width=view.clientWidth,height=view.clientHeight;
  for(let i=damageLabels.length-1;i>=0;i--){
    const label=damageLabels[i];label.age+=dt;
    if(label.age>=.85){label.node.remove();damageLabels.splice(i,1);continue;}
    p.copy(label.point).project(camera);
    label.node.hidden=p.z< -1||p.z>1||Math.abs(p.x)>1.13||Math.abs(p.y)>1.13;
    label.node.style.transform='translate('+((p.x+1)*width/2+label.spread)+'px,'+((1-p.y)*height/2-label.age*39)+'px) translate(-50%,-50%)';
    label.node.style.opacity=String(Math.min(1,(.85-label.age)*4));
  }
}
function fireMissile(id,mount,target,damage){
  const position=m=>m.group.position.clone().add(new T.Vector3(0,1.4,0));
  const landed=(enemy,amount,point)=>{
    if(enemy?.hp>0&&enemy.group.position.distanceTo(point)<6)damageEnemy(enemy,amount);
  };
  if(id==='s_swarm'){
    missileFx.salvo(mount.userData.salvoPorts.map(port=>mount.localToWorld(port.clone())),
      ()=>target.hp>0?position(target):null,(_,point)=>landed(target,damage/4,point));
    return;
  }
  const targets=[];
  const locate=i=>{
    if(!targets[i]?.hp){
      const active=monsters.filter(m=>m.hp>0&&Math.hypot(m.group.position.x-state.x,m.group.position.z-state.z)<95);
      targets[i]=active[i%active.length]||null;
    }
    return targets[i]?position(targets[i]):null;
  };
  targets[0]=target;
  missileFx.cluster(mount.localToWorld(mount.userData.muzzle.clone()),locate,(i,point)=>landed(targets[i],damage/5,point));
}
function damageEnemy(m,damage){
  if(m.hp<=0)return;
  const before=m.hp;
  m.hp=Math.max(0,m.hp-damage);
  floatDamage(before-m.hp,m.group.position.clone().add(new T.Vector3(0,4.6,0)),false);
  if(m.hp>0)return;
  state.credits+=m.reward;m.respawn=17;m.group.visible=false;
  announce('defeat',{name:t(m.id),n:format(m.reward)});
  if(hangar.open)redrawHangar();
}
function updateShots(dt){
  const up=new T.Vector3(0,1,0);
  for(let i=projectiles.length-1;i>=0;i--){
    const item=projectiles[i], {mesh,target,enemyShot}=item;
    item.age+=dt;
    const drop=()=>{
      scene.remove(mesh);projectiles.splice(i,1);
    };
    if(item.age>5||(!enemyShot&&target.hp<=0)){drop();continue;}
    const goal=enemyShot?ship.model.position.clone():target.group.position.clone().add(new T.Vector3(0,1.4,0));
    const delta=goal.sub(mesh.position), distance=delta.length(), step=item.speed*dt;
    if(distance<step+0.45){
      drop();
      if(enemyShot){
        const before=state.hp,point=ship.model.position.clone().add(new T.Vector3(0,4.3,0));
        state.hp=Math.max(0,state.hp-item.damage);
        if(!state.hp){rescue('disabled');floatDamage(before,point,true);return;}
        floatDamage(before-state.hp,point,true);
      }
      else damageEnemy(target,item.damage);
      continue;
    }
    delta.normalize();
    mesh.position.addScaledVector(delta,step);mesh.quaternion.setFromUnitVectors(up,delta);
  }
}
function combat(dt){
  let nearest=null, nearestDist=Infinity;
  for(const m of monsters){
    if(m.hp<=0){
      m.respawn-=dt;
      if(m.respawn<=0){m.hp=m.max;m.group.position.set(m.homeX,0,m.homeZ);m.group.visible=true;m.attack=2;}
      continue;
    }
    const p=m.group.position, dx=state.x-p.x,dz=state.z-p.z,d=Math.hypot(dx,dz);
    if(d<nearestDist){nearest=m;nearestDist=d;}
    m.attack-=dt;
    if(d<45&&d>21){
      const speed=(m.id==='shark'?5:3)*dt,x=p.x+dx/d*speed,z=p.z+dz/d*speed;
      if(!blocked(x,z))p.set(x,p.y,z);
    }
    if(d<29&&m.attack<=0){
      m.attack=m.id==='shark'?2.3:3.3;
      shot(p.clone().add(new T.Vector3(0,1.2,0)),null,'enemy',m.damage,'#ff9d69',true);
    }
    p.y=0.7+Math.sin(elapsed*2.1+m.homeX)*0.61;
    const frame=d<29&&m.attack>(m.id==='shark'?2.05:3.05)?3:d<29&&m.attack<0.35?2:d<45?1:0;
    m.texture.offset.x=frame/4;
  }
  if(!focus||focus.hp<=0||Math.hypot(focus.group.position.x-state.x,focus.group.position.z-state.z)>65)focus=nearestDist<65?nearest:null;
  if(focus)targetTimer=1;
  for(const slot of weaponSlots)for(let i=0;i<cooldown[slot].length;i++)cooldown[slot][i]-=dt;
  if(focus){
    const p=focus.group.position, d=Math.hypot(p.x-state.x,p.z-state.z);
    const worldAim=Math.atan2(state.x-p.x,state.z-p.z)-state.yaw;
    const aim=Math.atan2(Math.sin(worldAim),Math.cos(worldAim));
    const fire=(slot,index,mount,multiplier)=>{
      const part=parts[state.equipment[slot][index]];
      if(d>part.range*0.09||cooldown[slot][index]>0)return;
      cooldown[slot][index]=part.cd;
      if(slot==='missile')fireMissile(state.equipment[slot][index],mount,focus,part.dmg*multiplier);
      else shot(mount.localToWorld(mount.userData.muzzle.clone()),focus,slot,part.dmg*multiplier,part.fxc||'#7df4ff');
    };
    for(const [index,mount] of ship.mounts.main.entries()){
      mount.rotation.y=clamp(aim,-1.22,1.22);
      fire('main',index,mount,3/mountCounts.main);
    }
    const side=aim>0?-1:1;
    for(const mount of ship.mounts.gun){
      const index=mount.userData.mountIndex, outward=-mount.userData.side*Math.PI/2;
      const offset=Math.atan2(Math.sin(aim-outward),Math.cos(aim-outward));
      mount.rotation.y=outward+clamp(offset,-0.74,0.74);
      if(mount.userData.side!==side)continue;
      const part=parts[state.equipment.gun[index]];
      if(mount.userData.rotor&&d<=part.range*0.09)mount.userData.rotor.rotation.z+=dt*12;
      fire('gun',index,mount,4/mountCounts.gun);
    }
    for(const [index,mount] of ship.mounts.missile.entries())fire('missile',index,mount,3/mountCounts.missile);
  }
  updateShots(dt);
  missileFx.update(dt);
}
function resize(){
  if(!renderer)return;
  const {clientWidth:w,clientHeight:h}=view;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
function renderFrame(now){
  const dt=Math.min(0.05,Math.max(0,(now-renderFrame.last)/1000||0));
  renderFrame.last=now;elapsed+=dt;
  if(!captainDialog.open&&!preferences.open&&!hangar.open){
    move(dt);if(!ashore)combat(dt);targetTimer=Math.max(0,targetTimer-dt);
  }else syncShip(0,0);
  if(hangar.open&&preview)angle+=dt*0.62;
  world.stream(state.x,state.z,spawnEnemy,despawnSector);
  const walking=ashore&&!hangar.open;
  const target=walking?new T.Vector3(ashore.x,ashore.island.y+1.8,ashore.z):new T.Vector3(state.x,hangar.open?0.7:0,state.z+(hangar.open?0:innerWidth<=700?-3:-8));
  mapCenter.lerp(target,Math.min(1,dt*5));
  const dist=hangar.open?Math.min(zoom,innerWidth<=700?27:24):walking?Math.min(zoom,18):zoom;
  const side=dist*Math.cos(elevation);
  camera.position.set(mapCenter.x+Math.sin(angle)*side,mapCenter.y+Math.sin(elevation)*dist,mapCenter.z+Math.cos(angle)*side);
  camera.lookAt(mapCenter);
  if(hangar.open&&innerWidth>700)camera.lookAt(mapCenter.clone().add(new T.Vector3(Math.cos(angle)*5.4,0,-Math.sin(angle)*5.4)));
  world.animate(elapsed,state.x,state.z);
  camera.updateMatrixWorld();updateDamageLabels(dt);
  renderer.render(scene,camera);
  uiTimer-=dt;
  if(uiTimer<=0){uiTimer=0.12;drawRadar();updateHud();}
  requestAnimationFrame(renderFrame);
}
function init(){
  bindUI();setupLocale();
  if(EMBED){const b=$('abyss-exit');b.hidden=false;b.onclick=()=>{putLocal(SAVE,state);parent.postMessage({type:'abyss-exit'},'*');};}
  if(!state.captain)openCaptain();
  try{renderer=new T.WebGLRenderer({canvas:view,antialias:true});}
  catch{
    const failure=$('screen-error');failure.textContent=t('webgl');failure.hidden=false;
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.13;
  scene=new T.Scene();camera=new T.PerspectiveCamera(48,1,0.15,3100);
  missileFx=createMissiles(scene,camera);
  world=createWorld(scene);world.stream(state.x,state.z,spawnEnemy,despawnSector);rebuildShip();
  mapCenter.set(state.x,0,state.z);
  resize();addEventListener('resize',resize);controls();
  G.game={mood:()=>targetTimer>0?'fight':'sea'};
  G.BGM.init();
  requestAnimationFrame(renderFrame);
}
init();
