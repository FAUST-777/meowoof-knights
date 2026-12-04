// 北部山稜向東降至潮岸，南部高原由綠洲與海岸相接。
(function () {
const { A, D, W } = G, T = THREE, CY = G.CY = {};
const tile = 84, origin = { x: 0, z: -2300 };
const layout = [
  ['alpine','alpine','alpine','tundra','tundra','grass','coast'],
  ['mesa',  'alpine','tundra','ruin',  'crater','grass','coast'],
  ['mesa',  'mesa',  'ruin',  'capital',null,  'grass','coast'],
  ['mesa',  'oasis', 'ruin',   null,    null,  'crater','coast'],
  ['bear',   null,   'oasis', 'ruin',  'crater','bull', null],
  [ null,   null,   'mesa',  'oasis', 'coast',  null,  null],
];
const columns = layout[0].length, rows = layout.length;
const room = { x0: -4*tile, x1: (columns-4)*tile, z0: origin.z-3*tile, z1: origin.z+(rows-3)*tile };
const atlas = {
  alpine: { n: '冰雪高山', colors: ['#bed4db','#dbe5df','#91aebc','#658394','#afc7d0'], accent: '#b1f0eb',
    mobs: [['冰晶角羊','goat'],['裂脊雪豹','cat'],['霜翼雪鴞','bird'],['凍甲雪兔','hare']] },
  tundra: { n: '寒冷平原', colors: ['#aab8ad','#c0c9b9','#98aa9d','#879a96','#d6ded0'], accent: '#9cf8ae',
    mobs: [['荒寒麝牛','ox'],['螢腱極狐','fox'],['鑽冰旅鼠','rat'],['白噪雷鳥','bird']] },
  grass: { n: '青草綠地', colors: ['#83a868','#9fbb76','#759759','#638555','#b1c582'], accent: '#ff8ba3',
    mobs: [['電角草鹿','goat'],['菌背野豬','boar'],['裂皮野兔','hare'],['螢翅草蜢','bug']] },
  ruin: { n: '廢棄街道', colors: ['#a29884','#bab09a','#8c8c82','#83837a','#c9c0a4'], accent: '#d49dff',
    mobs: [['纜線鼠','rat'],['玻璃翅鴿','bird'],['接合野犬','fox'],['合金裂背蟑螂','bug']] },
  crater: { n: '核彈轟炸街道', colors: ['#ad9277','#c2a788','#9b806b','#877469','#d6ba8b'], accent: '#dfff64',
    mobs: [['灰燼巨鴉','bird'],['螢囊輻鼠','rat'],['熔甲蠍','scorpion'],['雙尾塵蜥','lizard']] },
  mesa: { n: '沙漠高原', colors: ['#ab7957','#c09268','#936345','#724d42','#e0ac76'], accent: '#64f2e7',
    mobs: [['磁瘤羚羊','goat'],['砾甲角蜥','lizard'],['砂晶毒蠍','scorpion'],['鏡翼禿鷹','bird']] },
  oasis: { n: '沙漠綠洲', colors: ['#83946b','#a7af7a','#708969','#526d56','#c9b77e'], accent: '#f6b3fa',
    mobs: [['根脈水蛙','frog'],['苔囊水蛇','snake'],['共生水龜','turtle'],['光冠白鷺','bird']] },
  coast: { n: '海邊海灘', colors: ['#e0c99d','#ebd8ae','#ceb78c','#baa682','#f3e2bb'], accent: '#ff9b70',
    mobs: [['珊瑚寄居蟹','crab'],['電刺潮汐鰩','ray'],['塑膜海鷗','bird'],['銅殼海龜','turtle']] },
  capital: { n: '賽博主城', colors: ['#232f3e','#344452','#1b2531','#434e63','#657181'], accent: '#56fbd1' },
  bear: { n: '熊市', colors: ['#755548','#896345','#573f3b','#433437','#ab7858'], accent: '#ffad71' },
  bull: { n: '牛市', colors: ['#42636a','#63848a','#314a57','#2a3c4d','#8cb4ae'], accent: '#63edda' },
};
const level = Math.max(...D.FOREST.zones.map(q => q.lv[1]), ...D.FOREST.bosses.filter(q=>!q.cyber).map(q => q.lv), ...D.QUEST_BOSSES.map(q => q.lv)) + 1;
// 每座舊城拆成四乘四街廓，照地圖保留三乘三，拆掉的街廓接回鄰近地貌。
const block=tile/2;
const townPlans={
  capital:{dx:0,dz:0,cut:(col,row)=>col===3?'grass':row===3?'ruin':null},
  bear:{dx:0,dz:1,cut:(col,row)=>col===3?'oasis':row===0?'mesa':null},
  bull:{dx:1,dz:1,cut:(col,row)=>row===0?(col>=2?'coast':'crater'):col===0?'coast':null},
};
const cells=[];
function addCell(key,x0,z0,size) {
  const col=(x0-room.x0)/tile,row=(z0-room.z0)/tile;
  const minLv=level+Math.floor(row)*4+Math.floor(col)*2;
  cells.push({...atlas[key],key,row,col,size,x0,z0,x1:x0+size,z1:z0+size,x:x0+size/2,z:z0+size/2,minLv});
}
for (const [row,line] of layout.entries()) for (const [col,key] of line.entries()) {
  if (!key) continue;
  const x0=room.x0+col*tile,z0=room.z0+row*tile,plan=townPlans[key];
  if (!plan) { addCell(key,x0,z0,tile); continue; }
  addCell(key,x0+plan.dx*block,z0+plan.dz*block,3*block);
  for(let j=0;j<4;j++) for(let i=0;i<4;i++) {
    const reclaimed=plan.cut(i,j);
    if(reclaimed) addCell(reclaimed,x0+i*block,z0+j*block,block);
  }
}
const districts=Object.fromEntries(cells.filter(c=>!c.mobs).map(c=>[c.key,c]));
const capital=districts.capital;
const metroKeys={capital:'cyberMetro',bear:'bearMetro',bull:'bullMetro'};
D.SECRET_SCENES.rooms.cyberBase={room,spawn:[capital.x,capital.z+20],nav:true};
CY.arrival=D.SECRET_SCENES.rooms.cyberBase.spawn;
CY.inside=(x,z)=>x>room.x0&&x<room.x1&&z>room.z0&&z<room.z1;
CY.here=()=>{ const p=W.pos(); return CY.inside(p.x,p.z); };
const cellAt=(x,z)=>cells.find(c=>x>=c.x0&&x<c.x1&&z>=c.z0&&z<c.z1);
CY.safe=(x,z)=>{ const c=cellAt(x,z); return !!c&&!c.mobs; };
const t=(s,p)=>G.t(s,p);
const px=(g,color,x,y,w,h)=>A.px(g,x,y,w,h,color);
const textureScale=6;
const rnd=(i,j,seed)=>A.hash(i,j,seed);
const halls={
  cyberDock:{n:'賽博飛空艇站',x:capital.x,z:capital.z+17,icon:'⚓',door:CY.arrival,labelH:5.2},
  cyberEye:{n:'巨型機械眼球',x:capital.x,z:capital.z,icon:'◉',door:[capital.x,capital.z+5.5],labelH:8.5},
  cyberBear:{n:'熊市熱能工坊',x:districts.bear.x,z:districts.bear.z-13,icon:'♨',door:[districts.bear.x,districts.bear.z-7.5],labelH:6.5},
  bearEye:{n:'巨型機械眼球',x:districts.bear.x,z:districts.bear.z,icon:'◉',door:[districts.bear.x,districts.bear.z+5.5],labelH:8.5},
  cyberBull:{n:'牛市潮汐交易所',x:districts.bull.x,z:districts.bull.z-13,icon:'⚓',door:[districts.bull.x,districts.bull.z-7.5],labelH:6.5},
  bullEye:{n:'巨型機械眼球',x:districts.bull.x,z:districts.bull.z,icon:'◉',door:[districts.bull.x,districts.bull.z+5.5],labelH:8.5},
};
for (const [key,c] of Object.entries(districts)) {
  const x=c.x+13,z=c.z+13;
  halls[metroKeys[key]]={n:D.CYBER_TRANSIT.name,x,z,door:[x,z+2.7],labelH:4,icon:'🚇'};
}
for (const [id,p] of Object.entries(halls)) D.PLACES[id]={...p,small:true,talk:true};
D.TOWN_TP.cyber={
  n:capital.n, icon:'◉', label:'飛回賽博主城', rooms:()=>['cyberBase'], at:()=>halls.cyberEye.door,
  flag:'cyberEyeTp', ok:S=>!!S.seen?.cyberEyeTp,
};
G.NC.plazaServices('cyber','cyberBase',capital.x,capital.z);
const squadSquare={x:capital.x,z:capital.z-block};
const squadOffsets=[[0,0],[-4.5,0],[4.5,0],[-7.8,-3.2],[7.8,-3.2],[-3.5,-5.8],[3.5,-5.8]];
for(const [i,[id,member]] of Object.entries(D.TD_SQUAD).entries()) {
  const [dx,dz]=squadOffsets[i],art=frame=>G.TD.squadArt(id,frame,'idle');
  const rosterMember=()=>G.NC.say('🚓 '+t(member.n),art,D.CYBER_EYE.squad);
  G.NC.add('cyberSq_'+id,{area:'cyberBase',n:member.n,fn:'🚓',x:squadSquare.x+dx,z:squadSquare.z+dz,h:1.9,art,mobile:true,cond:id==='motoko'?()=>G.FUEL?.state()?.phase!=='escort':undefined,enter:rosterMember});
}

function polygon(g, color, points) {
  g.fillStyle = color;
  g.beginPath();
  points.forEach(([x,y], i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
  g.closePath(); g.fill();
}
// 共用動物骨架，各物種有自己的比例、頭型和變種結晶。
function creature(shape, ink, fur, light, glow, variant) {
  let frames = {};
  return (f, pose) => {
    const key = pose + f;
    if (frames[key]) return frames[key];
    const c = A.cv(46,36), g = c.getContext('2d');
    const p = (color,x,y,w,h) => px(g,x,y,w,h,color);
    const moving = pose === 'walk' || pose === 'attack', swing = moving && f ? 3 : 0;
    const y = pose === 'attack' ? 2 : pose === 'hurt' ? 1 : f % 2;
    g.translate(pose === 'attack' ? 2 : pose === 'hurt' ? -2 : 0,y);
    const tail = () => polygon(g, ink, [[13,19],[4,18],[2,12],[6,14],[15,15]]);
    if (shape === 'bird' || shape === 'ray') {
      const wing = f ? 5 : 12;
      polygon(g, ink, [[22,13],[6,wing],[2,wing+4],[13,24],[19,27],[32,24],[42,18],[38,11]]);
      polygon(g, fur, [[21,16],[5,wing+3],[14,22],[23,24],[37,18],[36,13]]);
      polygon(g, light, [[18,19],[8,wing+4],[16,wing+7],[25,19]]);
      p(ink,29,10,10,10); p(fur,30,11,8,7); p(glow,34,12,3,2);
      if (shape === 'bird') { p(light,38,15,5,2); p(ink,20,24,1,5); p(ink,27,24,1,4); }
      else polygon(g, glow, [[22,22],[13,29],[6,28],[14,31],[26,25]]);
    } else if (shape === 'snake') {
      polygon(g, ink, [[3,28],[11,22],[20,26],[27,22],[27,14],[24,9],[29,5],[39,6],[43,13],[39,19],[37,27],[31,32],[18,32],[10,28],[3,31]]);
      polygon(g, fur, [[8,28],[15,24],[22,28],[30,23],[29,14],[27,10],[30,8],[38,8],[40,13],[36,18],[34,27],[29,30],[18,29]]);
      p(glow,35,10,3,2); p(light,24,28,6,2); p(glow,11,26,3,1);
    } else if (['bug','scorpion','crab'].includes(shape)) {
      for (let i = 0; i < 4; i++) {
        const x = 10 + i*6, h = 7 + (i%2 ? swing : 3-swing);
        polygon(g, ink, [[x,23],[x+3,23],[x-1,23+h],[x-5,23+h],[x-5,21+h]]);
        p(light,x-2,25,2,3);
      }
      polygon(g, ink, [[6,20],[13,12],[30,13],[38,18],[37,27],[31,29],[11,27]]);
      polygon(g, fur, [[8,20],[14,14],[29,15],[36,19],[35,25],[17,27],[10,24]]);
      p(light,14,15,7,2); p(glow,30,18,3,2); p(glow,22,17,3,2);
      if (shape !== 'bug') {
        polygon(g, ink, [[32,20],[40,13],[42,9],[45,12],[43,20],[39,24],[33,24]]);
        p(light,39,14,3,4);
      }
      if (shape === 'scorpion') polygon(g, light, [[7,20],[3,16],[2,9],[7,4],[12,5],[10,8],[6,8],[5,12],[10,18]]);
    } else {
      const low = ['rat','lizard','turtle','frog'].includes(shape), squat = ['boar','ox','turtle'].includes(shape);
      const back = low ? 17 : squat ? 10 : 12, face = low ? 18 : 11, leg = low ? 5 : 9, wide = squat ? 31 : 29;
      if (shape !== 'turtle' && shape !== 'frog') tail();
      for (const [i,x] of [12,18,26,32].entries()) {
        const step = i % 2 ? swing : 3-swing;
        p(ink,x+step-1,22,5,leg); p(fur,x+step,22,3,leg-2);
      }
      polygon(g, ink, [[7,back+4],[13,back],[wide,back],[36,16],[37,24],[29,28],[12,27],[7,24]]);
      polygon(g, fur, [[9,back+5],[14,back+2],[wide,back+2],[34,17],[33,24],[26,26],[13,25],[9,23]]);
      polygon(g, light, [[11,back+5],[15,back+2],[25,back+2],[28,back+5],[19,back+8],[12,back+8]]);
      p(ink,28,face-2,9,11); p(ink,34,face+4,8,5);
      p(fur,29,face,7,8); p(light,34,face+5,6,2);
      p(glow,33,face+2,2,2);
      if (shape === 'goat' || shape === 'ox') {
        polygon(g, ink, [[29,face+1],[24,5],[26,1],[29,5],[34,face]]);
        p(light,26,4,2,4); p(light,35,face-5,2,4);
      } else if (shape === 'hare') {
        p(ink,28,2,4,10); p(ink,34,3,3,8); p(light,29,3,2,7); p(light,35,4,1,6);
      } else if (shape === 'fox' || shape === 'cat' || shape === 'rat') {
        polygon(g, ink, [[28,face],[28,face-6],[34,face-1],[37,face-4],[38,face+2]]);
        p(light,29,face-3,2,2);
      } else if (shape === 'boar') p(light,36,face+8,4,2);
      else if (shape === 'turtle') { p(ink,12,17,16,3); p(light,14,17,4,2); p(light,22,18,4,1); }
      else if (shape === 'frog') { p(light,29,15,3,3); p(glow,29,16,2,1); }
      else if (shape === 'lizard') p(light,19,16,9,2);
      p(glow,15+variant*2,back+6,3,2);
      p(glow,12+variant*2,back+8,2,1);
    }
    frames[key] = c;
    return c;
  };
}

const drawing = {};
let biome = 0;
for (const [key, config] of Object.entries(atlas)) {
  if (!config.mobs) continue;
  biome++;
  config.ids = config.mobs.map(([n, shape], i) => {
    const id = 'cyber_' + key + '_' + i, ranged = i === 2 || (i === 3 && ['bird','bug','ray'].includes(shape));
    D.MOBS[id] = { n, cyber: true, hp: 2250 + biome * 85 + i * 265, atk: 135 + biome * 7 + i * 11, def: 75 + biome * 4 + i * 9,
      spd: 4.5 + ((biome + i) % 4) * .5, range: ranged ? 7 : 2.15, gap: 1 + i * .13, h: ['rat','hare','bug'].includes(shape) ? 1.55 : 2.25,
      ...(ranged ? { ranged: config.accent } : {}), ...(shape === 'bird' || shape === 'ray' ? { fly: true } : {}),
      ...(key === 'crater' ? { poison: .22 } : key === 'alpine' ? { chill: .25 } : i === 3 ? { dodge: 13 } : {}) };
    drawing[id] = creature(shape, '#27212d', config.colors[(i+1)%5], config.colors[(i+4)%5], config.accent, i);
    return id;
  });
}
const minionFrames={};
function minionArt(id,frame) {
  const key=id+frame;
  if(minionFrames[key]) return minionFrames[key];
  const c=A.cv(24,18),g=c.getContext('2d');
  const p=(color,x,y,w,h)=>px(g,color,x,y,w,h);
  const ink='#242630',shade='#435962',plate='#728087',light='#adbbbb',blue='#92efff';
  if(id==='cyberSnailBot') {
    polygon(g,ink,[[1,15],[3,11],[4,5],[8,2],[14,2],[18,6],[18,12],[22,12],[23,16],[3,17]]);
    polygon(g,shade,[[2,15],[5,12],[6,5],[9,3],[14,3],[17,7],[17,13],[22,14],[21,16],[4,16]]);
    p(plate,7,5,8,7); p(light,8,4,5,1); p(ink,9,6,5,5); p('#bd9060',9,7,4,1); p('#77d3cb',10,8,2,2);
    p(plate,15,11,6,3); p(ink,18,7-frame,2,5+frame); p(ink,21,8+frame,2,5-frame);
    p('#ffc46e',18,7-frame,2,2); p('#ffc46e',21,8+frame,2,2);
    for(let x=4+frame;x<20;x+=4) p(plate,x,15,2,1);
  } else {
    polygon(g,ink,[[1,7],[7,5],[11,3],[16,4],[22,6],[23,11],[18,13],[13,15],[8,12],[3,13]]);
    polygon(g,shade,[[3,8],[8,6],[11,4],[16,5],[21,7],[22,10],[17,12],[13,14],[8,11],[4,12]]);
    p(plate,8,6,10,5); p(light,9,6,6,1); p(ink,12,8,7,3);
    p(blue,15,8,5,1); p(blue,4,11,4,1); p('#5badce',16,12,4,1);
    p(frame?blue:plate,4,6,4,1); p(frame?plate:blue,17,5,5,1);
    p(frame?'#ffc075':'#a65b6c',8,12,2,2);
  }
  return (minionFrames[key]=c);
}
drawing.cyberSnailBot = f=>minionArt('cyberSnailBot',f);
drawing.cyberCarrierDrone = f=>minionArt('cyberCarrierDrone',f);
A.registerMobArt(drawing);
for (const c of cells) if (c.mobs) {
  D.FOREST.zones.push({ n:c.n, cyber:true, x0:c.x0, x1:c.x1, z0:c.z0, z1:c.z1,
    lv:[c.minLv,c.minLv+5], depthZ:true, mobs:atlas[c.key].ids, noMap:true, skip:CYWater });
}
function shore(x,z) {
  const east = z < districts.bull.z0 ? room.x1-x - 21 - 6*Math.sin(z*.077) - 5*Math.cos(z*.031) : Infinity;
  const south = x >= -tile && x < districts.bull.x0 ? room.z1-z - 16 - 5*Math.sin(x*.1) : Infinity;
  return Math.min(east,south);
}
function CYWater(x,z) {
  return CY.inside(x,z) && shore(x,z) < 0 && cellAt(x,z)?.key === 'coast';
}
CY.water = CYWater;

function urbanGround(g,c,size,seed) {
  const paving=c.key==='bear'?['#c6ae90','#d2b99d','#ab947b']:c.key==='bull'?['#aebfbb','#ccd6cb','#9aafaa']:['#b8bdb5','#d2d3c7','#a2aca4'];
  const canals=c.key==='bull';
  for (let z=0; z<size; z+=2) for (let x=0; x<size; x+=2) {
    const dx=x/textureScale-c.size/2, dz=z/textureScale-c.size/2;
    const ns=Math.abs(Math.abs(dx)-block/2);
    const ew=Math.abs(Math.abs(dz)-block/2);
    const a=rnd(x,z,seed), road=Math.min(ns,ew), plaza=Math.max(Math.abs(dx),Math.abs(dz))<17;
    const channel=canals && Math.abs(Math.abs(dx)-54)<2.6 && ew>7.25;
    let color;
    if (plaza) {
      color=(x+(z%18<9?0:10))%36<2||z%18<2?'#a3b0a7':a>.65?'#ded4bd':'#cecab7';
    } else if (channel) {
      color=Math.abs(Math.abs(dx)-54)>2?'#89a8a4':a<.13?'#8ac5c1':'#61a4af';
    } else if (road<4.7) {
      color=a<.16?'#919a9a':a>.86?'#adb2aa':'#9ea8a6';
      if ((ns<.3 && ew>7 && z%36<16) || (ew<.3 && ns>7 && x%36<16)) color='#efe0a3';
      if ((ns<3.8 && ew>5 && ew<6.8 && x%12<6) || (ew<3.8 && ns>5 && ns<6.8 && z%12<6)) color='#f4eee0';
    } else if (road<6.8) {
      color=road<5.3?'#dcd2b9':x%18<2||z%18<2?'#a8ab9d':'#c7c6b5';
    } else if (Math.max(Math.abs(dx),Math.abs(dz))>59) {
      color=a<.27?'#b5b690':'#a8b18c';
    } else {
      color=paving[(x+(z%30<15?0:16))%30<2||z%15<2?2:a>.75?1:0];
    }
    px(g,color,x,z,2,2);
  }
  if(c.key==='bear') for(const dx of [-17,17]) {
    const x=(c.size/2+dx)*textureScale;
    px(g,'#887569',x,35,6,size-70); px(g,'#d09b74',x+1,36,3,size-72);
    for(let z=44;z<size-40;z+=16) px(g,'#f2c88d',x,z,6,3);
  }
}
const groundPalettes = {
  alpine:['#d7e3df','#eef3eb','#acbfca','#bfd0d2','#f7f7ed'],
  tundra:['#adb99e','#c9d1b2','#8caa9a','#a4b4ae','#d7ddd0'],
  grass:['#97af6b','#aec77c','#779952','#8aa15d','#c5c98b'],
  ruin:['#b6aa8e','#c9b99c','#a1a491','#aaa697','#d4c6a5'],
  crater:['#bd9d7d','#d2ae87','#a88771','#b99d89','#dfc093'],
  mesa:['#ceab79','#e2bd88','#bb936b','#cc9f74','#efd0a1'],
  oasis:['#aeb779','#c1c88b','#8da268','#a2ae70','#d7cd97'],
  coast:['#e1c89e','#eddbb5','#d5b88e','#decca6','#f6e7c5'],
};
const trailPalettes={
  grass:['#c0b38a','#cbbe95'],mesa:['#d5b086','#dfbf91'],
  alpine:['#bccbcf','#cfdadc'],oasis:['#bbaf7d','#d5bd8a'],
};
function wildGround(g,c,size,seed) {
  const street=c.key==='ruin'||c.key==='crater';
  const neighbors=[
    cellAt(c.x0-.5,c.z),cellAt(c.x1+.5,c.z),
    cellAt(c.x,c.z0-.5),cellAt(c.x,c.z1+.5),
  ];
  for (let z=0; z<size; z+=2) for (let x=0; x<size; x+=2) {
    const wx=c.x0+x/textureScale, wz=c.z0+z/textureScale, a=rnd(x,z,seed);
    const clump=A.terrainNoise(wx,wz,2.35,17), flow=A.terrainNoise(wx,wz,8,29);
    const detail=clump*.67+a*.33;
    const path=Math.min(Math.abs(wx-c.x-Math.sin((wz-c.z0)*Math.PI/c.size)*3),
      Math.abs(wz-c.z-Math.sin((wx-c.x0)*Math.PI/c.size)*3));
    const edge=(x<z&&x<size-z)?0:(x>z&&x>size-z)?1:z<size/2?2:3;
    const other=neighbors[edge];
    const depth=Math.min(x,size-x,z,size-z)/textureScale;
    const shared=other?.mobs && other.key!==c.key && (c.key!=='coast'||shore(wx,wz)>12);
    const mixing=shared ? Math.max(0,1-depth/7)*(.44+.5*(flow-.5)) : 0;
    const surface=clump*.57+a*.43<mixing?other.key:c.key, palette=groundPalettes[surface];
    let color=palette[detail>.75?1:detail<.31?2:a<.09?3:a>.96?4:0];
    if (path<(street?2.45:1.65)+flow*.65) {
      color=street?(a<.2?'#a49c8c':'#b5afa0'):trailPalettes[c.key]?.[a>.24?1:0]??palette[a<.17?3:1];
      if (street && path<.25 && (x+z)%37<12 && flow>.31) color='#e0ce9e';
    } else if (surface==='mesa' || surface==='coast') {
      const ripple=Math.sin(wz*1.24+wx*.15+flow*5);
      if (ripple>.86 && detail>.47) color=palette[1];
      if (ripple<-.89 && detail<.55) color=palette[3];
    }
    if (c.key==='coast') {
      const distance=shore(wx,wz);
      if (distance<0) {
        const crest=Math.sin(wz*.61+wx*.43+flow*8);
        color=distance>-.7&&crest>-.45?'#eef2d9':distance>-3.4?'#94c8bd':
          distance<-10?(a>.86?'#6eaebc':'#5d9cac'):crest>.8?'#8cc6c2':'#75b8bc';
      } else if (distance<2.6) color=a>.78?'#d4bc98':'#c9b091';
    }
    px(g,color,x,z,2,2);
  }
}
function ground(c) {
  const size=c.size*textureScale, art=A.cv(size,size), g=art.getContext('2d'), seed=c.row*columns*2+c.col*2+222;
  if(c.mobs) wildGround(g,c,size,seed);
  else urbanGround(g,c,size,seed);
  W.patch(art,c.x,c.z,c.size,c.size,null,.01);
  return art;
}
const propCache = new Map();
function prop(key, colors, v) {
  const id = key + v;
  if (propCache.has(id)) return propCache.get(id);
  const c = A.cv(48,54), g = c.getContext('2d');
  const p = (color,x,y,w,h) => px(g,x,y,w,h,color), [base,lit,shade,dark,edge] = colors;
  switch (key) {
    case 'alpine':
      polygon(g,dark,[[1,51],[9,38],[15,26],[24,4],[36,30],[44,39],[47,51]]);
      polygon(g,base,[[3,50],[13,34],[25,6],[29,26],[40,44],[45,51]]);
      polygon(g,lit,[[15,28],[24,7],[32,28],[24,22],[20,29]]);
      polygon(g,shade,[[24,24],[31,28],[43,48],[29,47]]);
      p(edge,12,39,5,3);
      break;
    case 'tundra': case 'grass': case 'oasis':
      if (key === 'tundra' && v % 2) {
        polygon(g,dark,[[4,53],[5,38],[18,33],[32,38],[44,49],[42,53]]);
        p(lit,12,37,19,4); p(shade,14,43,24,5); p(edge,5,50,16,3);
      } else {
        p(dark,20,20,7,33);
        p(edge,22,27,2,23);
        for (let i = 0; i < 7; i++) {
          const x = 5 + (i*17+v*5)%26, y = 8 + (i*9)%22;
          polygon(g,dark,[[x,y+6],[x+5,y],[x+12,y+1],[x+17,y+6],[x+13,y+12],[x+1,y+12]]);
          p(i%2?shade:base,x+2,y+4,12,6); p(lit,x+4,y+3,6,2);
        }
      }
      break;
    case 'mesa':
      polygon(g,dark,[[1,52],[7,41],[10,28],[19,18],[35,17],[40,30],[47,52]]);
      polygon(g,base,[[4,51],[12,37],[14,29],[21,20],[34,20],[39,38],[45,51]]);
      polygon(g,lit,[[13,31],[21,21],[33,21],[35,29],[27,27],[20,32]]);
      p(shade,11,36,27,5); p(edge,16,39,19,2); p(dark,33,42,3,10);
      break;
    case 'ruin': case 'crater':
      polygon(g,dark,[[4,51],[4,21],[10,18],[10,8],[21,8],[22,14],[35,11],[40,25],[41,51]]);
      polygon(g,base,[[7,49],[7,22],[13,20],[13,11],[20,12],[26,17],[33,15],[37,25],[38,49]]);
      p(lit,9,21,26,2); p(shade,28,22,5,26);
      for (let i=0;i<4;i++) { p(dark,11,25+5*i,13,3); p(i%2 ? edge : shade,11,27+5*i,6,1); }
      if (key==='crater') { p('#c3b472',23,39,11,2); p('#a5a257',34,47,7,2); }
      break;
    default:
      polygon(g,dark,[[2,52],[7,42],[15,40],[18,34],[30,39],[37,40],[45,51]]);
      p(base,8,46,29,5); p(lit,14,42,14,3);
      p('#477e77',22,44,13,3); p(edge,5,49,10,2);
  }
  propCache.set(id,c);
  return c;
}
let mapArt, mapInk;
const mapScale=2;
function mapStamp(art,x,z,w,h) {
  mapInk.drawImage(art,(x-room.x0-w/2)*mapScale,(z-room.z0-h/2)*mapScale,w*mapScale,h*mapScale);
}
function mapRect(color,x,z,w,d) {
  px(mapInk,color,(x-room.x0-w/2)*mapScale,(z-room.z0-d/2)*mapScale,w*mapScale,d*mapScale);
}
function scenery(art,h,x,z,obstacle=0,mapSize=0) {
  W.spr(art,h,x,z);
  if (obstacle) W.solid({circle:true,x,z,rx:obstacle,rz:obstacle*.68});
  if (mapSize) mapStamp(art,x,z,mapSize,mapSize*art.height/art.width);
}
function wreck(v) {
  const key='wreck'+v;
  if (propCache.has(key)) return propCache.get(key);
  const art=A.cv(41,23), g=art.getContext('2d'), body=['#ac7255','#8e9a8b','#7f969b'][v];
  polygon(g,'#443d38',[[1,13],[6,11],[11,5],[24,5],[30,10],[39,12],[40,19],[2,20]]);
  polygon(g,body,[[3,13],[8,12],[13,7],[23,7],[29,12],[37,13],[38,17],[3,18]]);
  polygon(g,'#6d868a',[[10,12],[14,8],[22,8],[26,12]]);
  px(g,'#313a39',18,7,2,6); px(g,'#adbdb3',15,9,3,1); px(g,'#ccd2a6',35,13,3,2);
  px(g,'#cf876a',3,14,3,2); px(g,'#633f33',22,15,7,2); px(g,'#b79a7e',9,15,8,1);
  for (const x of [8,29]) {
    px(g,'#343330',x,16,6,7); px(g,'#8b8579',x+2,18,3,3);
  }
  propCache.set(key,art);
  return art;
}
const biomeScenery = {
  alpine:(v,big)=>big?A.snowPine(v):A.iceRock(v),
  tundra:(v,big)=>big?A.snowPine(v):A.rock(v%2),
  grass:(v,big)=>big?A.tree(v):A.flower(v),
  ruin:(v,big)=>big?wreck(v):A.rock(v%2),
  crater:(v,big)=>big?wreck(v):A.rock(v%2),
  mesa:(v,big)=>big?prop('mesa',atlas.mesa.colors,v):A.cactus(v),
  oasis:(v,big)=>big?A.tree(v):A.flower(v),
  coast:(v,big)=>big?A.rock(v%2):A.shell(),
};
const smallScenery={coast:.46,grass:.53,oasis:.68,alpine:1.14,tundra:.9,ruin:.75,crater:.95,mesa:1.15};
function wild(c) {
  const seed=c.row*columns*2+c.col*2+68;
  const density=c.size/tile;
  for (let i=0; i<Math.ceil(89*density*density); i++) {
    const dx=(rnd(i,1,seed)-.5)*(c.size-12), dz=(rnd(i,2,seed)-.5)*(c.size-12);
    const x=c.x+dx, z=c.z+dz;
    if (CY.water(x,z)) continue;
    const large=i<30*density*density && Math.abs(dx)>7 && Math.abs(dz)>7;
    const v=i%3, mountain=c.key==='alpine'&&i%6===0&&large, building=c.key==='ruin'&&i%6===0&&large;
    const art=mountain||building?prop(c.key,c.colors,v):biomeScenery[c.key](v,large);
    const height=mountain?10.4:building?5.1:large?(c.key==='coast'?1.7:c.key==='ruin'||c.key==='crater'?2.3:3.7):smallScenery[c.key];
    scenery(art,height*(.8+.55*rnd(i,4,seed)),x,z,large?(c.key==='ruin'||c.key==='crater'?1.9:1):0,large?(mountain?16:building?9:6):0);
  }
  if (c.key==='oasis' || c.key==='crater') for (const [dx,dz] of [[-.23*c.size,-.23*c.size],[.23*c.size,.23*c.size]]) {
    const art=A.cv(64,48), ctx=art.getContext('2d'), pool=c.key==='oasis', x=c.x+dx,z=c.z+dz;
    const outlines=[[2,21],[11,8],[22,6],[38,3],[53,11],[62,23],[55,37],[39,45],[24,42],[10,35]];
    polygon(ctx,pool?'#c9bc87':'#b18b69',outlines);
    polygon(ctx,pool?'#66a99e':'#8d7161',outlines.map(([u,v])=>[32+(u-32)*.82,24+(v-24)*.8]));
    polygon(ctx,pool?'#488f8b':'#a17c66',outlines.map(([u,v])=>[32+(u-32)*.56,24+(v-24)*.55]));
    for(let i=0;i<10;i++) px(ctx,pool?'#8bc8b0':'#c29670',16+i*11%28,15+i*7%17,4,1);
    const m=W.patch(art,x,z,15,12,null,.022); m.material.alphaTest=.5;
    mapStamp(art,x,z,15,12);
    if(pool) W.solid({x0:x-5,x1:x+5,z0:z-3,z1:z+3});
  }
}
const boundaryThemes=['crater','ruin','alpine','coast','mesa','tundra','oasis','grass'];
function wildRim(x,z,vertical,a,b,seed,spacing) {
  if ((!a&&!b)||(a&&!a.mobs)||(b&&!b.mobs)||a?.key===b?.key) return;
  const theme=boundaryThemes.find(key=>key===a?.key||key===b?.key);
  for(let i=0;i<spacing-1;i++) {
    const along=(i-(spacing-2)/2)*4.65, across=(rnd(i,3,seed)-.5)*6;
    if(Math.abs(along)<6.5&&a&&b) continue;
    const wx=x+(vertical?across:along), wz=z+(vertical?along:across);
    if(!CY.inside(wx,wz)||CY.water(wx,wz)) continue;
    const large=i%4!==0,art=biomeScenery[theme](i%3,large);
    const height=theme==='ruin'||theme==='crater'?2.5:theme==='coast'?1.65:theme==='mesa'?3.1:4.4;
    scenery(art,large?height*(.8+rnd(i,5,seed)*.34):height*.36,wx,wz,large?1.6:0,large?5.5:2);
  }
}
function wildBorders() {
  for (const vertical of [true,false]) {
    const edges=vertical?columns:rows, lanes=(vertical?rows:columns)*2;
    for(let edge=0;edge<=edges*2;edge++) for(let i=0;i<lanes;i++) {
      const x=room.x0+(vertical?edge:i+.5)*block,z=room.z0+(vertical?i+.5:edge)*block;
      const dx=vertical?.2:0,dz=vertical?0:.2;
      const a=cellAt(x-dx,z-dz),b=cellAt(x+dx,z+dz);
      // 原來的 84 公尺地帶仍沿原中央道路留缺口；切出的 42 公尺地帶各留一個路口。
      const shared=a?.size===tile&&b?.size===tile;
      if(shared&&i%2===1) continue;
      const offset=shared?block/2:0;
      wildRim(x+(vertical?0:offset),z+(vertical?offset:0),vertical,a,b,81+edge*lanes+i,shared?18:9);
    }
  }
}
function cityWalls(c) {
  const half=c.size/2-2, ranges=[[-half,-26],[-16,-5],[5,16],[26,half]];
  // 三個街廓的中央通行線。
  for (const vertical of [true,false]) for(const side of [-1,1]) {
    const locate=offset=>[c.x+(vertical?side*half:offset),c.z+(vertical?offset:side*half)];
    for (const [from,to] of ranges) {
      const [x,z]=locate((from+to)/2), w=vertical?.95:to-from, d=vertical?to-from:.95;
      W.box(x,0,z,w,1.4,d,'#858984',true);
      W.box(x,1.4,z,w+.14,.27,d+.14,'#a3ada6');
      mapRect('#5e6968',x,z,Math.max(1.8,w),Math.max(1.8,d));
      for(let u=from+1;u<to;u+=8) {
        const [px,pz]=locate(u);
        W.box(px,0,pz,1.23,1.88,1.23,'#596970');
        if (u===from+1) litBox(px,1.84,pz,.82,.19,.82,c.accent);
      }
    }
    for (const offset of [-26,-16,-5,5,16,26]) {
      const [x,z]=locate(offset);
      W.box(x,0,z,1.65,2.3,1.65,'#525f65',true);
      litBox(x,2.23,z,1.1,.21,1.1,c.accent);
      mapRect(c.accent,x,z,1.8,1.8);
    }
  }
}
function litBox(x,y,z,w,h,d,color) {
  const m = W.box(x,y,z,w,h,d,color);
  m.material.emissive.set(color);
  m.material.emissiveIntensity = .72;
  return m;
}
function terminal(x,z,accent,scale=1) {
  W.box(x,0,z,2.1*scale,2.5*scale,1.5*scale,'#253144',true);
  litBox(x,1.44*scale,z+.77*scale,1.72*scale,.78*scale,.04,accent);
  for(let i=0;i<3;i++) W.box(x-.3*scale,1.5*scale+i*.19*scale,z+.81*scale,(.72+i*.16)*scale,.06*scale,.035*scale,'#1b3b41');
}
const facades = new Map();
function facade(c, accent, style) {
  const key=c.key+accent+style;
  if (facades.has(key)) return facades.get(key);
  const art=A.cv(64,96), glow=A.cv(64,96), g=art.getContext('2d'), e=glow.getContext('2d');
  const colors=c.key==='bear'?['#403637','#594947','#74615a']:c.key==='bull'?['#283a44','#3b555d','#61747c']:['#252e3a','#3a4859','#5f7180'];
  const [black,metal,trim]=colors;
  px(g,metal,0,0,64,96); px(g,black,0,0,5,96); px(g,trim,6,0,2,96);
  px(g,trim,56,0,2,96); px(g,black,60,0,4,96);
  px(e,'#000000',0,0,64,96);
  for (let floor=0; floor<3; floor++) {
    const y=8+floor*24;
    px(g,trim,8,y,48,1); px(g,black,8,y+1,48,15);
    const count=style===1?2:4, width=style===1?18:8, pitch=style===1?22:11;
    for (let panel=0; panel<count; panel++) {
      const x=11+panel*pitch, lit=(floor*3+panel*5+style)%7<4;
      px(g,lit?'#526a77':'#34434f',x,y+2,width,11);
      px(g,lit?'#819c9f':trim,x+1,y+3,width-2,1);
      if (lit) px(e,accent,x+1,y+11,width-2,1);
    }
  }
  px(g,black,9,84,46,12); px(g,trim,13,83,38,2);
  px(g,metal,26,87,12,9); px(g,trim,31,88,2,8);
  px(e,accent,15,86,7,2); px(e,accent,42,86,7,2);
  if (style===2) { px(g,trim,48,0,3,84); px(e,accent,49,2,1,80); }
  const wall=new T.MeshLambertMaterial({map:W.tex(art),emissive:'#ffffff',emissiveMap:W.tex(glow),emissiveIntensity:.65});
  const roof=modelMaterial(metal);
  const materials=[wall,wall,roof,roof,wall,wall];
  facades.set(key,materials);
  return materials;
}
const modelMaterials=new Map(), modelGeometries=new Map(), rooflines=[];
function modelMaterial(color,glow=false) {
  const key=color+glow;
  if (!modelMaterials.has(key)) modelMaterials.set(key,new T.MeshLambertMaterial({
    color, flatShading:true, emissive:glow?color:0, emissiveIntensity:glow?.85:0,
  }));
  return modelMaterials.get(key);
}
function modelGeometry(key,make) {
  if (!modelGeometries.has(key)) modelGeometries.set(key,make());
  return modelGeometries.get(key);
}
function tower(c,x,z,h,accent,style) {
  const model=new T.Group(), w=9+style, d=7.5+style*.5;
  const frame='#657480', plate='#455462', inset='#303a48', bolt='#a7b4b5';
  model.position.set(x,0,z);
  const part=(geometry,material,u,y,v)=>{
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(u,y,v);
    model.add(mesh);
    return mesh;
  };
  const box=(u,y,v,W_,H,D_,color,glow=false)=>part(
    modelGeometry('box:'+W_+','+H+','+D_,()=>new T.BoxGeometry(W_,H,D_)),modelMaterial(color,glow),u,y,v);
  const tube=(u,y,v,rt,rb,length,color)=>part(
    modelGeometry('tube:'+rt+','+rb+','+length,()=>new T.CylinderGeometry(rt,rb,length,8)),modelMaterial(color),u,y,v);
  const armor=(u,y,v,W_,H,D_,color)=>{
    const geo=modelGeometry('plate:'+W_+','+H+','+D_,()=>{
      const outline=new T.Shape(), a=W_/2,b=D_/2,r=.55;
      outline.moveTo(-a+r,-b); outline.lineTo(a-r,-b); outline.lineTo(a,-b+r); outline.lineTo(a,b-r);
      outline.lineTo(a-r,b); outline.lineTo(-a+r,b); outline.lineTo(-a,b-r); outline.lineTo(-a,-b+r);
      const g=new T.ExtrudeGeometry(outline,{depth:H-.12,bevelSize:.06,bevelThickness:.06,bevelSegments:1,steps:1});
      return g.center().rotateX(-Math.PI/2);
    });
    return part(geo,modelMaterial(color),u,y,v);
  };
  armor(0,.28,0,w+.7,.56,d+.75,frame);
  part(modelGeometry('shell:'+w+','+h+','+d,()=>new T.BoxGeometry(w,h,d)),facade(c,accent,style),0,h/2,0);
  armor(0,h-.15,0,w+.45,.45,d+.45,frame);
  armor(0,h+.28,-.28,w*.85,.48,d*.82,plate);
  box(0,h+.56,-.35,w*.69,.13,d*.54,inset);
  for(const side of [-1,1]) {
    const u=side*(w/2+.17);
    box(u,h*.49,0,.35,h*.83,d*.8,plate);
    box(u+side*.2,h*.50,-.45,.08,h*.46,d*.48,inset);
    for(const v of [-1.4,-.7,0,.7]) {
      box(u+side*.25,h*.53,v,.15,h*.32,.19,frame).rotation.x=.21;
    }
    box(side*w*.36,h*.48,d/2+.24,.54,h*.81,.5,frame);
    for (const y of [h*.21,h*.71]) box(side*w*.36,y,d/2+.51,.35,.21,.12,bolt);
    box(side*w*.33,h+.63,-2,.36,.28,1.8,accent,true);
    box(side*w*.33,h*.82,d/2+.29,.48,.14,.09,accent,true);
  }
  const awning=box(0,2.17,d/2+.5,w*.53,.22,1.32,frame);
  awning.rotation.x=-.14;
  box(0,2.08,d/2+1.04,w*.42,.08,.11,accent,true);

  if (style===0) {
    tube(0,h+.69,-.6,.61,.78,.27,frame);
    tube(0,h+1.23,-.6,.12,.24,.99,plate);
    box(0,h+1.72,-.6,.27,.21,.28,accent,true);
    for(const v of [-.9,.48]) tube(-1.8,h+.81,v,.43,.51,.53,frame);
  } else if (style===1) {
    armor(0,h+.76,.15,4.5,.48,3.4,frame);
    box(0,h+1.032,.15,3.7,.10,2.65,inset);
    for (const v of [-.65,-.23,.19,.61,.99]) box(0,h+1.105,v,3.35,.11,.17,plate).rotation.x=.38;
  } else {
    for(const v of [-1.0,1.0]) {
      tube(0,h+.93,v,.49,.49,3.7,frame).rotation.z=Math.PI/2;
      for (const u of [-1.37,1.37]) tube(u,h+.93,v,.55,.55,.29,plate).rotation.z=Math.PI/2;
      box(0,h+1.41,v,1.2,.094,.17,accent,true);
    }
  }
  const pipePoints=[
    new T.Vector3(-w*.26,.52,-d/2-.24),new T.Vector3(-w*.26,h*.65,-d/2-.24),
    new T.Vector3(-w*.2,h*.83,-d/2-.24),new T.Vector3(w*.22,h*.83,-d/2-.24),
    new T.Vector3(w*.28,h*.89,-d/2-.24),new T.Vector3(w*.28,h+.34,-d/2+.52),
  ];
  part(new T.TubeGeometry(new T.CatmullRomCurve3(pipePoints,false,'centripetal'),24,.15,6,false),modelMaterial('#a48571'),0,0,0);
  for(const y of [1.4,2.2]) box(-w*.26,y,-d/2-.24,.42,.22,.42,frame);
  W.scene.add(model);
  W.solid({x0:x-w/2-.55,x1:x+w/2+.55,z0:z-d/2-.43,z1:z+d/2+.44});
  const bounds=new T.Box3().setFromObject(model);
  rooflines.push({model,bounds,fade:false});

  mapRect('#6c7575',x+.7,z+.7,w+2,d+2);
  mapRect('#465765',x,z,w,d);
  mapRect('#74858a',x,z,w*.76,d*.72);
  mapRect(accent,x,z+d*.28,w*.45,.55);
}
const sightline=new T.Ray(), aim=new T.Vector3(), hit=new T.Vector3();
CY.updateOcclusion = (camera,p) => {
  aim.set(p.x,1.2,p.z);
  sightline.origin.copy(camera.position);
  sightline.direction.subVectors(aim,sightline.origin).normalize();
  const distance=sightline.origin.distanceTo(aim);
  for (const entry of rooflines) {
    const fade=!!sightline.intersectBox(entry.bounds,hit) && sightline.origin.distanceTo(hit)<distance;
    if (fade===entry.fade) continue;
    entry.fade=fade;
    for (const mesh of entry.model.children) {
      const data=mesh.userData;
      if (!data.original) {
        data.original=mesh.material;
        const translucent = mat => {
          const faded=mat.clone();
          faded.transparent=true; faded.opacity=.24; faded.depthWrite=false;
          return faded;
        };
        data.translucent=Array.isArray(mesh.material)?mesh.material.map(translucent):translucent(mesh.material);
      }
      mesh.material=fade?data.translucent:data.original;
    }
  }
};
let dockShip, dockTime=0;
function buildMetro(c) {
  const id=metroKeys[c.key],{x,z}=halls[id];
  W.pickable(W.box(x,0,z,5,2.8,3.25,'#546561',true),id);
  W.pickable(W.box(x,2.79,z+.27,5.6,.46,3.7,'#748a80'),id);
  W.box(x,.1,z+1.64,2.8,2.12,.08,'#364e4f');
  W.box(x,.22,z+1.69,.12,1.9,.08,'#9ab5a8');
  litBox(x,2.31,z+1.72,3.6,.23,.13,c.accent);
  for (const side of [-1,1]) W.box(x+side*2.02,.2,z+1.78,.29,2.4,.34,'#9eaba0');
  litBox(x+1.62,1.18,z+1.72,.34,.32,.1,'#90eea3');
  W.box(x,.04,z+2.13,3.15,.13,.74,'#a6aea1');
  mapRect('#385956',x,z,5.8,3.9);
  mapRect(c.accent,x,z+1.6,3.7,.75);
}
const eyeOptics=[];
function buildEye(c,id) {
  const model=new T.Group(), gimbal=new T.Group(), optic=new T.Group();
  model.name=id+'-model'; model.position.set(c.x,0,c.z);
  gimbal.position.y=4.25; model.add(gimbal);
  gimbal.add(optic);
  const steel='#768594', alloy='#536775', armor='#364653', dark='#24323f', bolt='#b1c5cc';
  const part=(parent,geometry,color,x,y,z,glow=false)=>{
    const mesh=new T.Mesh(geometry,modelMaterial(color,glow));
    mesh.position.set(x,y,z); parent.add(mesh); return mesh;
  };
  const box=(parent,w,h,d,color,x,y,z,glow=false)=>part(parent,
    modelGeometry('eye-box:'+w+','+h+','+d,()=>new T.BoxGeometry(w,h,d)),color,x,y,z,glow);
  const barrel=(parent,r1,r2,len,color,x,y,z,segments=16)=>part(parent,
    modelGeometry('eye-barrel:'+r1+','+r2+','+len+','+segments,()=>new T.CylinderGeometry(r1,r2,len,segments)),color,x,y,z);
  const ring=(parent,r,width,color,x,y,z,glow=false)=>part(parent,
    modelGeometry('eye-ring:'+r+','+width,()=>new T.TorusGeometry(r,width,6,28)),color,x,y,z,glow);
  barrel(model,3.12,3.68,.54,alloy,0,.27,0,8).rotation.y=Math.PI/8;
  barrel(model,2.58,2.97,.33,steel,0,.65,0,8).rotation.y=Math.PI/8;
  barrel(model,1.37,1.8,1.62,armor,0,1.59,0,12);
  for(const side of [-1,1]) {
    const arm=box(model,.62,2.75,1.09,alloy,side*2.06,2.04,0);
    arm.rotation.z=side*.33;
    barrel(model,.59,.82,.52,steel,side*2.72,4.25,0).rotation.z=Math.PI/2;
    barrel(model,.39,.48,.22,dark,side*3.08,4.25,0,10).rotation.z=Math.PI/2;
    box(model,.75,.13,.13,c.accent,side*2.45,.82,1.53,true);
    const conduit=new T.CatmullRomCurve3([
      new T.Vector3(side*1.75,.55,-.77),new T.Vector3(side*1.92,1.32,-.99),
      new T.Vector3(side*2.48,2.35,-.95),new T.Vector3(side*2.75,3.58,-.63),
      new T.Vector3(side*2.61,4.04,-.35),
    ]);
    part(model,new T.TubeGeometry(conduit,20,.14,7,false),'#a7917c',0,0,0);
    for(const y of [1.52,2.66]) box(model,.43,.26,.34,armor,side*(y===1.52?2.02:2.56),y,-.87);
  }
  const shell=part(optic,new T.SphereGeometry(2.49,24,16),steel,0,0,0);
  shell.scale.z=.86;
  ring(gimbal,2.65,.14,alloy,0,0,-.16);
  ring(gimbal,2.59,.07,c.accent,0,0,-.04,true);
  for (let i=0;i<8;i++) {
    const angle=i*Math.PI/4,co=Math.cos(angle),si=Math.sin(angle);
    box(gimbal,.42,.72,.52,armor,co*2.52,si*2.52,-.14).rotation.z=angle;
    box(gimbal,.15,.33,.092,bolt,co*2.57,si*2.57,.14).rotation.z=angle;
    box(gimbal,.11,.24,.085,c.accent,co*2.37,si*2.37,.17,true).rotation.z=angle;
  }
  const bezel=barrel(optic,1.7,1.95,.45,dark,0,0,1.74,18);
  bezel.rotation.x=Math.PI/2;
  ring(optic,1.66,.105,bolt,0,0,1.98);
  ring(optic,1.46,.045,'#63aaff',0,0,2.006,true);
  const lens=part(optic,new T.SphereGeometry(1.49,24,16), '#29466e',0,0,1.99);
  lens.scale.z=.29;
  for(let i=0;i<12;i++) {
    const angle=i*Math.PI/6;
    box(optic,.072,.22,.065,i%3?'#719ccd':'#5fbaff',Math.cos(angle)*1.13,Math.sin(angle)*1.13,2.29,i%3===0).rotation.z=angle-Math.PI/2;
  }
  ring(optic,.83,.067,'#4698ff',0,0,2.38,true);
  const pupil=part(optic,new T.SphereGeometry(.65,24,14),'#1689ff',0,0,2.39,true);
  pupil.name=id+'-blue-pupil'; pupil.scale.z=.28;
  part(optic,new T.SphereGeometry(.23,12,8),'#b7eaff',-.21,.22,2.55,true).scale.z=.24;
  W.scene.add(model); W.pickable(model,id);
  W.solid({circle:true,x:c.x,z:c.z,rx:3.65,rz:3.65});
  mapRect('#466984',c.x,c.z,7,7);
  mapRect('#79cfff',c.x,c.z,2.3,2.3);
  eyeOptics.push({optic,c});
}
function buildSquadSquare() {
  const {x,z}=squadSquare, art=A.cv(96,72), ctx=art.getContext('2d');
  px(ctx,'#acb7aa',0,0,96,72);
  px(ctx,'#6c7c73',2,2,92,2); px(ctx,'#6c7c73',2,68,92,2);
  for(let row=7;row<67;row+=6) for(let col=4;col<93;col+=8) {
    px(ctx,(col+row)%3?'#bec4b7':'#a2ada0',col,row,7,5);
  }
  px(ctx,'#50646c',36,29,24,13); px(ctx,'#82c7cb',39,31,18,3);
  W.patch(art,x,z-1.4,20,15,null,.026);
  mapStamp(art,x,z-1.4,20,15);
  for(const side of [-1,1]) {
    W.box(x+side*9.1,0,z-2.8,.55,2.05,.55,'#596b70',true);
    litBox(x+side*9.1,1.84,z-2.8,.55,.22,.55,'#8be7ee');
    W.box(x+side*5.5,0,z-8.2,3.5,.82,1.5,'#758586',true);
  }
}
function hub(c) {
  const accent=c.accent,avenue=[-block,0,block],isCapital=c===capital;
  cityWalls(c);
  for (const [i,dx] of avenue.entries()) for (const [j,dz] of avenue.entries()) {
    if((!dx&&!dz)||(isCapital&&!dx&&dz===-block)) continue;
    const variant=(i+j*2)%3;
    const h=(isCapital?4.4:3.7)+((i*13+j*7)%5)*.44;
    tower(c,c.x+dx,c.z+dz,h,isCapital&&i%2?'#858cfa':accent,variant);
    const side=dx<0?-1:1;
    terminal(c.x+dx-side*8,c.z+dz+6,'#72ef9d',.8);
  }
  for(const [dx,dz] of [[-16,-12],[16,-12],[-16,6]]) {
    const x=c.x+dx,z=c.z+dz;
    terminal(x,z,'#72ef9d');
    W.box(x,0,z-2,.55,3.35,.55,'#566779');
    W.box(x,3.05,z-1.05,.61,.34,2.1,'#697986');
    litBox(x,3.28,z,.92,.26,.82,accent);
  }
  buildMetro(c);
  buildEye(c,isCapital?'cyberEye':c.key==='bear'?'bearEye':'bullEye');
  if (isCapital) {
    buildSquadSquare();
    const dock=halls.cyberDock;
    for(const side of [-1,1]) {
      W.box(dock.x+side*4.3,0,dock.z,1.7,4.35,1.8,'#303d50',true);
      litBox(dock.x+side*4.3,3.35,dock.z+.95,1.3,.24,.08,'#60f1c5');
    }
    W.pickable(W.box(dock.x,4.12,dock.z,10.6,.75,2.15,'#41536c'),'cyberDock');
    const pad=padArt();
    W.patch(pad,dock.x,dock.z+2,10,10,null,.026);
    mapStamp(pad,dock.x,dock.z+2,10,10);
    dockShip=W.spr(G.AIR.zeppelin(),3.65,dock.x-8,dock.z-2.3,3.25);
    dockShip.name='cyber-zeppelin';
    W.pickable(dockShip,'cyberDock');
  } else {
    const isBear=c.key==='bear', id=isBear?'cyberBear':'cyberBull';
    const serviceZ=halls[id].z;
    const facade=W.box(c.x,0,serviceZ,13,4.5,8,isBear?'#70483b':'#365562',true);
    W.pickable(facade,id);
    mapRect(isBear?'#a77552':'#557880',c.x,serviceZ,14,9);
    W.box(c.x,4.5,serviceZ,14,.46,9,isBear?'#a7734b':'#49737b');
    litBox(c.x,3.8,serviceZ+4.05,9,.75,.08,accent);
    for (const side of [-1,1]) {
      W.box(c.x+side*8,0,serviceZ,1.3,7.8,1.3,isBear?'#95715d':'#57868a',true);
      litBox(c.x+side*8,7.25,serviceZ,1.5,.31,1.5,accent);
      if(isBear) W.box(c.x+side*9,0,serviceZ+3.4,2.8,2.3,3.1,'#ab7259',true);
      else W.box(c.x+side*11,0,serviceZ+2.7,4.2,3.3,2.5,'#657d80',true);
    }
    for (const side of [-1,1]) {
      const x=c.x+side*11,z=c.z-15;
      if (isBear) {
        const tank = new T.Mesh(new T.CylinderGeometry(2.2,2.6,6.4,10),new T.MeshLambertMaterial({color:'#926045'}));
        tank.position.set(x,3.25,z); W.scene.add(tank);
        W.solid({x0:x-1.9,x1:x+1.9,z0:z-1.9,z1:z+1.9});
        for (const y of [1,4.85]) W.box(x,y,z,4.8,.35,4.5,'#584d4e');
        litBox(x,5.8,z+2,2.4,.28,.08,accent);
        W.box(x,5.3,z+3.5,.56,.55,3,'#786a62');
      } else {
        W.box(x,0,z,.75,6.8,.72,'#5f7890',true);
        W.box(x-side*2.7,6.6,z,6.2,.55,.9,'#6b8198');
        W.box(x-side*4.9,3.5,z,.16,3.6,.16,'#8fa7a6');
        W.box(x-side*4.9,2.1,z,1.2,1.4,1.2,'#687d79',true);
        litBox(x,6.44,z+.58,1.05,.18,.09,accent);
        W.box(x+side*2.7,0,z+1.4,2.65,1.82,1.7,'#596470',true);
      }
    }
  }
}
function padArt() {
  const c=A.cv(48,48), g=c.getContext('2d');
  px(g,'#8a9695',0,0,48,48); px(g,'#659f9c',2,2,44,44); px(g,'#89998f',4,4,40,40);
  for(let i=6;i<44;i+=4) { px(g,'#a8b2a4',6,i,35,1); px(g,'#b6c0ac',i,5,1,2); }
  px(g,'#72f4d7',13,12,4,24); px(g,'#72f4d7',31,12,4,24); px(g,'#72f4d7',17,22,14,4);
  return c;
}
CY.build = () => {
  const sea=A.cv(64,64), water=sea.getContext('2d');
  px(water,'#70a8af',0,0,64,64);
  for(let i=0;i<50;i++) {
    const u=Math.floor(rnd(i,1,43)*61),v=Math.floor(rnd(i,2,43)*63);
    px(water,i%4?'#78b1bb':'#87bdc2',u,v,2+i%5,1);
  }
  W.patch(sea,(room.x0+room.x1)/2,origin.z,columns*tile+120,rows*tile+120,[36,32],-.05);
  mapArt=A.cv(columns*tile*mapScale,rows*tile*mapScale);
  mapInk=mapArt.getContext('2d');
  mapInk.imageSmoothingEnabled=false;
  for (const c of cells) mapStamp(ground(c),c.x,c.z,c.size,c.size);
  for (const c of cells) {
    if (c.mobs) wild(c);
    else hub(c);
  }
  wildBorders();
  G.NC.build('cyberBase');
};
CY.tick = dt => {
  if (!dockShip || !CY.here()) return;
  dockTime+=dt;
  dockShip.position.y=3.25+Math.sin(dockTime*1.2)*.3;
  dockShip.material.rotation=Math.sin(dockTime*.8)*.015;
  for(const {optic,c} of eyeOptics) {
    if(Math.hypot(W.pos().x-c.x,W.pos().z-c.z)>45) continue;
    optic.rotation.y=.21*Math.sin(dockTime*.75);
    optic.rotation.x=.07*Math.sin(dockTime*.51);
  }
};
CY.openMap = () => {
  if (CY.here()) G.MM.openCyber(mapArt,room,[
    {...capital,icon:'⚓'}, {...districts.bear,icon:'♨'}, {...districts.bull,icon:'⚙'},
  ]);
};

const close=()=>`<button class="btn" data-close>${t('關閉')}</button>`;
const mapButton=()=>`<button class="btn gold" data-cyber-atlas>${t('查看基地地圖')}</button>`;
const talk=(title,body,buttons='')=>G.UI.modal(`<h2>${t(title)}</h2>${[].concat(body).map(line=>`<p>${t(line)}</p>`).join('')}<div class="mbtns">${close()}${mapButton()}${buttons}</div>`);
const transit=D.CYBER_TRANSIT;
const hasCard=()=>G.QI.owned(transit.card);
const eye=D.CYBER_EYE;
const stockButton=()=>`<button class="btn gold" data-cyber-service="exchange">📈 ${t('看納斯達克股票')}</button>`;
function atmRemaining(now) {
  const last=G.S.cyberAtmAt;
  return Number.isFinite(last)?Math.max(0,last+eye.atmCooldown-now):0;
}
function eyeTalk() {
  const body=['掃描完成。歡迎來到賽博實驗基地。三座城鎮的防護閘仍有供電。北方是雪山與凍原，東邊可沿草地抵達潮岸。南下穿過綠洲能前往熊市，向東南走則會到牛市。'];
  if(!hasCard()) { talk(halls.cyberEye.n,body); return; }
  body.push(eye.resident);
  const minutes=Math.ceil(atmRemaining(Date.now())/60000);
  if(minutes) body.push(t('距離下次領款還有 {h} 小時 {m} 分鐘。',{h:Math.floor(minutes/60),m:minutes%60}));
  talk(halls.cyberEye.n,body,`<button class="btn gold" data-cyber-service="atm" ${minutes?'disabled':''}>💰 ${t('ATM領錢')} · ${eye.atmGold}</button>`+stockButton());
}
function withdraw() {
  const p=W.pos(),[x,z]=halls.cyberEye.door;
  if(Math.hypot(p.x-x,p.z-z)>3.5) return;
  const now=Date.now();
  if(hasCard()&&!atmRemaining(now)) {
    G.S.cyberAtmAt=now;
    G.S.gold+=eye.atmGold;
    G.game.save();
    G.UI.hud();
    G.UI.toast(t('已從 ATM 領取 {n} 金幣。',{n:eye.atmGold}));
  }
  eyeTalk();
}

function metroMenu(from) {
  const options=hasCard()?Object.entries(districts).filter(([key])=>key!==from).map(([key,c])=>
    `<button class="btn gold" data-cyber-metro="${key}" data-metro-from="${from}">🚇 ${t(c.n)}</button>`
  ).join(''):'';
  G.UI.modal(`<h2>🚇 ${t(transit.name)} · ${t(districts[from].n)}</h2><p>${t(options?transit.open:transit.locked)}</p><div class="mbtns">${close()}${options}</div>`);
}
function rideMetro(from,to) {
  const source=halls[metroKeys[from]],dest=halls[metroKeys[to]];
  if(!source||!dest||from===to||!CY.here()) return;
  const p=W.pos();
  if(Math.hypot(p.x-source.door[0],p.z-source.door[1])>3.5) return;
  if(!hasCard()) { metroMenu(from); return; }
  if(G.MM.travelTo(dest.door)) G.UI.toast(t('捷運抵達「{n}」',{n:t(districts[to].n)}));
}
const oldEnter = G.AT.enter;
G.AT.enter = id => {
  if (id === 'cyberDock') { G.AT.open(); return true; }
  const station=Object.keys(metroKeys).find(key=>metroKeys[key]===id);
  if (station) { metroMenu(station); return true; }
  if (id === 'cyberEye') {
    if(G.MM.unlockTown('cyber')) G.UI.toast(t('已開啟賽博主城傳送點。'));
    eyeTalk();
    return true;
  }
  if (id==='bearEye'||id==='bullEye') { talk(halls[id].n,eye.market,stockButton()); return true; }
  if (id === 'cyberBear') {
    talk('熊市熱能工坊','熊市靠高原集熱塔度過沙暴。進城的人可以到工坊修整，老爐子也拿來替居民加熱飲水。', `<button class="btn" data-cyber-service="rest">${t('在暖站休息')}</button><button class="btn" data-cyber-service="smith">${t('武器盔甲店')}</button>`);
    return true;
  }
  if (id === 'cyberBull') {
    talk('牛市潮汐交易所','牛市用潮汐機替倉庫與港口供電。這裡收購各地運來的材料，行情寫在交易所的螢幕上。', `<button class="btn" data-cyber-service="exchange">${t('納斯達克交易所')}</button>`);
    return true;
  }
  return oldEnter(id);
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-cyber-atlas]')) CY.openMap();
  const ride=e.target.closest('[data-cyber-metro]');
  if(ride) rideMetro(ride.dataset.metroFrom,ride.dataset.cyberMetro);
  const service = e.target.closest('[data-cyber-service]')?.dataset.cyberService;
  if (service === 'atm') withdraw();
  if (service === 'rest') {
    const p=G.CB.player();
    p.hp=p.max; G.game.save(); G.UI.closeModal(); G.UI.hud();
    G.UI.toast(t('已在熊市暖站恢復體力。'));
  }
  if (service === 'smith' || service === 'exchange') { G.UI.closeModal(); G.UI.openSheet(service); }
});
})();
