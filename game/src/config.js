// MOTHERLODE — table constants: dimensions, palette anchors, scoring values.
// One place holds every number the rest of the table reads, so a tune here
// moves the whole game at once and no module carries a magic copy.
export const TABLE = {
  width: 720,
  height: 1080,
  hudHeight: 64,
  playTop: 76,
  playLeft: 28,
  playRight: 640,
  laneLeft: 648,
  laneRight: 700,
  ballRadius: 13,
  gravity: 2300,
  maxSpeed: 1500,
  flipperLength: 102,
  flipperRest: 0.52,
  flipperUp: -0.42,
  flipperSnap: 0.055,
  substeps: 4,
  fixedDt: 1 / 240,
};

export const COLORS = {
  rockDeep: '#171009',
  rockMid: '#241a10',
  rockLight: '#3a2c1a',
  timber: '#6b4423',
  timberDark: '#4a2d15',
  timberLight: '#8a5c30',
  railIron: '#8d8578',
  gold: '#f5b942',
  goldBright: '#ffd97a',
  goldWhite: '#fff3c4',
  ruby: '#e05a3a',
  emerald: '#7fb069',
  sapphire: '#5a7fd6',
  quartz: '#e8e0d0',
  slate: '#4a4238',
  slateDim: '#2e2820',
  lampAmber: '#f0a832',
  textWarm: '#f7e8c8',
  textDim: '#b9a684',
  danger: '#ff5a3c',
  chalk: '#f2e7c9',
};

export const SCORE = {
  bumper: 250,
  node: 500,
  nodeBranchBonus: 2500,
  dropTarget: 750,
  mineBankBonus: 10000,
  spinnerTick: 100,
  rampMotherlode: 5000,
  rampHaulage: 3000,
  skillShotTier1: 10000,
  skillShotTier2: 25000,
  skillShotTier3: 50000,
  shaftComplete: 15000,
  ingot: 2000,
  fuseLit: 5000,
  jackpotBase: 50000,
  slingshot: 150,
  rollover: 250,
  cartFullBonus: 7500,
};

// Staged proof numbers. Every shot's score is the sum of its own ledger,
// so the proof screen, the HUD and the high-score table always agree.
export const PROOF = {
  shots: [
    { score: 95000, ball: 1, depth: 2, shafts: 1, fuses: 0, mine: 2 },
    { score: 310000, ball: 2, depth: 3, shafts: 2, fuses: 1, mine: 3 },
    { score: 520000, ball: 2, depth: 4, shafts: 3, fuses: 2, mine: 4 },
    { score: 980000, ball: 3, depth: 5, shafts: 4, fuses: 3, mine: 4 },
  ],
  // Ledger for the shot-3 proof screen. Must sum to 520,000 exactly.
  ledger: [
    ['ORE VEINS', 182000],
    ['BLASTING CAPS', 42000],
    ['RAMPS', 118000],
    ['SHAFT TOUR', 68000],
    ['M-I-N-E BANK', 40000],
    ['DEPTH BONUS', 70000],
  ],
  // High-score table, exactly five rows. The staged run sits 5th at 520,000
  // in shot 3 and climbs to 3rd at 980,000 in shot 4, chasing 1,050,000.
  highScores: [
    { name: 'GOLDIE', score: 1240000 },
    { name: 'PROSPECT', score: 1050000 },
    { name: 'PICKAXE', score: 860000 },
    { name: 'LANTERN', score: 640000 },
    { name: 'YOU', score: 520000 },
  ],
};

export const SHAFTS = [
  { key: 'gold', name: 'GOLD GALLERY', color: '#f5b942', branch: 'gold' },
  { key: 'ruby', name: 'RUBY CUT', color: '#e05a3a', branch: 'ruby' },
  { key: 'emerald', name: 'EMERALD DRIFT', color: '#7fb069', branch: 'emerald' },
  { key: 'sapphire', name: 'SAPPHIRE SHAFT', color: '#5a7fd6', branch: 'sapphire' },
  { key: 'quartz', name: 'QUARTZ TUNNEL', color: '#e8e0d0', branch: 'quartz' },
];

export const NODES = [
  // gold branch — upper lattice
  { id: 'g1', x: 292, y: 468, ore: 'gold', label: 'GOLD' },
  { id: 'g2', x: 348, y: 496, ore: 'gold', label: 'GOLD' },
  { id: 'g3', x: 404, y: 468, ore: 'gold', label: 'GOLD' },
  { id: 'g4', x: 458, y: 498, ore: 'gold', label: 'GOLD' },
  // ruby branch — left lattice
  { id: 'r1', x: 246, y: 560, ore: 'ruby', label: 'RUBY' },
  { id: 'r2', x: 296, y: 598, ore: 'ruby', label: 'RUBY' },
  { id: 'r3', x: 350, y: 566, ore: 'ruby', label: 'RUBY' },
  // emerald branch — right lattice
  { id: 'e1', x: 420, y: 598, ore: 'emerald', label: 'EMERALD' },
  { id: 'e2', x: 472, y: 566, ore: 'emerald', label: 'EMERALD' },
  { id: 'e3', x: 522, y: 600, ore: 'emerald', label: 'EMERALD' },
  // sapphire branch — lower lattice
  { id: 's1', x: 296, y: 682, ore: 'sapphire', label: 'SAPPHIRE' },
  { id: 's2', x: 356, y: 706, ore: 'sapphire', label: 'SAPPHIRE' },
  { id: 's3', x: 416, y: 682, ore: 'sapphire', label: 'SAPPHIRE' },
  // quartz branch — a small rich cluster, upper right
  { id: 'q1', x: 528, y: 470, ore: 'quartz', label: 'QUARTZ' },
  { id: 'q2', x: 570, y: 512, ore: 'quartz', label: 'QUARTZ' },
  { id: 'q3', x: 520, y: 530, ore: 'quartz', label: 'QUARTZ' },
];

export const BUMPERS = [
  { x: 268, y: 300, r: 27, label: 'CAP 1' },
  { x: 412, y: 288, r: 27, label: 'CAP 2' },
  { x: 340, y: 382, r: 27, label: 'CAP 3' },
];
