// WORDSPLIT input: keyboard and mouse, translated into game actions.
// The canvas is 1280x800 with no scaling, so client coordinates map 1:1.

import { letterBoxes, noSplitButtonRect } from './render.js';

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/**
 * Bind keyboard + mouse on the canvas. `game` is the World, `hooks` carries
 * the screen-level actions main.js owns (start, continue, restart).
 */
export function bindInput(canvas, game, hooks) {
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const key = ev.key;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      ev.preventDefault();
      game.moveCut(key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (key === 'Enter') {
      ev.preventDefault();
      if (game.screen === 'title') hooks.startGame();
      else if (game.screen === 'roundEnd') hooks.continueRound();
      else if (game.screen === 'playing') game.lockCut();
      return;
    }
    if (key === 'n' || key === 'N') {
      game.submitNoSplit();
      return;
    }
    if (key === 'p' || key === 'P') {
      game.togglePause();
      return;
    }
    if (key === 'r' || key === 'R') {
      hooks.restartGame();
      return;
    }
  });

  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    if (game.screen === 'title') {
      hooks.startGame();
      return;
    }
    if (game.screen === 'roundEnd') {
      hooks.continueRound();
      return;
    }
    if (game.screen !== 'playing' || game.feedback) return;
    // NO SPLIT button first — it is the biggest click target.
    if (pointInRect(x, y, noSplitButtonRect())) {
      game.submitNoSplit();
      return;
    }
    // Click between letters: snap to the nearest cut boundary.
    const entry = game.currentWord();
    if (!entry) return;
    const { boundaries, layout } = letterBoxes(entry.w);
    if (y < layout.baselineY - 90 || y > layout.baselineY + 90) return;
    let best = 0;
    let bestDist = Infinity;
    boundaries.forEach((bx, i) => {
      const d = Math.abs(bx - x);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    game.setCut(best);
  });
}
