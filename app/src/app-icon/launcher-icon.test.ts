import type {PixelGrid} from '../pixel-art/pixel-art';
import {givenAppIconColors} from '../test/fixtures/app-icon';
import {LAUNCHER_ICON_SIZE, launcherIconPixels} from './launcher-icon';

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
    const picture: PixelGrid = launcherIconPixels(givenAppIconColors());

    expect(picture).toHaveLength(LAUNCHER_ICON_SIZE);
    expect(picture.flat().filter(color => color === null)).toEqual([]);
    expect(picture.every(row => row.length === LAUNCHER_ICON_SIZE)).toBe(true);
  });

  it('draws the letter, the ball and the platform, and outside the safe circle only the background and the stars', () => {
    const colors = givenAppIconColors();
    const {backgroundBands, star, ball, platform} = colors.theme;

    const picture: PixelGrid = launcherIconPixels(colors);

    const drawn = new Set(picture.flat());
    for (const color of [
      ...colors.letter.bands,
      ball.highlight,
      platform.glint,
    ]) {
      expect(drawn).toContain(color);
    }
    const background = new Set<string | null>([
      ...backgroundBands,
      star.far,
      star.near,
      star.bright,
      star.glow,
    ]);
    expect(
      [...colorsOutsideTheSafeZone(picture)].filter(c => !background.has(c)),
    ).toEqual([]);
  });
});
