import type { EffectDef } from './types';

/*
 * Active effects.  Nathan, 2026-12-07: "Active effects are cards that stack near the hero."
 * Some carry a timer and expire.  Some are environmental.  An effect counts the player's steps.
 *
 * WO-002, step 2 asks for one timed effect on the hero and one on a monster, picked from his
 * ability list.  The picks, the numbers and the pictures are PLACEHOLDERS.  Every duration is 2
 * until the balance pass.
 */
export const EFFECTS: Record<string, EffectDef> = {
  // His list: Personal Shield, "Basically rock skin."
  'personal-shield': {
    id: 'personal-shield',
    name: 'Personal Shield',
    art: 'gear-personal-shield',
    kind: 'shield',
    amount: 2,
    text: '2 more Defend dice while it lasts.',
    flavor: 'Basically rock skin.',
  },
  // His list: Zeta Waves, "Sleep.  Both on the hero as a trap or on the monsters."
  'zeta-sleep': {
    id: 'zeta-sleep',
    name: 'Zeta Sleep',
    art: 'gear-zeta-waves',
    kind: 'sleep',
    mental: true,
    amount: 0,
    text: 'Asleep.  It does nothing and sees nothing.  A hit wakes it.',
    flavor: 'Out like a tube light.',
  },
  // No card in the test room gives this one.  It is here so the rule exists and is tested: an
  // effect that hurts goes off once for each step the player takes, the way a cloud will.
  burning: {
    id: 'burning',
    name: 'Burning',
    art: 'gear-electrical-discharge',
    kind: 'burn',
    amount: 2,
    text: '2 damage on every step while it lasts.',
    flavor: 'Stop, drop, and keep moving.',
  },
};
