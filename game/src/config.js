// Star Haul — tuning constants. One place for every number that shapes how
// the game feels, so balancing is a matter of editing values here, not logic.

export const VIEW = { width: 1280, height: 720 };

export const SHIP = {
  radius: 22,
  accel: 2600,
  maxSpeed: 520,
  drag: 4.2,
  // Mouse steering pulls the ship toward the pointer; keyboard adds thrust.
  mousePull: 14,
  invulnerableSeconds: 2.0,
};

export const SHARD = {
  radius: 11,
  fallSpeed: 95,
  sway: 42,
  points: 25,
  cargoMax: 5,
  // Seconds between shard spawns; tightens as the wave climbs.
  spawnEvery: 1.15,
  spawnTighten: 0.06,
  spawnFloor: 0.55,
};

export const ROCK = {
  radiusMin: 16,
  radiusMax: 42,
  speedMin: 70,
  speedMax: 150,
  // Seconds between rock spawns; tightens as the wave climbs.
  spawnEvery: 2.4,
  spawnTighten: 0.16,
  spawnFloor: 0.9,
  // A pass closer than this without touching pays a near-miss bonus.
  nearMissDistance: 46,
  nearMissPoints: 10,
};

export const BEACON = {
  radius: 64,
  // Points per unit of cargo banked at the beacon.
  pointsPerCargo: 100,
  // Extra points per combo step on a delivery.
  comboStep: 50,
  driftSpeed: 60,
};

export const WAVES = {
  // A wave ends after this many deliveries; the next wave is faster and busier.
  deliveriesPerWave: 3,
  speedGain: 0.12,
  bannerSeconds: 2.2,
};

export const LIVES = { start: 3 };

export const COLOURS = {
  spaceTop: '#070b1e',
  spaceBottom: '#12082e',
  star: '#cfe4ff',
  ship: '#37e6ff',
  shipGlow: '#0e7ea6',
  shard: '#ffd34d',
  shardCore: '#fff3c4',
  rock: '#b0563a',
  rockDark: '#6e2f1d',
  rockEdge: '#ffb199',
  beacon: '#7dffb0',
  beaconRing: '#2fbf71',
  danger: '#ff5470',
  text: '#f2f7ff',
  dimText: '#9db4d6',
  goldText: '#ffd34d',
};

export const SCORE = {
  // Flying through the beacon with a full hold pays a bonus on top.
  fullHoldBonus: 250,
};
