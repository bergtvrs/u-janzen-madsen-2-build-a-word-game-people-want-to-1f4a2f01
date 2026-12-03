// WORDSPLIT deterministic shot scenes. Each scene plays the real rules
// forward from a fresh World with the given seed — no staged pixels, no
// Date.now, no Math.random — then the frame is drawn once and the scene
// reports itself ready through window.__shotReady.

import { World } from './world.js';

/**
 * Build a World frozen in the requested shot state.
 *   title  — the cover: title + full how-to-play panel.
 *   play   — mid-round: two words solved, third word on screen with the
 *            cut line placed and the timer part spent.
 *   split  — a correct cut, frozen on the green split + score pop.
 *   finish — a whole game played correctly, on the final standings.
 */
export function buildShotWorld(shot, seed) {
  const w = new World(seed);

  if (shot === 'title') {
    w.screen = 'title';
    w.tickCount = 45; // steady blink phase for the start button
    return w;
  }

  if (shot === 'play') {
    w.startGame();
    // Two words solved, so the shot reads mid-round with score and streak.
    for (let i = 0; i < 2; i++) {
      w.solveCurrent();
      w.skipFeedback();
      w.advanceWord();
    }
    // Keep solving decoys until the on-screen word is a compound, so the
    // shot shows the glowing cut line and the cut preview.
    let guard = 0;
    while (guard < 10) {
      const entry = w.currentWord();
      if (entry && entry.cuts) break;
      w.solveCurrent();
      w.skipFeedback();
      w.advanceWord();
      guard += 1;
    }
    const entry = w.currentWord();
    w.setCut(Math.max(0, Math.min(entry.w.length - 2, entry.cuts[0] - 1)));
    w.timeLeft = 42;
    return w;
  }

  if (shot === 'split') {
    w.startGame();
    const entry = w.currentWord();
    if (entry.cuts) {
      w.setCut(entry.cuts[0]);
      w.lockCut(); // leaves the green feedback + score pop on screen
    } else {
      w.submitNoSplit();
    }
    return w;
  }

  if (shot === 'finish') {
    w.startGame();
    let guard = 0;
    while (w.screen !== 'finished' && guard < 200) {
      guard += 1;
      if (w.screen === 'playing') {
        w.solveCurrent();
        w.skipFeedback();
        w.advanceWord();
      } else if (w.screen === 'roundEnd') {
        w.continueAfterRound();
      } else {
        break;
      }
    }
    return w;
  }

  // Unknown shot name: fall back to the title scene.
  w.screen = 'title';
  return w;
}
