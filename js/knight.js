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
// 第 18 輪：戰力主要來自「盔甲裡的貓狗」（×D.PET_MUL）＋格子加成＋塞滿加成，再乘上技能；武器只是小加成
K.stats = function (S, armorId) {
  armorId = armorId || S.armor;
  const A = D.ARMORS[armorId], g = K.grid(armorId), pack = K.pack(S, armorId);
  const z = () => ({ atk: 0, def: 0, hp: 0, aspd: 0, crit: 0 });
  const pets = z(), slot = z(), syn = z();
  const owner = {}, kinds = {}, mech = {};
  let filled = 0;
  for (const p of pack) {
    const pet = K.pet(S, p.u), P = D.PETS[pet.sp];
    if (P.special) mech[P.special] = true; // 特殊貓狗的機制（重複無效）
    kinds[p.u] = P.kind;
    for (const k of ['atk', 'def', 'hp']) pets[k] += (P[k] || 0) * D.PET_MUL[k];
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
  const W = D.SWORDS[S.sword] || D.SWORDS.wood, L = D.LANCES[S.lance] || D.LANCES.wood, Hh = D.HORSES[S.horse], SH = D.SHIELDS[S.shield] || D.SHIELDS.wood;
  const gx = k => (W[k] || 0) + (SH[k] || 0) + ((Hh && Hh[k]) || 0) + (k === 'aspd' ? 0 : L[k] || 0); // 第 99 輪：裝備附帶的攻速／暴擊／暴傷／閃避／吸血
  const ps = G.SK.passive(S), cb = G.BC ? G.BC.bonus(S) : {}; // cb：Boss 卡（地牢、騎馬衝鋒時選的）
  const atk = Math.round((sub('atk') * mult * (1 + ps.atkP / 100) + W.atk) * (1 + (cb.atkP || 0) / 100));
  const def = Math.round((sub('def') * mult + A.def + SH.def) * (1 + ps.defP / 100) * (1 + (cb.defP || 0) / 100));
  const baseHp = Math.round(((D.BASE_HP + sub('hp')) * mult + A.hp + SH.hp + ((Hh && Hh.hp) || 0)) * (1 + ps.hpP / 100) * (mech.hp ? 1.15 : 1) * (1 + (cb.hpP || 0) / 100));
  const hp = baseHp + (G.FQ?.jacketHp(baseHp, S) || 0);
  const st = {
    atk, def, hp, baseHp, pets, slot, syn, synList, filled, total: g.total, fill, fillBonus: fb[1], fillName: fb[2], count: pack.length,
    sword: W.atk, lance: L.atk, shieldDef: SH.def, blk: SH.blk + (mech.blk ? 10 : 0) + (cb.blk || 0) + (ps.blkP || 0),
    crit: D.BASE_CRIT + syn.crit + ps.crit + (cb.crit || 0) + gx('crit'), critDmg: ps.critDmg + (mech.critDmg ? 25 : 0) + (cb.critDmg || 0) + gx('critDmg'),
    dodge: Math.min(60, D.BASE_DODGE + ps.dodge + (mech.dodge ? 10 : 0) + (cb.dodge || 0) + gx('dodge')), aspd: Math.round(slot.aspd * mult + ps.aspdP + (L.aspd || 0) + (mech.aspd ? 25 : 0) + (cb.aspd || 0) + gx('aspd')),
    thorns: ps.thorns + (cb.thorns || 0), leech: ps.leech + (mech.leech ? 5 : 0) + (cb.leech || 0) + gx('leech'), regen: ps.regen + (cb.regen || 0), ps, mech, cards: cb,
    cdr: Math.min(60, (mech.cdr ? 20 : 0) + (cb.cdr || 0) + (ps.cdrP || 0)), // 第 40 輪：國家鍊金師證照  // 技能冷卻 -%
    armorDef: A.def, armorHp: A.hp, mult,
    horse: Hh ? { move: Hh.move || 0 } : null, move: Hh ? Hh.move || 0 : 0,
    // 騎馬衝鋒用的攻擊（含長槍、馬速）
    joustAtk: 0,
  };
  // 騎馬衝鋒：長槍＋攻速＋馬的速度越高傷害越強
  st.joustAtk = Math.round((atk + L.atk * 3) * (1 + st.aspd * 0.5 / 100) * (1 + st.move / 100));
  return st;
};
// 戰力（排序／顯示用）
K.power = st => Math.round(st.atk * 2 + st.def * 2 + st.hp / 4);

// 第 83 輪：外觀（幻化）：S.skin[種類]＝要顯示的裝備 id（要有那件）；沒設定就顯示身上裝備的
K.SKIN_TYPES = ['sword', 'shield', 'lance', 'horse'];
K.vis = (S, type) => { const id = (S.skin || {})[type]; return id && (S[type + 's'] || []).includes(id) ? id : S[type]; };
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
  return { body: A.color, trim: A.trim, ears, tail, plume: dl.plume, tabard: dl.tabard, cape: dl.cape, logo: dl.logo, logoCol: dl.logoCol, armorCol: dl.armor || '', hat: dl.hat || '', swordId: K.vis(S, 'sword') || 'wood', shieldId: K.vis(S, 'shield') || 'wood', shield: (D.SHIELDS[K.vis(S, 'shield')] || D.SHIELDS.wood).color };
};
})();
