// 載入 art.js、art-world3.js 與 gear-paper-doll-pixels.js 後再載入此檔。
(function () {
  const { A, PAPER_DOLL_GEAR_PIXELS } = G;
  const sprites = new Map();
  function sprite(id) {
    if (!sprites.has(id)) {
      const [width, height, raw] = PAPER_DOLL_GEAR_PIXELS[id];
      const canvas = A.cv(width, height);
      const rgba = Uint8ClampedArray.from(atob(raw), value => value.charCodeAt(0));
      canvas.getContext('2d').putImageData(new ImageData(rgba, width, height), 0, 0);
      sprites.set(id, canvas);
    }
    return sprites.get(id);
  }

  A.registerGearArt('shield', {
    sunKite: () => sprite('sun-kite'),
    moonKite: () => sprite('moon-kite')
  });
  A.registerGearArt('lance', { spiralLance: () => sprite('spiral-lance') });

  const sword = A.sword;
  A.sword = id => id === 'bloodMoon' ? sprite('blood-moon-sword') : sword(id);

  const mounts = {
    goldenPegasus: 'gold-pegasus',
    silverPegasus: 'silver-pegasus'
  };
  const horse = A.horse, seat = A.mountSeat;
  A.horse = (id, frame = 0) => mounts[id] ? sprite(mounts[id] + '-' + frame % 4) : horse(id, frame);
  A.mountSeat = (id, frame) => mounts[id] ? { x: 29, y: 22 } : seat?.(id, frame);
})();
