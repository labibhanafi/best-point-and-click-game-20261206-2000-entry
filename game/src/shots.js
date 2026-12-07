// The Glasshouse at Dusk — the screenshot scenes behind ?shot=cover|bench|bloom|end.
// Each one plays the story forward from a fresh world through the very calls a player's
// clicks make (requestInteract, then stepWorld until Pippa arrives), so every frame is
// a moment the game itself reaches — errand count, positions and all — and the same
// seed always gives the same frame.

import {
  advanceDialogue, createWorld, currentChoices, requestInteract, stepWorld,
} from './world.js';

/** Step the world until Pippa has arrived and her errand has run. */
function simulateWalk(state) {
  let guard = 0;
  while ((state.pippa.walking || state.pending) && guard < 3000) {
    guard += 1;
    stepWorld(state, 1 / 30);
  }
}

/** Speak until the current dialogue ends or a choice is offered. */
function drainDialogue(state) {
  let guard = 0;
  while (state.dialogue && !currentChoices(state) && guard < 60) {
    guard += 1;
    if (!advanceDialogue(state)) break;
  }
}

/** One errand, exactly as a click would do it: walk there, use it, hear the lines. */
function errand(state, hotspotId, itemId = null) {
  requestInteract(state, hotspotId, itemId);
  simulateWalk(state);
  drainDialogue(state);
}

/** Reset `state` to a fresh world with the given seed, already inside the story. */
function freshPlayState(state, seed) {
  const fresh = createWorld(seed);
  Object.assign(state, fresh);
  state.screen = 'play';
  state.dialogue = null;
  state.status = '';
}

/** The trade, as a player reaches it: the bench first, then the talk with Bramble. */
function stageCover(state) {
  errand(state, 'bench'); // the sardines are in her satchel now
  requestInteract(state, 'bramble', null);
  simulateWalk(state);
  drainDialogue(state); // stops at his choices, his best line still on the bar
  state.time = 2.4;
  return { labels: true, hoverId: null };
}

function stageBench(state) {
  requestInteract(state, 'bench', null);
  simulateWalk(state); // arrival runs the bench lines; the first is on the bar
  state.time = 1.1;
  return { labels: false, hoverId: 'bench' };
}

/** The whole chain as errands; stops with the first bloom line showing. */
function playToBloom(state) {
  errand(state, 'bench');
  errand(state, 'bramble', 'sardines'); // the trade: a key for a fish
  errand(state, 'shed', 'key'); // the can is ours
  errand(state, 'barrel', 'canEmpty'); // filled with rainwater
  requestInteract(state, 'orchid', 'canFull');
  simulateWalk(state); // arrival begins the bloom lines; we keep the first
}

function stageBloom(state) {
  playToBloom(state);
  state.time = 3.2;
  return { labels: false, hoverId: 'orchid' };
}

function stageEnd(state) {
  playToBloom(state);
  // Speak the bloom through; its last line hands over to the ending screen, whose
  // first line we leave standing on the bar.
  let guard = 0;
  while (state.screen !== 'end' && state.dialogue && guard < 60) {
    guard += 1;
    advanceDialogue(state);
  }
  state.time = 4.5;
  return { labels: false, hoverId: null };
}

/**
 * Set `state` to the named scene and return how the frame should be drawn
 * (whether the hotspot names are shown, and which hotspot the cursor rests on).
 */
export function stageShot(name, state, seed = 7) {
  freshPlayState(state, seed);
  if (name === 'bench') return stageBench(state);
  if (name === 'bloom') return stageBloom(state);
  if (name === 'end') return stageEnd(state);
  return stageCover(state);
}
