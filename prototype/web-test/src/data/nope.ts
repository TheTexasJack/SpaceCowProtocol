/*
 * What floats up when something is useless or does not work.  Nathan, 2026-12-07: "Instead of
 * 'no' have it say a random 'ineffective, nope, no, nuh uh, not cool, no bueno'.  If you know
 * any 70s idioms instead, that works.  We can use these same set for anything that is useless
 * or doesn't work."
 */

/** Nathan's own lines. */
export const NOPE_NATHAN = ['Ineffective', 'Nope', 'No', 'Nuh uh', 'Not cool', 'No bueno'];

/** 70s lines.  OFFERS, not yet reviewed by Nathan.  Cut any that do not land. */
export const NOPE_SEVENTIES = [
  'No dice',
  'Bummer',
  'Negatory',
  'Sorry, Charlie',
  'Not happening, turkey',
  "Don't have a cow",
  'Like, no way',
  'Bogus',
];

export const NOPE = [...NOPE_NATHAN, ...NOPE_SEVENTIES];

let last = -1;

/** One line from the set, never the same one twice running.  `roll` is a number from 0 up to 1. */
export function nope(roll: number = Math.random()): string {
  let index = Math.min(NOPE.length - 1, Math.floor(roll * NOPE.length));
  if (index === last) {
    index = (index + 1) % NOPE.length;
  }
  last = index;
  return NOPE[index];
}
