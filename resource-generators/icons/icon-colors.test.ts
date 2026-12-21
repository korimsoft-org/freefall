import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {iconColors, LETTER_BAND_COUNT} from './icon-colors.ts';

describe('iconColors', () => {
  it('reads the icon colours by their names, and the game colours like the theme', () => {
    const colors = iconColors(name => `<${name}>`);

    assert.equal(colors.outline, '<app-icon-outline>');
    assert.deepEqual(colors.ghosts, [
      '<app-icon-ghost-far>',
      '<app-icon-ghost-near>',
    ]);
    assert.deepEqual(colors.letter, {
      bands: Array.from(
        {length: LETTER_BAND_COUNT},
        (_, i) => `<app-icon-letter-band-${i}>`,
      ),
      outline: '<app-icon-letter-outline>',
      shadow: '<app-icon-letter-shadow>',
    });
    assert.equal(colors.theme.ball.highlight, '<ball-highlight>');
  });
});
