// 村莊飛空艇停泊站：停靠中的齊柏林飛空艇和發射台。
window.G = window.G || {};
(function () {
const { A, D, W } = G, px = A.px;
const station = G.AIR = {};
let ship, time = 0;

function zeppelin() {
  const c = A.cv(120,50), g = c.getContext('2d');
  const ink = '#343440', brass = '#ba8c56';
  const bands = ['#6d8287','#8da0a1','#a9ae9d','#ced0b2','#dfd5b3','#c8baa0','#9e9b8a'];
  for(let y=3;y<34;y++){
    const dy=(y-18)/16, span=Math.round(53*Math.sqrt(Math.max(0,1-dy*dy)));
    const left=61-span,right=61+span;
    const shade=Math.min(bands.length-1,Math.floor((y-3)/5));
    px(g,left,y,right-left,1,bands[shade]);
    px(g,left,y,1,1,ink);px(g,right-2,y,2,1,'#5b6366');
    for(const rib of [22,37,55,73,92,103]){
      const x=Math.round(61+(rib-61)*(0.85+0.15*Math.sqrt(Math.max(0,1-dy*dy))));
      if(x>left+2&&x<right-2)px(g,x,y,1,1,y<22?'#a29c82':'#758087');
    }
    if(y%5===1) for(let x=left+6;x<right-5;x+=8)px(g,x,y,2,1,'#eddfb67a');
  }
  for(const [y,color] of [[17,'#ae865e'],[18,'#e1bd82'],[19,'#a98663'],[28,'#687b81']]) {
    const span=Math.round(53*Math.sqrt(1-((y-18)/16)**2));
    px(g,62-span,y,span*2-4,1,color);
  }
  px(g,9,13,7,12,'#566b73');px(g,7,12,6,3,ink);px(g,7,25,7,2,ink);
  px(g,8,14,3,2,'#aa7870');px(g,8,23,4,1,'#d1af78');
  for(const x of [39,48,69,81]) px(g,x,30,1,10,'#635a52');
  px(g,38,38,45,3,ink);px(g,39,40,43,6,'#54737d');px(g,42,45,37,3,'#6d554b');
  px(g,43,40,34,3,brass);
  for(const x of [46,53,60,67,74]){
    px(g,x,41,4,3,'#314652');px(g,x,41,3,1,'#bed1bc');
  }
  px(g,80,42,8,3,ink);px(g,84,41,2,5,'#95a3a0');
  A.outline(c,ink);
  return c;
}

station.zeppelin = zeppelin; // 第 90 輪：運河之都碼頭也停一台
station.build = function () {
  const p=D.PLACES.airshipStation, {x,z}=p;
  const platform=A.cv(96,56),g=platform.getContext('2d');
  px(g,0,0,96,56,'#7d8275');
  for(let y=0;y<56;y+=8){
    px(g,0,y,96,7,y%16?'#9b9a83':'#a6a48b');
    for(let x0=(y%16?0:8);x0<96;x0+=16)px(g,x0,y,1,7,'#858673');
    for(let x0=8;x0<90;x0+=12)px(g,x0,y+2,4,1,'#bdb89b');
  }
  for(const y of [4,50])for(let x0=6;x0<90;x0+=10)px(g,x0,y,6,2,'#d3b373');
  g.strokeStyle='#c4b783';g.lineWidth=2;g.beginPath();g.ellipse(48,28,30,17,0,0,Math.PI*2);g.stroke();
  px(g,45,20,6,17,'#e1cf9b');px(g,39,26,18,4,'#e1cf9b');

  const slab=W.box(x,0,z,12,.45,7,0x777b70);
  slab.name='airship-launch-platform'; W.pickable(slab,'airshipStation');
  W.patch(platform,x,z,12,7,[1,1],.46);
  W.solid({x0:x-6,x1:x+6,z0:z-3.5,z1:z+3.5});
  for(const [i,width] of [[0,3.2],[1,3.6],[2,4]]) {
    W.box(x,0,z+3.62+i*.36,width,.35-i*.1,.4,0x9e9b86);
  }
  for(const side of [-1,1]) {
    const gx=x+side*5.35;
    W.box(gx,.37,z-.70,.48,2.25,.48,0x596b6e);
    W.box(gx,2.53,z-.70,.64,.18,.64,0xb08c5f);
    W.box(gx,2.72,z-.70,.31,.15,.31,0xd6bd84);
    W.box(gx,.45,z+1.91,.30,1.03,.34,0x606e69);
  }
  W.box(x,.46,z-1.8,3.1,.14,.42,0x8a765c);
  ship=W.spr(zeppelin(),4.1,x,z-.7,2.65);
  ship.name='docked-zeppelin'; W.pickable(ship,'airshipStation');
};

station.tick = function (dt) {
  time += dt;
  ship.position.y = 2.65 + Math.sin(time*1.35)*.34;
  ship.position.x = D.PLACES.airshipStation.x + Math.sin(time*.79)*.21;
  ship.material.rotation = Math.sin(time*.9)*.012;
};
})();
