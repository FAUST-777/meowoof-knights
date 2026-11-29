const T = THREE;
const lit = (color, extra = {}) => new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.94, ...extra });
const mesh = (group, geometry, material, x = 0, y = 0, z = 0) => {
  const object = new T.Mesh(geometry, material);
  object.position.set(x, y, z);
  group.add(object);
  return object;
};
const point = (x, y, z) => new T.Vector3(x, y, z);
export const radarRange = 115;
const sectorSize=96;
const starterIslands = [
  { x: -22, y: 4, z: 7, r: 15, depth: 27, seed: 21 },
  { x: 29, y: 6, z: -20, r: 15, depth: 23, seed: 56 },
  { x: -31, y: 3, z: -37, r: 11, depth: 19, seed: 19 },
  { x: 3, y: 8, z: -63, r: 11, depth: 19, seed: 11 },
  { x: 60, y: 3, z: 2, r: 10, depth: 18, seed: 39 },
  { x: -66, y: 6, z: 29, r: 13, depth: 25, seed: 78 },
  { x: 53, y: 5, z: -75, r: 16, depth: 29, seed: 12 },
  { x: -29, y: 5, z: 69, r: 12, depth: 22, seed: 30 },
];
function random(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const starterEnemies=[
  ['shark',-4,-27,390,420,9],['shark',40,23,390,420,9],['squid',-37,-61,980,820,14],
  ['squid',30,-52,980,820,14],['serpent',57,-36,2450,1700,21],
  ['small',-20,-40,220,260,6],['small',18,-30,220,260,6],['small',-45,10,220,260,6],['small',50,-10,220,260,6],['small',-10,-70,220,260,6],
  ['shark',-60,-30,390,420,9],['small',35,-75,220,260,6],
];
const sectorOf=position=>Math.floor((position+sectorSize/2)/sectorSize);
export function sectorContent(x,z){
  if(Math.abs(x)<=1&&Math.abs(z)<=1)return {
    islands:starterIslands.filter(i=>sectorOf(i.x)===x&&sectorOf(i.z)===z),
    enemies:starterEnemies.filter(([,a,b])=>sectorOf(a)===x&&sectorOf(b)===z),
  };
  const rand=random(Math.imul(x,73856093)^Math.imul(z,19349663)^0x7b5318e4);
  const at=(coordinate)=>coordinate*sectorSize+(rand()-.5)*35;
  const cx=at(x),cz=at(z);
  const islands=rand()<.27?[]:[{x:cx,z:cz,y:3+rand()*5,r:9+rand()*10,depth:15+rand()*14,seed:Math.floor(rand()*0xffffffff)}];
  // 第 113 輪：小型（大世界水生怪 'small'）＋中型怪密度 ×2.5
  const kinds=[['shark',390,420,9],['squid',980,820,14],['serpent',2450,1700,21],['small',220,260,6],['small',220,260,6]];
  const count=rand()<.65?3:4;
  const enemies=Array.from({length:count},(_,index)=>{
    const [id,hp,reward,damage]=kinds[Math.floor(rand()*kinds.length)], a=index/count*Math.PI*2+rand();
    return [id,cx+Math.cos(a)*(20+rand()*10),cz+Math.sin(a)*(18+rand()*10),hp,reward,damage];
  });
  // 第 115 輪：亞特蘭提斯防禦砲台（架在小島上、不會動、射程有限）
  if(islands.length&&rand()<.55){const I=islands[0],n=I.r>14&&rand()<.5?2:1;for(let k=0;k<n;k++){const a=rand()*Math.PI*2,rr=I.r*.45;enemies.push(['turret',I.x+Math.cos(a)*rr,I.z+Math.sin(a)*rr,1500,1500,16,I.y]);}}
  return {islands,enemies};
}
function floatingIsland(spec, streams, sway) {
  const g = new T.Group();
  g.position.set(spec.x, spec.y, spec.z);
  const rand = random(spec.seed), {r, depth} = spec, segments = 18;
  const shape = Array.from({length:segments}, (_, i) => {
    const angle = i * 2 * Math.PI / segments;
    const size = r * (i === 0 ? 1 : 0.87 + rand() * 0.22);
    return point(Math.cos(angle) * size, i === 0 ? 0 : (rand() - 0.5) * 0.96, Math.sin(angle) * size);
  });
  const rings = [shape];
  for (const [scale, y] of [[0.94,-3.4],[0.74,-depth*0.38],[0.42,-depth*0.73],[0.13,-depth*0.94]]) {
    rings.push(shape.map(v => point(v.x * scale + (rand() - 0.5) * 1.7, y + (rand() - 0.5) * 2.2, v.z * scale + (rand() - 0.5) * 1.7)));
  }
  rings.push(shape.map(() => point(-r * 0.08, -depth, r * 0.06)));
  const positions = [], colors = [];
  // 深淵版：頂面是深色海床砂，側面是帶紫的玄武岩
  const grass = [0x2b4148,0x23363d,0x30484d,0x27403f];
  const rock = [[0x323a46,0x2b3240,0x3a4250],[0x2e2b3e,0x383250,0x29263a],[0x262a36,0x30344a,0x22252f],[0x1f2230,0x2a2740,0x1b1d28],[0x181a24,0x221f30]];
  function tri(a,b,c,palette) {
    positions.push(...a.toArray(),...b.toArray(),...c.toArray());
    const color = new T.Color(palette[Math.floor(rand()*palette.length)]);
    for (let i=0;i<3;i++) colors.push(color.r,color.g,color.b);
  }
  for (let i=0;i<segments;i++) {
    const j=(i+1)%segments;
    tri(point(0,0.1,0),shape[j],shape[i],grass);
    for (let layer=0;layer<rings.length-1;layer++) {
      const top = rings[layer], bottom = rings[layer+1], palette=rock[layer];
      tri(top[i],top[j],bottom[i],palette);
      if (layer < rings.length-2) tri(top[j],bottom[j],bottom[i],palette);
    }
  }
  const terrain = new T.BufferGeometry();
  terrain.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  terrain.setAttribute('color', new T.Float32BufferAttribute(colors,3));
  terrain.computeVertexNormals();
  mesh(g,terrain,lit('#ffffff',{vertexColors:true,side:T.DoubleSide}));

  const riverPoints = [[-0.49,0,0.11],[-0.25,0,0.05],[0.01,0,0.18],[0.27,0,0.15],[0.53,0,0.03],[0.79,0,-0.03],[1.01,0,0]];
  const river = new T.CatmullRomCurve3(riverPoints.map(([x,,z]) => point(x*r,0.52,z*r)));
  const riverVertices=[], riverIndices=[];
  for(let i=0;i<=32;i++){
    const t=i/32,p=river.getPoint(t),v=river.getTangent(t),w=r*(0.045+0.032*Math.min(1,t*6));
    for(const side of [-1,1])riverVertices.push(p.x+side*v.z*w,p.y,p.z-side*v.x*w);
    if(i>0){const k=i*2;riverIndices.push(k-2,k,k-1,k-1,k,k+1);}
  }
  const bed=new T.BufferGeometry();
  bed.setAttribute('position',new T.Float32BufferAttribute(riverVertices,3));bed.setIndex(riverIndices);bed.computeVertexNormals();
  mesh(g,bed,new T.MeshBasicMaterial({color:0x1fb8b4,transparent:true,opacity:.6,side:T.DoubleSide})); // 生物螢光流
  const height = depth+9, width = r*0.16;
  const fall = new T.BufferGeometry();
  fall.setAttribute('position',new T.Float32BufferAttribute([
    r*0.988,0.52,-width/2, r*1.04,0.33,-width/2, r*1.035,-height,-width*0.75,
    r*0.99,0.52,width/2, r*1.04,0.33,width/2, r*1.035,-height,width*0.75
  ],3));
  fall.setIndex([0,3,1,1,3,4,1,4,2,2,4,5]);
  fall.setAttribute('uv',new T.Float32BufferAttribute([0,1,0,0.98,0,0,1,1,1,0.98,1,0],2));
  const fallMaterial = new T.ShaderMaterial({
    side:T.DoubleSide, transparent:true, depthWrite:false,
    uniforms:{clock:{value:0}},
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float clock; varying vec2 vUv;
    void main(){
      // 深淵版：往上冒的氣泡柱
      float b = step(.86, fract(sin(floor(vUv.x*14.)*91.7)*43758.)*.4 + fract(vUv.y*9. - clock*.9 + floor(vUv.x*14.)*.37));
      float threads = sin(vUv.x*40.+sin(vUv.y*30.-clock*5.)*.8)*.12;
      float edge=smoothstep(0.,.2,vUv.x)*smoothstep(0.,.2,1.-vUv.x);
      gl_FragColor=vec4(vec3(.45,.95,1.)+threads+b*.5,edge*(.16+b*.55+threads*.4)*smoothstep(0.,.25,vUv.y));
      #include <colorspace_fragment>
    }`
  });
  mesh(g,fall,fallMaterial);
  streams.push(fallMaterial);
  const foam = mesh(g,new T.SphereGeometry(width*0.47,12,7),new T.MeshBasicMaterial({color:0x7ff9ff,transparent:true,opacity:0.5}),r*1.01,0.49,0);
  foam.scale.set(0.72,0.25,1.16);

  // 深淵版：海帶林＋發光珊瑚＋帶螢光斑點的岩塊
  const kelp=[lit('#2f5a3a'),lit('#3e6e45'),lit('#24493a')], stem=new T.ConeGeometry(.35,1,5);
  for (let i=0;i<26;i++) {
    const x=(rand()*2-1)*r*0.8, z=(rand()*2-1)*r*0.8;
    if (Math.hypot(x,z)>r*0.8 || Math.abs(z)<r*0.22) continue;
    const h=3+rand()*6, k=new T.Group(); k.position.set(x,0.3,z); g.add(k);
    for (let j=0;j<4;j++) { const seg=mesh(k,stem,kelp[j%3],Math.sin(j*1.7)*0.25,h*(j*.24+.12),Math.cos(j*1.3)*0.25); seg.scale.set(.6-j*.1,h*.3,.6-j*.1); seg.rotation.z=(rand()-.5)*.3; }
    k.userData.sway=rand()*6; sway.push(k);
  }
  const coralCols=[0xff4fd8,0x2fe6ff,0xffb347,0xb57bff], twig=new T.CylinderGeometry(.06,.12,1,5), tip=new T.SphereGeometry(.16,6,4);
  for (let i=0;i<14;i++) {
    const a=rand()*Math.PI*2, d=r*(0.3+rand()*0.55), col=coralCols[Math.floor(rand()*coralCols.length)];
    const c=new T.Group(); c.position.set(Math.cos(a)*d,0.3,Math.sin(a)*d); g.add(c);
    const body=lit('#3a2c3c'), glow=new T.MeshBasicMaterial({color:col});
    for (let j=0;j<5;j++) { const len=.8+rand()*1.4, br=mesh(c,twig,body,0,len/2,0); br.scale.y=len; br.rotation.set((rand()-.5)*1.2,0,(rand()-.5)*1.2); br.position.set(Math.sin(br.rotation.z)*-len/2,Math.cos(br.rotation.x)*len/2,Math.sin(br.rotation.x)*len/2); mesh(c,tip,glow,br.position.x*2,br.position.y*2,br.position.z*2); }
  }
  const boulder = new T.DodecahedronGeometry(1,0), spot=new T.SphereGeometry(.09,5,4), spotM=new T.MeshBasicMaterial({color:0x4dffd2});
  for (let i=0;i<9;i++) {
    const a=rand()*Math.PI*2, d=r*(0.47+rand()*0.35);
    const stone = mesh(g,boulder,lit(i%2?'#2c3240':'#353a4a'),Math.cos(a)*d,0.55,Math.sin(a)*d);
    stone.scale.set(0.7+rand()*1.5,0.5+rand()*1.3,0.8+rand()*1.5);
    stone.rotation.y=rand()*6;
    for (let j=0;j<3;j++) mesh(g,spot,spotM,stone.position.x+(rand()-.5)*1.4,0.6+rand()*1.2,stone.position.z+(rand()-.5)*1.4);
  }
  return g;
}
export function createWorld(scene) {
  // 深淵版：深藍海水、海底光紋、浮游生物霧、從上方灑下的光柱、海雪
  const skyColor=new T.Color('#062231');
  scene.background = skyColor;
  scene.fog = new T.FogExp2('#062a38',0.0072);
  scene.add(new T.HemisphereLight(0x8fdcff,0x0d0f18,1.55));
  const sun = new T.DirectionalLight(0xa8dcff,2.1);
  sun.position.set(-60,140,40);
  scene.add(sun);
  const warm = new T.DirectionalLight(0xffc89a,0.55); warm.position.set(70,40,-90); scene.add(warm);
  const surface=new T.ShaderMaterial({
    uniforms:{sky:{value:skyColor},clock:{value:0}},
    vertexShader:`varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:`uniform vec3 sky; uniform float clock; varying vec3 wp;
      float c(vec2 p){ p+=vec2(sin(p.y*.7+clock*.6),cos(p.x*.6-clock*.5))*1.3; return pow(abs(sin(p.x)*sin(p.y)),.25); }
      void main(){
        vec2 p=wp.xz*.045; float k=1.-c(p)*.6-c(p*1.7+3.)*.4;
        vec3 sand=vec3(.05,.1,.12)+vec3(.15,.4,.45)*pow(max(k,0.),3.);
        float haze=smoothstep(260.,900.,length(cameraPosition.xz-wp.xz));
        gl_FragColor=vec4(mix(sand,sky,haze),1.);
        #include <colorspace_fragment>
      }`
  });
  const planet=mesh(scene,new T.PlaneGeometry(2700,2700),surface,0,-152,0);
  planet.rotation.x=-Math.PI/2;
  const airMaterial=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{sky:{value:skyColor}},
    vertexShader:'varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
    fragmentShader:`varying vec3 wp;uniform vec3 sky;void main(){
     float d=length(cameraPosition.xz-wp.xz);
     float haze=smoothstep(40.,520.,d);
     float wave=sin(wp.x*.018+sin(wp.z*.018)*2.)*sin(wp.z*.04-wp.x*.009)*.04;
     gl_FragColor=vec4(sky*1.15+vec3(0.,.03,.04),mix(.22+wave,1.,haze));
     #include <colorspace_fragment>
    }`
  });
  const air=mesh(scene,new T.PlaneGeometry(2400,2400),airMaterial,0,-8,0);
  air.rotation.x=-Math.PI/2;
  air.renderOrder=2;
  const rays=new T.Group(); scene.add(rays);
  const rayMat=new T.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  for(let i=0;i<9;i++){ const m=mesh(rays,new T.CylinderGeometry(2+i%3,7+i%4*2,120,10,1,true),rayMat,(i*37%90)-45,30,(i*53%90)-45); m.rotation.z=.25; m.rotation.x=-.1; }
  const snowN=1600, snowP=new Float32Array(snowN*3);
  for(let i=0;i<snowN;i++){snowP[i*3]=(Math.random()-.5)*160;snowP[i*3+1]=Math.random()*60-20;snowP[i*3+2]=(Math.random()-.5)*160;}
  const snowG=new T.BufferGeometry(); snowG.setAttribute('position',new T.BufferAttribute(snowP,3));
  const snow=new T.Points(snowG,new T.PointsMaterial({color:0xc8fff4,size:.16,transparent:true,opacity:.65,depthWrite:false})); scene.add(snow);
  const sectors=new Map(), activeIslands=[];
  let centerX,centerZ;
  function unload(entry){
    const disposable=new Set();
    for(const model of entry.models){
      scene.remove(model);
      model.traverse(object=>{if(object.isMesh){disposable.add(object.geometry);disposable.add(object.material);}});
    }
    for(const value of disposable)value.dispose();
  }
  return {
    islands:activeIslands,
    stream(x,z,spawn,despawn){
      const sx=sectorOf(x),sz=sectorOf(z);
      if(sx===centerX&&sz===centerZ)return;
      centerX=sx;centerZ=sz;
      for(const [key,entry] of sectors){
        if(Math.abs(entry.x-sx)<=1&&Math.abs(entry.z-sz)<=1)continue;
        despawn(key);unload(entry);sectors.delete(key);
      }
      for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
        const qx=sx+dx,qz=sz+dz,key=qx+','+qz;
        if(sectors.has(key))continue;
        const {islands,enemies}=sectorContent(qx,qz), streams=[];
        const sway=[], models=islands.map(spec=>floatingIsland(spec,streams,sway));
        for(const model of models)scene.add(model);
        sectors.set(key,{x:qx,z:qz,islands,models,streams,sway});
        for(const enemy of enemies)spawn(enemy,key);
      }
      activeIslands.length=0;
      for(const entry of sectors.values())activeIslands.push(...entry.islands);
    },
    clear(despawn){ // 第 116 輪：木頭訓練場：整片海域清空（下次 stream 會重新生成）
      for(const [key,entry] of sectors){despawn&&despawn(key);unload(entry);}
      sectors.clear();activeIslands.length=0;centerX=centerZ=undefined;
    },
    animate(time,x,z){
      planet.position.x=air.position.x=x;planet.position.z=air.position.z=z;
      surface.uniforms.clock.value=time;
      rays.position.set(x,0,z); rays.rotation.y=time*.02;
      snow.position.set(Math.round(x/40)*40,Math.sin(time*.1)*2-time*.6%20,Math.round(z/40)*40);
      for(const entry of sectors.values()){for(const water of entry.streams)water.uniforms.clock.value=time;for(const k of entry.sway)k.rotation.z=Math.sin(time*.9+k.userData.sway)*.12;}
    },
  };
}
