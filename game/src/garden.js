// Sunpetal Garden — garden state and rules.
// One job: what a plot holds, how water and soil carry between days, and what a day costs.
// No drawing here; render.js reads this state.
import { CROPS, CROP_ORDER, DAYS_PER_SEASON, GOAL_COINS, GOAL_DAY, SEASONS } from './config.js';

export const PLOT_COUNT = 16;

export function newGarden() {
  return {
    day: 1,
    coins: 40,
    earned: 0,
    weather: 'sunny',
    tool: 'can',
    selectedSeed: 'sunpetal',
    muted: false,
    goalReached: false,
    festivalDone: false,
    seeds: { sunpetal: 4, starcarrot: 3, moonberry: 2, tomato: 2, pumpkin: 1 },
    harvest: { sunpetal: 0, starcarrot: 0, moonberry: 0, tomato: 0, pumpkin: 0 },
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    log: ['Welcome to Sunpetal Garden! Plant a seed, water it, harvest it.'],
  };
}

export function emptyPlot() {
  return { crop: null, growth: 0, water: 0, plantedDay: 0 };
}

export function seasonOf(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isInSeason(cropId, day) {
  return CROPS[cropId].seasons.includes(seasonOf(day).name);
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 4;
  return Math.min(3, Math.floor(plot.growth * 4));
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= 1;
}

export function growthRate(cropId, day, watered) {
  if (!watered) return 0;
  const crop = CROPS[cropId];
  // In-season crops grow a full stage a day; out-of-season crops grow half speed.
  // That is the real choice: plant now, or wait for the season that rewards it.
  return (isInSeason(cropId, day) ? 1 : 0.5) / crop.days;
}

export function plantSeed(garden, index) {
  const plot = garden.plots[index];
  if (!plot || plot.crop) return false;
  const id = garden.selectedSeed;
  if ((garden.seeds[id] ?? 0) <= 0) {
    garden.log.unshift(`No ${CROPS[id].name} seeds left — buy more in the shop.`);
    return false;
  }
  garden.seeds[id] -= 1;
  garden.plots[index] = { crop: id, growth: 0, water: 0, plantedDay: garden.day };
  garden.log.unshift(`Planted ${CROPS[id].name} in bed ${index + 1}. Water it!`);
  return true;
}

export function waterPlot(garden, index) {
  const plot = garden.plots[index];
  if (!plot || !plot.crop) return false;
  if (plot.water >= 100) return false;
  plot.water = 100;
  garden.log.unshift(`Watered the ${CROPS[plot.crop].name}. Soil stays damp into tomorrow.`);
  return true;
}

export function harvestPlot(garden, index) {
  const plot = garden.plots[index];
  if (!plot || !isMature(plot)) return 0;
  const crop = CROPS[plot.crop];
  const bonus = isInSeason(plot.crop, garden.day) ? 1.5 : 1;
  const value = Math.round(crop.sellPrice * bonus);
  garden.coins += value;
  garden.earned += value;
  garden.harvest[plot.crop] += 1;
  garden.plots[index] = emptyPlot();
  garden.log.unshift(
    `Harvested ${crop.name} for ${value} coins${bonus > 1 ? ' — in-season bonus!' : ''}.`,
  );
  if (!garden.goalReached && garden.earned >= GOAL_COINS) {
    garden.goalReached = true;
    garden.log.unshift(`Harvest Festival goal reached — ${GOAL_COINS} coins earned!`);
  }
  return value;
}

export function clearPlot(garden, index) {
  const plot = garden.plots[index];
  if (!plot || !plot.crop) return false;
  garden.plots[index] = emptyPlot();
  garden.log.unshift('Cleared a bed. Fresh soil, ready to plant.');
  return true;
}

export function buySeed(garden, id) {
  const crop = CROPS[id];
  if (garden.coins < crop.seedPrice) {
    garden.log.unshift(`Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`);
    return false;
  }
  garden.coins -= crop.seedPrice;
  garden.seeds[id] = (garden.seeds[id] ?? 0) + 1;
  garden.log.unshift(`Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`);
  return true;
}

export function endDay(garden, rng) {
  // Rain waters every planted bed for free; sun dries the soil a little.
  const rainy = rng() < 0.25;
  garden.weather = rainy ? 'rainy' : 'sunny';
  for (const plot of garden.plots) {
    if (!plot.crop) continue;
    if (rainy) plot.water = Math.min(100, plot.water + 45);
    const watered = plot.water > 0;
    plot.growth = Math.min(1, plot.growth + growthRate(plot.crop, garden.day, watered));
    // Water carries between days: it drains slowly instead of vanishing.
    plot.water = Math.max(0, plot.water - 45);
  }
  garden.day += 1;
  garden.log.unshift(
    rainy
      ? `Day ${garden.day} — rain overnight! Every bed got a free drink.`
      : `Day ${garden.day} — a sunny morning in ${seasonOf(garden.day).name}.`,
  );
  if (garden.day > GOAL_DAY && !garden.festivalDone) {
    garden.festivalDone = true;
    garden.log.unshift(
      garden.goalReached
        ? 'Harvest Festival: you did it! The garden throws a feast.'
        : `Harvest Festival: ${garden.earned}/${GOAL_COINS} coins — the feast waits for next year.`,
    );
  }
  return rainy;
}

export function seedCount(garden) {
  return CROP_ORDER.reduce((sum, id) => sum + (garden.seeds[id] ?? 0), 0);
}

export function harvestCount(garden) {
  return CROP_ORDER.reduce((sum, id) => sum + (garden.harvest[id] ?? 0), 0);
}
