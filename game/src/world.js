// The Glasshouse at Dusk — the world: Pippa's state, her inventory, Bramble's memory,
// and every interaction that moves the story. Rendering and input live elsewhere; this
// file is the game's rules, and shots.js stages screenshots by driving these same rules.

import { WALK } from './config.js';
import {
  BRAMBLE_CHOICES, BRAMBLE_GREETINGS, BRAMBLE_LINES, END_LINES, HOTSPOTS, INTRO_LINES, LOOK_LINES,
} from './story.js';

/** Small deterministic random source (mulberry32), so staged screenshots never change. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

export function createWorld(seed = 1) {
  const rng = makeRng(seed);
  const fireflies = [];
  for (let i = 0; i < 26; i += 1) {
    fireflies.push({ x: 60 + rng() * 1160, y: 120 + rng() * 380, phase: rng() * Math.PI * 2, speed: 0.3 + rng() * 0.7 });
  }
  return {
    screen: 'title', // title | play | end
    time: 0,
    rng,
    fireflies,
    pippa: { x: 180, targetX: 180, facing: 1, walking: false, bob: 0 },
    inventory: ['letter'], // the folded letter from the gardener before her; she always carries it
    lastLine: null,
    selectedItem: null,
    flags: {
      metBramble: false, askedKey: false, fedBramble: false, petCount: 0,
      tookSardines: false, shedOpen: false, bloomed: false,
    },
    dialogue: null, // { steps, stepIndex, lineIndex }
    pending: null, // { hotspotId, itemId } to run when Pippa arrives
    moves: 0,
    status: '',
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

// ---- dialogue runner -------------------------------------------------------
// A dialogue is a list of steps: { say: [lines] } spoken in order, or
// { choose: [options] } where an option carries the steps it inserts.

export function startDialogue(state, steps, onDone = null) {
  state.dialogue = { steps, stepIndex: 0, lineIndex: 0, onDone };
  speakCurrent(state);
}

function speakCurrent(state) {
  const d = state.dialogue;
  if (!d) return;
  const step = d.steps[d.stepIndex];
  if (step && step.say) {
    const line = step.say[d.lineIndex];
    if (line) {
      state.status = line.who ? `${line.who}: ${line.text}` : line.text;
      state.lastLine = line;
    }
  }
}

export function currentLine(state) {
  const d = state.dialogue;
  if (!d) return null;
  const step = d.steps[d.stepIndex];
  if (!step || !step.say) return null;
  return step.say[d.lineIndex] ?? null;
}

export function currentChoices(state) {
  const d = state.dialogue;
  if (!d) return null;
  const step = d.steps[d.stepIndex];
  if (!step || !step.choose) return null;
  return step.choose;
}

/** Advance the spoken line; returns false when the dialogue has ended. */
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  const step = d.steps[d.stepIndex];
  if (!step || !step.say) return true; // a choice is showing; advancing does nothing
  d.lineIndex += 1;
  if (d.lineIndex >= step.say.length) {
    d.stepIndex += 1;
    d.lineIndex = 0;
  }
  if (d.stepIndex >= d.steps.length) {
    state.dialogue = null;
    if (d.onDone) d.onDone(state);
    return false;
  }
  speakCurrent(state);
  return true;
}

/** Pick a dialogue choice: its lines play next, then whatever followed the choice. */
export function chooseDialogue(state, optionId) {
  const d = state.dialogue;
  if (!d) return;
  const step = d.steps[d.stepIndex];
  if (!step || !step.choose) return;
  const option = step.choose.find((o) => o.id === optionId);
  if (!option) return;
  const insert = option.play ? option.play(state) : [];
  const before = d.steps.slice(0, d.stepIndex);
  const after = d.steps.slice(d.stepIndex + 1);
  d.steps = [...before, ...insert, ...after];
  d.stepIndex = before.length;
  d.lineIndex = 0;
  if (d.stepIndex >= d.steps.length) {
    state.dialogue = null;
    if (d.onDone) d.onDone(state);
    return;
  }
  speakCurrent(state);
}

// ---- walking ---------------------------------------------------------------

export function walkTo(state, x) {
  const clamped = Math.max(WALK.minX, Math.min(WALK.maxX, x));
  state.pippa.targetX = clamped;
  if (Math.abs(clamped - state.pippa.x) > 2) state.pippa.walking = true;
}

/** Ask Pippa to walk to a hotspot and use it (with an item, when one is selected). */
export function requestInteract(state, hotspotId, itemId = null) {
  const spot = hotspotById(hotspotId);
  if (!spot) return;
  state.pending = { hotspotId, itemId };
  walkTo(state, spot.standX);
  if (!state.pippa.walking) runPending(state);
}

export function stepWorld(state, dt) {
  state.time += dt;
  const p = state.pippa;
  if (p.walking) {
    const dx = p.targetX - p.x;
    const step = WALK.speed * dt;
    p.facing = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) <= step) {
      p.x = p.targetX;
      p.walking = false;
      runPending(state);
    } else {
      p.x += Math.sign(dx) * step;
      p.bob += dt * 11;
    }
  }
}

function runPending(state) {
  const pending = state.pending;
  state.pending = null;
  if (pending) {
    state.moves += 1;
    doInteract(state, pending.hotspotId, pending.itemId);
  }
}

// ---- the interactions themselves -------------------------------------------

function say(state, lines, onDone = null) {
  startDialogue(state, [{ say: lines }], onDone);
}

function brambleOptions(state) {
  const options = [];
  if (!state.flags.fedBramble) {
    options.push({
      id: 'ask', label: BRAMBLE_CHOICES.ask,
      play: (s) => {
        s.flags.askedKey = true;
        return [{ say: BRAMBLE_LINES.askKey }, { choose: brambleOptions(s) }];
      },
    });
    if (hasItem(state, 'sardines')) {
      options.push({
        id: 'offer', label: BRAMBLE_CHOICES.offer,
        play: (s) => {
          takeItem(s, 'sardines');
          s.flags.fedBramble = true;
          giveItem(s, 'key');
          return [{ say: BRAMBLE_LINES.giveKey }];
        },
      });
    }
  } else if (!state.flags.shedOpen) {
    options.push({
      id: 'hint', label: 'Ask what to do next',
      play: () => [{ say: BRAMBLE_LINES.hintAfterKey }],
    });
  }
  options.push({
    id: 'pet', label: BRAMBLE_CHOICES.pet,
    play: (s) => {
      s.flags.petCount += 1;
      const lines = s.flags.petCount === 1 ? BRAMBLE_LINES.pet : BRAMBLE_LINES.petAgain;
      return [{ say: lines }, { choose: brambleOptions(s) }];
    },
  });
  options.push({ id: 'leave', label: BRAMBLE_CHOICES.leave, play: () => [] });
  return options;
}

function talkToBramble(state) {
  const f = state.flags;
  let greeting = BRAMBLE_GREETINGS.plain;
  if (!f.metBramble) greeting = BRAMBLE_GREETINGS.first;
  else if (f.fedBramble) greeting = BRAMBLE_GREETINGS.fed;
  else if (f.askedKey) greeting = BRAMBLE_GREETINGS.asked;
  f.metBramble = true;
  startDialogue(state, [{ say: greeting }, { choose: brambleOptions(state) }]);
}

function bloom(state) {
  state.flags.bloomed = true;
  say(state, LOOK_LINES.bloom, (s) => {
    s.screen = 'end';
    startDialogue(s, [{ say: END_LINES }]);
  });
}

/** Use a hotspot, optionally with an inventory item. The heart of the puzzle chain. */
export function doInteract(state, hotspotId, itemId = null) {
  const f = state.flags;
  state.selectedItem = null;
  switch (hotspotId) {
    case 'bench': {
      if (itemId) { say(state, LOOK_LINES.generic_use); return; }
      if (!f.tookSardines) {
        f.tookSardines = true;
        giveItem(state, 'sardines');
        say(state, LOOK_LINES.bench_first);
      } else say(state, LOOK_LINES.bench_again);
      return;
    }
    case 'bramble': {
      if (itemId === 'letter') { say(state, LOOK_LINES.letter_cat); return; }
      if (itemId === 'sardines' && !f.fedBramble) {
        f.metBramble = true;
        takeItem(state, 'sardines');
        f.fedBramble = true;
        giveItem(state, 'key');
        say(state, BRAMBLE_LINES.giveKey);
        return;
      }
      if (itemId) { say(state, LOOK_LINES.generic_use); return; }
      talkToBramble(state);
      return;
    }
    case 'shed': {
      if (f.shedOpen) { say(state, LOOK_LINES.shed_open); return; }
      if (itemId && itemId !== 'key') { say(state, LOOK_LINES.shed_wrong); return; }
      if (itemId === 'key' || hasItem(state, 'key')) {
        f.shedOpen = true;
        takeItem(state, 'key');
        giveItem(state, 'canEmpty');
        say(state, LOOK_LINES.can_taken);
        return;
      }
      say(state, LOOK_LINES.shed_locked);
      return;
    }
    case 'barrel': {
      if (hasItem(state, 'canFull')) { say(state, LOOK_LINES.barrel_full); return; }
      if (itemId === 'canEmpty' || (!itemId && hasItem(state, 'canEmpty'))) {
        takeItem(state, 'canEmpty');
        giveItem(state, 'canFull');
        say(state, LOOK_LINES.can_filled);
        return;
      }
      say(state, itemId ? LOOK_LINES.generic_use : LOOK_LINES.barrel_nocan);
      return;
    }
    case 'orchid': {
      if (itemId === 'letter') { say(state, LOOK_LINES.letter_orchid); return; }
      if (f.bloomed) { say(state, LOOK_LINES.orchid_done); return; }
      if (itemId === 'canFull' || (!itemId && hasItem(state, 'canFull'))) { bloom(state); return; }
      if (itemId === 'canEmpty') { say(state, LOOK_LINES.orchid_empty_can); return; }
      if (itemId) { say(state, LOOK_LINES.generic_use); return; }
      say(state, hasItem(state, 'canEmpty') ? LOOK_LINES.orchid_nocan : LOOK_LINES.orchid_thirsty);
      return;
    }
    case 'sundial': {
      if (itemId) { say(state, LOOK_LINES.generic_use); return; }
      say(state, LOOK_LINES.sundial);
      return;
    }
    default:
      say(state, LOOK_LINES.generic_use);
  }
}

/** Clicking an inventory item selects it; clicking it again puts it away. */
export function selectItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
}

/** Begin the story from the title screen. */
export function startGame(state) {
  state.screen = 'play';
  say(state, INTRO_LINES);
}

/** Restart after the ending: a fresh dusk, same glasshouse. */
export function restartGame(state) {
  const fresh = createWorld(1);
  state.inventory = fresh.inventory;
  state.flags = fresh.flags;
  state.pippa = fresh.pippa;
  state.selectedItem = null;
  state.pending = null;
  state.moves = 0;
  state.screen = 'play';
  say(state, INTRO_LINES);
}
