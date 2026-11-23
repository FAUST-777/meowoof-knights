// 盔甲拼圖＋騎士能力計算
window.G = window.G || {};
(function () {
const D = G.D, K = G.K = {};

// 貓狗的格子：[{x, y, role}]，role＝H/B/L/T
K.cells = function (sp) {
  const out = [];
  D.PETS[sp].shape.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') out.push({ x, y, role: c }); }));
  return out;
};
// 順時針轉 r 次 90°，回傳 {cells, w, h}（左上角對齊 0,0）
K.rot = function (sp, r) {
  let cs = K.cells(sp), w = D.PETS[sp].shape[0].length, h = D.PETS[sp].shape.length;
  for (let i = 0; i < ((r % 4) + 4) % 4; i++) { cs = cs.map(c => ({ x: h - 1 - c.y, y: c.x, role: c.role })); const t = w; w = h; h = t; }
  return { cells: cs, w, h };
};
K.size = sp => K.cells(sp).length;

K.grid = function (armorId) {
  const g = D.ARMORS[armorId].grid;
  return { w: g[0].length, h: g.length, slot: (x, y) => (y >= 0 && y < g.length && x >= 0 && x < g[0].length && g[y][x] !== '.' ? g[y][x] : null), total: g.join('').replace(/\./g, '').length };
};
K.pack = (S, armorId) => (S.packs[armorId || S.armor] ||= []);
K.pet = (S, uid) => S.pets.find(p => p.u === uid);

// 佔用表：key 'x,y' → uid
K.occ = function (S, armorId, skip) {
  const m = {};
  for (const p of K.pack(S, armorId)) {
    if (p.u === skip) continue;
    const pet = K.pet(S, p.u); if (!pet) continue;
    for (const c of K.rot(pet.sp, p.r).cells) m[(p.x + c.x) + ',' + (p.y + c.y)] = p.u;
  }
  return m;
};
K.canPlace = function (S, armorId, uid, x, y, r) {
  const pet = K.pet(S, uid); if (!pet) return false;
  const g = K.grid(armorId), occ = K.occ(S, armorId, uid);
  return K.rot(pet.sp, r).cells.every(c => g.slot(x + c.x, y + c.y) && !occ[(x + c.x) + ',' + (y + c.y)]);
};
K.place = function (S, armorId, uid, x, y, r) {
  if (!K.canPlace(S, armorId, uid, x, y, r)) return false;
  K.remove(S, armorId, uid);
  K.pack(S, armorId).push({ u: uid, x, y, r: ((r % 4) + 4) % 4 });
  return true;
};
K.remove = function (S, armorId, uid) { const pk = K.pack(S, armorId), i = pk.findIndex(p => p.u === uid); if (i >= 0) pk.splice(i, 1); };
K.placed = (S, armorId, uid) => K.pack(S, armorId).find(p => p.u === uid);
// 讀檔／換盔甲後清掉不合法的擺放
K.clean = function (S) {
  for (const a of Object.keys(S.packs)) {
    if (!D.ARMORS[a]) { delete S.packs[a]; continue; }
    const keep = [];
    S.packs[a] = S.packs[a].filter(p => K.pet(S, p.u));
    for (const p of S.packs[a].slice()) {
      S.packs[a] = keep.slice();
      if (K.canPlace(S, a, p.u, p.x, p.y, p.r)) keep.push(p);
    }
    S.packs[a] = keep;
  }
};

// ── 能力 ─────────────────────────────────────────────────────────────
K.stats = function (S, armorId) {
  armorId = armorId || S.armor;
  const A = D.ARMORS[armorId], g = K.grid(armorId), pack = K.pack(S, armorId);
  const pets = { atk: 0, def: 0, rid: 0, hp: 0 }, slot = { atk: 0, def: 0, rid: 0, hp: 0 }, syn = { atk: 0, def: 0, rid: 0, hp: 0 };
  const owner = {}, kinds = {};
  let filled = 0;
  for (const p of pack) {
    const pet = K.pet(S, p.u), P = D.PETS[pet.sp];
    kinds[p.u] = P.kind;
    for (const k of ['atk', 'def', 'rid', 'hp']) pets[k] += P[k];
    for (const c of K.rot(pet.sp, p.r).cells) {
      const x = p.x + c.x, y = p.y + c.y, sl = D.SLOT[g.slot(x, y)];
      owner[x + ',' + y] = p.u; filled++;
      if (sl && sl.stat) slot[sl.stat] += sl.v;
    }
  }
  // 相鄰（不同隻、同種類）
  const pairs = new Set(), synList = { cat: 0, dog: 0 };
  for (const key of Object.keys(owner)) {
    const [x, y] = key.split(',').map(Number), u = owner[key];
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const v = owner[(x + dx) + ',' + (y + dy)];
      if (v == null || v === u || kinds[u] !== kinds[v]) continue;
      const pk = Math.min(u, v) + '-' + Math.max(u, v);
      if (!pairs.has(pk)) { pairs.add(pk); synList[kinds[u]]++; syn[D.SYNERGY[kinds[u]].stat] += D.SYNERGY[kinds[u]].v; }
    }
  }
  const fill = g.total ? filled / g.total : 0;
  const fb = D.FILL_BONUS.find(f => fill >= f[0] - 1e-9) || [0, 0, ''];
  const mult = 1 + fb[1];
  const sub = k => pets[k] + slot[k] + syn[k];
  const L = D.LANCES[S.lance], W = D.SWORDS[S.sword], Hh = D.HORSES[S.horse], SH = D.SHIELDS[S.shield] || D.SHIELDS.wood;
  const ps = G.SK.passive(S), all = 1 + ps.all / 100;
  const st = {
    atk: Math.round(sub('atk') * mult * all), def: Math.round((sub('def') * mult + A.def + SH.def) * all * (1 + ps.defP / 100)),
    rid: Math.round(sub('rid') * mult * all * (1 + ps.ridP / 100)), hp: Math.round((10 + Math.round(sub('hp') * mult) * 3 + A.hp + SH.hp) * (1 + ps.hp / 100) * all),
  };
  return Object.assign(st, {
    pets, slot, syn, synList, filled, total: g.total, fill, fillBonus: fb[1], fillName: fb[2], count: pack.length,
    lance: L.atk, sword: W.atk, shieldDef: SH.def, blk: SH.blk,
    joustAtk: Math.round((st.atk + L.atk) * (1 + ps.jpow / 100)), duelAtk: st.atk + W.atk,
    dodge: Math.min(45, st.rid * 0.25 + ps.dodge), crit: D.BASE_CRIT + (Hh ? Hh.steady : 0) + ps.crit, critDmg: ps.critDmg,
    thorns: ps.thorns, counter: ps.counter, leech: ps.leech, bleedP: ps.bleedP, bleedDps: ps.bleedDps, dotAmp: ps.dotAmp, regen: ps.regen,
    horse: Hh ? { spd: Hh.spd, steady: Hh.steady } : null,
    salary: K.salary(S, armorId),
  });
};
// 薪水（罐罐）：盔甲裡每隻貓狗每次出場要領的
K.salary = (S, armorId) => K.pack(S, armorId || S.armor).reduce((a, p) => { const pet = K.pet(S, p.u); return a + (pet ? D.salary(D.PETS[pet.sp]) : 0); }, 0);
// 戰力（排序／顯示用）
K.power = st => st.atk * 2 + st.def * 2 + st.rid + Math.round(st.hp / 3);

// 騎士外觀：頭盔格裡有貓狗的頭 → 盔甲冒出耳朵；有尾巴的 → 屁股冒出尾巴
K.look = function (S) {
  const A = D.ARMORS[S.armor], g = K.grid(S.armor);
  let ears = null, tail = null;
  for (const p of K.pack(S)) {
    const pet = K.pet(S, p.u), P = D.PETS[pet.sp];
    for (const c of K.rot(pet.sp, p.r).cells) {
      if (c.role === 'H' && g.slot(p.x + c.x, p.y + c.y) === 'H' && !ears) ears = { kind: P.look.ear, fur: P.look.fur, dark: P.look.dark };
      if (c.role === 'T' && !tail) tail = { kind: P.kind, fur: P.look.fur, dark: P.look.dark, pat: P.look.pat };
    }
  }
  const dl = Object.assign({}, D.DOLL_DEFAULT, S.doll || {});
  return { body: A.color, trim: A.trim, ears, tail, plume: dl.plume, tabard: dl.tabard, cape: dl.cape, logo: dl.logo, logoCol: dl.logoCol, armorCol: dl.armor || '', hat: dl.hat || '', shieldId: S.shield || 'wood', shield: (D.SHIELDS[S.shield] || D.SHIELDS.wood).color };
};
})();
