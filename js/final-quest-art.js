// 任務道具與小飛龍的像素美術。
(function () {
function canvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}
function paint(c) {
  const x = c.getContext('2d');
  return {
    box(color, ...rect) { x.fillStyle = color; x.fillRect(...rect); },
    shape(color, points) {
      x.fillStyle = color;
      x.beginPath();
      points.forEach(([a,b], i) => i ? x.lineTo(a,b) : x.moveTo(a,b));
      x.closePath();
      x.fill();
    }
  };
}
const flute = canvas(36);
{
  const {box, shape} = paint(flute);
  shape('#222131', [[5,8],[12,3],[21,3],[28,7],[31,15],[28,20],[25,18],[27,12],[23,8],[13,7],[8,11],[8,19],[13,23],[10,27],[5,24],[3,16]]);
  shape('#c5a873', [[5,10],[13,4],[21,4],[27,8],[29,14],[28,16],[26,11],[22,7],[12,6],[7,11],[7,19],[10,22],[9,24],[5,20]]);
  shape('#1e202d', [[5,27],[9,23],[24,10],[29,10],[33,15],[33,19],[14,34],[9,34],[5,30]]);
  shape('#687387', [[7,28],[25,12],[29,12],[31,15],[30,19],[13,32],[9,32]]);
  shape('#b4c2ca', [[8,27],[25,12],[28,12],[29,14],[11,30]]);
  shape('#b78850', [[24,12],[27,10],[32,14],[33,17],[30,20],[28,16]]);
  box('#ffe0a1', 28, 12, 2, 2);
  for (const [a,b] of [[13,26],[17,23],[21,20],[25,17]]) box('#202338',a,b,2,2);
  box('#f26b72',29,15,2,2);
}
const jacket = canvas(36);
{
  const {box, shape} = paint(jacket);
  shape('#36232b', [[3,12],[6,7],[12,5],[14,3],[22,3],[24,5],[30,7],[33,12],[35,26],[28,29],[26,25],[26,33],[10,33],[10,25],[8,29],[1,26]]);
  shape('#a52639', [[4,12],[7,8],[13,6],[17,8],[19,8],[23,6],[29,8],[32,13],[33,25],[29,27],[25,19],[25,31],[11,31],[11,19],[7,27],[3,25]]);
  shape('#e74d4d', [[5,12],[8,9],[13,7],[17,10],[17,29],[12,29],[12,13],[7,22],[4,22]]);
  shape('#c93444', [[19,10],[23,7],[29,9],[31,13],[32,22],[29,22],[25,13],[24,29],[19,29]]);
  shape('#ede0cb', [[13,6],[15,4],[21,4],[23,6],[21,10],[18,8],[15,10]]);
  box('#eed7a6',17,10,2,18);
  box('#f4ead8',12,14,4,3);
  box('#eba453',13,14,2,2);
  box('#742232',12,30,12,2);
}
Object.assign(G.QUEST_ITEM_ART, { dragonFlute: flute.toDataURL(), redJacket: jacket.toDataURL() });
const dragon = ['flightUp','flightDown','attack','hurt'].map((pose, frame) => {
  const c = canvas(36), {box,shape} = paint(c);
  const hurt = pose === 'hurt', attack = pose === 'attack', wing = frame === 1 ? 13 : 3;
  const ink = '#1e1929', wingShade = hurt ? '#a95e71' : '#63537d';
  shape(ink, [[2,20],[7,23],[13,18],[12,14],[6,wing+2],[13,wing],[20,wing+4],[25,13],[28,10],[29,6],[31,10],[33,8],[33,14],[35,16],[35,21],[30,23],[26,27],[21,29],[15,27],[11,26],[7,27],[2,24]]);
  shape(wingShade, [[8,wing+2],[13,wing+2],[18,wing+5],[23,14],[19,18],[15,15]]);
  shape('#3e344e', [[3,23],[8,24],[15,20],[19,16],[24,15],[29,12],[33,16],[34,18],[30,22],[25,25],[21,27],[16,25],[12,24],[8,26]]);
  shape(hurt ? '#ba788d' : '#756481', [[18,23],[25,19],[32,19],[30,22],[25,25],[21,27],[16,25]]);
  box('#ad9f9b',29,9,1,3);
  box('#ffc373',30,15,3,2);
  box('#932e31',31,16,1,1);
  box(ink,30,19,5,1);
  if (attack) {
    box(ink,29,18,6,4);
    box('#ff9b52',32,19,3,2);
    box('#fff0b0',34,19,2,1);
  }
  if (hurt) {
    box('#ffd5a0',4,11,3,2);
    box('#f27b70',7,8,2,2);
    box('#f27b70',2,14,2,2);
  }
  return c;
});
const flame = Array.from({length:3}, (_, frame) => {
  const c = canvas(24), {box,shape} = paint(c);
  shape('#ae3643', [[2,10],[8,11],[5,6+frame],[12,9],[16,6],[21,9],[23,12],[21,16],[17,18],[12,16],[5,17],[8,14],[2,14]]);
  shape('#f36d3c', [[6,12],[13,12],[10,9],[16,9],[20,10],[22,12],[20,15],[15,16],[9,14]]);
  shape('#ffbb59', [[11,12],[16,10],[20,11],[21,13],[18,15],[14,14]]);
  box('#fff2b9',17,11,3,3);
  box('#fd8047',2+frame,7+(frame%2)*9,2,2);
  return c;
});
G.FQ.dragonArt = (frame, pose) => dragon[pose === 'attack' ? 2 : pose === 'hurt' ? 3 : frame % 2];
G.FQ.flameArt = frame => flame[frame % flame.length];
})();
