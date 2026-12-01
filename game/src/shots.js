// Sunpetal Garden — deterministic screenshot scenes behind ?shot=.
// Each scene plays the real rules forward from a fresh garden for a fixed number of days,
// steered by a simple autopilot (plant the bed's planned crop, water everything, end the day),
// so the frame is what a real game looks like and the same seed always gives the same frame.
import { CROP_ORDER } from './config.js';
import { endDay, harvestPlot, isMature, newGarden, plantSeed, waterPlot } from './garden.js';
import { SCREEN_PLAY } from './render.js';

// What each bed grows, so the frame shows crops at several stages at once.
const BED_PLAN = [
  'sunpetal', 'starcarrot', 'moonberry', 'tomato',
  'pumpkin', 'sunpetal', 'tomato', 'moonberry',
  'starcarrot', 'pumpkin', 'sunpetal', 'tomato',
  'moonberry', 'starcarrot', 'pumpkin', 'sunpetal',
];

const SHOT_DAYS = { plant: 2, growth: 8, cover: 12, harvest: 19 };

function autopilotDay(garden, rng) {
  for (let i = 0; i < garden.plots.length; i += 1) {
    const plot = garden.plots[i];
    if (!plot.crop) {
      garden.selectedSeed = BED_PLAN[i];
      garden.tool = 'seeds';
      plantSeed(garden, i);
    }
    if (plot.crop && !isMature(plot)) {
      garden.tool = 'can';
      waterPlot(garden, i);
    }
  }
  endDay(garden, rng);
}

/**
 * Set `garden` to the named scene (plant, growth, cover or harvest; any other name is cover)
 * and return the screen to draw over it.
 */
export function stageShot(name, garden, rng) {
  const fresh = newGarden();
  Object.assign(garden, fresh);
  garden.coins = 200;
  garden.seeds = { sunpetal: 12, starcarrot: 10, moonberry: 8, tomato: 8, pumpkin: 6 };
  const targetDay = SHOT_DAYS[name] ?? SHOT_DAYS.cover;
  while (garden.day < targetDay) autopilotDay(garden, rng);
  // Pick a few ripe crops and replant those beds, so the basket holds a real
  // harvest while most beds stay mature: the frame shows every stage at once.
  if (name === 'cover' || name === 'growth') {
    let picked = 0;
    for (let i = 0; i < garden.plots.length && picked < 4; i += 1) {
      if (isMature(garden.plots[i])) {
        harvestPlot(garden, i);
        garden.selectedSeed = BED_PLAN[i];
        garden.tool = 'seeds';
        plantSeed(garden, i);
        picked += 1;
      }
    }
  }
  // Top every bed up with water and hold the watering can, so the frame shows the can in hand.
  garden.tool = 'can';
  for (let i = 0; i < garden.plots.length; i += 1) {
    if (garden.plots[i].crop) waterPlot(garden, i);
  }
  if (name === 'harvest') {
    // Pick the ripe pumpkins and tomatoes, then replant a few beds young:
    // the frame shows a full harvest basket beside beds at several stages.
    for (let i = 0; i < garden.plots.length; i += 1) {
      const plot = garden.plots[i];
      if (plot.crop === 'pumpkin' || plot.crop === 'tomato') harvestPlot(garden, i);
    }
    for (let i = 0; i < garden.plots.length; i += 1) {
      if (!garden.plots[i].crop) {
        garden.selectedSeed = BED_PLAN[i];
        garden.tool = 'seeds';
        plantSeed(garden, i);
      }
    }
    garden.tool = 'can';
    garden.log.unshift('Autumn harvest! Pumpkins and tomatoes are in the basket.');
  } else if (name === 'plant') {
    garden.log.unshift('Spring, Day 2 — first sprouts are up. Water them every day!');
  } else if (name === 'growth') {
    garden.log.unshift('Summer — moonberries glow, tomatoes swell. Keep the soil damp!');
  } else {
    garden.log.unshift('Summer, Day 12 — beds full at every stage. The can is in hand.');
  }
  garden.selectedSeed = 'sunpetal';
  return { screen: SCREEN_PLAY };
}

export function shotNames() {
  return Object.keys(SHOT_DAYS);
}
