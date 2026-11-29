const T=THREE;
export function createMissiles(scene,camera){
  // 貓狗騎士版：飛彈本體用騎士遊戲裡的飛彈像素圖（G.A.missile），煙和爆炸沿用原本的圖
  const loader=new T.TextureLoader(), textures={};
  for(const id of ['smoke','missileBurst']){
    const texture=loader.load('abyss/assets/'+id+'.png');
    texture.colorSpace=T.SRGBColorSpace;texture.minFilter=texture.magFilter=T.NearestFilter;
    textures[id]=texture;
  }
  const tex=kind=>{
    const key='m:'+kind; if(textures[key])return key;
    const t=new T.CanvasTexture(G.A.missile(kind));t.colorSpace=T.SRGBColorSpace;t.minFilter=t.magFilter=T.NearestFilter;
    textures[key]=t;return key;
  };
  let effects=[],queue=[];
  const K=.3; // 第 113 輪：飛彈圖縮小到原本的 30%
  const a=new T.Vector3(),b=new T.Vector3();
  function sprite(id,point,w,h){
    const object=new T.Sprite(new T.SpriteMaterial({map:textures[id],transparent:true,alphaTest:.12,depthWrite:false,fog:false}));
    object.position.copy(point);object.scale.set(w,h,1);object.renderOrder=id==='smoke'?18:20;scene.add(object);
    return object;
  }
  function remove(object){scene.remove(object);object.material.dispose();}
  function fade(id,point,w,h,life){
    effects.push({object:sprite(id,point,w,h),life,w,h,elapsed:0});
  }
  function flight(id,from,w,h,life,sample,done,alive){
    effects.push({object:sprite(id,from,w,h),life,h,elapsed:0,sample,done,smoke:0,alive});
  }
  function salvo(ports,locate,hit,kind='s_swarm'){
    ports.forEach((from,i)=>queue.push({time:i*.14,launch(){
      let goal=locate();if(!goal)return;
      const dist=from.distanceTo(goal),apex=from.clone().lerp(goal,.06);
      apex.y=from.y+6+dist*.18;
      flight(tex(kind),from,3.4*K,1.9*K,.5+dist/34,k=>{
        goal=locate()||goal;
        if(k<.3)return from.clone().lerp(apex,1-(1-k/.3)**2);
        const v=(k-.3)/.7;
        return apex.clone().lerp(goal,v*v*.6+v*.4);
      },point=>hit(i,point));
    }}));
  }
  function cluster(from,locate,hit,kind='cruise'){
    const apex=from.clone();apex.y+=16;
    flight(tex(kind),from,5.2*K,2.9*K,.65,k=>from.clone().lerp(apex,k*k),()=>{
      fade('missileBurst',apex,5*K*1.6,5*K*1.6,.42);
      for(let i=0;i<5;i++){
        let goal=locate(i);if(!goal)continue;
        const angle=i*2*Math.PI/5,arc=new T.Vector3(Math.cos(angle)*9,3+i*.45,Math.sin(angle)*9);
        flight(tex(kind),apex,2.6*K,1.5*K,.75+Math.min(1.5,apex.distanceTo(goal)/45)+i*.045,k=>{
          goal=locate(i)||goal;
          return apex.clone().lerp(goal,k*k).addScaledVector(arc,Math.sin(Math.PI*k));
        },point=>hit(i,point));
      }
    });
  }
  // 單顆飛彈（技能、飛彈幼崽、分裂、海盜飛彈、核彈）：從 from 拋物線飛向目標；size 是倍率
  function shoot(from,locate,hit,kind='s_swarm',size=1,delay=0,arc=1,alive){ // alive：第 122 輪 敵人飛彈，發射者死了就消失
    queue.push({time:delay,launch(){
      if(alive&&!alive())return;let goal=locate();if(!goal)return;
      const start=from.clone?from.clone():from(),dist=start.distanceTo(goal),side=(Math.random()-.5)*dist*.4;
      const apex=start.clone().lerp(goal,.35);apex.y+=(3+dist*.25)*arc;apex.x+=side;
      flight(tex(kind),start,3.4*K*size,1.9*K*size,.45+dist/40,k=>{
        goal=locate()||goal;const a=start.clone().lerp(apex,k),b=apex.clone().lerp(goal,k);return a.lerp(b,k);
      },point=>{hit(point);if(size>1.5)boom(point,size);},alive);
    }});
  }
  // 第 116 輪：飛彈派對：從甲板垂直往上發射，到高空再俯衝打目標（from 可以是函式＝船會移動）
  function rain(from,locate,hit,kind='s_swarm',delay=0){
    queue.push({time:delay,launch(){
      let goal=locate();if(!goal)return;
      const start=(from.clone?from.clone():from()).add(new T.Vector3((Math.random()-.5)*2.6,0,(Math.random()-.5)*4));
      const top=start.clone();top.y+=20+Math.random()*9;top.x+=(Math.random()-.5)*3;top.z+=(Math.random()-.5)*3;
      fade('missileBurst',start,.9,.9,.22);
      flight(tex(kind),start,3.4*K,1.9*K,1.15+start.distanceTo(goal)/80,k=>{
        goal=locate()||goal;
        if(k<.42){const u=k/.42;return start.clone().lerp(top,1-(1-u)*(1-u));}
        const v=(k-.42)/.58;return top.clone().lerp(goal,v*v);
      },point=>hit(point));
    }});
  }
  function boom(point,size=1){fade('missileBurst',point,2.4*size,2.4*size,.5);}
  return {salvo,cluster,shoot,rain,boom,update(dt){
    queue=queue.filter(item=>{item.time-=dt;if(item.time>0)return true;item.launch();return false;});
    const active=effects;effects=[];
    for(const e of active){
      e.elapsed+=dt;
      const k=Math.min(1,e.elapsed/e.life),o=e.object;
      if(e.alive&&!e.alive()){remove(o);continue;}
      if(e.sample){
        const point=e.sample(k);
        a.copy(o.position).project(camera);b.copy(point).project(camera);
        if(a.distanceToSquared(b)>1e-10)o.material.rotation=Math.atan2(b.y-a.y,(b.x-a.x)*camera.aspect);
        e.smoke-=dt;
        if(e.smoke<=0){e.smoke=.045;fade('smoke',o.position,Math.max(.5,e.h*1.1),Math.max(.4,e.h*.9),.42);}
        o.position.copy(point);
      }else{
        o.material.opacity=1-k;o.scale.set(e.w*(1+k),e.h*(1+k),1);
      }
      if(k>=1){remove(o);e.done?.(o.position);}else effects.push(e);
    }
  },clear(){
    for(const e of effects)remove(e.object);
    effects=[];queue=[];
  }};
}
