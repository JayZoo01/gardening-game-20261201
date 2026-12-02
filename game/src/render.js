// Sunpetal Garden — every pixel: the sky and fence, the four beds, crops at
// each growth stage, the watering can in hand, the seed and harvest panels,
// the season calendar, and the title / pause / year-end screens.

import {
  BELT, BEDS, CALENDAR, CROP_IDS, CROPS, DAYS_PER_SEASON, FIELD, FONT,
  GOAL_COINS, HARVEST_PANEL, NEXT_DAY_BTN, PALETTE, PLOT, SEASONS,
  SEED_PACK, SEEDS_PANEL, TOOL_HINTS, TOOL_NAMES, TOOLS, TOTAL_DAYS,
} from './config.js';
import { dayInSeason, isRipe, seasonOf, stageOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

function seasonSky(season) {
  if (season === 2) return [PALETTE.skyTopAutumn, PALETTE.skyBottomAutumn];
  if (season === 3) return [PALETTE.skyTopWinter, PALETTE.skyBottomWinter];
  return [PALETTE.skyTop, PALETTE.skyBottom];
}

function seasonIcon(season) {
  return ['✿', '☀', '🍂', '❄'][season];
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSky(world) {
    const season = seasonOf(world.day);
    const [top, bottom] = seasonSky(season);
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, top);
    g.addColorStop(0.55, bottom);
    g.addColorStop(0.551, PALETTE.grass);
    g.addColorStop(1, PALETTE.grassDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Sun (or pale winter sun) and drifting clouds.
    const sx = 1120, sy = 52;
    ctx.fillStyle = season === 3 ? '#fff6cf' : '#ffd94d';
    circle(ctx, sx, sy, 30);
    ctx.fillStyle = 'rgba(255, 217, 77, 0.25)';
    circle(ctx, sx, sy, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const t = world.time;
    for (let i = 0; i < 3; i++) {
      const cx = ((t * 6 + i * 420) % 1400) - 60;
      const cy = 44 + i * 26;
      ellipse(ctx, cx, cy, 42, 15);
      ellipse(ctx, cx + 30, cy + 5, 30, 12);
      ellipse(ctx, cx - 32, cy + 6, 26, 10);
    }
    // Rolling hills.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ellipse(ctx, 180, 108, 260, 34);
    ellipse(ctx, 700, 104, 320, 30);
  }

  // Picket fence along the top of the garden, drawn after the top bar so it
  // is fully visible, with a flower border along the bottom grass.
  function drawFence() {
    ctx.fillStyle = '#f5ead2';
    for (let x = 44; x < 860; x += 26) {
      ctx.fillRect(x, 97, 12, 17);
      ctx.beginPath();
      ctx.moveTo(x, 97);
      ctx.lineTo(x + 6, 90);
      ctx.lineTo(x + 12, 97);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(36, 110, 824, 6);
    const flowers = ['#ff8fb3', '#ffd94d', '#b7a6ff', '#ff9d6b'];
    for (let i = 0; i < 24; i++) {
      const fx = 52 + i * 34;
      ctx.fillStyle = flowers[i % 4];
      circle(ctx, fx, 700, 4);
      ctx.fillStyle = '#fff3b0';
      circle(ctx, fx, 700, 1.8);
    }
  }

  function drawTopBar(world, best) {
    ctx.fillStyle = 'rgba(255,253,244,0.94)';
    ctx.fillRect(0, 0, FIELD.width, 92);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 92, FIELD.width, 3);

    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 30px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('☀ Sunpetal Garden', 24, 34);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('A four-season garden · plant, water, harvest', 26, 66);

    // Coins and goal.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8a5a2e';
    rr(ctx, 470, 16, 180, 60, 12);
    ctx.fill();
    ctx.fillStyle = '#fff8e1';
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText(`🪙 ${world.coins}`, 560, 40);
    ctx.font = `13px ${FONT}`;
    ctx.fillText(`earned ${world.totalEarned} / goal ${GOAL_COINS}`, 560, 64);

    // Season, day and weather.
    const season = seasonOf(world.day);
    ctx.fillStyle = '#8a5a2e';
    rr(ctx, 672, 16, 300, 60, 12);
    ctx.fill();
    ctx.fillStyle = '#fff8e1';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText(
      `${seasonIcon(season)} ${SEASONS[season]} · Day ${dayInSeason(world.day)} of ${DAYS_PER_SEASON}`,
      822, 36,
    );
    ctx.font = `14px ${FONT}`;
    ctx.fillText(
      `Year day ${world.day} / ${TOTAL_DAYS} · ${world.weather === 'sunny' ? '☀ Sunny' : world.weather === 'cloudy' ? '☁ Cloudy' : '🌧 Rainy — free watering!'}`,
      822, 62,
    );

    // Best score.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT}`;
    ctx.fillText(`Best year: ${best} coins`, 1256, 34);
    ctx.fillText('P pause · M mute · R restart', 1256, 62);
    ctx.textAlign = 'left';
  }

  function drawPlot(world, plot) {
    const { x, y, w, h } = plot;
    // Soil.
    if (!plot.tilled) {
      ctx.fillStyle = PALETTE.untilled;
      rr(ctx, x, y, w, h, 10);
      ctx.fill();
      ctx.fillStyle = '#8fa055';
      for (let i = 0; i < 4; i++) {
        const gx = x + 16 + i * 26;
        ctx.beginPath();
        ctx.moveTo(gx, y + h - 12);
        ctx.quadraticCurveTo(gx + 3, y + h - 26, gx + 7, y + h - 12);
        ctx.quadraticCurveTo(gx + 4, y + h - 18, gx + 1, y + h - 12);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = plot.watered ? PALETTE.soilWet : PALETTE.soil;
      rr(ctx, x, y, w, h, 10);
      ctx.fill();
      ctx.fillStyle = plot.watered ? PALETTE.soilWetDark : PALETTE.soilDark;
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(x + 12, y + 16 + i * 22, w - 24, 4);
      }
      if (plot.watered) {
        ctx.fillStyle = 'rgba(120,200,255,0.35)';
        ellipse(ctx, x + w - 22, y + 16, 12, 5);
        ellipse(ctx, x + 26, y + h - 14, 10, 4);
      }
    }
    // Weed.
    if (plot.weed) {
      ctx.strokeStyle = '#3f7d33';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const wx = x + w / 2 - 18 + i * 9;
        ctx.beginPath();
        ctx.moveTo(wx, y + h - 14);
        ctx.quadraticCurveTo(wx + 4, y + h - 34, wx + (i % 2 ? 8 : -6), y + h - 40);
        ctx.stroke();
      }
    }
    if (plot.crop) drawCrop(world, plot);
    // Aphid.
    if (plot.aphid && plot.crop) {
      const ax = x + w / 2 + 22;
      const ay = y + 26 + Math.sin(world.time * 6 + plot.phase) * 2;
      ctx.fillStyle = '#2d1a12';
      ellipse(ctx, ax, ay, 6, 5);
      ctx.strokeStyle = '#2d1a12';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(ax - 4, ay - 3 + i * 3);
        ctx.lineTo(ax - 10, ay - 6 + i * 3);
        ctx.moveTo(ax + 4, ay - 3 + i * 3);
        ctx.lineTo(ax + 10, ay - 6 + i * 3);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      circle(ctx, ax - 2, ay - 2, 1.4);
    }
    // Ripe glow.
    if (plot.crop && isRipe(plot)) {
      const pulse = 0.5 + 0.5 * Math.sin(world.time * 3 + plot.phase);
      ctx.strokeStyle = `rgba(255, 215, 77, ${0.45 + 0.4 * pulse})`;
      ctx.lineWidth = 3;
      rr(ctx, x + 2, y + 2, w - 4, h - 4, 9);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 240, 170, ${0.5 + 0.4 * pulse})`;
      circle(ctx, x + w - 14, y + 12, 4);
      circle(ctx, x + 16, y + 18, 3);
    }
    // Thirsty marker.
    if (plot.crop && !plot.watered && !isRipe(plot) && plot.dryDays >= 1) {
      ctx.fillStyle = '#2b8fd4';
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText('💧', x + w - 8, y + h - 8);
      ctx.textAlign = 'left';
    }
  }

  function drawCrop(world, plot) {
    const crop = CROPS[plot.crop];
    const stage = stageOf(plot);
    const cx = plot.x + plot.w / 2;
    const baseY = plot.y + plot.h - 12;
    const wilted = plot.dryDays >= 2 && !isRipe(plot);
    const sway = Math.sin(world.time * 1.6 + plot.phase) * (wilted ? 1 : 3);
    const bob = isRipe(plot) ? Math.sin(world.time * 2.4 + plot.phase) * 2 : 0;
    ctx.save();
    ctx.translate(sway, bob);
    if (wilted) {
      ctx.globalAlpha = 0.75;
      ctx.rotate(0.12);
    }
    const green = wilted ? '#9a8a5a' : '#4e9b47';
    const darkGreen = wilted ? '#7d6f45' : '#3a7d33';

    if (stage === 0) {
      leaf(ctx, cx - 4, baseY, 12, -2.2, green);
      leaf(ctx, cx + 4, baseY, 12, -0.9, darkGreen);
    } else if (stage === 1) {
      ctx.strokeStyle = green;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.quadraticCurveTo(cx + 3, baseY - 14, cx, baseY - 22);
      ctx.stroke();
      leaf(ctx, cx, baseY - 20, 13, -2.4, green);
      leaf(ctx, cx, baseY - 18, 13, -0.7, darkGreen);
      leaf(ctx, cx, baseY - 12, 11, -1.7, green);
    } else if (stage === 2) {
      ctx.strokeStyle = darkGreen;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx, baseY - 30);
      ctx.stroke();
      leaf(ctx, cx, baseY - 26, 20, -2.5, green);
      leaf(ctx, cx, baseY - 22, 20, -0.6, darkGreen);
      leaf(ctx, cx, baseY - 14, 17, -1.9, green);
      leaf(ctx, cx, baseY - 10, 16, -1.2, darkGreen);
      if (crop.kind === 'mound') {
        ctx.fillStyle = crop.colour;
        circle(ctx, cx + 16, baseY - 6, 7);
      }
    } else if (stage === 3) {
      ctx.strokeStyle = darkGreen;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx, baseY - 36);
      ctx.stroke();
      leaf(ctx, cx, baseY - 30, 22, -2.5, green);
      leaf(ctx, cx, baseY - 26, 22, -0.6, darkGreen);
      leaf(ctx, cx, baseY - 16, 18, -1.8, green);
      if (crop.kind === 'flower') {
        drawBloom(ctx, cx, baseY - 42, 9, crop.petal, crop.colour);
      } else if (crop.kind === 'vine') {
        ctx.fillStyle = '#7ec850';
        circle(ctx, cx - 10, baseY - 34, 6);
        circle(ctx, cx + 11, baseY - 30, 6);
      } else if (crop.kind === 'berry') {
        ctx.fillStyle = crop.colour;
        circle(ctx, cx - 8, baseY - 38, 5);
        circle(ctx, cx + 9, baseY - 36, 5);
      } else if (crop.kind === 'mound') {
        ctx.fillStyle = crop.colour;
        ellipse(ctx, cx + 14, baseY - 8, 13, 10);
      } else {
        leaf(ctx, cx, baseY - 38, 18, -1.5, '#6db35e');
      }
    } else {
      // Ripe.
      if (crop.kind === 'flower') {
        ctx.strokeStyle = darkGreen;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.lineTo(cx, baseY - 38);
        ctx.stroke();
        leaf(ctx, cx, baseY - 24, 22, -2.5, green);
        leaf(ctx, cx, baseY - 18, 20, -0.6, darkGreen);
        drawBloom(ctx, cx, baseY - 46, 15, crop.petal, crop.colour);
      } else if (crop.kind === 'vine') {
        ctx.strokeStyle = darkGreen;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.quadraticCurveTo(cx - 12, baseY - 22, cx - 6, baseY - 38);
        ctx.stroke();
        leaf(ctx, cx - 4, baseY - 26, 20, -2.4, green);
        leaf(ctx, cx - 2, baseY - 16, 18, -0.8, darkGreen);
        ctx.fillStyle = crop.colour;
        circle(ctx, cx - 14, baseY - 36, 9);
        circle(ctx, cx + 8, baseY - 40, 9);
        circle(ctx, cx + 2, baseY - 28, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        circle(ctx, cx - 17, baseY - 39, 2.5);
        circle(ctx, cx + 5, baseY - 43, 2.5);
      } else if (crop.kind === 'root') {
        ctx.strokeStyle = green;
        ctx.lineWidth = 3;
        for (const dx of [-12, -4, 4, 12]) {
          ctx.beginPath();
          ctx.moveTo(cx + dx * 0.5, baseY);
          ctx.quadraticCurveTo(cx + dx, baseY - 18, cx + dx * 1.4, baseY - 30);
          ctx.stroke();
        }
        ctx.fillStyle = crop.colour;
        ellipse(ctx, cx - 12, baseY - 4, 8, 6);
        ellipse(ctx, cx + 12, baseY - 4, 8, 6);
        ellipse(ctx, cx, baseY - 2, 9, 6);
      } else if (crop.kind === 'mound') {
        ctx.strokeStyle = darkGreen;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.quadraticCurveTo(cx - 18, baseY - 16, cx - 8, baseY - 26);
        ctx.stroke();
        leaf(ctx, cx, baseY - 22, 24, -2.5, green);
        leaf(ctx, cx, baseY - 14, 20, -0.6, darkGreen);
        ctx.fillStyle = crop.colour;
        ellipse(ctx, cx + 18, baseY - 8, 20, 15);
        ctx.strokeStyle = '#b95c0e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + 18, baseY - 22);
        ctx.quadraticCurveTo(cx + 14, baseY - 12, cx + 18, baseY - 2);
        ctx.stroke();
        ctx.fillStyle = '#7d5a2e';
        ctx.fillRect(cx + 14, baseY - 26, 7, 6);
      } else {
        // berry
        ctx.strokeStyle = darkGreen;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.lineTo(cx, baseY - 34);
        ctx.stroke();
        leaf(ctx, cx, baseY - 26, 22, -2.5, green);
        leaf(ctx, cx, baseY - 20, 20, -0.6, darkGreen);
        ctx.fillStyle = crop.colour;
        circle(ctx, cx - 12, baseY - 36, 7);
        circle(ctx, cx + 11, baseY - 38, 7);
        circle(ctx, cx, baseY - 44, 7);
        circle(ctx, cx + 2, baseY - 30, 6);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        circle(ctx, cx - 14, baseY - 38, 2);
        circle(ctx, cx - 2, baseY - 46, 2);
      }
    }
    ctx.restore();
  }

  function drawBloom(ctx, x, y, r, petalColour, centreColour) {
    ctx.fillStyle = petalColour;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.62, r * 0.62);
    }
    ctx.fillStyle = centreColour;
    circle(ctx, x, y, r * 0.55);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    circle(ctx, x - r * 0.2, y - r * 0.2, r * 0.18);
  }

  function drawBeds(world) {
    for (const bed of BEDS) {
      ctx.fillStyle = PALETTE.bedWoodDark;
      rr(ctx, bed.x - 4, bed.y - 4, 400, 204, 12);
      ctx.fill();
      ctx.fillStyle = PALETTE.bedWood;
      rr(ctx, bed.x, bed.y, 392, 196, 10);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      rr(ctx, bed.x + 8, bed.y + 8, 376, 180, 8);
      ctx.fill();
      // Bed name on the frame's bottom strip, clear of the plots.
      ctx.fillStyle = '#f5ead2';
      ctx.font = `bold 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(bed.name, bed.x + 196, bed.y + 192);
      ctx.textAlign = 'left';
    }
    for (const plot of world.plots) drawPlot(world, plot);
    ctx.textAlign = 'left';
  }

  function panel(x, y, w, h, title) {
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    rr(ctx, x + 3, y + 4, w, h, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 14);
    ctx.stroke();
    if (title) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 17px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(title, x + 16, y + 26);
    }
  }

  function drawCalendar(world) {
    const { x, y, w, h } = CALENDAR;
    panel(x, y, w, h, '📅 Season Calendar');
    const season = seasonOf(world.day);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `14px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${TOTAL_DAYS - world.day} days left`, x + w - 16, y + 26);
    ctx.textAlign = 'left';
    const rowY0 = y + 48;
    const rowH = 26;
    for (let s = 0; s < SEASONS.length; s++) {
      const ry = rowY0 + s * rowH;
      ctx.fillStyle = s === season ? PALETTE.text : PALETTE.muted;
      ctx.font = `${s === season ? 'bold ' : ''}14px ${FONT}`;
      ctx.fillText(`${seasonIcon(s)} ${SEASONS[s]}`, x + 16, ry + 5);
      for (let d = 0; d < DAYS_PER_SEASON; d++) {
        const dx = x + 108 + d * 32;
        const dy = ry;
        const dayNo = s * DAYS_PER_SEASON + d + 1;
        if (dayNo < world.day) {
          ctx.fillStyle = '#b8a888';
          circle(ctx, dx, dy, 7);
          ctx.fillStyle = '#fffdf4';
          ctx.font = `bold 9px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.fillText('✓', dx, dy + 3);
          ctx.textAlign = 'left';
        } else if (dayNo === world.day) {
          const pulse = 0.5 + 0.5 * Math.sin(world.time * 4);
          ctx.fillStyle = `rgba(242, 201, 76, ${0.5 + 0.4 * pulse})`;
          circle(ctx, dx, dy, 11);
          ctx.fillStyle = '#8a5a2e';
          circle(ctx, dx, dy, 7);
          ctx.fillStyle = '#fff';
          ctx.font = `bold 9px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.fillText(String(d + 1), dx, dy + 3);
          ctx.textAlign = 'left';
        } else {
          ctx.strokeStyle = '#cbb98f';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(dx, dy, 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  }

  function drawSeedPackets(world) {
    const { x, y, w, h } = SEEDS_PANEL;
    panel(x, y, w, h, '🌱 Seed Inventory');
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('click to sow · + buys 3', x + w - 16, y + 26);
    ctx.textAlign = 'left';
    const cw = 62;
    const gap = 6;
    for (let i = 0; i < CROP_IDS.length; i++) {
      const id = CROP_IDS[i];
      const crop = CROPS[id];
      const px = x + 12 + i * (cw + gap);
      const py = y + 40;
      const selected = world.selectedTool === 'seeds' && world.selectedSeed === id;
      ctx.fillStyle = selected ? '#fff3c4' : '#f7efdc';
      rr(ctx, px, py, cw, 96, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : '#e0d3b3';
      ctx.lineWidth = selected ? 3 : 2;
      rr(ctx, px, py, cw, 96, 10);
      ctx.stroke();
      // Packet art: a little sprout in the crop's colour.
      ctx.fillStyle = crop.colour;
      rr(ctx, px + 5, py + 10, cw - 10, 30, 6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `bold 10px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(crop.name, px + cw / 2, py + 29);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 20px ${FONT}`;
      ctx.fillText(`×${world.seeds[id]}`, px + cw / 2, py + 62);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `12px ${FONT}`;
      ctx.fillText(`🪙${crop.price} each`, px + cw / 2, py + 80);
      // Buy button.
      ctx.fillStyle = world.coins >= crop.price * SEED_PACK ? '#4e9b47' : '#b0a58c';
      circle(ctx, px + cw - 10, py + 8, 11);
      ctx.fillStyle = '#fff';
      ctx.font = `bold 14px ${FONT}`;
      ctx.fillText('+', px + cw - 10, py + 9);
      ctx.textAlign = 'left';
    }
  }

  function drawHarvest(world) {
    const { x, y, w, h } = HARVEST_PANEL;
    panel(x, y, w, h, '🧺 Harvest Basket');
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${world.totalHarvested} picked · ${world.totalEarned} 🪙`, x + w - 16, y + 26);
    ctx.textAlign = 'left';
    const cw = 62;
    const gap = 6;
    for (let i = 0; i < CROP_IDS.length; i++) {
      const id = CROP_IDS[i];
      const crop = CROPS[id];
      const px = x + 12 + i * (cw + gap);
      const py = y + 40;
      ctx.fillStyle = '#f7efdc';
      rr(ctx, px, py, cw, 56, 10);
      ctx.fill();
      ctx.fillStyle = crop.colour;
      circle(ctx, px + cw / 2, py + 16, 9);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`×${world.harvest[id]}`, px + cw / 2, py + 42);
      ctx.textAlign = 'left';
    }
    // Goal progress bar.
    const barX = x + 16;
    const barY = y + h - 18;
    const barW = w - 32;
    const frac = Math.min(1, world.totalEarned / GOAL_COINS);
    ctx.fillStyle = '#e8dcc0';
    rr(ctx, barX, barY, barW, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    rr(ctx, barX, barY, Math.max(10, barW * frac), 10, 5);
    ctx.fill();
  }

  function drawBelt(world) {
    for (let i = 0; i < TOOLS.length; i++) {
      const tool = TOOLS[i];
      const bx = BELT.x + i * (BELT.w + BELT.gap);
      const by = BELT.y;
      const selected = world.selectedTool === tool;
      ctx.fillStyle = selected ? '#fff3c4' : PALETTE.panel;
      rr(ctx, bx, by, BELT.w, BELT.h, 12);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
      ctx.lineWidth = selected ? 3 : 2;
      rr(ctx, bx, by, BELT.w, BELT.h, 12);
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(toolIcon(tool), bx + BELT.w / 2, by + 22);
      ctx.font = `13px ${FONT}`;
      ctx.fillText(TOOL_NAMES[tool], bx + BELT.w / 2, by + 44);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `11px ${FONT}`;
      ctx.fillText(`[${i + 1}]`, bx + BELT.w - 14, by + 14);
    }
    ctx.textAlign = 'left';
    // Hint line under the belt.
    ctx.fillStyle = 'rgba(255,253,244,0.92)';
    rr(ctx, BELT.x, BELT.y + BELT.h + 8, 800, 30, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `15px ${FONT}`;
    ctx.fillText(`💡 ${TOOL_HINTS[world.selectedTool]}`, BELT.x + 12, BELT.y + BELT.h + 27);
  }

  function toolIcon(tool) {
    return { hoe: '⛏', seeds: '🌱', can: '🚿', basket: '🧺', trowel: '🥄' }[tool] ?? '•';
  }

  function drawNextDay(world) {
    const { x, y, w, h } = NEXT_DAY_BTN;
    const disabled = world.over;
    ctx.fillStyle = disabled ? '#b0a58c' : '#e67e22';
    rr(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    rr(ctx, x, y + h - 8, w, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(world.over ? 'Year complete ✓' : 'Next Day  →   (Space)', x + w / 2, y + h / 2 + 1);
    ctx.textAlign = 'left';
  }

  function drawWeatherFx(world) {
    if (world.weather === 'rainy') {
      ctx.strokeStyle = 'rgba(120,170,230,0.55)';
      ctx.lineWidth = 2;
      for (const r of world.rain) {
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 4, r.y + 16);
        ctx.stroke();
      }
    }
    // Butterflies.
    for (const b of world.butterflies) {
      const flap = Math.sin(world.time * 18 + b.phase) * 0.6;
      ctx.fillStyle = b.colour;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(flap * 0.4);
      ellipse(ctx, -5, 0, 6, 4 + flap * 3);
      ellipse(ctx, 5, 0, 6, 4 + flap * 3);
      ctx.fillStyle = '#4a3419';
      ellipse(ctx, 0, 0, 1.6, 5);
      ctx.restore();
    }
    // Watering droplets and harvest sparkles.
    ctx.fillStyle = '#4fc3f7';
    for (const d of world.drops) {
      ctx.globalAlpha = Math.max(0, 1 - d.t / 0.7);
      ellipse(ctx, d.x, d.y, 3, 5);
    }
    ctx.globalAlpha = 1;
    for (const p of world.puffs) {
      const a = Math.max(0, 1 - p.t / 0.8);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.colour;
      const s = 3 + p.t * 10;
      ctx.fillRect(p.x - s / 2, p.y - 1, s, 2);
      ctx.fillRect(p.x - 1, p.y - s / 2, 2, s);
    }
    ctx.globalAlpha = 1;
  }

  function drawCanCursor(mouse, pouring) {
    const x = mouse.x;
    const y = mouse.y;
    ctx.save();
    ctx.translate(x, y);
    // Handle.
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(6, -6, 20, -Math.PI * 0.7, Math.PI * 0.25);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#4fc3f7';
    rr(ctx, -16, -24, 44, 34, 10);
    ctx.fill();
    ctx.strokeStyle = '#2b8fd4';
    ctx.lineWidth = 2.5;
    rr(ctx, -16, -24, 44, 34, 10);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    rr(ctx, -12, -20, 36, 8, 4);
    ctx.fill();
    // Spout with rose head, tilted down-left.
    ctx.strokeStyle = '#2b8fd4';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(-34, 6);
    ctx.stroke();
    ctx.fillStyle = '#2b8fd4';
    circle(ctx, -36, 8, 7);
    ctx.fillStyle = '#7ec8f7';
    circle(ctx, -36, 8, 4);
    // Droplets while pouring.
    if (pouring) {
      ctx.fillStyle = '#4fc3f7';
      for (let i = 0; i < 5; i++) {
        const dy = ((mouse.pourT ?? 0) * 90 + i * 14) % 56;
        ellipse(ctx, -36 + Math.sin(i * 2.1) * 4, 16 + dy, 2.6, 4);
      }
    }
    ctx.restore();
  }

  function drawToolCursor(world, mouse) {
    if (world.selectedTool === 'can') {
      drawCanCursor(mouse, mouse.down);
      return;
    }
    // A small floating badge for the other tools.
    ctx.fillStyle = 'rgba(255,253,244,0.95)';
    circle(ctx, mouse.x + 16, mouse.y - 16, 16);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mouse.x + 16, mouse.y - 16, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `17px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(toolIcon(world.selectedTool), mouse.x + 16, mouse.y - 10);
    ctx.textAlign = 'left';
  }

  function drawToast(world) {
    if (!world.toast) return;
    const a = Math.min(1, world.toastT / 0.6);
    ctx.globalAlpha = a;
    ctx.font = `bold 17px ${FONT}`;
    const tw = ctx.measureText(world.toast).width + 32;
    ctx.fillStyle = 'rgba(74,52,25,0.92)';
    rr(ctx, (FIELD.width - tw) / 2, 100, tw, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#fff8e1';
    ctx.textAlign = 'center';
    ctx.fillText(world.toast, FIELD.width / 2, 120);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  function drawTitle(world, best) {
    ctx.fillStyle = 'rgba(40,60,30,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(255,253,244,0.96)';
    rr(ctx, 290, 120, 700, 480, 24);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    rr(ctx, 290, 120, 700, 480, 24);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e67e22';
    ctx.font = `bold 54px ${FONT}`;
    ctx.fillText('☀ Sunpetal Garden', 640, 196);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `20px ${FONT}`;
    ctx.fillText('A four-season gardening game', 640, 232);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `16px ${FONT}`;
    ctx.fillText('Till the beds · sow the seeds · water every day · harvest the ripe crops', 640, 262);
    ctx.fillText('Mind the seasons — pumpkins love autumn, moonberries love winter.', 640, 286);
    ctx.textAlign = 'left';
    const lines = [
      ['⛏  1  Hoe', 'till a bare plot'],
      ['🌱  2  Seeds', 'pick a packet, click a tilled plot'],
      ['🚿  3  Watering can', 'click a plot to water it'],
      ['🧺  4  Basket', 'click a glowing ripe crop'],
      ['🥄  5  Trowel', 'clear weeds and aphids'],
      ['Space', 'end the day — watered crops grow'],
    ];
    ctx.font = `16px ${FONT}`;
    let ly = 322;
    for (const [k, v] of lines) {
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(k, 360, ly);
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(v, 560, ly);
      ly += 28;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e67e22';
    ctx.font = `bold 22px ${FONT}`;
    const blink = 0.6 + 0.4 * Math.sin(world.time * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('Press Enter or click to start  ·  earn 150 coins in 28 days', 640, 522);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `15px ${FONT}`;
      ctx.fillText(`Best year so far: ${best} coins earned`, 640, 556);
    }
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(40,60,30,0.5)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(255,253,244,0.97)';
    rr(ctx, 440, 280, 400, 160, 20);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText('Paused', 640, 340);
    ctx.font = `17px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Press P to keep gardening', 640, 380);
    ctx.textAlign = 'left';
  }

  function drawOver(world, best) {
    ctx.fillStyle = 'rgba(40,60,30,0.5)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(255,253,244,0.97)';
    rr(ctx, 330, 110, 620, 500, 24);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    rr(ctx, 330, 110, 620, 500, 24);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e67e22';
    ctx.font = `bold 40px ${FONT}`;
    ctx.fillText(world.won ? '🌻 A Bountiful Year!' : '🌱 The Year in Bloom', 640, 180);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT}`;
    ctx.fillText(
      world.won
        ? `You earned ${world.totalEarned} coins — past the goal of ${GOAL_COINS}!`
        : `You earned ${world.totalEarned} coins — the goal was ${GOAL_COINS}.`,
      640, 222,
    );
    const rows = [
      ['Crops harvested', String(world.totalHarvested)],
      ['Coins earned', `${world.totalEarned} 🪙`],
      ['Coins in hand', `${world.coins} 🪙`],
      ['Best year', `${best} coins`],
    ];
    let ry = 272;
    ctx.font = `18px ${FONT}`;
    for (const [k, v] of rows) {
      ctx.fillStyle = PALETTE.muted;
      ctx.textAlign = 'left';
      ctx.fillText(k, 400, ry);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'right';
      ctx.fillText(v, 880, ry);
      ry += 36;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `16px ${FONT}`;
    ctx.fillText('Your harvest basket:', 640, ry + 8);
    ry += 40;
    let bx = 640 - (CROP_IDS.length * 62) / 2;
    for (const id of CROP_IDS) {
      ctx.fillStyle = '#f7efdc';
      rr(ctx, bx, ry, 56, 56, 10);
      ctx.fill();
      ctx.fillStyle = CROPS[id].colour;
      circle(ctx, bx + 28, ry + 20, 10);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 15px ${FONT}`;
      ctx.fillText(`×${world.harvest[id]}`, bx + 28, ry + 46);
      bx += 62;
    }
    ctx.fillStyle = '#e67e22';
    ctx.font = `bold 20px ${FONT}`;
    const blink = 0.6 + 0.4 * Math.sin(world.time * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('Press R to plant a new year', 640, ry + 100);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function draw(state) {
    const { world, screen, mouse, best } = state;
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawSky(world);
    drawTopBar(world, best);
    drawFence();
    drawBeds(world);
    drawCalendar(world);
    drawSeedPackets(world);
    drawHarvest(world);
    drawBelt(world);
    drawNextDay(world);
    drawWeatherFx(world);
    drawToast(world);
    if (screen === SCREEN_PLAY && mouse) drawToolCursor(world, mouse);
    if (screen === SCREEN_TITLE) drawTitle(world, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(world, best);
  }

  return { draw };
}
