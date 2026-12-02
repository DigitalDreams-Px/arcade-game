// Star Haul — boot and frame loop. Owns the canvas, the clock and the
// pause/mute keys; the world in world.js owns the rules, render.js owns the
// drawing. A `?scene=` query sets a fixed demo state for screenshots: the
// game itself renders it, nothing is faked.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createWorld, startGame, STATES, updateWorld } from './world.js';
import { renderWorld } from './render.js';
import { toggleMute, unlockAudio } from './audio.js';
import { spawnRock, spawnShard } from './entities.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene') || '';
const sceneSeed = Number(params.get('seed') || '20261202');

const world = createWorld(sceneSeed);
const input = createInput(canvas);

let paused = false;
let lastNow = performance.now();

function setScene(name) {
  if (name === 'play') {
    // A busy mid-wave moment: cargo aboard, rocks inbound, beacon in reach.
    startGame(world);
    world.score = 2840;
    world.cargo = 3;
    world.wave = 3;
    world.combo = 2;
    world.deliveries = 7;
    world.caught = 31;
    world.nearMisses = 4;
    world.bestCombo = 3;
    world.ship.x = 640;
    world.ship.y = 470;
    world.ship.vx = 60;
    world.ship.vy = -40;
    world.beacon.x = 700;
    world.beacon.y = 118;
    const random = world.random;
    for (let i = 0; i < 5; i++) world.shards.push(spawnShard(random, world.wave));
    world.shards[0].x = 520;
    world.shards[0].y = 300;
    world.shards[1].x = 700;
    world.shards[1].y = 210;
    world.shards[2].x = 880;
    world.shards[2].y = 340;
    for (let i = 0; i < 4; i++) world.rocks.push(spawnRock(random, world.wave));
    world.rocks[0].x = 300;
    world.rocks[0].y = 260;
    world.rocks[1].x = 1020;
    world.rocks[1].y = 420;
    world.rocks[2].x = 900;
    world.rocks[2].y = 180;
    world.rocks[3].x = 180;
    world.rocks[3].y = 540;
    world.banner = 'WAVE 3 — FASTER, BUSIER';
    world.bannerUntil = world.time + 1.4;
  } else if (name === 'gameover') {
    startGame(world);
    world.score = 6420;
    world.wave = 5;
    world.deliveries = 14;
    world.caught = 58;
    world.nearMisses = 9;
    world.bestCombo = 4;
    world.hulls = 0;
    world.state = STATES.GAME_OVER;
    world.highScore = 6420;
  } else if (name === 'title') {
    world.state = STATES.TITLE;
    world.highScore = 6420;
  }
  // Let the first frames settle (banner, particles) before a screenshot.
  for (let i = 0; i < 30; i++) updateWorld(world, input, 1 / 60);
  input.endFrame();
}

// First gesture unlocks audio; mute and pause are plain keys.
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;

  if (input.wasPressed('p') || input.wasPressed('P')) {
    if (world.state === STATES.PLAYING) paused = !paused;
  }
  if (input.wasPressed('m') || input.wasPressed('M')) toggleMute();

  if (!paused) updateWorld(world, input, dt);
  renderWorld(ctx, world);
  input.endFrame();
  requestAnimationFrame(frame);
}

if (scene) setScene(scene);
requestAnimationFrame(frame);
