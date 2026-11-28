import { sprites } from './captain-art.js';

const spriteImage=new Image();
spriteImage.src=new URL('../assets/captain-imagegen.png',import.meta.url).href;
const spriteReady=await spriteImage.decode().then(()=>true,()=>false);
export const nameLimit=20;
export const factions={
  boss:'荒闆財團',cat:'吸貓嚕狗集團',rift:'天空洞開採實業',bio:'兩隻雨傘生醫科技',
  tsmc:'TSMC台雞店餐飲集團',eco:'馬爾地夫環保集團',heavy:'2B9S生化重工',
};
export const fields={
  gender:['male','female'],
  face:['faceOne','faceTwo'],
  hair:['shortHair','longHair','spikeHair','bobHair','braidHair','ponyHair'],
  hat:['none','pilotCap','goggles','catEars','crown','beanie'],
  glasses:['none','squareGlasses','roundGlasses','visor'],
  mask:['none','clothMask','respirator','scarf'],
  necklace:['none','goldChain','bluePendant','choker'],
};
export const avatarDefaults={gender:0,face:0,hair:3,hat:0,glasses:0,mask:0,necklace:0,eyes:'#528bd2',background:'#17464a'};
export function captainName(value){return typeof value==='string'?Array.from(value.trim()).slice(0,nameLimit).join('').trimEnd():'';}
export function normalizeCaptain(value){
  const name=captainName(value?.name);
  if(!name)return null;
  const avatar={...avatarDefaults};
  for(const [key,choices] of Object.entries(fields)){
    if(Number.isInteger(value.avatar?.[key])&&choices[value.avatar[key]]) avatar[key]=value.avatar[key];
  }
  for(const key of ['eyes','background'])if(typeof value.avatar?.[key]==='string'&&/^#[\da-f]{6}$/i.test(value.avatar[key]))avatar[key]=value.avatar[key];
  return {name,avatar,faction:Object.hasOwn(factions,value.faction)?value.faction:''};
}
const ink='#16141f';
const skin=['#bc6663','#e48373','#ffac90','#ffd0b3','#ffe1c5'];
const navy=['#171c33','#202c4e','#2c3e68','#4b6490'];
const white=['#8296ad','#b9cad9','#eef4f6','#fffdf2'];
const scarlet=['#461f2c','#722c3b','#a34b4b','#c57164'];
const hairPalettes=[
  ['#18203b','#222e50','#30416c','#4e6492'],
  ['#32222d','#493039','#60424a','#845853'],
  ['#2f2428','#493232','#6a4540','#a16f58'],
  ['#121c3c','#1a2852','#263d70','#3c5990'],
  ['#261f2b','#3f2c32','#583c3e','#7b5450'],
  ['#231d27','#392b30','#4f3b3d','#745154'],
];
function pixelPen(canvas){
  const ctx=canvas.getContext('2d');
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  // Fill whole-pixel spans so diagonals retain a crisp stepped edge at any display size.
  const poly=(color,points)=>{
    ctx.fillStyle=color;
    const ys=points.map(p=>p[1]);
    for(let y=Math.max(0,Math.min(...ys));y<Math.min(canvas.height,Math.max(...ys));y++){
      const intersections=[];
      for(let i=0,j=points.length-1;i<points.length;j=i++){
        const [a,b]=points[j],[c,d]=points[i],row=y+.5;
        if((b>row)===(d>row))continue;
        intersections.push(a+(row-b)*(c-a)/(d-b));
      }
      intersections.sort((a,b)=>a-b);
      for(let i=0;i<intersections.length;i+=2){
        const from=Math.ceil(intersections[i]-.5),to=Math.ceil(intersections[i+1]-.5);
        ctx.fillRect(from,y,to-from,1);
      }
    }
  };
  return {ctx,rect,poly};
}
function artwork(ctx,kind,index,x,y,w,h){
  const crop=sprites[kind][index];
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(spriteImage,...crop,x,y,w,h);
}
function generatedHead(ctx,a){
  const face=document.createElement('canvas');face.width=66;face.height=78;
  const fc=face.getContext('2d',{willReadFrequently:true});
  artwork(fc,'heads',a.gender*2+a.face,0,0,66,78);
  const [r,g,b]=a.eyes.slice(1).match(/../g).map(value=>parseInt(value,16));
  const eyes=fc.getImageData(0,32,66,19);
  for(let y=0;y<19;y++)for(let x=0;x<66;x++){
    if(!((x>=15&&x<=30)||(x>=39&&x<=54)))continue;
    const p=(y*66+x)*4,R=eyes.data[p],G=eyes.data[p+1],B=eyes.data[p+2];
    const irises=a.face?R>G+13&&G>B+9&&R<180:B>R+15&&B>G+8;
    if(!irises)continue;
    const scale=.34+Math.max(R,G,B)/240;
    eyes.data[p]=r*scale;eyes.data[p+1]=g*scale;eyes.data[p+2]=b*scale;
  }
  fc.putImageData(eyes,0,32);
  ctx.drawImage(face,21,12);
  const hairs=[[15,4,78,61],[15,3,78,85],[13,1,82,60],[15,4,78,86],[14,3,80,90],[14,0,82,91]];
  artwork(ctx,'hair',a.hair,...hairs[a.hair]);
  const hats=[[20,1,68,38],[31,15,46,32],[22,0,64,42],[30,1,50,34],[16,0,76,40]];
  if(a.hat)artwork(ctx,'items',a.hat-1,...hats[a.hat-1]);
  if(a.glasses)artwork(ctx,'items',a.glasses+4,31,46,46,19);
  if(a.mask)artwork(ctx,'items',a.mask+7,...(a.mask===3?[33,72,42,30]:[30,59,48,23]));
}
function generatedNecklace(ctx,a,x,y,w,h){
  if(!a.necklace)return;
  ctx.save();
  if(a.necklace===2)ctx.filter='hue-rotate(150deg) saturate(1.05)';
  if(a.necklace===3)ctx.filter='grayscale(1) brightness(.65)';
  artwork(ctx,'items',11,x,y,w,a.necklace===3?Math.max(2,Math.round(h*.45)):h);
  ctx.restore();
}

function head({ctx,rect:r,poly:p},a){
  if(spriteReady){generatedHead(ctx,a);return;}
  const [h0,h1,h2,h3]=hairPalettes[a.hair];
  const long=[1,3,4,5].includes(a.hair);
  if(a.hair===5){
    p(ink,[[70,7],[84,5],[94,13],[98,22],[101,60],[97,79],[87,91],[85,83],[88,62],[87,31],[78,25]]);
    p(h1,[[73,8],[85,8],[94,17],[96,30],[98,58],[94,74],[89,82],[91,57],[88,26],[80,21]]);
    p(h2,[[87,13],[92,20],[94,43],[94,55],[91,62],[90,33]]);
  }
  const bottom=long?90:73;
  p(ink,[[17,56],[18,36],[24,20],[35,10],[49,5],[64,5],[78,10],[88,21],[93,37],[94,61],[96,bottom-11],[87,bottom],[73,bottom-2],[57,80],[40,bottom],[24,bottom-4],[16,bottom-13]]);
  p(h0,[[19,55],[21,35],[27,21],[36,13],[50,7],[63,7],[76,12],[85,21],[90,36],[91,57],[93,bottom-10],[86,bottom-3],[73,bottom-5],[57,77],[40,bottom-3],[26,bottom-7],[19,bottom-14]]);
  p(h1,[[23,45],[24,33],[30,22],[42,14],[60,10],[75,15],[84,24],[88,35],[87,47],[77,43],[68,32],[41,37],[32,52],[26,72],[21,bottom-16]]);
  p(h2,[[26,33],[31,24],[41,17],[53,13],[60,13],[52,17],[43,21],[38,27],[31,33]]);
  for(const [x,y,w] of [[30,25,5],[34,22,5],[56,16,7],[67,18,6],[76,21,5],[80,26,4]]){
    r(x,y,w,3,h2);r(x+1,y,w-2,1,h3);
  }

  p(ink,[[28,50],[35,42],[43,35],[61,33],[76,40],[83,51],[83,61],[81,71],[72,80],[61,86],[51,87],[39,81],[31,73],[27,62]]);
  p(skin[1],[[22,49],[30,47],[34,53],[33,65],[27,67],[22,62],[20,55]]);
  p(skin[2],[[23,50],[28,50],[30,55],[29,62],[25,62],[22,57]]);
  p(skin[1],[[79,50],[86,49],[89,53],[88,61],[84,66],[79,63]]);
  p(skin[2],[[82,51],[86,51],[87,55],[86,61],[82,62]]);
  p(skin[1],[[30,53],[36,43],[45,37],[61,35],[74,41],[81,52],[81,62],[78,72],[71,79],[61,84],[52,85],[40,79],[33,71]]);
  p(skin[3],[[32,50],[38,43],[47,38],[61,38],[73,42],[78,48],[79,61],[76,70],[68,78],[60,82],[52,82],[43,78],[35,70],[32,62]]);
  p(skin[4],[[40,45],[49,42],[62,41],[71,44],[72,47],[63,46],[49,47],[40,49]]);
  for(const [x,y] of [[36,65],[72,65]]){
    r(x,y,6,2,skin[2]);r(x+1,y+2,5,1,'#f0a28f');
    r(x+1,y,1,1,'#d48175');r(x+4,y+1,1,1,'#dd857a');
  }

  for(const [x,y] of [[36,53],[62,53]]){
    p(h0,[[x-1,y-5],[x+4,y-7],[x+10,y-7],[x+15,y-5],[x+13,y-4],[x+7,y-5],[x+2,y-4]]);
    p(ink,[[x-2,y+1],[x+1,y-2],[x+5,y-3],[x+11,y-3],[x+15,y-1],[x+17,y+3],[x+15,y+9],[x+11,y+12],[x+4,y+12],[x,y+8]]);
    p('#fff2e3',[[x+1,y+2],[x+5,y],[x+11,y],[x+14,y+2],[x+15,y+6],[x+12,y+10],[x+5,y+10],[x+2,y+8]]);
    r(x+5,y+1,8,8,a.eyes);r(x+6,y+1,6,5,'#252c45');r(x+8,y+3,4,5,'#172137');
    r(x+5,y+7,7,2,a.eyes);r(x+6,y+3,3,3,'#f7fdff');r(x+11,y+7,2,2,'#ceeaff');
    r(x+4,y+10,8,1,'#6c7180');
    if(a.gender){r(x-3,y,3,2,ink);r(x+15,y-1,3,2,ink);}
  }
  r(55,65,3,2,skin[2]);r(56,64,2,2,'#f19480');r(56,66,1,2,skin[1]);
  r(51,74,9,2,a.gender?'#cd686e':'#ab6465');r(53,76,6,1,'#f8958b');r(54,73,4,1,'#e0807d');

  // Bangs and side locks sit above the face and retain the selected silhouette.
  p(h0,[[23,47],[24,33],[32,24],[44,21],[63,19],[78,25],[88,35],[90,54],[86,65],[86,bottom-3],[77,bottom-5],[77,53],[72,43],[67,41],[64,46],[57,47],[56,42],[54,46],[47,46],[44,40],[42,46],[37,47],[31,53],[29,69],[29,bottom-2],[23,bottom-8]]);
  p(h1,[[26,45],[27,34],[34,27],[45,24],[63,21],[76,27],[84,34],[86,48],[82,51],[78,45],[71,41],[65,37],[63,43],[58,44],[58,35],[54,40],[52,43],[48,43],[45,36],[41,43],[34,46],[30,52],[26,54]]);
  p(h2,[[31,33],[37,27],[47,24],[55,24],[53,27],[43,29],[37,33]]);
  p(h2,[[61,23],[70,26],[77,29],[80,34],[76,33],[68,28],[62,27]]);
  for(const [x,y,w,h] of [[31,32,3,4],[39,30,4,5],[48,29,5,4],[62,28,5,4],[74,32,4,4],[82,43,3,8]]){
    r(x,y,w,h,h2);r(x+1,y,w-2,1,h3);
  }
  if(a.hair===2){
    p(h1,[[25,31],[28,19],[35,23],[42,12],[48,21],[55,11],[60,21],[69,16],[76,24],[82,26],[72,29],[40,31]]);
    p(h3,[[38,24],[44,18],[46,23],[44,25]]);
  }
  if(long){
    p(h1,[[24,53],[27,54],[27,72],[30,83],[27,86],[23,78],[22,67]]);
    p(h1,[[83,49],[86,51],[87,69],[86,82],[83,88],[80,86],[82,71]]);
    r(24,61,2,13,h2);r(84,58,2,15,h2);
    if(a.hair===4)for(let i=0;i<6;i++)r(26+i%2*2,67+i*4,6,3,i%2?h2:h3);
  }

  if(a.glasses===1||a.glasses===2){
    for(const [x,y] of [[33,51],[60,51]]){
      const edge=a.glasses===2?4:1;
      p(ink,[[x,y+edge],[x+edge,y],[x+19-edge,y],[x+19,y+edge],[x+19,y+17-edge],[x+19-edge,y+17],[x+edge,y+17],[x,y+17-edge],[x,y+14],[x+2,y+14],[x+edge,y+15],[x+19-edge,y+15],[x+17,y+13],[x+17,y+3],[x+19-edge,y+2],[x+edge,y+2],[x+2,y+3],[x+2,y+14],[x,y+14]]);
      r(x+3,y+3,5,1,'#e7d9bc');
    }
    r(52,55,8,2,ink);
  }
  if(a.glasses===3){
    p(ink,[[32,49],[77,49],[82,53],[80,63],[75,68],[39,68],[34,63]]);
    p('#497a9b',[[35,51],[77,51],[79,54],[77,62],[73,65],[41,65],[36,62]]);
    p('#9ed4e1',[[40,52],[61,52],[56,55],[42,58],[38,57]]);
  }
  if(a.mask){
    const colors=[[],['#627a99','#a8b9d0'],['#374356','#74849c'],['#833b4c','#b96470']][a.mask];
    p(ink,[[31,62],[42,67],[56,68],[71,66],[81,61],[78,75],[70,83],[55,86],[40,81],[33,73]]);
    p(colors[0],[[34,65],[44,69],[56,70],[69,68],[78,65],[76,74],[68,81],[55,83],[42,79],[36,73]]);
    p(colors[1],[[39,70],[54,72],[72,69],[69,74],[55,77],[43,74]]);
    if(a.mask===2)for(const x of [50,55,60])r(x,74,2,5,ink);
    if(a.mask===3)p(colors[0],[[72,77],[78,73],[84,77],[88,88],[81,94],[75,85]]);
  }

  if(a.hat===1){
    p(ink,[[16,37],[20,22],[31,15],[49,11],[69,12],[82,17],[91,29],[96,38],[86,42],[28,44]]);
    p(navy[2],[[20,36],[24,24],[33,18],[50,13],[68,14],[81,20],[88,30],[91,36],[84,39],[29,40]]);
    r(25,34,62,4,navy[0]);r(49,25,12,5,'#e6bb72');
  }
  if(a.hat===2){
    r(26,31,60,5,'#6b3e3c');
    for(const x of [35,62]){
      p(ink,[[x,29],[x+4,25],[x+14,25],[x+19,30],[x+17,40],[x+4,41],[x,37]]);
      r(x+4,28,11,9,'#5d92aa');r(x+6,29,7,2,'#a9dbe3');
    }
  }
  if(a.hat===3)for(const [x,y] of [[22,4],[72,3]]){
    p(ink,[[x,y+22],[x+1,y],[x+8,y+5],[x+20,y+21]]);
    p('#ae6477',[[x+4,y+19],[x+4,y+7],[x+15,y+19]]);
  }
  if(a.hat===4){
    p(ink,[[30,22],[26,7],[40,15],[49,5],[57,15],[67,5],[76,15],[84,7],[80,23],[67,29],[43,28]]);
    p('#c18541',[[32,21],[30,11],[41,18],[49,9],[57,18],[67,9],[75,18],[80,11],[78,22],[66,26],[43,26]]);
    r(43,22,25,2,'#efc36f');r(54,19,5,4,'#a95056');
  }
  if(a.hat===5){
    p(ink,[[17,34],[20,20],[30,12],[43,7],[64,7],[78,12],[88,21],[93,37],[85,42],[27,42]]);
    p('#4b553c',[[20,34],[23,22],[32,15],[45,9],[63,9],[77,15],[85,23],[90,36],[83,39],[29,39]]);
    p('#687651',[[26,23],[36,16],[47,12],[60,12],[73,16],[80,22],[70,19],[55,17],[41,20],[30,27]]);
    r(26,34,59,4,'#74815d');
    for(let i=30;i<84;i+=7)r(i,31,2,7,'#394833');
  }
}

export function paintAvatar(canvas,a,transparent=false){
  canvas.width=canvas.height=108;
  const pen=pixelPen(canvas),{rect:r,poly:p}=pen;
  if(!transparent){
    r(0,0,108,108,a.background);
    p('#03181c22',[[0,79],[37,43],[87,40],[108,63],[108,108],[0,108]]);
    for(const [x,y,n] of [[10,25,2],[14,42,1],[90,13,2],[96,32,1],[8,71,1],[95,60,2]])r(x,y,n,n,'#ffffff31');
  }
  p(ink,[[1,108],[7,97],[23,89],[38,86],[44,79],[69,79],[75,86],[91,89],[103,98],[108,108]]);
  p(white[2],[[4,108],[10,98],[24,92],[40,89],[53,94],[66,94],[74,89],[90,92],[100,98],[105,108]]);
  p(white[1],[[29,91],[43,89],[54,95],[65,95],[74,90],[80,92],[69,104],[55,104],[41,102]]);
  p(skin[1],[[43,77],[68,77],[68,88],[73,91],[63,96],[49,94],[40,89]]);
  p(skin[3],[[46,81],[52,84],[65,87],[68,90],[62,94],[51,92],[43,88]]);
  p(navy[3],[[26,93],[40,91],[55,104],[42,101]]);
  p(navy[3],[[77,92],[87,94],[66,103],[55,104]]);
  if(spriteReady)generatedNecklace(pen.ctx,a,44,87,22,18);
  else if(a.necklace){
    const color=['','#c29252','#78b9c7','#332b42'][a.necklace];
    p(color,[[43,90],[54,95],[61,96],[68,91],[70,92],[62,99],[54,98]]);
    if(a.necklace!==3)r(58,98,4,4,color);
  }
  head(pen,a);
}

export function paintFullCaptain(canvas,a){
  const face=document.createElement('canvas');face.width=face.height=108;head(pixelPen(face),a);
  canvas.width=96;canvas.height=148;
  const {ctx,rect:r,poly:p}=pixelPen(canvas);
  const female=Boolean(a.gender);
  // Legs and shoes first, then the short body and oversized head.
  p(ink,[[28,98],[44,100],[45,120],[42,133],[39,143],[21,143],[20,137],[27,130]]);
  p(ink,[[46,100],[64,98],[63,116],[70,131],[75,139],[75,144],[57,144],[53,136],[47,121]]);
  p(navy[0],[[30,103],[42,104],[42,121],[38,134],[36,138],[24,138],[29,132]]);
  p(navy[0],[[48,103],[62,102],[61,117],[68,133],[72,139],[60,140],[56,134],[51,118]]);
  r(24,137,12,3,'#595568');r(61,138,10,3,'#595568');
  if(female){
    r(29,109,13,6,skin[3]);r(48,109,14,6,skin[2]);
    p(ink,[[25,90],[66,89],[70,105],[73,108],[65,114],[25,113],[22,108]]);
    p(scarlet[1],[[28,91],[64,91],[68,105],[70,108],[64,111],[26,111],[24,107]]);
    for(const x of [28,37,47,57,64])r(x,95,2,14,'#bd8660');
    for(const y of [97,103,108])r(26,y,40,1,'#c47862');
    r(29,92,34,3,scarlet[0]);
  }else{
    p(navy[1],[[26,88],[65,89],[65,104],[60,111],[49,111],[45,105],[42,111],[29,109],[25,101]]);
    r(28,94,35,3,ink);r(44,94,7,3,'#aa8864');
  }
  p(ink,[[27,65],[35,60],[58,60],[68,65],[76,71],[79,80],[72,88],[63,91],[61,94],[31,94],[26,91],[23,100],[17,102],[13,96],[17,83],[22,71]]);
  p(white[2],[[28,67],[36,62],[59,62],[67,67],[74,72],[75,78],[68,83],[63,82],[61,91],[32,92],[29,84],[24,87],[19,82],[23,73]]);
  p(white[1],[[23,77],[25,73],[29,70],[31,79],[29,83],[24,85],[20,82]]);
  p(white[0],[[34,81],[40,83],[55,83],[61,81],[59,90],[35,91]]);
  p(skin[2],[[22,85],[26,87],[22,96],[19,99],[16,97],[18,93]]);
  p(skin[3],[[71,82],[74,79],[76,82],[71,88],[65,90],[60,89],[61,86],[66,85]]);
  p(navy[1],[[31,66],[42,72],[50,72],[62,66],[63,70],[52,77],[43,77],[31,70]]);
  p(scarlet[0],[[37,73],[47,75],[57,72],[61,76],[56,83],[50,80],[53,86],[49,89],[46,82],[42,88],[38,86],[43,80],[37,82],[34,77]]);
  p(scarlet[2],[[38,75],[46,77],[43,79],[37,79]]);
  p(scarlet[2],[[49,77],[56,74],[58,76],[55,80]]);
  r(46,76,5,4,scarlet[1]);
  if(spriteReady)generatedNecklace(ctx,a,44,70,12,10);
  else if(a.necklace){
    const color=['','#c29252','#78b9c7','#332b42'][a.necklace];
    r(44,71,10,2,color);r(48,73,3,3,color);
  }
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(face,0,0,108,96,5,0,82,73);
}
