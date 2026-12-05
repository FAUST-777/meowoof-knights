// 等級、技能點、技能樹
window.G = window.G || {};
(function () {
const D = G.D, SK = G.SK = {};
SK.lv = (S, id) => (S.skills && S.skills[id]) || 0;
SK.val = (id, l) => D.SKILLS[id].v(l);
SK.cdv = (id, l) => { const s = D.SKILLS[id]; return s.cdl ? s.cdl(Math.max(1, l || 1)) : s.cd; }; // 第 97 輪：冷卻跟著等級變短
// 技能說明（l＝等級；0 級顯示 1 級的數值）
SK.desc = function (id, l) {
  const s = D.SKILLS[id], L = Math.max(1, l);
  let txt = G.t(s.desc);
  // 第 60 輪：召喚獻祭／光環反轉：每種的效果列在後面（數值照這招的等級）
  if (id === 'm_sac') txt += Object.keys(D.SAC).map(k => '<br>・' + G.t(D.SAC_N[k]) + '：' + D.fillTxt(D.SAC_TXT[k], D.SAC[k], L)).join('');
  if (id === 'm_flip') txt += Object.keys(D.FLIP).map(au => { const a = Object.values(D.SKILLS).find(x => x.au === au); return '<br>・' + G.t(a ? a.n : au) + '：' + D.fillTxt(D.FLIP_TXT[au], D.FLIP[au], L); }).join('');
  if (['al_sword', 'mw_jump', 'tp_bomb'].includes(id)) txt += '<br>' + G.t('※ 遙控煉金劍、跳跳刀、炸彈促銷都會改普攻：學了好幾個，普攻就輪流發這幾種'); // 第 167 輪
  return txt.replace(/\{v\}/g, s.v(L)).replace(/\{d\}/g, s.d ? s.d(L) : '').replace(/\{j\}/g, s.jv ? s.jv(L) : '').replace(/\{k\}/g, s.kv ? s.kv(L) : '').replace(/\{m\}/g, s.mv ? s.mv(L) : '').replace(/\{v2\}/g, s.v2 ? s.v2(L) : '').replace(/\{v3\}/g, s.v3 ? s.v3(L) : '').replace(/\{cd\}/g, SK.cdv(id, L) || '');
};
// 6 大體系：最多開 3 個，關閉的體系點數保留但不生效
SK.on = (S, tree) => (S.treesOn || []).includes(tree);
SK.eff = (S, id) => (D.SKILLS[id] && SK.on(S, D.SKILLS[id].tree) ? SK.lv(S, id) : 0);
SK.toggle = function (S, tree) {
  S.treesOn = (S.treesOn || []).filter(x => D.TREES.some(t => t.id === x));
  const i = S.treesOn.indexOf(tree);
  if (i >= 0) { S.treesOn.splice(i, 1); return 'off'; }
  if (S.treesOn.length >= D.TREE_ON_MAX) return 'full';
  S.treesOn.push(tree); return 'on';
};
SK.treePts = (S, tree) => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].tree === tree).reduce((a, id) => a + SK.lv(S, id), 0);
SK.resetTree = function (S, tree) {
  let n = 0; for (const id of Object.keys(S.skills)) if (D.SKILLS[id] && D.SKILLS[id].tree === tree) { n += S.skills[id]; delete S.skills[id]; }
  S.sp += n; return n;
};
SK.reqLv = id => D.ROW_LV[D.SKILLS[id].row];
// 能不能點：有技能點、等級夠、前置技能至少 1 點、沒滿
SK.why = function (S, id) {
  const s = D.SKILLS[id]; if (!s) return '沒有這個技能';
  if (SK.lv(S, id) >= D.SKILL_MAX) return '已經滿級';
  if (S.lv < SK.reqLv(id)) return G.t('需要等級 {n}', { n: SK.reqLv(id) });
  const miss = (s.req || []).filter(r => !SK.lv(S, r));
  if (miss.length) return G.t('需要先學：{n}', { n: miss.map(r => G.t(D.SKILLS[r].n)).join('、') });
  if (S.sp <= 0) return '沒有技能點';
  return '';
};
SK.learn = function (S, id) { if (SK.why(S, id)) return false; S.skills[id] = SK.lv(S, id) + 1; S.sp--; if (S.skills[id] === 1 && SK.on(S, D.SKILLS[id].tree)) SK.autoSlot(S, id); return true; };
SK.reset = function (S) { const n = Object.values(S.skills).reduce((a, b) => a + b, 0); S.skills = {}; S.sp += n; };
// 被動總和
SK.PS = ['atkP', 'defP', 'hpP', 'crit', 'critDmg', 'dodge', 'aspdP', 'thorns', 'thornStun', 'leech', 'regen', 'rageAtk', 'lowDr', 'nine', 'risk',
  'critStack', 'critLeech', 'stopLoss', 'healP', 'summonP', 'ooc', 'castHeal', 'frenzy', 'summonLeech', 'summonMax', 'auraP',
  'sacrifice', 'auraFlip', 'pain', 'lifeFlip', 'autoMsl', 'debuffAmp', 'toxBurst', 'salvo', 'mslMark', // 第 37 輪
  'wude', 'toxHeal', 'toxHealT', 'split', 'bloodCurse', 'berserk', 'swHp', 'swRegen', 'firewall', 'away', 'world',
  'rSword', 'circleR', 'skillDmg', 'cdrP', 'girlRegen', 'girlFire', 'girlBlk', 'truth', 'lowThr', 'blkP', 'armyAspd', 'campaign', 'campaignDodge', 'mateShare', 'mateRev', 'blame', 'mateHp', 'otBoom', 'mateDmg', 'noSleep', 'salvoR', 'salvoCrit', 'hedge', 'mateDefP', 'mateDodge', 'mateBlk', 'toxMul', 'toxR', 'mslMarkCrit', 'mslMarkT', 'bubbleSk', 'wudeT', 'toxHealR', 'splitX', 'bcR', 'bcBleed', 'flipHeal', 'mwSword', 'mwGhost', 'mwSplit', 'mwSplitDmg', 'mwSlowR', 'mwSlow', 'mwDecay', 'mwRadar', 'mwRange', 'mwMateAspd', 'mwDrone', 'mwDroneX', 'mwParaSlow', 'mwParaDmg', 'mwParaR', 'tpBomb', 'tpHype', 'tpBounce']; // 第 38 輪、第 40 輪、第 45 輪
SK.passive = function (S) {
  const o = {}; for (const k of SK.PS) o[k] = 0;
  for (const [id, s] of Object.entries(D.SKILLS)) {
    if (s.type !== 'passive') continue;
    const l = SK.eff(S, id); if (!l) continue;
    o[s.ps] += s.v(l); if (s.ps2) o[s.ps2] += s.v2(l); if (s.ps3) o[s.ps3] += s.v3(l);
  }
  return o;
};
// 技能列：固定 D.BAR_MAX 格（S.bar，空格＝null），可以放主動技能和靈氣
//   靈氣放進技能列就是開著（全部有效），主動技能照格子順序自動施放
SK.slottable = id => D.SKILLS[id] && (D.SKILLS[id].type === 'active' || D.SKILLS[id].type === 'aura');
SK.slots = function (S) {
  const b = (Array.isArray(S.bar) ? S.bar : []).slice(0, D.BAR_MAX).map(id => (SK.slottable(id) ? id : null));
  while (b.length < D.BAR_MAX) b.push(null);
  return b;
};
SK.learned = S => Object.keys(D.SKILLS).filter(id => SK.slottable(id) && SK.eff(S, id));
SK.bar = S => SK.slots(S).filter(id => id && SK.eff(S, id));
SK.setSlot = function (S, i, id) {
  const b = SK.slots(S); const j = b.indexOf(id);
  if (j >= 0) b[j] = b[i]; // 已經在別格：兩格交換
  b[i] = id; S.bar = b;
};
SK.clearSlot = function (S, i) { const b = SK.slots(S); b[i] = null; S.bar = b; };
// 新學會的主動技能／靈氣自動放進第一個空格
SK.autoSlot = function (S, id) {
  if (!SK.slottable(id)) return -1;
  const b = SK.slots(S); if (b.includes(id)) return b.indexOf(id);
  const i = b.indexOf(null); if (i < 0) return -1;
  b[i] = id; S.bar = b; return i;
};
SK.auras = S => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].type === 'aura' && SK.eff(S, id));
// 第 24 輪：技能列裡的靈氣全部生效（不限個數）
SK.activeAuras = S => SK.bar(S).filter(id => D.SKILLS[id].type === 'aura');
// 讀檔：已經不存在的技能把點數退回來
SK.migrate = function (S) {
  let back = 0;
  for (const id of Object.keys(S.skills || {})) if (!D.SKILLS[id]) { back += S.skills[id]; delete S.skills[id]; }
  for (const id of Object.keys(S.skills || {})) if (S.skills[id] > D.SKILL_MAX) { back += S.skills[id] - D.SKILL_MAX; S.skills[id] = D.SKILL_MAX; }
  // 第 16 輪：升級改給 6 點 → 舊存檔補點數
  if (!S.sk6) { S.sk6 = 1; back += (D.SP_PER_LV - 1) * (S.lv || 1); }
  // 第 18 輪：六大體系整個翻新（舊技能全部退點）→ 重新開啟預設的 3 個體系
  S.treesOn = (S.treesOn || []).filter(x => D.TREES.some(t => t.id === x));
  if (!S.sk7) { S.sk7 = 1; S.treesOn = []; }
  if (!S.treesOn.length) S.treesOn = D.TREES_DEFAULT.slice();
  // 第 40 輪：夥伴學過、但已經不存在的技能（例如嗜血）拿掉，點數自動退回
  const ms = S.mate && S.mate.skills; if (ms) for (const id of Object.keys(ms)) if (!D.SKILLS[id]) delete ms[id];
  if (S.mate && Array.isArray(S.mate.bar)) S.mate.bar = S.mate.bar.filter(id => D.SKILLS[id]);
  S.sp += back; delete S.jsel;
  // 第 20 輪：技能列固定 6 格，靈氣也放進技能列（舊的靈氣選擇搬進空格）
  const old = (S.bar || []).filter(SK.slottable).concat((S.auras || []).filter(SK.slottable));
  S.bar = SK.slots({ bar: [...new Set(old)] }); delete S.auras;
  if (!S.bar.some(Boolean)) for (const id of SK.learned(S)) SK.autoSlot(S, id);
  return back;
};
// 學會的主動技能
SK.actives = S => Object.keys(D.SKILLS).filter(id => D.SKILLS[id].type === 'active' && SK.eff(S, id));

// 經驗值；回傳升了幾級
SK.gainXp = function (S, n) {
  let up = 0; S.xp += n;
  while (S.lv < D.LV_MAX && S.xp >= D.xpNeed(S.lv)) { S.xp -= D.xpNeed(S.lv); S.lv++; S.sp += D.SP_PER_LV; up++; }
  if (S.lv >= D.LV_MAX) S.xp = 0;
  return up;
};
})();
