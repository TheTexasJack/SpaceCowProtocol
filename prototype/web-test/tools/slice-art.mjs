/*
 * Cuts the game's pieces out of the source art.
 *
 * The single copy of every picture lives in art/source/ at the repository root.
 * This script reads those files and writes small game-ready pieces into
 * src/generated/, which stays out of git.  It runs before `npm run dev` and
 * `npm run build`.  To use a new picture, add a line to PIECES and run it again.
 *
 * Every crop box below was measured by hand against the art on 2026-12-06.
 * They are PLACEHOLDER cuts for the web test, not final tokens or final cards.
 */
import { mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.resolve(here, '../../../art/source');
const OUT = path.resolve(here, '../src/generated');

/** Room art sheets are 1254 px square with nine pieces in a three by three grid. */
const SHEET_CELL = 418;
const sheet = (n, col, row) => ({
  src: `room-art/Untitled${n}.png`,
  box: [col * SHEET_CELL, row * SHEET_CELL, SHEET_CELL, SHEET_CELL],
  trim: true,
});

/** room-6.png grid lines, measured.  A floor cell runs from one line to the next. */
const GX = [139, 213, 288, 361, 436, 510, 584, 658, 730, 805, 879, 953, 1027, 1101, 1174, 1248, 1322, 1396, 1470];
const GY = [116, 188, 262, 336, 411, 483, 557, 630, 703, 775, 850, 922];
/** Every room kit piece is cut on a 74 px cell.  The game scales the kit to its own cell size. */
const KIT = 74;
const floorTile = (i, j) => ({
  src: 'room-6.png',
  box: [GX[i], GY[j], GX[i + 1] - GX[i], GY[j + 1] - GY[j]],
  exact: [KIT, KIT],
});
/** Wall frame thickness on each side of room-6.png, measured from the floor edge outward. */
const FRAME = { n: 45, s: 45, w: 51, e: 56 };
const wallN = (i) => ({ src: 'room-6.png', box: [GX[i], 56 - FRAME.n, GX[i + 1] - GX[i], FRAME.n], exact: [KIT, FRAME.n] });
const wallS = (i) => ({ src: 'room-6.png', box: [GX[i], 966, GX[i + 1] - GX[i], FRAME.s], exact: [KIT, FRAME.s] });
const wallW = (j) => ({ src: 'room-6.png', box: [64 - FRAME.w, GY[j], FRAME.w, GY[j + 1] - GY[j]], exact: [FRAME.w, KIT] });
const wallE = (j) => ({ src: 'room-6.png', box: [1470, GY[j], FRAME.e, GY[j + 1] - GY[j]], exact: [FRAME.e, KIT] });

/** A round head token cut from a figure sheet: center x, center y, and the square's side. */
const head = (src, cx, cy, side) => ({
  src,
  box: [Math.round(cx - side / 2), Math.round(cy - side / 2), side, side],
  exact: [192, 192],
  circle: true,
});

const PIECES = {
  // --- Room kit, sliced from room-6.png (steel grey) ---------------------------------------
  'floor-0': floorTile(2, 2),
  'floor-1': floorTile(6, 4),
  'floor-2': floorTile(10, 6),
  'floor-3': floorTile(13, 3),
  'floor-4': floorTile(4, 7),
  'floor-5': floorTile(14, 8),
  'wall-n-0': wallN(1),
  'wall-n-1': wallN(5),
  'wall-n-2': wallN(11),
  'wall-s-0': wallS(1),
  'wall-s-1': wallS(5),
  'wall-s-2': wallS(11),
  'wall-w-0': wallW(1),
  'wall-w-1': wallW(4),
  'wall-w-2': wallW(8),
  'wall-e-0': wallE(1),
  'wall-e-1': wallE(4),
  'wall-e-2': wallE(8),
  // Outer corners.  Each keeps the frame and the diagonal plate, and drops the floor behind it
  // and the dark margin outside it.
  'corner-nw': { src: 'room-6.png', box: [0, 0, 100, 92], keep: [[13, 37], [37, 11], [100, 11], [100, 56], [98, 56], [64, 90], [64, 92], [13, 92]] },
  'corner-ne': { src: 'room-6.png', box: [1436, 0, 100, 92], keep: [[0, 11], [64, 11], [90, 37], [90, 92], [34, 92], [34, 90], [0, 56]] },
  'corner-sw': { src: 'room-6.png', box: [0, 932, 100, 92], keep: [[13, 0], [64, 0], [98, 34], [100, 34], [100, 79], [39, 79], [13, 53]] },
  'corner-se': { src: 'room-6.png', box: [1436, 932, 100, 92], keep: [[34, 0], [90, 0], [90, 53], [64, 79], [0, 79], [0, 34]] },

  // --- Door and its two lamps ----------------------------------------------------------------
  // The whole bulkhead strip.  The hatch housing runs from x=655 to x=1517 inside the source file.
  'door-bulkhead': { src: 'door-bulkhead.png', box: [50, 246, 2072, 217], fit: [1040, 110] },
  'lamp-red': { src: 'Vintage ruby indicator lamp tile-1.png', box: [75, 75, 1103, 1103], exact: [64, 64] },
  'lamp-blue': { src: 'Sapphire blue square signal light-2.png', box: [75, 75, 1103, 1103], exact: [64, 64] },
  'lamp-off': { src: 'Powerless frosted white board-game fixture.png', box: [75, 75, 1103, 1103], exact: [64, 64] },

  // --- Room dressing, from Nathan's room art sheets (cream, burnt orange, brushed steel) -----
  // Not cut: the tube light, porthole, vent and cracked panel on sheet 9, and the poster on
  // sheet 6.  They are drawn face-on, and anything on a wall needs top-down art (Nathan,
  // 2026-12-06).  Add them back here when the top-down versions arrive.
  'column': { ...sheet(9, 0, 2), fit: [200, 200] },
  'exit-hatch': { ...sheet(9, 2, 2), fit: [200, 200] },
  'lockers': { ...sheet(5, 2, 2), fit: [440, 440] },
  'console': { ...sheet(5, 0, 1), fit: [300, 300] },
  'cargo-case': { ...sheet(5, 1, 1), fit: [200, 200] },
  'tape-library': { ...sheet(5, 1, 2), fit: [300, 300] },
  'crate-stack': { ...sheet(6, 2, 0), fit: [280, 280] },
  'canisters': { ...sheet(6, 0, 1), fit: [220, 220] },
  'generator': { ...sheet(6, 1, 2), fit: [280, 280] },
  'floor-arrows': { ...sheet(6, 0, 2), fit: [260, 260] },
  'tube-station': { ...sheet(3, 1, 0), fit: [240, 240] },
  'fallen-gear': { ...sheet(3, 2, 0), fit: [220, 220] },

  // --- The tiny rat: thirty frames, six columns by five rows ---------------------------------
  'rat-run': { src: 'SpaceCow-Rat-Run-30/rat-run-sheet.png', exact: [768, 330], format: 'png' },

  // --- The title screen: Nathan's poster, whole.  The logo sheet is built by logoSheet below. ---
  'title-poster': { src: 'Retro Space Heroes Against the Void.png' },

  // --- Head tokens (round) and card art (whole figure) ---------------------------------------
  // Center x measured on his nose and between his ears (1402), not on the sheet's figure.
  'head-ermess': head('hero_Gunnery_sgt_Ermess.png', 1402, 128, 200),
  'head-grey-punk': head('m_grey_punk_straight.png', 543, 215, 430),
  'head-grey-trooper': head('m_grey_trooper.png', 1205, 165, 330),
  'head-skeleton': head('m_skeleton.png', 1207, 152, 236),
  // Nathan's toaster drone is drawn top-down, so the token is the whole machine seen from above.
  'head-toaster-drone': head('Retro Space Toaster Drone.png', 640, 680, 1010),
  'card-ermess': { src: 'hero_Gunnery_sgt_Ermess.png', box: [100, 60, 790, 827], trim: true, fit: [560, 560] },
  'card-grey-punk': { src: 'm_grey_punk.png', trim: true, fit: [560, 560] },
  'card-grey-trooper': { src: 'm_grey_trooper.png', box: [0, 0, 800, 1086], trim: true, fit: [560, 560] },
  // The standing figure on the right of the sheet.
  'card-skeleton': { src: 'm_skeleton.png', box: [968, 0, 568, 1024], trim: true, fit: [560, 560] },
  'card-toaster-drone': { src: 'Retro Space Toaster Drone.png', trim: true, loose: true, fit: [560, 560] },

  // --- Gear card art -------------------------------------------------------------------------
  // The power fist is a close crop of Ermess's own fist from his action pose.
  'gear-power-fist': { src: 'hero_Gunnery_sgt_Ermess.png', box: [560, 80, 320, 330], trim: true, fit: [360, 360] },
  'gear-ray-pistol': { src: 'g_gun.png', box: [0, 0, 1060, 1024], trim: true, fit: [360, 360] },
  // The box starts in the empty gap between the canister and the piece to its left on the sheet.
  // That piece ends near x 1304 and the canister starts near x 1342.
  // PLACEHOLDER picture for the recharge test card (WO-002, step 1): the lightning orb.
  'gear-electrical-discharge': { src: 'g_various_2.png', box: [14, 828, 146, 164], trim: true, fit: [360, 360] },
  // PLACEHOLDER pictures for the two effect cards (WO-002, step 2): the hex shield and the emitter.
  'gear-personal-shield': { src: 'g_various_2.png', box: [1322, 210, 206, 226], trim: true, fit: [360, 360] },
  'gear-zeta-waves': { src: 'g_various_2.png', box: [892, 822, 148, 172], trim: true, fit: [360, 360] },
  // PLACEHOLDER picture for the door key (WO-002, step 3): the keypad remote.
  'gear-door-key': { src: 'g_various_2.png', box: [660, 668, 102, 128], trim: true, fit: [360, 360] },
  // PLACEHOLDER picture for the tool kit (WO-002, step 5): the green tool case.
  'gear-tool-kit': { src: 'g_various_2.png', box: [200, 672, 152, 124], trim: true, fit: [360, 360] },
  'gear-health-canister': { src: 'g_various.png', box: [1324, 610, 212, 414], trim: true, fit: [360, 360] },

  // --- Card backs ----------------------------------------------------------------------------
  // The back of an enemy card that has not been turned over yet: Nathan's `card-back-2.png`.
  // The file is black outside the card's rounded corners, so the corners are cut round here.
  'card-back-enemy': { src: 'card-back-2.png', fit: [388, 584], round: 0.055 },

  // --- Card fronts ---------------------------------------------------------------------------
  // Nathan's blank card front, cut to the card's edge at 600 by 832.  The places things sit
  // on it are measured in src/view/cards.ts.
  'card-front': { src: 'Blank Futuristic Industrial Frame.png', box: [44, 35, 997, 1376], exact: [600, 832] },
  // The shield badge by itself, cut along its rim out of his other template.  Nathan: "use the
  // blank card but cut out that shield and use it."  It sits on top of a card's picture.
  'card-shield': {
    src: 'Blank Sci-Fi  Card Template.png',
    box: [100, 712, 196, 200],
    keep: [
      [47, 12], [61, 12], [72, 19], [119, 19], [128, 12], [145, 12], [178, 46], [178, 61], [173, 70], [172, 119],
      [163, 139], [147, 159], [123, 177], [104, 189], [96, 191], [87, 187], [65, 172], [45, 155], [26, 131],
      [19, 113], [19, 70], [14, 61], [14, 46],
    ],
  },

  // --- Panels --------------------------------------------------------------------------------
  // Nathan's wide panel with a title bar, cut to its edge at full size.  The dossier sits on it.
  'panel-wide-title': { src: 'Armored Sci-Fi Parchment Interface with Title Bar.png', box: [9, 2, 1757, 875] },
  // His tall frame, cut to its edge at full size.  An opened gear or enemy card sits on it.
  'panel-tall': { src: 'Industrial Sci-Fi Parchment Frame.png', box: [6, 4, 1074, 1436] },
};

/** Finds the box that holds every pixel more opaque than the floor value. */
function alphaBox(data, width, height, floor = 24) {
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > floor) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) {
    throw new Error('Nothing but transparent pixels in the crop box');
  }
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

/**
 * Looks for a stray bit of a neighboring picture inside a crop: a separate island of opaque
 * pixels that is tiny beside the main one.  Returns a note about it, or null when the crop is
 * clean.  Two islands of like size, such as the two floor arrows, are one picture and pass.
 */
function strayIsland(data, width, height, floor = 24) {
  const seen = new Uint8Array(width * height);
  const islands = [];
  const stack = [];
  for (let start = 0; start < width * height; start += 1) {
    if (seen[start] || data[start * 4 + 3] <= floor) continue;
    let size = 0;
    seen[start] = 1;
    stack.push(start);
    while (stack.length > 0) {
      const at = stack.pop();
      size += 1;
      const x = at % width;
      const y = (at - x) / width;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const next = ny * width + nx;
          if (!seen[next] && data[next * 4 + 3] > floor) {
            seen[next] = 1;
            stack.push(next);
          }
        }
      }
    }
    islands.push({ size, x: start % width, y: Math.floor(start / width) });
  }
  islands.sort((a, b) => b.size - a.size);
  const stray = islands.slice(1).find((island) => island.size >= 12 && island.size < islands[0].size * 0.05);
  return stray ? `a stray island of ${stray.size} px near ${stray.x},${stray.y} of the crop` : null;
}

async function cut(name, piece) {
  const file = path.join(SOURCE, piece.src);
  let image = sharp(file).ensureAlpha();
  if (piece.box) {
    const [left, top, width, height] = piece.box;
    image = image.extract({ left, top, width, height });
  }
  if (piece.trim) {
    const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
    // A trimmed piece is one picture.  A sliver of the next picture on the sheet means the
    // crop box is too wide, so stop here and say so.  `loose: true` lets a piece keep its bits.
    const stray = piece.loose ? null : strayIsland(data, info.width, info.height);
    if (stray) {
      throw new Error(`slice-art: "${name}" has ${stray}.  Tighten its box, or mark it loose.`);
    }
    const box = alphaBox(data, info.width, info.height);
    image = sharp(data, { raw: info }).extract(box);
  }
  if (piece.keep) {
    // Keep what is inside the polygon and make the rest transparent.
    const [, , width, height] = piece.box;
    const points = piece.keep.map(([x, y]) => `${x},${y}`).join(' ');
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><polygon points="${points}" fill="#fff"/></svg>`,
    );
    image = sharp(await image.png().toBuffer()).composite([{ input: mask, blend: 'dest-in' }]);
  }
  if (piece.exact) {
    const [width, height] = piece.exact;
    image = sharp(await image.png().toBuffer()).resize(width, height, { fit: 'fill' });
  } else if (piece.fit) {
    const [width, height] = piece.fit;
    image = sharp(await image.png().toBuffer()).resize(width, height, { fit: 'inside', withoutEnlargement: true });
  }
  if (piece.circle) {
    const [side] = piece.exact;
    const half = side / 2;
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}"><circle cx="${half}" cy="${half}" r="${half - 1}" fill="#fff"/></svg>`,
    );
    image = sharp(await image.png().toBuffer()).composite([{ input: mask, blend: 'dest-in' }]);
  }
  if (piece.round) {
    // Round the corners like a playing card.  The radius is a share of the width.
    const buffer = await image.png().toBuffer();
    const { width, height } = await sharp(buffer).metadata();
    const r = Math.round(width * piece.round);
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" rx="${r}" ry="${r}" fill="#fff"/></svg>`,
    );
    image = sharp(buffer).composite([{ input: mask, blend: 'dest-in' }]);
  }
  const format = piece.format ?? 'webp';
  const target = path.join(OUT, `${name}.${format}`);
  if (format === 'png') {
    await image.png({ compressionLevel: 9 }).toFile(target);
  } else {
    await image.webp({ quality: 88, alphaQuality: 92 }).toFile(target);
  }
}

/*
 * The title logo: Nathan's two fifteen-frame sets (a scan and a twinkle), on one sheet.
 * Frames 01 and 15 of both sets are the same resting logo, so the sheet holds it once:
 * cell 0 is the resting logo, cells 1 to 13 are Scan-02 to Scan-14, and cells 14 to 26 are
 * Twinkle-02 to Twinkle-14.  The numbers are repeated in LOGO_FRAME in src/view/art.ts.
 * Five cells across keeps the sheet under 4096 px wide, for older graphics cards.
 */
const LOGO = { w: 816, h: 272, cols: 5 };
async function logoSheet() {
  const two = (n) => String(n).padStart(2, '0');
  const files = ['Scan/Scan-01.png'];
  for (let n = 2; n <= 14; n++) files.push(`Scan/Scan-${two(n)}.png`);
  for (let n = 2; n <= 14; n++) files.push(`Twinkle/Twinkle-${two(n)}.png`);
  const cells = await Promise.all(
    files.map((file) =>
      sharp(path.join(SOURCE, 'SpaceCow-Logo-Frames', file))
        .ensureAlpha()
        .resize(LOGO.w, LOGO.h, { fit: 'fill' })
        .png()
        .toBuffer(),
    ),
  );
  const rows = Math.ceil(cells.length / LOGO.cols);
  await sharp({
    create: { width: LOGO.w * LOGO.cols, height: LOGO.h * rows, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite(cells.map((input, i) => ({ input, left: (i % LOGO.cols) * LOGO.w, top: Math.floor(i / LOGO.cols) * LOGO.h })))
    .webp({ quality: 90, alphaQuality: 95 })
    .toFile(path.join(OUT, 'title-logo.webp'));
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const names = Object.keys(PIECES);
await Promise.all(names.map((name) => cut(name, PIECES[name])));
await logoSheet();
console.log(`slice-art: cut ${names.length} pieces from art/source into src/generated`);
