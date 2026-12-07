// The Glasshouse at Dusk — input: turning mouse and keyboard into intents.
// Pure hit-testing lives here (hotspots, inventory slots, dialogue choices, stage
// coordinates); main.js wires the DOM events to these and to the world's rules.

import { VIEW } from './config.js';
import { HOTSPOTS } from './story.js';
import { choiceRects, inventorySlotRect } from './render.js';

/** Client (CSS pixel) coordinates -> stage coordinates, letterboxed the same way main.js draws. */
export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
  const offsetX = (rect.width - VIEW.width * scale) / 2;
  const offsetY = (rect.height - VIEW.height * scale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** The hotspot under a stage point, if any (later hotspots win where they overlap). */
export function hitHotspot(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    if (inRect(x, y, HOTSPOTS[i])) return HOTSPOTS[i];
  }
  return null;
}

/** The inventory item under a stage point, if the slot is filled. */
export function hitInventoryItem(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    if (inRect(x, y, inventorySlotRect(i))) return state.inventory[i];
  }
  return null;
}

/** The dialogue choice under a stage point, if choices are showing. */
export function hitChoice(state, x, y) {
  const rects = choiceRects(state);
  for (const r of rects) {
    if (inRect(x, y, r)) return r.id;
  }
  return null;
}

/**
 * What a key means, as an intent main.js carries out:
 * walk (-1|1), interact (use the nearest hotspot), advance (dialogue), choice (1-4),
 * labels (toggle hotspot names), cancel (selection / dialogue choice focus).
 */
export function interpretKey(key) {
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') return { type: 'walk', dir: -1 };
  if (key === 'ArrowRight' || key === 'd' || key === 'D') return { type: 'walk', dir: 1 };
  if (key === ' ' || key === 'Enter') return { type: 'advance-or-interact' };
  if (key === 'h' || key === 'H') return { type: 'labels' };
  if (key === 'Escape') return { type: 'cancel' };
  const n = Number(key);
  if (Number.isInteger(n) && n >= 1 && n <= 4) return { type: 'choice', index: n - 1 };
  return { type: 'none' };
}

/** The hotspot nearest to where Pippa stands — the keyboard player's "use" target. */
export function nearestHotspot(state) {
  let best = null;
  let bestDistance = Infinity;
  for (const spot of HOTSPOTS) {
    const distance = Math.abs(spot.standX - state.pippa.x);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = spot;
    }
  }
  return best;
}
