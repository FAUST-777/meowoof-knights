// 遠古科技的兩件完結道具，以及運河西南方的海中石陣。
(function () {
const { A, D, W, NC } = G, AC = G.AC = {};
const t = (s, p) => G.t(s, p);
const c = { x: -137, z: D.SHOAL.Z1 - 3.5 };
const west = -D.SHOAL.OUT;
const shrineRadius = 9;
const room = { x0: c.x - shrineRadius, x1: west + .3, z0: c.z - shrineRadius, z1: c.z + shrineRadius };
D.SECRET_SCENES.rooms.canalShrine = { room, spawn: [c.x + 5, c.z],
  walkable: (x, z) => Math.hypot(x - c.x, z - c.z) < shrineRadius || (x > c.x && Math.abs(z - c.z) < 1.65) };
D.CANAL_ROOMS.push('canalShrine');

Object.assign(D.QUEST_ITEMS, {
  bearPouch: { n: '白熊娃包', final: true,
    desc: '呼叫七娜米助戰，基礎能力同步主角的 60%。綠色榴彈射程 12 公尺，對直徑 8 公尺內的敵人造成 100% 攻擊傷害，施加骨矛屍暴 30 秒（移速、傷害 -25%）。標記敵人死亡時向 15 公尺內每個敵人發射骨矛，造成主角攻擊的 444%，最多彈射 7 次，每次傷害 +7%。戰鬥中會施放滿級正午的太陽，冷卻 25 秒。',
    lore: '透明的小包包裡坐著一隻白熊。熊肚子裡的按鈕似乎能和遙遠的彼方通信，按一下，七娜米就會收到訊號。' },
  pinkOctopus: { n: '粉紅小章魚吊飾', final: true,
    desc: '呼叫古代 AI 可撈寇。攻速是主角的 127%，紅色刀波射程 10 公尺，可彈射 77 次。每跳傷害增加 77%、暴擊率增加 7 個百分點。戰鬥中會施放滿級寄生子母飛彈，冷卻 10 秒。',
    lore: '外型是粉紅小章魚的掃描器兼發訊器。吊飾的眼睛亮起時，表示訊號已經傳到可撈寇那裡。' },
});
D.QUEST_TRADES.tsmcChip = 'bearPouch';

function art(w, h, draw) {
  const page = A.cv(w, h), ctx = page.getContext('2d');
  draw((color, x, y, bw, bh) => A.px(ctx, x, y, bw, bh, color), ctx);
  return page;
}
G.QUEST_ITEM_ART.bearPouch = art(36, 36, p => {
  p('#283746',11,3,14,4); p('#a8d4dd',13,4,10,2);
  p('#344c5d',5,7,26,25); p('#688d9f',7,9,22,21);
  p('#9bc1ca',8,10,20,18); p('#e0faff',8,10,20,2);
  p('#f8faf3',11,15,4,5); p('#f8faf3',21,15,4,5);
  p('#dddcd7',12,17,12,9); p('#ffffff',13,17,10,7); p('#ffffff',14,24,8,4);
  p('#4d5562',14,20,2,2); p('#4d5562',20,20,2,2); p('#4d5562',17,22,2,1);
  p('#d69477',17,25,2,2); p('#d4f3f8',8,13,2,12); p('#d4f3f8',25,22,2,5);
  p('#e3b874',25,9,4,3);
}).toDataURL();
G.QUEST_ITEM_ART.pinkOctopus = art(36,36,p => {
  p('#704d59',12,3,11,5); p('#eecb90',14,4,7,3); p('#eecb90',17,7,2,5);
  p('#532a52',8,12,20,16); p('#532a52',5,23,26,6); p('#532a52',7,27,4,5); p('#532a52',13,26,4,7);
  p('#532a52',19,26,4,7); p('#532a52',25,27,4,5);
  p('#ed80ae',10,13,16,12); p('#fbb0cf',11,14,10,3); p('#ed80ae',7,23,22,4);
  for (const x of [8,14,20,26]) p('#d55b98',x,25,2,5);
  p('#241c38',12,19,3,4); p('#241c38',21,19,3,4);
  p('#b5eeed',13,19,1,2); p('#b5eeed',22,19,1,2);
  p('#ffb7b8',10,23,3,1); p('#ffb7b8',23,23,3,1);
}).toDataURL();
AC.intercom = art(32,38,p => {
  p('#324957',12,18,8,19); p('#403847',6,7,20,18);
  p('#ac754b',8,9,16,14); p('#1e4d55',10,11,12,7);
  p('#8de6d3',11,14,3,2); p('#e6a876',16,19,4,2); p('#536974',8,35,16,3);
});
AC.grenade = art(13,13,p => {
  p('#203d2a',3,3,7,9); p('#203d2a',2,5,9,5); p('#6ac952',4,4,5,7);
  p('#bdfb83',4,5,2,4); p('#398756',7,6,2,5); p('#ded5a4',6,1,3,3);
});
AC.redWave = art(25,19,p => {
  p('#6d153c',5,1,12,2); p('#6d153c',14,3,6,3); p('#6d153c',18,6,5,7);
  p('#6d153c',14,13,6,3); p('#6d153c',5,16,12,2);
  p('#ea3155',8,2,8,2); p('#ff4057',15,4,5,3); p('#ff4057',19,7,3,5);
  p('#ff4057',15,12,5,3); p('#ea3155',8,15,8,2);
  p('#ffab97',17,5,3,2); p('#ffded2',20,7,2,5); p('#ffab97',17,12,3,2);
  p('#ef4b71',2,4,4,1); p('#ef4b71',3,13,5,1);
});
AC.spear = art(18,7,p => {
  p('#585e74',1,2,12,3); p('#cdd3d8',2,2,11,2);
  p('#f7f7ec',3,2,10,1); p('#fffdf2',12,1,3,5); p('#e4e7e5',15,2,2,3);
});
AC.grant = id => {
  const items = (G.S.qitems ||= {});
  items[id] = 1;
  (G.S.finalEffects ||= {})[id] = true;
  G.game.save();
  G.UI.rewardToast('quest', id);
};

let poses;
const blank = A.cv(60,52);
const image = new Image();
image.onload = () => {
  poses = Array.from({ length: 5 }, (_, i) => art(60,52, (_, ctx) => {
    ctx.drawImage(image, i * 60, 0, 60, 52, 0, 0, 60, 52);
  }));
};
image.src = 'assets/canal-memorial/korako.png';
AC.korakoReady = () => !!poses;
AC.korakoArt = (f, pose) => poses?.[pose === 'attack' ? (f % 2 ? 3 : 4) : pose === 'hurt' ? 2 : pose === 'walk' ? f % 2 : 0] || blank;

const close = () => `<button class="btn" data-close>${t('關閉')}</button>`;
const owned = () => G.QI.owned('pinkOctopus');
function talk() {
  NC.say(t('可撈寇'), AC.korakoArt, owned() ? ['有找到記憶體的線索嗎？吊飾亮起來的時候，我就知道你在找我。'] : [
    '我叫可撈寇，是遠古世界留下的 AI。我的記憶損毀了，想不起以前發生過什麼，也不知道人類為什麼滅亡。',
    '這些遺跡還留著人類的科技。我在找能讓自己想起過去的記憶體。',
    '這個粉紅小章魚吊飾能掃描，也能發訊。如果遇到危險，用它呼叫我，我會來幫你。',
  ], close() + (owned() ? '' : `<button class="btn gold" data-korako-gift>${t('收下粉紅小章魚吊飾')}</button>`));
}
NC.add('korakoShrine', { area: 'canalShrine', n: '可撈寇', x: c.x, z: c.z - 1.8, h: 2.6,
  art: AC.korakoArt, cond: () => AC.korakoReady() && !G.FQ.on('pinkOctopus'), enter: talk });
document.addEventListener('click', e => {
  if (!e.target.closest('[data-korako-gift]') || owned() || G.SC.roomAt(W.pos().x,W.pos().z) !== 'canalShrine') return;
  AC.grant('pinkOctopus');
  G.UI.modal(`<h2>${t('粉紅小章魚吊飾')}</h2><p class="center">${G.UI.qicon('pinkOctopus', 56)}</p><p>${t(D.QUEST_ITEMS.pinkOctopus.lore)}</p><div class="mbtns">${close()}</div>`);
});

function seaTexture() {
  return art(128,128,(p, ctx) => {
    p('#376f83',0,0,128,128);
    for (let i = 0; i < 125; i++) {
      const x = Math.floor(A.hash(i,1,48)*128), y = Math.floor(A.hash(i,2,48)*128);
      const width = 3 + Math.floor(A.hash(i,3,48)*15);
      ctx.globalAlpha = .16 + A.hash(i,4,48)*.19;
      p(i%3 ? '#78b7b8' : '#205471',x,y,width,1+i%2);
      if (x+width>128) p('#78b7b8',0,y,x+width-128,1+i%2);
    }
    ctx.globalAlpha = 1;
  });
}
AC.buildSea = () => W.patch(seaTexture(),0,D.SHOAL.CZ,360,230,[18,11.5],-.05);
AC.buildShrine = () => {
  const floor = art(72,72,(p,ctx) => {
    for (let z = 0; z < 72; z += 2) for (let x = 0; x < 72; x += 2) {
      const r = Math.hypot(x-36,z-36), hash = A.hash(x,z,81);
      if (r < 35 + hash*2) p((r > 29 ? ['#507e7c','#6a9290','#92ae9f'] : ['#82958a','#9ca699','#acb0a2'])[Math.floor(hash*3)],x,z,2,2);
    }
    ctx.strokeStyle = '#536f6d'; ctx.lineWidth = 2;
    for (const r of [12,24]) { ctx.beginPath(); ctx.arc(36,36,r,0,Math.PI*2); ctx.stroke(); }
  });
  const tile = W.patch(floor,c.x,c.z,18,18,null,.018);
  tile.material.transparent = true; tile.material.alphaTest = .5;
  for (let i = 0; i < 8; i++) {
    if (i === 0) continue;
    const a = i*Math.PI/4, x = c.x + Math.cos(a)*6.6, z = c.z + Math.sin(a)*6.6;
    const h = 2.8 + (i%3)*.48;
    W.box(x,0,z,1.55,h,1.25,'#647779',true);
    W.box(x,h,z,1.75,.32,1.42,'#98a699');
    W.box(x+.76,1.2,z,.12,.84,.23,'#72c5bc');
  }
  for (const dz of [-1.8,1.8]) W.box(c.x+5,0,c.z+dz,.95,3.5,.95,'#788782',true);
  W.box(c.x+5,3.2,c.z,1.15,.65,4.65,'#a5aea3');
  NC.build('canalShrine');
};
})();
