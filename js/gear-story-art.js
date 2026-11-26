// 已確認的裝備像素稿，取得途徑留待劇情配置。
window.G = window.G || {};
(function () {
const { A } = G, p = A.px;
function polygon(g, color, points) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(...points[0]);
  for (const point of points.slice(1)) g.lineTo(...point);
  g.closePath();
  g.fill();
}

function f91Sprite() {
  const lance = A.cv(56, 22), l = lance.getContext('2d');
    p(l,0,10,23,3,'#373945');p(l,2,10,20,1,'#a1a3a8');
    p(l,1,9,3,5,'#777985');p(l,1,9,2,1,'#b4b9bd');
    polygon(l, '#252830',[[23,6],[33,7],[55,11],[34,15],[23,16]]);
    polygon(l, '#3b4359',[[24,7],[35,8],[55,11],[34,14],[24,15]]);
    p(l,34,10,7,1,'#a3afc4');p(l,41,11,13,1,'#bdc6d3');
    l.save(); l.translate(46, 0); l.scale(-1, 1);
    // 傘形護盤與金刺朝向握柄。
    polygon(l, '#292932',[[14,10],[17,8],[20,6],[23,3],[26,2],[28,4],[28,17],[26,20],[23,19],[20,16],[17,14],[14,12]]);
    polygon(l, '#555b70',[[15,11],[20,8],[24,4],[26,3],[26,18],[24,17],[20,14]]);
    polygon(l, '#69758f',[[17,10],[22,7],[25,4],[25,8],[21,10]]);
    polygon(l, '#393b50',[[16,12],[23,12],[26,15],[25,18],[21,15]]);
    for(const [x,y,h] of [[24,4,3],[26,7,3],[26,11,3],[25,15,3]]){
      polygon(l, '#744c32',[[x-1,y-1],[x+2,y-1],[x+6,y+1],[x+2,y+h],[x-1,y+h]]);
      polygon(l, '#c6994d',[[x,y],[x+2,y],[x+5,y+1],[x+2,y+h-1],[x,y+h-1]]);
      p(l,x,y,2,1,'#ffe09a');
    }
    p(l,17,10,2,2,'#adb1bb');
    l.restore();
  return lance;
}

function blackDragonSprite() {
  const shield = A.cv(28, 32), sh = shield.getContext('2d');
    polygon(sh, '#28232e',[[2,3],[13,1],[25,3],[24,17],[21,24],[14,30],[7,25],[3,17]]);
    polygon(sh, '#bb8e46',[[4,4],[13,2],[24,4],[23,17],[20,23],[14,28],[8,23],[5,16]]);
    polygon(sh, '#373040',[[6,6],[13,4],[22,6],[21,16],[18,23],[14,26],[9,22],[7,16]]);
    polygon(sh, '#47485b',[[7,8],[13,6],[19,7],[13,14],[13,23],[9,21]]);
    polygon(sh, '#9992a0',[[10,9],[10,5],[14,9],[17,9],[20,6],[20,11],[17,13],[18,16],[15,18],[12,17],[11,14],[8,12]]);
    polygon(sh, '#4d4658',[[12,10],[16,10],[17,13],[16,16],[14,17],[12,14]]);
    p(sh,11,11,2,1,'#ff625c');p(sh,16,11,2,1,'#ff625c');
    p(sh,9,3,6,1,'#f0cb78');p(sh,4,5,1,10,'#e7bb67');p(sh,23,5,1,8,'#ddae57');
    p(sh,13,18,4,2,'#252333');p(sh,13,20,2,3,'#777080');
    for(const [x,y] of [[5,5],[21,5],[7,19],[20,19],[14,26]])p(sh,x,y,1,1,'#d1b589');
  return shield;
}

let lance, shield;
A.registerGearArt('lance', { f91: () => lance ||= f91Sprite() });
A.registerGearArt('shield', { blackdragon: () => shield ||= blackDragonSprite() });
})();
