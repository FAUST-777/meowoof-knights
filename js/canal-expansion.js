// 運河之都港區、淺灘與鸚鵡螺號外觀。
window.G = window.G || {};
(function () {
const {A, D, W} = G, T = window.THREE, CX = G.CX = {}, t = (...args) => G.t(...args);
const {CZ} = D.SHOAL;
const wreck = {x:89,z:CZ+37,door:[89,CZ+41]};
const service = (n,x,z,icon,npc) => ({n,x,z,npc:[x,z+2.6],door:[x,z+4],small:true,talk:true,icon,npcArt:npc});
Object.assign(D.PLACES, {
  canalSmith: service('鐵匠',-7,CZ-17,'⚒','smith'),
  canalStable: service('馬廄',8,CZ-17,'🐴','stable'),
  canalGuild: service('冒險者公會',-24,CZ-22,'🏰','guild'), // 第 101 輪：往上移，不再擋住兩排房子中間的路
  nautilusWreck: { ...wreck, n:'鸚鵡螺號', icon:'⚓', small:true, nolabel:true, hiddenEntry:true }
});
const oldNpc = A.npc;
A.npc = (id,frame) => oldNpc(D.PLACES[id]?.npcArt || id,frame);
D.PLACES.canalDock.npc = [0,CZ+24.5];
D.PLACES.canalDock.door = [0,CZ+26];
D.PLACES.canalDock.z = CZ+24.5;
D.PLACES.canalDock.labelH = 2.3;

const shoalMobs = ['tropfish','archer','lionfish','blowfish','coela','moray'];
for(const [i,mob] of shoalMobs.entries())
  D.BOUNTIES.push({id:'canal_'+mob,mob,need:10,gold:2600+i*240,xp:850+i*90,cans:2,canal:true});

CX.enter = id => {
  const shop={canalSmith:'smith',canalStable:'stable',canalGuild:'guild'}[id];
  if(shop){
    if(shop==='guild') G.GD.openBounties('canal');
    else G.UI.openSheet(shop);
    return true;
  }
  if(id==='nautilusWreck'){
    G.UI.modal(`<h2>⚓ ${t('鸚鵡螺號')}</h2><p>${t('陳舊的高科技潛水艇、感覺使用好多年')}</p>
      <div class="mbtns"><button class="btn gold" data-close>${t('離開')}</button></div>`);
    return true;
  }
  return false;
};

const brass='#b78a53', iron='#3f4348', stone='#877e70', copper='#98623b';
const box=(x,y,z,w,h,d,col,solid=false)=>W.box(x,y,z,w,h,d,col,solid);
function tube(a,b,r,color=copper) {
  const from=new T.Vector3(...a), to=new T.Vector3(...b), v=to.clone().sub(from);
  const mesh = new T.Mesh(new T.CylinderGeometry(r,r,v.length(),8),new T.MeshLambertMaterial({color}));
  mesh.position.copy(from).lerp(to,.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  W.scene.add(mesh);
}
CX.bridge = (x,z) => {
  box(x,.035,z,7.7,.18,4.15,'#9d7e65');
  for(let i=-7;i<=7;i++)box(x+i*.5,.223,z,.48,.035,3.54,i%3?'#af9277':'#c1a183');
  for(const side of [-1,1]){
    const rail=z+side*1.91;
    for(let j=-7;j<=7;j++){
      const yy=0.26+Math.max(0,1-(j/7)**2)*.24;
      box(x+j*.52,.18,rail,.51,yy,.27,stone);
      box(x+j*.52,.18+yy,rail,.54,.115,.32,'#c4b79f');
      if(j%2===0)box(x+j*.52,.37,rail,.085,.62,.08,iron);
    }
    tube([x-3.7,.94,rail],[x+3.7,.94,rail],.075,iron);
    for(const xx of [-3.65,3.65]) {
      box(x+xx,.14,rail,.38,1.02,.38,'#77716b');
      box(x+xx,1.16,rail,.49,.16,.49,'#baad94');
    }
  }
};
CX.boat = (x,z,variant) => {
  const hull=new T.Shape();
  hull.moveTo(-.72,-1.85);hull.lineTo(-.83,.85);hull.quadraticCurveTo(-.7,1.68,0,2.36);
  hull.quadraticCurveTo(.7,1.68,.83,.85);hull.lineTo(.72,-1.85);hull.closePath();
  const g=new T.ExtrudeGeometry(hull,{depth:.22,bevelEnabled:false,curveSegments:5});
  g.rotateX(-Math.PI/2);
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:variant?'#725144':'#675245'}));
  mesh.position.set(x,.13,z); W.scene.add(mesh);
  for(let i=-3;i<=3;i++)box(x,.36,z+i*.46,1.24,.06,.44,i%2?'#a18463':'#987655');
  for(const zz of [-1.1,.2,1.05])box(x,.45,z+zz,1.37,.15,.32,'#815e44');
  for(const side of [-1,1])tube([x+side*.73,.49,z-1.8],[x+side*.75,.49,z+1],.06,brass);
  box(x,.6,z-1.38,.52,.24,.45,variant?'#78685f':'#5a7371');
  tube([x+.32,.52,z-.4],[x+1.26,.28,z+1.6],.045,'#b2916d');
};
CX.dock = (x,z) => {
  box(x,0,z,9.1,.27,4.1,iron);
  for(let i=-8;i<=8;i++)box(x+i*.51,.27,z,.45,.04,3.75,i%3?'#857368':'#a18971');
  for(const s of [-1,1]){
    const X=x+s*3.85;
    box(X,.28,z+.35,.38,3.4,.38,iron);
    for(const y of [.7,1.9,3.25])box(X,y,z+.35,.48,.15,.48,brass);
    box(X,2.55,z+1.12,.65,.8,.52,'#514943');
    box(X,3.15,z+1.41,.38,.22,.1,'#7cc2ba');
    tube([X,.4,z+1.22],[X,3.3,z+1.22],.12);
    tube([X,3.3,z+1.22],[x+s*2.8,3.3,z+1.22],.12);
  }
  box(x,3.6,z+.45,8.6,.31,2.75,'#3f494f');
  for(let i=-8;i<=8;i++)box(x+i*.49,3.92,z+.45,.38,.05,2.7,i%3?'#625346':'#b18455');
  box(x,3.22,z+1.87,4.2,.37,.15,'#795638');
  for(let i=-4;i<=4;i++)box(x+i*.43,3.27,z+1.97,.16,.12,.05,i%2?'#d9a651':'#90b8ad');
};
CX.shops = () => {
  for(const [id,wall,roof] of [['canalSmith','stone','#66717b'],['canalStable','wood','#9a604a'],['canalGuild','stone','#526782']]){
    const {x,z}=D.PLACES[id];
    W.house({k:id,x,z,w:6.6,d:4,h:3.1,wall,roof,door:.5,win:[.22,.78]});
  }
};

const palette = {
  east:['#463c33','#837664','#a28c70','#b69a71','#54675c'],
  west:['#415c5c','#79908a','#aab3a0','#d2c6a7','#68a7a0']
};
const props = new Map();
function art(name,variant=0) {
  const key=name+variant;
  if(props.has(key))return props.get(key);
  const c=A.cv(38,44), g=c.getContext('2d');
  const p=(x,y,w,h,col)=>A.px(g,x,y,w,h,col);
  const stone=palette[variant?'east':'west'];
  if(name==='tree'){
    for(let i=0;i<7;i++)for(let y=28;y<44;y++){
      const x=7+i*4+Math.round((y-28)*(i-3)*.12);
      p(x,y,2,1,i%2?'#695744':'#524735');
    }
    p(17,13,5,23,'#755c47');p(18,17,1,18,'#ae8b65');
    for(let i=0;i<25;i++){
      const x=4+Math.floor(A.hash(i,variant,108)*27),y=4+Math.floor(A.hash(i,2,108)*17);
      const greens=variant?['#344741','#4d6555','#658267','#788f69']:['#235953','#36716a','#4a9080','#6eaa8e'];
      p(x,y,5+i%4,4+i%4,greens[i%4]);
      if(i%3===0)p(x+2,y,4,1,greens[3]);
    }
    for(let i=0;i<8;i++)p(8+i*3,23+i%4,2,6+i%5,variant?'#4a5544':'#437d65');
  }else if(name==='column'){
    p(4,37,30,5,stone[0]);p(6,34,26,4,stone[1]);p(10,7,18,29,stone[2]);
    for(let x=12;x<28;x+=4){p(x,8,1,27,stone[3]);p(x+1,9,1,25,stone[1]);}
    p(7,4,24,5,stone[1]);p(5,3,28,2,stone[3]);
    for(let i=0;i<9;i++)p(10+i*2,22+i%8,2,2,i%2?'#5f8276':'#3d6f67');
  }else if(name==='lantern'){
    p(15,15,7,24,stone[0]);p(9,37,19,5,stone[1]);p(6,8,26,3,'#41655f');
    p(10,11,18,13,'#31544d');p(13,13,12,9,'#76c2b2');p(15,15,7,5,'#bce9c9');
    p(9,23,20,3,'#5a746a');p(11,5,16,3,'#85aaa0');
  }else if(name==='valve'){
    p(15,10,8,30,iron);p(12,35,14,5,brass);p(9,25,22,5,copper);
    p(10,6,18,14,brass);p(12,8,14,10,'#624c3a');p(16,9,6,8,'#7a9690');
    p(8,12,22,3,'#a97549');p(17,6,3,14,'#d4a06c');
  }else if(name==='tank'){
    p(8,11,21,25,iron);p(11,7,15,30,'#5e6157');p(13,10,4,24,'#837d65');
    for(const y of [10,29])p(8,y,21,3,brass);
    p(27,15,5,19,copper);p(25,14,8,4,'#bd8e5d');p(11,37,16,3,stone[0]);
  }else {
    p(7,16,25,23,iron);p(4,34,30,6,'#2c3033');p(10,13,20,4,'#6a6260');
    p(13,18,13,11,'#89643f');p(15,20,9,7,'#d9aa65');p(18,22,4,1,'#403c3c');
    p(25,8,5,9,copper);p(28,8,7,4,brass);p(8,24,3,12,brass);
    p(3,24,8,4,copper);p(26,30,4,5,'#c17855');p(12,31,7,2,'#77b1a1');
    for(const [x,y] of [[8,18],[29,18],[9,36],[27,36]])p(x,y,2,2,'#d8b38b');
  }
  A.outline(c,'#272e2e');props.set(key,c);return c;
}
CX.tree = side=>art('tree',side>0?1:0);
CX.prop = art; // 第 101 輪：鸚鵡螺號內部（js/nautilus.js）也用這些機器圖
CX.shoalDecor = side => {
  const east=side>0;
  const items=east?[[52,-23],[65,12],[92,-8],[73,34],[97,-36],[49,30],[60,-39],[92,24]]
    :[[51,-21],[59,-18],[68,-22],[77,8],[87,12],[59,25],[65,31],[92,-30],[71,-12],[98,28]];
  items.forEach(([x,dz],i)=>{
    const name=east?['machine','valve','tank'][i%3]:i%3===0?'lantern':'column';
    W.spr(art(name,east?1:0),east?2.6:i%3===0?2.5:4.1,side*x,CZ+dz);
    if(name!=='lantern')W.solid({x0:side*x-.56,x1:side*x+.56,z0:CZ+dz-.4,z1:CZ+dz+.4});
  });
  if(!east){
    for(const x of [-64,-59])box(x,0,CZ+20,.7,3.9,.7,'#8da99d',true);
    for(let i=0;i<3;i++) box(-61.5,3.75+i*.25,CZ+20,6.2-i*.75,.27,1+i*.12,i%2?'#6a9688':'#60877d');
  }
};

const wreckSource = new Image();
wreckSource.src='assets/canal-expansion/nautilus-wreck.png';
CX.wreck = () => {
  const c=A.cv(480,160), draw=()=>{
    const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
    g.imageSmoothingEnabled=false;g.drawImage(wreckSource,0,0,c.width,c.height);
    // 底緣隱入淺灘，前景另疊珊瑚與藤壺。
    g.globalCompositeOperation='destination-out';
    g.beginPath();g.moveTo(0,143);
    for(let i=0;i<=480;i+=8)g.lineTo(i,143+Math.floor(A.hash(i,7,31)*9));
    g.lineTo(480,160);g.lineTo(0,160);g.closePath();g.fill();
    g.globalCompositeOperation='source-over';
  };
  if(wreckSource.complete&&wreckSource.naturalWidth)draw();
  const h=D.VIOLA_SHIP.h*1.6, s=W.spr(c,h,wreck.x,wreck.z,-.35);
  s.name='nautilus-wreck';
  if(!wreckSource.complete)wreckSource.addEventListener('load',()=>{draw();s.material.map.needsUpdate=true;},{once:true});
  W.pickable(s,'nautilusWreck');
  W.solid({x0:wreck.x-11.7,x1:wreck.x+11.7,z0:wreck.z-2.3,z1:wreck.z+1.1});
  for(const [i,dx] of [-11,-9,-6,-3,4,8,10].entries()){
    W.spr(A.coral(i%4),.8+i%3*.28,wreck.x+dx,wreck.z+1.5+(i%2)*.7);
    for(let k=0;k<2;k++)box(wreck.x+dx+k*.25,.02,wreck.z+1.6,.23,.17,.2,'#bdb8a0');
  }
};
})();
