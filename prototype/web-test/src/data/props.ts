/*
 * How high each piece of furniture stands.
 *
 * Set by Nathan on 2026-12-06: "I think we should establish what items are tall, like the
 * lockers, that block shots, and what are just small crates that shouldn't."
 *
 * A tall piece stops a line of sight and a shot, both ways.  A low piece stops neither.
 * The lockers are his example of tall, and small crates are his example of low.  Every
 * other row is Claudia's proposal for him to adjust.  The full list, with every piece on the
 * room art sheets, is in docs/room-asset-list.md under "Tall and low."  Keep the two in step.
 */
export type PropHeight = 'tall' | 'low';

/** One row for every prop the build cuts, by its art key. */
export const PROP_HEIGHT: Record<string, PropHeight> = {
  lockers: 'tall',
  column: 'tall',
  'tape-library': 'tall',
  'tube-station': 'tall',
  'crate-stack': 'low',
  'cargo-case': 'low',
  canisters: 'low',
  console: 'low',
  generator: 'low',
  'fallen-gear': 'low',
};

/** Does this piece stop a line of sight and a shot?  A piece with no row is an error. */
export function isTall(art: string): boolean {
  const height = PROP_HEIGHT[art];
  if (!height) {
    throw new Error(`The prop "${art}" has no height.  Give it a row in PROP_HEIGHT.`);
  }
  return height === 'tall';
}
