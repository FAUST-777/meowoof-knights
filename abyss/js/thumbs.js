// 零件縮圖：直接用 3D 模型拍（機庫、卡蒂雅和約翰斯的商店都用這個）
import { buildPart } from './ship.js';
const T=THREE, cache=new Map();
let R=null, scene=null, cam=null;
function setup(){
  R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(192,128,false);R.setPixelRatio(1);
  R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.6;
  scene=new T.Scene();scene.add(new T.HemisphereLight(0xcfeeff,0x1a1c24,1.9));
  const k=new T.DirectionalLight(0xffffff,2.4);k.position.set(-4,8,6);scene.add(k);const f=new T.DirectionalLight(0xbfe8ff,1.4);f.position.set(5,4,8);scene.add(f);const f2=new T.DirectionalLight(0xbfe8ff,1.0);f2.position.set(5,4,-8);scene.add(f2);const w=new T.DirectionalLight(0xffc89a,.8);w.position.set(6,3,-6);scene.add(w);
  cam=new T.PerspectiveCamera(32,1.5,.05,200);
}
export function thumb(slot,id){
  const key=slot+':'+id; if(cache.has(key))return cache.get(key);
  if(!R)setup();
  const g=buildPart(slot,id);scene.add(g);
  const box=new T.Box3().setFromObject(g),c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3()).length();
  const dir=slot==='hull'?new T.Vector3(1.1,.75,.9):slot==='engine'?new T.Vector3(1.0,.55,1.4):['main','gun'].includes(slot)?new T.Vector3(1.2,.8,-.9):new T.Vector3(1.1,.8,-1.1);
  cam.position.copy(c).addScaledVector(dir.normalize(),s*(slot==='hull'?.95:1.3));cam.lookAt(c);
  R.render(scene,cam);const url=R.domElement.toDataURL('image/png');
  scene.remove(g);g.userData.dispose&&g.userData.dispose();
  cache.set(key,url);return url;
}
