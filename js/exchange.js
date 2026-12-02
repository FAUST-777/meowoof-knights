// 單機遊戲股市。股價、持倉成本和已實現損益都隨存檔保存。
(function () {
const D = G.D, t = G.t, EX = G.EX = {};
const round = n => Math.round(n * 100) / 100;
const fmt = n => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const signed = n => (n >= 0 ? '+' : '−') + fmt(Math.abs(n));
const gain = n => n < 0 ? 'loss' : 'gain';
const records = () => G.S.exchange ||= {};
const record = f => records()[f.id] ||= { price: f.initial, shares: 0, cost: 0, spent: 0, realized: 0 };
const tickMs = 5000;
let last = Date.now();
EX.tick = function () {
  const now = Date.now();
  if (now - last < tickMs) return;
  last = now;
  for (const f of D.EXCHANGE_STOCKS) {
    const r = record(f);
    const drift = Math.log(f.initial / r.price) * .01;
    const change = drift + (Math.random() + Math.random() + Math.random() - 1.5) * .035;
    r.price = Math.max(1, round(r.price * Math.exp(change)));
  }
  if (G.UI.sheet === 'exchange') G.UI.render();
};
EX.trade = function (id, side, count) {
  const f = D.EXCHANGE_STOCKS.find(s => s.id === id);
  if (!f || !Number.isSafeInteger(count) || count < 1 || !['buy', 'sell'].includes(side)) return false;
  const S = G.S, r = record(f);
  if (side === 'buy') {
    const cost = Math.ceil(r.price * count);
    if (cost > S.gold) return false;
    S.gold -= cost; r.shares += count; r.cost = round(r.cost + cost); r.spent += cost;
  } else {
    if (count > r.shares) return false;
    const proceeds = Math.floor(r.price * count), basis = count === r.shares ? r.cost : round(r.cost * count / r.shares);
    r.shares -= count; r.cost = round(r.cost - basis); r.realized = round(r.realized + proceeds - basis); S.gold += proceeds;
  }
  G.game.save();
  return true;
};
EX.html = () => `<p class="ex-wallet">💰 ${t('可用金幣')} <b>${G.S.gold.toLocaleString()}</b></p>
<div class="ex-list">${D.EXCHANGE_STOCKS.map(f => {
  const r = record(f), value = round(r.price * r.shares), pnl = round(value - r.cost);
  const stat = (key, val, cls = '') => `<div><dt>${t(key)}</dt><dd class="${cls}">${val}</dd></div>`;
  return `<article class="ex-card">
    <h3><img src="assets/exchange/${f.id}.png" width="32" height="32" alt=""> ${t(f.name)} <b>${fmt(r.price)}</b></h3>
    <dl>${stat('持有股數',r.shares)}${stat('平均買入價',r.shares ? fmt(r.cost/r.shares) : '—')}${stat('持倉買入總額',fmt(r.cost))}
    ${stat('目前市值',fmt(value))}${stat('未實現損益',signed(pnl),gain(pnl))}${stat('已實現損益',signed(r.realized),gain(r.realized))}
    ${stat('累計買入金額',fmt(r.spent))}</dl>
    <div class="brow">${[1,10].map(n => `<button class="btn sm gold" data-ex-trade="buy:${f.id}:${n}" data-cost="${Math.ceil(r.price*n)}" ${G.S.gold < Math.ceil(r.price*n) ? 'disabled' : ''}>${t('買入 {n} 股',{n})}</button>`).join('')}
    ${[1,10].map(n => `<button class="btn sm" data-ex-trade="sell:${f.id}:${n}" ${r.shares<n ? 'disabled' : ''}>${t('賣出 {n} 股',{n})}</button>`).join('')}</div>
  </article>`;
}).join('')}</div>`;
document.addEventListener('click', event => {
  const button = event.target.closest('[data-ex-trade]');
  if (!button || G.UI.sheet !== 'exchange') return;
  const [side, id, count] = button.dataset.exTrade.split(':');
  if (EX.trade(id, side, Number(count))) { G.UI.render(); G.UI.hud(); }
});
})();
