// 台北 101 瞭望台。場地與城市遺跡以電梯連通，中央留給後續的任務戰。
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, O = G.OBS = {};
const room = D.OBSERVATORY.room, px = A.px, rand = A.hash;
const middle = (room.z0 + room.z1) / 2;

O.contains = (x, z) => x > room.x0 && x < room.x1 && z > room.z0 && z < room.z1;

function skyline() {
  const c = A.cv(480, 148), g = c.getContext('2d');
  const sky = [[137,158,181],[180,191,195],[229,200,166]];
  for (let y = 0; y < 116; y += 3) {
    const segment = y < 57 ? 0 : 1, blend = (y - segment * 57) / 58;
    const color = sky[segment].map((v,i) => Math.round(v + (sky[segment+1][i] - v)*blend));
    px(g,0,y,c.width,3,`rgb(${color.join(',')})`);
  }
  px(g, 0, 115, c.width, 33, '#a9a6a0');
  for (const [x,y,w] of [[27,33,74],[132,51,96],[289,27,82],[386,62,71]]) {
    px(g,x,y,w,2,'#d4c9be'); px(g,x+12,y-3,w-25,3,'#c8c7c5');
  }
  for (let x = 0; x < c.width; x++) {
    const y = 82 + Math.floor(Math.sin(x / 27) * 5 + Math.sin(x / 12) * 3);
    px(g, x, y, 1, 48, '#9da8a6');
  }
  for (let layer = 0; layer < 3; layer++) {
    const colors = ['#8d99a2','#748692','#556d7c'];
    const base = 106 + layer * 19;
    for (let i = 0, x = -5; x < c.width; i++) {
      const w = 5 + Math.floor(rand(i, layer, 50) * (10 + layer * 3));
      const h = 5 + Math.floor(rand(i, layer, 62) * (15 + layer * 7));
      const y = base - h;
      px(g, x, y, w, h, colors[layer]);
      px(g, x, y, w - 1, 1, ['#a8adb1','#9ba6a7','#869aa3'][layer]);
      px(g, x + w - 2, y + 2, 2, h - 2, ['#858f98','#687886','#495e6b'][layer]);
      if (layer >= 1) for (let row = y + 4; row < base - 1; row += 4) {
        for (let col = x + 2; col < x + w - 3; col += 4) {
          if (rand(col, row, 63) > 0.4) px(g,col,row,1,1,layer === 2 ? '#cfbc98' : '#b9b5a7');
        }
      }
      if (h > 20 && i % 4 === 0) px(g, x + Math.floor(w / 2), y - 5, 1, 5, '#596e7b');
      x += w + 2 + i % 3;
    }
  }
  return c;
}

function deckFloor(width, depth) {
  const c = A.cv(width * 8, depth * 8), g = c.getContext('2d');
  const w = c.width, h = c.height, cx = w / 2, cy = h / 2;
  const palette = ['#9ca9a6','#9faeaa','#a6b4ad','#a1aca8','#a8b1a7'];
  for (let y = 0; y < h; y += 16) for (let x = -16; x < w; x += 24) {
    const left = x + (y / 16 % 2) * 12;
    px(g,left,y,24,16,'#829394');
    px(g,left+1,y+1,23,15,palette[Math.floor(rand(x,y,78)*palette.length)]);
    px(g,left+2,y+1,21,1,'#b6c1b5');
    for (let i = 0; i < 7; i++) {
      const a = left + 2 + Math.floor(rand(x+i,y,79)*20), b = y + 3 + Math.floor(rand(x,y+i,80)*11);
      px(g,a,b,1+i%3,1,i%2 ? '#adb9ae' : '#99a7a0');
    }
  }
  for (const [r,color,line] of [[130,'#758e91',4],[124,'#cfbb88',2],[112,'#90a8a8',2],[46,'#c6b486',2]]) {
    g.strokeStyle = color; g.lineWidth = line;
    g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const phi = i * Math.PI / 6, x = Math.round(cx + Math.cos(phi)*118), y = Math.round(cy + Math.sin(phi)*118);
    px(g,x-2,y-2,5,5,i%3 ? '#c2b083' : '#e0c695');
  }
  px(g,cx-1,cy-19,3,39,'#ccb982'); px(g,cx-19,cy-1,39,3,'#ccb982');
  for (const x of [10,w-12]) px(g,x,10,2,h-20,'#c5b787');
  for (const y of [10,h-12]) px(g,10,y,w-20,2,'#c5b787');
  return c;
}

function makeLift(place, entrance) {
  const frame = new T.Group(), x = place.x, z = place.z;
  const parts = [[0,0,0,3.6,3.7,.4,0x50656c],[-1.57,0,.25,.28,3.55,.42,0x9aacaa],
    [1.57,0,.25,.28,3.55,.42,0x9aacaa],[0,3.35,.25,3.3,.35,.48,0x9aacaa],
    [0,.16,.26,2.8,2.94,.08,0x6f898f],[0,.18,.34,.07,2.8,.07,0x364e58],
    [0,3.13,.39,.7,.15,.08,0xd7bc7e],[0,0,1.03,3.1,.13,1.22,0xb0a78f]];
  for (const [dx,y,dz,w,h,d,color] of parts) frame.add(W.box(x+dx,y,z+dz,w,h,d,color));
  frame.name = entrance ? 'observatory-entrance' : 'observatory-exit';
  W.scene.add(frame);
  W.pickable(frame, entrance ? 'observatory' : 'observatoryExit');
  W.solid({x0:x-1.7,x1:x+1.7,z0:z-.34,z1:z+.42});
  return frame;
}

O.build = function () {
  makeLift(D.PLACES.observatory, true);
  const width = room.x1 - room.x0, depth = room.z1 - room.z0;
  W.box(0,-2.65,middle,width,2.6,depth,0x647a80);
  W.box(0,-.32,middle,width+.15,.28,depth+.15,0x9ca6a0);
  const floor = W.patch(deckFloor(width,depth),0,middle,width,depth,[1,1],0);
  floor.name = 'observatory-floor';
  const side = (axis, fixed, start, end) => {
    const alongX = axis === 'x', mid = (start+end)/2;
    const build = (at, y, len, h, thick, color) => W.box(alongX?at:fixed,y,alongX?fixed:at,
      alongX?len:thick,h,alongX?thick:len,color);
    build(mid,0,end-start,.29,.30,0x708289);
    build(mid,1.22,end-start,.14,.27,0xc0b69a);
    build(mid,1.13,end-start,.07,.20,0x819a9d);
    for(let at=start+.3;at<end;at+=4) {
      build(at,.29,.18,.93,.22,0x859b9e);
      if (Math.round(at-start)%8===0) build(at,1.36,.28,.16,.28,0xe2c78b);
    }
  };
  for (const x of [room.x0+.25,room.x1-.25]) side('z',x,room.z0+.25,room.z1-.25);
  for (const z of [room.z0+.25,room.z1-.25]) side('x',z,room.x0+.25,room.x1-.25);

  const city = new T.Mesh(new T.PlaneGeometry(184,57),
    new T.MeshBasicMaterial({map:W.tex(skyline()),fog:false,side:T.DoubleSide}));
  city.name = 'observatory-skyline';
  city.position.set(0,12,room.z0-23);
  W.scene.add(city);
  const haze = new T.Mesh(new T.PlaneGeometry(170,105),
    new T.MeshBasicMaterial({color:0x8b9da5,fog:false}));
  haze.rotation.x=-Math.PI/2; haze.position.set(0,-13,middle-10); W.scene.add(haze);
  for(let i=0;i<50;i++) {
    const x=(rand(i,2,86)-.5)*142, z=room.z0-20+rand(i,3,86)*34;
    const h=2+rand(i,4,86)*8, w=2+rand(i,5,86)*5, d=2+rand(i,6,86)*4;
    W.box(x,-13,z,w,h,d,[0x748990,0x8b989b,0x677d87][i%3]);
    W.box(x,-13+h,z,w*.94,.13,d*.94,0xa4aeab);
  }
  makeLift(D.PLACES.observatoryExit, false);
};

O.travel = function (goingUp) {
  const p = W.pos();
  const source = D.PLACES[goingUp ? 'observatory' : 'observatoryExit'].door;
  if (Math.hypot(p.x-source[0],p.z-source[1]) > 2.4) return;
  const [x,z] = goingUp ? [0,room.z1-10] : D.PLACES.observatory.door;
  W.teleport(x,z);
  G.S.pos = {x,z};
  G.game.save();
  G.UI.hud();
};
})();
