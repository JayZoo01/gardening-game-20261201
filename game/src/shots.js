// Staged scenes for screenshots: ?shot=play|harvest|title|end (with &seed=N)
// arranges a fixed, photogenic garden, paints it twice and sets
// window.__shotReady so a screenshot tool knows the frame is settled.
// These are real renders of the game's own code, never edited images.

import { CROPS, CROP_IDS, SEASONS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function plant(plot, cropId, stage) {
  const crop = CROPS[cropId];
  plot.tilled = true;
  plot.crop = cropId;
  plot.progress = stage >= 4 ? crop.days : (crop.days * (stage + 0.5)) / 4;
  plot.watered = stage < 4 ? plot.watered : false;
  plot.dryDays = 0;
}

/** A lush mid-summer garden: every crop at a different stage. */
function stagePlay(world) {
  world.day = 10; // Summer, day 3 of 7
  world.weather = 'sunny';
  world.coins = 87;
  world.totalEarned = 96;
  world.totalHarvested = 14;
  world.seeds = { sunpetal: 5, carrot: 3, tomato: 4, pumpkin: 2, moonberry: 3 };
  world.harvest = { sunpetal: 5, carrot: 4, tomato: 3, pumpkin: 1, moonberry: 1 };
  world.selectedTool = 'can';
  world.selectedSeed = 'tomato';
  const mix = [
    ['sunpetal', 0], ['carrot', 1], ['tomato', 2], ['pumpkin', 3], ['moonberry', 4], ['sunpetal', 4],
    ['tomato', 1], ['pumpkin', 2], ['carrot', 3], ['moonberry', 2], ['sunpetal', 3], ['tomato', 4],
    ['carrot', 0], ['moonberry', 1], ['sunpetal', 2], ['pumpkin', 4], ['tomato', 3], ['carrot', 4],
    ['pumpkin', 0], ['sunpetal', 1], ['moonberry', 3], ['tomato', 2], ['carrot', 2], ['pumpkin', 1],
  ];
  world.plots.forEach((plot, i) => {
    const [crop, stage] = mix[i % mix.length];
    plant(plot, crop, stage);
    plot.watered = i % 3 !== 0;
    if (i === 7) plot.weed = true; // one weed waiting for the trowel
    if (i === 15) plot.aphid = true; // one aphid on a pumpkin
  });
  // The watering can, in hand over a thirsty tomato plot, mid-pour.
  const target = world.plots[8];
  return {
    screen: SCREEN_PLAY,
    best: 132,
    mouse: {
      x: target.x + target.w / 2 - 30,
      y: target.y - 10,
      down: true,
      pourT: 0.3,
    },
  };
}

/** An autumn harvest: beds full of ripe, glowing crops. */
function stageHarvest(world) {
  world.day = 20; // Autumn, day 6 of 7
  world.weather = 'cloudy';
  world.coins = 132;
  world.totalEarned = 141;
  world.totalHarvested = 26;
  world.seeds = { sunpetal: 2, carrot: 1, tomato: 2, pumpkin: 0, moonberry: 1 };
  world.harvest = { sunpetal: 9, carrot: 7, tomato: 6, pumpkin: 2, moonberry: 2 };
  world.selectedTool = 'basket';
  world.selectedSeed = 'pumpkin';
  const mix = [
    ['pumpkin', 4], ['tomato', 4], ['carrot', 4], ['moonberry', 3], ['sunpetal', 4], ['pumpkin', 4],
    ['tomato', 4], ['carrot', 3], ['pumpkin', 4], ['sunpetal', 4], ['tomato', 4], ['carrot', 4],
    ['moonberry', 4], ['pumpkin', 4], ['tomato', 3], ['carrot', 4], ['sunpetal', 4], ['pumpkin', 4],
    ['carrot', 4], ['tomato', 4], ['moonberry', 4], ['pumpkin', 3], ['sunpetal', 4], ['carrot', 4],
  ];
  world.plots.forEach((plot, i) => {
    const [crop, stage] = mix[i % mix.length];
    plant(plot, crop, stage);
    plot.watered = true;
  });
  const target = world.plots[0];
  return {
    screen: SCREEN_PLAY,
    best: 141,
    mouse: { x: target.x + target.w / 2 + 10, y: target.y + 20, down: false, pourT: 0 },
  };
}

/** The year-end summary after a winning year. */
function stageEnd(world) {
  world.day = 28;
  world.weather = 'sunny';
  world.coins = 64;
  world.totalEarned = 168;
  world.totalHarvested = 31;
  world.seeds = { sunpetal: 1, carrot: 0, tomato: 1, pumpkin: 0, moonberry: 0 };
  world.harvest = { sunpetal: 11, carrot: 8, tomato: 7, pumpkin: 3, moonberry: 2 };
  world.over = true;
  world.won = true;
  world.selectedTool = 'basket';
  const mix = [
    ['sunpetal', 4], ['carrot', 2], ['tomato', 1], ['pumpkin', 0], ['moonberry', 3], ['sunpetal', 2],
    ['tomato', 3], ['pumpkin', 1], ['carrot', 0], ['moonberry', 2], ['sunpetal', 1], ['tomato', 2],
    ['carrot', 3], ['moonberry', 1], ['sunpetal', 0], ['pumpkin', 2], ['tomato', 0], ['carrot', 1],
    ['pumpkin', 3], ['sunpetal', 4], ['moonberry', 0], ['tomato', 4], ['carrot', 4], ['pumpkin', 4],
  ];
  world.plots.forEach((plot, i) => {
    const [crop, stage] = mix[i % mix.length];
    plant(plot, crop, stage);
    plot.watered = i % 2 === 0;
  });
  return { screen: SCREEN_OVER, best: 168, mouse: null };
}

export function stageShot(name, world) {
  if (name === 'play') return stagePlay(world);
  if (name === 'harvest') return stageHarvest(world);
  if (name === 'end') return stageEnd(world);
  return { screen: SCREEN_TITLE, best: 132, mouse: null };
}

export { SEASONS, CROP_IDS };
