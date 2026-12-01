// Sunpetal Garden — boot and game loop.
// One job: own the canvas, the screen state (title / play), and the animation frame.
import { CANVAS } from './config.js';
import { newGarden } from './garden.js';
import { attachInput } from './input.js';
import { SCREEN_PLAY, SCREEN_TITLE, render } from './render.js';
import { mulberry32 } from './random.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;
const rng = mulberry32(seed);

const garden = newGarden();
let screen = SCREEN_TITLE;

if (shotName) {
  stageShot(shotName, garden, rng);
  screen = SCREEN_PLAY;
}

const input = attachInput(canvas, garden, {
  rng,
  onClick() {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      return true;
    }
    return false;
  },
  onSpace() {
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      return true;
    }
    return false;
  },
  onAction() {
    // Input already updated the garden; the loop redraws it next frame.
  },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (input.droplets) {
    for (const d of input.droplets) d.y += d.vy * dt * 60;
    input.droplets = input.droplets.filter((d) => d.y < 620);
    if (input.droplets.length === 0) input.droplets = null;
  }
  render(ctx, garden, screen, input.hoverPlot, input.droplets);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot harness: the frame is fully drawn on the first animation frame.
window.__shotReady = true;
// Playtest handle: lets an automated check read the live garden state.
window.__garden = garden;
window.__screen = () => screen;
