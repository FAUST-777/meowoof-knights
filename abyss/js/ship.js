// 鸚鵡螺號 II 的船件（貓狗騎士・深淵下潛版）
//   槽位、掛點、炮口、飛彈口、噴焰的位置都跟《漂浮國度》一樣（玩法不變），
//   建模改成《星際快遞》零件圖的風格：深色多邊形、斜切邊的裝甲塊、內嵌面板與接縫、散熱格柵、外露管線、
//   鉚釘、警示斑馬紋、紅／青／洋紅霓虹燈條、疊層噴口。
//   零件很多，所以每個零件做完會把「同材質、不會動」的網格合併成一個（mergeStatic），畫面才不會卡。
import { parts } from './catalog.js';
const T = THREE;
export const sample = {
  hull:['h_haul','h_dart','h_old','h_std','h_eco','h_gold','h_mine','h_mech','h_scrap','h_judge','h_blade','h_wraith','h_bastion'],
  bow:['w_blunt','w_spike','w_drill','w_reef','w_field','w_mutant','w_icebreak','w_shield','w_athena','w_core'],
  bridge:['b_cab','b_tac','b_cat','b_chip','b_ai','b_octo','b_stalker','b_stalker2','b_stalker3'],
  cargo:['c_small','c_std','c_cold','c_kitchen','c_mega','c_worm','c_xeno','c_anchor','c_shuttle','c_earth'],
  wing:['f_basic','f_fore','f_armor','f_delta','f_ray','f_blade','f_bastion','f_turbo','f_wraith'],
  engine:['e_ion','e_twin','e_sail','e_super','e_fusion','e_bone','e_tri','e_twin2','e_plasma'],
  main:['m_rail','m_gold','m_beam','m_cat','m_neon','m_rail2','m_v','m_plasma','m_steam','m_snipe'],
  gun:['g_pulse','g_laser','g_mini','g_cat','g_fab','g_hose','g_storm','g_huang','g_scrap','g_rail','g_twin','g_ghost'],
  missile:['s_swarm','s_spiral','s_bio','s_drill','s_chick','s_nova','s_hive','s_xeno','s_fat','s_tri'],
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
function horn(g,pts,r0,r1,c,seg=24){ // 第 121 輪：漸細的角（沿曲線從 r0 收到 r1）
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),geo=new T.TubeGeometry(curve,seg,1,7,false),pos=geo.attributes.position,v=new T.Vector3();
  for(let i=0;i<=seg;i++){const ctr=curve.getPointAt(i/seg),r=r0+(r1-r0)*Math.pow(i/seg,.8);for(let j=0;j<=7;j++){const k=i*8+j;v.fromBufferAttribute(pos,k).sub(ctr).multiplyScalar(r).add(ctr);pos.setXYZ(k,v.x,v.y,v.z);}}
  geo.computeVertexNormals();return draw(g,geo,c,0,0,0);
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

// ── 船體（13 款）：共用潛艇殼＋各款的特徵 ────────────────────────────────
const HULLS={
  h_haul:{w:4.85,l:13.4,c:'#4c5964'}, h_dart:{w:3.3,l:15.8,c:'#43535c',dart:1}, h_old:{w:4.34,l:13,c:'#535a5a',rust:1},
  h_std:{w:4.4,l:13.6,c:'#505c66'}, h_gold:{w:4.5,l:13.8,c:'#4c5862',gold:1}, h_mine:{w:5.35,l:12.9,c:'#55504a',mine:1,box:1},
  h_mech:{w:4.9,l:13.4,c:'#454c54',mech:1}, h_eco:{w:3.95,l:14.4,c:'#3c4a4e',eco:1}, h_judge:{w:5.1,l:14.2,c:'#4b5655',judge:1},
  h_scrap:{w:4.5,l:13.4,c:'#4e5862',scrap:1}, h_blade:{w:4.05,l:15,c:'#4f5357',blade:1}, h_wraith:{w:4.2,l:14.8,c:'#3f3d4a',wraith:1},
  h_bastion:{w:5.5,l:13.2,c:'#4d5258',bastion:1},
};
function hull(g,id){
  const H=HULLS[id]||HULLS.h_haul, width=H.w, length=H.l, radius=width/2, i=Object.keys(HULLS).indexOf(id);
  const profile=H.box?[[-.5,.42],[-.48,.7],[-.45,.88],[-.4,.97],[-.3,1],[-.2,1],[-.08,1],[.08,1],[.2,1],[.3,1],[.38,.98],[.44,.9],[.48,.78],[.5,.62]]
    :[[-.5,.17],[-.48,.42],[-.44,.66],[-.38,.84],[-.30,.95],[-.20,.99],[-.08,1],[.08,1],[.2,.98],[.3,.92],[.38,.8],[.44,.64],[.48,.5],[.5,.37]];
  const se=v=>H.box?Math.sign(v)*Math.pow(Math.abs(v),.3):v; // 第 118 輪：天空洞截面接近長方形
  const shell=geometry('submarine'+id,()=>{
    const vertices=[],triangles=[],facets=20;
    for(const [axial,section] of profile)for(let n=0;n<facets;n++){
      const angle=2*Math.PI*n/facets+(!H.box&&Math.round(axial*20)%2?Math.PI/facets*.35:0);
      vertices.push(se(Math.sin(angle))*radius*section,se(Math.cos(angle))*1.62*section-0.32,axial*length);
    }
    for(let row=0;row<profile.length-1;row++)for(let n=0;n<facets;n++){const a=row*facets+n,b=row*facets+(n+1)%facets;triangles.push(a,a+facets,b,b,a+facets,b+facets);}
    const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));shape.setIndex(triangles);shape.computeVertexNormals();return shape;
  });
  draw(g,shell,H.c,0,0,0);
  const accentA=H.eco?'#7cff6a':H.wraith?magenta:H.blade||H.judge?red:cyan, accentB=H.eco?cyan:red; // 第 118 輪：荒闆、拼裝不再有金色、拼色
  tube(g,0,-0.32,-length*0.5,0.27,0.40,0.14,dark);
  tube(g,0,-0.32,length*0.5,0.68,0.52,0.16,dark);
  for(const [z,section] of [[-.38,.86],[-.27,.985],[-.1,1],[.11,1],[.27,.94],[.41,.69]]){
    if(H.box){for(const [w,h,y] of [[radius*2*section+.06,.07,1.62*section-.32],[radius*2*section+.06,.07,-1.62*section-.32]])box(g,0,y,z*length,w,h,.12,dark);for(const sd of [-1,1])box(g,sd*(radius*section+.03),-.32,z*length,.07,3.24*section,.12,dark);continue;}
    const seam=torus(g,0,-0.32,z*length,1,0.035,dark);seam.scale.set(radius*section+.02,1.62*section+.02,1);
    const s2=torus(g,0,-0.32,z*length+.14,1,0.014,warm);s2.scale.set(radius*section+.015,1.62*section+.015,1);
  }
  const deck=solid(g,0,1.03,-0.68,width*0.50,0.34,length*0.80,0.69,'#2e363e');deck.name='dorsal deck';
  for(let n=0;n<7;n++){
    const z=-length*.36+n*length*.1, w=width*.42*(n<2?.82+n*.08:1);
    plate(g,0,1.18,z,w,.1,length*.085,metal,'#4a535c');
    if(n%3===1){tube(g,0,1.27,z,.22,.24,.06,dark,'y',8);tube(g,0,1.3,z,.15,.15,.03,steel,'y',8);}
  }
  for(const side of [-1,1]){
    for(let n=0;n<9;n++)box(g,side*width*.24,1.36,-length*.34+n*length*.085,.035,.22,.035,bolt);
    box(g,side*width*.24,1.47,0,.03,.03,length*.7,bolt);
  }
  for(const side of [-1,1]){
    const edge=side*radius;
    for(let n=0;n<6;n++){
      const z=-3.78+n*1.39;
      const pl=solid(g,edge*0.91,0.08,z,.46,.66,1.22,0.82,metal);pl.rotation.z=side*-0.31;
      const inset=solid(g,edge*0.965,0.1,z,.08,.5,.9,0.85,steel);inset.rotation.z=side*-0.31;
      neon(g,edge*0.985,0.36,z-.39,0.035,0.1,0.2,n%2?accentA:accentB);
      box(g,edge*0.91,-0.34,z+.14,0.12,0.07,0.48,'#1b2a30');
      vents(g,edge*.86,.52,z+.3,.18,.36,4,steel,'z');
      box(g,edge*.99,-.05,z-.1,.04,.12,.12,amber,true);
    }
    tube(g,edge*.86,-.75,-.2,.32,.32,length*.62,'#2a3238','z',8);
    for(let n=0;n<5;n++)tube(g,edge*.86,-.75,-length*.26+n*length*.13,.36,.36,.12,dark,'z',8);
    pipe(g,[[edge*.97,.28,-length*.36],[edge*1.0,.22,-length*.1],[edge*1.0,.22,length*.15],[edge*.93,.3,length*.36]],.055,H.judge?red:warm,5);
    pipe(g,[[edge*.95,.0,-length*.3],[edge*.99,-.08,0],[edge*.93,.02,length*.33]],.04,'#4a535c',4);
  }
  const secAt=z=>{for(let k=1;k<profile.length;k++){const [a0,s0]=profile[k-1],[a1,s1]=profile[k];if(z>=a0&&z<=a1)return s0+(s1-s0)*(z-a0)/(a1-a0);}return .4;};
  let seed=7+i*13;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
  for(const side of [-1,1])for(const a of [0.42,0.78,2.12,2.48]){
    let z=-length*.4;
    while(z<length*.38){
      const len=.55+rnd()*.7, zc=z+len/2, sec=secAt(zc/length)*1.015;
      const nx=Math.sin(a)/radius, ny=Math.cos(a)/1.62, nl=Math.hypot(nx,ny);
      const px=side*se(Math.sin(a))*radius*sec, py=se(Math.cos(a))*1.62*sec-.32;
      const col=rnd()<.25?steel:'#3e4751';
      const pl=chamfer(g,px+side*nx/nl*.03,py+ny/nl*.03,zc,.62,.07,len-.06,col,.3);
      pl.rotation.z=Math.atan2(-side*nx,ny);
      const r2=rnd();
      if(r2<.18)neon(g,px+side*nx/nl*.08,py+ny/nl*.08,zc,.04,.03,len*.5,a<1?accentA:accentB).rotation.z=pl.rotation.z;
      else if(r2<.32){const v=box(g,px+side*nx/nl*.075,py+ny/nl*.075,zc,.36,.02,len*.5,black);v.rotation.z=pl.rotation.z;}
      z+=len;
    }
  }
  for(let n=0;n<9;n++){const z=-length*.36+n*length*.09, sec=secAt(z/length);for(const side of [-1,1]){const rib=chamfer(g,side*radius*sec*.98,-.95*sec-.1,z,.12,.5,.1,dark,.3);rib.rotation.z=side*.55;}}
  chamfer(g,0,-1.98,-.3,.55,.32,length*.62,dark,.3);
  for(let n=0;n<6;n++)box(g,0,-2.15,-length*.26+n*length*.1,.12,.05,.25,n%2?accentA:amber,true);
  const sonar=draw(g,geometry('dome',()=>new T.SphereGeometry(.42,10,6,0,Math.PI*2,0,Math.PI/2)),steel,0,-1.85,-length*.36);sonar.rotation.x=Math.PI;
  for(const z of [-length*.43,length*.4]){const h=box(g,0,.95,z,width*.36,.05,.35,hazard());h.userData.keep=true;}
  const tail=solid(g,0,0.68,length*0.423,0.29,2.17,1.38,0.45,dark);tail.rotation.x=-0.24;
  neon(g,0,1.78,length*0.459,0.16,0.068,.50,accentB);
  for(const y of [.4,.8,1.2])box(g,0,y,length*.43,.33,.04,.6,steel);
  bolts(g,radius*0.36,1.22,[-3.3,-1.7,-0.1,1.5,3.0]);
  for(const [x,h] of [[-.5,.5],[.45,.8],[.1,.35]]){tube(g,x,1.5+h/2,-length*.3,.03,.04,h,bolt,'y',6);box(g,x,1.5+h,-length*.3,.09,.09,.09,x>0?red:cyan,true);}
  // ── 各款特徵 ──
  if(H.gold){ // 荒闆（第 118 輪：拿掉金色，跟其他船殼同色）：船頭兩側一對往前彎的牛角、背上三根尖頂
    for(const side of [-1,1]){
      const P=[[side*radius*.62,.95,-length*.33],[side*(radius+.7),1.15,-length*.36],[side*(radius+1.3),1.75,-length*.42],[side*(radius+1.2),2.45,-length*.5],[side*(radius+.7),2.85,-length*.55]];
      const cv=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),R=[.36,.28,.2,.13,.07];
      for(let k=0;k<4;k++){const a=[0,.25,.5,.75][k],b=a+.27;pipe(g,[0,.5,1].map(f=>cv.getPoint(a+(b-a)*f).toArray()),R[k],k?steel:metal,0);}
      const tip=cv.getPoint(1),dir=cv.getTangent(1);const c=tube(g,tip.x,tip.y,tip.z,0,.08,.4,steel,'y',6);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);c.position.addScaledVector(dir,.15);
      tube(g,side*radius*.62,.95,-length*.33,.4,.4,.3,dark,'x',8);for(let k=0;k<3;k++)torus(g,...cv.getPoint(.12+k*.18).toArray(),R[k]+.03,.03,dark).lookAt(cv.getPoint(.13+k*.18).add(new T.Vector3()).clone());
    }
    for(const z of [-length*.2,length*.05,length*.28])tube(g,0,1.55,z,0,.18,.6,steel,'y',6);
  }
  if(H.mine){ // 礦工：兩側礦石斗、厚夾板、警示條
    for(const side of [-1,1]){
      for(const z of [-length*.18,length*.12]){chamfer(g,side*(radius+.35),-.2,z,.7,1.0,2.2,'#3c3a36',.25);box(g,side*(radius+.72),-.2,z,.04,.7,1.6,hazard()).userData.keep=true;for(let k=0;k<3;k++)draw(g,geometry('ore',()=>new T.DodecahedronGeometry(.22,0)),k%2?'#8a6a3a':'#4dffd2',side*(radius+.35),.38,z-.5+k*.5,k===1);}
    }
  }
  if(H.mech||H.bastion){ // 裝甲：一層又一層的厚裝甲塊
    for(const side of [-1,1])for(let n=0;n<4;n++){const z=-length*.27+n*length*.17;chamfer(g,side*(radius*.97),.25,z,.3,.9,length*.13,H.bastion?'#5a5e64':'#4a525a',.25);neon(g,side*(radius*1.08),.4,z,.03,.06,.5,red);}
  }
  if(H.bastion){ // 堡壘：背上城垛
    for(let n=0;n<5;n++){const z=-length*.3+n*length*.15;for(const side of [-1,1])chamfer(g,side*width*.26,1.42,z,.36,.36,.5,'#5a5e64',.3);}
  }
  if(H.eco){ // 碳纖維：背上兩道綠色導流鰭
    for(const side of [-1,1]){const f=solid(g,side*width*.18,1.5,length*.05,.08,.5,length*.5,.3,'#2a3438');neon(g,side*width*.18,1.76,length*.05,.03,.03,length*.4,'#7cff6a');}
    // 第 118 輪：環形裝飾：繞船身的三道環（深色環＋綠色光環）、背上兩個立環
    for(const z of [-3.08,-.3,2.48]){const sec=secAt(z/length),o=torus(g,0,-.32,z,1,.09,'#2a3438');o.scale.set(radius*sec+.12,1.62*sec+.12,1);const gl=torus(g,0,-.32,z+.13,1,.035,'#7cff6a');gl.scale.set(radius*sec+.1,1.62*sec+.1,1);gl.material=material('#7cff6a',true);}
    for(const z of [-length*.12,length*.22]){const r=torus(g,0,1.85,z,.42,.05,'#2a3438');r.rotation.y=Math.PI/2;const r2=torus(g,0,1.85,z,.3,.025,cyan);r2.rotation.y=Math.PI/2;r2.material=material(cyan,true);tube(g,0,1.5,z,.05,.05,.3,dark,'y',6);}
    const halo=torus(g,0,-.32,-length*.44,1,.05,'#7cff6a');halo.scale.set(radius*.75,1.62*.75,1);halo.material=material('#7cff6a',true);
  }
  if(H.judge){ // 審判者：纏繞全身的紅色粗管線
    for(const side of [-1,1]){pipe(g,[[side*radius*.8,.9,-length*.4],[side*radius*1.05,.3,-length*.2],[side*radius*.95,.9,0],[side*radius*1.05,.2,length*.2],[side*radius*.8,.8,length*.38]],.11,'#8a2a3a',6);}
    // 第 118 輪：蒸氣龐克：三條並排的銅管、壓力錶、閥門轉輪、背上的煙囪
    const cu='#9a5a34',br2='#7a6a4a';
    for(const side of [-1,1]){
      for(const [k,y] of [[0,-.5],[1,-.68],[2,-.86]])pipe(g,[[side*radius*.93,y,-length*.38],[side*(radius*1.0+.05),y-.05,-length*.15],[side*(radius*1.0+.05),y-.05,length*.15],[side*radius*.9,y,length*.4]],.05,k===1?br2:cu,k===1?4:0);
      for(const z of [-length*.3,length*.02,length*.3]){
        const x=side*(radius*.98+.08);tube(g,x,.68,z,.2,.2,.08,br2,'x',12);const face=tube(g,x+side*.05,.68,z,.16,.16,.02,'#e8e2d0','x',12);
        const nd=box(g,x+side*.07,.7,z,.01,.14,.02,red);nd.rotation.x=.6;
        const wheel=torus(g,side*(radius*.9+.25),-.15,z+1.2,.18,.025,warm);wheel.rotation.y=Math.PI/2;for(let k=0;k<3;k++)box(g,side*(radius*.9+.25),-.15,z+1.2,.02,.34,.03,warm).rotation.x=k*Math.PI/3;
        tube(g,side*(radius*.9+.12),-.15,z+1.2,.05,.05,.25,dark,'x',6);
      }
    }
    for(const [x,z,h] of [[-.75,length*.3,1.3],[.75,length*.3,1.3],[0,length*.36,1.7]]){
      tube(g,x,1.3+h/2,z,.17,.2,h,dark,'y',10);for(let k=0;k<3;k++)tube(g,x,1.35+k*h*.33,z,.23,.23,.08,k%2?cu:br2,'y',10);tube(g,x,1.3+h+.06,z,.25,.17,.14,cu,'y',10);
    }
    pipe(g,[[-.75,1.9,length*.3],[-.4,2.3,length*.33],[0,2.4,length*.36]],.06,cu,2);pipe(g,[[.75,1.9,length*.3],[.4,2.3,length*.33],[0,2.4,length*.36]],.06,cu,2);
    for(let n=0;n<4;n++)pipe(g,[[-width*.24,1.35,-length*.3+n*length*.16],[0,1.7,-length*.3+n*length*.16+.2],[width*.24,1.35,-length*.3+n*length*.16]],.045,cu,2);
  }
  if(H.blade){ // 第 118 輪：赤刃鋸齒；第 120 輪：尖刺全部往斜上 45 度、全紅，船尾加一組刀鋒尾翼
    const RB='#c4161c',up=new T.Vector3(0,1,0);
    const spike=(x,y,z,dir,len,r)=>{const t=tube(g,x+dir.x*len/2,y+dir.y*len/2,z+dir.z*len/2,0,r,len,RB,'y',4);t.rotation.set(0,0,0);t.quaternion.setFromUnitVectors(up,dir.clone().normalize());};
    for(const side of [-1,1])for(const [y,k] of [[.55,1],[-.55,.92]]){
      for(let n=0;n<26;n++){const z=-length*.4+n*length*.031,sec=secAt(z/length);spike(side*(radius*sec*k-.05),y,z,new T.Vector3(side,1,.18),.7,.13);}
      neon(g,side*(radius*k*.97),y,0,.03,.04,length*.72,red);
    }
    for(let n=0;n<14;n++)spike(0,1.3,-length*.3+n*length*.045,new T.Vector3(0,1,.55),.6,.13); // 背脊一排
    for(const side of [-1,1]){ // 刀鋒尾翼：往後掠的大刀片（斜上 45 度）＋水平刀翼
      const vb=draw(g,geometry('bladeV'+side,()=>flatWing([[0,0],[2.6*side,1.5],[3.3*side,3.4],[1.3*side,2.1],[.2*side,2.4]],.1)),RB,0,0,0);
      vb.position.set(side*.5,1.1,length*.36);vb.rotation.z=side*Math.PI/4;
      const hb=draw(g,geometry('bladeH'+side,()=>flatWing([[0,0],[2.2*side,1.3],[2.9*side,3.0],[1.0*side,1.9],[.2*side,2.2]],.1)),RB,0,0,0);
      hb.position.set(side*(radius*.6),-.45,length*.38);
      neon(g,side*1.9,2.4,length*.36+2.2,.04,.04,1.3,red).rotation.z=side*Math.PI/4;
    }
    const kb=draw(g,geometry('bladeK',()=>flatWing([[0,0],[1.2,2.4],[0,3.2],[-.15,1.2]],.1)),RB,0,0,0);kb.rotation.z=-Math.PI/2;kb.position.set(0,-1.3,length*.36); // 船尾下方的刀鰭
  }
  if(H.mine){ // 礦工：兩側礦石斗、厚夾板、警示條
    for(const side of [-1,1]){
      for(const z of [-length*.18,length*.12]){chamfer(g,side*(radius+.35),-.2,z,.7,1.0,2.2,'#3c3a36',.25);box(g,side*(radius+.72),-.2,z,.04,.7,1.6,hazard()).userData.keep=true;for(let k=0;k<3;k++)draw(g,geometry('ore',()=>new T.DodecahedronGeometry(.22,0)),k%2?'#8a6a3a':'#4dffd2',side*(radius+.35),.38,z-.5+k*.5,k===1);}
    }
  }
  if(H.mech||H.bastion){ // 裝甲：一層又一層的厚裝甲塊
    for(const side of [-1,1])for(let n=0;n<4;n++){const z=-length*.27+n*length*.17;chamfer(g,side*(radius*.97),.25,z,.3,.9,length*.13,H.bastion?'#5a5e64':'#4a525a',.25);neon(g,side*(radius*1.08),.4,z,.03,.06,.5,red);}
  }
  if(H.bastion){ // 堡壘：背上城垛
    for(let n=0;n<5;n++){const z=-length*.3+n*length*.15;for(const side of [-1,1])chamfer(g,side*width*.26,1.42,z,.36,.36,.5,'#5a5e64',.3);}
  }
  if(H.eco){ // 碳纖維：背上兩道綠色導流鰭
    for(const side of [-1,1]){const f=solid(g,side*width*.18,1.5,length*.05,.08,.5,length*.5,.3,'#2a3438');neon(g,side*width*.18,1.76,length*.05,.03,.03,length*.4,'#7cff6a');}
    // 第 118 輪：環形裝飾：繞船身的三道環（深色環＋綠色光環）、背上兩個立環
    for(const z of [-3.08,-.3,2.48]){const sec=secAt(z/length),o=torus(g,0,-.32,z,1,.09,'#2a3438');o.scale.set(radius*sec+.12,1.62*sec+.12,1);const gl=torus(g,0,-.32,z+.13,1,.035,'#7cff6a');gl.scale.set(radius*sec+.1,1.62*sec+.1,1);gl.material=material('#7cff6a',true);}
    for(const z of [-length*.12,length*.22]){const r=torus(g,0,1.85,z,.42,.05,'#2a3438');r.rotation.y=Math.PI/2;const r2=torus(g,0,1.85,z,.3,.025,cyan);r2.rotation.y=Math.PI/2;r2.material=material(cyan,true);tube(g,0,1.5,z,.05,.05,.3,dark,'y',6);}
    const halo=torus(g,0,-.32,-length*.44,1,.05,'#7cff6a');halo.scale.set(radius*.75,1.62*.75,1);halo.material=material('#7cff6a',true);
  }
  if(H.judge){ // 審判者：纏繞全身的紅色粗管線
    for(const side of [-1,1]){pipe(g,[[side*radius*.8,.9,-length*.4],[side*radius*1.05,.3,-length*.2],[side*radius*.95,.9,0],[side*radius*1.05,.2,length*.2],[side*radius*.8,.8,length*.38]],.11,'#8a2a3a',6);}
    // 第 118 輪：蒸氣龐克：三條並排的銅管、壓力錶、閥門轉輪、背上的煙囪
    const cu='#9a5a34',br2='#7a6a4a';
    for(const side of [-1,1]){
      for(const [k,y] of [[0,-.5],[1,-.68],[2,-.86]])pipe(g,[[side*radius*.93,y,-length*.38],[side*(radius*1.0+.05),y-.05,-length*.15],[side*(radius*1.0+.05),y-.05,length*.15],[side*radius*.9,y,length*.4]],.05,k===1?br2:cu,k===1?4:0);
      for(const z of [-length*.3,length*.02,length*.3]){
        const x=side*(radius*.98+.08);tube(g,x,.68,z,.2,.2,.08,br2,'x',12);const face=tube(g,x+side*.05,.68,z,.16,.16,.02,'#e8e2d0','x',12);
        const nd=box(g,x+side*.07,.7,z,.01,.14,.02,red);nd.rotation.x=.6;
        const wheel=torus(g,side*(radius*.9+.25),-.15,z+1.2,.18,.025,warm);wheel.rotation.y=Math.PI/2;for(let k=0;k<3;k++)box(g,side*(radius*.9+.25),-.15,z+1.2,.02,.34,.03,warm).rotation.x=k*Math.PI/3;
        tube(g,side*(radius*.9+.12),-.15,z+1.2,.05,.05,.25,dark,'x',6);
      }
    }
    for(const [x,z,h] of [[-.75,length*.3,1.3],[.75,length*.3,1.3],[0,length*.36,1.7]]){
      tube(g,x,1.3+h/2,z,.17,.2,h,dark,'y',10);for(let k=0;k<3;k++)tube(g,x,1.35+k*h*.33,z,.23,.23,.08,k%2?cu:br2,'y',10);tube(g,x,1.3+h+.06,z,.25,.17,.14,cu,'y',10);
    }
    pipe(g,[[-.75,1.9,length*.3],[-.4,2.3,length*.33],[0,2.4,length*.36]],.06,cu,2);pipe(g,[[.75,1.9,length*.3],[.4,2.3,length*.33],[0,2.4,length*.36]],.06,cu,2);
    for(let n=0;n<4;n++)pipe(g,[[-width*.24,1.35,-length*.3+n*length*.16],[0,1.7,-length*.3+n*length*.16+.2],[width*.24,1.35,-length*.3+n*length*.16]],.045,cu,2);
  }
  if(H.blade){ // 第 118 輪：赤刃：兩側上下兩排鋸齒、龍骨一排往下的鋸齒，齒根一條紅光
    for(const side of [-1,1])for(const [y,k] of [[.55,1],[-.55,.92]]){
      for(let n=0;n<26;n++){const z=-length*.4+n*length*.031,sec=secAt(z/length),x=side*(radius*sec*k+.02);const t=tube(g,x,y,z,0,.25,.64,'#7a7f84','x',4);t.rotation.z=side>0?-Math.PI/2:Math.PI/2;t.rotation.y=side*-.5;t.scale.set(1,1,.45);}
      neon(g,side*(radius*k*.97),y,0,.03,.04,length*.72,red);
    }
    for(let n=0;n<16;n++){const t=tube(g,0,-2.1,-length*.3+n*length*.04,0,.22,.58,'#7a7f84','y',4);t.rotation.x=Math.PI+.5;t.scale.set(.45,1,1);}
  }
  if(H.mine){ // 第 118 輪：天空洞：方方正正的貨櫃式裝甲塊
    for(const side of [-1,1])for(let n=0;n<5;n++){const z=-length*.32+n*length*.16;box(g,side*(radius+.1),.75,z,.35,.55,length*.13,'#4a4844');box(g,side*(radius+.28),.75,z,.04,.4,length*.11,dark);}
    for(let n=0;n<3;n++)box(g,0,-2.0,-length*.25+n*length*.25,width*.5,.35,length*.18,'#4a4844');
  }
  if(H.dart){ // 第 118 輪：疾風快遞：船身更細長，尾部一組 V 形尾鰭＋水平尾翼、腹鰭
    for(const side of [-1,1]){
      const v=solid(g,side*.75,1.25,length*.4,.14,1.7,1.9,.35,metal);v.rotation.z=side*-.55;v.rotation.x=-.25;neon(g,side*1.05,1.75,length*.42,.04,.04,.9,cyan).rotation.z=side*-.55;
      const h=solid(g,side*(radius+.45),-.35,length*.42,1.4,.12,1.5,.35,metal);h.rotation.y=side*.35;box(g,side*(radius+.95),-.32,length*.44,.5,.03,.06,cyan,true);
    }
    const vf=solid(g,0,-2.05,length*.38,.12,1.1,1.6,.3,metal);vf.rotation.x=.3;
  }
  if(H.wraith){ // 第 118 輪：幽翼重塑成魟魚：扁平的外披膜（兩側像魟魚的胸鰭）、細長尾鞭；可以再加裝魟魚翼（第 120 輪拿掉船頭兩片頭鰭）
    const span=radius+3.3;
    for(const side of [-1,1]){
      const pts=[];for(let k=0;k<=12;k++){const t=k/12;pts.push([t*span,-length*.38+Math.pow(t,.8)*length*.34-Math.sin(t*Math.PI)*1.3]);}
      for(let k=12;k>=0;k--){const t=k/12;pts.push([t*span*.96,length*.36-Math.pow(t,.7)*length*.36+Math.sin(t*Math.PI)*.9]);}
      draw(g,geometry('manta'+side+length,()=>flatWing(pts.map(([x,z])=>[x*side,z]),.14)),'#34323f',0,-.22,0);
      for(let n=0;n<4;n++){const t=.4+n*.15;neon(g,side*t*span,-.13,-length*.38+Math.pow(t,.8)*length*.34-Math.sin(t*Math.PI)*1.3+.4,.55,.03,.06,magenta).rotation.y=side*-.45;}
      neon(g,side*(span*.62),-.13,length*.05,.05,.03,length*.4,magenta).rotation.y=side*.12;
    }
    tube(g,0,-.75,length*.5+2.6,.12,.015,4.6,'#2c2a36','z',6);neon(g,0,-.68,length*.5+1.2,.03,.03,1.6,magenta);
    const sp=tube(g,0,-.6,length*.5+.6,0,.12,.6,'#4a4458','y',5);sp.rotation.x=-1.2; // 尾刺
  }
  if(H.rust)for(let n=0;n<8;n++)box(g,(n%2?1:-1)*radius*.7,.6+n%3*.15,-length*.35+n*length*.09,.3,.02,.3,'#6a3a2a');
  return {width,length,accentA,accentB};
}
// ── 側翼（9 款，第 113 輪從船體獨立出來）：影響防禦和航速 ─────────────────────
function flatWing(pts,th){ // 平面翼：XZ 平面上的多邊形，往上擠出厚度 th
  const s=new T.Shape();pts.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
  const e=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1});e.rotateX(-Math.PI/2);e.translate(0,-th/2,0);return e;
}
function wing(g,id,H={width:4.6,length:13.6,accentA:cyan,accentB:red}){
  const radius=H.width/2, L=H.length, A=H.accentA, B=H.accentB;
  for(const side of [-1,1]){
    const S=(key,pts,th,c,x,y,z)=>{const m=draw(g,geometry('wg'+key+side,()=>{const e=flatWing(pts.map(([px,pz])=>[px*side,pz]),th);return e;}),c,x,y,z);return m;};
    if(id==='f_basic'||id==='f_fore'||id==='f_armor'){ // 尾鰭＋前潛舵（原本船身上的那組）
      const big=id==='f_fore'?1.25:1, thick=id==='f_armor'?.38:.22;
      const fin=solid(g,side*(radius+0.47),-0.52,L*0.325,1.86,thick,2.86,0.21,id==='f_armor'?'#4a5058':'#33424a');fin.rotation.y=side*0.48;
      neon(g,side*(radius+0.95),-0.44,L*0.36,.3,.05,.6,side<0?B:A);
      const fp=solid(g,side*(radius*0.8+(big-1)*.6),-0.65,-L*0.31,1.92*big,thick*.8,1.30*big,0.47,id==='f_armor'?'#4a5058':'#33424a');fp.rotation.y=side*-0.29;
      box(g,side*(radius*.8+.55*big),-0.62,-L*.31,.5,.03,.08,side<0?B:A,true);
      if(id==='f_fore'){const c=solid(g,side*(radius+.2),-.2,-L*.18,1.2,.16,.9,.4,'#33424a');c.rotation.y=side*-.2;neon(g,side*(radius+.6),-.12,-L*.18,.5,.03,.05,A);}
      if(id==='f_armor')for(const z of [L*.3,-L*.31]){const p=chamfer(g,side*(radius+.9),-.32+(z<0?-.12:0),z,.9,.12,.9,'#5a5e64',.3);p.rotation.y=side*(z<0?-.29:.48);box(g,side*(radius+1.35),-.3+(z<0?-.12:0),z,.04,.14,.8,hazard()).userData.keep=true;for(const dz of [-.3,.3])box(g,side*(radius+.9),-.22+(z<0?-.12:0),z+dz,.06,.04,.06,bolt);}
    }else if(id==='f_delta'){ // 三角掠翼：一大片往後掠的三角翼
      S('delta',[[0,-2.2],[3.4,1.6],[3.0,2.2],[0,2.4]],.16,'#3a4650',radius*side*.85,-.35,L*.08);
      neon(g,side*(radius+1.7),-.25,L*.12,.05,.04,2.6,A).rotation.y=side*.75;
      for(let n=0;n<3;n++)vents(g,side*(radius+.9),-.24,L*.02+n*.7,.5,.4,3,steel,'z');
    }else if(id==='f_ray'){ // 魟魚翼（第 114 輪：面積加大；所有裝飾都放在翼面子群組裡，跟著翼一起下垂，不再浮空）
      const wg=new T.Group();wg.position.set(side*radius*.78,-.4,L*.05);wg.rotation.z=side*-.12;g.add(wg);
      const SPAN=5.2,th=.2,top=th/2+.04;
      const fr=t=>-3.3+Math.sin(t*Math.PI)*.7+t*3.5, bk=t=>3.3-t*2.7; // 前緣（弧形）／後緣
      const pts=[];for(let k=0;k<=12;k++){const t=k/12;pts.push([t*SPAN,fr(t)]);}for(let k=12;k>=0;k--){const t=k/12;pts.push([t*SPAN,bk(t)]);}
      draw(wg,geometry('wgray'+side,()=>flatWing(pts.map(([px,pz])=>[px*side,pz]),th)),'#2f3d48',0,0,0);
      for(let n=0;n<4;n++){const t=.12+n*.2,x=t*SPAN,z0=fr(t)+.35,z1=bk(t)-.3;neon(wg,side*x,top,(z0+z1)/2,.06,.03,Math.max(.3,(z1-z0)*.8),n%2?A:B);}
      for(let n=0;n<3;n++){const t=.2+n*.25;box(wg,side*t*SPAN,top,fr(t)+.25,.5,.04,.1,steel);} // 前緣護條
      const tt=.97;tube(wg,side*tt*SPAN,-.15,(fr(tt)+bk(tt))/2+.35,.02,.1,.9,dark,'z',6); // 翼尖的尾刺，貼在翼尖下緣
    }else if(id==='f_blade'||id==='f_wraith'){ // 赤刃／幽翼：兩側往後掠的刀翼
      const wr=id==='f_wraith';
      const w=solid(g,side*(radius+1.1),.1,L*.05,wr?2.6:1.6,.12,L*.45,.15,wr?'#3a3646':'#5a5e62');w.rotation.y=side*(wr?.35:.18);
      neon(g,side*(radius+1.5),.18,L*.05,.04,.04,L*.32,wr?magenta:red).rotation.y=side*(wr?.35:.18);
      const w2=solid(g,side*(radius+.7),-.6,L*.2,wr?1.8:1.2,.1,L*.25,.2,wr?'#2c2a36':'#4a4e52');w2.rotation.y=side*.4;
      if(wr)for(let n=0;n<3;n++){const f=solid(g,side*(radius+2.2+n*.3),.15,L*.14+n*.4,.5,.06,1.4,.1,'#3a3646');f.rotation.y=side*.6;}
      else for(let n=0;n<4;n++)box(g,side*(radius+.9+n*.2),.2,L*-.05+n*.5,.06,.04,.3,bolt);
    }else if(id==='f_bastion'){ // 堡壘盾翼：兩側直立的厚盾板
      const p=chamfer(g,side*(radius+.55),.0,0,.3,2.0,L*.55,'#5a5e64',.25);p.rotation.y=side*.04;
      chamfer(g,side*(radius+.72),.0,0,.06,1.6,L*.45,'#6a7078',.3);
      for(let n=0;n<5;n++){neon(g,side*(radius+.76),.6,-L*.2+n*L*.1,.03,.06,.4,red);for(const y of [-.7,.7])box(g,side*(radius+.74),y,-L*.2+n*L*.1,.06,.06,.06,bolt);}
      box(g,side*(radius+.74),-.85,0,.04,.15,L*.5,hazard()).userData.keep=true;
      for(const z of [-L*.2,L*.2])tube(g,side*(radius+.25),.0,z,.12,.12,.5,dark,'x',6);
    }else if(id==='f_turbo'){ // 渦輪翼：短翼＋渦輪推進莢
      S('stub',[[0,-1.0],[2.0,-.6],[2.0,.7],[0,1.1]],.18,'#3a4650',radius*side*.85,-.4,L*.15);
      const x=side*(radius+1.9),z=L*.15;
      tube(g,x,-.4,z,.55,.5,2.2,'#2b3036','z',12);
      for(const dz of [-1.0,-.2,.6])tube(g,x,-.4,z+dz,.6,.6,.08,dark,'z',12);
      torus(g,x,-.4,z-1.12,.5,.06,steel).rotation.y=0;
      const fan=draw(g,geometry('fan',()=>new T.CylinderGeometry(.42,.42,.05,8)),steel,x,-.4,z-1.05);fan.rotation.x=Math.PI/2;
      tube(g,x,-.4,z-1.1,.0,.14,.3,dark,'z',8);
      const glow=tube(g,x,-.4,z+1.12,.38,.38,.05,A,'z',10,true);glow.userData.paintRole='glow';
      neon(g,x,.12,z,.06,.04,1.6,B);
    }
  }
}
// ── 船頭（10 款）：前三款是機械衝角，後面幾款是星際快遞的雕像船首 ──────────────
const stone='#8d8a84', stoneD='#5e5b57', bone='#d8d2c0';
function chevron(g){ // 雕像船首後面的「＞」形接座＋霓虹
  for(const s of [-1,1]){const arm=chamfer(g,s*.5,.0,.15,.32,.5,1.1,dark,.25);arm.rotation.y=s*.5;neon(g,s*.62,.2,.05,.03,.05,.4,red);}
  chamfer(g,0,0,.45,1.3,.55,.4,metal,.2);vents(g,0,.3,.45,.6,.3,3,steel,'z');
}
function bow(g,id){
  const k=['w_blunt','w_spike','w_drill'].indexOf(id);
  if(k>=0||id==='w_core')solid(g,0,-0.01,0.22,1.93,0.62,1.05,0.67,dark);
  if(k>=0||id==='w_core')for(const s of [-1,1])vents(g,s*.62,.25,.3,.2,.5,3,metal,'z');
  if(k===0){ // 第 121 輪：鈍頭船首改成衝撞用的白骨羊頭：厚重的額骨、往兩側捲的大羊角
    const W='#ece7da',W2='#d6cfbd',hole='#1a1512',HN='#cfc5ad';
    const cr=draw(g,geometry('ramc',()=>new T.IcosahedronGeometry(.62,1)),W,0,.42,-.5);cr.scale.set(1.05,.9,1.05);
    const fore=solid(g,0,.4,-1.0,.9,.72,.55,.7,W2); // 衝撞用的厚額板
    const sn=solid(g,0,.12,-1.45,.5,.42,.95,.5,W);sn.rotation.x=.12;
    for(let n=0;n<3;n++)box(g,0,.62-n*.18,-1.27,.7-n*.08,.05,.08,'#c4bba5');
    for(const s2 of [-1,1]){
      draw(g,geometry('ramsock',()=>new T.SphereGeometry(.15,8,6)),hole,s2*.42,.5,-.78).scale.set(.8,1,1.1);
      draw(g,geometry('ramnos',()=>new T.SphereGeometry(.06,6,4)),hole,s2*.1,.1,-1.92);
      const pts=[];for(let q=0;q<=20;q++){const t=q/20,a=t*Math.PI*1.65,R=.62-.34*t;pts.push([s2*(.45+t*.55),.75+Math.sin(a)*R,-.45+Math.cos(a)*R*-.1-(1-Math.cos(a))*R*.9+.2]);}
      horn(g,pts,.26,.05,HN,30); // 捲起來的大羊角
      for(let n=0;n<3;n++)tube(g,s2*.2,-.06,-1.7+n*.16,.0,.04,.16,'#fffaf0','y',4).rotation.x=Math.PI;
    }
    const jaw=solid(g,0,-.2,-1.3,.46,.14,1.0,.5,W2);jaw.rotation.x=-.1;
  }else if(k===1||id==='w_core'){
    solid(g,0,0.06,-0.93,1.57,0.53,2.47,0.035,steel);
    solid(g,0,0.06,-1.25,.5,.25,2.2,.02,'#7d868f');
    for(const s of [-1,1]){
      const pl=solid(g,s*0.45,0.27,-0.92,0.39,0.17,1.83,0.05,metal);pl.rotation.y=s*0.24;
      neon(g,s*0.35,0.33,-0.55,0.06,0.04,0.72,id==='w_core'?magenta:cyan);
      const blade=solid(g,s*.55,-.12,-.75,.28,.1,1.3,.05,'#6d7680');blade.rotation.y=s*.4;
    }
    for(let n=0;n<4;n++)box(g,0,.36,-.2-n*.3,.3-n*.05,.04,.08,bolt);
    if(id==='w_core'){ // 核心衝角：中間一顆發光核心＋護籠
      draw(g,geometry('core',()=>new T.IcosahedronGeometry(.36,1)),magenta,0,.35,-.35,true);
      for(let n=0;n<6;n++){const a=n/6*Math.PI*2;tube(g,Math.cos(a)*.42,.35+Math.sin(a)*.42,-.35,.03,.03,.7,steel,'z',5);}
    }
  }else if(k===2){
    for(let j=0;j<5;j++){const r=0.74-j*0.126;tube(g,0,0.15,-j*0.27-0.26,r*0.92,r,0.32,j%2?warm:steel,'z',8);tube(g,0,0.15,-j*0.27-0.37,r*0.91,r*0.91,0.043,red,'z',8,j%2===0);}
    tube(g,0,0.15,-1.76,0,0.22,0.55,steel,'z',8);
    const pts=[];for(let a=0;a<=28;a++){const t=a/28,r=.78-.62*t;pts.push([Math.cos(t*Math.PI*7)*r,.15+Math.sin(t*Math.PI*7)*r,-.2-t*1.55]);}
    pipe(g,pts,.035,'#9aa1a8',0);
    for(const s of [-1,1])tube(g,s*.85,.15,.1,.12,.12,.5,dark,'z',8);
  }else if(id==='w_icebreak'){ // 白色龍頭骨：長吻、眼窩、往後掠的雙角、上下顎的尖牙
    chevron(g);const W='#ece7da',W2='#d6cfbd',hole='#1a1512';
    const cr=draw(g,geometry('dskull',()=>new T.IcosahedronGeometry(.62,1)),W,0,.32,-.45);cr.scale.set(1,.85,1.15);
    const sn=solid(g,0,.18,-1.35,.62,.42,1.3,.45,W);
    solid(g,0,.36,-1.0,.5,.12,.9,.5,W2);
    for(const s2 of [-1,1]){
      draw(g,geometry('dsock',()=>new T.SphereGeometry(.2,8,6)),hole,s2*.34,.42,-.82).scale.set(1,.8,1.2);
      draw(g,geometry('dglow',()=>new T.SphereGeometry(.06,6,4)),red,s2*.36,.42,-.9,true);
      const brow=solid(g,s2*.34,.6,-.82,.34,.1,.5,.5,W2);brow.rotation.z=s2*.25;
      for(let n=0;n<3;n++){const h=tube(g,s2*(.35+n*.03),.75+n*.05,-.25+n*.42,.0,.13-n*.025,1.1-n*.2,n?W2:W,'z',6);h.rotation.x=Math.PI/2-.35-n*.1;h.rotation.z=s2*.25;h.rotation.order='YXZ';}
      draw(g,geometry('dnos',()=>new T.SphereGeometry(.06,6,4)),hole,s2*.12,.32,-1.98);
      for(let n=0;n<5;n++){tube(g,s2*.26,.0,-1.85+n*.2,.0,.045,.2,'#fffaf0','y',4).rotation.x=Math.PI;tube(g,s2*.24,-.3,-1.75+n*.2,.0,.04,.18,'#fffaf0','y',4);}
      const cheek=solid(g,s2*.45,.1,-.45,.2,.32,.7,.6,W2);cheek.rotation.y=s2*.15;
    }
    const jaw=solid(g,0,-.38,-1.2,.55,.16,1.35,.5,W2);jaw.rotation.x=-.12;
    for(let n=0;n<4;n++)box(g,0,.48,-.2+n*.28,.08,.1,.12,W2);
    }else if(id==='w_mutant'){ // 龍頭船首：長吻、角、紅色喉嚨
    chevron(g);
    const head=solid(g,0,.15,-.7,.95,.75,1.3,.55,'#4a4c50');
    const snout=solid(g,0,.05,-1.5,.6,.45,.9,.3,'#55585c');
    solid(g,0,-.2,-1.25,.6,.18,1.0,.35,'#3c3e42');
    neon(g,0,-.12,-1.2,.45,.06,.8,red);
    for(const s of [-1,1]){
      draw(g,geometry('deye',()=>new T.OctahedronGeometry(.1,0)),red,s*.32,.45,-.95,true);
      for(let n=0;n<3;n++){const h=tube(g,s*(.3+n*.08),.6+n*.05,-.4+n*.3,.0,.1,.7-n*.15,bone,'y',5);h.rotation.x=-.9;h.rotation.z=-s*.4;}
      for(let n=0;n<4;n++)tube(g,s*.24,-.08,-1.15-n*.18,.0,.04,.16,'#efe9d8','y',4).rotation.x=Math.PI;
    }
  }else if(id==='w_reef'){ // 環保鹿頭船首：白骨鹿頭、細長鼻樑、開岔的鹿角
    chevron(g);const W='#ece7da',W2='#d8d0bc',hole='#1a1512';
    const cr=draw(g,geometry('deerc',()=>new T.IcosahedronGeometry(.5,1)),W,0,.42,-.45);cr.scale.set(.95,.85,1.05);
    const sn=solid(g,0,.16,-1.2,.42,.34,1.15,.4,W);sn.rotation.x=-.18;
    for(const s2 of [-1,1]){
      draw(g,geometry('deye',()=>new T.SphereGeometry(.15,8,6)),hole,s2*.32,.45,-.62).scale.set(.8,1,1.1);
      draw(g,geometry('dnos2',()=>new T.SphereGeometry(.05,6,4)),hole,s2*.08,.06,-1.74);
      // 鹿角（第 118 輪：主幹稍微往前伸，分岔從 3 根加到 7 根，頂端再開叉）
      const base=[s2*.25,.82,-.5], pts=[base,[s2*.5,1.3,-.68],[s2*.8,1.8,-.8],[s2*.98,2.25,-.72],[s2*1.08,2.62,-.55]];
      pipe(g,pts,.07,W2,0);const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
      for(const [u,len,dx,dy,dz,r] of [[.1,.5,.1,.25,-1,.045],[.28,.5,.35,.9,-.55,.045],[.44,.55,-.25,1,-.45,.045],[.6,.5,.55,.9,-.35,.04],[.74,.46,-.3,1,-.25,.04],[.87,.4,.45,.85,.1,.035],[1,.36,-.1,1,.25,.035]]){
        const p=cv.getPoint(u),n=Math.hypot(dx,dy,dz),e=[p.x+s2*dx/n*len,p.y+dy/n*len,p.z+dz/n*len];
        pipe(g,[[p.x,p.y,p.z],[p.x+s2*dx/n*len*.45,p.y+dy/n*len*.6,p.z+dz/n*len*.4],e],r,W2,0);
        if(u>.5&&u<.9)pipe(g,[[(p.x+e[0])/2,(p.y+e[1])/2+.08,(p.z+e[2])/2],[e[0]+s2*.12,e[1]+.12,e[2]-.12]],.028,W2,0); // 上半段的分岔再開一次叉
      }
      torus(g,s2*.27,.86,-.5,.1,.04,W2).rotation.x=Math.PI/2;
    }
    for(let n=0;n<3;n++)box(g,0,.32-n*.06,-1.6+n*.1,.2-n*.04,.05,.05,W2);
    }else if(id==='w_field'){ // 第 121 輪：原本三角龍，改成牛頭骨：長臉、深眼窩、兩支往外再往前彎的牛角
    chevron(g);const W='#ece7da',W2='#d8d0bc',hole='#1a1512',HN='#e9dfc6';
    const cr=draw(g,geometry('bullc',()=>new T.IcosahedronGeometry(.6,1)),W,0,.45,-.4);cr.scale.set(1.1,.8,.9);
    const face=solid(g,0,.25,-1.1,.78,.62,1.2,.55,W);face.rotation.x=.08;
    solid(g,0,.08,-1.75,.48,.36,.4,.6,W2);
    box(g,0,.62,-.75,.95,.16,.3,W2); // 額頭橫骨（牛角根）
    for(const s2 of [-1,1]){
      draw(g,geometry('bsock',()=>new T.SphereGeometry(.17,8,6)),hole,s2*.36,.45,-.88).scale.set(.85,1,1.1);
      draw(g,geometry('bnos',()=>new T.SphereGeometry(.07,6,4)),hole,s2*.1,.12,-1.95).scale.set(1,1.3,1);
      const cheek=solid(g,s2*.36,.05,-1.15,.14,.3,.9,.6,W2);cheek.rotation.y=s2*.12;
      horn(g,[[s2*.45,.66,-.72],[s2*.85,.74,-.78],[s2*1.12,.86,-1.12],[s2*1.12,.98,-1.6],[s2*.92,1.1,-2.1]],.17,.025,HN,26); // 往外、再往前的牛角
    }
    for(let n=0;n<4;n++)box(g,0,.48-n*.08,-1.5+n*.12,.3-n*.05,.04,.05,W2);
    }else if(id==='w_athena'){ // 第 122 輪：老鷹頭改成火龍頭骨：白骨、紅眼、往後掠的大角＋頭冠骨刺，嘴裡、鼻孔、骨縫透出火光
    chevron(g);const W='#ece4d4',W2='#d4c9b2',hole='#1a1210',F='#ff5a1a',F2='#ffb020';
    const cr=draw(g,geometry('fdc',()=>new T.IcosahedronGeometry(.6,1)),W,0,.4,-.42);cr.scale.set(1.05,.85,1.2);
    const sn=solid(g,0,.22,-1.3,.58,.4,1.25,.42,W);
    solid(g,0,.42,-.95,.46,.12,.85,.5,W2);
    for(let n=0;n<6;n++){const sp=tube(g,0,.86-n*.02,-.75+n*.24,.0,.09-n*.008,.42-n*.03,W2,'y',5);sp.rotation.x=.55;} // 頭頂一排骨刺
    for(const s2 of [-1,1]){
      draw(g,geometry('fdsock',()=>new T.SphereGeometry(.19,8,6)),hole,s2*.33,.46,-.8).scale.set(1,.75,1.25);
      draw(g,geometry('fdeye',()=>new T.SphereGeometry(.13,8,6)),'#ff1a1a',s2*.36,.46,-1.02,true); // 紅眼
      const brow=solid(g,s2*.36,.66,-.82,.34,.1,.5,.5,W2);brow.rotation.z=s2*.35;
      horn(g,[[s2*.38,.66,-.42],[s2*.62,.95,-.1],[s2*.8,1.15,.35],[s2*.85,1.2,.8]],.15,.02,'#f4ecd8',22); // 主角往後掠
      horn(g,[[s2*.5,.4,-.3],[s2*.85,.45,-.05],[s2*1.05,.5,.3]],.09,.015,W2,16); // 臉頰旁的副角
      draw(g,geometry('fdnos',()=>new T.SphereGeometry(.07,6,4)),F,s2*.13,.36,-1.9,true); // 冒火的鼻孔
      for(let n=0;n<5;n++){tube(g,s2*.25,.0,-1.85+n*.2,.0,.05,.22,'#fffaf0','y',4).rotation.x=Math.PI;tube(g,s2*.23,-.32,-1.75+n*.2,.0,.045,.2,'#fffaf0','y',4);}
      neon(g,s2*.42,.2,-.55,.03,.25,.04,F); // 骨縫裡的火光
    }
    const jaw=solid(g,0,-.4,-1.2,.55,.16,1.3,.5,W2);jaw.rotation.x=-.18;
    box(g,0,-.16,-1.3,.4,.12,1.0,F,true);box(g,0,-.16,-1.7,.22,.08,.35,F2,true); // 嘴裡的火
  }else if(id==='w_shield'){ // 風箏盾：上圓下尖的長盾、紅底、交叉雙劍、金屬框
    chevron(g);
    const kite=(w,h)=>{const sh=new T.Shape();sh.moveTo(0,-h);sh.quadraticCurveTo(w*.95,-h*.25,w,h*.45);sh.quadraticCurveTo(w,h*.95,0,h);sh.quadraticCurveTo(-w,h*.95,-w,h*.45);sh.quadraticCurveTo(-w*.95,-h*.25,0,-h);return sh;};
    const geo=(key,w,h,d)=>geometry(key,()=>{const e=new T.ExtrudeGeometry(kite(w,h),{depth:d,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1,curveSegments:10});e.center();return e;});
    draw(g,geo('kiteR',.78,1.12,.1),'#6d7680',0,.25,-.78);
    draw(g,geo('kiteF',.66,1.0,.08),'#8a1f22',0,.25,-.86);
    box(g,0,.25,-.92,.08,1.6,.03,'#c9a24e');box(g,0,.62,-.92,1.1,.08,.03,'#c9a24e');
    for(const s2 of [-1,1]){const sw=box(g,0,.15,-.95,.07,1.25,.03,'#dfe6ee');sw.rotation.z=s2*.55;box(g,s2*.36,-.3,-.96,.24,.06,.04,brass).rotation.z=s2*.55;}
    for(const [x,y] of [[-.55,.85],[.55,.85],[-.5,.1],[.5,.1],[0,1.2],[0,-.75]])box(g,x,y,-.9,.08,.08,.05,bolt);
  }
}
// ── 駕駛台（9 款）────────────────────────────────────────────────────
function sail(w,H,d,top,lean=.06){ // 第 114 輪：指揮塔側面輪廓＝船頭那面幾乎垂直、頂短、背後一路斜下去（楔形），沿 x 擠出寬度
  const sh=new T.Shape();
  sh.moveTo(-d/2,0);sh.lineTo(-d/2+lean,H);sh.lineTo(-d/2+lean+top,H);sh.quadraticCurveTo(d*.12,H*.42,d/2,0);sh.closePath();
  const e=new T.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2,curveSegments:8});
  e.rotateY(-Math.PI/2);e.translate(w/2,0,0);return e;
}
function stalker(g,v){ // 潛行者（第 114 輪照手稿重做）：窄而高的楔形指揮塔，船頭面垂直、背面斜下；頂上兩三根細天線
  // 潛行者＝正三角三顆紅眼；夜梟＝橫縫裡左右掃視的紅色單眼；鐵壁＝加裝甲＋倒三角三顆紅眼
  const w=v===2?.9:.78, H=v===1?1.6:1.45, d=v===2?1.6:1.45, top=v===2?.55:.48, lean=.06, body=v===2?'#33373e':'#2e3238', y0=.2, z0=.1;
  chamfer(g,0,.1,z0+.1,w+.35,.24,d+.4,'#22262c',.15); // 底座
  draw(g,geometry('sail'+v,()=>sail(w,H,d,top,lean)),body,0,y0,z0);
  const fz=z0-d/2-.06; // 船頭面（略往外，讓眼睛浮在面上）
  plate(g,0,y0+H+.02,z0-d/2+lean+top/2,w*.8,.05,top*.85,'#3a3f46','#4a5058'); // 頂蓋
  // 側面：沿斜背的接縫線與鉚釘
  for(let n=1;n<4;n++){const f=n/4,y=y0+f*H,fr=-d/2+lean*f,bk=d/2-(d/2-(-d/2+lean+top))*Math.pow(f,.8);for(const s2 of [-1,1])box(g,s2*(w/2+.06),y,z0+(fr+bk)/2,.03,.03,Math.max(.1,(bk-fr)*.9),black);}
  for(const s2 of [-1,1])for(let n=0;n<3;n++)box(g,s2*(w/2+.07),.4+n*.38,z0-d/2+.18,.05,.05,.05,bolt);
  // 頂上的天線：細桿、往船頭微傾、尖端紅燈
  const ant=v===2?[[-.22,.2,.65],[.04,.05,1.0],[.24,.3,.55]]:v===1?[[-.16,.25,.6],[.16,.05,1.1]]:[[-.16,.27,.55],[.14,.08,.95]];
  const tilt=-.35, ty=y0+H, tz0=z0-d/2+lean;
  for(const [x,z,h] of ant){const m=tube(g,x,ty+h/2*Math.cos(tilt),tz0+z+h/2*Math.sin(tilt),.022,.035,h,dark,'y',6);m.rotation.x=tilt;box(g,x,ty+h*Math.cos(tilt),tz0+z+h*Math.sin(tilt),.06,.06,.06,red,true);tube(g,x,ty+.06,tz0+z,.06,.07,.1,'#4a5058','y',8);}
  const eyeAt=(x,y,r=.085)=>{tube(g,x,y,fz+.03,r*1.5,r*1.5,.06,'#4a5058','z',12);draw(g,geometry('sEye',()=>new T.SphereGeometry(1,12,8)),red,x,y,fz-.01,true).scale.setScalar(r);};
  const fy=y0+H*.6;
  if(v===0){ // 正三角：上一顆、下兩顆（手稿）
    for(const [x,y] of [[0,.2],[-.15,-.08],[.15,-.08]])eyeAt(x,fy+y);
    neon(g,0,y0+H*.25,fz+.02,w*.55,.04,.04,red);
  }
  if(v===1){ // 夜梟：橫向觀測縫＋會左右掃視的紅色單眼
    box(g,0,fy,fz+.02,w*.92,.24,.06,black);
    box(g,0,fy+.15,fz-.02,w*.98,.05,.12,'#3a3f46');box(g,0,fy-.15,fz-.02,w*.98,.05,.12,'#3a3f46');
    const eye=draw(g,geometry('mono',()=>new T.SphereGeometry(.1,12,8)),red,0,fy,fz-.02,true);eye.userData.keep=true;eye.userData.eye={x:0,amp:w*.3};
    const halo=draw(g,geometry('monoH',()=>new T.SphereGeometry(.16,10,6)),new T.MeshBasicMaterial({color:0xff2040,transparent:true,opacity:.35,depthWrite:false}),0,fy,fz-.02);halo.userData.keep=true;halo.userData.eye={x:0,amp:w*.3};
  }
  if(v===2){ // 鐵壁：眉骨護甲＋倒三角三顆紅眼＋兩側裝甲板
    box(g,0,fy+.3,fz-.06,w+.08,.09,.22,'#4a5058');
    for(const [x,y] of [[-.18,.1],[.18,.1],[0,-.18]])eyeAt(x,fy+y,.09);
    for(const s2 of [-1,1]){box(g,s2*(w/2+.07),y0+H*.3,z0-d*.18,.08,H*.55,d*.5,'#3e434a');for(let n=0;n<3;n++)box(g,s2*(w/2+.12),y0+.15+n*.22,z0-d*.18-.25+n*.1,.03,.04,.04,bolt);}
    for(let n=0;n<2;n++)box(g,0,y0+.3+n*.16,fz+.02,w*.7,.05,.04,'#3e434a');
  }
}
function bridge(g,id){
  const k=['b_cab','b_tac','b_cat'].indexOf(id);
  if(id==='b_stalker')return stalker(g,0);
  if(id==='b_stalker2')return stalker(g,1);
  if(id==='b_stalker3')return stalker(g,2);
  if(id==='b_chip'){ // 晶片中控：方塊塔＋洋紅燈、斜面紫色玻璃、晶片針腳
    chamfer(g,-.3,.55,.25,.9,1.1,1.1,'#3a3e44',.2);chamfer(g,.25,.35,-.25,1.3,.7,1.0,'#33373d',.2);
    const gl=box(g,.25,.62,-.78,1.1,.3,.05,'#b57bff',true);gl.rotation.x=-.5;gl.userData.paintRole='glass';
    for(let n=0;n<3;n++)box(g,-.76,.45+n*.2,.25,.04,.1,.3,magenta,true);
    for(let n=0;n<7;n++)for(const s of [-1,1])box(g,.25+s*.68,.05,-.65+n*.2,.08,.1,.05,brass);
    neon(g,.25,.18,-.78,.6,.05,.03,magenta);tube(g,-.3,1.35,.3,.02,.03,.5,bolt,'y',5);
    return;
  }
  if(id==='b_ai'){ // AI 中控：低矮流線殼、中間一顆紅色眼睛
    solid(g,0,.4,0,1.9,.8,1.6,.75,'#33373d');solid(g,0,.86,.15,1.3,.3,1.1,.7,'#3e434a');
    tube(g,0,.45,-.82,.28,.28,.1,dark,'z',12);draw(g,geometry('aieye',()=>new T.SphereGeometry(.2,10,8)),red,0,.45,-.85,true);
    for(const s of [-1,1]){neon(g,s*.6,.45,-.8,.3,.04,.03,red);for(let n=0;n<3;n++)box(g,s*.55,.15,-.4+n*.15,.25,.18,.04,black);}
    pipe(g,[[-.5,.7,.3],[0,.95,.4],[.5,.7,.3]],.04,'#6a3a3a',2);return;
  }
  if(id==='b_octo'){ // 八爪全景：大片青色弧形玻璃
    solid(g,0,.25,0,2.1,.5,1.7,.85,'#33373d');
    const dome=draw(g,geometry('odome',()=>new T.SphereGeometry(.85,12,6,0,Math.PI*2,0,Math.PI/2)),'#2fd6e8',0,.5,-.1,true);dome.scale.set(1.1,.6,1);dome.userData.paintRole='glass';
    for(let n=0;n<8;n++){const a=n/8*Math.PI*2;box(g,Math.cos(a)*.93,.55,-.1+Math.sin(a)*.85,.06,.5,.06,dark).rotation.y=-a;}
    chamfer(g,0,.95,.6,.8,.25,.4,'#3e434a',.3);neon(g,0,.12,-.85,.6,.04,.03,cyan);
    for(const s of [-1,1])chamfer(g,s*.95,.4,.6,.25,.5,.5,'#3e434a',.3);return;
  }
  const width=[1.73,2.06,2.07][k], tint=[red,'#86e8ff',cyan][k];
  solid(g,0,0.22,0,width,0.52,1.58,0.82,dark);
  solid(g,0,0.61,0.03,width*0.87,0.58,1.38,k===2?0.65:0.82,metal);
  solid(g,0,0.92,0.2,width*0.8,0.18,0.97,0.75,steel);
  plate(g,0,1.03,.24,width*.62,.06,.7,metal,'#58626b');
  for(const col of [-1,0,1]){const w=box(g,col*0.46,0.69,-0.64,0.35,k===2?0.34:0.15,0.055,tint,true);w.userData.paintRole='glass';w.rotation.x=k===2?-0.42:-0.26;box(g,col*.46,.69+(k===2?.19:.1),-.66,.39,.035,.07,dark);}
  for(const s of [-1,1]){
    const pane=box(g,s*width*0.437,0.7,-0.09,0.045,k===2?0.32:0.105,0.72,tint,true);pane.userData.paintRole='glass';pane.rotation.y=s*0.11;
    chamfer(g,s*0.61,0.26,0.54,0.49,0.25,0.42,black,.25);vents(g,s*width*.42,.42,.45,.14,.4,4,steel,'z');
    neon(g,s*width*.46,.18,-.2,.03,.04,.9,k===0?red:cyan);pipe(g,[[s*width*.42,.2,.75],[s*width*.48,.5,.6],[s*width*.44,.85,.45]],.03,warm,1);
  }
  for(const x of [-0.23,0.23])box(g,x,.70,-.68,.042,k===2?.40:.21,.045,steel);
  tube(g,-.55,1.25,.35,.025,.035,.5,bolt,'y',6);box(g,-.55,1.52,.35,.07,.07,.07,red,true);
  const dish=draw(g,geometry('dish',()=>new T.SphereGeometry(.22,10,5,0,Math.PI*2,0,Math.PI/2.3)),steel,.42,1.2,.32);dish.rotation.x=-1.1;
  tube(g,.42,1.08,.36,.03,.03,.2,bolt,'y',6);
  for(const s of [-1,1]){tube(g,s*.35,1.05,-.3,.08,.1,.16,dark,'z',8);box(g,s*.35,1.05,-.39,.1,.1,.02,'#fff3cf',true);}
  if(k===1){tube(g,-0.61,1.08,0.29,0.027,0.04,0.57,bolt,'y');chamfer(g,0.39,1.08,0.21,0.49,0.16,0.28,dark,.3);for(const x of [-.19,.19])box(g,x,1.11,-.06,.23,.16,.11,'#2f5a66');neon(g,0,1.18,.05,.5,.03,.05,cyan);}
  if(k===2)for(const s of [-1,1]){tube(g,s*0.58,1.02,0.28,0.06,0.23,0.27,dark,'y',6);box(g,s*.58,1.16,.28,.3,.02,.3,magenta,true);}
  if(k===0)for(const x of [-.32,.32])chamfer(g,x,.95,.31,.23,.075,.33,dark,.3);
}
// ── 貨倉（10 款）：箱型貨倉＋吊掛式（地球、海錨、NANS 燃料火箭）───────────────
function earthTex(){
  const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');
  x.fillStyle='#1d4f8a';x.fillRect(0,0,128,64);
  let s=11;const r=()=>((s=(s*16807)%2147483647)/2147483647);
  for(let n=0;n<14;n++){x.fillStyle=n%3?'#3f7a3a':'#8a7a4a';x.beginPath();x.ellipse(r()*128,10+r()*44,6+r()*16,4+r()*10,r()*3,0,Math.PI*2);x.fill();}
  x.fillStyle='rgba(255,255,255,.55)';for(let n=0;n<18;n++){x.beginPath();x.ellipse(r()*128,r()*64,4+r()*12,1.5+r()*3,0,0,Math.PI*2);x.fill();}
  x.fillStyle='#e8f2ff';x.fillRect(0,0,128,4);x.fillRect(0,60,128,4);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
let earthMat=null, saturnMat=null;
function saturnTex(){
  const c=document.createElement('canvas');c.width=16;c.height=128;const x=c.getContext('2d');
  const cols=['#e8d6a8','#d4b47a','#c89a5a','#e0c890','#b8885a','#ecdcb4','#c8a46a','#d8bc84'];
  for(let y=0;y<128;y+=8){x.fillStyle=cols[(y/8|0)%cols.length];x.fillRect(0,y,16,8+((y*7)%5));}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}
function chain(g,a,b,links=10){ // 鎖鏈：一節一節交錯的環
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),n=Math.max(4,Math.round(d.length()/.22));
  for(let i=0;i<n;i++){
    const p=A.clone().lerp(B,(i+.5)/n), l=draw(g,geometry('link',()=>new T.TorusGeometry(.09,.025,5,10)),'#8a9096',p.x,p.y,p.z);
    l.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());l.rotateY(i%2?Math.PI/2:0);l.scale.set(1,1.6,1);
  }
}
function anchor(g,x,y,z){ // 海錨：環、柄、橫桿、彎臂、錨爪
  torus(g,x,y+1.05,z,.16,.04,'#5a6068').rotation.x=0;
  tube(g,x,y+.4,z,.07,.07,1.3,'#4a5058','y',8);
  tube(g,x,y+.85,z,.04,.04,.9,'#5a6068','x',6);
  const arm=draw(g,geometry('aarm',()=>new T.TorusGeometry(.55,.07,6,14,Math.PI)),'#4a5058',x,y-.2,z);arm.rotation.z=Math.PI;
  for(const s of [-1,1]){const f=tube(g,x+s*.55,y-.12,z,.0,.15,.35,'#5a6068','y',4);f.rotation.z=-s*.6;}
}
function cargo(g,id){
  const k=['c_small','c_std','c_cold'].indexOf(id);
  const hang=['c_earth','c_anchor','c_mega','c_worm'].includes(id);
  if(id==='c_shuttle'){ // NANS 太空梭外掛燃料箱：直接貼在船底，火箭頭朝船頭
    const sub=new T.Group();sub.scale.set(1/1.45,1/1.95,1/2.58);g.add(sub);
    const y=.36;
    tube(sub,0,y,0,.75,.75,3.2,'#c8762f','z',16);
    tube(sub,0,y,-1.88,.0,.75,.56,'#c8762f','z',16);
    tube(sub,0,y,1.65,.72,.6,.12,'#9a5a20','z',16);
    for(let n=0;n<4;n++)tube(sub,0,y,-1.2+n*.8,.77,.77,.05,'#9a5a20','z',16);
    for(const z of [-1.1,0,1.1])chamfer(sub,0,y+.82,z,.5,.16,.35,dark,.3); // 貼在船底的掛架
    for(const s2 of [-1,1]){
      const x=s2*1.08, yy=y-.1;
      tube(sub,x,yy,0,.32,.32,3.0,'#eef0f2','z',12);tube(sub,x,yy,-1.75,.0,.32,.5,'#eef0f2','z',12);
      tube(sub,x,yy,1.6,.36,.42,.35,'#2b2f36','z',12);
      for(const z of [-.9,.3,1.0])tube(sub,x,yy,z,.335,.335,.08,black,'z',12);
      const fl=tube(sub,x,yy,2.15,.28,0,.8,'#ffd27a','z',8,true);fl.userData.paintRole='flame';
      for(const z of [-1.0,.9])tube(sub,s2*.8,y,z,.05,.05,.3,steel,'x',5);
      box(sub,x+s2*.33,yy+.1,-.3,.02,.18,.7,'#1d3f8a');
    }
    return;
  }
  if(hang){ // 吊掛式：抵銷貨倉掛點的拉伸，用真實比例做
    const sub=new T.Group();sub.scale.set(1/1.45,1/1.95,1/2.58);g.add(sub);
    const lamp=id==='c_earth'?cyan:id==='c_mega'?'#ffd27a':id==='c_worm'?red:amber;
    chamfer(sub,0,1.0,0,1.6,.3,2.4,dark,.2);neon(sub,0,.85,0,1.2,.04,.04,lamp);
    for(const s2 of [-1,1])for(const t of [-1,1])tube(sub,s2*.65,.8,t*.95,.08,.08,.2,steel,'y',6);
    const four=y=>{for(const [s2,t] of [[-1,-1],[1,-1],[-1,1],[1,1]])chain(sub,[s2*.65,.72,t*.95],[s2*.6,y,t*.6]);};
    if(id==='c_earth'){
      if(!earthMat)earthMat=new T.MeshStandardMaterial({map:earthTex(),roughness:.7,metalness:.05});
      const e=new T.Mesh(geometry('earth',()=>new T.SphereGeometry(1.5,24,16)),earthMat);e.position.set(0,-1.6,0);e.userData.keep=true;sub.add(e);
      torus(sub,0,-1.6,0,1.62,.03,'#9ad8ff').rotation.x=Math.PI/2+.3;
      four(-.4);
    }else if(id==='c_mega'){ // 吊掛土星：條紋星球＋傾斜的土星環
      if(!saturnMat)saturnMat=new T.MeshStandardMaterial({map:saturnTex(),roughness:.75,metalness:.05});
      const e=new T.Mesh(geometry('saturn',()=>new T.SphereGeometry(1.3,24,16)),saturnMat);e.position.set(0,-1.75,0);e.userData.keep=true;sub.add(e);
      const ringMat=new T.MeshStandardMaterial({color:'#d9c59a',roughness:.8,side:T.DoubleSide});
      for(const [r0,r1,c] of [[1.62,2.05,'#d9c59a'],[2.12,2.55,'#b8a274']]){const rg=new T.Mesh(geometry('sring'+r0,()=>new T.RingGeometry(r0,r1,48)),c==='#d9c59a'?ringMat:new T.MeshStandardMaterial({color:c,roughness:.8,side:T.DoubleSide}));rg.position.set(0,-1.75,0);rg.rotation.set(-Math.PI/2+.38,0,.25);rg.userData.keep=true;sub.add(rg);}
      four(-.55);
    }else if(id==='c_worm'){ // 吊掛機器眼球：金屬球殼、接縫、前方發光的瞳孔
      const y=-1.7;
      draw(sub,geometry('mball',()=>new T.SphereGeometry(1.3,20,14)),'#4a525c',0,y,0);
      for(const [rx,ry] of [[0,0],[Math.PI/2,0],[0,Math.PI/2]]){const r=torus(sub,0,y,0,1.31,.04,dark);r.rotation.set(rx,ry,0);}
      tube(sub,0,y,-1.18,.82,.95,.22,'#2b3036','z',20);
      tube(sub,0,y,-1.3,.7,.7,.06,'#ffb347','z',20,true);
      tube(sub,0,y,-1.34,.55,.55,.05,'#3a1010','z',20);
      const pupil=draw(sub,geometry('mpup',()=>new T.SphereGeometry(.32,14,10)),red,0,y,-1.3,true);pupil.scale.z=.5;pupil.userData.keep=true;
      for(let n=0;n<8;n++){const a=n/8*Math.PI*2;box(sub,Math.cos(a)*.88,y+Math.sin(a)*.88,-1.22,.12,.12,.12,bolt);}
      for(const s2 of [-1,1]){tube(sub,s2*1.3,y,0,.22,.22,.3,dark,'x',10);neon(sub,s2*1.46,y,0,.03,.3,.06,red);const ant=tube(sub,s2*.6,y+1.2,.5,.03,.04,.7,steel,'y',5);ant.rotation.z=-s2*.5;}
      pipe(sub,[[0,y+1.2,.3],[0,y+1.6,.5],[0,.5,.2]],.08,'#3a4048',2);
      four(-.6);
    }else if(id==='c_anchor'){
      for(const s2 of [-1,1]){chain(sub,[s2*.65,.72,0],[s2*.7,-.6,0]);anchor(sub,s2*.7,-1.8,0);}
    }
    return;
  }
  if(id==='c_kitchen'){ // 中央廚房：黃銅箍、齒輪、管線、煙囪
    chamfer(g,0,.28,0,2.0,.85,1.85,'#3a3530',.18);
    for(const z of [-.5,.5]){box(g,0,.28,z,2.06,.9,.12,brass);}
    for(const s of [-1,1]){const gear=torus(g,s*1.02,.3,-.15,.18,.05,brass);gear.rotation.y=Math.PI/2;for(let n=0;n<8;n++){const a=n/8*Math.PI*2;box(g,s*1.03,.3+Math.cos(a)*.22,-.15+Math.sin(a)*.22,.04,.07,.07,brass);}}
    pipe(g,[[-.9,.5,-.8],[-.95,.75,-.3],[-.9,.75,.2],[-.6,.72,.5]],.06,'#b87a3a',2);
    tube(g,.5,.95,.3,.12,.14,.5,'#4a4540','y',8);neon(g,.6,.4,-.94,.4,.06,.03,magenta);
    vents(g,-.3,.71,.3,.5,.4,4,steel,'z');return;
  }
  if(id==='c_xeno'){ // 異形晶體冷凍艙：玻璃槽裡的綠色晶體
    chamfer(g,0,.05,0,2.0,.3,1.9,dark,.2);chamfer(g,0,.75,0,2.0,.2,1.9,dark,.2);
    const glass=box(g,0,.4,0,1.8,.5,1.7,'#2fe6a0',true);glass.userData.paintRole='glass';glass.material=new T.MeshStandardMaterial({color:'#3fffb0',transparent:true,opacity:.35,emissive:'#1fae70',emissiveIntensity:.6});
    for(let n=0;n<5;n++)draw(g,geometry('xc'+n,()=>new T.OctahedronGeometry(.14+n*.03,0)),'#7cff6a',-.6+n*.3,.35+(n%2)*.1,(n%3-1)*.4,true);
    for(const s of [-1,1])for(const t of [-1,1])tube(g,s*.92,.4,t*.88,.05,.05,.5,steel,'y',6);return;
  }
  const color=[magenta,cyan,cyan][k], width=[1.83,2.27,2.12][k];
  chamfer(g,0,0.28,0,width,0.83,1.83,k===2?'#2f4446':dark,.16);
  plate(g,0,0.66,0,width*.92,.08,1.72,metal,'#4f5961');
  for(const side of [-1,1]){
    for(const z of [-0.68,0.61])chamfer(g,side*width*0.395,0.33,z,0.25,0.76,0.24,steel,.3);
    for(const z of [-0.54,0,0.54]){box(g,side*width*0.504,0.37,z,0.035,k===2?0.43:0.20,0.424,k===2?'#347c86':metal,k===2);neon(g,side*width*0.53,0.55,z+0.05,0.03,0.08,0.11,color);box(g,side*width*.505,.12,z,.04,.12,.38,hazard()).userData.keep=true;}
    box(g,side*width*.33,.72,0,.10,.092,1.74,steel);
    if(k===0)for(const angle of [-.55,.55]){const b=box(g,side*width*.51,.38,.01,.043,.066,.53,steel);b.rotation.x=angle;}
    if(k===2)for(const z of [-.54,0,.54])neon(g,side*width*.525,.2,z,.03,.05,.3,cyan);
    for(let n=0;n<4;n++)box(g,side*width*.52,.1+n*.17,.8,.04,.03,.18,bolt);
  }
  for(const x of [-0.31,0.31]){chamfer(g,x,0.37,0.93,0.55,0.55,0.065,metal,.2);box(g,x,.37,.97,.05,.4,.02,dark);}
  vents(g,0,.71,-.5,.6,.4,4,steel,'z');bolts(g,width*0.381,0.71,[-0.6,0,0.6]);
}
// ── 引擎（9 款）：噴口配置表＋各款特徵 ────────────────────────────────────
const ENG={
  e_ion:{n:[[0,0,.64]],fire:cyan}, e_twin:{n:[[-.385,0,.37],[.385,0,.37]],fire:cyan}, e_sail:{n:[[-.77,0,.37],[0,.34,.37],[.77,0,.37]],fire:'#68ffeb',acc:magenta},
  e_super:{n:[[0,0,.78]],fire:'#5fb8ff',super:1}, e_fusion:{n:[[0,.5,.3],[-.56,-.42,.3],[.56,-.42,.3]],fire:'#2fe6ff',fusion:1},
  e_bone:{n:[[0,.3,.36],[0,-.32,.36]],fire:'#ff5a3a',fire2:cyan,ring:1}, e_tri:{n:[[-.58,.4,.32],[.58,.4,.32],[0,-.52,.32]],fire:'#3f8cff'},
  e_twin2:{n:[[0,.3,.38],[0,-.32,.38]],fire:'#3f8cff',repair:1}, e_plasma:{n:[[0,0,.55]],fire:magenta,plasma:1},
};
function engine(g,id){
  const E=ENG[id]||ENG.e_ion, count=E.n.length, wide=Math.max(...E.n.map(([x,,r])=>Math.abs(x)+r))*2+.3, tall=Math.max(...E.n.map(([,y,r])=>Math.abs(y)+r))*2+.2;
  chamfer(g,0,0,0.12,Math.max(1.5,wide),Math.max(1.0,tall),0.7,dark,.2);
  plate(g,0,Math.max(1,tall)/2+.02,.12,Math.max(1.2,wide-.3),.06,.55,metal,'#4f5961');
  box(g,0,-Math.max(1,tall)/2+.3,-.24,Math.max(1.2,wide-.3),.1,.05,hazard()).userData.keep=true;
  const jets=[];
  for(const [x,y,r] of E.n){
    tube(g,x,y,0.43,r,r*0.87,0.89,metal,'z',8);
    for(const z of [.25,.52])tube(g,x,y,z,r*1.04,r*1.04,.06,dark,'z',8);
    tube(g,x,y,0.83,r*1.12,r*1.05,0.17,warm,'z',8);
    tube(g,x,y,0.93,r*0.74,r*0.74,0.06,black,'z',8);
    for(let p=0;p<8;p++){const a=p/8*Math.PI*2,pt=box(g,x+Math.cos(a)*r*.98,y+Math.sin(a)*r*.98,.98,r*.22,r*.22,.12,steel);pt.rotation.z=a;}
    const fire=E.fire2&&y<0?E.fire2:E.fire;
    const glow=tube(g,x,y,0.975,r*0.51,r*0.51,0.05,fire,'z',10,true);glow.userData.paintRole='glow';
    const jet=tube(g,x,y,1.23+(E.super?.3:0),r*0.31,0,0.62*(E.super?2:1),fire,'z',8,true);jet.userData.paintRole='flame';jets.push(jet);
  }
  for(const side of [-1,1]){
    const sx=side*(Math.max(1.5,wide)/2-.15);
    solid(g,sx,.18,.31,.22,.62,.95,.7,steel);
    for(const z of [.22,.44,.66])neon(g,sx+side*.11,.20,z,.03,.1,.08,E.acc||(E.ring?cyan:E.plasma?magenta:cyan));
    vents(g,sx,.52,.3,.16,.5,4,metal,'z');
    pipe(g,[[sx,.5,-.15],[sx+side*.15,.65,.2],[sx,.5,.6]],.04,warm,1);
  }
  rails(g,-0.68,Math.max(1,tall)/2+.05,-0.03,3,E.acc||cyan);
  if(E.super){for(const s of [-1,1])box(g,s*.6,.75,.6,.08,.4,.08,'#c8a040');box(g,0,.98,.6,1.6,.06,.35,'#d4af37');neon(g,0,.6,-.3,.8,.05,.03,red);}
  if(E.fusion||E.repair){chamfer(g,0,0,-.35,1.0,Math.max(1,tall)*.8,.35,'#5a5f66',.2);box(g,0,-.2,-.53,.6,.3,.03,hazard()).userData.keep=true;}
  if(E.ring){const r=torus(g,0,0,.55,.62,.06,cyan);r.material=material(cyan,true);for(let n=0;n<8;n++){const a=n/8*Math.PI*2;box(g,Math.cos(a)*.62,Math.sin(a)*.62,.55,.1,.1,.1,cyan,true);}}
  if(E.repair){box(g,0,.85,0,.4,.12,.12,'#7cff6a',true);box(g,0,.85,0,.12,.4,.12,'#7cff6a',true);for(const s of [-1,1]){tube(g,s*.75,.3,.3,.04,.04,.6,steel,'x',5);tube(g,s*1.0,.15,.3,.06,.06,.1,'#7cff6a','z',6,true);}}
  if(E.plasma)for(const z of [.35,.65,.95]){const r=torus(g,0,0,z,.72,.05,magenta);r.material=material(magenta,true);}
  return jets;
}
// ── 武器：主炮 11 款、副炮 11 款 ─────────────────────────────────────────
const WPN={
  g_pulse:{b:1,l:.76,r:.082,c:red}, g_laser:{b:2,l:.85,r:.082,c:cyan}, g_mini:{b:6,l:.86,c:magenta}, g_cat:{b:1,l:.83,r:.082,c:'#ee4ccc',side:1},
  g_fab:{b:4,l:.97,c:'#ff9a3c'}, g_hose:{b:1,l:.88,r:.14,c:'#5eeaff',rings:1}, g_storm:{b:1,l:1.0,r:.09,c:'#b57bff',coil:1}, g_huang:{b:1,l:1.05,r:.08,c:'#76ff03',fan:1},
  g_scrap:{b:2,l:.8,r:.09,c:'#ff9a3c',scrap:1}, g_rail:{b:1,l:1.1,r:.06,c:'#7fe8ff',rail:1}, g_twin:{b:2,l:.9,r:.1,c:'#ff3b8a',rings:1}, g_ghost:{b:4,l:.95,c:'#9dffcf',ghost:1},
  m_rail:{b:1,l:1.67,r:.135,c:red}, m_gold:{b:1,l:1.53,r:.202,c:'#f7c266',armor:'#8a6e46',brassM:1}, m_beam:{b:2,l:1.84,r:.135,c:'#ae8aff',sideRail:1},
  m_cat:{b:1,l:1.5,r:.2,c:'#7cff4f',paw:1}, m_neon:{b:1,l:1.7,r:.16,c:cyan,rings:1}, m_rail2:{b:2,l:1.8,r:.12,c:cyan}, m_v:{b:6,l:1.7,c:magenta},
  m_plasma:{b:1,l:1.6,r:.22,c:cyan,coil:1}, m_steam:{b:2,l:1.6,r:.16,c:'#ffb347',steam:1,armor:'#6a5a44'}, m_snipe:{b:6,l:1.9,c:'#5fd0ff',scope:1},
};
function weapon(g,type,id){
  const W=WPN[id]||WPN.g_pulse, small=type==='gun', color=W.c, size=small?0.64:1;
  const armor=W.armor||(W.scrap?'#6a4a3a':small?plateG:metal);
  tube(g,0,0.12,0,0.47*size,0.55*size,0.19,dark,'y',10);
  torus(g,0,.22,0,.5*size,.03,warm).rotation.x=Math.PI/2;
  solid(g,0,0.36,0.11,0.88*size,0.46,0.93*size,0.76,armor);
  solid(g,0,0.56,0.2,0.62*size,0.13,0.56*size,0.63,W.ghost?'#7a9a90':steel);
  chamfer(g,0,.45,.5*size,.5*size,.3,.18*size,dark,.3);
  for(const s of [-1,1]){solid(g,s*.4*size,.38,.12,.12,.36,.8*size,.7,dark);for(let n=0;n<3;n++)box(g,s*.47*size,.4,n*.09*size,.02,.18,.04,W.ghost||W.fan?color:red,true);}
  const rotor=new T.Group();rotor.position.set(0,0.46,-0.19);g.add(rotor);
  const barrels=W.b, length=W.l, circular=barrels>=4;
  tube(rotor,0,0,-.05,.2*size+.06,.24*size+.06,.3,dark,'z',8);
  for(let b=0;b<barrels;b++){
    const angle=b*2*Math.PI/barrels;
    const x=circular?Math.cos(angle)*(small?.125:.16):(b-(barrels-1)/2)*(small?0.23:0.34);
    const y=circular?Math.sin(angle)*(small?.125:.16):0;
    const radius=circular?(small?0.042:.06):W.r;
    tube(rotor,x,y,-length/2,radius,radius*1.3,length,W.ghost?'#5a7a70':'#2b3036','z',8);
    for(const p of [0.22,0.45,0.7])tube(rotor,x,y,-length*p,radius*1.3,radius*1.3,0.07,W.brassM||W.steam?brass:dark,'z',8);
    if(!circular&&!W.paw){const mb=chamfer(rotor,x,y,-length-.02,radius*2.6,radius*2.4,.22,dark,.3);for(const dz of [-.05,.05])box(rotor,x,y,-length-.02+dz,radius*2.8,radius*.5,.03,black);}
    tube(rotor,x,y,-length+0.013,radius*0.6,radius*0.6,0.027,black,'z',8);
    if(!circular&&!W.rail)neon(rotor,x,y+radius*1.37,-length*0.33,0.05,0.022,length*0.43,color);
    if(W.rings)for(const p of [.55,.85])tube(rotor,x,y,-length*p,radius*1.45,radius*1.45,.05,color,'z',10,true);
  }
  if(circular){tube(rotor,0,0,-length*0.19,small?.23:.3,small?.24:.32,0.20,dark,'z',8);tube(rotor,0,0,-length*0.83,small?.19:.26,small?.2:.27,0.12,steel,'z',8);tube(rotor,0,0,-length*0.32,small?.24:.31,small?.24:.31,0.052,color,'z',12,true);}
  if(W.rail){for(const s of [-1,1])box(rotor,s*.11,0,-length*.5,.04,.12,length,'#5a6470');for(let n=0;n<6;n++)box(rotor,0,0,-length*.2-n*length*.13,.14,.03,.05,color,true);}
  if(W.coil)for(let n=0;n<5;n++){const r=torus(rotor,0,0,-length*.25-n*length*.12,(W.r||.1)*1.8,.025,color);r.material=material(color,true);}
  if(W.paw){draw(rotor,geometry('paw',()=>new T.SphereGeometry(.32,10,8)),'#4a5a48',0,0,-length-.1);for(let n=0;n<4;n++)draw(rotor,geometry('toe',()=>new T.SphereGeometry(.11,8,6)),'#7cff4f',-.24+n*.16,.2,-length-.3,true);}
  if(W.scope){tube(g,.28,.82,-.1,.08,.08,.9,dark,'z',8);tube(g,.28,.82,-.56,.1,.1,.06,'#5fd0ff','z',10,true);tube(g,.28,.68,-.1,.03,.03,.15,steel,'y',5);}
  if(W.steam){for(const s of [-1,1]){const gear=torus(g,s*.48,.5,.1,.16,.04,brass);gear.rotation.y=Math.PI/2;}tube(g,-.3,.8,.35,.07,.08,.4,brass,'y',8);draw(g,geometry('gauge',()=>new T.CylinderGeometry(.12,.12,.04,12)),'#e8dcc0',.42,.55,-.1).rotation.z=Math.PI/2;pipe(g,[[-.4,.3,.4],[-.5,.6,.1],[-.35,.75,-.2]],.04,'#b87a3a',1);}
  if(W.fan){chamfer(g,0,.7,.25,.5,.18,.4,'#2b3036',.3);torus(g,0,.8,.25,.13,.03,'#76ff03').rotation.x=Math.PI/2;}
  if(W.sideRail)for(const x of [-.28,.28])box(rotor,x,.16,-length*.40,.105,.055,length*.61,'#6f6e78');
  for(const s of [-1,1])rails(g,s*0.31*size,0.615,0.04,3,color);
  if(small){
    for(const side of [-1,1]){const pl=solid(g,side*0.28,0.40,0.15,W.r>.12?0.22:0.14,0.34,0.51,0.71,W.scrap?'#5a4a3a':'#405b5d');pl.rotation.z=side*0.26;if(W.side)tube(g,side*0.30,0.43,-0.22,0.047,0.047,0.40,color,'z',8,true);}
    box(g,.32,.28,.32,.14,.16,.24,dark);
  }else{
    for(const side of [-1,1]){solid(g,side*.26,0.39,.04,.18,.39,.69,.67,W.brassM?'#a07a4c':steel);tube(g,side*.38,.36,.18,.086,.086,.069,dark,'x',8);for(let n=0;n<4;n++)box(g,side*.36,.62,-.05+n*.1,.1,.02,.06,steel);}
    if(W.brassM)tube(rotor,0,0,-length*.79,.243,.22,.31,'#a07a4c','z',8);
    pipe(g,[[-.3,.3,.45],[-.4,.5,.2],[-.25,.62,-.05]],.03,warm,1);
  }
  g.userData.rotor=circular?rotor:null;
  g.userData.muzzle=new T.Vector3(0,0.46,-length-0.2);
  mergeStatic(rotor);
}
// ── 飛彈盒（10 款）：蜂群是前射的箱子，其他是直立發射莢（上面露出紅色彈頭）──────────
const MSL={ s_swarm:{salvo:1}, s_spiral:{spiral:1}, s_bio:{w:2,c:'#7cff4f'}, s_drill:{w:1,c:'#ff9a3c',drill:1}, s_chick:{w:0,c:'#ffb347',chick:1},
  s_nova:{w:2,c:red,skull:1}, s_hive:{w:3,c:'#ffd23f',hive:1}, s_xeno:{w:2,c:'#3fffb0',acid:1}, s_fat:{w:3,c:red,fat:1}, s_tri:{w:3,c:'#ffd23f'} };
function missile(t,id){
  const M=MSL[id]||MSL.s_swarm, colors={metal:steel,hull:dark,accent:metal,trim:bolt,glow:cyan};
  const meshBox=(g,w,h,d,c,x,y,z,e)=>box(g,x,y,z,w,h,d,c,e);
  const meshCylinder=(g,rt,rb,h,c,x,y,z,n)=>tube(g,x,y,z,rt,rb,h,c,'y',n);
  if(M.salvo){
    const ports=[];
    meshCylinder(t,0.38,0.48,0.11,colors.metal,0,0.055,0.06,12);
    chamfer(t,0,0.34,0,1.21,0.55,0.94,colors.hull,.2);plate(t,0,.62,0,1.15,.06,.9,metal,'#4f5961');
    meshBox(t,1.15,0.45,0.05,'#1a2228',0,0.34,-0.49);
    for(const side of [-1,1]){meshBox(t,0.09,0.13,0.91,colors.accent,side*0.58,0.55,0);for(const z of [-0.17,-0.04,0.09,0.22])meshBox(t,0.025,0.17,0.056,'#1b252b',side*0.612,0.32,z).rotation.x=-0.32;box(t,side*.61,.12,0,.03,.1,.85,hazard()).userData.keep=true;}
    for(const y of [0.225,0.466])for(const x of [-0.28,0.28]){meshCylinder(t,0.106,0.115,0.06,colors.metal,x,y,-0.534,10).rotation.x=-Math.PI/2;meshCylinder(t,0.075,0.075,0.013,'#0b1116',x,y,-0.569,10).rotation.x=Math.PI/2;box(t,x,y,-.575,.05,.05,.01,red,true);ports.push(new T.Vector3(x,y,-0.58));}
    for(const x of [-0.13,0,0.13])neon(t,x,0.706,0.28,0.06,0.03,0.08,colors.glow);
    t.userData.salvoPorts=ports;return;
  }
  if(M.spiral){
    meshBox(t,0.99,0.13,1.25,colors.metal,0,0.09,0);chamfer(t,0,0.26,0,0.91,0.28,1.12,colors.hull,.25);
    for(const side of [-1,1]){meshBox(t,0.07,0.09,1.2,colors.accent,side*0.43,0.4,0);for(const z of [-0.53,0.53]){meshBox(t,0.12,0.47,0.11,colors.metal,side*0.4,0.36,z);meshCylinder(t,0.034,0.034,0.04,colors.trim,side*0.4,0.61,z,6);}box(t,side*.47,.2,0,.02,.12,1.0,hazard()).userData.keep=true;}
    for(const x of [-0.245,0.245])for(const z of [-0.30,0.30]){const active=x<0&&z<0;meshCylinder(t,0.166,0.182,0.49,colors.metal,x,0.585,z,10);meshCylinder(t,0.184,0.173,0.10,warm,x,0.84,z,10);meshCylinder(t,0.125,0.125,0.018,'#0f1a20',x,0.898,z,10);if(!active)meshBox(t,0.18,0.023,0.075,colors.accent,x,0.912,z);meshBox(t,0.05,0.09,0.035,active?colors.glow:red,x,0.62,z-0.17,true);}
    t.userData.muzzle=new T.Vector3(-0.245,0.925,-0.30);return;
  }
  // 直立發射莢
  const W=M.fat?1.15:M.hive||M.w===3?1.0:.85, D=.8;
  meshCylinder(t,0.38,0.48,0.11,colors.metal,0,0.055,0.06,12);
  chamfer(t,0,.5,0,W,.9,D,M.skull?'#2a2024':'#2b3038',.2);
  for(const s of [-1,1]){chamfer(t,s*W*.48,.5,0,.1,.86,D*.9,'#3a4048',.3);neon(t,s*W*.53,.5,-.1,.02,.5,.05,M.c);}
  plate(t,0,.97,0,W*.9,.05,D*.85,metal,'#4f5961');
  vents(t,0,.25,-.41,W*.5,.06,3,steel,'x');box(t,0,.7,-.41,W*.6,.08,.02,hazard()).userData.keep=true;
  for(let n=0;n<3;n++)box(t,-.2+n*.2,.85,-.41,.1,.04,.02,M.c,true);
  const tops=M.w===0?[]:M.w===1?[[0,0]]:M.w===2?[[-.18,0],[.18,0]]:[[-.28,0],[0,0],[.28,0]];
  for(const [x,z] of tops){
    tube(t,x,1.06,z,.13,.13,.14,dark,'y',10);
    if(M.hive)tube(t,x,1.12,z,.1,.1,.03,black,'y',6);
    else{const h=tube(t,x,1.22,z,0,.11,M.drill?.42:.3,M.acid?'#3fffb0':M.drill?'#c9d2db':'#b8222e','y',M.drill?6:10);if(M.acid)h.material=material('#3fffb0',true);}
  }
  if(M.chick){chamfer(t,0,1.08,0,W*.8,.12,D*.7,'#3a3f46',.3);box(t,0,1.15,0,.3,.04,.3,'#ffb347',true);}
  if(M.skull){draw(t,geometry('nskull',()=>new T.SphereGeometry(.14,8,6)),bone,0,.55,-.45);for(const s of [-1,1])box(t,s*.05,.57,-.58,.04,.04,.02,red,true);}
  if(M.hive)for(let n=0;n<6;n++){const a=n/6*Math.PI*2;box(t,Math.cos(a)*.3,.5,-.41,.08,.08,.02,'#ffd23f',true);}
  t.userData.muzzle=new T.Vector3(tops[0]?tops[0][0]:0,1.3,0);
}
function emptyMount(g,k){ // 沒裝武器的砲位：蓋板＋警示條
  tube(g,0,.08,0,.42*k,.5*k,.14,dark,'y',10);tube(g,0,.17,0,.3*k,.3*k,.04,'#3a4048','y',10);
  box(g,0,.2,0,.5*k,.02,.08,hazard()).userData.keep=true;
}
export const mountCounts={ main:4, gun:6, missile:5 };
export function weaponLoadout(equipment,slot){
  const value=equipment[slot];
  if(slot==='main'&&Array.isArray(value)&&value.length===3)return [...value,starters.main];
  return Array.isArray(value)?value:Array(mountCounts[slot]).fill(value);
}
// 單一零件的模型（機庫／商店的縮圖用）
export function buildPart(slot,id){
  merged.length=0;const g=new T.Group(), inner=new T.Group();g.add(inner);
  if(slot==='hull')hull(inner,id);
  else if(slot==='bow')bow(inner,id);
  else if(slot==='bridge')bridge(inner,id);
  else if(slot==='cargo'){cargo(inner,id);inner.scale.set(1.45,1.95,2.58);}
  else if(slot==='engine')engine(inner,id);
  else if(slot==='wing')wing(inner,id);
  else if(slot==='missile')missile(inner,id);
  else weapon(inner,slot,id);
  mergeStatic(inner);
  const geos=[...merged];g.userData.dispose=()=>geos.forEach(x=>x.dispose());
  return g;
}
export function buildShip(equipment,look={}){
  merged.length=0;
  const model=new T.Group(),mounts={main:[],gun:[],missile:[]},eyes=[];
  const hullGroup=new T.Group();model.add(hullGroup);
  const H=hull(hullGroup,equipment.hull), {width,length}=H;
  const group=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);model.add(g);return g;};
  const fit=(slot,x,y,z,build)=>{const g=group(x,y,z);mounts[slot]=g;build(g,equipment[slot]);return g;};
  fit('bow',0,-0.27,-length/2+0.02,bow);
  fit('wing',0,0,0,(g,id)=>wing(g,id||'f_basic',H));
  const bridgeMount=fit('bridge',0,1.21,0.64,bridge);
  bridgeMount.scale.set(1.16,1.3,1.25);
  if(!/stalker/.test(equipment.bridge)){tube(bridgeMount,0,1.55,0.29,0.033,0.051,1.22,steel,'y');neon(bridgeMount,0,2.19,0.29,0.087,0.088,0.087,red);}
  tube(bridgeMount,-0.43,1.12,0.38,0.065,0.09,0.52,bolt,'y');
  const cargoMount=fit('cargo',0,-3.06,0.45,cargo);
  cargoMount.scale.set(1.45,1.95,2.58);
  const engines=fit('engine',0,-0.29,length/2-0.06,(g,id)=>{g.userData.jets=engine(g,id);});
  engines.scale.setScalar(1.19);
  const main=weaponLoadout(equipment,'main'),guns=weaponLoadout(equipment,'gun'),missiles=weaponLoadout(equipment,'missile');
  for(const [index,[x,y,z]] of [[0,0.80,-5.66],[0,1.03,-4.45],[0,1.22,-3.24],[0,1.45,-2.0]].entries()){
    if(index>0){tube(hullGroup,x,y-0.14,z,0.43,0.53,index===2?0.53:0.25,dark,'y');torus(hullGroup,x,y-.02,z,.5,.03,warm).rotation.x=Math.PI/2;}
    const g=group(x,y,z);g.scale.setScalar(0.66);g.userData.mountIndex=index;if(main[index])weapon(g,'main',main[index]);else emptyMount(g,1);mounts.main.push(g);
  }
  for(const side of [-1,1])for(let index=0;index<6;index++){
    const z=-3.78+index*1.39, rim=width*(index===0?0.46:index===5?0.465:0.493);
    tube(hullGroup,side*rim,0.19,z,0.24,0.27,0.35,dark,'x',8);
    const g=group(side*(rim+0.20),0.11,z);g.scale.setScalar(0.70);
    g.rotation.y=-side*Math.PI/2;g.userData.side=side;g.userData.mountIndex=index;
    if(guns[index])weapon(g,'gun',guns[index]);else emptyMount(g,.64);mounts.gun.push(g);
  }
  for(const [index,z] of [1.97,2.69,3.41,4.13,4.85].entries()){
    const y=1.18-Math.max(0,index-2)*0.10;
    solid(hullGroup,0,y-0.02,z,1.33,0.17,0.67,0.89,dark);
    const g=group(0,y,z);g.scale.set(0.78,0.76,0.57);if(missiles[index])missile(g,missiles[index]);else emptyMount(g,1);g.userData.mountIndex=index;mounts.missile.push(g);
  }
  model.traverse(o=>{if(o.userData.eye)eyes.push(o);});
  for(const g of model.children)mergeStatic(g);
  const geos=[...merged];
  const paintMaterials=new Map();
  const slotByMount=new Map(Object.entries(mounts).flatMap(([slot,value])=>(Array.isArray(value)?value:[value]).map(g=>[g,slot])));
  for(const root of model.children){
    const slot=slotByMount.get(root)||'hull';
    root.traverse(node=>{
      if(!node.isMesh||node.material===hazardMat||node.material===earthMat||node.material===saturnMat||node.material.side===T.DoubleSide)return;
      const base=node.material,emissive=base.emissiveIntensity>0&&base.emissive.getHex()!==0;
      const role=node.userData.paintRole||(emissive?'lights':'body');
      const glowRole=['lights','glass','glow','flame'].includes(role);
      const body=look[slot]||(['main','gun','missile'].includes(slot)?look.wpn:'')||look.hull;
      const hex=role==='body'?body:look[role];
      if(!hex&&(role!=='body'||!look.finish)&&!glowRole)return;
      const key='paint:'+base.uuid+':'+role+':'+(hex||'')+':'+(look.finish||'')+':'+glowRole;
      if(!paintMaterials.has(key)){
        const m=base.clone();
        if(hex){ m.color.set(hex); if(role==='body')m.color.multiplyScalar(.42+base.color.getHSL({}).l*.75); else m.emissive.set(hex); }
        if(glowRole){if(m.emissive.getHex()===0)m.emissive.set(hex||m.color);m.emissiveIntensity=Math.max(.6,m.emissiveIntensity)*2.5;}
        if(role==='body'&&look.finish){ m.metalness=look.finish==='metal'?.83:.18; m.roughness=look.finish==='metal'?.32:.87; }
        paintMaterials.set(key,m);
      }
      node.material=paintMaterials.get(key);
    });
  }
  return {model,mounts,eyes,jets:engines.userData.jets,disposePaint:()=>{for(const m of paintMaterials.values())m.dispose();for(const g of geos)g.dispose();}};
}
// ── 加班列印的無人艇（參考星際快遞的無人機：深色稜角機身、青色噴口、轉管機砲／盾板）──────────
export const DRONE_COLOR={atk:red,def:'#ffd23f',sup:'#7cff6a',turbo:cyan,melee:magenta,shark:'#6fa8ff',jelly:'#ff8ad8'};
function seaPal(kind,color){ // 第 120 輪：海綿與海星 召喚的小鯨鯊、水母（不是機械，另外造型）
  merged.length=0;const g=new T.Group();
  if(kind==='shark'){
    const body=draw(g,geometry('wsBody',()=>{const e=new T.SphereGeometry(1,14,10);e.scale(.62,.48,1.7);return e;}),'#36557a',0,0,0);
    draw(g,geometry('wsBelly',()=>{const e=new T.SphereGeometry(1,12,8);e.scale(.52,.3,1.5);return e;}),'#d9e3ea',0,-.2,.05);
    draw(g,geometry('wsHead',()=>{const e=new T.SphereGeometry(1,14,8);e.scale(.72,.3,.55);return e;}),'#36557a',0,-.08,-1.3); // 鯨鯊扁平寬嘴
    box(g,0,-.2,-1.72,.9,.06,.05,'#1a2433');
    for(let n=0;n<30;n++){const a=(n%6-2.5)*.38,z=-1.2+Math.floor(n/6)*.58,k=Math.sqrt(Math.max(0,1-(z/1.7)**2));box(g,Math.sin(a)*.64*k,Math.cos(a)*.5*k,z,.12,.12,.12,'#eef4fa');} // 白色斑點
    for(const sd of [-1,1]){const f=draw(g,geometry('wsFin'+sd,()=>flatWing([[0,0],[1.1*sd,.55],[1.0*sd,.85],[0,.6]],.06)),'#2d4766',sd*.45,-.2,-.4);f.rotation.z=sd*-.25;
      box(g,sd*.35,.08,-1.45,.08,.08,.04,'#0b0f14');}
    const tail=draw(g,geometry('wsTail',()=>flatWing([[0,0],[.9,1.3],[.2,.8],[-.6,1.4]],.06)),'#2d4766',0,0,1.6);tail.rotation.z=Math.PI/2; // 直立尾鰭
    const dor=draw(g,geometry('wsDor',()=>flatWing([[0,0],[.75,.5],[0,.9]],.06)),'#2d4766',0,.42,.1);dor.rotation.z=Math.PI/2;
  }else{ // 水母：發光的半球傘＋垂下的觸手
    const C=color||'#ff8ad8',mix=(c,k)=>'#'+new T.Color(c).lerp(new T.Color('#ffffff'),k).getHexString(); // 第 122 輪：水母可以換顏色
    draw(g,geometry('jfBell',()=>new T.SphereGeometry(.85,16,10,0,Math.PI*2,0,Math.PI/2)),C,0,.2,0,true);
    torus(g,0,.2,0,.85,.06,mix(C,.6)).rotation.x=Math.PI/2;
    draw(g,geometry('jfCore',()=>new T.SphereGeometry(.38,10,8)),mix(C,.85),0,.45,0,true);
    for(let n=0;n<8;n++){const a=n/8*Math.PI*2,r=.55;for(let k=0;k<4;k++){const t=tube(g,Math.cos(a)*(r-k*.06),-.1-k*.38,Math.sin(a)*(r-k*.06),.05,.035,.42,mix(C,.45),'y',5);t.rotation.z=Math.sin(k+n)*.25;}}
    for(let n=0;n<4;n++){const a=n/4*Math.PI*2+.4;tube(g,Math.cos(a)*.18,-.5,Math.sin(a)*.18,.1,.04,1.2,C,'y',6,true);}
  }
  mergeStatic(g);return g;
}
export function buildDrone(kind,color){
  if(kind==='shark'||kind==='jelly')return seaPal(kind,color);
  merged.length=0;const g=new T.Group(),c=DRONE_COLOR[kind]||cyan;
  chamfer(g,0,0,0,.9,.5,1.5,'#2b3038',.3);
  chamfer(g,0,.28,.15,.6,.18,.9,'#3a4048',.3);
  neon(g,0,.12,-.76,.5,.06,.03,c);
  for(const s of [-1,1]){
    chamfer(g,s*.5,-.02,.25,.22,.36,1.0,'#3e434a',.3);
    for(const y of [.08,-.12]){tube(g,s*.32,y,.82,.11,.13,.2,dark,'z',8);const j=tube(g,s*.32,y,.95,.08,.08,.04,cyan,'z',8,true);j.userData.paintRole='glow';}
    box(g,s*.62,.1,-.1,.03,.06,.5,c,true);
  }
  if(kind==='atk'||kind==='melee'){ // 轉管機砲（近戰型兩組）
    for(const x of kind==='melee'?[-.28,.28]:[0]){
      tube(g,x,-.12,-.95,.13,.15,.25,dark,'z',8);
      for(let b=0;b<6;b++){const a=b/6*Math.PI*2;tube(g,x+Math.cos(a)*.07,-.12+Math.sin(a)*.07,-1.2,.025,.025,.55,'#1b2026','z',5);}
    }
    if(kind==='atk')for(const s of [-1,1]){chamfer(g,s*.42,.32,-.1,.24,.16,.5,'#2b3038',.3);for(let n=0;n<2;n++)box(g,s*.42,.41,-.25+n*.2,.08,.03,.08,red,true);}
  }
  if(kind==='def'){ // 防禦型：前方大盾板、交叉雙劍
    chamfer(g,0,0,-.92,1.25,1.0,.12,'#3a3f46',.25);chamfer(g,0,0,-.99,1.05,.82,.04,'#22262c',.3);
    for(const s of [-1,1]){const sw=box(g,0,0,-1.03,.05,.7,.02,'#dfe6ee');sw.rotation.z=s*.7;}
    tube(g,.5,-.3,-.6,.06,.07,.35,dark,'z',6);
  }
  if(kind==='sup'){ // 輔助型：背上綠色十字、維修臂
    box(g,0,.42,.1,.34,.08,.1,c,true);box(g,0,.42,.1,.1,.08,.34,c,true);
    for(const s of [-1,1]){pipe(g,[[s*.4,-.2,-.4],[s*.55,-.45,-.7],[s*.4,-.55,-.95]],.03,steel,0);box(g,s*.4,-.55,-.98,.1,.06,.1,c,true);}
  }
  if(kind==='turbo'){ // 防渦輪：兩側大渦輪
    for(const s of [-1,1]){tube(g,s*.62,0,.2,.28,.26,1.1,'#2b3036','z',10);const j=tube(g,s*.62,0,.78,.2,.2,.04,c,'z',10,true);j.userData.paintRole='glow';torus(g,s*.62,0,-.38,.27,.04,steel);}
  }
  mergeStatic(g);return g;
}
// 海盜旗：黑底白骷髏
let flagTex=null;
export function pirateFlag(){
  if(!flagTex){const c=document.createElement('canvas');c.width=48;c.height=32;const x=c.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,48,32);x.fillStyle='#f2efe6';
    x.beginPath();x.arc(24,13,7,0,Math.PI*2);x.fill();x.fillRect(20,17,8,5);x.fillStyle='#111';x.fillRect(20,11,3,3);x.fillRect(25,11,3,3);
    x.strokeStyle='#f2efe6';x.lineWidth=3;x.beginPath();x.moveTo(12,22);x.lineTo(36,30);x.moveTo(36,22);x.lineTo(12,30);x.stroke();
    flagTex=new T.CanvasTexture(c);flagTex.colorSpace=T.SRGBColorSpace;flagTex.magFilter=T.NearestFilter;}
  const g=new T.Group();
  const pole=new T.Mesh(new T.CylinderGeometry(.05,.05,3.2,6),material(dark));pole.position.y=1.6;g.add(pole);
  const f=new T.Mesh(new T.PlaneGeometry(1.8,1.2),new T.MeshBasicMaterial({map:flagTex,side:T.DoubleSide}));f.position.set(0,2.6,.95);f.rotation.y=Math.PI/2;g.add(f);
  return g;
}
