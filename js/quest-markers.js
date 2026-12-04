// Use the quest's existing save fields, including items already exchanged.
(function () {
const S = () => G.S;
const done = (flag, item) => S().qs?.[flag] || G.QI.owned(item);
const hunter = () => !S().felyneGift || !done('hunterProof', 'hunterProof');
const carrier = () => !S().violaTp || !done('nautKey', 'nautKey');
const diploma = () => G.NC.allSaved() && !G.QI.owned('petDiploma');
const hunt = () => G.NC.allSaved() && !!(S().qitems?.petDiploma || S().cq) && (S().cq || 0) < 2;
const goddess = () => S().qitems?.atlanGem > 0 && !G.QI.owned('atlanTear');
const ammo = () => G.FQ.ammoShow();
const bounty = () => Object.keys(S().quests || {}).length > 0 || !S().stats?.bounty;
const church = () => G.FQ.tradeAvailable('church');
const checks = {
  guild: bounty, kmGuild: bounty, canalGuild: bounty, cyberGuild: bounty,
  church, kmNun: church, canalNun: church,
  egg: () => G.FQ.tradeAvailable('egg'),
  shuya: () => G.FQ.tradeAvailable('shuya'),
  canalMayor: () => !G.CF.unlocked(),
  canalDusk: ammo, abDusk: ammo, kmDusk: ammo, cyberDusk: ammo,
  huang: () => !S().huang?.open,
  paul: () => !S().horses?.includes('sandworm'),
  cabin: () => !!S().cards?.bigworm && !S().wesUp,
  felyne: hunter, hunter,
  viola: carrier, vgirl: carrier,
  jakt: () => !S().jaktTp && !G.QI.owned('catMedal'),
  kali: () => !done('dogMedal', 'dogMedal'),
  kmMimi: () => !G.NC.allSaved() || diploma(),
  kmJakt: () => diploma() || hunt(),
  kmSucc: () => S().cq === 2 && !G.QI.owned('succubusFlute'),
  kdOmu: () => !G.QI.owned('atlanGem'),
  kmBobaClerk: () => !G.QI.owned('leviTea'),
  canalGoddess: goddess, homeGoddess: goddess, kmGoddess: goddess, cyberGoddess: goddess,
  abKatya: () => S().qitems?.atlanGem > 0 && !S().seen?.katyaGem,
  cyberSq_motoko: () => G.FUEL.marker() || G.JAY?.marker(),
  nanamiEscort: () => G.MC.marker(),
  kcBenifaPz: () => G.CRYO.marker(),
  korakoShrine: () => !G.QI.owned('pinkOctopus'),
};
for (const student of G.D.KC_STUDENTS) checks[student.k] = () => !S().kcSaved?.[student.k];
G.questMarker = id => !!checks[id]?.();
G.questMarker.known = id => Object.hasOwn(checks, id);
})();
