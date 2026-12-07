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
    short: 'Melee',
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
    short: 'Ranged',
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
    short: 'Ranged blast',
    flavor: 'Stand clear.  Clearer than that.',
  },
  // WO-002, step 2: two cards that put an active effect on someone, to prove the rule.  Both are
  // from Nathan's ability list.  The numbers and the pictures are PLACEHOLDERS.
  'personal-shield': {
    id: 'personal-shield',
    name: 'Personal Shield',
    kind: 'trigger',
    art: 'gear-personal-shield',
    effect: { type: 'effect', effect: 'personal-shield', steps: 2, on: 'self', reach: 0 },
    charge: { type: 'recharge', steps: 8 },
    text: '2 more Defend dice for 2 steps.  Recharges in 8 steps.',
    short: '+2 Defend',
    flavor: 'Basically rock skin.',
  },
  'zeta-waves': {
    id: 'zeta-waves',
    name: 'Zeta Waves',
    kind: 'trigger',
    art: 'gear-zeta-waves',
    effect: { type: 'effect', effect: 'zeta-sleep', steps: 2, on: 'enemy', reach: 4 },
    charge: { type: 'recharge', steps: 8 },
    text: 'One enemy within 4 cells sleeps for 2 steps.  Recharges in 8 steps.',
    short: 'Sleeps one enemy',
    flavor: 'Lullaby on a carrier wave.',
  },
  // WO-002, step 3: a key for the locked door.  Nathan: "A useful need for those keys you find."
  // The name and the picture are PLACEHOLDERS.
  'door-key': {
    id: 'door-key',
    name: 'Door Key',
    kind: 'trigger',
    art: 'gear-door-key',
    effect: { type: 'key', reach: 0 },
    charge: { type: 'uses', uses: 1 },
    text: 'Opens one lock.  Press R at a locked door.  One use.',
    short: 'Opens a lock',
    flavor: 'Somebody wrote the code on the back.',
  },
  // WO-002, step 5: the gear that deals with traps.  Nathan: "Disarming a trap needs a tool kit."
  // Until the mini game exists, having it is the whole check.  The picture is a PLACEHOLDER.
  'tool-kit': {
    id: 'tool-kit',
    name: 'Tool Kit',
    kind: 'gear',
    art: 'gear-tool-kit',
    effect: { type: 'tool', tool: 'traps', reach: 0 },
    charge: { type: 'none' },
    text: 'Finds and disarms a trap on anything you open.',
    short: 'Disarms traps',
    flavor: 'Nine tools.  You will use the hammer.',
  },
  'health-canister': {
    id: 'health-canister',
    name: 'Health Canister',
    art: 'gear-health-canister',
    kind: 'trigger',
    effect: { type: 'heal', amount: 4, reach: 1 },
    charge: { type: 'uses', uses: 1 },
    text: 'Heal 4 body.  One use.',
    short: 'Heals body',
    flavor: 'Glows green.  Tastes green.',
  },
};
