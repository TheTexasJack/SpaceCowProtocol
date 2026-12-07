import type { GearDef } from './types';

/*
 * Gear cards.  Every number here is a PLACEHOLDER for the web test.
 * The names are plain working names, not final.
 */
export const GEAR: Record<string, GearDef> = {
  'power-fist': {
    id: 'power-fist',
    name: 'Power Fist',
    art: 'gear-power-fist',
    kind: 'gear',
    effect: { type: 'attack', dice: 3, reach: 1 },
    charge: { type: 'none' },
    text: 'Melee.  3 attack dice.',
    flavor: 'Standard issue for anyone who answers to Gunnery Sgt.',
  },
  'ray-pistol': {
    id: 'ray-pistol',
    name: 'Ray Pistol',
    art: 'gear-ray-pistol',
    kind: 'gear',
    effect: { type: 'attack', dice: 2, reach: 6 },
    charge: { type: 'none' },
    text: 'Ranged, 6 cells.  2 attack dice.',
    flavor: 'Chrome, red enamel, and a very satisfying noise.',
  },
  // WO-002, step 1: one card on a recharge, to prove the rule.  From Nathan's ability list, "Direct
  // Damage": "Mind Blast, electrical discharge, Mcguffin Gun, we could theme this to all sorts of
  // things."  The name, the numbers and the picture are PLACEHOLDERS.
  'electrical-discharge': {
    id: 'electrical-discharge',
    name: 'Electrical Discharge',
    kind: 'trigger',
    art: 'gear-electrical-discharge',
    effect: { type: 'attack', dice: 4, reach: 4 },
    charge: { type: 'recharge', steps: 6 },
    text: 'Ranged, 4 cells.  4 attack dice.  Recharges in 6 steps.',
    flavor: 'Stand clear.  Clearer than that.',
  },
  'health-canister': {
    id: 'health-canister',
    name: 'Health Canister',
    art: 'gear-health-canister',
    kind: 'trigger',
    effect: { type: 'heal', amount: 4, reach: 1 },
    charge: { type: 'uses', uses: 1 },
    text: 'Heal 4 body.  One use.',
    flavor: 'Glows green.  Tastes green.',
  },
};
