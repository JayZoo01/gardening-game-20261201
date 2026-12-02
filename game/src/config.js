// Sunpetal Garden — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** A year is four seasons of seven days. */
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 28
/** Coins the year must earn to count as a win. */
export const GOAL_COINS = 150;

/** Tools, in belt order. Keys 1-5 select them; Q/W/E/R/T also work. */
export const TOOLS = ['hoe', 'seeds', 'can', 'basket', 'trowel'];
export const TOOL_NAMES = {
  hoe: 'Hoe',
  seeds: 'Seeds',
  can: 'Watering Can',
  basket: 'Harvest Basket',
  trowel: 'Trowel',
};
export const TOOL_HINTS = {
  hoe: 'Click bare earth to till a bed plot',
  seeds: 'Pick a seed packet, then click a tilled plot to sow',
  can: 'Click a plot to water it — crops only grow when watered',
  basket: 'Click a glowing ripe crop to harvest it',
  trowel: 'Click a weed or an aphid to clear it away',
};

/**
 * Crops. stages: growth stages 0..4 (4 is ripe). days: watered days to ripen
 * in a favoured season. price: coins per seed. sell: coins per harvest.
 * seasons: growth multiplier per season index (0 Spring .. 3 Winter).
 */
export const CROPS = {
  sunpetal: {
    name: 'Sunpetal', plural: 'Sunpetals', stages: 4, days: 3,
    price: 3, sell: 7, colour: '#f7b731', petal: '#ffd94d',
    seasons: [1, 1, 1, 0.5], kind: 'flower',
    blurb: 'A cheerful flower that blooms in any weather.',
  },
  carrot: {
    name: 'Carrot', plural: 'Carrots', stages: 4, days: 3,
    price: 4, sell: 9, colour: '#e67e22', petal: '#5da24a',
    seasons: [1, 0.7, 1, 0.4], kind: 'root',
    blurb: 'Sweetest after a cool spring or autumn rain.',
  },
  tomato: {
    name: 'Tomato', plural: 'Tomatoes', stages: 4, days: 4,
    price: 5, sell: 12, colour: '#e74c3c', petal: '#e74c3c',
    seasons: [0.7, 1, 0.8, 0.3], kind: 'vine',
    blurb: 'Loves the long summer sun; sulks in the cold.',
  },
  pumpkin: {
    name: 'Pumpkin', plural: 'Pumpkins', stages: 4, days: 5,
    price: 7, sell: 18, colour: '#e67e22', petal: '#d35400',
    seasons: [0.6, 0.8, 1, 0.3], kind: 'mound',
    blurb: 'Slow and grand — the pride of autumn.',
  },
  moonberry: {
    name: 'Moonberry', plural: 'Moonberries', stages: 4, days: 4,
    price: 6, sell: 15, colour: '#8e7cf3', petal: '#b7a6ff',
    seasons: [0.8, 0.8, 0.8, 1], kind: 'berry',
    blurb: 'A shy violet berry that ripens best under winter moons.',
  },
};
export const CROP_IDS = ['sunpetal', 'carrot', 'tomato', 'pumpkin', 'moonberry'];

/** Starting seeds and coins. */
export const START = {
  coins: 20,
  seeds: { sunpetal: 6, carrot: 4, tomato: 3, pumpkin: 2, moonberry: 2 },
};
export const SEED_PACK = 3; // seeds bought per shop click

/** Garden layout: four raised beds, each 3 x 2 plots. */
export const GARDEN = { x: 44, y: 118, bedW: 392, bedH: 196, gapX: 16, gapY: 14 };
export const PLOT = { w: 112, h: 76, gapX: 10, gapY: 10, padX: 20, padY: 16 };
export const BEDS = [
  { name: 'North Bed', x: GARDEN.x, y: GARDEN.y },
  { name: 'East Bed', x: GARDEN.x + GARDEN.bedW + GARDEN.gapX, y: GARDEN.y },
  { name: 'South Bed', x: GARDEN.x, y: GARDEN.y + GARDEN.bedH + GARDEN.gapY },
  { name: 'West Bed', x: GARDEN.x + GARDEN.bedW + GARDEN.gapX, y: GARDEN.y + GARDEN.bedH + GARDEN.gapY },
];

/** Sidebar panels (right column). */
export const SIDEBAR = { x: 884, w: 352 };
export const CALENDAR = { x: SIDEBAR.x, y: 106, w: SIDEBAR.w, h: 158 };
export const SEEDS_PANEL = { x: SIDEBAR.x, y: 276, w: SIDEBAR.w, h: 152 };
export const HARVEST_PANEL = { x: SIDEBAR.x, y: 440, w: SIDEBAR.w, h: 118 };
export const NEXT_DAY_BTN = { x: SIDEBAR.x, y: 570, w: SIDEBAR.w, h: 56 };

/** Tool belt along the bottom of the garden. */
export const BELT = { x: GARDEN.x, y: 566, w: 120, h: 60, gap: 12 };

export const WEATHERS = ['sunny', 'cloudy', 'rainy'];
export const WEATHER_LABEL = { sunny: 'Sunny', cloudy: 'Cloudy', rainy: 'Rainy' };

export const PALETTE = {
  skyTop: '#aee3ff', skyBottom: '#eafbe7',
  skyTopAutumn: '#ffd9a0', skyBottomAutumn: '#fff3d6',
  skyTopWinter: '#cdd9ee', skyBottomWinter: '#f2f5fb',
  grass: '#7ec850', grassDark: '#68b245',
  soil: '#8a5a33', soilDark: '#6f4525', soilWet: '#5d3a1e', soilWetDark: '#4a2d16',
  untilled: '#a8b078',
  bedWood: '#a4713e', bedWoodDark: '#8a5a2e',
  panel: '#fffdf4', panelEdge: '#d9c9a3', panelShadow: 'rgba(90,60,20,0.18)',
  text: '#4a3419', muted: '#8a6f4d', accent: '#e67e22',
  gold: '#f2c94c', red: '#e74c3c', green: '#4e9b47',
  water: '#4fc3f7', waterDark: '#2b8fd4',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sunpetal-garden.best';
