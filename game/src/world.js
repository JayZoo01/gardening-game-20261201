// Sunpetal Garden — the garden itself: plots, crops, days, seasons, weather
// and the little economy of seeds and coins. No drawing here; render.js paints
// whatever this state holds.

import {
  BEDS, CROPS, CROP_IDS, DAYS_PER_SEASON, GOAL_COINS, PLOT, SEASONS,
  SEED_PACK, START, TOTAL_DAYS, WEATHERS,
} from './config.js';
import { pick } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_SEASON = 1;

function makePlot(bedIndex, col, row) {
  const bed = BEDS[bedIndex];
  return {
    bed: bedIndex, col, row,
    x: bed.x + PLOT.padX + col * (PLOT.w + PLOT.gapX),
    y: bed.y + PLOT.padY + row * (PLOT.h + PLOT.gapY),
    w: PLOT.w, h: PLOT.h,
    tilled: false, crop: null, progress: 0, watered: false,
    dryDays: 0, weed: false, aphid: false,
    // A per-plot wobble phase so crops sway out of sync.
    phase: Math.random() * Math.PI * 2,
  };
}

export function seasonOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Growth stage 0..4 of a plot's crop (4 is ripe and ready). */
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  return Math.min(crop.stages, Math.floor((plot.progress / crop.days) * crop.stages));
}

export function isRipe(plot) {
  return !!plot.crop && plot.progress >= CROPS[plot.crop].days;
}

export function createWorld(random) {
  const plots = [];
  for (let b = 0; b < BEDS.length; b++) {
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) plots.push(makePlot(b, col, row));
    }
  }

  const world = {
    random,
    plots,
    day: 1,
    weather: 'sunny',
    coins: START.coins,
    seeds: { ...START.seeds },
    harvest: Object.fromEntries(CROP_IDS.map((id) => [id, 0])),
    totalEarned: 0,
    totalHarvested: 0,
    selectedTool: 'can',
    selectedSeed: 'sunpetal',
    over: false,
    won: false,
    time: 0,
    toast: null,
    toastT: 0,
    butterflies: [
      { x: 200, y: 90, vx: 22, vy: 8, phase: 0, colour: '#ffd94d' },
      { x: 620, y: 70, vx: -18, vy: 10, phase: 2, colour: '#ffb3d9' },
      { x: 420, y: 60, vx: 15, vy: -6, phase: 4, colour: '#b7a6ff' },
    ],
    rain: [],
    drops: [], // watering-can droplets in flight {x, y, vx, vy}
    puffs: [], // harvest sparkles {x, y, t, colour}
  };

  function say(text) {
    world.toast = text;
    world.toastT = 2.6;
  }

  function plotAt(x, y) {
    for (const p of plots) {
      if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) return p;
    }
    return null;
  }

  function rollWeather() {
    const r = random();
    world.weather = r < 0.55 ? 'sunny' : r < 0.8 ? 'cloudy' : 'rainy';
    if (world.weather === 'rainy') {
      for (const p of plots) if (p.tilled) p.watered = true;
    }
  }

  /** Use the selected tool on a plot. Returns a sound name for the caller. */
  function useTool(plot, tool) {
    if (!plot) return null;
    if (tool === 'hoe') {
      if (plot.tilled) { say('Already tilled — sow a seed here.'); return 'error'; }
      if (plot.weed) { say('Clear the weed first (trowel).'); return 'error'; }
      plot.tilled = true;
      return 'till';
    }
    if (tool === 'seeds') {
      const id = world.selectedSeed;
      if (!plot.tilled) { say('Till the earth first (hoe).'); return 'error'; }
      if (plot.weed) { say('Clear the weed first (trowel).'); return 'error'; }
      if (plot.crop) { say('Something already grows here.'); return 'error'; }
      if (world.seeds[id] <= 0) { say(`Out of ${CROPS[id].name} seeds — buy more below.`); return 'error'; }
      world.seeds[id] -= 1;
      plot.crop = id;
      plot.progress = 0;
      plot.watered = false;
      plot.dryDays = 0;
      return 'plant';
    }
    if (tool === 'can') {
      if (!plot.tilled) { say('Nothing planted in bare earth — till it first.'); return 'error'; }
      if (plot.watered) { say('Already watered today.'); return 'error'; }
      plot.watered = true;
      plot.dryDays = 0;
      for (let i = 0; i < 10; i++) {
        world.drops.push({
          x: plot.x + plot.w / 2 + (random() - 0.5) * 46, y: plot.y - 26,
          vx: (random() - 0.5) * 20, vy: 60 + random() * 40, t: 0,
        });
      }
      return 'water';
    }
    if (tool === 'basket') {
      if (!plot.crop) { say('Nothing to harvest here.'); return 'error'; }
      if (!isRipe(plot)) { say(`${CROPS[plot.crop].name} is not ripe yet — stage ${stageOf(plot) + 1} of 5.`); return 'error'; }
      const id = plot.crop;
      const value = CROPS[id].sell;
      world.harvest[id] += 1;
      world.totalHarvested += 1;
      world.coins += value;
      world.totalEarned += value;
      plot.crop = null;
      plot.progress = 0;
      plot.watered = false;
      for (let i = 0; i < 14; i++) {
        world.puffs.push({
          x: plot.x + plot.w / 2 + (random() - 0.5) * 70,
          y: plot.y + plot.h / 2 + (random() - 0.5) * 40,
          t: 0, colour: CROPS[id].colour,
        });
      }
      say(`Harvested ${CROPS[id].name} — +${value} coins!`);
      return 'harvest';
    }
    if (tool === 'trowel') {
      if (plot.aphid) {
        plot.aphid = false;
        say('Aphid shooed away!');
        return 'shoo';
      }
      if (plot.weed) {
        plot.weed = false;
        say('Weed cleared.');
        return 'till';
      }
      if (plot.crop) { say('This crop is fine — nothing to clear.'); return 'error'; }
      say('Nothing to clear here.');
      return 'error';
    }
    return null;
  }

  /** Buy a pack of seeds. Returns a sound name. */
  function buySeeds(id) {
    const cost = CROPS[id].price * SEED_PACK;
    if (world.coins < cost) {
      say(`Need ${cost} coins for ${SEED_PACK} ${CROPS[id].plural}.`);
      return 'error';
    }
    world.coins -= cost;
    world.seeds[id] += SEED_PACK;
    world.selectedSeed = id;
    say(`Bought ${SEED_PACK} ${CROPS[id].plural} for ${cost} coins.`);
    return 'coin';
  }

  /** Advance one day: crops grow, weather rolls, weeds and aphids appear. */
  function nextDay() {
    if (world.over) return EVENT_NONE;
    const seasonBefore = seasonOf(world.day);
    world.day += 1;
    if (world.day > TOTAL_DAYS) {
      world.over = true;
      world.won = world.totalEarned >= GOAL_COINS;
      return EVENT_SEASON;
    }
    rollWeather();
    for (const p of plots) {
      if (p.crop) {
        const crop = CROPS[p.crop];
        const rate = crop.seasons[seasonOf(world.day)];
        if (p.watered) {
          p.progress += rate;
          p.watered = false;
          p.dryDays = 0;
        } else {
          p.dryDays += 1;
        }
        if (p.aphid) p.progress = Math.max(0, p.progress - 0.5);
        if (!p.aphid && random() < 0.07) p.aphid = true;
      } else if (p.tilled && !p.weed && random() < 0.12) {
        p.weed = true;
      }
    }
    const changed = seasonOf(world.day) !== seasonBefore;
    return changed ? EVENT_SEASON : EVENT_NONE;
  }

  /** Ambient motion: butterflies, rain, droplets, sparkles, toast timer. */
  function update(dt) {
    world.time += dt;
    if (world.toastT > 0) {
      world.toastT -= dt;
      if (world.toastT <= 0) world.toast = null;
    }
    for (const b of world.butterflies) {
      b.phase += dt;
      b.x += b.vx * dt + Math.sin(b.phase * 2.2) * 14 * dt;
      b.y += b.vy * dt + Math.cos(b.phase * 1.7) * 10 * dt;
      if (b.x < 60 || b.x > 840) b.vx *= -1;
      if (b.y < 40 || b.y > 150) b.vy *= -1;
    }
    if (world.weather === 'rainy' && world.rain.length < 60 && random() < 0.5) {
      world.rain.push({ x: 40 + random() * 800, y: -10, v: 320 + random() * 120 });
    }
    for (const r of world.rain) r.y += r.v * dt;
    world.rain = world.rain.filter((r) => r.y < 720);
    for (const d of world.drops) {
      d.t += dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }
    world.drops = world.drops.filter((d) => d.t < 0.7);
    for (const p of world.puffs) p.t += dt;
    world.puffs = world.puffs.filter((p) => p.t < 0.8);
  }

  world.plotAt = plotAt;
  world.useTool = useTool;
  world.buySeeds = buySeeds;
  world.nextDay = nextDay;
  world.update = update;
  world.say = say;
  rollWeather();
  return world;
}
