// 第 27 輪：火山地帶的美術（地面、岩石、大火山、怪物、王）、新 NPC（梅樂蒂、米朵、保羅）、新傳說裝備（沙蟲坐騎、爪黃飛電、龍基努斯之矛、達文西融合獸之盾）
window.G = window.G || {};
(function () {
const A = G.A, px = A.px, hash = A.hash, cache = {};
const blob = (g, cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) px(g, cx + x, cy + y, 1, 1, col); };
const mk = (key, w, h, fn, outline = '#1d1418') => {
  if (cache[key]) return cache[key];
  const c = A.cv(w, h), g = c.getContext('2d'); fn(g, c); if (outline) A.outline(c, outline);
  return (cache[key] = c);
};
const line = (g, x0, y0, x1, y1, w, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) px(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, col); };
const LAVA = '#ff6d00', GLOW = '#ffd54f';

// ── 火山的怪物（面向右）──────────────────────────────────────────────
const MOB = {
  magma: f => mk('magma' + f, 22, 16, g => {
    const s = f ? 1 : 0;
    blob(g, 11, 10 - s, 9, 5 + s, '#3e2723'); blob(g, 10, 8 - s, 6, 3, '#5d4037');
    line(g, 4, 11, 9, 9 - s, 1, LAVA); line(g, 9, 9 - s, 13, 12, 1, LAVA); line(g, 13, 12, 18, 9, 1, LAVA); px(g, 7, 13, 2, 1, GLOW);
    px(g, 13, 7 - s, 2, 2, GLOW); px(g, 16, 7 - s, 2, 2, GLOW); px(g, 14, 7 - s, 1, 1, '#fff'); px(g, 14, 11 - s, 3, 1, '#1a0f0c');
    if (f) px(g, 10, 2, 1, 2, LAVA); else px(g, 6, 3, 1, 2, LAVA);
  }, '#140a08'),
  imp: f => mk('imp' + f, 22, 22, g => {
    const s = f ? 1 : 0, R = '#d84315', Dk = '#8d1f0a';
    if (f) { px(g, 1, 4, 6, 6, Dk); px(g, 15, 4, 6, 6, Dk); px(g, 2, 5, 4, 3, '#bf360c'); } else { px(g, 0, 8, 6, 5, Dk); px(g, 16, 8, 6, 5, Dk); px(g, 1, 9, 4, 2, '#bf360c'); }
    blob(g, 11, 13, 5, 5, R); blob(g, 11, 7, 4, 4, R); px(g, 7, 1, 2, 3, '#3e2723'); px(g, 13, 1, 2, 3, '#3e2723');
    px(g, 11, 6, 2, 2, GLOW); px(g, 14, 6, 2, 2, GLOW); px(g, 12, 9, 4, 1, '#3e2723'); px(g, 13, 10, 1, 1, '#fff');
    px(g, 8, 18, 2, 3, Dk); px(g, 12, 18, 2, 3, Dk); line(g, 6, 15, 2, 19 + s, 1, Dk); px(g, 1, 19 + s, 2, 2, LAVA);
    px(g, 16, 11, 3, 1, R); blob(g, 20, 10, 1, 1, LAVA); px(g, 20, 8 - s, 1, 1, GLOW);
  }, '#2b0b04'),
  salamander: f => mk('sala' + f, 28, 12, g => {
    const s = f ? 1 : 0, C = '#ff7043', Dk = '#bf360c';
    line(g, 1, 6 + s, 7, 6, 2, Dk); blob(g, 13, 6, 7, 3, C); blob(g, 22, 5, 4, 3, C); px(g, 24, 4, 2, 1, '#1a0f0c'); px(g, 25, 3, 1, 1, GLOW); px(g, 25, 7, 3, 1, Dk);
    for (let x = 8; x < 20; x += 3) px(g, x, 3, 2, 1, GLOW); for (let x = 9; x < 20; x += 4) px(g, x, 6, 2, 1, '#ffab91');
    px(g, 8 + s, 9, 2, 3, Dk); px(g, 17 - s, 9, 2, 3, Dk); px(g, 11 - s, 9, 2, 2, Dk); px(g, 20 + s, 8, 2, 3, Dk);
    if (f) { px(g, 27, 4, 1, 1, LAVA); px(g, 26, 2, 1, 1, GLOW); }
  }, '#2b0b04'),
  // 熔岩巨蟹
  lavacrab: f => mk('lcrab' + f, 48, 32, g => {
    const s = f ? 1 : 0, Sh = '#4e2420', Dk = '#2b1210';
    for (let i = 0; i < 4; i++) { const x = 10 + i * 6; line(g, x, 20, x - 4 + (i % 2 ? s : -s), 31, 2, Dk); line(g, x + 3, 20, x + 7 - (i % 2 ? s : -s), 31, 2, '#3a1a16'); }
    blob(g, 22, 18, 15, 9, Sh); blob(g, 21, 15, 12, 5, '#6d2f28');
    line(g, 12, 17, 18, 13, 1, LAVA); line(g, 18, 13, 22, 19, 1, LAVA); line(g, 22, 19, 28, 14, 1, LAVA); line(g, 28, 14, 33, 18, 1, LAVA); px(g, 20, 21, 3, 1, GLOW); px(g, 26, 22, 2, 1, GLOW);
    px(g, 25, 8, 1, 5, Dk); px(g, 30, 8, 1, 5, Dk); blob(g, 25, 7, 1, 1, GLOW); blob(g, 30, 7, 1, 1, GLOW);
    // 兩隻大鉗子
    line(g, 34, 18, 38, 12 - s, 3, Sh); blob(g, 41, 9 - s, 5, 4, '#6d2f28'); px(g, 42, 4 - s, 5, 3, Sh); px(g, 42, 12 - s, 5, 2, Sh); px(g, 43, 8 - s, 5, 2, Dk); px(g, 41, 10 - s, 2, 1, LAVA);
    line(g, 8, 18, 4, 12 + s, 3, Sh); blob(g, 4, 9 + s, 4, 4, '#6d2f28'); px(g, 1, 5 + s, 4, 3, Sh); px(g, 2, 7 + s, 3, 1, LAVA);
    if (f) { px(g, 16, 6, 1, 2, '#9e9e9e'); px(g, 20, 3, 1, 2, '#bdbdbd'); } else { px(g, 18, 5, 1, 2, '#9e9e9e'); px(g, 15, 2, 1, 2, '#bdbdbd'); }
  }, '#120605'),
  // 火焰蜘蛛女王
  firespider: f => mk('fspider' + f, 46, 30, g => {
    const s = f ? 1 : 0;
    for (let i = 0; i < 4; i++) { const x = 8 + i * 7, k = i % 2 ? s : -s; line(g, x + 3, 14, x - 2 + k, 5, 2, '#3e2723'); line(g, x - 2 + k, 5, x - 5 + k, 28, 2, '#2b1a16'); line(g, x + 3, 14, x + 8 - k, 6, 2, '#4e342e'); line(g, x + 8 - k, 6, x + 10 - k, 28, 2, '#3e2723'); }
    blob(g, 15, 16, 11, 8, '#2b1a16'); blob(g, 14, 14, 8, 5, '#4e2a20'); for (let i = 0; i < 4; i++) px(g, 9 + i * 3, 13 + (i % 2), 2, 2, LAVA);
    blob(g, 14, 7 - s, 4, 4, LAVA); blob(g, 14, 6 - s, 2, 3, GLOW); px(g, 14, 1 - s, 1, 2, '#fff59d'); // 背上燒著的火
    blob(g, 32, 16, 7, 6, '#3e2723'); blob(g, 32, 15, 5, 4, '#5d4037');
    for (const [x, y] of [[34, 13], [37, 15], [34, 17], [31, 14]]) blob(g, x, y, 1, 1, '#ff1744');
    px(g, 29, 8, 7, 2, '#ffd54f'); for (let x = 29; x < 36; x += 2) px(g, x, 6, 1, 2, '#ffd54f'); px(g, 32, 6, 1, 1, '#ff1744'); // 王冠
    px(g, 38, 19, 4, 1, '#bcaaa4'); px(g, 38, 21, 4, 1, '#bcaaa4');
  }, '#120605'),
  // 火山巨龜：背著一座小火山
  tortoise: f => mk('tort' + f, 56, 44, g => {
    const s = f ? 1 : 0, Sk = '#6d5a4a', Dk = '#3e322a';
    px(g, 8, 32, 8, 11, Sk); px(g, 36, 32, 8, 11, Sk); px(g, 6 + s, 40, 12, 4, Dk); px(g, 34 - s, 40, 12, 4, Dk);
    blob(g, 26, 28, 22, 10, '#4a3b32'); blob(g, 26, 26, 19, 8, '#5d4b40'); for (let x = 8; x < 46; x += 7) { px(g, x, 24, 5, 1, '#2e241e'); px(g, x + 2, 29, 5, 1, '#2e241e'); }
    // 背上的小火山
    for (let y = 0; y < 18; y++) { const w = 4 + y; px(g, 26 - (w >> 1), 4 + y, w, 1, y < 3 ? '#3a2a24' : '#5d4037'); }
    px(g, 24, 4, 5, 2, LAVA); px(g, 25, 2 - s, 3, 2, GLOW); line(g, 26, 6, 22, 20, 1, LAVA); line(g, 27, 6, 31, 18, 1, LAVA); px(g, 21, 19, 2, 2, GLOW);
    blob(g, 50, 28, 6, 5, Sk); px(g, 52, 26, 2, 2, '#ffd54f'); px(g, 53, 26, 1, 1, '#1a0f0c'); px(g, 51, 31, 5, 1, Dk); px(g, 44, 27, 3, 5, Sk);
    px(g, 1, 30, 4, 2, Sk);
    if (f) { blob(g, 24, 0, 2, 1, '#9e9e9e'); } else { blob(g, 28, 1, 2, 1, '#bdbdbd'); }
  }, '#140c08'),
};
A.registerMobArt(MOB);

// ── 地面、道具 ───────────────────────────────────────────────────────
const ground = (key, base, dots, extra) => mk(key, 32, 32, g => {
  px(g, 0, 0, 32, 32, base);
  for (let i = 0; i < 80; i++) px(g, Math.floor(hash(i, key.length * 7 + 3) * 32), Math.floor(hash(i, key.length * 7 + 4) * 32), 2, 1, dots[i % dots.length]);
  if (extra) extra(g);
}, null);
A.lavaGround = () => ground('lavag', '#3b2b28', ['#2e211f', '#4a3732', '#33262a'], g => { line(g, 2, 6, 9, 11, 1, '#b8461a'); line(g, 9, 11, 14, 9, 1, '#b8461a'); line(g, 20, 22, 27, 27, 1, '#9c3a16'); px(g, 10, 11, 1, 1, LAVA); px(g, 24, 25, 1, 1, LAVA); });
A.ash = () => ground('ashg', '#6b625e', ['#5d5552', '#7a716c', '#635a56']);
A.lavaRock = v => mk('lrock' + v, 22, 16, g => { blob(g, 11, 10, 10, 6, v % 2 ? '#3e322e' : '#4a3a35'); blob(g, 9, 7, 6, 3, v % 2 ? '#5d4b45' : '#66534c'); if (v !== 1) { line(g, 6, 11, 11, 9, 1, '#d84315'); px(g, 10, 9, 1, 1, GLOW); } }, '#140c0a');
A.vent = () => mk('vent', 16, 12, g => { blob(g, 8, 9, 7, 3, '#2e211f'); px(g, 4, 9, 9, 1, LAVA); px(g, 7, 9, 2, 1, GLOW); blob(g, 6, 4, 2, 2, 'rgba(200,200,200,.55)'); blob(g, 10, 2, 2, 2, 'rgba(220,220,220,.45)'); }, null);
// 大火山（背景地標）
A.volcanoBig = () => mk('volcano-ridge', 128, 86, g => {
  for (let y = 13; y < 85; y++) {
    const span = (y-13)*.73, left = Math.max(1,Math.floor(54-span+Math.sin(y*.24)*2));
    const right = Math.min(126,Math.floor(78+span+Math.sin(y*.18)*4));
    for (let x = left; x <= right; x++) {
      const split = 57+Math.sin(y*.12)*6, facet = Math.sin(x*.29+y*.24)+Math.sin(y*.45-x*.21);
      const tones = x < split ? ['#62534e','#6b5850','#79655a'] : ['#4c4549','#57494a','#625250'];
      px(g,x,y,1,1,tones[facet > .59 ? 2 : facet < -.68 ? 0 : 1]);
    }
  }
  blob(g,65,15,16,6,'#403537'); blob(g,65,15,12,3,'#a3604d');
  blob(g,65,14,10,2,'#e6a575');
  const flows = [[[61,16],[55,25],[53,34],[45,42],[44,54],[37,64]],[[69,16],[72,26],[79,33],[82,45],[88,52],[87,63],[94,71]],[[66,18],[63,29],[65,39],[61,49]]];
  for(const chain of flows) for(let i=1;i<chain.length;i++) {
    const [x0,y0]=chain[i-1],[x1,y1]=chain[i];
    line(g,x0,y0,x1,y1,i>3?2:3,'#a85746');
    if(i<4) line(g,x0,y0,x1,y1,1,i===1?'#f6c181':'#df9068');
  }
  for(let i=0;i<22;i++) {
    const x=46+Math.floor(hash(i,21,68)*35),y=3+Math.floor(hash(i,22,68)*14);
    if(Math.abs(x-65)<17) px(g,x,y,1+i%4,1,i%3?'#93837d':'#c09880');
  }
}, '#332b2d');

// ── 新的 NPC（面向玩家）─────────────────────────────────────────────
const NPCS = {
  // 梅樂蒂：黑短髮、白色披風、個子小
  meryl: f => mk('npcmeryl' + f, 18, 26, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(6, 22, 2, 4, '#3e2723'); p(10, 22, 2, 4, '#3e2723');
    p(3, 12 + b, 12, 11 - b, '#f5f5f5'); p(4, 13 + b, 10, 2, '#e0e0e0'); p(8, 13 + b, 2, 9, '#90a4ae'); p(7, 18, 4, 1, '#5d4037');
    p(4, 3 + b, 10, 9, '#f6d2b0'); p(3, 1 + b, 12, 4, '#2b2430'); p(3, 4 + b, 2, 5, '#2b2430'); p(13, 4 + b, 2, 5, '#2b2430'); p(6, 4 + b, 3, 1, '#2b2430');
    p(6, 7 + b, 2, 2, '#3a5f9e'); p(10, 7 + b, 2, 2, '#3a5f9e'); p(8, 10 + b, 2, 1, '#c0605a');
    p(1, 14 + b, 2, 6, '#f5f5f5'); p(15, 14 + b, 2, 6, '#f5f5f5'); p(1, 19 + b, 2, 2, '#f6d2b0'); p(15, 19 + b, 2, 2, '#f6d2b0'); p(16, 18 + b, 2, 2, '#455a64');
  }, '#1a1418'),
  // 米朵：高個子、咖啡色短髮、長大衣、扛著大釘槍
  milly: f => mk('npcmilly' + f, 20, 30, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c);
    p(6, 25, 3, 5, '#4e342e'); p(11, 25, 3, 5, '#4e342e');
    p(4, 13 + b, 12, 13 - b, '#d7b98a'); p(9, 13 + b, 2, 12, '#a1835c'); p(5, 13 + b, 10, 2, '#efe0c0'); p(4, 20, 12, 1, '#a1835c');
    p(5, 3 + b, 10, 10, '#f6d2b0'); p(4, 1 + b, 12, 4, '#8d5a34'); p(4, 4 + b, 2, 4, '#8d5a34'); p(14, 4 + b, 2, 4, '#8d5a34');
    p(7, 7 + b, 2, 2, '#2b1d1a'); p(11, 7 + b, 2, 2, '#2b1d1a'); p(8, 10 + b, 4, 1, '#c0605a'); p(6, 9 + b, 1, 1, '#ff9eb5'); p(13, 9 + b, 1, 1, '#ff9eb5');
    p(2, 14 + b, 2, 8, '#d7b98a'); p(16, 14 + b, 2, 8, '#d7b98a');
    p(15, 4 + b, 4, 16, '#546e7a'); p(16, 2 + b, 2, 3, '#37474f'); p(14, 18 + b, 6, 3, '#37474f'); p(16, 6 + b, 2, 1, '#ffd740'); // 大釘槍
  }, '#1a1418'),
  // 保羅：蒸餾服（灰褐色、管子、鼻管）、兜帽、藍色眼睛
  paul: f => mk('npcpaul' + f, 18, 28, g => {
    const b = f ? 1 : 0, p = (x, y, w, h, c) => px(g, x, y, w, h, c), S = '#5f5a54', Dk = '#3e3a36';
    p(5, 23, 3, 5, Dk); p(10, 23, 3, 5, Dk); p(4, 26, 4, 2, '#2b2724'); p(10, 26, 4, 2, '#2b2724');
    p(3, 12 + b, 12, 12 - b, S); for (let y = 13; y < 23; y += 3) p(3, y + b, 12, 1, Dk); p(8, 12 + b, 2, 11, '#7a746c'); p(4, 20, 10, 1, '#8d6e4a');
    p(3, 1 + b, 12, 11, '#8d7b62'); p(2, 3 + b, 2, 8, '#8d7b62'); p(14, 3 + b, 2, 8, '#8d7b62'); // 兜帽
    p(5, 4 + b, 8, 7, '#e7c49c'); p(5, 3 + b, 8, 1, '#3e2723');
    p(6, 6 + b, 2, 2, '#2962ff'); p(10, 6 + b, 2, 2, '#2962ff'); p(6, 6 + b, 1, 1, '#82b1ff'); p(10, 6 + b, 1, 1, '#82b1ff');
    p(5, 9 + b, 8, 2, Dk); p(8, 8 + b, 2, 1, '#9e9e9e'); line(g, 4, 10 + b, 3, 14 + b, 1, '#9e9e9e'); // 鼻管＋面罩
    p(1, 13 + b, 2, 8, S); p(15, 13 + b, 2, 8, S); p(1, 20, 2, 2, Dk); p(15, 20, 2, 2, Dk); p(16, 15 + b, 1, 6, '#cfd8dc'); // 匕首
  }, '#141210'),
};
const oldNpc = A.npc;
A.npc = (kind, f = 0) => (NPCS[kind] ? NPCS[kind](f % 2) : oldNpc(kind, f));

// 與騎士共用逐格鞍點，店內與衝鋒畫面使用同一張坐騎貼圖。
const sandwormBob = [0, -1, -2, -1];
A.mountSeat = (id, frame) => id === 'sandworm' ? { x: 33, y: 22 + sandwormBob[frame % 4] } : null;
function sandworm(frame) {
  return mk('sandworm-mount/' + frame, 73, 47, g => {
    const bob = sandwormBob[frame];
    const outline = '#2d1b1c', shade = '#784531', amber = '#b66c42', sand = '#da9d5b', cream = '#f1c883';
    const segments = [[7,38,5,3],[15,37,7,5],[23,35,8,7],[31,33,9,8],[40,32,9,9],[48,30,9,10],[55,26,9,10]];
    for (const [i, segment] of segments.entries()) {
      const [x, row, rx, ry] = segment, y = row + Math.round(Math.sin(i * 1.1 - frame * Math.PI / 2) * 1.4);
      blob(g, x, y, rx, ry, outline);
      blob(g, x, y, rx - 1, ry - 1, shade);
      blob(g, x - 1, y - 1, rx - 2, Math.max(1, ry - 2), amber);
      px(g, x - 3, y - ry + 2, 5, 1, sand);
      if (i > 1) {
        px(g, x - 5, y - ry + 3, 4, 1, cream);
        px(g, x - 6, y - ry + 4, 2, 2, sand);
        px(g, x - 4, y + 3, 4, 1, '#9b573b');
      }
    }
    const y = 22 + bob;
    blob(g, 60, y, 11, 12, outline); blob(g, 59, y - 1, 10, 11, shade);
    blob(g, 59, y - 3, 9, 9, amber); blob(g, 58, y - 6, 8, 5, sand);
    px(g, 54, y - 11, 7, 2, cream); px(g, 52, y - 8, 4, 2, '#efbd77');
    blob(g, 65, y + 1, 6, 8, '#4f2626'); blob(g, 65, y + 1, 5, 6, '#8a4b3c');
    blob(g, 66, y + 1, 3, 5, '#2a1a22'); px(g, 64, y - 5, 3, 2, cream);
    px(g, 67, y - 3, 2, 2, '#ffedc3'); px(g, 68, y + 2, 2, 2, '#f6d99e'); px(g, 65, y + 6, 3, 1, cream);
    px(g, 56, y - 4, 4, 3, outline); px(g, 57, y - 3, 2, 1, '#ffda85');
    const seat = A.mountSeat('sandworm', frame);
    px(g, 23, seat.y, 18, 4, outline); px(g, 24, seat.y + 1, 16, 2, '#a0503c');
    px(g, 25, seat.y - 1, 13, 2, '#64362f'); px(g, 26, seat.y - 1, 11, 1, '#d5995b');
    px(g, 31, seat.y + 3, 8, 8, '#52272c'); px(g, 32, seat.y + 3, 6, 7, '#7a3d38');
    px(g, 34, seat.y + 7, 3, 3, '#d5a16a'); px(g, 35, seat.y + 8, 1, 1, '#633d31');
  }, null);
}

const oldHorse = A.horse;
A.horse = function (hid, frame = 0) {
  if (hid === 'sandworm') return sandworm(frame % 4);
  if (hid === 'zhuahuang') {
    const key = 'zh' + (frame % 4); if (cache[key]) return cache[key];
    const base = oldHorse('white', frame), c = A.cv(base.width, base.height), g = c.getContext('2d'); g.drawImage(base, 0, 0);
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
    let bottom = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) bottom = Math.max(bottom, Math.floor(i / 4 / c.width));
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const y = Math.floor(i / 4 / c.width); if (y >= bottom - 2) { d[i] = 255; d[i + 1] = 196; d[i + 2] = 40; } }
    g.putImageData(im, 0, 0);
    return (cache[key] = c);
  }
  return oldHorse(hid, frame);
};

// ── 傳說裝備：龍基努斯之矛 ───────────────────────────────────
A.registerGearArt('lance', { longinus: () => mk('longinus-red-helix', 94, 19, g => {
  const ink = '#291525', burgundy = '#651d35', red = '#b72e47', bright = '#ed5960';
  const bronze = '#a56943', gold = '#edbc76', tip = '#ffe7b7';
  px(g, 1, 7, 6, 5, ink); px(g, 3, 8, 4, 3, bronze); px(g, 3, 8, 2, 1, gold);
  px(g, 6, 8, 53, 3, burgundy); px(g, 7, 8, 51, 1, bright);
  for (const x of [8, 19, 51, 55]) { px(g, x, 7, 2, 5, bronze); px(g, x, 7, 2, 1, gold); }
  for (let x = 10; x < 20; x += 2) px(g, x, 9, 1, 2, ink);
  px(g, 57, 6, 6, 7, bronze); px(g, 57, 8, 5, 3, gold); px(g, 59, 7, 2, 5, red);
  const strand = [[61,9],[65,6],[69,4],[73,4],[78,7],[82,10],[86,11],[89,10],[92,9]];
  for (let i = 1; i < strand.length; i++) {
    const [x0,y0] = strand[i-1], [x1,y1] = strand[i];
    line(g, x0, 18-y0, x1, 18-y1, i < 8 ? 3 : 1, burgundy);
    line(g, x0, 18-y0, x1, 18-y1, 1, red);
  }
  for (let i = 1; i < strand.length; i++) {
    const [x0,y0] = strand[i-1], [x1,y1] = strand[i];
    line(g, x0, y0, x1, y1, i < 8 ? 3 : 1, red);
    line(g, x0, y0, x1, y1, 1, bright);
  }
  for (const [x,y] of [[66,6],[69,4],[72,4],[78,7],[85,11],[89,10],[91,9]]) px(g, x, y, 2, 1, tip);
  px(g, 73, 12, 3, 1, bright); px(g, 75, 11, 2, 1, gold);
}, '#2a101e') });
})();
