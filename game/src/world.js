// WORDSPLIT world: round state, cut validation, scoring, lives and timer.
// Pure game logic — no canvas, no DOM, no wall-clock time. The world advances
// only through tick(), so a recorded shot and a live game run the same rules.

import {
  ROUNDS,
  WORDS_PER_ROUND,
  ROUND_SECONDS,
  LIVES_PER_ROUND,
  SEED,
  FEEDBACK_TICKS,
  BASE_PER_LETTER,
  TIME_BONUS_PER_SECOND,
  STREAK_STEP,
  STREAK_MAX_MULTIPLIER,
} from './config.js';
import { mulberry32, takeShuffled } from './random.js';
import { TWO_PART, THREE_PART, NO_SPLIT, splitParts, answerText } from './words.js';

const RIVAL_NAMES = [
  'LEXI', 'WORDSMITH', 'SPLITTER', 'QUILL', 'VERBAL',
  'LETTERBOX', 'ANAGRAM', 'SYLLABLE', 'VOCAB',
];

/** Build the 10-word deck for one round, drawn from the seeded rng. */
export function buildRoundDeck(rng, round) {
  if (round === 1) {
    return [
      ...takeShuffled(TWO_PART, 8, rng),
      ...takeShuffled(NO_SPLIT, 2, rng),
    ];
  }
  if (round === 2) {
    return [
      ...takeShuffled(TWO_PART, 7, rng),
      ...takeShuffled(NO_SPLIT, 3, rng),
    ];
  }
  return [
    ...takeShuffled(THREE_PART, 5, rng),
    ...takeShuffled(NO_SPLIT, 5, rng),
  ];
}

/** Streak multiplier: x1 at streak 0-1, then +1 every 2 streak, capped at x5. */
export function streakMultiplier(streak) {
  return Math.min(
    1 + Math.floor(streak / STREAK_STEP),
    STREAK_MAX_MULTIPLIER,
  );
}

export class World {
  constructor(seed = SEED) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.screen = 'title'; // title | playing | roundEnd | finished | paused
    this.pausedFrom = null;
    this.tickCount = 0;
    this.round = 0;
    this.deck = [];
    this.wordIndex = 0;
    this.cutIndex = 0; // cut after letter cutIndex (0..len-2)
    this.lockedCuts = []; // confirmed cut positions for 3-part words
    this.lives = LIVES_PER_ROUND;
    this.timeLeft = ROUND_SECONDS;
    this.score = 0; // this round
    this.totalScore = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.correct = 0;
    this.attempted = 0;
    this.longestWord = '';
    this.feedback = null; // { kind, text, points, ticksLeft, parts }
    this.roundResults = []; // { round, score, bestStreak, correct, attempted }
    this.standings = [];
    this.events = []; // sound cues drained by main.js: 'correct'|'wrong'|'tick'|'finish'
    this.roundBestStreak = 0;
    this.roundCorrect = 0;
    this.roundAttempted = 0;
    this.lastTickSecond = ROUND_SECONDS;
  }

  // ------------------------------------------------------------ flow
  startGame() {
    this.rng = mulberry32(this.seed);
    this.totalScore = 0;
    this.bestStreak = 0;
    this.longestWord = '';
    this.roundResults = [];
    this.standings = [];
    this.startRound(1);
  }

  startRound(round) {
    this.round = round;
    this.deck = buildRoundDeck(this.rng, round);
    // Mix the two pools so no-split decoys don't cluster at the end.
    this.deck = this.shuffleDeck(this.deck);
    this.wordIndex = 0;
    this.lives = LIVES_PER_ROUND;
    this.timeLeft = ROUND_SECONDS;
    this.lastTickSecond = ROUND_SECONDS;
    this.score = 0;
    this.streak = 0;
    this.roundBestStreak = 0;
    this.roundCorrect = 0;
    this.roundAttempted = 0;
    this.feedback = null;
    this.screen = 'playing';
    this.resetCut();
  }

  shuffleDeck(deck) {
    const out = deck.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  currentWord() {
    return this.deck[this.wordIndex] || null;
  }

  /** How many cuts the current word needs: 0 for a no-split decoy. */
  cutsNeeded() {
    const entry = this.currentWord();
    return entry && entry.cuts ? entry.cuts.length : 0;
  }

  resetCut() {
    const entry = this.currentWord();
    this.cutIndex = entry ? Math.max(0, Math.floor(entry.w.length / 2) - 1) : 0;
    this.lockedCuts = [];
  }

  // ------------------------------------------------------------ input
  moveCut(dir) {
    if (this.screen !== 'playing' || this.feedback) return;
    const entry = this.currentWord();
    if (!entry) return;
    const max = entry.w.length - 2;
    this.cutIndex = Math.max(0, Math.min(max, this.cutIndex + dir));
  }

  setCut(index) {
    if (this.screen !== 'playing' || this.feedback) return;
    const entry = this.currentWord();
    if (!entry) return;
    this.cutIndex = Math.max(0, Math.min(entry.w.length - 2, index));
  }

  /** ENTER: lock the current cut line. When all needed cuts are locked, judge. */
  lockCut() {
    if (this.screen !== 'playing' || this.feedback) return;
    const entry = this.currentWord();
    if (!entry) return;
    if (!entry.cuts) {
      // Cutting a no-split word is a wrong cut: it cannot split at all.
      this.applyWrong(entry, 'No valid split — the answer was NO SPLIT!');
      return;
    }
    this.lockedCuts.push(this.cutIndex);
    if (this.lockedCuts.length >= entry.cuts.length) {
      this.judgeCuts(this.lockedCuts.slice().sort((a, b) => a - b));
    }
  }

  /** N key or NO SPLIT button: the word has no valid split. */
  submitNoSplit() {
    if (this.screen !== 'playing' || this.feedback) return;
    const entry = this.currentWord();
    if (!entry) return;
    if (entry.cuts === null) {
      this.applyCorrect(entry, 'NO SPLIT — right, it cannot split!');
    } else {
      this.applyWrong(entry, `It DOES split: ${answerText(entry)}`);
    }
  }

  /** Solve the current word correctly (used by shot scenes and tests). */
  solveCurrent() {
    const entry = this.currentWord();
    if (!entry) return;
    if (entry.cuts === null) this.submitNoSplit();
    else this.judgeCuts(entry.cuts.slice());
  }

  // ------------------------------------------------------------ judging
  judgeCuts(cuts) {
    const entry = this.currentWord();
    const right = entry.cuts;
    const ok =
      cuts.length === right.length &&
      cuts.every((c, i) => c === right[i]);
    if (ok) {
      this.applyCorrect(entry, `${answerText(entry)} — clean cut!`);
    } else {
      this.applyWrong(entry, `Correct: ${answerText(entry)}`);
    }
  }

  applyCorrect(entry, text) {
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.roundBestStreak = Math.max(this.roundBestStreak, this.streak);
    const mult = streakMultiplier(this.streak);
    const points =
      (entry.w.length * BASE_PER_LETTER +
        Math.ceil(this.timeLeft) * TIME_BONUS_PER_SECOND) *
      mult;
    this.score += points;
    this.correct += 1;
    this.roundCorrect += 1;
    this.attempted += 1;
    this.roundAttempted += 1;
    if (entry.w.length > this.longestWord.length) this.longestWord = entry.w;
    this.feedback = {
      kind: 'correct',
      text,
      points,
      mult,
      parts: splitParts(entry),
      ticksLeft: FEEDBACK_TICKS,
    };
    this.events.push('correct');
  }

  applyWrong(entry, text) {
    this.streak = 0;
    this.lives -= 1;
    this.attempted += 1;
    this.roundAttempted += 1;
    this.feedback = {
      kind: 'wrong',
      text,
      points: 0,
      mult: 1,
      parts: splitParts(entry),
      ticksLeft: FEEDBACK_TICKS,
    };
    this.events.push('wrong');
  }

  // ------------------------------------------------------------ advancing
  /** Skip the feedback pause (shots and tests). */
  skipFeedback() {
    this.feedback = null;
  }

  advanceWord() {
    this.feedback = null;
    this.wordIndex += 1;
    if (this.wordIndex >= WORDS_PER_ROUND || this.lives <= 0) {
      this.finishRound();
      return;
    }
    this.resetCut();
  }

  finishRound() {
    this.totalScore += this.score;
    this.roundResults.push({
      round: this.round,
      score: this.score,
      bestStreak: this.roundBestStreak,
      correct: this.roundCorrect,
      attempted: this.roundAttempted,
      livesLeft: Math.max(0, this.lives),
    });
    this.events.push('finish');
    if (this.round >= ROUNDS) {
      this.buildStandings();
      this.screen = 'finished';
    } else {
      this.screen = 'roundEnd';
    }
  }

  continueAfterRound() {
    if (this.screen !== 'roundEnd') return;
    this.startRound(this.round + 1);
  }

  togglePause() {
    if (this.screen === 'playing') {
      this.pausedFrom = 'playing';
      this.screen = 'paused';
    } else if (this.screen === 'paused') {
      this.screen = this.pausedFrom || 'playing';
      this.pausedFrom = null;
    }
  }

  // ------------------------------------------------------------ standings
  buildStandings() {
    const rng = mulberry32(this.seed + 77);
    const rows = RIVAL_NAMES.map((name) => ({
      name,
      score: Math.max(
        0,
        Math.round(this.totalScore * (0.55 + rng() * 0.9)),
      ),
      you: false,
    }));
    rows.push({ name: 'YOU (bergtvrs)', score: this.totalScore, you: true });
    rows.sort((a, b) => b.score - a.score);
    this.standings = rows;
  }

  playerRank() {
    return this.standings.findIndex((r) => r.you) + 1;
  }

  accuracy() {
    if (this.attempted === 0) return 100;
    return Math.round((this.correct / this.attempted) * 100);
  }

  roundAccuracy() {
    if (this.roundAttempted === 0) return 100;
    return Math.round((this.roundCorrect / this.roundAttempted) * 100);
  }

  // ------------------------------------------------------------ clock
  tick(dt) {
    this.tickCount += 1;
    if (this.screen !== 'playing') return;
    if (this.feedback) {
      this.feedback.ticksLeft -= 1;
      if (this.feedback.ticksLeft <= 0) this.advanceWord();
      return;
    }
    this.timeLeft -= dt;
    const whole = Math.ceil(this.timeLeft);
    if (whole !== this.lastTickSecond && whole > 0 && whole <= 5) {
      this.events.push('tick');
    }
    this.lastTickSecond = whole;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.finishRound();
    }
  }
}
