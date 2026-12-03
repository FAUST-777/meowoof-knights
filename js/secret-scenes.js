// 獨立的隱藏任務場地；登場 Boss 和裝備獎勵由後續劇情配置。
window.G = window.G || {};
(function () {
const { A, D, W } = G, T = window.THREE, SC = G.SC = {};
const { rooms, links } = D.SECRET_SCENES, px = A.px, rand = A.hash;
const groups = {}, roomKeys = Object.keys(rooms);

SC.roomAt = (x,z) => roomKeys.find(key => {
  const { x0,x1,z0,z1 } = rooms[key].room;
  return x > x0 && x < x1 && z > z0 && z < z1 && (rooms[key].walkable?.(x, z) ?? true);
});

// 第 100 輪：運河之都和左右淺灘互相看得到；第 129 輪：凱莫堡廣場和左右下三塊怪物地圖也是
SC.linked = (a, b) => !!a && !!b && [D.CANAL_ROOMS || [], D.KAER_ROOMS || [], D.KC_ROOMS || []] /* 第 137 輪：城堡＋隱藏迴廊 */.some(g => g.includes(a) && g.includes(b));
SC.visibleRoom = function (active) {
  for (const [key,group] of Object.entries(groups)) group.visible = active === key || SC.linked(active, key);
};

function texture(w, h, draw) {
  const c = A.cv(w,h), g = c.getContext('2d');
  draw(g,w,h);
  return c;
}

function poly(g,color,points) {
  g.fillStyle=color; g.beginPath(); g.moveTo(...points[0]);
  for (const point of points.slice(1)) g.lineTo(...point);
  g.closePath(); g.fill();
}

function floor(key) {
  const r = rooms[key].room, w=r.x1-r.x0, h=r.z1-r.z0;
  const c = texture(w*8,h*8,(g,W_,H_) => {
    const colors = key === 'cargo' ? ['#405759','#39494f','#587176','#788b81'] :
      key === 'crater' ? ['#594a48','#594b4a','#75605a','#c18465'] : ['#4c5268','#414957','#666b84','#92a2aa'];
    px(g,0,0,W_,H_,colors[0]);
    for(let y=0;y<H_;y+=20) for(let x=0;x<W_;x+=24) {
      const x0=x-(y/20%2)*12;
      px(g,x0,y,24,1,colors[1]); px(g,x0,y,1,20,colors[1]);
      px(g,x0+1,y+1,22,1,colors[2]);
      for(let i=0;i<6;i++) px(g,x0+2+Math.floor(rand(x+i,y,88)*20),y+3+Math.floor(rand(y+i,x,89)*15),
        1+i%4,1,i%3?colors[2]:colors[1]);
    }
    const [bx,bz]=rooms[key].bossSpawn;
    const cx=(bx-r.x0)*8,cy=(bz-r.z0)*8;
    for (const [radius,color] of [[70,colors[1]],[65,colors[3]],[57,colors[2]]]) {
      g.strokeStyle=color; g.lineWidth=2; g.beginPath(); g.arc(cx,cy,radius,0,Math.PI*2); g.stroke();
    }
    if(key==='cargo') {
      for(const y of [19,H_-25]) for(let x=14;x<W_-15;x+=18) {
        poly(g,'#b69b63',[[x,y],[x+7,y],[x+1,y+5],[x-6,y+5]]);
      }
      px(g,16,H_/2-48,W_-32,2,'#849e9a'); px(g,16,H_/2+46,W_-32,2,'#849e9a');
    }
    if(key==='crater') for(let i=0;i<29;i++) {
      const s=i%2?1:-1,x=W_/2+s*(W_*.27+rand(i,2,86)*W_*.18),y=24+rand(i,3,86)*(H_-48);
      const pts=[[x,y],[x+s*8,y+4],[x+s*16,y-2],[x+s*30,y+5],[x+s*11,y+4]];
      poly(g,'#3c373a',pts); poly(g,'#d08562',[[x+s*4,y],[x+s*14,y],[x+s*27,y+4],[x+s*11,y+3]]);
    }
    if(key==='lab') for(const x of [12,W_-15]) px(g,x,12,3,H_-24,'#779ca8');
  });
  W.patch(c,(r.x0+r.x1)/2,(r.z0+r.z1)/2,w,h,[1,1],0).name='secret-floor-'+key;
}

function egg(i) {
  return texture(18,23,g=>{
    poly(g,'#23282c',[[2,18],[3,11],[6,4],[9,2],[12,4],[15,10],[17,17],[15,21],[4,21]]);
    poly(g,i%2?'#74685d':'#625e50',[[4,17],[5,10],[8,5],[11,4],[14,12],[15,18],[12,20],[6,20]]);
    poly(g,'#a79876',[[5,16],[7,8],[9,5],[11,6],[10,12],[8,17]]);
    poly(g,'#403a38',[[6,7],[9,4],[13,7],[11,10],[8,9]]);
    px(g,8,6,3,1,'#a9a37b'); px(g,9,7,2,1,'#c0ce86');
    px(g,9,8,1,7,'#776359');px(g,10,12,2,1,'#b2bd83');px(g,12,15,2,1,'#8b9b70');
    px(g,6,11,1,1,'#8ca274');px(g,12,9,1,2,'#8ca274');
    px(g,4,20,11,1,'#3d4f43');
  });
}

function crystal(i) {
  return texture(23,30,g=>{
    const base = i%2?'#897bc0':'#67aabd';
    poly(g,'#33344c',[[2,26],[4,18],[8,21],[11,6],[15,1],[19,9],[20,20],[22,24],[20,28],[3,29]]);
    poly(g,base,[[8,26],[12,7],[15,3],[18,10],[18,23],[20,25],[15,28]]);
    poly(g,i%2?'#cfbbed':'#b8dfdb',[[13,8],[15,4],[16,11],[13,24],[10,26]]);
    poly(g,i%2?'#766ba6':'#507c91',[[4,26],[5,19],[8,22],[10,27]]);
    px(g,17,14,2,1,'#dad1eb');px(g,19,7,1,1,'#c4dedc');
  });
}

function wallPanel(lab) {
  return texture(36,27,(g,w,h)=>{
    px(g,0,0,w,h,lab?'#485466':'#25383f'); px(g,1,1,w-2,2,'#738487');
    px(g,3,5,30,17,'#19282d');px(g,4,6,28,2,lab?'#a291bc':'#4d8285');
    for(let x=5;x<33;x+=5)px(g,x,10,2,8,lab?'#647389':'#385458');
    for(let i=0;i<7;i++)px(g,4+i*4,23,2,1,i%3?'#d3ab6a':'#85b6ac');
    px(g,2,3,1,21,'#849695');px(g,w-3,3,1,21,'#111e26');
  });
}

function cargoLeds(room) {
  const colors = [
    { name: 'pink', rim: '#ba528d', diode: '#ff8acb', core: '#ffdaec', reflection: '255,101,186' },
    { name: 'green', rim: '#4e9a76', diode: '#85f3a5', core: '#d9ffda', reflection: '89,235,147' },
  ];
  const fixtures = colors.map(c => {
    const bar = texture(30,8,(g,w) => {
      px(g,1,1,w-2,6,'#26333b');
      px(g,2,2,w-4,4,'#46545b');
      px(g,4,2,w-8,1,c.rim);
      for(let x=5;x<w-4;x+=4) {
        px(g,x,3,3,2,c.diode); px(g,x,3,2,1,c.core);
      }
      px(g,2,3,1,1,'#8c9b9e'); px(g,w-3,3,1,1,'#8c9b9e');
    });
    const wash = texture(44,25,(g,w,h) => {
      for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
        const distance = ((x-21.5)/22)**2+((y-12)/12)**2;
        const band = Math.max(0, 1-Math.ceil(distance*5)/5);
        if(band) px(g,x,y,1,1,`rgba(${c.reflection},${band*.27})`);
      }
    });
    return { ...c, bar, material: new T.MeshBasicMaterial({
      map: W.tex(wash), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    }) };
  });
  const middle = (room.z0+room.z1)/2;
  for(let x=room.x0+6,i=0;x<room.x1-4;x+=8,i++) {
    const wall = fixtures[i%2], path = fixtures[(i+1)%2];
    W.spr(wall.bar,.79,x,room.z0+.94,1.8).name = 'cargo-led-'+wall.name;
    W.spr(path.bar,.56,x+1.8,middle-5.4,.16).name = 'cargo-led-'+path.name;
    for (const [model,x0,z0] of [[wall,x,room.z0+3.3],[path,x+1.8,middle-5.1]]) {
      const spill = new T.Mesh(new T.PlaneGeometry(5.7,3.1),model.material);
      spill.rotation.x=-Math.PI/2; spill.position.set(x0,.013,z0);
      W.scene.add(spill);
    }
  }
}

function cargoOrLab(key) {
  const r=rooms[key].room,lab=key==='lab',color=lab?0x4a5669:0x3d555b;
  const w=r.x1-r.x0,d=r.z1-r.z0,x=(r.x0+r.x1)/2,z=(r.z0+r.z1)/2;
  W.box(x,-.8,z,w,.78,d,0x19252d);
  W.box(x,0,r.z0+.25,w,3.1,.6,color);
  W.box(x,0,r.z1-.25,w,.8,.6,color);
  for(const edge of [r.x0+.25,r.x1-.25]) W.box(edge,0,z,.7,2,d,color);
  const panels = wallPanel(lab);
  for(let x0=r.x0+4;x0<r.x1-2;x0+=6) {
    W.spr(panels,2.4,x0,r.z0+.67,.25);
    W.box(x0+2.5,.0,r.z0+1,.36,3,.46,lab?0x8d94a8:0x657c81);
    W.box(x0,2.81,r.z0+.68,3.8,.12,.13,lab?0x9aa6ce:0x81c4bb);
  }
  const props = Array.from({length:4},(_,i)=>lab?crystal(i):egg(i));
  for(let i=0;i<(lab?24:28);i++) {
    const x0=r.x0+7+rand(i,1,11)*(w-14),
      z0 = i%2 ? r.z0+3+rand(i,2,10)*5 : r.z1-3-rand(i,2,10)*5;
    W.spr(props[i%props.length],(lab?1.5:1.02)+rand(i,3,10)*1.05,x0,z0);
    if(i%3===0) {
      W.box(x0-1.4,0,z0-.55,.8,lab?.7:.83,.9,lab?0x5d647c:0x776550);
      W.box(x0-1.4,lab?.69:.82,z0-.55,.78,.11,.86,lab?0x8892b1:0xa29268);
    }
  }
  if (!lab) {
    cargoLeds(r);
    for (let x0=r.x0+9;x0<r.x1-10;x0+=8) {
      const z0=z-6.3+(Math.round(x0)%3)*.5;
      W.box(x0,0,z0,2.3,.16,1.7,0x4c5b52);
      W.spr(props[(x0+90)%4],1.9,x0,z0);
      W.spr(props[(x0+89)%4],1.28,x0+1.25,z0+.4);
    }
    for (const side of [-1,1]) {
      const z0=z+side*13.6;
      W.box(x,.51,z0,w-4,.19,.23,0xaf8f5e);
      W.box(x,.76,z0,w-4,.17,.19,0x6daba2);
    }
  } else {
    for (const side of [-1,1]) for (let i=0; i<8; i++) {
      const x0=side*(8.7+rand(i,3,91)*4), z0=r.z0+5+i*5.3;
      W.box(x0,0,z0,2.9,.24,2.65,0x5e677e);
      W.spr(props[i%4],2.9+rand(i,4,90)*1.2,x0,z0,.23);
      W.spr(props[(i+1)%4],1.55,x0+side*1.35,z0+.85);
    }
  }
  if(lab) for(const x0 of [-15,-5,5,15]) {
    W.box(x0,0,r.z0+5,3.3,.82,1.4,0x555d73);
    W.box(x0,.82,r.z0+5,2.7,.10,1.25,0x94a9bd);
    W.box(x0,1.14,r.z0+4.8,1.6,.22,.12,0xa9a0ce);
  }
}

function forestView(r) {
  const c=texture(260,125,(g,w,h)=>{
    px(g,0,0,w,h,'#afc3b8');px(g,0,33,w,h-33,'#a1b3a2');
    for(let layer=0;layer<4;layer++) for(let x=0;x<w;x++) {
      const y=37+layer*18+Math.round(Math.sin(x/(13+layer*3))*6+Math.sin(x/5)*2);
      px(g,x,y,1,h-y,['#94a99b','#819b82','#708d75','#597b66'][layer]);
      if(layer>1 && x%4===0) px(g,x,y-2,1,3,'#688470');
    }
    for(let i=0;i<110;i++) {
      const x=Math.floor(rand(i,3,17)*w),y=79+Math.floor(rand(i,4,17)*43);
      px(g,x,y,2+i%4,1,i%3?'#73987b':'#537461');
    }
  });
  const mat=new T.MeshBasicMaterial({map:W.tex(c),side:T.DoubleSide,fog:false});
  for(const side of [-1,1]) {
    const mesh=new T.Mesh(new T.PlaneGeometry(r.z1-r.z0+38,30),mat);
    mesh.rotation.y=Math.PI/2;
    mesh.position.set(side*26,-9,(r.z0+r.z1)/2);
    W.scene.add(mesh);
  }
  const far=new T.Mesh(new T.PlaneGeometry(88,35),mat);
  far.position.set(0,-7,r.z0-11); W.scene.add(far);
  const foliage=texture(12,16,g=>{
    poly(g,'#4d6856',[[6,0],[9,5],[12,13],[7,13],[7,15],[5,15],[5,13],[0,13],[3,6]]);
    poly(g,'#78937a',[[6,1],[8,6],[7,9],[2,11],[4,5]]);
    px(g,4,10,3,1,'#60836a');
  });
  for (const side of [-1,1]) for (let i=0;i<64;i++) {
    const x=side*(20+rand(i,4,14)*29),z=r.z0-9+rand(i,5,14)*(r.z1-r.z0+19);
    W.spr(foliage,1.7+rand(i,6,14)*2.1,x,z,-12);
  }
  const valley=new T.Mesh(new T.PlaneGeometry(160,153),mat);
  valley.rotation.x=-Math.PI/2;valley.position.set(0,-14,(r.z0+r.z1)/2);W.scene.add(valley);
}

function crater() {
  const r=rooms.crater.room,z=(r.z0+r.z1)/2,d=r.z1-r.z0;
  W.box(0,-3,z,r.x1-r.x0,2.99,d,0x4a3e40);
  forestView(r);
  for(const side of [-1,1]) {
    for(let i=0;i<19;i++) {
      const x=side*(r.x1-1.2+rand(i,1,31)*1.4),zz=r.z0+2+i*5;
      const h=.35+rand(i,2,31)*1.4;
      W.box(x,-.3,zz,1.2+rand(i,3,31),h,2.5,0x70615d);
      if (i%3===0) W.spr(A.vent(),1.0,x-side*2,zz);
      if(i%4===1) W.spr(A.lavaRock(i%3),1.9,x-side*3,zz+.9);
    }
  }
  for(const x of [-12,12]) W.spr(A.lavaRock(1),2.5,x,r.z0+7);
}

function exitMarker(key) {
  const place = D.PLACES[rooms[key].exit], x=place.x,z=place.z;
  const group=new T.Group();
  const color=key==='crater'?0x8a7061:0x58747a;
  group.add(W.box(x,0,z,3.5,2.3,.36,color));
  group.add(W.box(x,.2,z+.19,2.6,1.67,.08,0x384752));
  group.add(W.box(x,1.95,z+.24,2.5,.13,.08,0x96c5ab));
  W.scene.add(group);
  W.pickable(group,rooms[key].exit);
  W.solid({x0:x-1.67,x1:x+1.67,z0:z-.25,z1:z+.27});
}

SC.capture = function (key, build) {
  const prior = new Set(W.scene.children);
  build();
  const objects = W.scene.children.filter(o=>!prior.has(o));
  const group = new T.Group(); group.name='secret-room-'+key;
  for(const object of objects) group.add(object);
  W.scene.add(group); groups[key]=group; group.visible=false;
};

SC.hitVolume = function (id,x,z,w,h,d) {
  const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));
  mesh.name='secret-hit-'+id;
  mesh.position.set(x,h/2,z); W.scene.add(mesh); W.pickable(mesh,id);
};

SC.build = function () {
  const entry=D.PLACES.labEntrance;
  const gate=texture(48,27,g=>{
    poly(g,'#424943',[[1,26],[4,17],[10,12],[15,8],[30,8],[39,13],[45,22],[47,26]]);
    poly(g,'#74786b',[[5,25],[9,18],[16,11],[29,10],[37,15],[41,25]]);
    poly(g,'#303a39',[[12,26],[14,19],[20,14],[28,14],[34,18],[36,26]]);
    for(let i=0;i<24;i++) {
      const x=5+Math.floor(rand(i,1,61)*35), y=17+Math.floor(rand(i,2,61)*9);
      if(x<14||x>34) px(g,x,y,2,1,i%3?'#62755d':'#9b9e7d');
    }
    px(g,10,24,26,2,'#58695c'); px(g,11,26,27,1,'#405647');
  });
  W.pickable(W.spr(gate,2.5,entry.x,entry.z),'labEntrance');
  for(const key of ['cargo','crater','lab']) SC.capture(key,()=>{
    floor(key);
    if(key==='crater') crater(); else cargoOrLab(key);
    exitMarker(key);
  });
};

SC.travel = function (id) {
  const link = links[id];
  if (!link) return false;
  const p = W.pos(), place = D.PLACES[id];
  if (Math.hypot(p.x-place.door[0],p.z-place.door[1]) <= 2.4) {
    const out = id === 'craterExit'; // 第 88 輪：每次下山都回到愛嚕嚕貓身邊，免得在火山口又誤入
    const pig = out && G.FR && G.FR.pigReturn(); // 第 80 輪：打完黑龍下山 → 愛嚕嚕貓道謝
    const [x,z] = out ? [D.PLACES.felyne.door[0], D.PLACES.felyne.door[1] + 1.2] : link.entry ? rooms[link.room].spawn : D.PLACES[link.returnTo].door;
    W.teleport(x,z);
    if (pig) setTimeout(() => G.FR.pigThanks(), 600);
    G.S.pos={x,z};
    G.game.save();
    G.UI.hud();
  }
  return true;
};
})();
