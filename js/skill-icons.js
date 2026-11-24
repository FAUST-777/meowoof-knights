// Shared monochrome glyphs keep small combat and skill-tree buttons legible.
(function () {
const glyphs = {
  atk: 'M3 13l8-8 3 3-8 8H3zm6-6 3 3m1-7 4-1-1 4',
  aoe: 'M9 2v4m0 6v4M2 9h4m6 0h4M4 4l2 2m6 6 2 2M14 4l-2 2m-6 6-2 2',
  buff: 'M5 13l4-4 4 4M5 8l4-4 4 4',
  heal: 'M9 4v10M4 9h10',
  shield: 'M9 2l6 3v4c0 3-3 5-6 7-3-2-6-4-6-7V5z',
  summon: 'M3 4h12v11H3zM6 9h6m-3-3v6',
  boom: 'M2 10l4-2V4l4 2 4-2v4l3 3-5 1-3 4-2-4z',
  aura: 'M9 2l2 4 5 3-5 2-2 5-2-5-5-2 5-3z',
  passive: 'M9 3l6 6-6 6-6-6zm0 4v4',
};
G.skillIcon = s => `<svg class="ski" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[s.type] || glyphs[s.ai] || glyphs.atk}"/></svg>`;
})();
