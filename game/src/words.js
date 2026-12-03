// WORDSPLIT word data — written from the author's own knowledge of English.
// No dictionary, word list, or outside file was copied: every entry below was
// composed in this session from words the author knows how to spell.
//
// Entry shape:
//   { w: "BUTTERFLY", cuts: [6] }   -> cut after letter 6: BUTTER | FLY
//   { w: "FOOTBALLFIELD", cuts: [4, 8] } -> two cuts: FOOT | BALL | FIELD
//   { w: "CANDLE", cuts: null }    -> no valid split: the answer is NO SPLIT
//
// Every two-part entry was checked so that exactly ONE cut position yields two
// real words (the trap words look splittable twice, but the second-looking cut
// leaves a non-word). Every no-split entry was checked so that NO cut position
// yields two real words.

// ---------------------------------------------------------------- two-part
// 90 common two-part compounds, used in rounds 1 and 2.
export const TWO_PART = [
  { w: 'BUTTERFLY', cuts: [6] },
  { w: 'SUNFLOWER', cuts: [3] },
  { w: 'RAINBOW', cuts: [4] },
  { w: 'FOOTBALL', cuts: [4] },
  { w: 'MOONLIGHT', cuts: [4] },
  { w: 'STARFISH', cuts: [4] },
  { w: 'SEAHORSE', cuts: [3] },
  { w: 'FIREWORK', cuts: [4] },
  { w: 'FIREFLY', cuts: [4] },
  { w: 'SNOWMAN', cuts: [4] },
  { w: 'SNOWFLAKE', cuts: [4] },
  { w: 'SUNSHINE', cuts: [3] },
  { w: 'SUNSET', cuts: [3] },
  { w: 'SUNRISE', cuts: [3] },
  { w: 'STARLIGHT', cuts: [4] },
  { w: 'DAYLIGHT', cuts: [3] },
  { w: 'DAYDREAM', cuts: [3] },
  { w: 'NIGHTMARE', cuts: [5] },
  { w: 'NIGHTFALL', cuts: [5] },
  { w: 'HOMEMADE', cuts: [4] },
  { w: 'HOMEWORK', cuts: [4] },
  { w: 'HOMETOWN', cuts: [4] },
  { w: 'HOUSEBOAT', cuts: [5] },
  { w: 'HOUSEWORK', cuts: [5] },
  { w: 'BOOKLET', cuts: [4] },
  { w: 'BOOKSHELF', cuts: [4] },
  { w: 'TEXTBOOK', cuts: [4] },
  { w: 'NOTEBOOK', cuts: [4] },
  { w: 'KEYBOARD', cuts: [3] },
  { w: 'BLACKBOARD', cuts: [5] },
  { w: 'BLACKBIRD', cuts: [5] },
  { w: 'BLUEBIRD', cuts: [4] },
  { w: 'BLUEBERRY', cuts: [4] },
  { w: 'STRAWBERRY', cuts: [5] },
  { w: 'RASPBERRY', cuts: [4] },
  { w: 'BLACKBERRY', cuts: [5] },
  { w: 'HONEYMOON', cuts: [5] },
  { w: 'HONEYCOMB', cuts: [5] },
  { w: 'BUTTERCUP', cuts: [6] },
  { w: 'BUTTERMILK', cuts: [6] },
  { w: 'POPCORN', cuts: [3] },
  { w: 'CUPCAKE', cuts: [3] },
  { w: 'PANCAKE', cuts: [3] },
  { w: 'HOTDOG', cuts: [3] },
  { w: 'BIRTHDAY', cuts: [5] },
  { w: 'PLAYGROUND', cuts: [4] },
  { w: 'PLAYHOUSE', cuts: [4] },
  { w: 'PLAYTIME', cuts: [4] },
  { w: 'TEACUP', cuts: [3] },
  { w: 'TEAPOT', cuts: [3] },
  { w: 'TEASPOON', cuts: [3] },
  { w: 'TEATIME', cuts: [3] },
  { w: 'TOOTHBRUSH', cuts: [5] },
  { w: 'TOOTHPASTE', cuts: [5] },
  { w: 'TOOTHACHE', cuts: [5] },
  { w: 'HEADACHE', cuts: [4] },
  { w: 'HEADLIGHT', cuts: [4] },
  { w: 'HEADPHONE', cuts: [4] },
  { w: 'HEADLINE', cuts: [4] },
  { w: 'EYEBALL', cuts: [3] },
  { w: 'EYEBROW', cuts: [3] },
  { w: 'EYELASH', cuts: [3] },
  { w: 'EYELID', cuts: [3] },
  { w: 'RAINCOAT', cuts: [4] },
  { w: 'RAINFALL', cuts: [4] },
  { w: 'RAINDROP', cuts: [4] },
  { w: 'RAINSTORM', cuts: [4] },
  { w: 'THUNDERSTORM', cuts: [7] },
  { w: 'WATERFALL', cuts: [5] },
  { w: 'WATERMELON', cuts: [5] },
  { w: 'WATERPROOF', cuts: [5] },
  { w: 'WATERFRONT', cuts: [5] },
  { w: 'SEAFOOD', cuts: [3] },
  { w: 'SEASHORE', cuts: [3] },
  { w: 'SEASIDE', cuts: [3] },
  { w: 'SEAGULL', cuts: [3] },
  { w: 'AIRPLANE', cuts: [3] },
  { w: 'AIRPORT', cuts: [3] },
  { w: 'AIRMAIL', cuts: [3] },
  { w: 'AIRLINE', cuts: [3] },
  { w: 'WINDMILL', cuts: [4] },
  { w: 'DOORBELL', cuts: [4] },
  { w: 'DOORKNOB', cuts: [4] },
  { w: 'DOORMAT', cuts: [4] },
  { w: 'DOORSTEP', cuts: [4] },
  { w: 'DOORWAY', cuts: [4] },
  { w: 'SIDEWALK', cuts: [4] },
  { w: 'FIREPLACE', cuts: [4] },
  { w: 'FIREHOUSE', cuts: [4] },
  { w: 'FIREMAN', cuts: [4] },
];

// ---------------------------------------------------------------- three-part
// 30 three-part compounds, used in round 3. Two cuts each.
export const THREE_PART = [
  { w: 'FOOTBALLFIELD', cuts: [4, 8] },
  { w: 'BASKETBALLCOURT', cuts: [6, 10] },
  { w: 'SUNFLOWERSEED', cuts: [3, 9] },
  { w: 'BUTTERFLYWING', cuts: [6, 9] },
  { w: 'HOMEWORKDESK', cuts: [4, 8] },
  { w: 'BLACKBERRYJAM', cuts: [5, 10] },
  { w: 'STRAWBERRYCAKE', cuts: [5, 10] },
  { w: 'WATERMELONJUICE', cuts: [5, 10] },
  { w: 'RAINBOWTROUT', cuts: [4, 7] },
  { w: 'MOONLIGHTSONG', cuts: [4, 9] },
  { w: 'FIREWORKSHOW', cuts: [4, 8] },
  { w: 'SNOWFLAKEPARTY', cuts: [4, 9] },
  { w: 'SUNSHINEDAY', cuts: [3, 8] },
  { w: 'DAYLIGHTSAVING', cuts: [3, 8] },
  { w: 'BIRTHDAYCAKE', cuts: [5, 8] },
  { w: 'BIRTHDAYPARTY', cuts: [5, 8] },
  { w: 'PLAYGROUNDGAME', cuts: [4, 10] },
  { w: 'BOOKCASESHELF', cuts: [4, 8] },
  { w: 'HEADPHONECASE', cuts: [4, 9] },
  { w: 'AIRPLANEWING', cuts: [3, 8] },
  { w: 'DOORBELLRING', cuts: [4, 8] },
  { w: 'BACKPACKSTRAP', cuts: [4, 8] },
  { w: 'BACKYARDFENCE', cuts: [4, 8] },
  { w: 'OVERCOATPOCKET', cuts: [4, 8] },
  { w: 'UNDERWEARDRAWER', cuts: [5, 9] },
  { w: 'WORKSHOPTOOLS', cuts: [4, 8] },
  { w: 'WEEKENDTRIP', cuts: [4, 7] },
  { w: 'BATHROOMMIRROR', cuts: [4, 8] },
  { w: 'BEDROOMWINDOW', cuts: [3, 7] },
  { w: 'GRANDFATHERCLOCK', cuts: [5, 11] },
];

// ---------------------------------------------------------------- no-split
// 30 decoys: ordinary words that look splittable but have NO cut position
// yielding two real words. The right answer is NO SPLIT.
export const NO_SPLIT = [
  { w: 'CANDLE', cuts: null },
  { w: 'TURTLE', cuts: null },
  { w: 'PURPLE', cuts: null },
  { w: 'ORANGE', cuts: null },
  { w: 'POTATO', cuts: null },
  { w: 'TOMATO', cuts: null },
  { w: 'GUITAR', cuts: null },
  { w: 'KITCHEN', cuts: null },
  { w: 'VELVET', cuts: null },
  { w: 'SILVER', cuts: null },
  { w: 'GOLDEN', cuts: null },
  { w: 'RIBBON', cuts: null },
  { w: 'LETTER', cuts: null },
  { w: 'MATTER', cuts: null },
  { w: 'BETTER', cuts: null },
  { w: 'BUTTER', cuts: null },
  { w: 'DINNER', cuts: null },
  { w: 'SUMMER', cuts: null },
  { w: 'WINTER', cuts: null },
  { w: 'MONSTER', cuts: null },
  { w: 'SISTER', cuts: null },
  { w: 'BROTHER', cuts: null },
  { w: 'TOGETHER', cuts: null },
  { w: 'NUMBER', cuts: null },
  { w: 'FLOWER', cuts: null },
  { w: 'TOWER', cuts: null },
  { w: 'SHOWER', cuts: null },
  { w: 'BORDER', cuts: null },
  { w: 'CORNER', cuts: null },
  { w: 'WEATHER', cuts: null },
];

// ---------------------------------------------------------------- helpers
/** Split a word entry into its real parts, or null for a no-split decoy. */
export function splitParts(entry) {
  if (!entry.cuts) return null;
  const parts = [];
  let start = 0;
  for (const cut of entry.cuts) {
    parts.push(entry.w.slice(start, cut));
    start = cut;
  }
  parts.push(entry.w.slice(start));
  return parts;
}

/** Human-readable answer, e.g. "BUTTER | FLY" or "NO SPLIT". */
export function answerText(entry) {
  const parts = splitParts(entry);
  return parts ? parts.join(' | ') : 'NO SPLIT';
}

/** Total word count across all pools (150). */
export const WORD_COUNT = TWO_PART.length + THREE_PART.length + NO_SPLIT.length;
