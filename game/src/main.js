// WORDSPLIT entry point: game loop, state machine wiring, WebAudio beeps,
// and the deterministic shot path (?shot=title|play|split|finish&seed=1).

import { CANVAS_W, CANVAS_H, STEP } from './config.js';
import { World } from './world.js';
import { drawScene, noSplitButtonRect, layoutWord } from './render.js';
import { bindInput } from './input.js';
import { buildShotWorld } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
// Pin the design size first: assigning width/height clears the canvas,
// so this must happen before any scene is drawn.
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

// ---------------------------------------------------------------- audio
// Oscillator beeps only — no assets, no network. The context is created on
// the first user gesture; shot mode never touches audio.
let audioCtx = null;
function ensureAudio() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = AC ? new AC() : null;
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

function beep(freq, ms, type = 'sine', gain = 0.12) {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + ms / 1000);
  } catch {
    // Audio is decoration; a failure must never break the game.
  }
}

function playCue(cue) {
  if (cue === 'correct') {
    beep(660, 90);
    window.setTimeout(() => beep(880, 140), 90);
  } else if (cue === 'wrong') {
    beep(180, 220, 'sawtooth', 0.1);
  } else if (cue === 'tick') {
    beep(1200, 40, 'square', 0.05);
  } else if (cue === 'finish') {
    beep(523, 120);
    window.setTimeout(() => beep(659, 120), 120);
    window.setTimeout(() => beep(784, 220), 240);
  }
}

// ---------------------------------------------------------------- world
let world;
if (shotName) {
  // Deterministic shot path: build the scene, draw one frame, report ready.
  world = buildShotWorld(shotName, seed);
  drawScene(ctx, world);
  window.__shotReady = true;
} else {
  world = new World(seed);
  // Test hooks: the autopilot drives the real game through these.
  window.__game = world;
  window.__ui = { noSplitButtonRect, layoutWord };
  window.__shotReady = false;

  const hooks = {
    startGame: () => {
      ensureAudio();
      world.startGame();
    },
    continueRound: () => world.continueAfterRound(),
    restartGame: () => {
      ensureAudio();
      world.startGame();
    },
  };
  bindInput(canvas, world, hooks);

  // Fixed-timestep loop: the world only ever advances in STEP-sized ticks.
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      world.tick(STEP);
      acc -= STEP;
    }
    while (world.events.length > 0) playCue(world.events.shift());
    drawScene(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
