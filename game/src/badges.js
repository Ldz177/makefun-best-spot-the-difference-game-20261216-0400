// Cartographer's Badges + Field Notes: the long-game layer over the Atlas.
// Pure data + pure functions (no DOM), so dev/test-logic.mjs can prove the
// unlock rules in Node. main.js persists stats + unlocked badges in
// localStorage and renders them in the Badges overlay (footer button / B).
import { DIFF_TYPES, DIFF_LABELS } from './worlds.js';

// One Field Note per way a picture can lie: flavour text plus a running
// count of how many of that kind you have personally caught.
export const FIELD_NOTES = {
  missing: 'The empty chair. Something was here a moment ago — the picture hopes you will not ask where it went.',
  added: 'The uninvited guest. It fits the scene so well that only a cartographer would check the guest list.',
  colour: 'A coat changed in the dark. Same shape, same place, entirely different allegiance.',
  size: 'Grown, or shrunk, overnight. The neighbours pretend not to notice.',
  moved: 'It walked. Not far — just far enough to make you doubt the map.',
  flipped: 'Mirror-writing. Left and right traded places while nobody was looking.',
  pattern: 'Stripes where dots used to be. Decoration is the easiest lie to wear.',
  count: 'One became two. Twins are the oldest trick in the atlas.',
  light: 'A lamp lit, or snuffed, between glances. Check who is holding the match.',
  number: 'The sign was repainted. Numbers lie with a straight face.',
  shape: 'A pine that dreams it is a round tree. Silhouettes are suggestions.',
  shadow: 'The shadow stayed home. Everything casts one — except liars.',
};

export function emptyStats() {
  return {
    found: 0,            // total differences caught, all modes
    solved: 0,           // puzzles completed, all modes
    perfect: 0,          // solved with no mistakes and no hints
    streakBest: 0,       // longest find streak
    blitzChainBest: 0,   // longest Blitz chain
    dailySolved: 0,      // daily puzzles completed
    worldsSolved: [],    // world ids with at least one solve
    stars: 0,            // Atlas stars earned (mirrored from progress)
    byType: {},          // diff type -> times caught (the Field Notes)
  };
}

// Twelve badges, from first catch to full atlas. `test(stats)` is the whole
// rule; `goal` is only for the progress readout in the overlay.
export const BADGES = [
  { id: 'first-catch', icon: '◎', name: 'First Catch', desc: 'Catch your first difference', goal: 1, value: (s) => s.found, test: (s) => s.found >= 1 },
  { id: 'sharp-eye', icon: '◉', name: 'Sharp Eye', desc: 'Catch 50 differences', goal: 50, value: (s) => s.found, test: (s) => s.found >= 50 },
  { id: 'eagle', icon: '✦', name: 'Eagle of the Atlas', desc: 'Catch 250 differences', goal: 250, value: (s) => s.found, test: (s) => s.found >= 250 },
  { id: 'flawless', icon: '★', name: 'Flawless Page', desc: 'Solve a puzzle with no mistakes or hints', goal: 1, value: (s) => s.perfect, test: (s) => s.perfect >= 1 },
  { id: 'flawless-x10', icon: '✪', name: 'Unblemished Atlas', desc: 'Solve 10 puzzles flawlessly', goal: 10, value: (s) => s.perfect, test: (s) => s.perfect >= 10 },
  { id: 'streak-8', icon: '≋', name: 'On a Roll', desc: 'Reach a find streak of 8', goal: 8, value: (s) => s.streakBest, test: (s) => s.streakBest >= 8 },
  { id: 'blitz-3', icon: '⚡', name: 'Chain Lightning', desc: 'Chain 3 Blitz puzzles in one run', goal: 3, value: (s) => s.blitzChainBest, test: (s) => s.blitzChainBest >= 3 },
  { id: 'daily-3', icon: '☀', name: 'Daily Cartographer', desc: 'Solve 3 daily puzzles', goal: 3, value: (s) => s.dailySolved, test: (s) => s.dailySolved >= 3 },
  { id: 'worlds-5', icon: '❖', name: 'Five Harbours', desc: 'Solve a puzzle in 5 different worlds', goal: 5, value: (s) => s.worldsSolved.length, test: (s) => s.worldsSolved.length >= 5 },
  { id: 'worlds-10', icon: '✿', name: 'The Whole Map', desc: 'Solve a puzzle in all 10 worlds', goal: 10, value: (s) => s.worldsSolved.length, test: (s) => s.worldsSolved.length >= 10 },
  { id: 'notes-12', icon: '✎', name: 'Complete Field Notes', desc: 'Catch all 12 kinds of lie at least once', goal: 12, value: (s) => DIFF_TYPES.filter((t) => s.byType[t] > 0).length, test: (s) => DIFF_TYPES.every((t) => s.byType[t] > 0) },
  { id: 'stars-360', icon: '♛', name: 'Half the Sky', desc: 'Earn 360 of the 720 Atlas stars', goal: 360, value: (s) => s.stars, test: (s) => s.stars >= 360 },
];

// Returns the badge objects newly unlocked by `stats` that are not already
// in `unlocked` (a Set or array of ids). Pure: caller persists the result.
export function newlyUnlocked(stats, unlocked) {
  const have = unlocked instanceof Set ? unlocked : new Set(unlocked || []);
  return BADGES.filter((b) => !have.has(b.id) && b.test(stats));
}

export function fieldNotesRows(stats) {
  return DIFF_TYPES.map((t) => ({
    type: t, label: DIFF_LABELS[t], note: FIELD_NOTES[t],
    count: stats.byType[t] || 0,
  }));
}
