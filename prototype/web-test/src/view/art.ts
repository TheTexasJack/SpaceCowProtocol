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

export function preloadArt(scene: Phaser.Scene): void {
  for (const [name, url] of Object.entries(ART)) {
    if (name === 'rat-run') {
      scene.load.spritesheet(name, url, { frameWidth: RAT_FRAME.w, frameHeight: RAT_FRAME.h });
    } else {
      scene.load.image(name, url);
    }
  }
}
