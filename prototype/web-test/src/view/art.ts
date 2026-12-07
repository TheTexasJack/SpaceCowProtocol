import * as Phaser from 'phaser';

/*
 * Every picture the slicer wrote into src/generated/, by name.
 * The files are made by tools/slice-art.mjs from art/source/ at the repository root.
 */
const files = import.meta.glob('../generated/*.{webp,png}', { eager: true, import: 'default' }) as Record<string, string>;

export const ART: Record<string, string> = {};
for (const [file, url] of Object.entries(files)) {
  const name = (file.split('/').pop() as string).replace(/\.(webp|png)$/, '');
  ART[name] = url;
}

/** The rat sheet holds thirty frames, six across and five down. */
export const RAT_FRAME = { w: 128, h: 66, count: 30 };

/**
 * The title logo sheet, built by logoSheet in tools/slice-art.mjs.  Cell 0 is the resting logo,
 * the scan is cells 1 to 13, and the twinkle is cells 14 to 26.
 */
export const LOGO_FRAME = { w: 816, h: 272, rest: 0, scan: [1, 13], twinkle: [14, 26] } as const;

export function preloadArt(scene: Phaser.Scene): void {
  for (const [name, url] of Object.entries(ART)) {
    if (scene.textures.exists(name)) {
      // The title screen has already loaded it.
      continue;
    }
    if (name === 'title-logo') {
      scene.load.spritesheet(name, url, { frameWidth: LOGO_FRAME.w, frameHeight: LOGO_FRAME.h });
    } else if (name === 'rat-run') {
      scene.load.spritesheet(name, url, { frameWidth: RAT_FRAME.w, frameHeight: RAT_FRAME.h });
    } else {
      scene.load.image(name, url);
    }
  }
}
