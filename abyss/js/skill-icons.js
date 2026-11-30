// Original Nautilus skill sigils: dark steel, engraved edges and tree-specific enamel.
const trees={
  m:{accent:'#79d8ed',light:'#d5f7ff',shadow:'#174557'},
  d:{accent:'#e9b65d',light:'#fff0b4',shadow:'#55401d'},
  c:{accent:'#ef795f',light:'#ffe0b2',shadow:'#642d29'},
  g:{accent:'#cf737c',light:'#ffd0bc',shadow:'#542332'},
  w:{accent:'#65c6c7',light:'#d0fff0',shadow:'#16424b'},
  s:{accent:'#f6a3c8',light:'#ffe6f2',shadow:'#5a2347'}, // 第 124 輪：海綿與海星（GPT 那批之後才加的體系，照同樣風格補畫）
};

// Each glyph is a compact original SVG drawing. The shared shield frame gives the
// full set a consistent dark-fantasy ARPG finish while the silhouettes stay legible at 42px.
const glyphs={
  m1:'<path d="M32 13c-7 8-12 14-12 21a12 12 0 0 0 24 0c0-7-5-13-12-21Z"/><path d="M27 35c1-4 4-7 5-8 3 4 5 7 5 10a5 5 0 0 1-10 0" fill="currentColor" opacity=".28"/>',
  m2:'<path d="M32 48S15 38 15 27c0-8 10-12 17-3 7-9 17-5 17 3 0 11-17 21-17 21Z"/><path d="M20 20l-5-5m34 5 5-5M32 13V8"/>',
  m3:'<path d="M20 41 35 26l9 9-15 15-9-9Z"/><path d="M35 26l3-9 4 7 8 2-7 4m-23 11-7 2 2-7"/><path d="M17 20l-3-5m35 29 5 3"/>',
  m4:'<path d="M32 12 44 18v13c0 8-5 14-12 20-7-6-12-12-12-20V18l12-6Z"/><circle cx="32" cy="29" r="7"/><path d="M32 18v4m0 14v4M21 29h4m14 0h4M32 29l8-8"/>',
  m5:'<path d="M17 22h30M17 42h30M23 22v20m18-20v20"/><path d="m25 17 7-6 7 6m-14 30 7 6 7-6"/><path d="M28 26h8v12h-8z"/>',
  m6:'<circle cx="32" cy="32" r="17"/><circle cx="32" cy="32" r="4"/><path d="M31 28c-2-5-7-7-11-5l5 8m11-3c2-5 7-7 11-5l-5 8m-11 4c-4 3-5 9-2 12l5-7m3-5c4 3 5 9 2 12l-5-7"/>',
  m7:'<path d="M32 11 37 25 52 26 41 35 45 50 32 42 19 50 23 35 12 26 27 25Z"/><path d="m32 20 2 8 8 1-6 5 2 8-6-5-6 5 2-8-6-5 8-1Z"/>',
  m8:'<path d="m19 46 12-29 14 8-12 29-14-8Z"/><path d="m31 17 3-8 5 9m-20 28-7 5 8 1m10-24 8 5-7 17"/>',
  m9:'<path d="M32 10c-5 7-13 10-13 21 0 12 7 20 13 23 6-3 13-11 13-23 0-11-8-14-13-21Z"/><path d="M32 18v29m-7-18h14M20 19l-6-5m30 5 6-5M22 45l-6 5m26-5 6 5"/><circle cx="32" cy="31" r="4"/>',
  m10:'<path d="m18 44 10-24 4 12 5-19 9 31-11-7-6 11-11-4Z"/><path d="m13 20 5 3m-1-10 4 5m30 2-5 3m1-10-4 5"/>',
  d1:'<path d="M14 31 23 22h18l9 9-9 11H23l-9-11Z"/><circle cx="32" cy="31" r="6"/><path d="M22 23 17 15h9l6 7m10 1 5-8h-9l-6 7M24 42l-5 8m21-8 5 8"/>',
  d2:'<path d="M32 11 48 18v12c0 10-7 17-16 23-9-6-16-13-16-23V18l16-7Z"/><path d="m24 32 5 5 11-12"/><path d="M21 21h22"/>',
  d3:'<path d="M32 14v35M14 32h36M19 19l26 26m0-26L19 45"/><path d="M32 19c-5 5-7 9-7 13a7 7 0 0 0 14 0c0-4-2-8-7-13Z"/>',
  d4:'<path d="M18 17h28v30H18zM24 12h16v5H24zM23 23h18M23 29h18M23 35h18"/><path d="M25 41h14m-7-18v16"/><circle cx="32" cy="42" r="3"/>',
  d5:'<circle cx="32" cy="32" r="18"/><circle cx="32" cy="32" r="5"/><path d="M32 14c9 3 10 8 4 14m14 4c-3 9-8 10-14 4m-4 14c-9-3-10-8-4-14M14 32c3-9 8-10 14-4"/><path d="m41 17 6-4m-1 9 4-1m-4 30-6-4m10-4-1-4"/>',
  d6:'<path d="M32 13 46 19v14c0 9-6 15-14 20-8-5-14-11-14-20V19l14-6Z"/><circle cx="32" cy="31" r="10"/><path d="M32 23v8l6 4m-13 5-5 5m22-5 5 5"/>',
  d7:'<path d="M18 43 43 18l5 5-25 25-5-5Z"/><path d="m18 43-6 7 10-2m14-24 5 5m-10-1 5 5m-9-1 5 5"/><path d="m41 14 8 8m-5-11 8 8"/>',
  d8:'<path d="M15 32c8-13 26-13 34 0-8 13-26 13-34 0Z"/><circle cx="32" cy="32" r="7"/><path d="M32 11v8m0 26v8M11 32h8m26 0h8M17 17l6 6m18 18 6 6m0-30-6 6M23 41l-6 6"/>',
  d9:'<path d="M19 20h26v24H19z"/><path d="M24 26h16m-16 6h16m-16 6h10"/><path d="M32 13v8m0 23v8m-20-20h8m24 0h8"/><circle cx="32" cy="32" r="3"/>',
  d10:'<path d="M32 10 37 24 51 27 40 35 43 50 32 42 21 50 24 35 13 27 27 24Z"/><path d="m32 17 2 9 8 2-6 5 2 9-6-5-6 5 2-9-6-5 8-2Z"/><path d="M32 4v5m22 23h-4M14 32h-4m38-17-4 4M20 45l-4 4"/>',
  c1:'<circle cx="32" cy="32" r="13"/><circle cx="32" cy="32" r="5"/><path d="M32 10v9m0 26v9M10 32h9m26 0h9M17 17l6 6m18 18 6 6m0-30-6 6M23 41l-6 6"/>',
  c2:'<path d="M20 45V27h24v18M17 27h30l-4-10H21l-4 10Z"/><path d="M25 17v-5m7 5V9m7 8v-5M25 34h14m-12 6h10"/>',
  c3:'<path d="M32 11 36 24 50 25 40 34 43 49 32 41 21 49 24 34 14 25 28 24Z"/><circle cx="32" cy="31" r="5"/><path d="M32 19v6m0 12v6m-12-12h7m10 0h7"/>',
  c4:'<path d="M18 44 23 20l9 8 9-8 5 24-14 7-14-7Z"/><path d="M23 20 18 15m23 5 5-5M32 28v15m-6-8 6 4 6-4"/>',
  c5:'<path d="M15 38 31 17l5 8 12 3-8 6-2 13-7-8-11 4-5-5Z"/><path d="m30 18 2-8 6 8m-19 22-7 3m33-13 7-4"/><circle cx="33" cy="31" r="3"/>',
  c6:'<path d="M32 12c-11 0-19 8-19 19 0 10 8 19 19 19 5 0 9-2 12-5-8 1-15-5-15-13s7-14 15-13c-3-4-7-7-12-7Z"/><path d="m34 21 3 7 7 1-5 5 1 7-8-4-6 3 2-7-5-5 7-1Z"/>',
  c7:'<circle cx="32" cy="32" r="15"/><path d="M32 17v30m-15-15h30M21 21l22 22m0-22L21 43"/><path d="m28 24 4-7 4 7m-4 23-4-7m-8-8 7-4m15 4-7 4"/>',
  c8:'<path d="M17 20 32 12l15 8v18l-15 9-15-9V20Z"/><path d="M24 25h16m-8-8v27M22 20l20 18"/><circle cx="32" cy="31" r="5"/>',
  c9:'<path d="M18 40V27h28v13M15 27h34l-6-12H21l-6 12Z"/><path d="M24 27v-9m8 9V11m8 9v-2M25 34h14"/><path d="m32 6 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z"/>',
  c10:'<path d="M18 44 24 20h16l6 24-14 7-14-7Z"/><path d="M32 40c-5-5-5-10 0-15 5 5 5 10 0 15Zm0-15v-8m-12 5-4-5m28 5 4-5"/><path d="M25 19h14"/>',
  g1:'<path d="M18 16c7 0 11 4 11 10 0 4-2 6-6 9l-7 7 5 5 8-8c4-4 6-8 6-13 0-9-7-15-17-15Z"/><path d="m34 24 14 14m-7-1 7-7m-4 11 7-7"/>',
  g2:'<path d="M15 36h25l9 8H25l-10-8Z"/><path d="M22 31 32 13l5 4-6 15m-3-10 10 6m-20 8-5-6"/><path d="M38 13h10m-5-5 5 5-5 5"/>',
  g3:'<path d="M32 13c-8 0-14 6-14 14 0 11 14 24 14 24s14-13 14-24c0-8-6-14-14-14Z"/><path d="M26 23c3 3 9 3 12 0m-11 7c2 2 6 2 9 0m-6-11v10"/>',
  g4:'<path d="m19 47 15-29 11 6-15 29-11-6Z"/><path d="m34 18 1-9 6 12m-22 26-7 2 7 4m17-25-8-4m4 12-8-4"/>',
  g5:'<path d="M14 42c8-1 12-5 12-11s-4-10-12-11m36 22c-8-1-12-5-12-11s4-10 12-11"/><path d="M24 32h16m-8-17v34M21 19l5 5m17 16 5 5m0-26-5 5M26 40l-5 5"/>',
  g6:'<path d="M15 27h25l8 5v7l-8 5H15z"/><path d="M23 27v-7h15v7M23 44v6h13v-6m-17-8h25"/><path d="M50 23v18m-4-15 4-4 4 4"/>',
  g7:'<path d="M25 12h14l-2 9H27l-2-9Zm2 9h10v25a5 5 0 0 1-10 0V21Z"/><path d="M29 33c4-4 6 4 10 0M30 40h8"/><circle cx="32" cy="16" r="2"/>',
  g8:'<path d="M16 19h32l-4 28H20l-4-28Z"/><path d="m24 19 8-9 8 9M22 28h20m-16 8h12"/><path d="M32 26v12m-5-6h10"/>',
  g9:'<circle cx="22" cy="33" r="5"/><circle cx="42" cy="33" r="5"/><circle cx="32" cy="20" r="4"/><path d="m26 30 4-7m8 7-4-7m-7 13-5 7m16-7 5 7m-11-8v13"/><path d="M17 15c4-5 9-7 15-7s11 2 15 7"/>',
  g10:'<path d="M32 9 39 20l13 2-9 9 2 14-13-6-13 6 2-14-9-9 13-2Z"/><path d="M21 31h22M32 20v25m-8-18 16 11m0-11L24 39"/>',
  w1:'<path d="M15 46V28l17-14 17 14v18H15Z"/><path d="M21 46V31l11-9 11 9v15M28 46V35h8v11M11 49h42"/><path d="M20 26 16 20m28 6 4-6"/>',
  w2:'<path d="M15 33c4-12 30-12 34 0-4 12-30 12-34 0Z"/><path d="M24 26c2 4 2 10 0 14m16-14c-2 4-2 10 0 14M19 32h26m-13-5v11"/><circle cx="32" cy="33" r="4"/>',
  w3:'<path d="M13 39h38l-4 8H17l-4-8Z"/><path d="M21 39V23h22v16M26 23v-6h12v6m-6 0v12"/><path d="m26 32 6 5 6-5"/>',
  w4:'<path d="M12 32c6-13 18-18 31-13l9 13-9 13c-13 5-25 0-31-13Z"/><path d="M52 32h5m-29-5c7 0 12 2 17 5-5 3-10 5-17 5m-8-10-5-6m5 22-5 6"/><circle cx="23" cy="29" r="2"/>',
  w5:'<path d="M14 39c9-2 13-5 14-11 1-5-2-8-8-9m5 30c9-3 15-8 17-16 2-7 0-12-5-17"/><path d="M34 14h9v9M22 44h9v9"/><path d="m33 32 8-8m-8 8 8 8"/>',
  w6:'<path d="M16 15h32v34H16z"/><path d="M23 15v34m18-34v34M16 24h32m-32 17h32"/><path d="m25 32 5 5 11-12"/>',
  w7:'<path d="M32 11 37 25 51 26 40 35 44 49 32 41 20 49 24 35 13 26 27 25Z"/><path d="M32 18v10m0 8v8m-9-12h7m5 0h7"/><path d="M18 13 14 9m32 4 4-4"/>',
  w8:'<path d="M17 18h30v29H17z"/><path d="M23 12h18v6M23 26h18m-18 7h11m-11 7h15"/><path d="m36 31 4 4-4 4m-7-8v8"/>',
  w9:'<path d="M16 37h32l-5 10H21l-5-10Z"/><path d="M21 37V22l11-8 11 8v15M27 24h10v13"/><path d="M12 50h40M25 47v4m14-4v4"/>',
  w10:'<path d="M32 10 48 17v15c0 10-7 17-16 22-9-5-16-12-16-22V17l16-7Z"/><path d="M22 29c5-8 15-8 20 0-5 8-15 8-20 0Zm10-7v14"/><path d="M26 42h12m-6-5v10"/>',
  s1:'<path d="M20 34c0-9 5-16 12-16s12 7 12 16"/><path d="M20 34c-3 4-4 9-1 12m7-12c-1 5 0 9 2 12m8-12c1 5 0 9-2 12m8-12c3 4 4 9 1 12"/><path d="m25 25 4 4m0-4-4 4m10-4 4 4m0-4-4 4"/><path d="M27 34c3-2 7-2 10 0"/>',
  s2:'<path d="M20 36c0-9 5-15 12-15s12 6 12 15"/><path d="M20 36c-3 4-3 8 0 11m7-11v11m10-11v11m7-11c3 4 3 8 0 11"/><circle cx="27" cy="29" r="1.6" fill="currentColor"/><circle cx="37" cy="29" r="1.6" fill="currentColor"/><path d="M29 11a5 5 0 1 1 6 6v2h-4v-2a5 5 0 0 1-2-6Z"/><path d="M45 15l3-2m-32 2-3-2"/>',
  s3:'<path d="M18 32c0-10 6-17 14-17s14 7 14 17"/><path d="M18 32c-4 6-6 11-2 16m8-16c-2 7-1 12 3 16m10-16c2 7 1 12-3 16m11-16c4 6 6 11 2 16"/><circle cx="26" cy="26" r="2.4" fill="currentColor"/><circle cx="38" cy="26" r="2.4" fill="currentColor"/>',
  s4:'<path d="M19 30c0-7 6-11 13-11s13 4 13 11Z"/><path d="M18 34h28M19 38h26M20 42c0 3 3 5 12 5s12-2 12-5Z"/><path d="M14 22c-4-3-3-8 1-10m-1 10 5-1m31 1c4-3 3-8-1-10m1 10-5-1"/><path d="M27 24h1m5-2h1m4 3h1"/>',
  s5:'<path d="m32 14 7 12h-5"/><path d="M39 26 33 17l-6 10"/><path d="M47 39H33l3 5"/><path d="m33 39 3-6m-14 6-7-12 5-3"/><path d="m15 27 6 10h8"/><path d="M47 39 41 29"/>',
  s6:'<path d="M12 34c8-8 22-10 36-4l6-6-1 10 1 10-6-5c-12 6-26 4-36-5Z"/><path d="M30 26l3-9 5 10"/><circle cx="21" cy="33" r="1.4" fill="currentColor"/><path d="M28 36h1m4-3h1m4 4h1m-9 1h1"/>',
  s7:'<path d="M18 30c0-9 6-15 14-15s14 6 14 15c-4 2-9 3-14 3s-10-1-14-3Z"/><path d="M22 33c-2 5 2 8 0 14m6-13c-1 6 2 9 0 15m8-15c1 6-2 9 0 15m6-14c2 5-2 8 0 14"/><path d="M25 24c2-3 5-4 8-4" opacity=".7"/>',
  s8:'<circle cx="28" cy="31" r="14"/><path d="M22 34c0-6 3-9 7-9s6 3 6 7-3 7-7 7"/><path d="M26 28l-2-4 4 2m5-2 2-3 1 4"/><circle cx="30" cy="30" r="1.2" fill="currentColor"/><path d="M42 36c7-2 10-10 6-16-3-4-8-2-7 3"/><path d="M20 22c2-2 4-3 6-3" opacity=".6"/>',
  s9:'<path d="M32 26c-8 0-12 6-12 13s5 11 12 11 12-4 12-11-4-13-12-13Z"/><path d="m24 32 16 13m0-13L24 45m4-15 12 10m-16 0 12-10"/><path d="M32 26c-3-5-8-8-12-8 4 1 7 4 8 8m4 0c3-6 8-9 12-9-4 2-7 5-8 9m-4 0v-14"/>',
  s10:'<path d="M14 36c7-1 12-4 16-10 3-4 7-6 11-5l5-3-1 5c2 3 2 7-1 11-4 6-12 9-22 8l-6 4 2-6Z"/><path d="M30 26c-3-5-9-8-15-7 3 4 8 7 14 8"/><path d="M45 21h4"/><circle cx="41" cy="24" r="1.2" fill="currentColor"/><path d="M47 36c3 1 5 3 6 6m-8-3c2 2 3 4 3 7"/>',
};

let serial=0;
export function skillIcon(id,size=''){
  const key=String(id||'');
  const glyph=glyphs[key]||'<path d="M32 14v36m-18-18h36m-31-13 26 26m0-26L19 45"/>';
  const tree=trees[key[0]]||trees.m,uid=`naut-sigil-${++serial}`;
  return `<svg class="naut-sigil ${size}" viewBox="0 0 64 64" role="img" aria-label="${key}" focusable="false">
    <defs>
      <linearGradient id="${uid}-steel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b9c3c7"/><stop offset=".18" stop-color="#4c5961"/><stop offset=".53" stop-color="#141c22"/><stop offset=".8" stop-color="#5a6265"/><stop offset="1" stop-color="#11171d"/></linearGradient>
      <linearGradient id="${uid}-gold" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff1bc"/><stop offset=".25" stop-color="#bd9250"/><stop offset=".6" stop-color="#59402a"/><stop offset="1" stop-color="#e7c47e"/></linearGradient>
      <radialGradient id="${uid}-core"><stop stop-color="${tree.shadow}"/><stop offset=".75" stop-color="#10171d"/><stop offset="1" stop-color="#070c11"/></radialGradient>
      <filter id="${uid}-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <path d="M32 2.8 53.5 10v14c0 17-7.8 28.5-21.5 37C18.3 52.5 10.5 41 10.5 24V10L32 2.8Z" fill="#080e13" stroke="#05080b" stroke-width="2"/>
    <path d="M32 4.8 51.5 11v13c0 15.4-7 26.1-19.5 34C19.5 50.1 12.5 39.4 12.5 24V11L32 4.8Z" fill="url(#${uid}-steel)" stroke="url(#${uid}-gold)" stroke-width="1.7"/>
    <path d="M32 9 46.5 13.7v10.5c0 12.7-5.2 21-14.5 27.6-9.3-6.6-14.5-14.9-14.5-27.6V13.7L32 9Z" fill="url(#${uid}-core)" stroke="${tree.accent}" stroke-opacity=".68" stroke-width="1"/>
    <path d="M32 11.8v3m-12.7 1.6 2.4 2.1m19-2.1-2.4 2.1M17.5 29h3m26-0h-3M21.2 42l2.7-1.3m16.2 0 2.7 1.3" fill="none" stroke="url(#${uid}-gold)" stroke-width="1.1"/>
    <path d="M15.3 13.1 21 14.8m27.7-1.7L43 14.8M13.7 24h4m28.6 0h4M19 47l3.1-2.7m23 2.7L42 44.3" fill="none" stroke="${tree.light}" stroke-opacity=".6" stroke-width=".7"/>
    <g fill="none" stroke="${tree.light}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" color="${tree.accent}" filter="url(#${uid}-glow)">${glyph}</g>
    <path d="M28 57.5 32 55l4 2.5-4 2-4-2Z" fill="url(#${uid}-gold)"/>
    <circle cx="16" cy="15" r="1.15" fill="${tree.light}"/><circle cx="48" cy="15" r="1.15" fill="${tree.light}"/>
  </svg>`;
}

export const SKILL_ICON_IDS=Object.keys(glyphs);
