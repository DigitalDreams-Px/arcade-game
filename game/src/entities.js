// Star Haul — the things that move: the salvage tug, star shards, rocks, the
// delivery beacon, drifting starfield and the particles every event throws off.
// All motion is plain velocity math; nothing here knows about score or waves.

import { BEACON, COLOURS, ROCK, SHARD, SHIP, VIEW } from './config.js';

// A small deterministic generator so a screenshot scene can be replayed
// exactly; live play seeds it from the clock.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createShip() {
  return {
    x: VIEW.width / 2,
    y: VIEW.height * 0.72,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    invulnerableUntil: 0,
    thrusting: false,
  };
}

export function steerShip(ship, input, dt) {
  const ax = input.axisX();
  const ay = input.axisY();
  ship.vx += ax * SHIP.accel * dt;
  ship.vy += ay * SHIP.accel * dt;
  ship.thrusting = ax !== 0 || ay !== 0;

  // The pointer steers: the tug eases toward it, so mouse play feels direct.
  if (input.pointer.active && !ship.thrusting) {
    const dx = input.pointer.x - ship.x;
    const dy = input.pointer.y - ship.y;
    ship.vx += dx * SHIP.mousePull * dt;
    ship.vy += dy * SHIP.mousePull * dt;
  }

  // Drag keeps the tug from sliding forever once the player lets go.
  const drag = Math.exp(-SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(SHIP.radius, Math.min(VIEW.width - SHIP.radius, ship.x));
  ship.y = Math.max(SHIP.radius + 56, Math.min(VIEW.height - SHIP.radius - 8, ship.y));

  if (speed > 24) ship.angle = Math.atan2(ship.vy, ship.vx);
}

export function spawnShard(random, wave) {
  const speed = SHARD.fallSpeed * (1 + (wave - 1) * 0.06);
  return {
    kind: 'shard',
    x: 40 + random() * (VIEW.width - 80),
    y: -20,
    vy: speed * (0.85 + random() * 0.4),
    swayPhase: random() * Math.PI * 2,
    swaySpeed: 1.4 + random() * 1.2,
    spin: random() * Math.PI * 2,
    radius: SHARD.radius,
    caught: false,
  };
}

export function updateShard(shard, dt, time) {
  shard.y += shard.vy * dt;
  shard.x += Math.sin(time * shard.swaySpeed + shard.swayPhase) * SHARD.sway * dt;
  shard.spin += dt * 2.2;
}

export function spawnRock(random, wave) {
  const fromTop = random() < 0.6;
  const speed = (ROCK.speedMin + random() * (ROCK.speedMax - ROCK.speedMin)) * (1 + (wave - 1) * 0.08);
  const radius = ROCK.radiusMin + random() * (ROCK.radiusMax - ROCK.radiusMin);
  const rock = {
    kind: 'rock',
    radius,
    rotation: random() * Math.PI * 2,
    spin: (random() - 0.5) * 2.4,
    scored: false,
    bumps: Math.floor(random() * 3),
  };
  if (fromTop) {
    rock.x = 40 + random() * (VIEW.width - 80);
    rock.y = -radius - 10;
    rock.vx = (random() - 0.5) * 90;
    rock.vy = speed;
  } else {
    const fromLeft = random() < 0.5;
    rock.x = fromLeft ? -radius - 10 : VIEW.width + radius + 10;
    rock.y = 140 + random() * (VIEW.height - 220);
    rock.vx = (fromLeft ? 1 : -1) * speed;
    rock.vy = (random() - 0.5) * 60;
  }
  return rock;
}

export function updateRock(rock, dt) {
  rock.x += rock.vx * dt;
  rock.y += rock.vy * dt;
  rock.rotation += rock.spin * dt;
}

export function createBeacon() {
  return {
    x: VIEW.width / 2,
    y: 118,
    radius: BEACON.radius,
    drift: 1,
    pulse: 0,
  };
}

export function updateBeacon(beacon, dt, time) {
  beacon.x += BEACON.driftSpeed * beacon.drift * dt;
  if (beacon.x < 140) beacon.drift = 1;
  if (beacon.x > VIEW.width - 140) beacon.drift = -1;
  beacon.pulse = 0.5 + 0.5 * Math.sin(time * 3.2);
}

export function createStarfield(random, count) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: random() * VIEW.width,
      y: random() * VIEW.height,
      size: 0.6 + random() * 1.8,
      speed: 6 + random() * 26,
      twinkle: random() * Math.PI * 2,
    });
  }
  return stars;
}

export function updateStarfield(stars, dt, time) {
  for (const star of stars) {
    star.y += star.speed * dt;
    if (star.y > VIEW.height + 2) {
      star.y = -2;
      star.x = Math.random() * VIEW.width;
    }
    star.twinkle += dt * 2;
  }
  void time;
}

export function createParticles() {
  return [];
}

export function burst(particles, x, y, colour, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: 0.45 + Math.random() * 0.45,
      age: 0,
      size: 1.5 + Math.random() * 2.5,
      colour,
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-2.4 * dt);
    p.vy *= Math.exp(-2.4 * dt);
  }
}

export function thrustParticles(particles, ship) {
  const backX = ship.x - Math.cos(ship.angle) * (SHIP.radius + 4);
  const backY = ship.y - Math.sin(ship.angle) * (SHIP.radius + 4);
  particles.push({
    x: backX + (Math.random() - 0.5) * 8,
    y: backY + (Math.random() - 0.5) * 8,
    vx: -Math.cos(ship.angle) * 130 + (Math.random() - 0.5) * 40,
    vy: -Math.sin(ship.angle) * 130 + (Math.random() - 0.5) * 40,
    life: 0.3 + Math.random() * 0.2,
    age: 0,
    size: 1.5 + Math.random() * 2,
    colour: COLOURS.ship,
  });
}
