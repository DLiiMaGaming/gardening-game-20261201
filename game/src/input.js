// Sunpetal Garden — mouse and keyboard input.
// One job: turn clicks and keys into garden actions; render.js owns the geometry.
import { CROP_ORDER, TOOLS } from './config.js';
import { buySeed, clearPlot, endDay, harvestPlot, plantSeed, waterPlot } from './garden.js';
import { endDayRect, muteRect, plotRect, seedBuyRect, seedRowRect, toolButtonRect } from './render.js';
import { playSound } from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, garden, hooks) {
  const state = { hoverPlot: -1, droplets: null };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function doEndDay() {
    const rainy = endDay(garden, hooks.rng);
    playSound(rainy ? 'water' : 'day', garden.muted);
    if (garden.goalReached) playSound('festival', garden.muted);
    hooks.onAction('day');
  }

  function clickPlot(index) {
    if (garden.tool === 'can') {
      if (waterPlot(garden, index)) {
        playSound('water', garden.muted);
        const r = plotRect(index);
        state.droplets = Array.from({ length: 10 }, (_, i) => ({
          x: r.x + 12 + i * 11,
          y: r.y + 18,
          vy: 1 + (i % 3) * 0.5,
        }));
        hooks.onAction('water');
      } else playSound('error', garden.muted);
    } else if (garden.tool === 'seeds') {
      if (plantSeed(garden, index)) {
        playSound('plant', garden.muted);
        hooks.onAction('plant');
      } else playSound('error', garden.muted);
    } else if (garden.tool === 'basket') {
      if (harvestPlot(garden, index) > 0) {
        playSound('harvest', garden.muted);
        playSound('coin', garden.muted);
        hooks.onAction('harvest');
      } else playSound('error', garden.muted);
    } else if (garden.tool === 'shovel') {
      if (clearPlot(garden, index)) {
        playSound('plant', garden.muted);
        hooks.onAction('clear');
      } else playSound('error', garden.muted);
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(event);
    state.hoverPlot = -1;
    for (let i = 0; i < garden.plots.length; i += 1) {
      if (inside(p.x, p.y, plotRect(i))) {
        state.hoverPlot = i;
        break;
      }
    }
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(event);
    if (hooks.onClick(p)) return;
    if (inside(p.x, p.y, muteRect())) {
      garden.muted = !garden.muted;
      return;
    }
    if (inside(p.x, p.y, endDayRect())) {
      doEndDay();
      return;
    }
    for (let i = 0; i < TOOLS.length; i += 1) {
      if (inside(p.x, p.y, toolButtonRect(i))) {
        garden.tool = TOOLS[i];
        playSound('plant', garden.muted);
        return;
      }
    }
    for (let i = 0; i < CROP_ORDER.length; i += 1) {
      if (inside(p.x, p.y, seedBuyRect(i))) {
        buySeed(garden, CROP_ORDER[i]);
        return;
      }
      if (inside(p.x, p.y, seedRowRect(i))) {
        garden.selectedSeed = CROP_ORDER[i];
        garden.tool = 'seeds';
        playSound('plant', garden.muted);
        return;
      }
    }
    for (let i = 0; i < garden.plots.length; i += 1) {
      if (inside(p.x, p.y, plotRect(i))) {
        clickPlot(i);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '5') {
      garden.selectedSeed = CROP_ORDER[Number(event.key) - 1];
      garden.tool = 'seeds';
    } else if (event.key === 'c' || event.key === 'C') garden.tool = 'can';
    else if (event.key === 'b' || event.key === 'B') garden.tool = 'basket';
    else if (event.key === 'x' || event.key === 'X') garden.tool = 'shovel';
    else if (event.key === 'm' || event.key === 'M') garden.muted = !garden.muted;
    else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (hooks.onSpace()) return;
      doEndDay();
    }
  });

  return state;
}
