// 第 21 輪：小地圖（G.MM）— 看整張地圖；可以點「自己的家」「浪浪動物之家」直接傳送回去
window.G = window.G || {};
(function () {
const D = G.D, t = (s, p) => G.t(s, p), MM = G.MM = {};
const X0 = -D.SIDE.x1 - 2, X1 = D.SIDE.x1 + 2, Z0 = -48, Z1 = () => D.WORLD_Z + 2;
let root, cv, g, timer = null, k = 2;
MM.isOpen = () => root && !root.hidden;
// 可以傳送的地點
const TP = () => [
  ...(G.S.house ? [{ k: 'house', icon: '🏡', n: t('{n} 的家', { n: G.S.name || '???' }) }] : []),
  { k: 'home', icon: '🏠', n: t('浪浪動物之家') },
  ...(G.S.wesUp ? [{ k: 'cabin', icon: '🤠', n: t('神槍手威席') }] : []),   // 第 27 輪：開啟 Boss 卡強化之後可以直接飛過去
];
MM.open = function () {
  root = document.getElementById('minimap'); root.hidden = false;
  const H = Z1() - Z0, W = X1 - X0;
  k = Math.max(1.2, Math.min(3.2, Math.min((innerHeight - 150) / H, (innerWidth - 40) / W)));
  root.innerHTML = `<div class="mmbox"><div class="mmhead"><b>🗺 ${t('地圖')}</b><button class="btn sm" data-mmclose>✕</button></div>
    <div class="mmwrap"><canvas id="mmcv" width="${Math.round(W * k)}" height="${Math.round(H * k)}"></canvas>${TP().map(p => { const pl = D.PLACES[p.k], q = pos(pl.x, pl.z); return `<button class="mmtp" data-mmtp="${p.k}" style="left:${q.x}px;top:${q.y}px">${p.icon}<small>${p.n}</small></button>`; }).join('')}</div>
    <p class="dim small">${G.S.wesUp ? t('點 🏡／🏠／🤠 可以直接傳送過去。') : t('點 🏡／🏠 可以直接傳送回去。')}</p></div>`;
  cv = root.querySelector('#mmcv'); g = cv.getContext('2d');
  draw(); clearInterval(timer); timer = setInterval(() => { if (MM.isOpen()) draw(); else clearInterval(timer); }, 300);
  root.onclick = e => {
    if (e.target === root || e.target.closest('[data-mmclose]')) { MM.close(); return; }
    const b = e.target.closest('[data-mmtp]'); if (!b) return;
    const pl = D.PLACES[b.dataset.mmtp];
    if (G.CB && G.CB.duel()) return;
    if (G.DG && G.DG.active()) { G.UI.toast(t('在地牢裡不能傳送')); return; }
    G.W.teleport(pl.door[0], pl.door[1] + 0.8); MM.close();
    G.UI.toast(t('傳送到「{n}」', { n: b.querySelector('small').textContent }));
  };
};
MM.close = function () { if (root) { root.hidden = true; root.innerHTML = ''; } clearInterval(timer); };
// 第 27 輪：區域名字放的位置（火山地帶的名字放在中間）
const pos = (x, z) => ({ x: (x - X0) * k, y: (z - Z0) * k });
function rect(x0, z0, x1, z1, col) { const a = pos(x0, z0), b = pos(x1, z1); g.fillStyle = col; g.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); }
function draw() {
  const F = D.FOREST;
  const SD = D.SIDE;
  g.fillStyle = '#1b1a20'; g.fillRect(0, 0, cv.width, cv.height);
  rect(-42, Z0, 42, F.z0, '#8fd36a'); rect(-42, F.z0, 42, D.SWAMP_Z, '#2f4d2b'); rect(-42, D.SWAMP_Z, 42, D.GRAVE_Z, '#4a4a2c'); rect(-42, D.GRAVE_Z, 42, Z1(), '#3d3741');
  rect(SD.x0 - 4, SD.z0, SD.x1, SD.z1, '#e6c88c'); rect(D.VOLC.x0 - 4, D.VOLC.z0, D.VOLC.x1, D.VOLC.z1, '#5a3a30'); rect(D.VOLC.pass[0], D.VOLC.z0 - 1, D.VOLC.pass[1], D.VOLC.z0 + 1, '#e6c88c'); rect(-SD.x1, SD.z0, -SD.x0 + 4, SD.z1, '#62666e');
  rect(40, -SD.gate, SD.x0, SD.gate, '#e9c98f'); rect(-SD.x0, -SD.gate, -40, SD.gate, '#e9c98f');
  // 路
  g.strokeStyle = '#e9c98f'; g.lineWidth = Math.max(2, k * 1.6); g.beginPath();
  const L = (x0, z0, x1, z1) => { const a = pos(x0, z0), b = pos(x1, z1); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); };
  L(-50, 1.2, 50, 1.4); L(0, -16, 0, 16); L(-2, 12, -2, F.z0);
  g.stroke(); g.beginPath();
  for (let z = F.z0; z < Z1() - 2; z += 2) { const a = pos(F.pathX(z), z), b = pos(F.pathX(z + 2), z + 2); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); }
  g.strokeStyle = 'rgba(233,201,143,.55)'; g.stroke();
  // 比武場
  const A_ = D.PLACES.arena, c = pos(A_.x, A_.z); g.fillStyle = '#f2dfae'; g.beginPath(); g.ellipse(c.x, c.y, 15 * k, 11 * k, 0, 0, Math.PI * 2); g.fill();
  // 建築
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${Math.round(10 + k * 2)}px sans-serif`;
  const icon = { smith: '⚒', stable: '🐴', arena: '🏆', home: '🏠', house: '🏡', guild: '🏰', church: '⛪', cabin: '🤠', paul: '🏜' };
  for (const [id, p] of Object.entries(D.PLACES)) { if (!icon[id] && !p.chest) continue; const q = pos(p.x, p.z); g.fillText(p.chest ? '🎁' : icon[id], q.x, q.y); }
  for (const B of F.bosses) { const q = pos(B.x, B.z); g.fillText('👑', q.x, q.y); }
  // 區域名
  g.font = `bold ${Math.round(8 + k * 2)}px sans-serif`; g.fillStyle = 'rgba(255,255,255,.75)';
  for (const z of F.zones) { const q = z.depthZ ? pos((z.x0 + z.x1) / 2, z.z0 + 10) : z.x0 != null ? pos((z.x0 + z.x1) / 2, SD.z0 + 6) : pos(30, (z.z0 + z.z1) / 2); g.fillText(t(z.n), q.x - (z.x0 != null ? 0 : 20), q.y); }
  // 夥伴、主角
  const mt = G.CB && G.CB.mate(); if (mt && mt.alive) { const q = pos(mt.x, mt.z); g.fillStyle = '#69f0ae'; g.beginPath(); g.arc(q.x, q.y, 3 + k, 0, 7); g.fill(); }
  const p = G.W.pos(), q = pos(p.x, p.z); g.fillStyle = '#ff1744'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, 4 + k, 0, 7); g.fill(); g.stroke();
}
addEventListener('keydown', e => { if (e.key === 'Escape' && MM.isOpen()) MM.close(); if ((e.key === 'm' || e.key === 'M') && e.target.tagName !== 'INPUT' && !MM.isOpen() && G.UI && !G.UI.busy()) MM.open(); });
})();
