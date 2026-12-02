// Star Haul — the game itself: states, scoring, collisions, waves and the
// rules that make risk pay. Entities move in entities.js; this file decides
// what their meetings mean.

import {
  BEACON,
  COLOURS,
  LIVES,
  ROCK,
  SCORE,
  SHARD,
  SHIP,
  VIEW,
  WAVES,
} from './config.js';
import {
  burst,
  createBeacon,
  createParticles,
  createShip,
  createStarfield,
  mulberry32,
  spawnRock,
  spawnShard,
  steerShip,
  thrustParticles,
  updateBeacon,
  updateParticles,
  updateRock,
  updateShard,
  updateStarfield,
} from './entities.js';
import {
  playDelivery,
  playGameOver,
  playHit,
  playLaunch,
  playNearMiss,
  playPickup,
  playWave,
} from './audio.js';

export const STATES = {
  TITLE: 'title',
  PLAYING: 'playing',
  GAME_OVER: 'gameover',
};

export function createWorld(seed) {
  const random = mulberry32(seed >>> 0 || (Date.now() % 2147483647));
  return {
    state: STATES.TITLE,
    time: 0,
    random,
    ship: createShip(),
    beacon: createBeacon(),
    shards: [],
    rocks: [],
    particles: createParticles(),
    stars: createStarfield(random, 110),
    score: 0,
    bestCombo: 0,
    combo: 0,
    cargo: 0,
    hulls: LIVES.start,
    wave: 1,
    deliveries: 0,
    caught: 0,
    nearMisses: 0,
    shardTimer: 0.4,
    rockTimer: 1.6,
    shake: 0,
    flash: 0,
    banner: '',
    bannerUntil: 0,
    floaters: [],
    highScore: 0,
  };
}

function addFloater(world, x, y, text, colour) {
  world.floaters.push({ x, y, text, colour, age: 0, life: 1.1 });
}

function showBanner(world, text, seconds) {
  world.banner = text;
  world.bannerUntil = world.time + seconds;
}

function waveSpeed(world) {
  return 1 + (world.wave - 1) * WAVES.speedGain;
}

function spawnRates(world) {
  return {
    shardEvery: Math.max(
      SHARD.spawnFloor,
      SHARD.spawnEvery - (world.wave - 1) * SHARD.spawnTighten,
    ),
    rockEvery: Math.max(
      ROCK.spawnFloor,
      ROCK.spawnEvery - (world.wave - 1) * ROCK.spawnTighten,
    ),
  };
}

export function startGame(world) {
  const keepStars = world.stars;
  const highScore = Math.max(world.highScore, world.score);
  const fresh = createWorld((Date.now() % 2147483647) || 7);
  fresh.stars = keepStars;
  fresh.highScore = highScore;
  Object.assign(world, fresh);
  world.state = STATES.PLAYING;
  showBanner(world, 'WAVE 1 — HAUL THE SHARDS', WAVES.bannerSeconds);
  playLaunch();
}

function bankCargo(world) {
  const cargo = world.cargo;
  if (cargo <= 0) return;
  world.combo += 1;
  world.bestCombo = Math.max(world.bestCombo, world.combo);
  const base = cargo * BEACON.pointsPerCargo;
  const comboBonus = (world.combo - 1) * BEACON.comboStep;
  const fullBonus = cargo >= SHARD.cargoMax ? SCORE.fullHoldBonus : 0;
  const gained = base + comboBonus + fullBonus;
  world.score += gained;
  world.deliveries += 1;
  world.cargo = 0;
  const bx = world.beacon.x;
  const by = world.beacon.y;
  burst(world.particles, bx, by, COLOURS.beacon, 26, 260);
  burst(world.particles, bx, by, COLOURS.shard, 14, 180);
  addFloater(world, bx, by - 70, `+${gained}`, COLOURS.goldText);
  if (fullBonus > 0) addFloater(world, bx, by - 96, 'FULL HOLD BONUS', COLOURS.beacon);
  if (world.combo >= 2) addFloater(world, bx, by - 44, `COMBO x${world.combo}`, COLOURS.beacon);
  playDelivery(world.combo);

  if (world.deliveries % WAVES.deliveriesPerWave === 0) {
    world.wave += 1;
    showBanner(world, `WAVE ${world.wave} — FASTER, BUSIER`, WAVES.bannerSeconds);
    playWave();
  }
}

function takeHit(world, rock) {
  world.hulls -= 1;
  world.combo = 0;
  world.shake = 14;
  world.flash = 0.55;
  const lost = Math.ceil(world.cargo / 2);
  world.cargo -= lost;
  burst(world.particles, world.ship.x, world.ship.y, COLOURS.danger, 30, 320);
  burst(world.particles, world.ship.x, world.ship.y, COLOURS.ship, 16, 220);
  addFloater(world, world.ship.x, world.ship.y - 40, 'HULL HIT!', COLOURS.danger);
  if (lost > 0) addFloater(world, world.ship.x, world.ship.y - 66, `-${lost} CARGO LOST`, COLOURS.danger);
  playHit();
  world.ship.invulnerableUntil = world.time + SHIP.invulnerableSeconds;
  if (world.hulls <= 0) {
    world.state = STATES.GAME_OVER;
    world.highScore = Math.max(world.highScore, world.score);
    burst(world.particles, world.ship.x, world.ship.y, COLOURS.ship, 60, 420);
    burst(world.particles, world.ship.x, world.ship.y, COLOURS.danger, 40, 300);
    playGameOver();
  }
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function updatePlaying(world, input, dt) {
  const rates = spawnRates(world);

  steerShip(world.ship, input, dt);
  if (world.ship.thrusting) thrustParticles(world.particles, world.ship);
  updateBeacon(world.beacon, dt, world.time);

  world.shardTimer -= dt;
  if (world.shardTimer <= 0) {
    world.shardTimer = rates.shardEvery * (0.8 + world.random() * 0.4);
    world.shards.push(spawnShard(world.random, world.wave));
  }
  world.rockTimer -= dt;
  if (world.rockTimer <= 0) {
    world.rockTimer = rates.rockEvery * (0.8 + world.random() * 0.4);
    world.rocks.push(spawnRock(world.random, world.wave));
  }

  for (let i = world.shards.length - 1; i >= 0; i--) {
    const shard = world.shards[i];
    updateShard(shard, dt * waveSpeed(world), world.time);
    if (shard.y > VIEW.height + 24) {
      world.shards.splice(i, 1);
      continue;
    }
    if (distance(shard.x, shard.y, world.ship.x, world.ship.y) < shard.radius + SHIP.radius - 4) {
      world.shards.splice(i, 1);
      if (world.cargo < SHARD.cargoMax) {
        world.cargo += 1;
        world.caught += 1;
        world.score += SHARD.points;
        burst(world.particles, shard.x, shard.y, COLOURS.shard, 12, 160);
        addFloater(world, shard.x, shard.y - 18, `+${SHARD.points}`, COLOURS.shard);
        playPickup(world.cargo);
      } else {
        world.score += SHARD.points;
        addFloater(world, shard.x, shard.y - 18, `+${SHARD.points} HOLD FULL`, COLOURS.shard);
        playPickup(world.cargo);
      }
    }
  }

  for (let i = world.rocks.length - 1; i >= 0; i--) {
    const rock = world.rocks[i];
    updateRock(rock, dt * waveSpeed(world));
    if (rock.x < -90 || rock.x > VIEW.width + 90 || rock.y > VIEW.height + 90) {
      world.rocks.splice(i, 1);
      continue;
    }
    const d = distance(rock.x, rock.y, world.ship.x, world.ship.y);
    const touch = rock.radius + SHIP.radius - 6;
    if (world.time >= world.ship.invulnerableUntil && d < touch) {
      world.rocks.splice(i, 1);
      takeHit(world, rock);
      if (world.state !== STATES.PLAYING) return;
      continue;
    }
    if (!rock.scored && d < touch + ROCK.nearMissDistance && d >= touch) {
      rock.scored = true;
      world.nearMisses += 1;
      world.score += ROCK.nearMissPoints;
      addFloater(world, rock.x, rock.y - rock.radius - 10, `CLOSE! +${ROCK.nearMissPoints}`, COLOURS.text);
      playNearMiss();
    }
  }

  // Banking: fly through the beacon ring with cargo aboard.
  if (world.cargo > 0) {
    const d = distance(world.beacon.x, world.beacon.y, world.ship.x, world.ship.y);
    if (d < world.beacon.radius) bankCargo(world);
  }

  updateParticles(world.particles, dt);
  for (let i = world.floaters.length - 1; i >= 0; i--) {
    const f = world.floaters[i];
    f.age += dt;
    f.y -= 34 * dt;
    if (f.age >= f.life) world.floaters.splice(i, 1);
  }
  world.shake = Math.max(0, world.shake - dt * 30);
  world.flash = Math.max(0, world.flash - dt * 1.6);
}

export function updateWorld(world, input, dt) {
  world.time += dt;
  updateStarfield(world.stars, dt, world.time);

  if (world.state === STATES.TITLE) {
    updateBeacon(world.beacon, dt, world.time);
    updateParticles(world.particles, dt);
    if (input.wasPressed('Enter') || input.wasPressed(' ') || input.wasPressed('pointer')) {
      startGame(world);
    }
    return;
  }

  if (world.state === STATES.GAME_OVER) {
    updateParticles(world.particles, dt);
    if (input.wasPressed('r') || input.wasPressed('R') || input.wasPressed('Enter') || input.wasPressed('pointer')) {
      startGame(world);
    }
    return;
  }

  updatePlaying(world, input, dt);
}
