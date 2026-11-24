// Small pixel silhouettes, shared by player summons and boss reinforcements.
(function () {
const A = G.A, cache = {};
const ink = '#232036', bone = '#fff0c9', shade = '#c9ae89', ivory = '#fff9e2';
const sprites = {
  bat: [20, 13, (p,f) => {
    p(1,f?2:5,6,5,'#814da5'); p(13,f?2:5,6,5,'#814da5');
    p(3,5,5,3,'#ad78ca'); p(12,5,5,3,'#ad78ca');
    p(7,4,6,7,'#4b315f'); p(7,2,2,3,'#4b315f'); p(11,2,2,3,'#4b315f');
    const wing = f ? 2 : 5;
    p(2,wing,4,1,'#ba8bce'); p(14,wing,4,1,'#ba8bce');
    p(3,wing+2,1,2,'#563564'); p(16,wing+2,1,2,'#563564');
    p(8,5,4,1,'#9068a3'); p(9,8,2,1,ink);
    p(8,6,1,1,'#ffbec8'); p(11,6,1,1,'#ffbec8'); p(8,9,1,1,'#e7c0da'); p(11,9,1,1,'#e7c0da');
  }],
  wolf: [23, 16, (p,f) => {
    p(4,7,13,5,'#879ab3'); p(2,5,4,3,'#a8bbcc'); p(14,4,6,7,'#a8bbcc');
    p(14,2,2,4,'#687f9b'); p(18,2,2,4,'#879ab3');
    p(18,8,4,3,'#e8e9dc'); p(21,8,1,1,ink); p(17,6,1,1,'#ffd87e');
    p(6+f,11,3,3,'#687f9b'); p(15-f,11,3,3,'#879ab3');
    p(5,7,8,1,'#bec9d4'); p(5,10,7,2,'#687f9b'); p(15,8,3,3,'#c5cbcb');
    p(15,3,1,2,'#d4b3b7'); p(19,3,1,2,'#d4b3b7'); p(18,10,3,1,'#a7acae'); p(16,5,3,1,'#d9e1e3'); p(7,9,3,1,'#9cafc2');
  }],
  skcat: [16, 18, (p,f) => {
    p(3,3,10,8,bone); p(3,1,3,3,bone); p(10,1,3,3,bone);
    p(5,6,2,2,ink); p(10,6,2,2,ink); p(8,9,2,1,shade);
    p(5,10,7,5,bone); p(6,12,4,1,shade); p(2,12,3,2,shade); p(1,10,2,3,bone);
    p(5+f,14,2,2,bone); p(10-f,14,2,2,shade);
    p(4,2,1,2,shade); p(11,2,1,2,shade); p(5,4,6,1,ivory);
    p(3,8,2,2,shade); p(11,8,2,2,shade); p(7,10,3,1,'#a77e62');
    p(6,13,1,1,ivory); p(9,13,1,1,ivory); p(3,7,1,1,'#ecd7ae'); p(8,8,1,1,'#8c655a'); p(9,10,1,1,ivory);
  }],
  skdog: [24, 18, (p,f) => {
    p(5,7,11,2,bone); p(1,5,3,2,bone); p(3,6,3,2,shade);
    p(14,4,6,7,bone); p(19,7,4,3,bone); p(20,10,2,1,shade);
    p(14,5,2,6,shade); p(18,6,2,2,ink); p(22,7,1,1,ink);
    for(let x=7;x<=13;x+=3)p(x,8,2,4,shade);
    p(5+f,9,3,7,bone); p(15-f,10,3,6,bone);
    p(6,7,7,1,ivory); p(15,4,4,1,ivory); p(19,9,3,1,'#9c755d');
    p(5+f,13,1,2,shade); p(15-f,13,1,2,shade); p(7+f,15,1,1,ivory); p(17,5,1,1,ivory); p(21,9,1,1,ivory); p(11,9,1,2,'#e3c9a1');
  }],
  skmage: [19, 25, (p,f) => {
    const y=f?1:0;
    p(3,4-y,10,8,'#7957aa'); p(5,2-y,6,3,'#7957aa');
    p(5,6-y,7,5,bone); p(5,5-y,2,2,bone); p(10,5-y,2,2,bone);
    p(6,8-y,1,1,'#a04ddc'); p(10,8-y,1,1,'#a04ddc');
    p(4,11-y,9,7,'#59428a'); p(3,17-y,11,3,'#7957aa'); p(7,12-y,2,6,'#e8b565');
    p(15,7-y,1,12,'#b59275'); p(14,4-y,3,4,'#dba2ff'); p(15,4-y,1,2,'#fff0ff');
    p(4,4-y,2,1,'#c298d8'); p(6,6-y,4,1,ivory); p(8,10-y,2,1,shade);
    p(10,12-y,2,5,'#7e60b9'); p(5,16-y,1,3,'#a476c0'); p(4,18-y,9,1,'#ce9e6f');
    p(5+f,22,7,1,'#bf91e9'); p(7+f,23,3,1,'#e2b4fa'); p(7,14-y,1,1,'#fff0bd'); p(11,16-y,1,1,'#b58ada'); p(16,6-y,1,1,'#eaccff');
  }],
  golem: [22, 23, (p,f) => {
    p(7,2,8,5,'#9d9bb2'); p(8,4,2,1,'#a8df80'); p(12,4,2,1,'#a8df80');
    p(6,7,10,9,'#817d95'); p(7,7,8,2,'#b5adc4');
    p(2,8+f,5,8,'#9d9bb2'); p(15,8-f,5,8,'#9d9bb2');
    p(5+f,15,5,6,'#827f90'); p(12-f,15,5,6,'#9d9bb2');
    p(10,10,2,4,'#a8df80');
    p(7,2,7,1,'#c2c1d1'); p(2,10+f,4,1,'#c2c1d1'); p(16,14-f,4,1,'#5c596f');
    p(7,14,6,2,'#5c596f'); p(6+f,19,3,1,'#b5adc4'); p(10,11,1,2,'#e3f3a2'); p(5,12+f,2,1,'#726b83'); p(13,8,1,2,'#726b83'); p(12,18,3,1,'#b5adc4');
  }],
  skeleton: [16,20,(p,f) => {
    p(4,2,8,6,bone);p(5,4,2,2,ink);p(9,4,2,2,ink);p(6,8,4,2,shade);
    p(5,2,5,1,ivory);p(4,6,2,2,shade);p(10,6,2,2,shade);p(8,8,1,1,ink);
    p(4,10,8,2,bone);p(7,11,2,5,shade);p(5,13,6,1,bone);p(5+f,15,2,3,bone);p(9-f,15,2,3,bone); p(6,11,1,2,ivory); p(9,11,1,2,ivory); p(6,9,1,1,ivory); p(9,9,1,1,ivory);
  }],
};
const humanoid = (head, clothes, eyes, detail) => [16,19,(p,f) => {
  p(4,2,8,7,head);p(5,5,2,1,eyes);p(9,5,2,1,eyes);p(6,7,4,1,ink);
  p(4,9,8,6,clothes);p(2,9+f,2,5,head);p(12,9-f,2,5,head);
  p(4+f,14,3,3,clothes);p(9-f,14,3,3,clothes);
  p(5,3,5,1,A.shade(head,.3)); p(4,7,2,2,A.shade(head,-.24));
  p(5,10,4,1,A.shade(clothes,.28)); p(5,13,6,1,A.shade(clothes,-.25));
  detail(p);
}];
const round = (body, light, flight = false) => [17,15,(p,f) => {
  const y=flight?3-f:5-f;
  p(3,y,10,7,body);p(5,y-2,6,2,light);p(2,y+3,12,4,body);
  p(4,y+1,3,2,light);p(8,y+2,1,1,ink);p(11,y+2,1,1,ink);
  p(9,y+4,2,1,ink);p(4,y+5,8,2,A.shade(body,-.24));p(6,y-1,3,1,A.shade(light,.32));
  p(4,y+4,1,1,light); p(12,y+5,1,1,A.shade(body,-.34));
  if(flight){p(3,y+7,3,2,body);p(8+f,y+7,4,1,light);}
}];
const crawler = (body, eyes, mech = false) => [21,15,(p,f) => {
  p(3,5,12,6,body);p(13,4,5,6,body);p(16,6,1,1,eyes);
  for(let x=4;x<=14;x+=3)p(x+(f?1:0),10,2,3,body);
  p(17,8,2,2,mech?'#c7cfda':eyes);p(6,4,2,2,eyes);
  p(5,6,7,1,A.shade(body,.35));p(4,9,8,2,A.shade(body,-.23));
  p(8,7,1,2,A.shade(body,.24)); p(11,7,1,2,A.shade(body,.24));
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
