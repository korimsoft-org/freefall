import {givenTheme} from '../../app/src/test/fixtures/fixtures';
import {GAME_LAYOUT} from '../../app/src/test/fixtures/layout';
import {createSprites} from '../../app/src/renderer/sprites';
import {spritePage} from './sprite-page';
import type {SpritePage} from './sprite-request';

describe('spritePage', () => {
  const page: SpritePage = spritePage(givenTheme(), GAME_LAYOUT.board);

  it('names every sprite of createSprites', () => {
    expect(page.names()).toEqual(
      Object.keys(createSprites(givenTheme(), GAME_LAYOUT.board)),
    );
  });

  it('draws a sprite as a PNG', () => {
    expect(
      page.pngDataUrl({name: 'glassPlatform', text: '', scale: undefined}),
    ).toMatch(/^data:image\/png;base64,/);
  });

  it('refuses a name that is no sprite', () => {
    expect(() =>
      page.pngDataUrl({name: 'toString', text: '', scale: undefined}),
    ).toThrow('No sprite is named toString');
  });
});
