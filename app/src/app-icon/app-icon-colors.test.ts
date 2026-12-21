import {appIconColors, LETTER_BAND_COUNT} from './app-icon-colors';

describe('appIconColors', () => {
  it('reads the icon colours by their names, and the game colours like the theme', () => {
    const colors = appIconColors(name => `<${name}>`);

    expect(colors.outline).toBe('<app-icon-outline>');
    expect(colors.ghosts).toEqual([
      '<app-icon-ghost-far>',
      '<app-icon-ghost-near>',
    ]);
    expect(colors.letter).toEqual({
      bands: Array.from(
        {length: LETTER_BAND_COUNT},
        (_, i) => `<app-icon-letter-band-${i}>`,
      ),
      outline: '<app-icon-letter-outline>',
      shadow: '<app-icon-letter-shadow>',
    });
    expect(colors.theme.ball.highlight).toBe('<ball-highlight>');
  });
});
