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
    effect: { type: 'attack', dice: 3, reach: 1 },
    uses: 'keep',
    text: 'Melee.  3 attack dice.',
    flavor: 'Standard issue for anyone who answers to Gunnery Sgt.',
  },
  'ray-pistol': {
    id: 'ray-pistol',
    name: 'Ray Pistol',
    art: 'gear-ray-pistol',
    effect: { type: 'attack', dice: 2, reach: 6 },
    uses: 'keep',
    text: 'Ranged, 6 cells.  2 attack dice.',
    flavor: 'Chrome, red enamel, and a very satisfying noise.',
  },
  'health-canister': {
    id: 'health-canister',
    name: 'Health Canister',
    art: 'gear-health-canister',
    effect: { type: 'heal', amount: 4, reach: 1 },
    uses: 'once',
    text: 'Heal 4 body.  One use.',
    flavor: 'Glows green.  Tastes green.',
  },
};
