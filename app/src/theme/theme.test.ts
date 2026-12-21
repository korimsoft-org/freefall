import {readTheme, themeFrom} from './theme';
import {givenTheme} from '../test/fixtures/fixtures';

afterEach(() => {
  document.documentElement.removeAttribute('style');
});

describe('readTheme', () => {
  it('reads the colours that the stylesheet defines on the root', () => {
    const theme = givenTheme();

    expect(readTheme()).toEqual(theme);
  });

  it('trims the space around each value', () => {
    givenTheme();
    document.documentElement.style.setProperty(
      '--color-star-far',
      '  #123456 ',
    );

    expect(readTheme().star.far).toBe('#123456');
  });
});

describe('themeFrom', () => {
  it('builds the theme from the colours the lookup gives for their names', () => {
    const theme = themeFrom(name => `<${name}>`);

    expect(theme.ball.rimDark).toBe('<ball-rim-dark>');
    expect(theme.backgroundBands[0]).toBe('<background-band-0>');
  });
});
