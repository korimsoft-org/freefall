import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import type * as LauncherIconModule from './launcher-icon.ts';
import {importThroughVite} from './import-through-vite.ts';
import {givenIconColors} from './test-colors.ts';

const {LAUNCHER_ICON_SIZE, launcherIconPixels} = await importThroughVite<
  typeof LauncherIconModule
>(new URL('./launcher-icon.ts', import.meta.url));

// What a launcher keeps of a maskable icon whatever shape it cuts: the circle of 80 % of its width.
const SAFE_ZONE_RADIUS_SHARE = 0.4;

function colorsOutsideTheSafeZone(picture: PixelGrid): Set<string | null> {
  const centre: number = LAUNCHER_ICON_SIZE / 2;
  const radius: number = LAUNCHER_ICON_SIZE * SAFE_ZONE_RADIUS_SHARE;
  return new Set(
    picture.flatMap((row, y) =>
      row.filter(
        (_, x) => Math.hypot(x + 0.5 - centre, y + 0.5 - centre) > radius,
      ),
    ),
  );
}

describe('launcherIconPixels', () => {
  it('fills the whole square', () => {
    const picture: PixelGrid = launcherIconPixels(givenIconColors());

    assert.equal(picture.length, LAUNCHER_ICON_SIZE);
    assert.ok(picture.every(row => row.length === LAUNCHER_ICON_SIZE));
    assert.ok(!picture.flat().includes(null));
  });

  it('draws the letter, the ball and the platform, and outside the safe circle only the background and the stars', () => {
    const colors = givenIconColors();
    const {backgroundBands, star, ball, platform} = colors.theme;

    const picture: PixelGrid = launcherIconPixels(colors);

    const drawn = new Set(picture.flat());
    for (const color of [
      ...colors.letter.bands,
      ball.highlight,
      platform.glint,
    ]) {
      assert.ok(drawn.has(color), `${color} is drawn`);
    }
    const background = new Set<string | null>([
      ...backgroundBands,
      star.far,
      star.near,
      star.bright,
      star.glow,
    ]);
    assert.deepEqual(
      [...colorsOutsideTheSafeZone(picture)].filter(c => !background.has(c)),
      [],
    );
  });
});
