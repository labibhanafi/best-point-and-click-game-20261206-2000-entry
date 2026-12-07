// The Glasshouse at Dusk — the boot and the loop: canvas setup, the frame step,
// and the wiring between the player's mouse and keys (input.js), the world's rules
// (world.js) and the painting (render.js). A ?shot=<name> URL stages a screenshot
// scene instead of the title; ?test=win plays the whole story through the real
// input path and reports the result in the status line.

import { VIEW } from './config.js';
import { ITEMS } from './story.js';
import {
  advanceDialogue, chooseDialogue, createWorld, currentChoices, requestInteract,
  restartGame, selectItem, startDialogue, startGame, stepWorld, walkTo,
} from './world.js';
import { drawCursor, drawEnd, drawGame, drawTitle } from './render.js';
import { hitChoice, hitHotspot, hitInventoryItem, interpretKey, nearestHotspot, toStage } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const state = createWorld(seed);

const pointer = { x: 0, y: 0, inside: false };
let labelsOn = false;
let shotOpts = null;

if (params.has('shot')) {
  shotOpts = stageShot(params.get('shot'), state, seed);
  labelsOn = shotOpts.labels;
}

function resize() {
  canvas.width = Math.round(canvas.clientWidth);
  canvas.height = Math.round(canvas.clientHeight);
}
addEventListener('resize', resize);
resize();

function stageTransform() {
  const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  const offsetX = (canvas.width - VIEW.width * scale) / 2;
  const offsetY = (canvas.height - VIEW.height * scale) / 2;
  return { scale, offsetX, offsetY };
}

let lastStatus = '';
function draw() {
  const { scale, offsetX, offsetY } = stageTransform();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1512';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  const opts = {
    labels: labelsOn,
    hoverId: shotOpts ? shotOpts.hoverId : (hoverHotspot()?.id ?? null),
  };
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'end') drawEnd(ctx, state);
  else drawGame(ctx, state, opts);
  if (state.screen === 'play' && !shotOpts) {
    const hover = hoverHotspot();
    drawCursor(ctx, pointer, hover ? hover.name : null);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (state.status !== lastStatus) {
    lastStatus = state.status;
    statusEl.textContent = state.status;
  }
}

function hoverHotspot() {
  if (!pointer.inside || state.screen !== 'play' || state.dialogue) return null;
  return hitHotspot(pointer.x, pointer.y);
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shotOpts) {
    if (state.screen === 'play') stepWorld(state, state.dialogue ? 0 : dt);
    else state.time += dt;
    if (state.screen === 'play' && state.dialogue) state.time += dt * 0.25;
  }
  draw();
  requestAnimationFrame(frame);
}

// ---- what a click does, by screen ---------------------------------------------

function onTap(x, y) {
  if (state.screen === 'title') { startGame(state); return; }
  if (state.screen === 'end') { restartGame(state); return; }
  const choices = currentChoices(state);
  if (choices) {
    const id = hitChoice(state, x, y);
    if (id) chooseDialogue(state, id);
    return;
  }
  if (state.dialogue) { advanceDialogue(state); return; }
  const item = hitInventoryItem(state, x, y);
  if (item) {
    if (state.selectedItem === item) {
      startDialogue(state, [{ say: [{ who: '', text: ITEMS[item].blurb }] }]);
      selectItem(state, item); // and put it away again
    } else selectItem(state, item);
    return;
  }
  const spot = hitHotspot(x, y);
  if (spot) {
    requestInteract(state, spot.id, state.selectedItem);
    return;
  }
  if (y < 624) walkTo(state, x);
}

canvas.addEventListener('pointermove', (event) => {
  const p = toStage(canvas, event.clientX, event.clientY);
  pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
});
canvas.addEventListener('pointerleave', () => { pointer.inside = false; });
canvas.addEventListener('pointerdown', (event) => {
  const p = toStage(canvas, event.clientX, event.clientY);
  pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
  onTap(p.x, p.y);
});

addEventListener('keydown', (event) => {
  const intent = interpretKey(event.key);
  if (intent.type === 'none') return;
  event.preventDefault();
  if (state.screen === 'title') { startGame(state); return; }
  if (state.screen === 'end') { restartGame(state); return; }
  if (intent.type === 'labels') { labelsOn = !labelsOn; return; }
  if (intent.type === 'cancel') { state.selectedItem = null; return; }
  const choices = currentChoices(state);
  if (choices) {
    if (intent.type === 'choice' && choices[intent.index]) chooseDialogue(state, choices[intent.index].id);
    return;
  }
  if (state.dialogue) {
    if (intent.type === 'advance-or-interact') advanceDialogue(state);
    return;
  }
  if (intent.type === 'walk') walkTo(state, state.pippa.x + intent.dir * 130);
  if (intent.type === 'advance-or-interact') {
    const spot = nearestHotspot(state);
    if (spot) requestInteract(state, spot.id, state.selectedItem);
  }
});

// ---- the headless win-path test (?test=win) --------------------------------------
// Plays the story through the same requestInteract/stepWorld calls a player's
// clicks produce, then reports the outcome where a test harness can read it.

function simulateWalk() {
  let guard = 0;
  while ((state.pippa.walking || state.pending) && guard < 3000) {
    guard += 1;
    stepWorld(state, 1 / 30);
  }
}

function drain() {
  let guard = 0;
  while (state.dialogue && !currentChoices(state) && guard < 80) {
    guard += 1;
    if (!advanceDialogue(state)) break;
  }
}

function runWinTest() {
  const log = [];
  const check = (name, ok) => log.push(`${name}:${ok ? 'ok' : 'FAIL'}`);
  startGame(state);
  drain();
  requestInteract(state, 'bench', null);
  simulateWalk(); drain();
  check('sardines', state.inventory.includes('sardines'));
  requestInteract(state, 'bramble', null);
  simulateWalk(); drain();
  check('choices-offered', Array.isArray(currentChoices(state)));
  chooseDialogue(state, 'ask');
  drain();
  check('asked', state.flags.askedKey === true);
  chooseDialogue(state, 'pet');
  drain();
  check('petted', state.flags.petCount === 1);
  chooseDialogue(state, 'offer');
  drain();
  check('key', state.inventory.includes('key') && state.flags.fedBramble);
  requestInteract(state, 'shed', 'key');
  simulateWalk(); drain();
  check('can', state.inventory.includes('canEmpty') && state.flags.shedOpen);
  requestInteract(state, 'barrel', 'canEmpty');
  simulateWalk(); drain();
  check('filled', state.inventory.includes('canFull'));
  requestInteract(state, 'orchid', 'canFull');
  simulateWalk();
  let guard = 0;
  while (state.screen !== 'end' && state.dialogue && guard < 80) {
    guard += 1;
    advanceDialogue(state);
  }
  check('bloomed', state.flags.bloomed === true);
  check('end-screen', state.screen === 'end');
  const result = `TEST ${log.join(' ')} moves=${state.moves}`;
  statusEl.textContent = result;
  document.title = result;
  window.__TEST_RESULT__ = result;
}

if (params.get('test') === 'win') runWinTest();

requestAnimationFrame(frame);
