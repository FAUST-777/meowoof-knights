// 鸚鵡螺號 II 的船件（貓狗騎士・深淵下潛版）
//   槽位、掛點、炮口、飛彈口、噴焰的位置都跟《漂浮國度》一樣（玩法不變），
//   建模改成《星際快遞》零件圖的風格：深色多邊形、斜切邊的裝甲塊、內嵌面板與接縫、散熱格柵、外露管線、
//   鉚釘、警示斑馬紋、紅／青／洋紅霓虹燈條、疊層噴口。
//   零件很多，所以每個零件做完會把「同材質、不會動」的網格合併成一個（mergeStatic），畫面才不會卡。
import { parts } from './catalog.js';
const T = THREE;
export const sample = {
  hull:['h_haul','h_dart','h_old'], bow:['w_blunt','w_spike','w_drill'],
  bridge:['b_cab','b_tac','b_cat'], cargo:['c_small','c_std','c_cold'],
  engine:['e_ion','e_twin','e_sail'], main:['m_rail','m_gold','m_beam'],
  gun:['g_pulse','g_laser','g_mini','g_cat','g_fab','g_hose'], missile:['s_swarm','s_spiral'],
};
export const starters = Object.fromEntries(Object.entries(sample).map(([slot,ids])=>[slot,ids[0]]));
// 星際快遞的配色：槍鐵灰、深灰、近黑、鏽紅箍環、亮鉚釘；霓虹：青、紅、洋紅、琥珀
const metal='#4d5761', steel='#727d88', dark='#2c333b', black='#11161b', warm='#8a3a32', bolt='#aeb5bc', plateG='#55645c', brass='#a8874e';
const cyan='#2fe6ff', red='#ff3b55', magenta='#ff4fd8', amber='#ffb347';
const geometries=new Map(), materials=new Map();
function geometry(key,create){ if(!geometries.has(key))geometries.set(key,create()); return geometries.get(key); }
function material(color,glow){
  const key=color+Boolean(glow);
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({
    color, metalness:glow?0.05:0.5, roughness:glow?0.4:0.52, flatShading:true, emissive:glow?color:0, emissiveIntensity:glow?1.7:0,
  }));
  return materials.get(key);
}
let hazardMat=null;
function hazard(){ // 黃黑警示斑馬紋
  if(hazardMat)return hazardMat;
  const c=document.createElement('canvas');c.width=64;c.height=16;const g=c.getContext('2d');
  g.fillStyle='#1b1b1b';g.fillRect(0,0,64,16);g.fillStyle='#e6b42a';
  for(let x=-16;x<64;x+=16){g.beginPath();g.moveTo(x,16);g.lineTo(x+8,16);g.lineTo(x+16,0);g.lineTo(x+8,0);g.fill();}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;
  return hazardMat=new T.MeshStandardMaterial({map:tx,metalness:.3,roughness:.6,flatShading:true});
}
function draw(g,geo,color,x,y,z,glow=false){
  const m=new T.Mesh(geo,typeof color==='string'?material(color,glow):color);
  m.position.set(x,y,z); g.add(m); return m;
}
const box=(g,x,y,z,w,h,d,c,e)=>draw(g,geometry('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z,e);
function tube(g,x,y,z,r1,r2,length,c,axis='z',segments=10,e=false){
  const m=draw(g,geometry('c'+[r1,r2,length,segments],()=>new T.CylinderGeometry(r1,r2,length,segments)),c,x,y,z,e);
  if(axis==='z')m.rotation.x=-Math.PI/2;
  if(axis==='x')m.rotation.z=-Math.PI/2;
  return m;
}
// 斜切邊的厚鐵塊：w×h 的八角形截面（四角切掉 cut），沿 z 擠出 d
function chamfer(g,x,y,z,w,h,d,c,cut=0.22,e=false){
  const geo=geometry('k'+[w,h,d,cut],()=>{
    const k=Math.min(w,h)*cut, s=new T.Shape();
    s.moveTo(-w/2+k,-h/2);s.lineTo(w/2-k,-h/2);s.lineTo(w/2,-h/2+k);s.lineTo(w/2,h/2-k);s.lineTo(w/2-k,h/2);s.lineTo(-w/2+k,h/2);s.lineTo(-w/2,h/2-k);s.lineTo(-w/2,-h/2+k);
    const e=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:Math.min(.05,d*.12),bevelSize:Math.min(.04,k*.5),bevelSegments:1});e.center();return e;
  });
  return draw(g,geo,c,x,y,z,e);
}
// 裝甲板：斜切鐵塊＋內嵌面板＋接縫＋四顆鉚釘（top=朝上那面）
function plate(g,x,y,z,w,h,d,c,inset=steel){
  const m=chamfer(g,x,y,z,w,h,d,c,.18);
  box(g,x,y+h/2+.012,z,w*.78,.025,d*.74,inset);
  box(g,x,y+h/2+.03,z-d*.12,w*.8,.012,.035,black);
  for(const sx of [-1,1])for(const sz of [-1,1])box(g,x+sx*w*.4,y+h/2+.03,z+sz*d*.4,.05,.03,.05,bolt);
  return m;
}
// 散熱格柵：凹槽＋一排斜葉片
function vents(g,x,y,z,w,d,n,c=metal,axis='z'){
  box(g,x,y,z,axis==='z'?w:d,.05,axis==='z'?d:w,black);
  for(let i=0;i<n;i++){
    const f=(i+.5)/n-.5, s=box(g,axis==='z'?x:x+f*d,y+.035,axis==='z'?z+f*d:z,axis==='z'?w*.92:.04,.03,axis==='z'?.04:w*.92,c);
    if(axis==='z')s.rotation.x=.5;else s.rotation.z=.5;
  }
}
// 霓虹燈條：深色燈座＋發光條
function neon(g,x,y,z,w,h,d,c){ box(g,x,y,z,w+.03,h+.03,d+.03,black); return box(g,x,y,z,w,h,d,c,true); }
// 外露管線（CatmullRom 管子）＋管夾
function pipe(g,pts,r,c=warm,clamps=0){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  draw(g,new T.TubeGeometry(curve,Math.max(8,pts.length*6),r,6,false),c,0,0,0);
  for(let i=1;i<=clamps;i++){const p=curve.getPoint(i/(clamps+1));box(g,p.x,p.y,p.z,r*3.2,r*3.2,r*1.6,dark);}
}
function rails(g,x,y,z,count,color){ for(let i=0;i<count;i++)box(g,x,y,z+i*0.19,0.083,0.11,0.092,color,true); }
function bolts(g,width,y,zs){ for(const sign of [-1,1])for(const z of zs)tube(g,sign*width,y,z,0.075,0.075,0.052,bolt,'y',6); }
function solid(g,x,y,z,w,h,d,taper,c){
  const key='a'+[w,h,d,taper];
  const geo=geometry(key,()=>{
    const sections=[[-d/2,taper],[d/2,1]],vertices=[];
    for(const [z,scale] of sections)for(const [fx,fy] of [[-.36,-1],[.36,-1],[.5,-.45],[.5,.45],[.32,1],[-.32,1],[-.5,.45],[-.5,-.45]])vertices.push(fx*w*scale,fy*h*scale/2,z);
    const index=[];
    for(let i=0;i<8;i++){const j=(i+1)%8;index.push(i,j,i+8,j,j+8,i+8);}
    for(let i=1;i<7;i++)index.push(0,i+1,i,8,8+i,8+i+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(index);g.computeVertexNormals();return g;
  });
  return draw(g,geo,c,x,y,z);
}
function torus(g,x,y,z,r,width,c,tilt=0){ const m=draw(g,geometry('r'+[r,width],()=>new T.TorusGeometry(r,width,6,24)),c,x,y,z); m.rotation.y=tilt; return m; }
// 同材質、不會動的網格合併成一個（旋轉砲管、噴焰、玻璃這些有標記的不合併）
const merged=[];
function mergeStatic(g){
  const groups=new Map();
  for(const c of [...g.children]){
    if(!c.isMesh||c.userData.paintRole||c.userData.keep)continue;
    if(!groups.has(c.material))groups.set(c.material,[]);
    groups.get(c.material).push(c);
  }
  for(const [mat,list] of groups){
    if(list.length<2)continue;
    const arrays=[];let n=0;
    for(const c of list){c.updateMatrix();let geo=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();geo.applyMatrix4(c.matrix);const a=geo.attributes.position.array;arrays.push(a);n+=a.length;geo.dispose();g.remove(c);}
    const all=new Float32Array(n);let o=0;for(const a of arrays){all.set(a,o);o+=a.length;}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(all,3));geo.computeVertexNormals();
    const m=new T.Mesh(geo,mat);g.add(m);merged.push(geo);
  }
}

// ── 船體 ─────────────────────────────────────────────────────────────
function hull(g,i){
  const width=[4.85,3.82,4.34][i], length=[13.4,14.65,13][i], radius=width/2;
  const profile=[[-.5,.17],[-.48,.42],[-.44,.66],[-.38,.84],[-.30,.95],[-.20,.99],[-.08,1],[.08,1],[.2,.98],[.3,.92],[.38,.8],[.44,.64],[.48,.5],[.5,.37]];
  const shell=geometry('submarine'+i,()=>{
    const vertices=[],triangles=[],facets=20;
    for(const [axial,section] of profile)for(let n=0;n<facets;n++){
      const angle=2*Math.PI*n/facets+(Math.round(axial*20)%2?Math.PI/facets*.35:0);
      vertices.push(Math.sin(angle)*radius*section,Math.cos(angle)*1.62*section-0.32,axial*length);
    }
    for(let row=0;row<profile.length-1;row++)for(let n=0;n<facets;n++){const a=row*facets+n,b=row*facets+(n+1)%facets;triangles.push(a,a+facets,b,b,a+facets,b+facets);}
    const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));shape.setIndex(triangles);shape.computeVertexNormals();return shape;
  });
  draw(g,shell,['#4c5964','#43535c','#535a5a'][i],0,0,0);
  tube(g,0,-0.32,-length*0.5,0.27,0.40,0.14,dark);
  tube(g,0,-0.32,length*0.5,0.68,0.52,0.16,dark);
  // 環形接縫：粗的深色箍＋細的鏽紅箍
  for(const [z,section] of [[-.38,.86],[-.27,.985],[-.1,1],[.11,1],[.27,.94],[.41,.69]]){
    const seam=torus(g,0,-0.32,z*length,1,0.035,dark);seam.scale.set(radius*section+.02,1.62*section+.02,1);
    const s2=torus(g,0,-0.32,z*length+.14,1,0.014,warm);s2.scale.set(radius*section+.015,1.62*section+.015,1);
  }
  // 背部甲板：分段的甲板塊＋艙口＋兩側欄杆
  const deck=solid(g,0,1.03,-0.68,width*0.50,0.34,length*0.80,0.69,'#2e363e');deck.name='dorsal deck';
  for(let n=0;n<7;n++){
    const z=-length*.36+n*length*.1, w=width*.42*(n<2?.82+n*.08:1);
    plate(g,0,1.18,z,w,.1,length*.085,metal,'#4a535c');
    if(n%3===1){tube(g,0,1.27,z,.22,.24,.06,dark,'y',8);tube(g,0,1.3,z,.15,.15,.03,steel,'y',8);}
  }
  for(const side of [-1,1]){
    for(let n=0;n<9;n++)box(g,side*width*.24,1.36,-length*.34+n*length*.085,.035,.22,.035,bolt);
    box(g,side*width*.24,1.47,-length*.0,.03,.03,length*.7,bolt);
  }
  // 兩舷：上排厚裝甲板（內嵌面板、霓虹縫）、下排壓載艙鼓包、管線、舷窗
  for(const side of [-1,1]){
    const edge=side*radius;
    for(let n=0;n<6;n++){
      const z=-3.78+n*1.39;
      const pl=solid(g,edge*0.91,0.08,z,.46,.66,1.22,0.82,metal);pl.rotation.z=side*-0.31;
      const inset=solid(g,edge*0.965,0.1,z,.08,.5,.9,0.85,steel);inset.rotation.z=side*-0.31;
      neon(g,edge*0.985,0.36,z-.39,0.035,0.1,0.2,n%2?cyan:red);
      box(g,edge*0.91,-0.34,z+.14,0.12,0.07,0.48,'#1b2a30');
      vents(g,edge*.86,.52,z+.3,.18,.36,4,steel,'z');
      box(g,edge*.99,-.05,z-.1,.04,.12,.12,amber,true); // 舷窗
    }
    // 壓載艙鼓包
    const ball=tube(g,edge*.86,-.75,-.2,.32,.32,length*.62,'#2a3238','z',8);ball.userData.keep=false;
    for(let n=0;n<5;n++)tube(g,edge*.86,-.75,-length*.26+n*length*.13,.36,.36,.12,dark,'z',8);
    tube(g,edge*.86,-.75,-.2-length*.31,.0,.32,.4,'#2a3238','z',8).rotation.x=Math.PI/2;
    // 外露管線（兩條，有管夾）
    pipe(g,[[edge*.97,.28,-length*.36],[edge*1.0,.22,-length*.1],[edge*1.0,.22,length*.15],[edge*.93,.3,length*.36]],.055,warm,5);
    pipe(g,[[edge*.95,.0,-length*.3],[edge*.99,-.08,0],[edge*.93,.02,length*.33]],.04,'#4a535c',4);
    const fin=solid(g,side*(radius+0.47),-0.52,length*0.325,1.86,0.22,2.86,0.21,'#33424a');fin.rotation.y=side*0.48;
    neon(g,side*(radius+0.95),-0.44,length*0.36,.3,.05,.6,side<0?red:cyan);
    const forePlane=solid(g,side*(radius*0.8),-0.65,-length*0.31,1.92,0.18,1.30,0.47,'#33424a');forePlane.rotation.y=side*-0.29;
    box(g,side*(radius*.8+.55),-0.62,-length*.31,.5,.03,.08,side<0?red:cyan,true);
  }
  // 沿船殼曲面鋪滿多排斜切裝甲板（避開兩舷副炮那一帶），每塊長短不一，有的帶霓虹縫或格柵
  const secAt=z=>{for(let k=1;k<profile.length;k++){const [a0,s0]=profile[k-1],[a1,s1]=profile[k];if(z>=a0&&z<=a1)return s0+(s1-s0)*(z-a0)/(a1-a0);}return .4;};
  let seed=7+i*13;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
  for(const side of [-1,1])for(const a of [0.42,0.78,2.12,2.48]){
    let z=-length*.4;
    while(z<length*.38){
      const len=.55+rnd()*.7, zc=z+len/2, sec=secAt(zc/length)*1.015;
      const nx=Math.sin(a)/radius, ny=Math.cos(a)/1.62, nl=Math.hypot(nx,ny);
      const px=side*Math.sin(a)*radius*sec, py=Math.cos(a)*1.62*sec-.32;
      const pl=chamfer(g,px+side*nx/nl*.03,py+ny/nl*.03,zc,.62,.07,len-.06,rnd()<.25?steel:'#3e4751',.3);
      pl.rotation.z=Math.atan2(-side*nx,ny);
      const r2=rnd();
      if(r2<.18)neon(g,px+side*nx/nl*.08,py+ny/nl*.08,zc,.04,.03,len*.5,a<1?cyan:red).rotation.z=pl.rotation.z;
      else if(r2<.32){const v=box(g,px+side*nx/nl*.075,py+ny/nl*.075,zc,.36,.02,len*.5,black);v.rotation.z=pl.rotation.z;}
      z+=len;
    }
  }
  // 下半部的肋板（一圈一圈凸起的框）
  for(let n=0;n<9;n++){const z=-length*.36+n*length*.09, sec=secAt(z/length);for(const side of [-1,1]){const rib=chamfer(g,side*radius*sec*.98,-.95*sec-.1,z,.12,.5,.1,dark,.3);rib.rotation.z=side*.55;}}
  // 龍骨：長條斜切塊＋燈＋聲納罩
  chamfer(g,0,-1.98,-.3,.55,.32,length*.62,dark,.3);
  for(let n=0;n<6;n++)box(g,0,-2.15,-length*.26+n*length*.1,.12,.05,.25,n%2?cyan:amber,true);
  const sonar=draw(g,geometry('dome',()=>new T.SphereGeometry(.42,10,6,0,Math.PI*2,0,Math.PI/2)),steel,0,-1.85,-length*.36);sonar.rotation.x=Math.PI;
  // 警示斑馬紋（船頭、船尾）
  for(const z of [-length*.43,length*.4]){const h=box(g,0,.95,z,width*.36,.05,.35,hazard());h.userData.keep=true;}
  // 艦尾垂直舵
  const tail=solid(g,0,0.68,length*0.423,0.29,2.17,1.38,0.45,dark);tail.rotation.x=-0.24;
  neon(g,0,1.78,length*0.459,0.16,0.068,.50,red);
  for(const y of [.4,.8,1.2])box(g,0,y,length*.43,.33,.04,.6,steel);
  bolts(g,radius*0.36,1.22,[-3.3,-1.7,-0.1,1.5,3.0]);
  // 船頭感測器群
  for(const [x,h] of [[-.5,.5],[.45,.8],[.1,.35]]){tube(g,x,1.5+h/2,-length*.3,.03,.04,h,bolt,'y',6);box(g,x,1.5+h,-length*.3,.09,.09,.09,x>0?red:cyan,true);}
  return {width,length};
}
// ── 船頭 ─────────────────────────────────────────────────────────────
function bow(g,i){
  solid(g,0,-0.01,0.22,1.93,0.62,1.05,0.67,dark);
  for(const s of [-1,1])vents(g,s*.62,.25,.3,.2,.5,3,metal,'z');
  if(i===0){ // 重型撞角：層疊斜切裝甲、液壓桿、牛角、紅燈
    chamfer(g,0,0.29,-0.5,1.35,0.83,1.56,'#4b4a46',.25);
    plate(g,0,.72,-.45,1.05,.08,1.2,metal,'#5a5852');
    chamfer(g,0,-0.1,-1.18,0.78,0.47,0.87,steel,.3);
    chamfer(g,0,-.12,-1.68,.5,.3,.25,dark,.3);
    for(const s of [-1,1]){
      const horn=torus(g,s*0.53,0.59,-0.42,0.48,0.13,'#8a7f6c',s*0.38);horn.rotation.z=s*0.4;
      neon(g,s*0.32,0.29,-1.02,0.22,0.1,0.14,red);
      tube(g,s*.48,0,-.6,.05,.05,.9,bolt,'z',6);tube(g,s*.48,0,-.2,.09,.09,.3,dark,'z',6);
      box(g,s*.69,.3,-.5,.05,.4,1.1,hazard()).userData.keep=true;
    }
  }else if(i===1){ // 長矛衝角：多片刀刃＋青色凹槽
    solid(g,0,0.06,-0.93,1.57,0.53,2.47,0.035,steel);
    solid(g,0,0.06,-1.25,.5,.25,2.2,.02,'#7d868f');
    for(const s of [-1,1]){
      const pl=solid(g,s*0.45,0.27,-0.92,0.39,0.17,1.83,0.05,metal);pl.rotation.y=s*0.24;
      neon(g,s*0.35,0.33,-0.55,0.06,0.04,0.72,cyan);
      const blade=solid(g,s*.55,-.12,-.75,.28,.1,1.3,.05,'#6d7680');blade.rotation.y=s*.4;
    }
    for(let n=0;n<4;n++)box(g,0,.36,-.2-n*.3,.3-n*.05,.04,.08,bolt);
  }else{ // 鑽頭：分段錐體＋螺旋刃＋霓虹環
    for(let k=0;k<5;k++){
      const r=0.74-k*0.126;
      tube(g,0,0.15,-k*0.27-0.26,r*0.92,r,0.32,k%2?warm:steel,'z',8);
      tube(g,0,0.15,-k*0.27-0.37,r*0.91,r*0.91,0.043,red,'z',8,k%2===0);
    }
    tube(g,0,0.15,-1.76,0,0.22,0.55,steel,'z',8);
    const pts=[];for(let a=0;a<=28;a++){const t=a/28,r=.78-.62*t;pts.push([Math.cos(t*Math.PI*7)*r,.15+Math.sin(t*Math.PI*7)*r,-.2-t*1.55]);}
    pipe(g,pts,.035,'#9aa1a8',0);
    for(const s of [-1,1])tube(g,s*.85,.15,.1,.12,.12,.5,dark,'z',8);
  }
}
// ── 駕駛台 ───────────────────────────────────────────────────────────
function bridge(g,i){
  const width=[1.73,2.06,2.07][i], tint=[red,'#86e8ff',cyan][i];
  solid(g,0,0.22,0,width,0.52,1.58,0.82,dark);
  solid(g,0,0.61,0.03,width*0.87,0.58,1.38,i===2?0.65:0.82,metal);
  solid(g,0,0.92,0.2,width*0.8,0.18,0.97,0.75,steel);
  plate(g,0,1.03,.24,width*.62,.06,.7,metal,'#58626b');
  for(const col of [-1,0,1]){
    const w=box(g,col*0.46,0.69,-0.64,0.35,i===2?0.34:0.15,0.055,tint,true);w.userData.paintRole='glass';w.rotation.x=i===2?-0.42:-0.26;
    box(g,col*.46,.69+(i===2?.19:.1),-.66,.39,.035,.07,dark);
  }
  for(const s of [-1,1]){
    const pane=box(g,s*width*0.437,0.7,-0.09,0.045,i===2?0.32:0.105,0.72,tint,true);pane.userData.paintRole='glass';pane.rotation.y=s*0.11;
    chamfer(g,s*0.61,0.26,0.54,0.49,0.25,0.42,black,.25);
    vents(g,s*width*.42,.42,.45,.14,.4,4,steel,'z');
    neon(g,s*width*.46,.18,-.2,.03,.04,.9,i===0?red:cyan);
    pipe(g,[[s*width*.42,.2,.75],[s*width*.48,.5,.6],[s*width*.44,.85,.45]],.03,warm,1);
  }
  for(const x of [-0.23,0.23])box(g,x,.70,-.68,.042,i===2?.40:.21,.045,steel);
  // 天線群、雷達、探照燈
  tube(g,-.55,1.25,.35,.025,.035,.5,bolt,'y',6);box(g,-.55,1.52,.35,.07,.07,.07,red,true);
  const dish=draw(g,geometry('dish',()=>new T.SphereGeometry(.22,10,5,0,Math.PI*2,0,Math.PI/2.3)),steel,.42,1.2,.32);dish.rotation.x=-1.1;
  tube(g,.42,1.08,.36,.03,.03,.2,bolt,'y',6);
  for(const s of [-1,1]){tube(g,s*.35,1.05,-.3,.08,.1,.16,dark,'z',8);box(g,s*.35,1.05,-.39,.1,.1,.02,'#fff3cf',true);}
  if(i===1){tube(g,-0.61,1.08,0.29,0.027,0.04,0.57,bolt,'y');chamfer(g,0.39,1.08,0.21,0.49,0.16,0.28,dark,.3);for(const x of [-.19,.19])box(g,x,1.11,-.06,.23,.16,.11,'#2f5a66');neon(g,0,1.18,.05,.5,.03,.05,cyan);}
  if(i===2)for(const s of [-1,1]){tube(g,s*0.58,1.02,0.28,0.06,0.23,0.27,dark,'y',6);box(g,s*.58,1.16,.28,.3,.02,.3,magenta,true);}
  if(i===0)for(const x of [-.32,.32])chamfer(g,x,.95,.31,.23,.075,.33,dark,.3);
}
// ── 貨倉 ─────────────────────────────────────────────────────────────
function cargo(g,i){
  const color=[magenta,cyan,cyan][i], width=[1.83,2.27,2.12][i];
  chamfer(g,0,0.28,0,width,0.83,1.83,i===2?'#2f4446':dark,.16);
  plate(g,0,0.66,0,width*.92,.08,1.72,metal,'#4f5961');
  for(const side of [-1,1]){
    for(const z of [-0.68,0.61])chamfer(g,side*width*0.395,0.33,z,0.25,0.76,0.24,steel,.3);
    for(const z of [-0.54,0,0.54]){
      box(g,side*width*0.504,0.37,z,0.035,i===2?0.43:0.20,0.424,i===2?'#347c86':metal,i===2);
      neon(g,side*width*0.53,0.55,z+0.05,0.03,0.08,0.11,color);
      box(g,side*width*.505,.12,z,.04,.12,.38,hazard()).userData.keep=true;
    }
    box(g,side*width*.33,.72,0,.10,.092,1.74,steel);
    if(i===0)for(const angle of [-.55,.55]){const b=box(g,side*width*.51,.38,.01,.043,.066,.53,steel);b.rotation.x=angle;}
    if(i===2)for(const z of [-.54,0,.54])neon(g,side*width*.525,.2,z,.03,.05,.3,cyan);
    for(let n=0;n<4;n++)box(g,side*width*.52,.1+n*.17,.8,.04,.03,.18,bolt); // 爬梯
  }
  for(const x of [-0.31,0.31]){chamfer(g,x,0.37,0.93,0.55,0.55,0.065,metal,.2);box(g,x,.37,.97,.05,.4,.02,dark);}
  vents(g,0,.71,-.5,.6,.4,4,steel,'z');
  bolts(g,width*0.381,0.71,[-0.6,0,0.6]);
}
// ── 引擎（像星際快遞的 e_fusion：疊在一起的圓筒噴口、鏽紅箍環、側面機箱）────────
function engine(g,i){
  const count=i===0?1:i===1?2:3;
  chamfer(g,0,0,0.12,count===1?1.5:2.45,1.0,0.7,dark,.2);
  plate(g,0,.52,.12,count===1?1.2:2.1,.06,.55,metal,'#4f5961');
  box(g,0,-.18,-.24,count===1?1.2:2.1,.1,.05,hazard()).userData.keep=true;
  const jets=[];
  for(let k=0;k<count;k++){
    const x=(k-(count-1)/2)*0.77, y=count===3&&k===1?0.34:0;
    const r=count===1?0.64:0.37, fire=i===2?'#68ffeb':cyan;
    tube(g,x,y,0.43,r,r*0.87,0.89,metal,'z',8);
    for(const z of [.25,.52])tube(g,x,y,z,r*1.04,r*1.04,.06,dark,'z',8);
    tube(g,x,y,0.83,r*1.12,r*1.05,0.17,warm,'z',8);
    tube(g,x,y,0.93,r*0.74,r*0.74,0.06,black,'z',8);
    for(let p=0;p<8;p++){const a=p/8*Math.PI*2,pt=box(g,x+Math.cos(a)*r*.98,y+Math.sin(a)*r*.98,.98,r*.22,r*.22,.12,steel);pt.rotation.z=a;} // 噴口外緣的瓣片
    const glow=tube(g,x,y,0.975,r*0.51,r*0.51,0.05,fire,'z',10,true);glow.userData.paintRole='glow';
    const jet=tube(g,x,y,1.23,r*0.31,0,0.62,fire,'z',8,true);jet.userData.paintRole='flame';jets.push(jet);
  }
  for(const side of [-1,1]){
    const sx=side*(count===1?.6:1.1);
    solid(g,sx,.18,.31,.22,.62,.95,.7,steel);
    for(const z of [.22,.44,.66])neon(g,sx+side*.11,.20,z,.03,.1,.08,i===2?magenta:cyan);
    vents(g,sx,.52,.3,.16,.5,4,metal,'z');
    pipe(g,[[sx,.5,-.15],[sx+side*.15,.65,.2],[sx,.5,.6]],.04,warm,1);
  }
  rails(g,-0.68,0.55,-0.03,3,i===2?magenta:cyan);
  box(g,.55,.45,-.1,.25,.12,.05,red,true);
  return jets;
}
// ── 武器（像星際快遞的 g_pulse：斜切砲塔殼、紅色三條 LED、制退器、散熱鰭）────────
function weapon(g,type,i){
  const small=type==='gun', color=small?[red,cyan,magenta,'#ee4ccc','#ff9a3c','#5eeaff'][i]:[red,'#f7c266','#ae8aff'][i];
  const size=small?0.64:1;
  const armor=i===1&&!small?'#8a6e46':small?plateG:metal;
  tube(g,0,0.12,0,0.47*size,0.55*size,0.19,dark,'y',10);
  torus(g,0,.22,0,.5*size,.03,warm).rotation.x=Math.PI/2;
  solid(g,0,0.36,0.11,0.88*size,0.46,0.93*size,0.76,armor);
  solid(g,0,0.56,0.2,0.62*size,0.13,0.56*size,0.63,steel);
  chamfer(g,0,.45,.5*size,.5*size,.3,.18*size,dark,.3);
  for(const s of [-1,1]){
    const side=solid(g,s*.4*size,.38,.12,.12,.36,.8*size,.7,dark);
    for(let n=0;n<3;n++)box(g,s*.47*size,.4,.0+n*.09*size,.02,.18,.04,red,true); // 紅色三條 LED
  }
  const rotor=new T.Group();rotor.position.set(0,0.46,-0.19);g.add(rotor);
  const barrels=small?[1,2,6,1,4,1][i]:[1,1,2][i], length=small?[0.76,0.85,0.86,0.83,0.97,0.88][i]:[1.67,1.53,1.84][i];
  tube(rotor,0,0,-.05,.2*size+.06,.24*size+.06,.3,dark,'z',8); // 砲盾
  for(let b=0;b<barrels;b++){
    const circular=barrels>=4, angle=b*2*Math.PI/barrels;
    const x=circular?Math.cos(angle)*0.125:(b-(barrels-1)/2)*(small?0.23:0.3);
    const y=circular?Math.sin(angle)*0.125:0;
    const radius=circular?0.042:small?(i===5?0.14:0.082):i===1?0.202:0.135;
    tube(rotor,x,y,-length/2,radius,radius*1.3,length,'#2b3036','z',8);
    for(const p of [0.22,0.45,0.7])tube(rotor,x,y,-length*p,radius*1.3,radius*1.3,0.07,dark,'z',8);
    if(!circular){ // 制退器
      const mb=chamfer(rotor,x,y,-length-.02,radius*2.6,radius*2.4,.22,dark,.3);
      for(const dz of [-.05,.05])box(rotor,x,y,-length-.02+dz,radius*2.8,radius*.5,.03,black);
    }
    tube(rotor,x,y,-length+0.013,radius*0.6,radius*0.6,0.027,black,'z',8);
    if(!circular)neon(rotor,x,y+radius*1.37,-length*0.33,0.05,0.022,length*0.43,color);
  }
  for(const s of [-1,1])rails(g,s*0.31*size,0.615,0.04,3,color);
  if(small){
    if(barrels>=4){
      tube(rotor,0,0,-length*0.19,0.23,0.24,0.20,i===2?dark:steel,'z',8);
      tube(rotor,0,0,-length*0.83,0.19,0.20,0.12,steel,'z',8);
      tube(rotor,0,0,-length*0.32,0.24,0.24,0.052,color,'z',12,true);
    }
    for(const side of [-1,1]){
      const pl=solid(g,side*0.28,0.40,0.15,i===5?0.22:0.14,0.34,0.51,0.71,i===5?'#8d8a76':'#405b5d');pl.rotation.z=side*0.26;
      if(i===3)tube(g,side*0.30,0.43,-0.22,0.047,0.047,0.40,color,'z',8,true);
    }
    if(i===5)for(const z of [-.42,-.56,-.73])tube(rotor,0,0,z,.172,.172,.035,steel,'z',8);
    box(g,.32,.28,.32,.14,.16,.24,dark); // 彈藥箱
  }else{
    for(const side of [-1,1]){
      solid(g,side*.26,0.39,.04,.18,.39,.69,.67,i===1?'#a07a4c':steel);
      tube(g,side*.38,.36,.18,.086,.086,.069,dark,'x',8);
      for(let n=0;n<4;n++)box(g,side*.36,.62,-.05+n*.1,.1,.02,.06,steel); // 散熱鰭
    }
    if(i===1)tube(rotor,0,0,-length*.79,.243,.22,.31,'#a07a4c','z',8);
    if(i===2)for(const x of [-.28,.28])box(rotor,x,.16,-length*.40,.105,.055,length*.61,'#6f6e78');
    pipe(g,[[-.3,.3,.45],[-.4,.5,.2],[-.25,.62,-.05]],.03,warm,1);
  }
  g.userData.rotor=barrels>=4?rotor:null;
  g.userData.muzzle=new T.Vector3(0,0.46,-length-0.2);
  mergeStatic(rotor);
}
// ── 飛彈盒 ───────────────────────────────────────────────────────────
function missile(t,i){
  const colors={metal:steel,hull:dark,accent:metal,trim:bolt,glow:cyan};
  const meshBox=(g,w,h,d,c,x,y,z,e)=>box(g,x,y,z,w,h,d,c,e);
  const meshCylinder=(g,rt,rb,h,c,x,y,z,n)=>tube(g,x,y,z,rt,rb,h,c,'y',n);
  if(!i){
    const columns=[-0.28,0.28],ports=[];
    meshCylinder(t,0.38,0.48,0.11,colors.metal,0,0.055,0.06,12);
    chamfer(t,0,0.34,0,1.21,0.55,0.94,colors.hull,.2);
    plate(t,0,.62,0,1.15,.06,.9,metal,'#4f5961');
    meshBox(t,1.15,0.45,0.05,'#1a2228',0,0.34,-0.49);
    for(const side of [-1,1]){
      meshBox(t,0.09,0.13,0.91,colors.accent,side*0.58,0.55,0);
      for(const z of [-0.17,-0.04,0.09,0.22])meshBox(t,0.025,0.17,0.056,'#1b252b',side*0.612,0.32,z).rotation.x=-0.32;
      box(t,side*.61,.12,0,.03,.1,.85,hazard()).userData.keep=true;
    }
    for(const y of [0.225,0.466])for(const x of columns){
      meshCylinder(t,0.106,0.115,0.06,colors.metal,x,y,-0.534,10).rotation.x=-Math.PI/2;
      meshCylinder(t,0.075,0.075,0.013,'#0b1116',x,y,-0.569,10).rotation.x=Math.PI/2;
      box(t,x,y,-.575,.05,.05,.01,red,true);
      ports.push(new T.Vector3(x,y,-0.58));
    }
    for(const x of [-0.13,0,0.13])neon(t,x,0.706,0.28,0.06,0.03,0.08,colors.glow);
    t.userData.salvoPorts=ports;
  }else{
    meshBox(t,0.99,0.13,1.25,colors.metal,0,0.09,0);
    chamfer(t,0,0.26,0,0.91,0.28,1.12,colors.hull,.25);
    for(const side of [-1,1]){
      meshBox(t,0.07,0.09,1.2,colors.accent,side*0.43,0.4,0);
      for(const z of [-0.53,0.53]){meshBox(t,0.12,0.47,0.11,colors.metal,side*0.4,0.36,z);meshCylinder(t,0.034,0.034,0.04,colors.trim,side*0.4,0.61,z,6);}
      box(t,side*.47,.2,0,.02,.12,1.0,hazard()).userData.keep=true;
    }
    for(const x of [-0.245,0.245])for(const z of [-0.30,0.30]){
      const active=x<0&&z<0;
      meshCylinder(t,0.166,0.182,0.49,colors.metal,x,0.585,z,10);
      meshCylinder(t,0.184,0.173,0.10,warm,x,0.84,z,10);
      meshCylinder(t,0.125,0.125,0.018,'#0f1a20',x,0.898,z,10);
      if(!active)meshBox(t,0.18,0.023,0.075,colors.accent,x,0.912,z);
      meshBox(t,0.05,0.09,0.035,active?colors.glow:red,x,0.62,z-0.17,true);
    }
    t.userData.muzzle=new T.Vector3(-0.245,0.925,-0.30);
  }
}
export const mountCounts={ main:4, gun:6, missile:5 };
export function weaponLoadout(equipment,slot){
  const value=equipment[slot];
  if(slot==='main'&&Array.isArray(value)&&value.length===3)return [...value,starters.main];
  return Array.isArray(value)?value:Array(mountCounts[slot]).fill(value);
}
export function buildShip(equipment,look={}){
  merged.length=0;
  const model=new T.Group(),mounts={main:[],gun:[],missile:[]};
  const variant=(slot,id=equipment[slot])=>Math.max(0,sample[slot].indexOf(id));
  const hullGroup=new T.Group();model.add(hullGroup);
  const {width,length}=hull(hullGroup,variant('hull'));
  const group=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);model.add(g);return g;};
  const fit=(slot,x,y,z,build)=>{const g=group(x,y,z);mounts[slot]=g;build(g,variant(slot));return g;};
  fit('bow',0,-0.27,-length/2+0.02,bow);
  const bridgeMount=fit('bridge',0,1.21,0.64,bridge);
  bridgeMount.scale.set(1.16,1.3,1.25);
  tube(bridgeMount,0,1.55,0.29,0.033,0.051,1.22,steel,'y');
  neon(bridgeMount,0,2.19,0.29,0.087,0.088,0.087,red);
  tube(bridgeMount,-0.43,1.12,0.38,0.065,0.09,0.52,bolt,'y');
  const cargoMount=fit('cargo',0,-3.06,0.45,cargo);
  cargoMount.scale.set(1.45,1.95,2.58);
  const engines=fit('engine',0,-0.29,length/2-0.06,(g,i)=>{g.userData.jets=engine(g,i);});
  engines.scale.setScalar(1.19);
  const main=weaponLoadout(equipment,'main'),guns=weaponLoadout(equipment,'gun'),missiles=weaponLoadout(equipment,'missile');
  for(const [index,[x,y,z]] of [[0,0.80,-5.66],[0,1.03,-4.45],[0,1.22,-3.24],[0,1.45,-2.0]].entries()){
    if(index>0){tube(hullGroup,x,y-0.14,z,0.43,0.53,index===2?0.53:0.25,dark,'y');torus(hullGroup,x,y-.02,z,.5,.03,warm).rotation.x=Math.PI/2;}
    const g=group(x,y,z);g.scale.setScalar(0.66);
    weapon(g,'main',variant('main',main[index]));mounts.main.push(g);
  }
  for(const side of [-1,1])for(let index=0;index<6;index++){
    const z=-3.78+index*1.39, rim=width*(index===0?0.46:index===5?0.465:0.493);
    tube(hullGroup,side*rim,0.19,z,0.24,0.27,0.35,dark,'x',8);
    const g=group(side*(rim+0.20),0.11,z);g.scale.setScalar(0.70);
    g.rotation.y=-side*Math.PI/2;g.userData.side=side;g.userData.mountIndex=index;
    weapon(g,'gun',variant('gun',guns[index]));mounts.gun.push(g);
  }
  for(const [index,z] of [1.97,2.69,3.41,4.13,4.85].entries()){
    const y=1.18-Math.max(0,index-2)*0.10;
    solid(hullGroup,0,y-0.02,z,1.33,0.17,0.67,0.89,dark);
    const g=group(0,y,z);g.scale.set(0.78,0.76,0.57);
    missile(g,variant('missile',missiles[index]));mounts.missile.push(g);
  }
  // 合併每個零件裡不會動的網格
  for(const g of model.children)mergeStatic(g);
  const geos=[...merged];
  const paintMaterials=new Map();
  const slotByMount=new Map(Object.entries(mounts).flatMap(([slot,value])=>(Array.isArray(value)?value:[value]).map(g=>[g,slot])));
  for(const root of model.children){
    const slot=slotByMount.get(root)||'hull';
    root.traverse(node=>{
      if(!node.isMesh||node.material===hazardMat)return;
      const base=node.material,emissive=base.emissiveIntensity>0&&base.emissive.getHex()!==0;
      const role=node.userData.paintRole||(emissive?'lights':'body');
      const body=look[slot]||(['main','gun','missile'].includes(slot)?look.wpn:'')||look.hull;
      const hex=role==='body'?body:look[role];
      if(!hex&&(role!=='body'||!look.finish))return;
      const key='paint:'+base.uuid+':'+role+':'+(hex||'')+':'+(look.finish||'');
      if(!paintMaterials.has(key)){
        const m=base.clone();
        if(hex){ m.color.set(hex); if(role==='body')m.color.multiplyScalar(.42+base.color.getHSL({}).l*.75); else m.emissive.set(hex); }
        if(role==='body'&&look.finish){ m.metalness=look.finish==='metal'?.83:.18; m.roughness=look.finish==='metal'?.32:.87; }
        paintMaterials.set(key,m);
      }
      node.material=paintMaterials.get(key);
    });
  }
  return {model,mounts,jets:engines.userData.jets,hp:parts[equipment.hull].hp,disposePaint:()=>{for(const m of paintMaterials.values())m.dispose();for(const g of geos)g.dispose();}};
}
