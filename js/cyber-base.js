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
const level = Math.max(...D.FOREST.zones.map(q => q.lv[1]), ...D.FOREST.bosses.map(q => q.lv), ...D.QUEST_BOSSES.map(q => q.lv)) + 1;
const cells = layout.flatMap((line, row) => line.flatMap((key, col) => {
  if (!key) return [];
  const terrain = atlas[key], span = terrain.mobs ? 1 : 2, size = span*tile;
  const x0 = room.x0 + tile*col, z0 = room.z0 + tile*row;
  return [{ ...terrain, key, row, col, span, size, x0, z0, x1:x0+size, z1:z0+size,
    x:x0+size/2, z:z0+size/2, minLv:level+row*4+col*2 }];
}));
const districts = Object.fromEntries(cells.filter(c => !c.mobs).map(c => [c.key,c]));
D.SECRET_SCENES.rooms.cyberBase = { room, spawn: [0, origin.z + 25], nav: true };
CY.arrival = D.SECRET_SCENES.rooms.cyberBase.spawn;
CY.inside = (x, z) => x > room.x0 && x < room.x1 && z > room.z0 && z < room.z1;
const cellAt = (x,z) => cells.find(c => x>=c.x0 && x<c.x1 && z>=c.z0 && z<c.z1);
CY.safe = (x,z) => { const c = cellAt(x,z); return !!c && !c.mobs; };
const t = (s, p) => G.t(s, p);
const px = A.px;
const rnd = (i, j, seed) => A.hash(i,j,seed);
const halls = {
  cyberDock: { n: '賽博飛空艇站', x: 0, z: origin.z+20, icon: '⚓', door: CY.arrival, labelH: 5.5 },
  cyberEye: { n: '巨型機械眼球', x: 0, z: origin.z, icon: '◉', door: [0, origin.z+5.5], labelH: 10 },
  cyberBear: { n: '熊市熱能工坊', x: districts.bear.x, z: districts.bear.z, icon: '♨', door: [districts.bear.x,districts.bear.z+1.5], labelH: 8 },
  cyberBull: { n: '牛市潮汐交易所', x: districts.bull.x, z: districts.bull.z, icon: '⚓', door: [districts.bull.x,districts.bull.z+1.5], labelH: 8 },
};
for (const [id,p] of Object.entries(halls)) D.PLACES[id] = { ...p, small: true, talk: true };
D.TOWN_TP.cyber = { n: districts.capital.n, icon: '✈', rooms: () => ['cyberBase'], at: () => CY.arrival, ok: () => true };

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
A.registerMobArt(drawing);
for (const c of cells) if (c.mobs) {
  D.FOREST.zones.push({ n:c.n, cyber:true, x0:c.x0, x1:c.x1, z0:c.z0, z1:c.z1,
    lv:[c.minLv,c.minLv+5], depthZ:true, mobs:atlas[c.key].ids, noMap:true, skip:CYWater });
}
function shore(x,z) {
  const east = z < districts.bull.z0 ? room.x1-x - 21 - 6*Math.sin(z*.077) - 5*Math.cos(z*.031) : Infinity;
  const south = x >= -tile && x < tile ? room.z1-z - 16 - 5*Math.sin(x*.1) : Infinity;
  return Math.min(east,south);
}
function CYWater(x,z) {
  return CY.inside(x,z) && shore(x,z) < 0 && cellAt(x,z)?.key === 'coast';
}
CY.water = CYWater;

function urbanGround(g,c,size,seed) {
  for (let z=0; z<size; z+=2) for (let x=0; x<size; x+=2) {
    const dx=x/2-c.size/2, dz=z/2-c.size/2;
    const ns=Math.abs(dx-Math.max(-1,Math.min(1,Math.round(dx/42)))*42);
    const ew=Math.abs(dz-Math.max(-1,Math.min(1,Math.round(dz/42)))*42);
    const a=rnd(x,z,seed), asphalt=ns<4.7||ew<4.7, sidewalk=ns<6||ew<6;
    const plaza=Math.max(Math.abs(dx),Math.abs(dz))<13;
    let color;
    if (plaza) color=x%12===0||z%12===0?'#b0b5b2':a>.65?'#d0cbc0':'#c2c2b8';
    else if (asphalt) {
      color=a<.16?'#747d83':a>.86?'#8f9698':'#818a8d';
      if ((ns<.65 && ew>7 && z%15<7) || (ew<.65 && ns>7 && x%15<7)) color='#dad4a9';
      if ((ns<4.7 && ew>5 && ew<7 && x%4<2) || (ew<4.7 && ns>5 && ns<7 && z%4<2)) color='#e3e1d6';
    } else if (sidewalk) color=ns>5.5||ew>5.5?'#c8c2b2':'#b7b4a6';
    else {
      const stone=c.key==='bear'?['#b7a08a','#c3b09b','#a99783']:c.key==='bull'?['#a9b8b6','#bcc7bf','#96a7a7']:['#a9ada9','#bec1b7','#969e9b'];
      color=stone[x%10===0||z%10===0?2:a>.72?1:0];
    }
    px(g,color,x,z,2,2);
  }
  if (c.key === 'bull') {
    for (let z=13; z<size-12; z+=2) for (const bank of [53,size-54]) {
      if ([-42,0,42].some(lane=>Math.abs(z/2-c.size/2-lane)<7)) continue;
      px(g,'#738f91',bank-3,z,18,2); px(g,'#5c9eaa',bank,z,12,2);
      if (z%10===0) px(g,'#9ed4cf',bank+2,z,5,1);
    }
  }
  if(c.key==='bear') for(const x of [133,202]) {
    px(g,'#866d60',x,35,5,size-70); px(g,'#daa46f',x+1,36,2,size-72);
    for(let z=44;z<size-40;z+=11) px(g,'#f2c88d',x,z,4,2);
  }
}
function wildGround(g,c,size,seed) {
  for (let z=0; z<size; z+=2) for (let x=0; x<size; x+=2) {
    const wx=c.x0+x/2, wz=c.z0+z/2, a=rnd(x,z,seed);
    const wave=Math.sin(wx*.11)*Math.cos(wz*.13)+Math.sin((wz+wx)*.082);
    const path=Math.abs(x/2-c.size/2-Math.sin(wz*.075)*3)<1.9 || Math.abs(z/2-c.size/2-Math.sin(wx*.07)*3)<1.9;
    const street=c.key==='ruin'||c.key==='crater';
    let color=c.colors[wave>.65?1:wave<-.7?2:a<.09?3:a>.91?4:0];
    if (path) color=street?(a<.2?'#989790':'#a7a69b'):c.colors[a<.17?4:1];
    if (c.key==='coast') {
      const distance=shore(wx,wz);
      if (distance<0) color=distance>-1.2?'#e0eee2':distance>-4?'#91c6c2':a<.15?'#70aeb2':'#5d9eab';
      else if (distance<3) color='#c8b793';
    }
    px(g,color,x,z,2,2);
  }
}
function ground(c) {
  const size=c.size*2, tx=A.cv(size,size), g=tx.getContext('2d'), seed=c.row*columns+c.col+222;
  if(c.mobs) wildGround(g,c,size,seed);
  else urbanGround(g,c,size,seed);
  c.ground=tx;
  W.patch(tx,c.x,c.z,c.size,c.size,null,.01);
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
function wild(c) {
  const seed = c.row*columns+c.col+68;
  // 中央十字道路保持通行，兩側再放地貌與小徑景物。
  for (let i=0; i<35; i++) {
    const dx = (rnd(i,1,seed)-.5)*(c.size-8), dz = (rnd(i,2,seed)-.5)*(c.size-8);
    const x = c.x+dx, z = c.z+dz;
    if (Math.abs(dx)<7 || Math.abs(dz)<7 || CY.water(x,z)) continue;
    const big = i%4===0;
    W.spr(prop(c.key,c.colors,i%3), (big ? (c.key==='alpine'?12.5:8.4) : 3.2) + rnd(i,4,seed)*2, x,z);
    if (big) W.solid({ x0:x-1.15,x1:x+1.15,z0:z-.7,z1:z+.7 });
  }
  if (c.key === 'oasis' || c.key === 'crater') {
    for (const [dx,dz] of [[-18,-19],[18,19]]) {
      const tex = A.cv(64,48), ctx=tex.getContext('2d');
      const pool = c.key==='oasis';
      const outlines = [[2,21],[11,8],[22,6],[38,3],[53,11],[62,23],[55,37],[39,45],[24,42],[10,35]];
      polygon(ctx,pool?'#596f63':'#48353c',outlines);
      polygon(ctx,pool?'#3b817c':'#2d252e',outlines.map(([x,y])=>[32+(x-32)*.8,24+(y-24)*.75]));
      for(let i=0;i<15;i++) px(ctx,pool?'#74b1a0':'#76584b',12 + i*11%39,13+i*7%22,4,1);
      const m=W.patch(tex,c.x+dx,c.z+dz,15,12,null,.022);
      m.material.alphaTest=.5;
      if(pool) W.solid({x0:c.x+dx-5,x1:c.x+dx+5,z0:c.z+dz-3,z1:c.z+dz+3});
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
  for (let floor=0; floor<7; floor++) {
    const y=6+floor*12;
    px(g,trim,8,y,48,1); px(g,black,8,y+1,48,8);
    const count=style===1?2:4, width=style===1?18:8, pitch=style===1?22:11;
    for (let panel=0; panel<count; panel++) {
      const x=11+panel*pitch, lit=(floor*3+panel*5+style)%7<4;
      px(g,lit?'#526a77':'#34434f',x,y+2,width,6);
      px(g,lit?'#819c9f':trim,x+1,y+3,width-2,1);
      if (lit) px(e,accent,x+1,y+6,width-2,1);
    }
  }
  px(g,black,9,84,46,12); px(g,trim,13,83,38,2);
  px(g,metal,26,87,12,9); px(g,trim,31,88,2,8);
  px(e,accent,15,86,7,2); px(e,accent,42,86,7,2);
  if (style===2) { px(g,trim,48,0,3,84); px(e,accent,49,2,1,80); }
  const texture=canvas=>{
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace; tex.magFilter=T.NearestFilter;
    return tex;
  };
  const wall=new T.MeshLambertMaterial({map:texture(art),emissive:'#ffffff',emissiveMap:texture(glow),emissiveIntensity:.65});
  const roof=new T.MeshLambertMaterial({color:metal});
  const materials=[wall,wall,roof,roof,wall,wall];
  facades.set(key,materials);
  return materials;
}
function tower(c,x,z,h,accent,style) {
  const w=12+style*2.5, d=10+style, base=c.key==='bear'?'#51413e':c.key==='bull'?'#344b54':'#303947';
  const shell=W.box(x,0,z,w,h,d,base,true);
  shell.material.dispose(); shell.material=facade(c,accent,style);
  W.box(x,0,z,w+1,.55,d+1,'#768187',true);
  W.box(x,h-.48,z,w+.82,.48,d+.7,'#5c6a75');
  W.box(x,h,z,w*.64,1.5,d*.65,base);
  for (const side of [-1,1]) {
    W.box(x+side*w*.39,.62,z+d*.5+.24,.32,h-.9,.93,'#56616b');
    W.box(x+side*w*.33,h+.09,z-.85,1.7,.56,3.6,'#687783');
    litBox(x+side*w*.44,h-.25,z+d*.5+.38,.38,.12,.16,accent);
  }
  if (style===0) {
    W.box(x,h+1.45,z,.34,3.2,.34,'#6a7683');
    litBox(x,h+4.6,z,.51,.46,.51,accent);
  } else if (style===1) {
    W.box(x,h+1.45,z,w*.65,.46,d*.67,'#8b979a');
    W.box(x,h+1.9,z,w*.42,1,d*.47,base);
  } else {
    W.box(x,h+.08,z+d*.13,w*.4,.8,d*.28,'#778793');
    for (const vx of [-1,0,1]) W.box(x+vx*1.35,h+.91,z+d*.13,.85,.15,d*.21,'#333e4c');
  }
  W.box(x,2.8,z+d/2+.64,w*.64,.3,1.35,'#687782');
  litBox(x,2.66,z+d/2+1.15,w*.48,.12,.1,'#8fdec7');
}
function hub(c) {
  const accent=c.accent, avenue=[-65,-23,23,65], capital=c.key==='capital';
  for (const [i,x] of avenue.entries()) for (const [j,z] of avenue.entries()) {
    const variant=(i+j*2)%3;
    const h=(capital?14:7)+(i*13+j*7)%(capital?19:9);
    tower(c,c.x+x,c.z+z,h,capital&&i%2?'#858cfa':accent,variant);
    // 把配電櫃與行道護柱放在建築側邊，讓道路和各街廓出入口連通。
    const side=x<0?-1:1;
    terminal(c.x+x-side*11,c.z+z+7,'#72ef9d',.86);
    for (const offset of [-2,2]) W.box(c.x+x+offset,0,c.z+z+9,.26,.9,.26,'#819098');
  }
  for(const [dx,dz] of [[-10,-10],[10,-10],[-10,10],[10,10]]) {
    const x=c.x+dx, z=c.z+dz;
    terminal(x,z,'#72ef9d',c.key==='capital'?1.36:1);
    W.box(x,0,z-3,.62,3.7,.65,'#566779');
    W.box(x,3.3,z-1.6,.67,.44,3.3,'#697986');
    litBox(x,3.55,z,1.3,.32,1.2,accent);
  }
  if(c.key === 'capital') {
    W.box(0,0,c.z,7,.62,7,'#415065',true);
    W.box(0,.6,c.z,4.6,1.8,4.6,'#283443');
    const iris = new T.Mesh(new T.SphereGeometry(2.5,18,13),new T.MeshLambertMaterial({color:'#abbad0',emissive:'#4e6f82',emissiveIntensity:.26}));
    iris.position.set(0,4.55,c.z); W.scene.add(iris); W.pickable(iris,'cyberEye');
    const core = new T.Mesh(new T.CircleGeometry(1.42,22),new T.MeshBasicMaterial({color:'#65f4d6'}));
    core.position.set(0,4.55,c.z+2.13); W.scene.add(core); W.pickable(core,'cyberEye');
    const pupil = new T.Mesh(new T.SphereGeometry(.74,14,10),new T.MeshBasicMaterial({color:'#1b2e43'}));
    pupil.position.set(0,4.55,c.z+2.27); W.scene.add(pupil); W.pickable(pupil,'cyberEye');
    const ring = new T.Mesh(new T.TorusGeometry(3.2,.24,8,26),new T.MeshLambertMaterial({color:'#536579',emissive:'#3b706d'}));
    ring.position.set(0,4.55,c.z); W.scene.add(ring); W.pickable(ring,'cyberEye');
    for(const a of [-1,1]) {
      W.box(a*5,0,c.z+20,2.2,5,2,'#303d50',true);
      litBox(a*5,3.7,c.z+21.05,1.7,.27,.08,'#60f1c5');
      W.box(a*7,3.6,c.z+20,3.5,.6,.8,'#536172');
    }
    W.pickable(W.box(0,4.6,c.z+20,13,.85,2.4,'#41536c'),'cyberDock');
    W.patch(padArt(),0,c.z+24,12,12,null,.026);
  } else {
    const isBear=c.key==='bear', id=isBear?'cyberBear':'cyberBull';
    const facade=W.box(c.x,0,c.z-4,14,6,8,isBear?'#70483b':'#365562',true);
    W.pickable(facade,id);
    W.box(c.x,6,c.z-4,15,.54,9,isBear?'#a7734b':'#49737b');
    litBox(c.x,3.8,c.z+.05,9,.75,.08,accent);
    for (const side of [-1,1]) {
      W.box(c.x+side*8,0,c.z-4,1.3,7.8,1.3,isBear?'#95715d':'#57868a',true);
      litBox(c.x+side*8,7.25,c.z-4,1.5,.31,1.5,accent);
      if(isBear) W.box(c.x+side*10,0,c.z+4,2.8,2.3,3.1,'#ab7259',true);
      else W.box(c.x+side*11,0,c.z+2,4.2,3.3,2.5,'#657d80',true);
    }
    for (const side of [-1,1]) {
      const x = c.x+side*11, z = c.z + 16;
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
  px(g,'#263143',0,0,48,48); px(g,'#659299',2,2,44,44); px(g,'#3e4a61',4,4,40,40);
  px(g,'#72f4d7',13,12,4,24); px(g,'#72f4d7',31,12,4,24); px(g,'#72f4d7',17,22,14,4);
  return c;
}
let mapArt;
CY.build = () => {
  const overview=A.cv(columns*tile,rows*tile), g=overview.getContext('2d');
  g.imageSmoothingEnabled=false;
  for (const c of cells) {
    ground(c);
    if (c.mobs) wild(c);
    else hub(c);
    g.drawImage(c.ground,c.x0-room.x0,c.z0-room.z0,c.size,c.size);
    c.ground=null;
  }
  mapArt=overview.toDataURL();
};

const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const returnButton = () => `<button class="btn gold" data-mm-town="cyber">✈ ${t('飛回賽博主城')}</button>`;
CY.openMap = () => {
  const p=W.pos(), here=cellAt(p.x,p.z);
  G.UI.modal(`<h2>${t('賽博實驗基地')}</h2><div class="cyber-atlas" style="--cols:${columns};--rows:${rows};background-image:url('${mapArt}')">${cells.map(c => `<div class="${c.mobs?'wild':'city'}${c===here?' current':''}" style="grid-column:${c.col+1}/span ${c.span};grid-row:${c.row+1}/span ${c.span}"><b>${t(c.n)}</b><small>${c.mobs?'Lv '+c.minLv+'–'+(c.minLv+5):t('安全區')}</small></div>`).join('')}</div>
    <div class="mbtns">${close()}${here?returnButton():''}${G.AT.mapBtn(true)}</div>`);
};
const mapButton = () => `<button class="btn gold" data-cyber-atlas>${t('查看基地地圖')}</button>`;
const talk = (title, body, buttons='') => G.UI.modal(`<h2>${t(title)}</h2><p>${t(body)}</p><div class="mbtns">${close()}${mapButton()}${buttons}</div>`);
const oldEnter = G.AT.enter;
G.AT.enter = id => {
  if (id === 'cyberDock') { G.AT.open(); return true; }
  if (id === 'cyberEye') {
    talk('巨型機械眼球','掃描完成。歡迎來到賽博實驗基地。三座城鎮的防護閘仍有供電。北方是雪山與凍原，東邊可沿草地抵達潮岸。南下穿過綠洲能前往熊市，向東南走則會到牛市。');
    return true;
  }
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
  const service = e.target.closest('[data-cyber-service]')?.dataset.cyberService;
  if (service === 'rest') {
    const p=G.CB.player();
    p.hp=p.max; G.game.save(); G.UI.closeModal(); G.UI.hud();
    G.UI.toast(t('已在熊市暖站恢復體力。'));
  }
  if (service === 'smith' || service === 'exchange') { G.UI.closeModal(); G.UI.openSheet(service); }
});
})();
