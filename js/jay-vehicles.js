// 貓狗裝盔甲 · 廢土車隊模型。車頭朝 +Z，底面對齊 y = 0。
(function (T) {
'use strict';

const colors = {
  iron: '#62605a', shadow: '#292d2f', black: '#262525', edge: '#a09379', oxide: '#985739',
  bolt: '#b2a99a', darkRubber: '#2c2b2c', cable: '#434748',
};
const meshMaterials = new Map();
const sharedShapes = new Map();
function rand(seed, x, y) {
  let n = Math.imul(x ^ seed, 0x45d9f3b) ^ Math.imul(y + seed, 0x119de1f3);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 0x100000000;
}
function solid(hex, glow = false) {
  const key = hex + glow;
  if (!meshMaterials.has(key)) meshMaterials.set(key, new T.MeshStandardMaterial({
    color: hex, roughness: glow ? .55 : .82, metalness: .14, flatShading: true,
    ...(glow ? { emissive: hex, emissiveIntensity: .76 } : {}),
  }));
  return meshMaterials.get(key);
}
function finish(key, paint, seed) {
  if (meshMaterials.has(key)) return meshMaterials.get(key);
  const c = document.createElement('canvas'), n = 96;
  c.width = c.height = n;
  const g = c.getContext('2d');
  const rust = ['#553828','#70442d','#8f5131','#ae683d','#b47c50'];
  const base = paint.map(x => new T.Color(x));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const broad = .26*Math.sin(x*.092+y*.034+seed)+.20*Math.cos(y*.146-x*.021+seed)+.14*Math.sin(x*.19+y*.09-seed);
    const dust = rand(seed,x,y);
    const pitted = broad + .26*dust + .19 * (y / n) > .43 || dust > .984;
    const i = Math.min(4, Math.floor(rand(seed+110,x,y)*5));
    g.fillStyle = pitted ? rust[i] : base[Math.min(base.length-1, Math.floor(dust*base.length))].getStyle();
    g.fillRect(x,y,1,1);
  }
  for (let i = 0; i < 32; i++) {
    const x=Math.floor(rand(seed,3,i)*n), y=Math.floor(rand(seed,7,i)*n);
    const len=3+Math.floor(rand(seed,9,i)*17);
    g.fillStyle=i%3 ? 'rgba(22,19,17,.22)' : 'rgba(232,195,139,.28)';
    g.fillRect(x,y,i%3 ? 1:len,i%3 ? len:1);
  }
  for (let i = 3; i < n; i+=8) {
    g.fillStyle='rgba(20,17,14,.32)'; g.fillRect(i,n-5,3,3);
    g.fillStyle='rgba(210,172,127,.45)'; g.fillRect(i,n-5,2,1);
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.NearestFilter;
  map.minFilter = T.NearestMipmapLinearFilter;
  const m = new T.MeshStandardMaterial({map, roughness:.88, metalness:.18, flatShading:true, side:T.DoubleSide});
  meshMaterials.set(key,m);
  return m;
}
const iron = name => solid(colors[name]);
const freshMetal = () => finish('salvaged-trim', ['#696a65','#77776f','#818177','#666864'], 87);
const hulls = {
  jeep: () => finish('ochre panels',['#aa7745','#bb8f55','#be925d','#ad8250','#977148'],23),
  tracked: () => finish('teal panels',['#4e6870','#577880','#77918a','#55756f','#547374'],62),
  octo: () => finish('red panels',['#7e4540','#a65344','#99463d','#b06752','#995847'],16),
};
function group(parent, name, x=0, y=0, z=0) {
  const g = new T.Group();
  g.name = name; g.position.set(x,y,z); parent.add(g);
  return g;
}
function shape(key, make) {
  if (!sharedShapes.has(key)) sharedShapes.set(key, make());
  return sharedShapes.get(key);
}
function part(parent, geometry, material, x=0, y=0, z=0) {
  const o = new T.Mesh(geometry, material);
  o.position.set(x,y,z);
  parent.add(o);
  return o;
}
function box(parent, m, w,h,d, x,y,z) {
  return part(parent,shape('box:'+w+':'+h+':'+d,()=>new T.BoxGeometry(w,h,d)),m,x,y,z);
}
function cyl(parent,m,r,h,x,y,z,side='y',sides=12,r2=r) {
  const o = part(parent,shape('cyl:'+r+':'+r2+':'+h+':'+sides,()=>new T.CylinderGeometry(r,r2,h,sides)),m,x,y,z);
  if(side==='x') o.rotation.z=-Math.PI/2;
  if(side==='z') o.rotation.x=Math.PI/2;
  return o;
}
function rod(parent,m,a,b,r=.035,sides=8) {
  const start=new T.Vector3(...a), end=new T.Vector3(...b), delta=end.clone().sub(start);
  const mid=start.lerp(end,.5), o=cyl(parent,m,r,delta.length(),mid.x,mid.y,mid.z,'y',sides);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
  return o;
}
function shell(parent,m,positions,uv) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return part(parent,geo,m);
}
function plate(parent,m,[a,b,c,d]) {
  return shell(parent,m,[...a,...b,...c,...a,...c,...d],[0,0,1,0,1,1,0,0,1,1,0,1]);
}
// Each section controls the silhouette and the angular sides of the body.
function loft(parent,m,sections) {
  const ring=([z,w,b,t,ch])=>[
    [-w+ch,b,z],[-w,b+ch,z],[-w,t-ch,z],[-w+ch,t,z],
    [w-ch,t,z],[w,t-ch,z],[w,b+ch,z],[w-ch,b,z],
  ];
  const rings=sections.map(ring), pos=[],uv=[];
  const tri=(a,b,c,s,t,q)=>{pos.push(...a,...b,...c);uv.push(...s,...t,...q);};
  for(let i=0;i<rings.length-1;i++) {
    const a=rings[i], b=rings[i+1];
    for(let k=0;k<8;k++) {
      const j=(k+1)%8, w=i/(rings.length-1), e=(i+1)/(rings.length-1);
      tri(a[k],b[k],b[j],[w,0],[e,0],[e,1]);
      tri(a[k],b[j],a[j],[w,0],[e,1],[w,1]);
    }
  }
  for(const end of [0,rings.length-1]) {
    const r=rings[end];
    for(let i=1;i<r.length-1;i++) tri(r[0],r[i],r[i+1],[0,0],[i/7,1],[(i+1)/7,1]);
  }
  return shell(parent,m,pos,uv);
}
function grate(parent,corners, count, vertical=.035, across=1) {
  const [bl,br,tr,tl]=corners;
  const mix=(a,b,m)=>a.map((v,i)=>T.MathUtils.lerp(v,b[i],m));
  for(let i=0;i<4;i++) rod(parent,iron('iron'),corners[i],corners[(i+1)%4],vertical*1.35);
  for(let i=1;i<=count;i++) {
    const t=i/(count+1);
    rod(parent,iron('edge'),mix(bl,br,t),mix(tl,tr,t),vertical);
  }
  for(let i=1;i<=across;i++) {
    const t=i/(across+1);
    rod(parent,iron('iron'),mix(bl,tl,t),mix(br,tr,t),vertical*.8);
  }
}
function windscreen(parent, frontCorners, rearCorners, color, sideTop, sideBottom) {
  const glass=solid(color);
  glass.side=T.DoubleSide;
  plate(parent,glass,frontCorners);
  grate(parent, frontCorners.map(([x,y,z])=>[x,y+.025,z+.038]), 7, .047);
  plate(parent,glass,rearCorners);
  grate(parent, rearCorners.map(([x,y,z])=>[x,y+.02,z-.032]), 6, .032);
  for (const sign of [-1,1]) {
    const sidebar=[sideBottom[0],sideBottom[1],sideTop[1],sideTop[0]].map(([x,y,z])=>[x*sign,y,z]);
    plate(parent,glass,sidebar);
    grate(parent, sidebar.map(([x,y,z])=>[x+sign*.05,y,z]),5,.038);
  }
}
function rim(parent,x,y,z,r,w,sign,spokes=6,pattern=0) {
  const wheel=group(parent,'wheel',x,y,z);
  const offset=sign*w/2;
  cyl(wheel,iron('darkRubber'),r,w,0,0,0,'x',20);
  cyl(wheel,iron('black'),r*.93,w+.05,0,0,0,'x',20);
  cyl(wheel,iron('darkRubber'),r*.82,.11,offset,0,0,'x',20);
  cyl(wheel,iron('shadow'),r*.64,.12,offset+sign*.045,0,0,'x',16);
  cyl(wheel,freshMetal(),r*.55,.14,offset+sign*.075,0,0,'x',16);
  for(let i=0;i<spokes;i++) {
    const a=i*2*Math.PI/spokes;
    const y0=Math.cos(a)*r*.22,z0=Math.sin(a)*r*.22;
    const y1=Math.cos(a)*r*.47,z1=Math.sin(a)*r*.47;
    rod(wheel,iron('shadow'),[offset+sign*.16,y0,z0],[offset+sign*.16,y1,z1],r*.052);
    cyl(wheel,iron('bolt'),r*.030,.045,offset+sign*.17,y1,z1,'x',6);
  }
  cyl(wheel,iron('oxide'),r*.244,.2,offset+sign*.10,0,0,'x',10);
  cyl(wheel,iron('edge'),r*.11,.12,offset+sign*.22,0,0,'x',8);
  const treads=pattern===0?18:14;
  for(let i=0;i<treads;i++){
    const a=i*Math.PI*2/treads;
    const tread=box(wheel,iron(i%4===0?'cable':'black'),w*.88,r*.095,r*.30,0,Math.cos(a)*r*.985,Math.sin(a)*r*.985);
    tread.rotation.x=a; tread.rotateY(i%2===0?.18:-.18);
  }
}
function axle(parent,z,y,x) {
  rod(parent,iron('iron'),[-x,y,z],[x,y,z],.12,10);
  cyl(parent,freshMetal(),.25,.43,0,y,z,'x',10);
}
function hardware(parent, side, x, y, zs) {
  for (const z of zs) {
    box(parent,iron('shadow'),.13,.21,.12,x*side,y,z);
    cyl(parent,iron('bolt'),.058,.075,(x+.071)*side,y,z,'x',6);
  }
}
function barsOnNose(parent,w,y,z,n) {
  box(parent,iron('shadow'),w,.39,.11,0,y,z);
  for(let i=1;i<=n;i++) box(parent,iron('edge'),.075,.33,.10,w*(i/(n+1)-.5),y,z+.065);
}
const white = () => solid('#ffcf83',true);
const red = () => solid('#f45c4d',true);
const ice = () => solid('#92e9e6',true);
function light(parent,x,y,z,color,w=.38,h=.20) {
  box(parent,iron('shadow'),w+.14,h+.12,.15,x,y,z);
  box(parent,color,w,h,.035,x,y,z+(z>=0?.095:-.095));
}
function exhaust(parent,x,z,y,length) {
  const m=freshMetal();
  cyl(parent,m,.109,length,x,y,z);
  for (const dy of [-length*.3,length*.2]) cyl(parent,iron('oxide'),.133,.073,x,y+dy,z);
  cyl(parent,iron('shadow'),.142,.07,x,y+length*.5,z);
  cyl(parent,iron('black'),.087,.05,x,y+length*.53,z);
}
function striped(parent,x,y,z,w,rotation=0) {
  const g=group(parent,'worn caution panel',x,y,z);
  g.rotation.y=rotation;
  box(g,iron('shadow'),w,.25,.06,0,0,0);
  for (let i=0;i<Math.floor(w/.22);i++) {
    const b=box(g,solid(i%4===1?'#b0834d':'#b69b58'),.12,.19,.018,-w/2+.17+i*.22,0,.045);
    b.rotation.z=-.36;
  }
}
function cargo(parent,x,y,z) {
  const g=group(parent,'salvage box',x,y,z);
  box(g,iron('shadow'),.64,.47,.67,0,0,0);
  box(g,freshMetal(),.68,.13,.72,0,.21,0);
  for(const a of [-.21,.21]) {
    box(g,iron('oxide'),.09,.51,.7,a,.01,0);
    box(g,iron('bolt'),.095,.08,.047,a,.11,.367);
  }
}
function numberPlate(parent,model,n,x,y,z) {
  const c=document.createElement('canvas');
  c.width=64;c.height=32;const g=c.getContext('2d');
  g.fillStyle='#272928';g.fillRect(0,0,64,32);
  g.fillStyle='#57564c';g.fillRect(1,1,62,30);
  g.fillStyle=model==='tracked'?'#a9d2c3':'#e4c5a0';
  g.textAlign='center';g.font='bold 24px monospace';g.fillText(n,32,25);
  for(let i=0;i<45;i++){g.fillStyle=i%2?'#664331':'#61564a';g.fillRect(rand(81,i,4)*64,rand(81,i,8)*32,1,1);}
  const map=new T.CanvasTexture(c);map.magFilter=T.NearestFilter;map.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshStandardMaterial({map,roughness:.9,side:T.DoubleSide});
  for(const side of [-1,1]) {
    const panel=part(parent,new T.PlaneGeometry(.76,.38),m,side*x,y,z);
    panel.rotation.y=side*Math.PI/2;
  }
}

function jeep() {
  const root=new T.Group();root.name='jeep';
  const body=group(root,'armored jeep body'), gear=group(root,'raised suspension'), m=hulls.jeep(), trim=freshMetal();
  box(body,iron('shadow'),2.40,.38,5.65,0,1.52,-.10);
  loft(body,m,[[-2.91,1.22,1.61,2.46,.14],[-1.12,1.34,1.55,2.67,.18],[.78,1.33,1.60,2.70,.17],[2.47,1.17,1.65,2.54,.17],[2.81,1.03,1.70,2.37,.13]]);
  box(body,iron('shadow'),1.78,.66,.98,0,3.03,-.50);
  loft(body,m,[[-1.37,1.00,3.34,3.63,.13],[-1.07,1.17,3.43,3.70,.13],[.20,1.15,3.45,3.70,.12],[.34,1.04,3.48,3.65,.08]]);
  for(const x of [-1.12,1.12]){
    rod(body,trim,[x,2.68,.89],[x*.92,3.49,.22],.071);
    rod(body,trim,[x,2.69,-1.49],[x*.90,3.51,-1.17],.062);
  }
  windscreen(body,[[-1.14,2.67,.92],[1.14,2.67,.92],[1.02,3.46,.24],[-1.02,3.46,.24]],
    [[1.04,2.68,-1.52],[-1.04,2.68,-1.52],[-.97,3.34,-1.25],[.97,3.34,-1.25]],'#355459',
    [[1.14,3.43,.17],[1.14,3.43,-1.18]],[[1.255,2.67,.70],[1.248,2.67,-1.40]]);
  box(body,trim,2.29,.14,1.54,0,3.69,-.47);
  for (const x of [-.87,.87]) box(body,m,.56,.10,1.57,x,3.79,-.47);
  box(body,trim,2.12,.24,2.09,0,2.50,1.78);
  for(let i=0;i<5;i++) for(const x of [-.46,.46]) box(body,iron('shadow'),.53,.039,.082,x,2.635,1.25+i*.20);
  barsOnNose(body,1.69,2.11,2.795,9);
  box(body,iron('iron'),2.80,.22,.48,0,1.69,2.87);
  striped(body,0,1.71,3.12,1.02);
  for(const side of [-1,1]){
    rod(body,trim,[side*1.19,1.66,3.04],[side*1.10,2.48,3.00],.074);
    rod(body,trim,[side*1.10,2.48,3.00],[side*.83,2.62,2.81],.074);
    for (const z of [-1.96,1.92]) {
      const fender=box(body,m,.87,.18,1.91,side*1.46,2.25,z);
      fender.rotation.y=side*.07;
      box(body,trim,.11,.19,1.70,side*1.90,2.21,z);
      for(const end of [-1,1]) box(body,trim,.78,.20,.12,side*1.42,2.20,z+end*.85).rotation.x=end*.33;
    }
    box(body,trim,.21,.19,2.68,side*1.39,1.72,-.05);
    box(body,iron('iron'),.16,.24,1.26,side*1.35,2.11,-.26);
    light(body,side*.98,2.27,2.76,white(),.37,.28);
    light(body,side*.99,2.09,-2.94,red(),.25,.18);
    cargo(body,side*.76,2.68,-2.29);
    exhaust(body,side*1.28,-1.47,3.17,1.32);
    hardware(body,side,1.34,2.45,[-1.18,-.83,.23,.65]);
    for(const z of [-1.91,1.90]){
      rim(gear,side*1.47,1.01,z,1.00,.70,side);
      rod(gear,iron('oxide'),[side*1.32,.95,z-.17],[side*.85,1.77,z+.40],.10,10);
      for(let j=0;j<4;j++) cyl(gear,trim,.142,.043,side*(1.31-j*.095),1.07+j*.145,z-.10+j*.095);
    }
  }
  for(const z of [-1.91,1.90]) axle(gear,z,1.01,1.44);
  numberPlate(body,'jeep','07',1.44,2.13,.45);
  const mount=group(root,'turret · rotary cannon',0,3.82,-.56);
  cyl(mount,iron('shadow'),.70,.18,0,.085,0);
  cyl(mount,trim,.49,.25,0,.23,0);
  box(mount,iron('oxide'),.77,.39,1.01,0,.51,-.10);
  box(mount,m,.94,.22,.59,0,.76,-.35);
  box(mount,trim,.29,.48,.72,.52,.54,-.28);
  box(mount,m,.37,.43,.82,-.55,.50,-.22);
  const barrel=group(mount,'multi-barrel display cluster',0,.58,.33);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    cyl(barrel,iron('shadow'),.068,1.78,Math.cos(a)*.151,Math.sin(a)*.151,.77,'z',9);
    cyl(barrel,trim,.075,.16,Math.cos(a)*.151,Math.sin(a)*.151,1.65,'z',9);
    cyl(barrel,iron('black'),.048,.033,Math.cos(a)*.151,Math.sin(a)*.151,1.744,'z',9);
  }
  for (const z of [.12,.91,1.51]) cyl(barrel,iron('iron'),.245,.093,0,0,z,'z',12);
  for(const side of [-1,1]) {
    cyl(body,iron('shadow'),.085,.18,side*1.02,3.70,-1.14);
    rod(body,iron('edge'),[side*1.02,3.74,-1.14],[side*1.13,side===1?4.80:4.53,-1.32],.024,6);
  }
  return root;
}

function track(parent, x, sign, m) {
  const g=group(parent,'track',x,-.095,0);
  const polygon=[[-2.75,.62],[-2.29,.18],[2.08,.18],[2.78,.71],[2.61,1.29],[2.14,1.54],[-2.23,1.54],[-2.75,1.24]];
  const wire=new T.Shape(polygon.map(([z,y])=>new T.Vector2(z,y)));
  const carcass=new T.ExtrudeGeometry(wire,{depth:.60,bevelEnabled:true,bevelSegments:1,bevelSize:.08,bevelThickness:.07});
  carcass.translate(0,0,-.30); carcass.rotateY(-Math.PI/2);
  part(g,carcass,iron('black'));
  for(const [i,[z0,y0]] of polygon.entries()){
    const [z1,y1]=polygon[(i+1)%polygon.length], dy=y1-y0,dz=z1-z0;
    const n=Math.ceil(Math.hypot(dz,dy)/.31);
    for(let j=0;j<n;j++){
      const w=(j+.4)/n;
      const tread=box(g,iron(j%4===0?'edge':'iron'),.83,.091,.21,0,y0+dy*w,z0+dz*w);
      tread.rotation.x=-Math.atan2(dy,dz);
      for(const a of [-1,1]) {
        const tooth=box(g,iron('shadow'),.12,.13,.13,a*.41,y0+dy*w,z0+dz*w);
        tooth.rotation.x=tread.rotation.x;
      }
    }
  }
  for(const [j,z] of [-2.09,-1.32,-.63,.08,.83,1.60,2.28].entries()){
    const r=j===0||j===6?.59:.48, y=j===0||j===6?.83:.71;
    cyl(g,iron('shadow'),r,.14,.36*sign,y,z,'x',16);
    cyl(g,m,r*.78,.14,.42*sign,y,z,'x',12);
    cyl(g,iron('edge'),r*.32,.16,.49*sign,y,z,'x',9);
    cyl(g,iron('oxide'),r*.16,.15,.53*sign,y,z,'x',8);
  }
  box(g,iron('shadow'),.38,.16,4.42,sign*.40,1.26,-.04);
  for(let i=0;i<6;i++) {
    const z=-1.92+i*.75;
    box(g,i===2?freshMetal():m,.26,.34,.68,sign*.49,1.35,z);
    cyl(g,iron('bolt'),.043,.061,sign*.638,1.39,z,'x',6);
  }
}
function lowCabin(body,m) {
  box(body,iron('shadow'),1.28,.40,1.08,0,2.00,-.30);
  loft(body,m,[[-.99,.76,2.33,2.49,.05],[-.81,.91,2.38,2.52,.05],[.27,.88,2.38,2.51,.05],[.42,.78,2.37,2.48,.05]]);
  for(const x of [-1,1]){
    rod(body,freshMetal(),[x*1.09,1.82,1.34],[x*.795,2.45,.24],.064);
    rod(body,freshMetal(),[x*.84,1.82,-1.58],[x*.77,2.45,-.83],.054);
  }
  windscreen(body,[[-1.06,1.81,1.34],[1.06,1.81,1.34],[.78,2.43,.25],[-.78,2.43,.25]],
    [[.76,1.81,-1.68],[-.76,1.81,-1.68],[-.73,2.41,-.86],[.73,2.41,-.86]],'#42686d',
    [[.85,2.41,.20],[.86,2.41,-.84]],[[1.11,1.84,1.00],[.96,1.83,-1.42]]);
  box(body,freshMetal(),1.56,.09,1.22,0,2.50,-.32);
  for(const x of [-.64,.64]) box(body,m,.16,.08,1.28,x,2.56,-.32);
}
function tracked() {
  const root=new T.Group();root.name='tracked';
  const m=hulls.tracked(), trim=freshMetal(), body=group(root,'wedge sports body');
  track(root,-1.43,-1,m);track(root,1.43,1,m);
  box(body,iron('shadow'),2.79,.31,5.49,0,.85,-.1);
  loft(body,m,[[-3.02,1.43,.97,1.64,.17],[-2.40,1.55,.92,1.83,.22],[-.70,1.38,1.00,1.75,.20],[1.64,1.44,.92,1.67,.20],[2.70,1.38,.81,1.47,.18],[3.17,1.00,.76,1.12,.11]]);
  lowCabin(body,m);
  loft(body,trim,[[1.24,.68,1.61,1.67,.03],[2.04,.66,1.46,1.60,.06],[2.69,.54,1.22,1.47,.05]]);
  barsOnNose(body,1.75,.98,3.16,8);
  box(body,iron('shadow'),2.39,.15,.47,0,.75,3.19);
  striped(body,0,1.24,2.94,.72);
  for(const side of [-1,1]){
    box(body,trim,.31,.105,2.23,side*1.53,1.73,-1.01);
    box(body,iron('shadow'),.18,.30,1.09,side*1.48,1.41,.33);
    for(let i=0;i<5;i++) box(body,iron('edge'),.21,.21,.069,side*1.52,1.41,-.07+i*.19).rotation.x=.34;
    light(body,side*1.03,1.25,2.87,ice(),.48,.13);
    light(body,side*1.18,1.43,-3.05,red(),.36,.13);
    hardware(body,side,1.53,1.66,[-2.06,-1.75,.62,1.74]);
    rod(body,trim,[side*1.21,1.55,-2.76],[side*1.21,2.05,-2.48],.086);
  }
  box(body,trim,2.69,.12,.44,0,2.06,-2.51);
  numberPlate(body,'tracked','24',1.524,1.53,-1.42);
  const tower=group(root,'turret · long cannon',0,2.55,-.59);
  cyl(tower,iron('shadow'),.74,.17,0,.041,0);
  cyl(tower,trim,.64,.20,0,.19,0);
  loft(tower,m,[[-.75,.60,.19,.61,.11],[-.48,.71,.23,.91,.16],[.37,.62,.25,.86,.16],[.62,.46,.30,.67,.10]]);
  box(tower,iron('shadow'),.59,.40,.44,0,.51,.55);
  cyl(tower,trim,.16,2.20,0,.56,1.62,'z',14,.12);
  cyl(tower,iron('shadow'),.20,1.04,0,.56,1.04,'z',12,.23);
  for (const z of [.85,1.65,2.19]) cyl(tower,iron('oxide'),.19,.125,0,.56,z,'z',12);
  box(tower,trim,.40,.33,.55,0,.56,2.94);
  cyl(tower,iron('black'),.119,.027,0,.56,3.23,'z',12);
  for(const side of [-1,1]) box(tower,iron('shadow'),.027,.13,.28,side*.21,.56,2.97);
  return root;
}

function launcher(parent, m, side) {
  const g=group(parent,'missile rack',side*.61,2.63,-1.50);
  g.rotation.y=side*.085;
  g.rotation.x=-.24;
  box(g,iron('shadow'),1.03,.81,1.52,0,0,0);
  box(g,freshMetal(),1.10,.12,1.56,0,.45,0);
  box(g,m,.13,.78,1.54,.54,0,0);
  box(g,m,.13,.78,1.54,-.54,0,0);
  for(const y of [-.21,.16]) for(const x of [-.32,0,.32]) {
    const body=solid('#546163');
    cyl(g,freshMetal(),.148,.17,x,y,.76,'z',10);
    cyl(g,iron('shadow'),.118,.18,x,y,.80,'z',10);
    cyl(g,body,.084,.34,x,y,.86,'z',9);
    cyl(g,red(),.016,.19,x,y,1.10,'z',7,.080);
  }
  box(g,iron('iron'),1.04,.12,.18,0,-.39,.82);
  for(const z of [-.58,.40]) box(g,iron('oxide'),1.14,.09,.12,0,.51,z);
  box(g,ice(),.35,.064,.03,0,.28,-.779);
  return g;
}
function octo() {
  const root=new T.Group();root.name='octo';
  const m=hulls.octo(), trim=freshMetal(), body=group(root,'eight wheel sports body'), gear=group(root,'four axles');
  box(body,iron('shadow'),2.77,.31,6.64,0,.63,-.10);
  loft(body,m,[[-3.53,1.18,.68,1.49,.19],[-2.86,1.45,.60,1.72,.21],[-.95,1.42,.72,1.70,.19],[1.49,1.42,.62,1.66,.20],[3.03,1.35,.62,1.45,.18],[3.55,.96,.56,1.02,.13]]);
  lowCabin(body,m);
  box(body,iron('shadow'),2.47,.38,1.44,0,1.61,-2.25);
  loft(body,trim,[[-3.28,.91,1.51,1.58,.03],[-2.44,1.04,1.59,1.71,.05],[-1.68,.79,1.57,1.70,.06]]);
  for(let i=0;i<6;i++) box(body,iron('shadow'),1.58,.045,.083,0,1.72,-2.66+i*.17);
  for (const z of [-2.60,-1.06,.53,2.12]) {
    axle(gear,z,.67,1.57);
    for (const side of [-1,1]) {
      rim(gear,side*1.61,.70,z,.685,.46,side,6,1);
      box(body,m,.64,.09,1.33,side*1.52,1.42,z);
      box(body,trim,.11,.12,1.26,side*1.84,1.39,z);
      for(const edge of [-1,1]) box(body,iron('shadow'),.40,.12,.12,side*1.67,1.31,z+edge*.63).rotation.x=edge*.36;
    }
  }
  for (const side of [-1,1]) {
    light(body,side*1.045,1.14,3.25,white(),.54,.14);
    light(body,side*1.06,1.31,-3.552,red(),.53,.16);
    rod(body,iron('cable'),[side*1.17,1.37,2.25],[side*1.44,1.33,3.01],.059);
    rod(body,trim,[side*1.25,.81,-2.86],[side*1.32,1.04,-3.54],.104);
    box(body,iron('iron'),.16,.17,2.11,side*1.46,.87,.06);
    for(const z of [-2.12,-1.76,.18,1.66]) cyl(body,iron('bolt'),.062,.08,side*1.48,1.10,z,'x',6);
    rod(body,m,[side*.34,1.75,-2.40],[side*.64,2.49,-1.71],.166,9);
    launcher(root,m,side);
  }
  barsOnNose(body,1.92,.82,3.56,12);
  box(body,iron('shadow'),2.10,.15,.31,0,.63,3.58);
  box(body,iron('iron'),2.4,.17,.25,0,1.56,-3.50);
  striped(body,0,1.24,-3.57,1.15,Math.PI);
  numberPlate(body,'octo','38',1.48,1.15,-.27);
  return root;
}

function batchByMaterial(model) {
  model.updateMatrixWorld(true);
  const buffers=new Map();
  model.traverse(m=>{
    if(!m.isMesh) return;
    const material=m.material;
    if(!buffers.has(material)) buffers.set(material,{pos:[],norm:[],uv:[]});
    const dest=buffers.get(material);
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    for(const [name,key] of [['position','pos'],['normal','norm'],['uv','uv']]){
      for(const v of g.attributes[name].array) dest[key].push(v);
    }
    g.dispose();
  });
  const batch=new T.Group();
  batch.name=model.name;
  for(const [material,b] of buffers){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    const mesh=new T.Mesh(geo,material);
    batch.add(mesh);
  }
  return batch;
}
const factories = {jeep, tracked, octo};
const models = new Map();
G.JayVehicles = {
  make(id) {
    if (!models.has(id)) models.set(id, batchByMaterial(factories[id]()));
    const model = models.get(id).clone();
    model.scale.setScalar(1.25);
    return model;
  },
};
})(window.THREE);
