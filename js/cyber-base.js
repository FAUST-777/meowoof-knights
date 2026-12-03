// 賽博實驗基地：獨立 5×5 區域，中央港區和南端兩城是安全區。
(function () {
const { A, D, W } = G, T = THREE, CY = G.CY = {};
const tile = 72, room = { x0: -180, x1: 180, z0: -2480, z1: -2120 };
const origin = { x: 0, z: -2300 };
const center = (col, row) => ({ x: room.x0 + tile * (col + .5), z: room.z0 + tile * (row + .5) });
const layout = [
  ['alpine', 'alpine', 'alpine', 'tundra', 'grass'],
  ['alpine', 'ruin', 'ruin', 'crater', 'grass'],
  ['mesa', 'ruin', 'capital', 'crater', 'coast'],
  ['mesa', 'ruin', 'ruin', 'crater', 'coast'],
  ['bear', 'mesa', 'oasis', 'coast', 'bull'],
];
const atlas = {
  alpine: { n: '冰雪高山', colors: ['#bed4db','#dbe5df','#91aebc','#658394','#afc7d0'], accent: '#b1f0eb',
    mobs: [['冰晶角羊','goat'],['裂脊雪豹','cat'],['霜翼雪鴞','bird'],['凍甲雪兔','hare']] },
  tundra: { n: '寒冷平原', colors: ['#879093','#a7a69b','#747d80','#646f76','#bec8c1'], accent: '#9cf8ae',
    mobs: [['荒寒麝牛','ox'],['螢腱極狐','fox'],['鑽冰旅鼠','rat'],['白噪雷鳥','bird']] },
  grass: { n: '青草綠地', colors: ['#53714f','#70955a','#3e6547','#34523e','#89a56d'], accent: '#ff8ba3',
    mobs: [['電角草鹿','goat'],['菌背野豬','boar'],['裂皮野兔','hare'],['螢翅草蜢','bug']] },
  ruin: { n: '廢棄街道', colors: ['#474855','#65656c','#303541','#393740','#85807a'], accent: '#d49dff',
    mobs: [['纜線鼠','rat'],['玻璃翅鴿','bird'],['接合野犬','fox'],['合金裂背蟑螂','bug']] },
  crater: { n: '核彈轟炸街道', colors: ['#514646','#6b554c','#353039','#392c31','#8a6a50'], accent: '#dfff64',
    mobs: [['灰燼巨鴉','bird'],['螢囊輻鼠','rat'],['熔甲蠍','scorpion'],['雙尾塵蜥','lizard']] },
  mesa: { n: '沙漠高原', colors: ['#ab7957','#c09268','#936345','#724d42','#e0ac76'], accent: '#64f2e7',
    mobs: [['磁瘤羚羊','goat'],['砾甲角蜥','lizard'],['砂晶毒蠍','scorpion'],['鏡翼禿鷹','bird']] },
  oasis: { n: '沙漠綠洲', colors: ['#83946b','#a7af7a','#708969','#526d56','#c9b77e'], accent: '#f6b3fa',
    mobs: [['根脈水蛙','frog'],['苔囊水蛇','snake'],['共生水龜','turtle'],['光冠白鷺','bird']] },
  coast: { n: '海邊海灘', colors: ['#beab8c','#d2c4a2','#9c8c77','#897e6e','#ddcead'], accent: '#ff9b70',
    mobs: [['珊瑚寄居蟹','crab'],['電刺潮汐鰩','ray'],['塑膜海鷗','bird'],['銅殼海龜','turtle']] },
  capital: { n: '賽博主城', colors: ['#232f3e','#344452','#1b2531','#434e63','#657181'], accent: '#56fbd1' },
  bear: { n: '熊市', colors: ['#755548','#896345','#573f3b','#433437','#ab7858'], accent: '#ffad71' },
  bull: { n: '牛市', colors: ['#42636a','#63848a','#314a57','#2a3c4d','#8cb4ae'], accent: '#63edda' },
};
const level = Math.max(...D.FOREST.zones.map(q => q.lv[1]), ...D.FOREST.bosses.map(q => q.lv), ...D.QUEST_BOSSES.map(q => q.lv)) + 1;
const cells = layout.flatMap((line, row) => line.map((key, col) => ({ ...center(col,row), key, row, col, ...atlas[key] })));
D.SECRET_SCENES.rooms.cyberBase = { room, spawn: [0, origin.z + 25], nav: true };
CY.arrival = D.SECRET_SCENES.rooms.cyberBase.spawn;
CY.inside = (x, z) => x > room.x0 && x < room.x1 && z > room.z0 && z < room.z1;
const cellAt = (x, z) => CY.inside(x,z) ? cells[Math.floor((z-room.z0)/tile)*5 + Math.floor((x-room.x0)/tile)] : null;
CY.safe = (x,z) => { const c = cellAt(x,z); return !!c && !c.mobs; };
const t = (s, p) => G.t(s, p);
const px = A.px;
const rnd = (i, j, seed) => A.hash(i,j,seed);
const halls = {
  cyberDock: { n: '賽博飛空艇站', x: 0, z: origin.z+20, icon: '⚓', door: [0, origin.z+25], labelH: 5.5 },
  cyberEye: { n: '巨型機械眼球', x: 0, z: origin.z, icon: '◉', door: [0, origin.z+5.5], labelH: 10 },
  cyberBear: { n: '熊市熱能工坊', x: -144, z: -2156, icon: '♨', door: [-144,-2154.5], labelH: 8 },
  cyberBull: { n: '牛市潮汐交易所', x: 144, z: -2156, icon: '⚓', door: [144,-2154.5], labelH: 8 },
};
for (const [id,p] of Object.entries(halls)) D.PLACES[id] = { ...p, small: true, talk: true };
D.TOWN_TP.cyber = { n: halls.cyberDock.n, icon: '⚓', rooms: () => ['cyberBase'], at: () => CY.arrival, ok: () => true };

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
  const start = level + c.row * 4 + c.col * 2;
  D.FOREST.zones.push({ n: c.n, cyber: true, x0: c.x-tile/2, x1: c.x+tile/2, z0: c.z-tile/2, z1: c.z+tile/2,
    lv: [start, start+5], depthZ: true, mobs: atlas[c.key].ids, noMap: true,
    skip: (x,z) => c.key === 'coast' && CY.water(x,z) });
}
CY.water = (x,z) => (x > 168 && z > -2336 && z < -2192) || (z > -2133 && x >= 36 && x < 108);

function ground(c) {
  const size = 144, tx = A.cv(size,size), g = tx.getContext('2d'), seed = c.row * 5 + c.col + 222;
  px(g,c.colors[0],0,0,size,size);
  for (let z = 0; z < size; z += 2) for (let x = 0; x < size; x += 2) {
    const wave = Math.sin((x+seed)*.083) * Math.cos((z-seed)*.099) + Math.sin((z+x)*.043);
    const a = rnd(x,z,seed), road = Math.abs(x-72)<7 || Math.abs(z-72)<7;
    const city = !c.mobs, street = c.key === 'ruin' || c.key === 'crater';
    let color = c.colors[wave > .65 ? 1 : wave < -.7 ? 2 : a < .09 ? 3 : a > .91 ? 4 : 0];
    if (road) color = c.colors[city || street ? 2 : a < .17 ? 4 : 1];
    if (city && (x % 12 === 0 || z % 12 === 0)) color = c.colors[2];
    const wx = c.x-tile/2+x/2, wz = c.z-tile/2+z/2;
    if (CY.water(wx,wz)) color = a < .15 ? '#679fa4' : a > .86 ? '#457f8b' : '#367181';
    px(g,color,x,z,2,2);
  }
  if (c.key === 'bull') {
    for (let z=6; z<139; z+=2) for (const bank of [29,108]) {
      if (Math.abs(z-72)<10) continue;
      px(g,'#263e49',bank-3,z,13,2); px(g,'#386571',bank,z,8,2);
      if (z%10===0) px(g,'#5d9c9f',bank+2,z,4,1);
    }
    for (const x of [26,105]) for(let i=0;i<8;i++) px(g,'#9ab2ae',x+i*2,64,1,16);
  }
  if (c.key === 'bear') {
    for (const x of [45,97]) {
      px(g,'#3b3740',x,18,5,109); px(g,'#b97653',x+1,21,2,103);
      for(let z=24;z<124;z+=11) px(g,'#e6a76e',x,z,4,2);
    }
  }
  if (c.key === 'ruin' || c.key === 'crater' || c.key === 'capital') {
    for (let x = 5; x < 144; x += 15) {
      px(g,c.colors[4],x,71,6,1); px(g,c.colors[4],71,x,1,6);
    }
  }
  W.patch(tx,c.x,c.z,tile,tile,null,.01);
  if (CY.water(c.x+30,c.z)) W.solid({x0:168,x1:180,z0:c.z-36,z1:c.z+36});
  if (CY.water(c.x,c.z+31)) W.solid({x0:c.x-36,x1:c.x+36,z0:-2133,z1:-2120});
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
  const seed = c.row*5+c.col+68;
  // 中央十字道路保持通行，兩側再放地貌與小徑景物。
  for (let i=0; i<25; i++) {
    const dx = (rnd(i,1,seed)-.5)*66, dz = (rnd(i,2,seed)-.5)*66;
    const x = c.x+dx, z = c.z+dz;
    if (Math.abs(dx)<6 || Math.abs(dz)<6 || CY.water(x,z)) continue;
    const big = i%4===0;
    W.spr(prop(c.key,c.colors,i%3), (big ? 7.3 : 2.8) + rnd(i,4,seed)*2, x,z);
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
function tower(x,z,h, accent, base='#263040') {
  const w=7+(h%3)*.75, d=6;
  W.box(x,0,z,w,h,d,base,true);
  W.box(x,h-.65,z,w+.6,.48,d+.6,'#344256');
  W.box(x,h,z,w*.56,1.3,d*.6,'#3a4a5b');
  for (let i=1;i<h-1;i+=1.55) litBox(x,i,z+d/2+.05,w*.76,.13,.06,accent);
  litBox(x-w/2+.3,1.3,z+d/2+.06,.12,h-2,.06,accent);
}
function hub(c) {
  const accent = c.accent, dx = [-27,-17,17,27], dz=[-26,-16,13,25];
  for (const [i,x] of dx.entries()) for (const [j,z] of dz.entries()) {
    if (c.key !== 'capital' && (i+j)%3===0) continue;
    const h = (c.key==='capital'?9:4) + (i*13+j*7)%((c.key==='capital')?15:6);
    tower(c.x+x,c.z+z,h,c.key==='capital' && i%2 ? '#6f76fa' : accent,c.key==='bear'?'#4b3938':c.key==='bull'?'#365762':'#263040');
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
CY.build = () => {
  const color = '#46505e';
  for (const c of cells) { ground(c); if (c.mobs) wild(c); else hub(c); }
  for (let i=0;i<5;i++) {
    const x = center(i,0).x, z = center(0,i).z;
    for (const side of [-1,1]) {
      W.box(x,0,origin.z+side*179.8,72,1.1,.62,color);
      W.box(side*179.8,0,z,.62,1.1,72,color);
    }
  }
};

const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
CY.openMap = () => {
  const p=W.pos(), here=cellAt(p.x,p.z);
  G.UI.modal(`<h2>${t('賽博實驗基地')}</h2><div class="cyber-atlas">${cells.map(c => `<div class="${c.mobs?'wild':'city'}${c===here?' current':''}"><b>${t(c.n)}</b><small>${c.mobs ? 'Lv ' + (level+c.row*4+c.col*2) + '–' + (level+c.row*4+c.col*2+5) : t('安全區')}</small></div>`).join('')}</div>
    <div class="mbtns">${close()}${G.AT.mapBtn(true)}</div>`);
};
const mapButton = () => `<button class="btn gold" data-cyber-atlas>${t('查看基地地圖')}</button>`;
const talk = (title, body, buttons='') => G.UI.modal(`<h2>${t(title)}</h2><p>${t(body)}</p><div class="mbtns">${close()}${mapButton()}${buttons}</div>`);
const oldEnter = G.AT.enter;
G.AT.enter = id => {
  if (id === 'cyberDock') { G.AT.open(); return true; }
  if (id === 'cyberEye') {
    talk('巨型機械眼球','掃描完成。歡迎來到賽博實驗基地。三座城鎮的防護閘仍有供電。離開城鎮前請確認路線：北面結冰，東邊的炸毀街道仍有異常訊號。');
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
