// 賽博區世界王、召喚物和 Boss 卡。座標位於既有區域地形上。
(function (D) {
const missile = (n, cd, range, first, mul, r) => ({ n, cd, range, first, mul, r });
const cannon = (cd, range, first, mul, r) => ({ cd, range, first, mul, r, txt: '主砲轟炸！' });
// 參照冰雪遺跡、鸚鵡螺號與凱莫堡後段卡片。每張卡只有一種能力，以固定步幅升到 ★5。
const designs = [
  {
    id: 'cyberAdam', x: -294, z: -2258, lv: 151, respawn: 260,
    mob: { n: '人造人 牙當-碎骨', hp: 15000, atk: 220, def: 145, spd: 4.6, h: 2.95, range: 7, gap: 1.55, ranged: '#ff9577',
      mslSk: missile(5, 8, 17, 3.7, .73, 2.4),
      sectorSk: { cd: 5.5, first: 1.15, range: 9, halfAngle: .53, delay: .82, mul: 2, txt: '碎骨散彈！' } },
    card: { eff: 'critDmg', v: 32, step: 17, skill: '肩後的飛彈垂直升空再俯衝。散彈開火前，正面地面會出現紅色扇形。' },
  },
  {
    id: 'cyberSnail', x: 42, z: -2525, lv: 153, respawn: 280,
    mob: { n: '賽博蝸牛', hp: 20000, atk: 182, def: 191, spd: 2.35, h: 3.35, range: 3.8, gap: 1.5,
      mslSk: missile(7, 8.5, 17, 3.1, .65, 2.9),
      summon: ['cyberSnailBot'], sumFirst: 0, sumN: 20, sumMax: 20, sumCd: 19, sumTxt: '機器小蝸牛 ×{n}！' },
    card: { eff: 'defP', v: 17, step: 9, skill: '鎖定玩家後立即放出 20 隻機器小蝸牛，殼上的飛彈台會跟著發射。' },
  },
  {
    id: 'cyberCity', x: -294, z: -2510, lv: 158, respawn: 330,
    mob: { n: '暴走移動城市', hp: 31000, atk: 243, def: 194, spd: 2.6, h: 5.7, rad: 1.9, range: 4.6, gap: 1.75,
      mslSk: missile(8, 9.7, 20, 3.3, .71, 3),
      gunSk: { n: 8, cd: 5.9, range: 12, first: 1.1, mul: .48, txt: '副砲掃射！' },
      cannonSk: cannon(10.8, 19, 6.1, 2.25, 4.4) },
    card: { eff: 'hpP', v: 23, step: 12, skill: '以蜘蛛機械腳移動。主砲轟炸紅圈、副砲連射，飛彈從城樓升空。' },
  },
  {
    id: 'cyberCarrier', x: 210, z: -2510, lv: 159, respawn: 340,
    mob: { n: '賽博陸地航母', hp: 34000, atk: 236, def: 204, spd: 2.25, h: 6, rad: 2.05, deckDrones: 5, range: 4.8, gap: 1.85,
      mslSk: missile(7, 9.8, 20, 4.7, .7, 3.1),
      cannonSk: cannon(11.5, 19, 2.4, 2.3, 4.8),
      summon: ['cyberCarrierDrone'], sumFirst: .6, sumN: 8, sumMax: 12, sumCd: 16, sumTxt: '無人機升空 ×{n}！' },
    card: { eff: 'skillDmg', v: 42, step: 21, skill: '履帶載著飛行甲板前進，派出無人機，並以飛彈及主砲支援。' },
  },
  {
    id: 'cyberJelly', x: 201, z: -2342, lv: 155, respawn: 290,
    mob: { n: '賽博僧帽水母', hp: 18000, atk: 219, def: 133, spd: 3.6, h: 3.65, fly: true, range: 7, gap: 1.7, ranged: '#bd91ff',
      cannonSk: cannon(5.9, 17, 1.2, 2, 3.9) },
    card: { eff: 'cdr', v: 12, step: 5, skill: '半透明機械浮囊托著頭頂主砲，停在紅圈內會被轟炸。' },
  },
  {
    id: 'cyberCroc', x: -126, z: -2174, lv: 157, respawn: 310,
    mob: { n: '生化異變體-海葵鱷魚', hp: 24500, atk: 320, def: 168, spd: 5.35, h: 3.2, range: 3.1, gap: 1.25,
      sectorSk: { cd: 5.9, first: 1.1, range: 6, halfAngle: 1.1, delay: .66, mul: 2.4, txt: '圓鋸觸手橫掃！' } },
    card: { eff: 'atkP', v: 18, step: 10, skill: '靠近後用重咬和海葵觸手的圓鋸橫掃，近戰傷害極高。' },
  },
];
for (const { id, x, z, lv, respawn, mob, card } of designs) {
  D.MOBS[id] = { ...mob, boss: true, cyber: true };
  D.CARDS[id] = card;
  D.FOREST.bosses.push({ id, x, z, lv, respawn, cyber: true, noMap: true });
}
Object.assign(D.MOBS, {
  cyberSnailBot: { n: '機器小蝸牛', cyber: true, hp: 925, atk: 73, def: 34, spd: 3.6, range: 1.9, gap: 1.34, h: 1.15 },
  cyberCarrierDrone: { n: '航母無人機', cyber: true, hp: 710, atk: 69, def: 28, spd: 6.5, range: 7, gap: 1.45, h: 1, fly: true, ranged: '#67dfff' },
});
})(G.D);
