// Sunpetal Garden — everything the player sees.
// One job: draw the garden, the gardener with her watering can, and the HUD.
// Geometry helpers are exported so input.js hit-tests the same rectangles it draws.
import { BEDS, CANVAS, CROPS, CROP_ORDER, DAYS_PER_SEASON, GOAL_COINS, GOAL_DAY, PALETTE, SEASONS, SIDEBAR, TOOLS, TOOL_LABEL } from './config.js';
import { dayInSeason, isMature, seasonOf, stageOf } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';

export function plotRect(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: BEDS.x + col * (BEDS.plotW + BEDS.gapX),
    y: BEDS.y + row * (BEDS.plotH + BEDS.gapY),
    w: BEDS.plotW,
    h: BEDS.plotH,
  };
}

export function toolButtonRect(i) {
  return { x: SIDEBAR.x + 12 + i * 68, y: 122, w: 60, h: 56 };
}

export function seedRowRect(i) {
  return { x: SIDEBAR.x + 12, y: 214 + i * 40, w: 264, h: 36 };
}

export function seedBuyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 34, y: r.y + 5, w: 28, h: 26 };
}

export function endDayRect() {
  return { x: 1060, y: 648, w: 196, h: 52 };
}

export function muteRect() {
  return { x: 1232, y: 12, w: 36, h: 36 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at its growth stage, rooted at (cx, groundY). */
export function drawCrop(ctx, cropId, stage, cx, groundY, scale = 1) {
  const crop = CROPS[cropId];
  const s = scale;
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(s, s);
  if (stage === 0) {
    ctx.fillStyle = crop.petal;
    for (const [dx, dy] of [[-8, -3], [6, -5], [0, -2]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12);
    ctx.stroke();
    leaf(ctx, 0, -10, 14, -0.6, crop.leaf);
    leaf(ctx, 0, -10, 14, Math.PI + 0.6, crop.leaf);
  } else {
    const height = stage === 2 ? 26 : stage === 3 ? 38 : 44;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -height / 2, 0, -height);
    ctx.stroke();
    leaf(ctx, 0, -height * 0.45, 18, -0.7, crop.leaf);
    leaf(ctx, 0, -height * 0.65, 18, Math.PI + 0.7, crop.leaf);
    leaf(ctx, 0, -height * 0.3, 16, -1.1, crop.leaf);
    if (stage === 3) {
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.arc(0, -height - 5, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 4) {
      drawMatureCrop(ctx, crop, height);
    }
  }
  ctx.restore();
}

function drawMatureCrop(ctx, crop, height) {
  if (crop.id === 'sunpetal') {
    ctx.fillStyle = crop.petal;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 10, -height - 8 + Math.sin(a) * 10, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.centre;
    ctx.beginPath();
    ctx.arc(0, -height - 8, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'starcarrot') {
    leaf(ctx, 0, -height - 2, 22, -0.5, crop.leaf);
    leaf(ctx, 0, -height - 2, 22, Math.PI + 0.5, crop.leaf);
    leaf(ctx, 0, -height - 2, 20, -1.2, crop.leaf);
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'moonberry') {
    ctx.fillStyle = crop.petal;
    for (const [dx, dy, r] of [[-10, -height - 2, 6], [8, -height - 8, 6], [0, -height - 14, 6], [10, -height + 2, 5]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dx - 2, dy - 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.petal;
    }
  } else if (crop.id === 'tomato') {
    ctx.fillStyle = crop.petal;
    for (const [dx, dy] of [[-9, -height - 4], [9, -height - 10], [0, -height - 2]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.ellipse(0, -16, 20, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.centre;
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(dx, -16, 4, 14, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.quadraticCurveTo(6, -38, 12, -34);
    ctx.stroke();
  }
}

/** The gardener, watering can in hand, standing beside the beds. */
function drawGardener(ctx, x, y, canInHand) {
  ctx.save();
  ctx.translate(x, y);
  // shadow
  ctx.fillStyle = 'rgba(59,42,26,0.15)';
  ctx.beginPath();
  ctx.ellipse(0, 108, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs + apron dress
  ctx.fillStyle = '#7A5A3A';
  ctx.fillRect(-14, 62, 12, 44);
  ctx.fillRect(4, 62, 12, 44);
  ctx.fillStyle = '#E8833A';
  ctx.beginPath();
  ctx.moveTo(-22, 66);
  ctx.lineTo(22, 66);
  ctx.lineTo(14, 8);
  ctx.lineTo(-14, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFF3D6';
  ctx.beginPath();
  ctx.moveTo(-14, 62);
  ctx.lineTo(14, 62);
  ctx.lineTo(10, 14);
  ctx.lineTo(-10, 14);
  ctx.closePath();
  ctx.fill();
  // arms
  ctx.strokeStyle = '#F2C49B';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 20);
  ctx.lineTo(-30, 44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, 20);
  ctx.lineTo(canInHand ? 40 : 30, 46);
  ctx.stroke();
  // head + straw hat
  ctx.fillStyle = '#F2C49B';
  ctx.beginPath();
  ctx.arc(0, -8, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F2B705';
  ctx.beginPath();
  ctx.ellipse(0, -16, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -18, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3B2A1A';
  ctx.beginPath();
  ctx.arc(-5, -9, 1.8, 0, Math.PI * 2);
  ctx.arc(5, -9, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3B2A1A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -4, 4, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // watering can, held out toward the beds
  if (canInHand) {
    ctx.save();
    ctx.translate(46, 44);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#2E8B8B';
    roundRect(ctx, -16, -12, 30, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#256F6F';
    ctx.fillRect(-16, -12, 30, 5);
    ctx.strokeStyle = '#2E8B8B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.quadraticCurveTo(-30, -14, -32, 2);
    ctx.stroke();
    ctx.fillStyle = '#2E8B8B';
    ctx.beginPath();
    ctx.arc(16, -8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawWaterCanIcon(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  roundRect(ctx, -14, -10, 26, 19, 4);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-26, -12, -28, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(13, -6, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeedPacket(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  roundRect(ctx, -11, -13, 22, 26, 3);
  ctx.fill();
  ctx.fillStyle = '#FFF8E7';
  ctx.fillRect(-7, -8, 14, 8);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 6, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBasketIcon(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.quadraticCurveTo(0, -20, 12, -8);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(14, -6);
  ctx.lineTo(10, 8);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShovelIcon(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(0.6);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 8);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.lineTo(6, 6);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawToolIcon(ctx, tool, x, y, color) {
  if (tool === 'can') drawWaterCanIcon(ctx, x, y, 1, color);
  else if (tool === 'seeds') drawSeedPacket(ctx, x, y, color);
  else if (tool === 'basket') drawBasketIcon(ctx, x, y, 1, color);
  else drawShovelIcon(ctx, x, y, 1, color);
}

export function render(ctx, garden, screen, hover, droplets) {
  const W = CANVAS.width;
  const H = CANVAS.height;
  // sky + grass
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 64, W, H - 64);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 24; i += 1) {
    const gx = (i * 137) % W;
    const gy = 640 + ((i * 53) % 60);
    ctx.beginPath();
    ctx.ellipse(gx, gy, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // sun
  ctx.fillStyle = '#FFD76A';
  ctx.beginPath();
  ctx.arc(1180, 46, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,215,106,0.35)';
  ctx.beginPath();
  ctx.arc(1180, 46, 34, 0, Math.PI * 2);
  ctx.fill();

  drawTopBar(ctx, garden);
  drawBeds(ctx, garden, hover, droplets);
  drawGardener(ctx, 858, 330, garden.tool === 'can');
  drawSidebar(ctx, garden, hover);
  drawBottomBar(ctx, garden);

  if (screen === SCREEN_TITLE) drawTitle(ctx, garden);
  if (garden.goalReached && screen === SCREEN_PLAY) {
    ctx.fillStyle = 'rgba(242,183,5,0.95)';
    roundRect(ctx, 330, 70, 420, 30, 15);
    ctx.fill();
    text(ctx, '★ HARVEST FESTIVAL GOAL REACHED ★', 540, 90, 15, '#3B2A1A', 'center');
  }
}

function drawTopBar(ctx, garden) {
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, CANVAS.width, 64);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(0, 64, CANVAS.width, 4);
  text(ctx, 'SUNPETAL GARDEN', 24, 42, 30, PALETTE.ink);
  text(ctx, 'a tiny gardening game', 336, 42, 13, PALETTE.inkSoft, 'left', '400');
  const season = seasonOf(garden.day);
  text(ctx, `Day ${garden.day}`, 560, 42, 22, PALETTE.ink);
  ctx.fillStyle = season.color;
  ctx.beginPath();
  ctx.arc(648, 34, 10, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, season.name, 664, 42, 22, PALETTE.ink);
  // day-in-season pips
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    ctx.fillStyle = i < dayInSeason(garden.day) ? season.color : '#E0D3B8';
    ctx.beginPath();
    ctx.arc(760 + i * 18, 35, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, `${dayInSeason(garden.day)}/${DAYS_PER_SEASON}`, 890, 42, 14, PALETTE.inkSoft);
  // coins
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(960, 35, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C9920A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(960, 35, 12, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, `${garden.coins}`, 978, 42, 22, PALETTE.ink);
  text(ctx, garden.weather === 'rainy' ? '☂ rain' : '☀ sunny', 1080, 42, 15, PALETTE.inkSoft);
  // mute
  const m = muteRect();
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, m.x, m.y, m.w, m.h, 8);
  ctx.fill();
  text(ctx, garden.muted ? '✕' : '♪', m.x + 18, m.y + 25, 18, PALETTE.ink, 'center');
}

function drawBeds(ctx, garden, hover, droplets) {
  for (let row = 0; row < BEDS.rows; row += 1) {
    const y = BEDS.y + row * (BEDS.plotH + BEDS.gapY) - 8;
    ctx.fillStyle = PALETTE.bedWood;
    roundRect(ctx, BEDS.x - 12, y, BEDS.cols * BEDS.plotW + (BEDS.cols - 1) * BEDS.gapX + 24, BEDS.plotH + 16, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.bedWoodDark;
    ctx.fillRect(BEDS.x - 12, y + BEDS.plotH + 8, BEDS.cols * BEDS.plotW + (BEDS.cols - 1) * BEDS.gapX + 24, 4);
  }
  for (let i = 0; i < garden.plots.length; i += 1) {
    const plot = garden.plots[i];
    const r = plotRect(i);
    const wet = plot.water > 0;
    ctx.fillStyle = plot.crop ? (wet ? PALETTE.soilWet : PALETTE.soil) : PALETTE.soilDry;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    // soil furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (let f = 1; f <= 2; f += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 3) * f);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * f);
      ctx.stroke();
    }
    if (hover === i) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
      ctx.stroke();
    }
    if (plot.crop) {
      const stage = stageOf(plot);
      drawCrop(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 14, 1.05);
      if (isMature(plot)) {
        ctx.fillStyle = PALETTE.gold;
        ctx.beginPath();
        ctx.arc(r.x + r.w - 14, r.y + 14, 11, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, '★', r.x + r.w - 14, r.y + 19, 13, '#3B2A1A', 'center');
      }
      // water meter
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      roundRect(ctx, r.x + 10, r.y + r.h - 10, r.w - 20, 5, 2);
      ctx.fill();
      ctx.fillStyle = '#4FA8D8';
      roundRect(ctx, r.x + 10, r.y + r.h - 10, (r.w - 20) * (plot.water / 100), 5, 2);
      ctx.fill();
    } else {
      text(ctx, '+ plant', r.x + r.w / 2, r.y + r.h / 2 + 5, 14, 'rgba(255,248,231,0.65)', 'center', '400');
    }
  }
  // water droplets animation
  if (droplets) {
    ctx.fillStyle = '#4FA8D8';
    for (const d of droplets) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSidebar(ctx, garden, hover) {
  const x = SIDEBAR.x;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, 76, SIDEBAR.width, 632, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, 76, SIDEBAR.width, 632, 14);
  ctx.stroke();

  text(ctx, 'TOOLS', x + 16, 108, 13, PALETTE.inkSoft);
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const selected = garden.tool === tool;
    ctx.fillStyle = selected ? PALETTE.accent : '#FFFFFF';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.accentDark;
      ctx.lineWidth = 2;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
    }
    drawToolIcon(ctx, tool, r.x + 30, r.y + 22, selected ? '#FFFFFF' : PALETTE.ink);
    text(ctx, TOOL_LABEL[tool].split(' ')[0], r.x + 30, r.y + 48, 10, selected ? '#FFFFFF' : PALETTE.inkSoft, 'center');
  });
  text(ctx, `In hand: ${TOOL_LABEL[garden.tool]}`, x + 16, 200, 13, PALETTE.ink, 'left', '400');

  text(ctx, 'SEED SHOP — click a row to plant it', x + 16, 232, 12, PALETTE.inkSoft);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const selected = garden.tool === 'seeds' && garden.selectedSeed === id;
    ctx.fillStyle = selected ? '#FFE9B8' : '#FFFFFF';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
    }
    drawSeedPacket(ctx, r.x + 16, r.y + 18, crop.petal);
    text(ctx, crop.name, r.x + 34, r.y + 16, 13, PALETTE.ink);
    text(ctx, `${crop.days}d · ${crop.seasons.join('/')}`, r.x + 34, r.y + 30, 10, PALETTE.inkSoft, 'left', '400');
    text(ctx, `×${garden.seeds[id]}`, r.x + r.w - 62, r.y + 23, 14, PALETTE.ink, 'right');
    const b = seedBuyRect(i);
    ctx.fillStyle = garden.coins >= crop.seedPrice ? PALETTE.teal : '#C9BFA9';
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    text(ctx, `${crop.seedPrice}c`, b.x + 14, b.y + 18, 10, '#FFFFFF', 'center');
  });

  const hy = 214 + CROP_ORDER.length * 40 + 16;
  text(ctx, 'HARVEST BASKET', x + 16, hy, 13, PALETTE.inkSoft);
  let bx = x + 16;
  CROP_ORDER.forEach((id) => {
    const crop = CROPS[id];
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(bx + 8, hy + 16, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `×${garden.harvest[id]}`, bx + 20, hy + 21, 12, PALETTE.ink);
    bx += 52;
  });
  text(ctx, `Earned: ${garden.earned} coins`, x + 16, hy + 40, 12, PALETTE.ink, 'left', '400');

  // Season calendar
  const cy = hy + 58;
  text(ctx, 'SEASON CALENDAR', x + 16, cy, 13, PALETTE.inkSoft);
  const season = seasonOf(garden.day);
  SEASONS.forEach((s, i) => {
    const sx = x + 12 + i * 68;
    const current = s.name === season.name;
    ctx.fillStyle = current ? s.color : '#FFFFFF';
    roundRect(ctx, sx, cy + 10, 60, 44, 8);
    ctx.fill();
    if (current) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      roundRect(ctx, sx, cy + 10, 60, 44, 8);
      ctx.stroke();
    }
    text(ctx, s.name.slice(0, 3), sx + 30, cy + 28, 12, current ? '#FFFFFF' : PALETTE.ink, 'center');
    text(ctx, current ? `Day ${dayInSeason(garden.day)}` : '', sx + 30, cy + 44, 10, '#FFFFFF', 'center', '400');
  });
  const bonus = CROPS[season.bonus];
  text(ctx, `★ ${season.name} rewards ${bonus.name} (+50% coins)`, x + 16, cy + 74, 12, PALETTE.ink);
  text(ctx, `Festival goal: ${Math.min(garden.earned, GOAL_COINS)}/${GOAL_COINS} coins by Day ${GOAL_DAY}`, x + 16, cy + 94, 12, PALETTE.ink, 'left', '400');
  ctx.fillStyle = '#E0D3B8';
  roundRect(ctx, x + 16, cy + 102, 256, 8, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, x + 16, cy + 102, 256 * Math.min(1, garden.earned / GOAL_COINS), 8, 4);
  ctx.fill();
}

function drawBottomBar(ctx, garden) {
  ctx.fillStyle = 'rgba(59,42,26,0.85)';
  roundRect(ctx, 24, 640, 1000, 56, 12);
  ctx.fill();
  const last = garden.log[0] ?? '';
  text(ctx, last.slice(0, 95), 44, 674, 15, '#FFF8E7', 'left', '400');
  const b = endDayRect();
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, 'END DAY  →', b.x + 98, b.y + 33, 18, '#FFFFFF', 'center');
  text(ctx, '1-5 seeds · C can · B basket · X shovel · Space end day', 44, 626, 12, 'rgba(255,248,231,0.9)', 'left', '400');
}

function drawTitle(ctx, garden) {
  ctx.fillStyle = 'rgba(59,42,26,0.55)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.fillStyle = PALETTE.cream;
  roundRect(ctx, 290, 150, 700, 400, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 150, 700, 400, 20);
  ctx.stroke();
  text(ctx, 'SUNPETAL GARDEN', 640, 230, 46, PALETTE.ink, 'center');
  text(ctx, 'Plant it. Water it. Watch it grow.', 640, 268, 18, PALETTE.inkSoft, 'center', '400');
  text(ctx, 'Sixteen beds, five crops, four seasons.', 640, 306, 16, PALETTE.ink, 'center', '400');
  text(ctx, 'Crops pay off on different days — plant for the season,', 640, 334, 15, PALETTE.inkSoft, 'center', '400');
  text(ctx, 'not just for today. Earn 300 coins by Day 28 for the Harvest Festival.', 640, 356, 15, PALETTE.inkSoft, 'center', '400');
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 490, 390, 300, 56, 14);
  ctx.fill();
  text(ctx, '▶  START GARDENING', 640, 425, 20, '#FFFFFF', 'center');
  text(ctx, 'Click a bed to plant · watering can waters · ★ means ready to harvest', 640, 486, 13, PALETTE.inkSoft, 'center', '400');
  text(ctx, 'Keys: 1-5 seeds · C can · B basket · X shovel · Space end day · M mute', 640, 510, 13, PALETTE.inkSoft, 'center', '400');
}
