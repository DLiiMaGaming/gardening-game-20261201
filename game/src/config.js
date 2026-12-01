// Sunpetal Garden — tuning, palette, crop and season definitions.
// One job: every number and name the rest of the game reads, in one place.
export const CANVAS = { width: 1280, height: 720 };

export const PALETTE = {
  skyTop: '#FFE9B8',
  skyBottom: '#FFF6E3',
  grass: '#8FBE5A',
  grassDark: '#79A94B',
  bedWood: '#A9743F',
  bedWoodDark: '#8A5A2E',
  soil: '#6B4226',
  soilDry: '#8A6A4B',
  soilWet: '#4E2F1A',
  soilRow: '#7A4E2E',
  cream: '#FFF8E7',
  ink: '#3B2A1A',
  inkSoft: '#6B543C',
  accent: '#E8833A',
  accentDark: '#C96A24',
  teal: '#2E8B8B',
  gold: '#F2B705',
  panel: '#FFF3D6',
  panelEdge: '#E8C98F',
  red: '#D64541',
};

export const SEASONS = [
  { name: 'Spring', color: '#7CB342', bonus: 'starcarrot', note: 'Carrots love Spring' },
  { name: 'Summer', color: '#F2A007', bonus: 'moonberry', note: 'Moonberries love Summer' },
  { name: 'Autumn', color: '#E8833A', bonus: 'pumpkin', note: 'Pumpkins love Autumn' },
  { name: 'Winter', color: '#5B8DBF', bonus: 'sunpetal', note: 'Sunpetals love Winter' },
];
export const DAYS_PER_SEASON = 7;
export const GOAL_COINS = 300;
export const GOAL_DAY = 28;

/** Crops: days to mature, seed price, sell price, in-season crop, stage count. */
export const CROPS = {
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', days: 2, seedPrice: 5, sellPrice: 12,
    seasons: ['Winter', 'Spring'], blurb: 'Fast flower, any bed',
    petal: '#FFC93C', centre: '#E8833A', leaf: '#4E9B47',
  },
  starcarrot: {
    id: 'starcarrot', name: 'Star Carrot', days: 3, seedPrice: 8, sellPrice: 20,
    seasons: ['Spring', 'Autumn'], blurb: 'Sweet roots, cool days',
    petal: '#F07B2D', centre: '#7CB342', leaf: '#5DA24A',
  },
  moonberry: {
    id: 'moonberry', name: 'Moonberry', days: 3, seedPrice: 10, sellPrice: 26,
    seasons: ['Summer'], blurb: 'Glows at dusk, loves heat',
    petal: '#8E6CC8', centre: '#5B3E8A', leaf: '#3E7D5B',
  },
  tomato: {
    id: 'tomato', name: 'Crimson Tomato', days: 4, seedPrice: 12, sellPrice: 32,
    seasons: ['Summer'], blurb: 'Slow, juicy, worth the wait',
    petal: '#D64541', centre: '#8E2F2B', leaf: '#4E9B47',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Golden Pumpkin', days: 6, seedPrice: 15, sellPrice: 45,
    seasons: ['Autumn'], blurb: 'The big one — plant early',
    petal: '#F08C1A', centre: '#B25E09', leaf: '#3E7D32',
  },
};
export const CROP_ORDER = ['sunpetal', 'starcarrot', 'moonberry', 'tomato', 'pumpkin'];
export const STAGES = ['seed', 'sprout', 'growing', 'budding', 'mature'];

export const BEDS = { rows: 4, cols: 4, x: 150, y: 108, plotW: 132, plotH: 104, gapX: 18, gapY: 16 };
export const SIDEBAR = { x: 968, width: 288 };
export const TOOLS = ['can', 'seeds', 'basket', 'shovel'];
export const TOOL_LABEL = { can: 'Watering Can', seeds: 'Plant Seeds', basket: 'Harvest Basket', shovel: 'Shovel' };
