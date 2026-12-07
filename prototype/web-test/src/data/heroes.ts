import type { HeroDef } from './types';

/*
 * Heroes.  Names and roles are set in docs/roster.md.
 * The numbers are WO-001's PLACEHOLDER values.
 */
export const HEROES: Record<string, HeroDef> = {
  ermess: {
    id: 'ermess',
    name: 'Gunnery Sgt. Ermess',
    short: 'Ermess',
    role: 'Heavy',
    head: 'head-ermess',
    art: 'card-ermess',
    body: 8,
    mind: 2,
    unarmedDice: 1,
    defendDice: 2,
    blockOn: 5,
    // PLACEHOLDER.  Longer than any Grey's, so a careful hero can watch a patrol from far off.
    sight: 9,
    startGear: ['power-fist', 'ray-pistol', 'electrical-discharge', 'personal-shield', 'zeta-waves', 'health-canister'],
    // PLACEHOLDER: the fist and the pistol are the base gear.  The rest drops on death.
    baseGear: ['power-fist', 'ray-pistol'],
    flavor: 'Close combat.  Hits hardest up close and soaks damage.',
  },
};
