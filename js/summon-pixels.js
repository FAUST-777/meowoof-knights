// Small pixel silhouettes, shared by player summons and boss reinforcements.
(function () {
const A = G.A, cache = {};
const ink = '#232036', bone = '#fff0c9', shade = '#c9ae89', ivory = '#fff9e2';
const sprites = {
  bat: [20, 13, (p,f) => {
    const y = f ? 1 : 4;
    for (const x of [1, 13]) {
      p(x,y,6,3,'#ad69c9'); p(x+1,y+2,5,3,'#794ca0');
      p(x+2,y+4,1,2,'#794ca0'); p(x+4,y+4,1,2,'#b27acf');
    }
    p(7,4,6,7,'#503662'); p(7,2,2,3,'#8354a3'); p(11,2,2,3,'#8354a3');
    p(8,5,4,1,'#a276bb'); p(8,7,1,1,'#ffc4d1'); p(11,7,1,1,'#ffc4d1');
    p(9,9,2,1,'#f2d3dc');
  }],
  bear: [29, 26, (p, f, active) => {
    const fur = '#48445b', shadow = '#343044', edge = '#777086', muzzle = '#8c6e76';
    const tuft = '#eee1cf', tuftShade = '#b7a6aa', red = '#f35b69';
    const lift = f && !active ? 1 : 0;
    const reach = active ? 2 : 0;

    // Blocky chest and staggered paws give the bear a heavy stance.
    p(6,11-lift,14,10,shadow); p(8,11-lift,11,7,fur);
    p(5,13-lift,5,6,fur); p(6,13-lift,3,2,edge);
    p(8+f,19,5,4,shadow); p(8+f,22,5,2,fur);
    p(16-f,18,5,5,fur); p(17-f,22,5,2,shadow);
    p(10+f,23,2,1,tuftShade); p(19-f,23,2,1,tuftShade);
    p(11,14-lift,2,2,tuftShade); p(13,16-lift,2,2,tuft);
    p(15,17-lift,2,1,tuft); p(16,15-lift,2,2,tuft);
    p(18,13-lift,2,2,tuftShade);

    // Rounded ears and a projecting snout keep the silhouette distinct from the wolf.
    const x = reach, y = -lift;
    p(8+x,3+y,5,5,fur); p(9+x,2+y,3,2,edge); p(10+x,4+y,2,2,'#9b747e');
    p(18+x,3+y,4,5,shadow); p(19+x,4+y,2,2,edge);
    p(8+x,7+y,15,6,fur); p(10+x,5+y,10,3,fur); p(11+x,5+y,7,1,edge);
    p(8+x,10+y,5,3,shadow); p(12+x,7+y,5,1,edge); p(18+x,7+y,4,1,shadow);
    p(14+x,8+y,2,2,red); p(20+x,8+y,2,2,red);
    p(15+x,8+y,1,1,'#ffac99');
    p(15+x,10+y,9,3,muzzle); p(21+x,10+y,4,2,ink); p(22+x,10+y,1,1,edge);
    p(15+x,12+y,8,2,shadow); p(17+x,13+y,5,1,muzzle);
    if (active) {
      p(18+x,12+y,6,2,ink); p(21+x,12+y,1,1,tuft);
      p(19,15,6,4,fur); p(23,14,4,3,edge);
      p(25,14,2,1,tuft); p(26,16,1,1,tuft); p(24,17,2,1,tuftShade);
    } else {
      p(19,15-lift,4,5,fur); p(20,16-lift,2,2,edge); p(20,19-lift,2,1,tuftShade);
    }
  }],
  wolf: [23, 16, (p,f) => {
    p(1,5,4,3,'#bec9d4'); p(3,6,6,4,'#687f9b'); p(5,7,13,5,'#879ab3');
    p(6,7,8,2,'#a8bbcc'); p(6,10,9,2,'#586c85');
    p(14,3,5,8,'#a8bbcc'); p(14,1,2,4,'#879ab3'); p(18,2,2,4,'#879ab3');
    p(16,4,3,1,'#d9e1e3'); p(17,6,2,1,'#ffd87e');
    p(18,8,4,3,'#e8e9dc'); p(21,8,1,1,ink); p(14,9,4,3,'#d1dbe0');
    p(6+f,11,3,3,'#687f9b'); p(15-f,11,3,3,'#879ab3');
  }],
  skcat: [16, 18, (p,f) => {
    p(3,2,3,4,bone); p(10,2,3,4,bone); p(4,3,1,2,shade); p(11,3,1,2,shade);
    p(2,5,12,5,bone); p(3,9,10,2,shade); p(5,10,6,2,bone);
    p(4,5,7,1,ivory); p(4,7,3,2,ink); p(9,7,3,2,ink);
    p(7,9,2,1,'#866358'); p(6,11,4,1,'#a77e62');
    p(5,12,6,3,shade); p(6,12,4,1,ivory); p(5+f,14,3,2,bone); p(10-f,14,2,2,bone);
    p(2,13,3,2,shade); p(1,11,2,3,bone);
  }],
  skdog: [24, 18, (p,f) => {
    p(1,5,2,2,bone); p(2,6,4,2,shade); p(5,6,12,2,bone);
    p(5,6,9,1,ivory); p(14,3,6,8,bone); p(15,3,4,1,ivory);
    p(14,4,2,6,shade); p(17,5,2,2,ink); p(19,7,4,2,bone); p(22,7,1,1,ink);
    p(18,9,4,1,'#866358'); p(19,10,2,1,shade);
    for (const x of [7, 10, 13]) { p(x,8,2,3,shade); p(x,8,1,2,bone); }
    p(6,11,8,1,shade); p(5+f,9,3,7,bone); p(15-f,10,3,6,bone);
    p(5+f,13,1,2,shade); p(15-f,13,1,2,shade);
  }],
  skmage: [19, 25, (p,f) => {
    const y = f ? -1 : 0;
    p(3,4+y,10,9,'#6b4da1'); p(4,2+y,3,4,'#9a68c2'); p(9,2+y,3,4,'#9a68c2');
    p(5,6+y,7,5,bone); p(6,6+y,4,1,ivory); p(6,8+y,2,1,'#8d4cc1'); p(10,8+y,1,1,'#8d4cc1');
    p(6,11+y,5,2,'#b27ed3'); p(4,13+y,9,6,'#634799'); p(2,18+y,12,2,'#7852af');
    p(4,18+y,8,1,'#f1c27e'); p(7,13+y,2,4,'#e4ac62'); p(10,14+y,2,4,'#a073c9');
    p(15,7+y,1,12,'#a57e6d'); p(14,4+y,3,4,'#c987ee'); p(15,4+y,1,2,'#fff0ff');
    p(5+f,22,7,1,'#bf91e9'); p(7+f,23,3,1,'#edd0fa');
  }],
  golem: [22, 23, (p,f) => {
    p(7,2,8,5,'#a9a5bc'); p(7,2,7,1,'#c8c2d7'); p(8,4,2,1,'#c4f093'); p(12,4,2,1,'#c4f093');
    p(5,7,12,9,'#817d95'); p(6,7,10,2,'#b5adc4'); p(7,14,7,2,'#5c596f');
    p(2,8+f,5,8,'#9995ad'); p(15,8-f,5,8,'#9995ad');
    p(2,8+f,4,2,'#c0b9ce'); p(16,8-f,4,2,'#c0b9ce');
    p(3,13+f,3,1,'#666176'); p(16,13-f,3,1,'#666176');
    p(5+f,15,5,6,'#827f90'); p(12-f,15,5,6,'#9995ad');
    p(6+f,19,3,1,'#b5adc4'); p(13-f,19,3,1,'#b5adc4');
    p(9,10,1,3,'#a8df80'); p(10,12,3,1,'#a8df80'); p(12,13,1,2,'#a8df80'); p(9,10,1,1,'#ddf3ab');
  }],
  pdrone: [25, 17, (p,f,active) => {
    const y = f ? 1 : 0, amber = '#d68a5e', pale = '#ffe9be', shade = '#a68a95', steel = '#655e7c';
    p(4,6+y,16,3,steel); p(2,5+y,5,4,shade); p(18,4+y,5,4,shade);
    p(2,5+y,4,1,amber); p(19,4+y,4,1,amber);
    p(1,3+y,6,1,f ? '#a9dbdd' : '#d7eddf'); p(18,2+y,6,1,f ? '#a9dbdd' : '#d7eddf');
    p(7,5+y,10,7,amber); p(9,4+y,6,2,pale); p(8,6+y,8,3,pale);
    p(8,9+y,7,2,shade); p(9,7+y,3,1,'#fff8db'); p(7,9+y,1,1,'#996071');
    p(14,6+y,5,5,steel); p(15,7+y,3,3,ink); p(16,7+y,2,2,'#75dce7');
    p(9,12+y,5,1,steel); p(10,13+y,3,1,'#65bacb'); p(11,14,1,1,'#c6f4f0');
    if (active) { p(19,8+y,2,2,'#83e9ec'); p(21,7+y,2,3,'#f7fff1'); }
  }],
  pspider: [25, 19, (p,f,active) => {
    const step = f ? 1 : -1, shell = '#a33548', light = '#e46865', joint = '#582e42', ochre = '#d6ac52';
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 3, s = i % 2 ? step : -step;
      p(x+1,11,3,2,'#77384e'); p(x+2+s,13,2,3,joint);
      p(x-2+s,12,4,2,shell); p(x-3+s,14,2,3,light); p(x-4+s,16,3,1,joint);
    }
    p(4,8,14,5,shell); p(6,7,9,2,light); p(5,10,10,1,'#c14c56');
    p(7,11,9,2,joint); p(8,11,2,1,'#e08873');
    p(15,9,6,4,'#bd4854'); p(19,10,4,3,ochre); p(20,10,2,1,active ? '#fff4b3' : '#ed895b');
    p(8,5,11,3,joint); p(8,3,10,2,'#83839b'); p(9,3,7,1,'#bab7c8');
    p(10,2,3,2,'#e88a74'); p(14,2,3,2,'#d3766b'); p(18,4,3,2,ochre); p(19,4,1,1,'#ffe699');
    if (active) { p(21,4,2,2,'#ffc474'); p(23,4,1,1,'#fff5c7'); }
  }],
  medic: [25, 19, (p,f,active) => {
    const y = f ? 1 : 0, ivory = '#fff0d5', pearl = '#fff9e7', teal = '#629691', mint = '#afe0c5', coral = '#d7727c';
    p(3,6+y,18,3,teal); p(2,5+y,5,4,mint); p(18,4+y,5,4,mint);
    p(2,5+y,4,1,ivory); p(19,4+y,4,1,ivory);
    p(1,3+y,6,1,f ? mint : pearl); p(18,2+y,6,1,f ? mint : pearl);
    p(7,5+y,11,8,ivory); p(9,4+y,7,2,pearl); p(7,11+y,10,2,teal);
    p(6,8+y,2,4,teal); p(17,8+y,3,4,'#83959a'); p(18,9+y,1,2,mint);
    p(11,6+y,2,5,coral); p(9,8+y,6,1,coral); p(11,6+y,1,1,'#ffb7aa');
    p(10,13+y,4,1,mint); p(11,14+y,2,1,active ? '#f0ffe3' : '#8edab8');
    if (active) { p(10,15+y,4,1,mint); p(11,16+y,2,1,pearl); }
  }],
  skeleton: [16,20,(p,f) => {
    p(4,2,8,6,bone);p(5,4,2,2,ink);p(9,4,2,2,ink);p(6,8,4,2,shade);
    p(5,2,5,1,ivory);p(4,6,2,2,shade);p(10,6,2,2,shade);p(8,8,1,1,ink);
    p(4,10,8,2,bone);p(7,11,2,5,shade);p(5,13,6,1,bone);p(5+f,15,2,3,bone);p(9-f,15,2,3,bone); p(6,11,1,2,ivory); p(9,11,1,2,ivory); p(6,9,1,1,ivory); p(9,9,1,1,ivory);p(4,11,3,1,shade);p(10,11,2,1,shade);p(7,3,2,1,ivory);
  }],
};
const humanoid = (head, clothes, eyes, detail) => [16,19,(p,f) => {
  p(4,2,8,7,head);p(5,5,2,1,eyes);p(9,5,2,1,eyes);p(6,7,4,1,ink);
  p(4,9,8,6,clothes);p(2,9+f,2,5,head);p(12,9-f,2,5,head);
  p(4+f,14,3,3,clothes);p(9-f,14,3,3,clothes);
  p(5,3,5,1,A.shade(head,.3)); p(4,7,2,2,A.shade(head,-.24));
  p(5,10,4,1,A.shade(clothes,.28)); p(5,13,6,1,A.shade(clothes,-.25));
  p(3,11+f,1,2,A.shade(head,-.3)); p(10,11,1,2,A.shade(clothes,.35));
  detail(p);
}];
const round = (body, light, flight = false) => [17,15,(p,f) => {
  const y=flight?3-f:5-f;
  p(3,y,10,7,body);p(5,y-2,6,2,light);p(2,y+3,12,4,body);
  p(4,y+1,3,2,light);p(8,y+2,1,1,ink);p(11,y+2,1,1,ink);
  p(9,y+4,2,1,ink);
  p(5,y+1,4,1,A.shade(light,.25)); p(11,y+4,2,1,A.shade(body,-.2));p(4,y+5,8,2,A.shade(body,-.24));p(6,y-1,3,1,A.shade(light,.32));
  p(4,y+4,1,1,light); p(12,y+5,1,1,A.shade(body,-.34));
  if(flight){p(3,y+7,3,2,body);p(8+f,y+7,4,1,light);}
}];
const crawler = (body, eyes, mech = false) => [21,15,(p,f) => {
  p(3,5,12,6,body);p(13,4,5,6,body);p(16,6,1,1,eyes);
  for(let x=4;x<=14;x+=3)p(x+(f?1:0),10,2,3,body);
  p(17,8,2,2,mech?'#c7cfda':eyes);p(6,4,2,2,eyes);
  p(5,6,7,1,A.shade(body,.35));p(4,9,8,2,A.shade(body,-.23));
  p(8,7,1,2,A.shade(body,.24)); p(11,7,1,2,A.shade(body,.24));
  p(8,8,2,1,A.shade(body,.48));
  if(mech){p(9,7,2,2,eyes);p(12,6,1,2,'#a9a6c5');}
}];
Object.assign(sprites, {
  slime:round('#68a55d','#b2e0a5'), ghost:round('#a189c0','#e0d0eb',true),
  magma:round('#ce6843','#ffc373'), drone:round('#7184ab','#bbeafb',true),
  zombie:humanoid('#829c79','#5c536a','#eab08a',p=>{p(8,3,1,2,'#5b6d62');p(9,11,2,2,'#a394a6');p(6,8,2,1,'#a6b99a');}),
  goblin:humanoid('#92a559','#957657','#f0d582',p=>{p(2,4,3,2,'#92a559');p(11,4,3,2,'#92a559');p(7,13,2,1,'#dfb470');p(2,4,1,1,'#c1c88b');}),
  imp:humanoid('#c66663','#58406a','#ffcd87',p=>{p(4,1,2,2,'#f2a17e');p(10,1,2,2,'#f2a17e');p(7,11,2,2,'#dd8574');p(7,12,1,1,'#ffb57f');}),
  robot:humanoid('#a3a9ba','#647594','#9ff2e6',p=>{p(7,1,2,2,'#a3a9ba');p(7,11,2,2,'#9ff2e6');p(5,3,6,1,'#e4ebef');p(7,10,1,1,'#bed2df');}),
  antlion:crawler('#b29167','#ffe3a2'), rspider:crawler('#73678e','#f39bb7',true),
});
const actionSprites = new Set(['bear','pdrone','pspider','medic']);
A.summon = function (id, frame = 0, variant = 0, pose) {
  const shape = id === 'skarmy' ? (variant % 2 ? 'skdog' : 'skcat') : id;
  const f = frame % 2, active = pose === 'attack' && actionSprites.has(shape);
  const key = shape + '/' + f + '/' + active;
  if (cache[key]) return cache[key];
  const sprite = sprites[shape];
  if (!sprite) return A.mob(shape, f); // 地牢手下可使用區域怪物的貼圖。
  const [w,h,draw] = sprite;
  const c = A.cv(w,h), g = c.getContext('2d');
  draw((x,y,width,height,color) => A.px(g,x,y,width,height,color), f, active);
  A.outline(c,ink);
  return (cache[key] = c);
};
})();
