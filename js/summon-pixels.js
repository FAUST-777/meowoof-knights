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
A.summon = function (id, frame = 0, variant = 0) {
  const shape = id === 'skarmy' ? (variant % 2 ? 'skdog' : 'skcat') : id;
  const f = frame % 2, key = shape + '/' + f;
  if (cache[key]) return cache[key];
  const [w,h,draw] = sprites[shape];
  const c = A.cv(w,h), g = c.getContext('2d');
  draw((x,y,width,height,color) => A.px(g,x,y,width,height,color),f);
  A.outline(c,ink);
  return (cache[key] = c);
};
})();
