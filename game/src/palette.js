// MOTHERLODE — one shared light language for the whole table.
// Every lamp on the table reads its state from here, so lit vs unlit
// always differs in BOTH colour and brightness, at any size.
// Levels: 0 off, 1 armed/ready, 2 locked/complete, 3 jackpot.
export const LIGHT = { OFF: 0, ARMED: 1, LOCKED: 2, JACKPOT: 3 };

export function lampFill(level, hue) {
  switch (level) {
    case LIGHT.JACKPOT: return '#fff3c4';
    case LIGHT.LOCKED: return '#ffd97a';
    case LIGHT.ARMED: return '#f0a832';
    default: return shade(hue);
  }
}

export function lampGlow(level) {
  switch (level) {
    case LIGHT.JACKPOT: return 26;
    case LIGHT.LOCKED: return 16;
    case LIGHT.ARMED: return 9;
    default: return 0;
  }
}

export function lampText(level) {
  return level === LIGHT.OFF ? '#6d5f4a' : '#1d1206';
}

// An unlit target keeps its ore hue but drops to dim desaturated slate,
// so the lit/unlit step is a brightness step first and a hue step second.
function shade(hue) {
  const map = {
    gold: '#5c4a26', ruby: '#5c352a', emerald: '#3d4a33',
    sapphire: '#33394e', quartz: '#57503f',
  };
  return map[hue] || '#4a4238';
}

// A lamp's drawn radius grows slightly with its level, so a lit lamp
// reads bigger as well as brighter at thumbnail size.
export function lampRadius(base, level) {
  return base + (level === LIGHT.JACKPOT ? 5 : level === LIGHT.LOCKED ? 3 : level === LIGHT.ARMED ? 1 : 0);
}
