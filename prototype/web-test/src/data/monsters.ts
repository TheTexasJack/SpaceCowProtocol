import type { MonsterDef } from './types';

/*
 * Monsters.  The Grey Drone uses WO-001's PLACEHOLDER numbers.
 * The Grey Trooper's numbers are placeholders picked for this test.
 * Every `sight` is a PLACEHOLDER for the balance pass (WO-002, step 4).
 */
export const MONSTERS: Record<string, MonsterDef> = {
  'grey-drone': {
    id: 'grey-drone',
    name: 'Grey Drone',
    family: 'Greys',
    head: 'head-grey-drone',
    art: 'card-grey-drone',
    body: 2,
    attackName: 'Stun Prod',
    attackDice: 2,
    reach: 1,
    defendDice: 1,
    blockOn: 6,
    // Nathan, 2026-12-07: "they should have a mind of 2 as they are not beasts."  A Grey Drone is
    // a minion, not a robot: "a cross of wires in english."  Only a machine drone has Mind 0.
    mind: 2,
    credits: 5,
    sight: 4,
    flavor: 'Fast, fragile, everywhere.',
  },
  'grey-trooper': {
    id: 'grey-trooper',
    name: 'Grey Trooper',
    family: 'Greys',
    head: 'head-grey-trooper',
    art: 'card-grey-trooper',
    body: 3,
    attackName: 'Ray Rifle',
    attackDice: 3,
    reach: 5,
    defendDice: 2,
    blockOn: 6,
    // "Troopers do need some mind.  Most non psions are 2."
    mind: 2,
    credits: 10,
    sight: 6,
    flavor: 'Ray-gun line infantry.',
  },
  // Nathan's art, 2026-12-07: "a ridiculous space drone complete with toaster look and dalek
  // plunger laser."  A robot drone, so Mind 0: "the toaster drone has a mind of 0."  The name and every other number are PLACEHOLDERS.
  'toaster-drone': {
    id: 'toaster-drone',
    name: 'Toaster Drone',
    family: 'Machines',
    head: 'head-toaster-drone',
    art: 'card-toaster-drone',
    body: 2,
    attackName: 'Plunger Laser',
    attackDice: 2,
    reach: 4,
    defendDice: 1,
    blockOn: 6,
    mind: 0,
    credits: 5,
    sight: 4,
    flavor: 'Two slots.  One setting.',
  },
  // What a dead hero leaves behind.  Nathan: "The skeleton is hostile.  It's an enemy."
  // Every number here is a PLACEHOLDER (WO-002, step 6).
  skeleton: {
    id: 'skeleton',
    name: 'Skeleton Spacer',
    family: 'The dead',
    head: 'head-skeleton',
    art: 'card-skeleton',
    body: 3,
    attackName: 'Bony Grip',
    attackDice: 2,
    reach: 1,
    defendDice: 1,
    blockOn: 6,
    mind: 1,
    credits: 5,
    sight: 5,
    flavor: 'Same suit.  Less you.',
  },
};
