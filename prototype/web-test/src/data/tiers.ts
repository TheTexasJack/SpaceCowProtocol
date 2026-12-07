import type { MonsterDef, TierDef, TierId } from './types';

/*
 * Toughness tags.  Nathan, 2026-12-07: "Lets create a series of tags that add weaken to
 * extremely tough stats to any monster ... come up with a tier of toughness for each mob."
 * And on the skeleton: "we'll assume the older they are the tougher they are."
 *
 * A tag goes on any monster and shifts its numbers.  A monster with no tag is 'standard' and
 * plays as written in monsters.ts.
 *
 * Every name and every number here is an OFFER for Nathan to review, and a PLACEHOLDER for the
 * balance pass.  None of it is his rule yet.
 */
export const TIERS: Record<TierId, TierDef> = {
  fresh: { id: 'fresh', name: 'Fresh', rank: 1, body: -2, attackDice: -1, defendDice: -1, sight: -1, credits: 0.5 },
  green: { id: 'green', name: 'Green', rank: 2, body: -1, attackDice: 0, defendDice: -1, sight: 0, credits: 0.75 },
  standard: { id: 'standard', name: '', rank: 3, body: 0, attackDice: 0, defendDice: 0, sight: 0, credits: 1 },
  seasoned: { id: 'seasoned', name: 'Seasoned', rank: 4, body: 1, attackDice: 0, defendDice: 1, sight: 0, credits: 1.5 },
  hardened: { id: 'hardened', name: 'Hardened', rank: 5, body: 2, attackDice: 1, defendDice: 1, sight: 1, credits: 2 },
  ancient: { id: 'ancient', name: 'Ancient', rank: 6, body: 4, attackDice: 2, defendDice: 2, sight: 2, credits: 3 },
};

/** The tags from weakest to toughest. */
export const TIER_ORDER: TierId[] = ['fresh', 'green', 'standard', 'seasoned', 'hardened', 'ancient'];

/**
 * Nathan, 2026-12-07: "No tag can lower a monster to 0.  If something has a body of 1 and it's
 * fresh, it should still be 1."  A number that starts above 0 never drops below 1.  A number
 * that starts at 0 stays as the tag leaves it, and never goes under 0.
 */
function shift(base: number, by: number): number {
  return Math.max(base > 0 ? 1 : 0, base + by);
}

/** A monster with a tag on it.  Reach, Mind and the block number are left alone. */
export function withTier(def: MonsterDef, tierId: TierId): MonsterDef {
  const tier = TIERS[tierId];
  if (tier.id === 'standard') {
    return def;
  }
  return {
    ...def,
    id: `${def.id}@${tier.id}`,
    name: `${tier.name} ${def.name}`,
    tier: tier.id,
    body: shift(def.body, tier.body),
    attackDice: shift(def.attackDice, tier.attackDice),
    defendDice: shift(def.defendDice, tier.defendDice),
    sight: shift(def.sight, tier.sight),
    credits: def.credits > 0 ? Math.max(1, Math.round(def.credits * tier.credits)) : 0,
  };
}
