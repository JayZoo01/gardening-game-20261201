// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and year-end.
//
// ?seed=N fixes the weather and wildlife. ?shot=title|play|harvest|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import {
  BELT, BEST_KEY, CROP_IDS, CROPS, FIELD, NEXT_DAY_BTN, SEEDS_PANEL, STEP, TOOLS,
} from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_SEASON } from './world.js';
import {
  ACTION_CONFIRM, ACTION_MUTE, ACTION_NEXT_DAY, ACTION_PAUSE, ACTION_RESTART,
  createInput,
} from './input.js';
import { createAudio } from './audio.js';
import {
  SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, createRenderer,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
let world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

let screen = SCREEN_TITLE;
let best = readBest();
let pourT = 0;

function announce(text) {
  status.textContent = text;
}

function seedPacketAt(x, y) {
  const { x: px, y: py } = SEEDS_PANEL;
  for (let i = 0; i < CROP_IDS.length; i++) {
    const rx = px + 12 + i * (62 + 6);
    const ry = py + 40;
    if (x >= rx && x < rx + 62 && y >= ry && y < ry + 96) {
      const buyX = rx + 62 - 10;
      const buyY = ry + 8;
      const buy = (x - buyX) ** 2 + (y - buyY) ** 2 <= 13 * 13;
      return { id: CROP_IDS[i], buy };
    }
  }
  return null;
}

function beltAt(x, y) {
  for (let i = 0; i < TOOLS.length; i++) {
    const bx = BELT.x + i * (BELT.w + BELT.gap);
    if (x >= bx && x < bx + BELT.w && y >= BELT.y && y < BELT.y + BELT.h) return TOOLS[i];
  }
  return null;
}

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function handleClick(click) {
  const { x, y } = click;
  audio.unlock();
  if (screen === SCREEN_TITLE) {
    audio.click();
    screen = SCREEN_PLAY;
    announce('Gardening. Pick a tool below, then click a plot.');
    return;
  }
  if (screen === SCREEN_OVER) return;
  if (screen === SCREEN_PAUSED) {
    screen = SCREEN_PLAY;
    return;
  }
  // Tool belt.
  const tool = beltAt(x, y);
  if (tool) {
    world.selectedTool = tool;
    audio.click();
    return;
  }
  // Seed packets: buy (+) or select.
  const packet = seedPacketAt(x, y);
  if (packet) {
    if (packet.buy) {
      audio[world.buySeeds(packet.id)]?.();
    } else {
      world.selectedTool = 'seeds';
      world.selectedSeed = packet.id;
      audio.click();
    }
    return;
  }
  // Next Day button.
  if (inRect(x, y, NEXT_DAY_BTN) && !world.over) {
    advanceDay();
    return;
  }
  // A garden plot.
  const plot = world.plotAt(x, y);
  if (plot) {
    const sound = world.useTool(plot, world.selectedTool);
    if (sound) audio[sound]?.();
  }
}

function advanceDay() {
  const event = world.nextDay();
  if (world.over) {
    screen = SCREEN_OVER;
    if (world.totalEarned > best) {
      best = world.totalEarned;
      saveBest(best);
    }
    audio.season();
    announce(world.won
      ? `Year complete! You earned ${world.totalEarned} coins — a bountiful year!`
      : `Year complete. You earned ${world.totalEarned} coins.`);
    return;
  }
  if (event === EVENT_SEASON) {
    audio.season();
    world.say(`A new season begins — plan your planting!`);
  } else {
    audio.day();
  }
  if (world.weather === 'rainy') world.say('Rain watered every bed for free!');
}

function handleKeys() {
  if (input.actionPressed(ACTION_MUTE)) {
    audio.setMuted(!audio.isMuted());
    world.say(audio.isMuted() ? 'Sound off.' : 'Sound on.');
  }
  if (input.actionPressed(ACTION_RESTART)) {
    audio.unlock();
    world = createWorld(createRandom(seed));
    screen = SCREEN_TITLE;
    announce('Sunpetal Garden. Press Enter or click to start.');
    return;
  }
  if (screen === SCREEN_TITLE) {
    if (input.actionPressed(ACTION_CONFIRM)) {
      audio.unlock();
      audio.click();
      screen = SCREEN_PLAY;
    }
    return;
  }
  if (screen === SCREEN_OVER) return;
  if (input.actionPressed(ACTION_PAUSE)) {
    screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
    audio.click();
    return;
  }
  if (screen === SCREEN_PAUSED) return;
  for (let i = 0; i < TOOLS.length; i++) {
    if (input.wasPressed(String(i + 1))) {
      world.selectedTool = TOOLS[i];
      audio.click();
    }
  }
  const toolKeys = { q: 'hoe', w: 'seeds', e: 'can', b: 'basket', t: 'trowel' };
  for (const [key, tool] of Object.entries(toolKeys)) {
    if (input.wasPressed(key) || input.wasPressed(key.toUpperCase())) {
      world.selectedTool = tool;
      audio.click();
    }
  }
  // Space, Enter or N ends the day from play.
  if (input.actionPressed(ACTION_NEXT_DAY) || input.actionPressed(ACTION_CONFIRM)) {
    advanceDay();
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  best = scene.best;
  let painted = 0;
  function paint() {
    renderer.draw({ world, screen, mouse: scene.mouse, best });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  let birdTimer = 6;

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += elapsed;

    handleKeys();
    const click = input.click();
    if (click) handleClick(click);
    const mouse = input.mouse();
    if (mouse.down && world.selectedTool === 'can') pourT += elapsed;
    else pourT = 0;

    while (accumulator >= STEP) {
      world.update(STEP);
      accumulator -= STEP;
    }
    birdTimer -= elapsed;
    if (birdTimer <= 0) {
      birdTimer = 8 + Math.random() * 14;
      audio.bird();
    }

    if (screen === SCREEN_PLAY) canvas.style.cursor = 'none';
    else canvas.style.cursor = 'default';
    renderer.draw({
      world,
      screen,
      mouse: { x: mouse.x, y: mouse.y, down: mouse.down, pourT },
      best,
    });
    input.endFrame();
    requestAnimationFrame(frame);
  }
  announce('Sunpetal Garden. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

canvas.width = FIELD.width;
canvas.height = FIELD.height;
if (shot) runShot(shot);
else runGame();
