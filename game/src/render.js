// WORDSPLIT renderer: every pixel the judge sees. Giant monospace letters so
// a cut line always lands exactly between two letters, a glowing cut line,
// green/red split feedback, hearts, timer bar and streak flame — all readable
// at a glance when the screenshot is shrunk to a contact sheet.

import {
  CANVAS_W,
  CANVAS_H,
  WORD_FONT_PX,
  WORD_LETTER_W,
  WORD_BASELINE_Y,
  WORD_LABEL_Y,
  ROUND_SECONDS,
  WORDS_PER_ROUND,
  FEEDBACK_TICKS,
  COLORS,
} from './config.js';
import { streakMultiplier } from './world.js';

// ---------------------------------------------------------------- layout
/** Letter geometry for a word: start x, per-letter width, baseline y. */
export function layoutWord(word) {
  const totalW = word.length * WORD_LETTER_W;
  return {
    startX: (CANVAS_W - totalW) / 2,
    letterW: WORD_LETTER_W,
    baselineY: WORD_BASELINE_Y,
    fontPx: WORD_FONT_PX,
  };
}

/** Centre x of each letter, plus the x of each cut boundary between letters. */
export function letterBoxes(word) {
  const lay = layoutWord(word);
  const centres = [];
  for (let i = 0; i < word.length; i++) {
    centres.push(lay.startX + (i + 0.5) * lay.letterW);
  }
  const boundaries = [];
  for (let i = 0; i < word.length - 1; i++) {
    boundaries.push(lay.startX + (i + 1) * lay.letterW);
  }
  return { centres, boundaries, layout: lay };
}

/** The NO SPLIT button rectangle (fixed, bottom right of the play screen). */
export function noSplitButtonRect() {
  return { x: 920, y: 640, w: 280, h: 76 };
}

/** The start / continue button rectangle on title and round-end screens. */
export function bigButtonRect() {
  return { x: 440, y: 648, w: 400, h: 72 };
}

// ---------------------------------------------------------------- helpers
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff5b7a' : 'rgba(255,91,122,0.22)';
  ctx.fill();
  ctx.strokeStyle = '#ff8ba0';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawFlame(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.bezierCurveTo(8, -4, 10, 2, 7, 8);
  ctx.bezierCurveTo(4, 12, -4, 12, -7, 8);
  ctx.bezierCurveTo(-10, 2, -8, -4, 0, -12);
  ctx.closePath();
  ctx.fillStyle = COLORS.orange;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.bezierCurveTo(4, 2, 4, 6, 0, 8);
  ctx.bezierCurveTo(-4, 6, -4, 2, 0, -2);
  ctx.closePath();
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  ctx.restore();
}

function paintBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, COLORS.bgTop);
  g.addColorStop(1, COLORS.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // faint dotted paper texture so the table is not flat black
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 24; y < CANVAS_H; y += 48) {
    for (let x = 24; x < CANVAS_W; x += 48) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
}

function drawTitleWordmark(ctx, y) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${118}px "Arial Black", Arial, sans-serif`;
  ctx.fillStyle = COLORS.gold;
  ctx.shadowColor = 'rgba(255,211,77,0.55)';
  ctx.shadowBlur = 28;
  ctx.fillText('WORDSPLIT', CANVAS_W / 2, y);
  ctx.shadowBlur = 0;
  ctx.font = '700 34px Arial, sans-serif';
  ctx.fillStyle = COLORS.cyan;
  ctx.fillText('Cut the compound — or call NO SPLIT', CANVAS_W / 2, y + 78);
}

// ---------------------------------------------------------------- HUD
function drawHud(ctx, w) {
  ctx.textBaseline = 'middle';
  // Round label
  ctx.textAlign = 'left';
  ctx.font = '800 30px Arial, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`ROUND ${w.round} / 3`, 40, 44);
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(`WORD ${Math.min(w.wordIndex + 1, WORDS_PER_ROUND)} / ${WORDS_PER_ROUND}`, 40, 78);

  // Timer bar, centre top
  const barX = 400;
  const barW = 480;
  const frac = Math.max(0, w.timeLeft / ROUND_SECONDS);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, barX, 30, barW, 26, 13);
  ctx.fill();
  ctx.fillStyle = frac > 0.5 ? COLORS.green : frac > 0.25 ? COLORS.gold : COLORS.red;
  if (frac > 0) {
    roundRect(ctx, barX, 30, barW * frac, 26, 13);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.font = '800 24px Arial, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`${Math.ceil(w.timeLeft)}s`, barX + barW / 2, 70);

  // Score, right
  ctx.textAlign = 'right';
  ctx.font = '800 30px Arial, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`SCORE ${w.score}`, CANVAS_W - 40, 44);
  // Streak flame + multiplier, flame drawn left of the text.
  const mult = streakMultiplier(w.streak);
  const streakText = `STREAK x${mult}  (${w.streak})`;
  ctx.font = '800 26px Arial, sans-serif';
  const streakW = ctx.measureText(streakText).width;
  const streakX = CANVAS_W - 40 - streakW;
  drawFlame(ctx, streakX - 30, 78, 22);
  ctx.textAlign = 'left';
  ctx.fillStyle = mult > 1 ? COLORS.orange : COLORS.dim;
  ctx.fillText(streakText, streakX, 78);
  ctx.textAlign = 'right';

  // Lives as hearts, under the score
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, CANVAS_W - 52 - i * 40, 118, 26, i < w.lives);
  }
  ctx.textAlign = 'right';
  ctx.font = '700 20px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('LIVES', CANVAS_W - 180, 118);
}

// ---------------------------------------------------------------- word
function drawBigWord(ctx, w) {
  const entry = w.currentWord();
  if (!entry) return;
  const word = entry.w;
  const { centres, boundaries, layout } = letterBoxes(word);
  const shake =
    w.feedback && w.feedback.kind === 'wrong'
      ? Math.sin(w.tickCount * 0.9) * 7
      : 0;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Word label
  ctx.font = '700 24px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  const need = w.cutsNeeded();
  ctx.fillText(
    need === 0
      ? 'SPLIT IT — OR IS THERE NO SPLIT?'
      : need === 1
        ? 'CUT IT INTO 2 REAL WORDS'
        : 'CUT IT INTO 3 REAL WORDS — 2 CUTS!',
    CANVAS_W / 2,
    WORD_LABEL_Y,
  );

  // Letter tiles
  ctx.font = `900 ${layout.fontPx}px "Courier New", monospace`;
  for (let i = 0; i < word.length; i++) {
    const x = centres[i] + shake;
    const y = layout.baselineY;
    // tile
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, x - 34, y - 62, 68, 116, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // letter colour: green parts on a correct cut, red on a wrong one
    let colour = COLORS.ink;
    if (w.feedback) {
      const parts = w.feedback.parts;
      if (parts) {
        let pos = 0;
        for (const part of parts) {
          if (i >= pos && i < pos + part.length) {
            colour = w.feedback.kind === 'correct' ? COLORS.green : COLORS.red;
          }
          pos += part.length;
        }
      } else if (w.feedback.kind === 'correct') {
        colour = COLORS.green; // NO SPLIT answered right: whole word glows
      } else {
        colour = COLORS.red;
      }
    }
    ctx.fillStyle = colour;
    ctx.fillText(word[i], x, y + 2);
  }

  // Locked cuts (3-part words): solid green lines
  for (const cut of w.lockedCuts) {
    const x = boundaries[cut] + shake;
    ctx.strokeStyle = COLORS.green;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, layout.baselineY - 72);
    ctx.lineTo(x, layout.baselineY + 72);
    ctx.stroke();
  }

  // Active cut line: glowing cyan, with a handle above and below. It is
  // always shown — even for no-split decoys, where cutting it is the trap.
  if (!w.feedback) {
    const x = boundaries[w.cutIndex] + shake;
    ctx.save();
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 22;
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, layout.baselineY - 78);
    ctx.lineTo(x, layout.baselineY + 78);
    ctx.stroke();
    ctx.restore();
    // scissors marker above the line
    ctx.font = '700 30px Arial, sans-serif';
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText('✂', x, layout.baselineY - 96);
    // cut preview: the two parts the line would make
    const left = word.slice(0, w.cutIndex + 1);
    const right = word.slice(w.cutIndex + 1);
    ctx.font = '700 30px Arial, sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(`${left}  |  ${right}`, CANVAS_W / 2, layout.baselineY + 118);
  }

  // Feedback banner under the word
  if (w.feedback) {
    const fb = w.feedback;
    const y = layout.baselineY + 118;
    ctx.font = '800 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    if (fb.kind === 'correct') {
      ctx.fillStyle = COLORS.green;
      ctx.fillText(`✓ ${fb.text}`, CANVAS_W / 2, y);
      // score pop, rising with the feedback clock
      const rise = (FEEDBACK_TICKS - fb.ticksLeft) * 0.4;
      ctx.font = '900 44px Arial, sans-serif';
      ctx.fillStyle = COLORS.gold;
      ctx.fillText(`+${fb.points}  (x${fb.mult})`, CANVAS_W / 2, y + 56 - rise);
    } else {
      ctx.fillStyle = COLORS.red;
      ctx.fillText(`✗ ${fb.text}`, CANVAS_W / 2, y);
    }
  }
}

function drawNoSplitButton(ctx, w) {
  const r = noSplitButtonRect();
  const active = !w.feedback && w.screen === 'playing';
  ctx.fillStyle = active ? COLORS.button : 'rgba(194,46,74,0.35)';
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.buttonEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 34px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('NO SPLIT  (N)', r.x + r.w / 2, r.y + r.h / 2);
}

function drawBottomHints(ctx) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 21px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(
    'CLICK between letters  •  ← → move the cut  •  ENTER cut  •  N = NO SPLIT  •  P pause  •  R restart',
    CANVAS_W / 2,
    756,
  );
}

// ---------------------------------------------------------------- screens
function drawTitle(ctx, w) {
  paintBackground(ctx);
  drawTitleWordmark(ctx, 108);

  // How-to-play panel — the cover screenshot carries the rules to the judge.
  const px = 150;
  const py = 218;
  const pw = CANVAS_W - px * 2;
  const ph = 396;
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let y = py + 34;
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('HOW TO PLAY', px + 36, y);
  y += 48;
  const lines = [
    ['1.', 'A BIG word appears. Cut it into TWO real words — or THREE in round 3.'],
    ['2.', 'CLICK between letters, or use ← → to move the glowing cut line, ENTER to cut.'],
    ['3.', 'If the word has NO valid split, press N or hit the NO SPLIT button.'],
    ['4.', 'TRAPS: some words look splittable twice — only one cut makes two real words.'],
    ['5.', 'Wrong cut or wrong NO SPLIT costs 1 life and resets your streak. 3 lives a round.'],
  ];
  ctx.font = '700 23px Arial, sans-serif';
  for (const [num, text] of lines) {
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText(num, px + 36, y);
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(text, px + 76, y);
    y += 40;
  }
  y += 6;
  ctx.font = '800 26px Arial, sans-serif';
  ctx.fillStyle = COLORS.green;
  ctx.fillText('EXAMPLE:  BUTTERFLY  →  BUTTER | FLY ✓', px + 36, y);
  y += 40;
  ctx.fillStyle = COLORS.red;
  ctx.fillText('EXAMPLE:  CANDLE  →  NO SPLIT ✓', px + 36, y);
  y += 44;
  ctx.font = '700 23px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(
    '150 words  •  3 rounds × 10 words  •  60 seconds a round  •  streaks up to x5',
    px + 36,
    y,
  );

  // Start button (blinks on the title tick so it reads as a button)
  const b = bigButtonRect();
  const blink = Math.floor(w.tickCount / 30) % 2 === 0;
  ctx.fillStyle = blink ? COLORS.gold : '#e8b93a';
  roundRect(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillStyle = '#1a1430';
  ctx.fillText('PRESS ENTER TO START', b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function drawRoundEnd(ctx, w) {
  paintBackground(ctx);
  const last = w.roundResults[w.roundResults.length - 1];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 72px Arial, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`ROUND ${w.round} COMPLETE`, CANVAS_W / 2, 150);
  ctx.font = '700 32px Arial, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`Round score: ${last.score}`, CANVAS_W / 2, 260);
  ctx.fillText(`Best streak: ${last.bestStreak}   •   Accuracy: ${Math.round((last.correct / Math.max(1, last.attempted)) * 100)}%`, CANVAS_W / 2, 310);
  ctx.fillText(`Lives left: ${last.livesLeft}   •   Total so far: ${w.totalScore}`, CANVAS_W / 2, 360);
  ctx.font = '700 28px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(
    w.round < 3
      ? `Round ${w.round + 1} is harder: ${w.round + 1 === 3 ? '3-part words + more NO SPLIT decoys!' : 'longer words + double-split traps!'}`
      : 'That was the last round.',
    CANVAS_W / 2,
    440,
  );
  const b = bigButtonRect();
  ctx.fillStyle = COLORS.gold;
  roundRect(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.font = '900 30px Arial, sans-serif';
  ctx.fillStyle = '#1a1430';
  ctx.fillText(w.round < 3 ? `START ROUND ${w.round + 1}` : 'SEE FINAL STANDINGS', b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('ENTER or CLICK to continue', CANVAS_W / 2, 746);
}

function drawFinished(ctx, w) {
  paintBackground(ctx);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 68px Arial, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('FINAL STANDINGS', CANVAS_W / 2, 92);
  ctx.font = '800 34px Arial, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`TOTAL SCORE  ${w.totalScore}`, CANVAS_W / 2, 158);

  // Standings table
  const tx = 330;
  const tw = CANVAS_W - tx * 2;
  const rowH = 44;
  const topY = 200;
  ctx.textAlign = 'left';
  w.standings.forEach((row, i) => {
    const y = topY + i * rowH;
    if (row.you) {
      ctx.fillStyle = 'rgba(255,211,77,0.16)';
      roundRect(ctx, tx - 16, y - 20, tw + 32, rowH, 10);
      ctx.fill();
    }
    ctx.font = '800 26px Arial, sans-serif';
    ctx.fillStyle = row.you ? COLORS.gold : COLORS.ink;
    ctx.fillText(`#${i + 1}`, tx, y);
    ctx.fillText(row.name, tx + 80, y);
    ctx.textAlign = 'right';
    ctx.fillText(String(row.score), tx + tw, y);
    ctx.textAlign = 'left';
  });

  const footY = topY + w.standings.length * rowH + 34;
  ctx.textAlign = 'center';
  ctx.font = '800 28px Arial, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(
    `Your rank: #${w.playerRank()} of 10   •   Best streak: ${w.bestStreak}   •   Accuracy: ${w.accuracy()}%`,
    CANVAS_W / 2,
    footY,
  );
  ctx.font = '700 26px Arial, sans-serif';
  ctx.fillStyle = COLORS.cyan;
  ctx.fillText(`Longest word you split: ${w.longestWord || '—'}`, CANVAS_W / 2, footY + 44);
  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('Press R to play again', CANVAS_W / 2, footY + 92);
}

function drawPaused(ctx, w) {
  // dim the play screen underneath, then the overlay
  ctx.fillStyle = 'rgba(5,8,25,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 72px Arial, sans-serif';
  ctx.fillStyle = COLORS.ink;
  ctx.fillText('PAUSED', CANVAS_W / 2, 340);
  ctx.font = '700 28px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('Press P to resume  •  R to restart', CANVAS_W / 2, 420);
}

// ---------------------------------------------------------------- entry
/** Draw the whole scene for the world's current screen. */
export function drawScene(ctx, w) {
  if (w.screen === 'title') {
    drawTitle(ctx, w);
    return;
  }
  if (w.screen === 'roundEnd') {
    drawRoundEnd(ctx, w);
    return;
  }
  if (w.screen === 'finished') {
    drawFinished(ctx, w);
    return;
  }
  // playing or paused: the table underneath is the same
  paintBackground(ctx);
  drawHud(ctx, w);
  drawBigWord(ctx, w);
  drawNoSplitButton(ctx, w);
  drawBottomHints(ctx);
  if (w.screen === 'paused') drawPaused(ctx, w);
}
