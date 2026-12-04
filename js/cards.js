// 第 26 輪：Boss 卡（G.BC）— 打倒世界上的王第一次會掉；騎士面板「Boss 卡」看圖鑑（會動的圖、能力值、技能介紹、特效）
//   下地牢：每一層三選一；騎馬衝鋒：直接選三張。選到的卡（BC.ctx）由 K.stats 加進能力
//   沙丘的神槍手威斯特：每小時可以要一次罐罐；打倒沙漠大沙蟲之後再找他，可以花金幣強化 Boss 卡
window.G = window.G || {};
(function () {
const D = G.D, A = G.A, t = (s, p) => G.t(s, p), BC = G.BC = { ctx: [] };
const own = () => (G.S.cards ||= {});
BC.list = () => Object.keys(D.CARDS).filter(id => own()[id]);
BC.bonus = function (S) {
  const o = {};
  for (const id of BC.ctx) { const c = (S.cards || {})[id]; if (!c || !D.CARDS[id]) continue; const k = D.CARDS[id].eff; o[k] = (o[k] || 0) + D.cardVal(id, c.lv); }
  return o;
};
// 第 81 輪：同類效果排在一起（同類裡數值高的在前），比武選卡用
BC.sorted = () => { const O = D.CARD_EFF_ORDER, ord = id => { const i = O.indexOf(D.CARDS[id].eff); return i < 0 ? 99 : i; }; return BC.list().sort((a, b) => ord(a) - ord(b) || D.cardVal(b, G.S.cards[b].lv) - D.cardVal(a, G.S.cards[a].lv)); };
BC.effText = (id, lv) => t(D.CARD_EFF[D.CARDS[id].eff], { v: D.cardVal(id, lv) });
BC.drop = function (id) {
  if (own()[id]) return;
  own()[id] = { lv: 1 }; G.S.cardNew = 1;
  G.UI.toast('🃏 ' + t('得到了 Boss 卡「{n}」！到騎士 → Boss 卡看看', { n: t(D.MOBS[id].n) }));
  G.game.save(); G.UI.hud();
};
// 會動的小圖（兩張圖輪流換）
const frames = {};
const src = (id, f) => frames[id + f] || (frames[id + f] = A.mob(id, f).toDataURL());
function shadowSrc(id) {
  const k = 'sh' + id; if (frames[k]) return frames[k];
  const c0 = A.mob(id, 0), c = A.cv(c0.width, c0.height), g = c.getContext('2d');
  g.drawImage(c0, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3a3240'; g.fillRect(0, 0, c.width, c.height);
  return (frames[k] = c.toDataURL());
}
BC.mini = (id, h) => `<img class="pxi" data-cardanim="${id}" src="${src(id, 0)}" style="height:${h}px" alt="">`;
setInterval(() => {
  const f = Math.floor(Date.now() / 450) % 2;
  document.querySelectorAll('[data-cardanim]').forEach(el => { const s = src(el.dataset.cardanim, f); if (el.getAttribute('src') !== s) el.setAttribute('src', s); });
}, 450);
const zoneOf = B => { const q = D.FOREST.zones.find(q => B.z >= q.z0 && B.z < q.z1 && (q.x0 != null ? B.x >= q.x0 && B.x < q.x1 : Math.abs(B.x) <= 44)); return q ? t(q.n) : '?'; };
const bossInfo = id => D.FOREST.bosses.find(b => b.id === id) || D.QUEST_BOSSES.find(b => b.id === id);
const whereToGet = boss => boss.room ? t('傳說藏在世界上某個秘密的地方……') : t('在「{z}」打倒王就會掉', { z: zoneOf(boss) });
function baseStats(id, boss) {
  const mob = D.MOBS[id], scale = D.mobScale(boss.lv);
  return {
    hp: Math.round(Math.round(mob.hp * scale.hp) * D.WORLD_BOSS_HP * (boss.hpMult || 1)),
    atk: Math.round(mob.atk * scale.atk * (boss.atkMult || 1)),
    def: Math.round(mob.def * scale.def * (boss.defMult || 1)),
  };
}
const portrait = (id, unlocked, h) => unlocked ? BC.mini(id, h) : `<img class="pxi" src="${shadowSrc(id)}" style="height:${h}px" alt="">`;
BC.cardHtml = function (id, opt = {}) {
  const c = own()[id], m = D.MOBS[id], boss = bossInfo(id);
  const tag = opt.preview ? 'button' : 'div', attrs = opt.preview ? `type="button" aria-haspopup="dialog" data-card-preview="${id}"` : opt.attr || '';
  const cls = 'bcard' + (!c ? ' lock' : opt.on ? ' on' : '');
  const pic = `<span class="bcpic">${portrait(id, c, 64)}</span>`;
  if (!c) return `<${tag} class="${cls}" ${attrs}>${pic}<b>？？？</b><small>${whereToGet(boss)}</small></${tag}>`;
  const st = baseStats(id, boss);
  return `<${tag} class="${cls}" ${attrs}>${pic}<b>👑 ${t(m.n)} <small>★${c.lv}/${D.CARD_MAX}</small></b>
    <span class="bcst">Lv${boss.lv}　❤${st.hp} ⚔${st.atk} 🛡${st.def}</span>
    <small>📖 ${t(D.CARDS[id].skill)}</small><span class="bceff">✨ ${BC.effText(id, c.lv)}</span>${opt.extra || ''}</${tag}>`;
};
function preview(id) {
  const c = own()[id], boss = bossInfo(id);
  if (!boss || !D.CARDS[id]) return;
  const name = c ? t(D.MOBS[id].n) : '？？？';
  const st = baseStats(id, boss), next = c && c.lv < D.CARD_MAX ? BC.effText(id, c.lv + 1) : '';
  G.UI.modal(`<article class="bc-preview" role="dialog" aria-modal="true" aria-labelledby="boss-card-title"><h2 id="boss-card-title">${name}</h2>
    <div class="bc-preview-art">${portrait(id, c, 220)}</div>
    ${c ? `<div class="bc-preview-stats"><b>Lv ${boss.lv}</b><span>❤ ${t('體力')} <b>${st.hp.toLocaleString()}</b></span><span>⚔ ${t('攻擊')} <b>${st.atk.toLocaleString()}</b></span><span>🛡 ${t('防禦')} <b>${st.def.toLocaleString()}</b></span></div>
    <p>${t(D.CARDS[id].skill)}</p>
    <div class="bc-preview-effect"><b>★${c.lv}/${D.CARD_MAX} · ${BC.effText(id, c.lv)}</b>${next ? `<small>★${c.lv + 1} · ${next}</small>` : ''}</div>` : `<p>${whereToGet(boss)}</p>`}
    <div class="mbtns"><button class="btn gold" data-close>${t('關閉')}</button></div>
  </article>`, false, 'boss-card');
  document.querySelector('#modal [data-close]')?.focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const button = e.target.closest('[data-card-preview]');
  if (button) preview(button.dataset.cardPreview);
});
BC.html = function () {
  const S = G.S; S.cardNew = 0; G.UI.hud();
  return `<p class="dim small">${t('打倒世界上的王會掉 Boss 卡。從第 {floor} 層或更深處進入地牢時，開場最多可選 {max} 張，後續每層三選一，效果整趟累積。騎馬衝鋒前可選三張。', { floor: D.DUNGEON.openingCardFloor, max: D.DUNGEON.openingCardLimit })}</p>
    <p class="dim small">🤠 ${S.wesUp ? t('沙丘的神槍手威斯特可以幫你強化 Boss 卡。') : t('聽說沙丘有一位神槍手，懂得強化 Boss 卡的方法……')}</p>
    <div class="bcards">${Object.keys(D.CARDS).map(id => BC.cardHtml(id, { preview: true })).join('')}</div>`;
};

// ── 神槍手威斯特 ───────────────────────────────────────────────────────
BC.wes = function (msg) {
  const S = G.S, left = Math.ceil(((S.wesT || 0) - Date.now()) / 60000);
  if (own().bigworm && !S.wesUp) { S.wesUp = 1; msg = t('你打倒了那隻大沙蟲？！……好，我教你一招：把 Boss 卡拿來，我幫你把它磨得更亮。'); G.game.save(); }
  const line = msg || t(D.WES_LINES[Math.floor(Math.random() * D.WES_LINES.length)]);
  const list = BC.list();
  const up = S.wesUp
    ? `<div class="wesup"><b>🃏 ${t('強化 Boss 卡')}</b>${list.length ? list.map(id => { const c = own()[id], max = c.lv >= D.CARD_MAX, cost = D.cardUpCost(c.lv); return `<div class="row">${BC.mini(id, 36)}<div class="rmain"><b>${t(D.MOBS[id].n)} ★${c.lv}</b><small>${BC.effText(id, c.lv)}${max ? '' : ' → ' + BC.effText(id, c.lv + 1)}</small></div><div class="rbtn">${max ? `<span class="tag">MAX</span>` : `<button class="btn sm gold" data-wes="up:${id}" ${S.gold < cost ? 'disabled' : ''}>💰${cost}</button>`}</div></div>`; }).join('') : `<p class="dim small">${t('你還沒有 Boss 卡。')}</p>`}</div>`
    : `<p class="dim small">${t('（威斯特看著遠方的大沙蟲：「打倒牠再來找我，我有好東西教你。」）')}</p>`;
  G.UI.modal(`<div class="story talk">${`<img class="pxi" src="${A.npc('cabin', 0).toDataURL()}" style="height:56px" alt="">`}<p><b>🤠 ${t('神槍手威斯特')}</b><br>「${line}」</p></div>
    <div class="mbtns"><button class="btn gold" data-wes="cans" ${left > 0 ? 'disabled' : ''}>🥫 ${left > 0 ? t('{m} 分鐘後再來要罐罐', { m: left }) : t('要一點罐罐（+{n}）', { n: D.WES_CANS })}</button><button class="btn" data-wes="talk">${t('再聊一下')}</button></div>
    ${up}<div class="mbtns"><button class="btn" data-close>${t('掰掰')}</button></div>`);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-wes]'); if (!b) return;
  const S = G.S, [k, id] = b.dataset.wes.split(':');
  if (k === 'cans') { if ((S.wesT || 0) > Date.now()) return; S.cans += D.WES_CANS; S.wesT = Date.now() + D.WES_CD * 1000; G.UI.toast(t('威斯特給了你 🥫{n}', { n: D.WES_CANS })); G.game.save(); G.UI.hud(); BC.wes(t('拿去吧，下次再來。')); }
  if (k === 'talk') BC.wes();
  if (k === 'up') {
    const c = own()[id]; if (!c || c.lv >= D.CARD_MAX) return;
    const cost = D.cardUpCost(c.lv); if (S.gold < cost) { G.UI.goldShort(cost); return; }
    S.gold -= cost; c.lv++; G.game.save(); G.UI.hud();
    BC.wes(t('（砰！）好了，「{n}」現在是 ★{l}。', { n: t(D.MOBS[id].n), l: c.lv }));
  }
});
})();
