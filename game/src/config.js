// WORDSPLIT tuning constants — one place for every number the game runs on.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Game structure: 3 rounds, 10 words each, 60 seconds per round, 3 lives.
export const ROUNDS = 3;
export const WORDS_PER_ROUND = 10;
export const ROUND_SECONDS = 60;
export const LIVES_PER_ROUND = 3;

// Deterministic seed for every shuffle, standings draw and shot scene.
export const SEED = 1;

// Fixed timestep: the world advances in 1/60s steps, never wall-clock time.
export const STEP = 1 / 60;
export const FEEDBACK_TICKS = 90; // 1.5s of green/red feedback per word

// Scoring: base = word length x 10, plus a time bonus of 2 per second left,
// times the streak multiplier. Streak 0-1 -> x1, 2-3 -> x2, 4-5 -> x3,
// 6-7 -> x4, 8+ -> x5.
export const BASE_PER_LETTER = 10;
export const TIME_BONUS_PER_SECOND = 2;
export const STREAK_STEP = 2;
export const STREAK_MAX_MULTIPLIER = 5;

// Big-word layout. Letters are monospace so a cut line always lands exactly
// between two letters, and a click always maps to one boundary.
export const WORD_FONT_PX = 104;
export const WORD_LETTER_W = 76;
export const WORD_BASELINE_Y = 350;
export const WORD_LABEL_Y = 210;

// Palette: deep navy table, neon cut line, traffic-light feedback.
export const COLORS = {
  bgTop: '#141a3d',
  bgBottom: '#0a0e26',
  panel: '#1b2350',
  panelEdge: '#3a4480',
  ink: '#f2f4ff',
  dim: '#9aa3d1',
  gold: '#ffd34d',
  cyan: '#38e1ff',
  green: '#2ee66b',
  red: '#ff5252',
  orange: '#ff9a3d',
  button: '#c22e4a',
  buttonEdge: '#ff6b81',
};
