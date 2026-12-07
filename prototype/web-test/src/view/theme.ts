/*
 * Sizes, colors, and fonts for the screen.
 *
 * The palette follows Nathan's room art: cream, burnt orange, and brushed steel
 * with cyan lights.  The full cards use Nathan's card fronts.  The small enemy cards
 * and the font are PLACEHOLDERS until real ones are chosen.
 */

/** The game is laid out on a fixed 1920 by 1080 canvas and scaled to fit the window. */
export const VIEW_W = 1920;
export const VIEW_H = 1080;

/** One board cell, in pixels. */
export const CELL = 72;
/** The room kit is cut on a 74 px cell.  See tools/slice-art.mjs. */
export const KIT_CELL = 74;
export const KIT_SCALE = CELL / KIT_CELL;

/** Screen regions.  Enemy cards along the top, the hand along the bottom, the log down the right. */
export const SIDE_W = 384;
export const TOP_H = 172;
/** Tall enough to show a whole card at rest.  See REST in hand.ts. */
export const HAND_H = 284;
export const BOARD = {
  x: 0,
  y: TOP_H,
  w: VIEW_W - SIDE_W,
  h: VIEW_H - TOP_H - HAND_H,
};

export const COLOR = {
  hull: 0x06080f,
  panel: 0x0e121c,
  panelEdge: 0x283044,
  cream: 0xf1e3c4,
  creamDark: 0xd8c497,
  orange: 0xd95f1e,
  orangeDark: 0xa3410f,
  mustard: 0xe9a52b,
  brown: 0x3d2414,
  steel: 0x9aa3ad,
  steelDark: 0x4a525e,
  cyan: 0x3fe0e6,
  ruby: 0xd8323a,
  navy: 0x121830,
  green: 0x73d44e,
  white: 0xffffff,
} as const;

/** The same colors as CSS strings, for text and for canvas drawing. */
export const CSS = {
  hull: '#06080f',
  panel: '#0e121c',
  cream: '#f1e3c4',
  creamDark: '#d8c497',
  orange: '#d95f1e',
  orangeDark: '#a3410f',
  mustard: '#e9a52b',
  brown: '#3d2414',
  steel: '#9aa3ad',
  steelDark: '#4a525e',
  cyan: '#3fe0e6',
  ruby: '#d8323a',
  navy: '#121830',
  green: '#73d44e',
  dim: '#7f8898',
} as const;

/** Display face for names and numbers.  PLACEHOLDER pick: Righteous, an open-license face bundled with the page. */
export const FONT_DISPLAY = 'Righteous, "Trebuchet MS", sans-serif';
/** Plain face for rules text and the log. */
export const FONT_BODY = 'system-ui, "Segoe UI", "DejaVu Sans", "Helvetica Neue", Arial, sans-serif';

/** Drawing order.  Higher numbers draw on top. */
export const DEPTH = {
  board: 0,
  panels: 100,
  enemyRow: 200,
  hand: 300,
  fx: 500,
  drag: 600,
  popup: 800,
  curtain: 1000,
} as const;

/** How long one step takes on screen, in milliseconds. */
export const STEP_MS = 95;
