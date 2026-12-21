import type {PixelGrid} from '../pixel-art/pixel-art';
import {givenAppIconColors} from '../test/fixtures/app-icon';
import {FAVICON_SIZE, faviconPixels} from './favicon';

describe('faviconPixels', () => {
  it('fills the whole square and draws the ball, its ghosts and the platform', () => {
    const colors = givenAppIconColors();

    const picture: PixelGrid = faviconPixels(colors);

    expect(picture).toHaveLength(FAVICON_SIZE);
    expect(picture.every(row => row.length === FAVICON_SIZE)).toBe(true);
    const drawn = new Set(picture.flat());
    expect(drawn).not.toContain(null);
    for (const color of [
      ...colors.ghosts,
      colors.theme.ball.highlight,
      colors.theme.platform.glint,
    ]) {
      expect(drawn).toContain(color);
    }
  });
});
