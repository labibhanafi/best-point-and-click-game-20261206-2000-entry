// The Glasshouse at Dusk — the painting. Everything the player sees is drawn here with
// canvas shapes: the dusk sky through the glasshouse ribs, the furniture, Bramble, Pippa,
// the dialogue bar, the inventory strip and the cursor. No images, no fonts to load.

import { BAND, FONT, PALETTE as P, VIEW } from './config.js';
import { HOTSPOTS, ITEMS } from './story.js';
import { currentChoices, currentLine } from './world.js';

// ---- small helpers ----------------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

// ---- the painted scene --------------------------------------------------------

function drawSkyAndGlass(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, BAND.sceneBottom);
  sky.addColorStop(0, P.skyLow);
  sky.addColorStop(0.45, P.skyMid);
  sky.addColorStop(0.8, P.skyHigh);
  sky.addColorStop(1, '#f9d976');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, BAND.sceneBottom);

  // the setting sun, low and huge, seen through the panes
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath(); ctx.arc(430, 470, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(430, 470, 96, 0, Math.PI * 2); ctx.fill();
  // the first moon, small and early, top right
  ctx.fillStyle = P.moon;
  ctx.beginPath(); ctx.arc(1120, 92, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.skyLow;
  ctx.beginPath(); ctx.arc(1106, 82, 26, 0, Math.PI * 2); ctx.fill();

  // glasshouse ribs: two great arches and the mullions between them
  ctx.strokeStyle = P.iron;
  ctx.lineWidth = 13;
  for (const cx of [210, 640, 1070]) {
    ctx.beginPath();
    ctx.moveTo(cx - 330, BAND.sceneBottom);
    ctx.quadraticCurveTo(cx, -190, cx + 330, BAND.sceneBottom);
    ctx.stroke();
  }
  ctx.lineWidth = 7;
  for (const x of [70, 355, 640, 925, 1210]) {
    ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, BAND.sceneBottom); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 196); ctx.lineTo(VIEW.width, 196); ctx.stroke();
  ctx.fillStyle = P.glassTint;
  ctx.fillRect(0, 0, VIEW.width, BAND.sceneBottom);

  // hanging planters with trailing vines
  for (const [hx, len] of [[150, 120], [520, 84], [880, 132], [1180, 96]]) {
    ctx.strokeStyle = P.ironLight; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hx, 0); ctx.lineTo(hx, 44); ctx.stroke();
    ctx.fillStyle = P.woodDark;
    ctx.beginPath(); ctx.ellipse(hx, 56, 30, 13, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = P.leaf; ctx.lineWidth = 5;
    for (const off of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(hx + off, 58);
      ctx.quadraticCurveTo(hx + off * 2, 58 + len * 0.6, hx + off, 58 + len);
      ctx.stroke();
    }
    ctx.fillStyle = P.leafLight;
    ctx.beginPath(); ctx.ellipse(hx, 52, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  void state;
}

function drawFloor(ctx) {
  ctx.fillStyle = P.tileA;
  ctx.fillRect(0, BAND.floorY - 26, VIEW.width, BAND.sceneBottom - BAND.floorY + 26);
  ctx.fillStyle = P.tileB;
  for (let x = 0; x < VIEW.width; x += 160) ctx.fillRect(x, BAND.floorY - 26, 80, BAND.sceneBottom - BAND.floorY + 26);
  ctx.strokeStyle = P.tileLine; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, BAND.floorY - 26); ctx.lineTo(VIEW.width, BAND.floorY - 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, BAND.sceneBottom); ctx.lineTo(VIEW.width, BAND.sceneBottom); ctx.stroke();
  // a worn rug down the middle, pointing at the orchid
  ctx.fillStyle = '#6d597a';
  ctx.beginPath();
  ctx.moveTo(520, BAND.sceneBottom); ctx.lineTo(760, BAND.sceneBottom); ctx.lineTo(712, BAND.floorY + 6); ctx.lineTo(568, BAND.floorY + 6);
  ctx.closePath(); ctx.fill();
}

function drawBarrel(ctx) {
  ctx.fillStyle = P.woodDark;
  ctx.beginPath(); ctx.ellipse(165, 556, 74, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.wood;
  ctx.fillRect(96, 436, 138, 122);
  ctx.beginPath(); ctx.ellipse(165, 436, 69, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7ec8e3';
  ctx.beginPath(); ctx.ellipse(165, 434, 58, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.iron; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(96, 472); ctx.lineTo(234, 472); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(96, 522); ctx.lineTo(234, 522); ctx.stroke();
  // a ladle resting on the rim
  ctx.strokeStyle = P.brass; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(196, 428); ctx.lineTo(228, 402); ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.ellipse(232, 398, 10, 7, 0.6, 0, Math.PI * 2); ctx.fill();
}

function drawSundial(ctx) {
  ctx.fillStyle = P.stoneDark;
  ctx.beginPath();
  ctx.moveTo(322, 562); ctx.lineTo(388, 562); ctx.lineTo(374, 492); ctx.lineTo(336, 492);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.stone;
  ctx.beginPath(); ctx.ellipse(355, 488, 62, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.stoneDark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(355, 488, 44, 10, 0, 0, Math.PI * 2); ctx.stroke();
  // the gnomon, and its long dusk shadow
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.moveTo(355, 486); ctx.lineTo(355, 452); ctx.lineTo(382, 486);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(40,20,40,0.25)';
  ctx.beginPath();
  ctx.moveTo(360, 490); ctx.lineTo(470, 496); ctx.lineTo(362, 496);
  ctx.closePath(); ctx.fill();
}

function drawBench(ctx, state) {
  // legs and top
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(856, 500, 16, 62); ctx.fillRect(1044, 500, 16, 62);
  ctx.fillStyle = P.wood;
  ctx.fillRect(838, 478, 238, 24);
  ctx.fillRect(838, 540, 238, 10);
  // seed trays and pots along the top
  const pots = [[866, '#c1666b'], [906, '#e07a5f'], [1058, '#c1666b'], [1018, '#e07a5f']];
  for (const [px, colour] of pots) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(px, 446); ctx.lineTo(px + 30, 446); ctx.lineTo(px + 25, 478); ctx.lineTo(px + 5, 478);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.leaf;
    ctx.beginPath(); ctx.ellipse(px + 15, 440, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#81b29a';
  ctx.fillRect(952, 452, 64, 26); // a seed tray
  ctx.fillStyle = P.leafLight;
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.ellipse(962 + i * 15, 450, 6, 8, 0, 0, Math.PI * 2); ctx.fill(); }
  // the sardine tin, until Pippa takes it
  if (!state.flags.tookSardines) {
    ctx.fillStyle = '#cfd8dc';
    roundRect(ctx, 962, 428, 46, 20, 5); ctx.fill();
    ctx.fillStyle = '#e76f51';
    ctx.fillRect(962, 434, 46, 8);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(976, 438, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  // twine ball and the chipped mug
  ctx.fillStyle = '#d9c7a7';
  ctx.beginPath(); ctx.arc(1032, 524, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4f1de';
  ctx.fillRect(872, 516, 22, 24);
  ctx.fillStyle = '#e07a5f'; ctx.fillRect(872, 516, 22, 6);
}

function drawShed(ctx, state) {
  // arched frame
  ctx.fillStyle = P.iron;
  roundRect(ctx, 1128, 306, 142, 256, 10); ctx.fill();
  if (state.flags.shedOpen) {
    // dark inside, with the can's silhouette gone (Pippa carries it now) and tools hanging
    ctx.fillStyle = '#131a16';
    roundRect(ctx, 1140, 318, 118, 232, 8); ctx.fill();
    ctx.strokeStyle = '#3d5a45'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1160, 340); ctx.lineTo(1160, 380); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1200, 340); ctx.lineTo(1200, 372); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1240, 340); ctx.lineTo(1240, 384); ctx.stroke();
    // the door itself, swung open toward the viewer
    ctx.fillStyle = P.woodDark;
    ctx.beginPath();
    ctx.moveTo(1140, 318); ctx.lineTo(1104, 344); ctx.lineTo(1104, 540); ctx.lineTo(1140, 550);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = P.wood;
    roundRect(ctx, 1140, 318, 118, 232, 8); ctx.fill();
    ctx.strokeStyle = P.woodDark; ctx.lineWidth = 5;
    for (const y of [380, 448, 516]) { ctx.beginPath(); ctx.moveTo(1142, y); ctx.lineTo(1256, y); ctx.stroke(); }
    ctx.strokeStyle = P.iron; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(1140, 356); ctx.lineTo(1258, 356); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1140, 500); ctx.lineTo(1258, 500); ctx.stroke();
    // the brass padlock
    ctx.strokeStyle = P.brass; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(1199, 424, 15, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = P.brass;
    roundRect(ctx, 1180, 424, 38, 34, 6); ctx.fill();
    ctx.fillStyle = P.iron;
    ctx.beginPath(); ctx.arc(1199, 440, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawOrchid(ctx, state) {
  // stone pedestal
  ctx.fillStyle = P.stoneDark;
  ctx.beginPath();
  ctx.moveTo(606, 562); ctx.lineTo(708, 562); ctx.lineTo(692, 452); ctx.lineTo(622, 452);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.stone;
  ctx.fillRect(596, 436, 122, 18);
  // the pot and the plant
  ctx.fillStyle = '#9d4edd';
  ctx.beginPath();
  ctx.moveTo(624, 436); ctx.lineTo(690, 436); ctx.lineTo(680, 396); ctx.lineTo(634, 396);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.leaf; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(657, 398); ctx.quadraticCurveTo(650, 350, 657, 318); ctx.stroke();
  ctx.fillStyle = P.leaf;
  for (const [lx, ly, r] of [[632, 372, 0.5], [682, 360, -0.5], [640, 330, 0.9], [676, 322, -0.9]]) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(r);
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (state.flags.bloomed) {
    // open: a star of pale petals around a gold heart, with drifting spores
    const glow = ctx.createRadialGradient(657, 306, 6, 657, 306, 90);
    glow.addColorStop(0, 'rgba(255,217,142,0.85)');
    glow.addColorStop(1, 'rgba(255,217,142,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(657, 306, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.bloomOpen;
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      ctx.save(); ctx.translate(657 + Math.cos(a) * 22, 306 + Math.sin(a) * 22); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(12, 0, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = P.bloomGlow;
    ctx.beginPath(); ctx.arc(657, 306, 13, 0, Math.PI * 2); ctx.fill();
  } else {
    // closed: a violet bud, trembling at the tip
    ctx.fillStyle = P.bloomClosed;
    ctx.beginPath();
    ctx.moveTo(657, 262);
    ctx.quadraticCurveTo(684, 300, 657, 330);
    ctx.quadraticCurveTo(630, 300, 657, 262);
    ctx.fill();
    ctx.fillStyle = P.leafLight;
    ctx.beginPath();
    ctx.moveTo(657, 262); ctx.lineTo(650, 240); ctx.lineTo(664, 240);
    ctx.closePath(); ctx.fill();
  }
}

// ---- creatures ------------------------------------------------------------------

function drawBramble(ctx, state) {
  // the crate he sits on
  ctx.fillStyle = P.wood;
  ctx.fillRect(436, 512, 112, 50);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 4;
  ctx.strokeRect(436, 512, 112, 50);
  ctx.beginPath(); ctx.moveTo(436, 512); ctx.lineTo(548, 562); ctx.stroke();
  // the key he sits on, until the sardines change hands
  if (!state.flags.fedBramble) {
    ctx.strokeStyle = P.brass; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(548, 540, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(556, 546); ctx.lineTo(572, 546); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(566, 546); ctx.lineTo(566, 554); ctx.stroke();
  }
  // body, head, ears, tail — a cat readable by silhouette alone
  ctx.fillStyle = P.cat;
  ctx.beginPath(); ctx.ellipse(492, 486, 46, 28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(456, 462, 24, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(438, 448); ctx.lineTo(434, 424); ctx.lineTo(452, 440);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(462, 440); ctx.lineTo(476, 422); ctx.lineTo(480, 446);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.cat; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(534, 492); ctx.quadraticCurveTo(566, 486, 560, 452); ctx.stroke();
  ctx.lineCap = 'butt';
  // a white chest patch and amber eyes
  ctx.fillStyle = P.catLight;
  ctx.beginPath(); ctx.ellipse(452, 476, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.catEye;
  ctx.beginPath(); ctx.ellipse(448, 460, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(464, 460, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
}

function drawPippa(ctx, state) {
  const p = state.pippa;
  const bobY = p.walking ? Math.abs(Math.sin(p.bob)) * 5 : Math.sin(state.time * 1.6) * 1.5;
  const feet = BAND.floorY + 14 - bobY;
  const dir = p.facing;
  ctx.save();
  ctx.translate(p.x, feet);
  ctx.scale(dir, 1);
  // boots and coat (the silhouette: a bell of dark plum)
  ctx.fillStyle = '#241a30';
  ctx.fillRect(-16, -8, 12, 10); ctx.fillRect(6, -8, 12, 10);
  ctx.fillStyle = P.coat;
  ctx.beginPath();
  ctx.moveTo(-13, -118); ctx.lineTo(13, -118); ctx.lineTo(30, -6); ctx.lineTo(-30, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.coatLight;
  ctx.beginPath();
  ctx.moveTo(-13, -118); ctx.lineTo(0, -118); ctx.lineTo(8, -6); ctx.lineTo(-30, -6);
  ctx.closePath(); ctx.fill();
  // the satchel she carries finds in
  ctx.fillStyle = P.wood;
  ctx.fillRect(-34, -78, 20, 24);
  ctx.fillStyle = P.brass; ctx.fillRect(-34, -78, 20, 6);
  // coral scarf
  ctx.fillStyle = P.scarf;
  ctx.beginPath();
  ctx.moveTo(-14, -118); ctx.lineTo(14, -118); ctx.lineTo(4, -96); ctx.lineTo(-8, -96);
  ctx.closePath(); ctx.fill();
  // head and hair
  ctx.fillStyle = P.skin;
  ctx.beginPath(); ctx.arc(0, -136, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.hair;
  ctx.beginPath(); ctx.arc(-4, -142, 15, Math.PI * 0.9, Math.PI * 1.9); ctx.fill();
  ctx.beginPath(); ctx.arc(-16, -146, 7, 0, Math.PI * 2); ctx.fill();
  // the straw hat with its determined sprout
  ctx.fillStyle = P.hat;
  ctx.beginPath(); ctx.ellipse(0, -150, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -156, 17, 10, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = P.leafLight; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -164); ctx.quadraticCurveTo(2, -176, 10, -178); ctx.stroke();
  ctx.fillStyle = P.leafLight;
  ctx.beginPath(); ctx.ellipse(12, -178, 7, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFireflies(ctx, state) {
  for (const f of state.fireflies) {
    const a = 0.35 + 0.3 * Math.sin(state.time * f.speed + f.phase);
    ctx.fillStyle = `rgba(255, 217, 142, ${Math.max(0.05, a)})`;
    ctx.beginPath(); ctx.arc(f.x, f.y + Math.sin(state.time * 0.4 + f.phase) * 6, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawForegroundLeaves(ctx) {
  ctx.fillStyle = 'rgba(16, 32, 24, 0.9)';
  for (const [x, y, s, r] of [[-10, 600, 90, 0.6], [1240, 610, 110, -0.4], [30, 8, 70, 2.6], [1252, 20, 80, -2.8]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// ---- interface ------------------------------------------------------------------

/** Where each inventory slot is drawn; input.js hit-tests with the same numbers. */
export function inventorySlotRect(index) {
  return { x: 16 + index * 176, y: BAND.inventoryTop + 8, w: 164, h: 68 };
}

export function drawItemIcon(ctx, itemId, cx, cy, size) {
  const s = size / 44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (itemId === 'letter') {
    ctx.fillStyle = '#fdf6e3';
    roundRect(ctx, -20, -14, 40, 28, 3); ctx.fill();
    ctx.strokeStyle = '#b08968'; ctx.lineWidth = 3;
    roundRect(ctx, -20, -14, 40, 28, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, -14); ctx.lineTo(0, 2); ctx.lineTo(20, -14); ctx.stroke();
    ctx.fillStyle = '#e76f51';
    ctx.beginPath(); ctx.arc(0, 4, 5, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'sardines') {
    ctx.fillStyle = '#cfd8dc';
    roundRect(ctx, -22, -11, 44, 22, 6); ctx.fill();
    ctx.fillStyle = '#e76f51'; ctx.fillRect(-22, -4, 44, 8);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(-6, 0, 6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, 0, 6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#37474f';
    ctx.beginPath(); ctx.arc(-8, -1, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -1, 1.4, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'key') {
    ctx.strokeStyle = P.brass; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-10, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 3); ctx.lineTo(20, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13, 3); ctx.lineTo(13, 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 3); ctx.lineTo(20, 15); ctx.stroke();
  } else if (itemId === 'canEmpty' || itemId === 'canFull') {
    ctx.fillStyle = '#b87333';
    ctx.beginPath();
    ctx.moveTo(-13, -16); ctx.lineTo(13, -16); ctx.lineTo(9, 18); ctx.lineTo(-9, 18);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8c5524'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -20, 12, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -14); ctx.quadraticCurveTo(24, -4, 14, 4); ctx.stroke();
    if (itemId === 'canFull') {
      ctx.fillStyle = '#7ec8e3';
      ctx.beginPath(); ctx.ellipse(0, -16, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  ctx.fillStyle = P.barFace;
  ctx.fillRect(0, BAND.inventoryTop, VIEW.width, BAND.inventoryBottom - BAND.inventoryTop);
  ctx.fillStyle = P.barEdge;
  ctx.fillRect(0, BAND.inventoryTop, VIEW.width, 3);
  for (let i = 0; i < 4; i += 1) {
    const r = inventorySlotRect(i);
    ctx.fillStyle = '#16211c';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = '#31463a'; ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    const itemId = state.inventory[i];
    if (itemId) {
      if (state.selectedItem === itemId) {
        ctx.strokeStyle = P.accent; ctx.lineWidth = 4;
        roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
      }
      drawItemIcon(ctx, itemId, r.x + 34, r.y + r.h / 2, 46);
      ctx.fillStyle = P.paper;
      ctx.font = FONT.itemName;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const words = ITEMS[itemId].name.split(' ');
      if (words.length > 1) {
        ctx.fillText(words[0], r.x + 64, r.y + r.h / 2 - 12);
        ctx.fillText(words.slice(1).join(' '), r.x + 64, r.y + r.h / 2 + 12);
      } else ctx.fillText(words[0], r.x + 64, r.y + r.h / 2);
    }
  }
  // the quiet instructions, right side
  ctx.fillStyle = '#9db8a9';
  ctx.font = FONT.hint;
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  const hint = state.selectedItem
    ? `Using: ${ITEMS[state.selectedItem].name} — now click a glowing thing`
    : 'Click: walk · a glowing thing: use it · H: names';
  ctx.fillText(hint, VIEW.width - 18, BAND.inventoryTop + 42);
}

/** Choice buttons float above the dialogue bar; input.js hit-tests these rects. */
export function choiceRects(state) {
  const choices = currentChoices(state);
  if (!choices) return [];
  return choices.map((choice, i) => ({
    id: choice.id,
    x: 660,
    y: BAND.dialogueTop - 18 - (choices.length - i) * 52,
    w: 596,
    h: 44,
  }));
}

function drawChoices(ctx, state) {
  const choices = currentChoices(state);
  if (!choices) return;
  const rects = choiceRects(state);
  choices.forEach((choice, i) => {
    const r = rects[i];
    ctx.fillStyle = 'rgba(23, 36, 30, 0.96)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = P.accent; ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    ctx.font = FONT.choice;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = P.accent;
    ctx.fillText(`${i + 1}.`, r.x + 22, r.y + r.h / 2 + 1);
    ctx.fillStyle = P.paper;
    ctx.fillText(choice.label, r.x + 58, r.y + r.h / 2 + 1);
    ctx.textAlign = 'left';
  });
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = P.barFace;
  ctx.fillRect(0, BAND.dialogueTop, VIEW.width, BAND.dialogueBottom - BAND.dialogueTop);
  ctx.fillStyle = P.barEdge;
  ctx.fillRect(0, BAND.dialogueTop, VIEW.width, 3);
  // While a choice is showing, the bar keeps the last spoken line behind it.
  const line = currentLine(state) ?? (currentChoices(state) ? state.lastLine : null);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  if (!line) {
    ctx.fillStyle = '#9db8a9';
    ctx.font = FONT.hint;
    ctx.fillText(state.flags.bloomed ? '' : 'The dusk hour is running. The Moonbloom, the cat, the key — in some order.', 28, BAND.dialogueTop + 56);
    return;
  }
  if (line.who) {
    ctx.fillStyle = line.who === 'Bramble' ? P.catEye : P.scarf;
    ctx.font = FONT.speaker;
    ctx.fillText(line.who.toUpperCase(), 28, BAND.dialogueTop + 34);
  }
  ctx.fillStyle = P.paper;
  ctx.font = FONT.dialogue;
  const lines = wrapText(ctx, line.text, 1180);
  lines.slice(0, 2).forEach((text, i) => {
    ctx.fillText(text, 28, BAND.dialogueTop + (line.who ? 72 : 54) + i * 33);
  });
  // the "more" tick
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.moveTo(1236, BAND.dialogueBottom - 16); ctx.lineTo(1252, BAND.dialogueBottom - 16); ctx.lineTo(1244, BAND.dialogueBottom - 6);
  ctx.closePath(); ctx.fill();
}

/** Hotspot affordances: a soft glow, a diamond marker, and (when asked) a name pill. */
export function drawHotspots(ctx, state, { labels = false, hoverId = null } = {}) {
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
  for (const spot of HOTSPOTS) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h - 6;
    const active = labels || hoverId === spot.id;
    ctx.fillStyle = `rgba(255, 183, 3, ${active ? 0.16 + 0.08 * pulse : 0.07})`;
    ctx.beginPath(); ctx.ellipse(cx, cy, spot.w * 0.62, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(cx, spot.y - 14);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = active ? P.accent : 'rgba(255,183,3,0.55)';
    const d = active ? 9 : 7;
    ctx.fillRect(-d / 1.4, -d / 1.4, d * 1.4, d * 1.4);
    ctx.restore();
    if (active) {
      ctx.font = FONT.hotspot;
      const w = ctx.measureText(spot.name).width + 28;
      const x = Math.max(8, Math.min(VIEW.width - w - 8, cx - w / 2));
      const y = Math.max(8, spot.y + (spot.labelDy ?? -58));
      ctx.fillStyle = 'rgba(20, 30, 25, 0.92)';
      roundRect(ctx, x, y, w, 34, 17); ctx.fill();
      ctx.strokeStyle = P.accent; ctx.lineWidth = 2;
      roundRect(ctx, x, y, w, 34, 17); ctx.stroke();
      ctx.fillStyle = P.paper;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(spot.name, x + w / 2, y + 18);
    }
  }
}

// ---- screens ----------------------------------------------------------------------

export function drawScene(ctx, state, opts = {}) {
  drawSkyAndGlass(ctx, state);
  drawFloor(ctx);
  drawBarrel(ctx);
  drawSundial(ctx);
  drawBench(ctx, state);
  drawShed(ctx, state);
  drawOrchid(ctx, state);
  drawBramble(ctx, state);
  drawPippa(ctx, state);
  drawFireflies(ctx, state);
  drawForegroundLeaves(ctx);
  drawHotspots(ctx, state, opts);
}

export function drawGame(ctx, state, opts = {}) {
  drawScene(ctx, state, opts);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawChoices(ctx, state);
}

export function drawTitle(ctx, state) {
  drawScene(ctx, state);
  ctx.fillStyle = 'rgba(16, 22, 26, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, BAND.sceneBottom);
  ctx.textAlign = 'center';
  ctx.fillStyle = P.paper;
  ctx.font = FONT.title;
  ctx.fillText('THE GLASSHOUSE', VIEW.width / 2, 218);
  ctx.fillText('AT DUSK', VIEW.width / 2, 300);
  ctx.fillStyle = P.bloomGlow;
  ctx.font = FONT.subtitle;
  ctx.fillText('A point-and-click story in one dusk hour', VIEW.width / 2, 352);
  ctx.fillStyle = P.paper;
  ctx.font = FONT.dialogue;
  const lines = wrapText(ctx, 'One thirsty Moonbloom. One missing key. One cat, sitting on it.', 900);
  lines.forEach((text, i) => ctx.fillText(text, VIEW.width / 2, 420 + i * 38));
  const pulse = 0.65 + 0.35 * Math.sin(state.time * 2.4);
  ctx.fillStyle = `rgba(255, 183, 3, ${pulse})`;
  ctx.font = FONT.choice;
  ctx.fillText('— click anywhere to begin —', VIEW.width / 2, 540);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, state) {
  drawScene(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  ctx.fillStyle = 'rgba(16, 22, 26, 0.38)';
  ctx.fillRect(0, 0, VIEW.width, BAND.sceneBottom);
  const w = 640; const h = 218; const x = (VIEW.width - w) / 2; const y = 168;
  ctx.fillStyle = 'rgba(23, 36, 30, 0.96)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = P.bloomGlow; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = P.bloomGlow;
  ctx.font = 'bold 44px Georgia, "Times New Roman", serif';
  ctx.fillText('THE MOONBLOOM OPENS', VIEW.width / 2, y + 66);
  ctx.fillStyle = P.paper;
  ctx.font = FONT.subtitle;
  ctx.fillText(`Solved in ${state.moves} errands, with one cat negotiated with.`, VIEW.width / 2, y + 116);
  ctx.font = FONT.choice;
  ctx.fillText('The glasshouse is quiet. The dusk was enough.', VIEW.width / 2, y + 156);
  ctx.fillStyle = P.accent;
  ctx.fillText('— click to keep another dusk —', VIEW.width / 2, y + 196);
  ctx.textAlign = 'left';
}

/** The cursor: a small brass ring that opens over anything usable, with its name. */
export function drawCursor(ctx, pointer, hoverName) {
  if (!pointer.inside) return;
  ctx.strokeStyle = hoverName ? P.accent : 'rgba(253, 246, 227, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(pointer.x, pointer.y, hoverName ? 13 : 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = hoverName ? P.accent : 'rgba(253, 246, 227, 0.9)';
  ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 2.6, 0, Math.PI * 2); ctx.fill();
  if (hoverName) {
    ctx.font = FONT.hotspot;
    const w = ctx.measureText(hoverName).width + 24;
    const x = Math.min(VIEW.width - w - 6, pointer.x + 18);
    const y = Math.max(6, pointer.y - 40);
    ctx.fillStyle = 'rgba(20, 30, 25, 0.92)';
    roundRect(ctx, x, y, w, 32, 16); ctx.fill();
    ctx.fillStyle = P.paper;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(hoverName, x + w / 2, y + 17);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
}
