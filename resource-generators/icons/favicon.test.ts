import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import type * as FaviconModule from './favicon.ts';
import {importThroughVite} from './import-through-vite.ts';
import {givenIconColors} from './test-colors.ts';

const {FAVICON_SIZE, faviconPixels} = await importThroughVite<
  typeof FaviconModule
>(new URL('./favicon.ts', import.meta.url));

describe('faviconPixels', () => {
  it('fills the whole square and draws the ball, its ghosts and the platform', () => {
    const colors = givenIconColors();

    const picture: PixelGrid = faviconPixels(colors);

    assert.equal(picture.length, FAVICON_SIZE);
    assert.ok(picture.every(row => row.length === FAVICON_SIZE));
    const drawn = new Set(picture.flat());
    assert.ok(!drawn.has(null));
    for (const color of [
      ...colors.ghosts,
      colors.theme.ball.highlight,
      colors.theme.platform.glint,
    ]) {
      assert.ok(drawn.has(color), `${color} is drawn`);
    }
  });
});
