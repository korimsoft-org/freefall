import {themeCssColors} from './theme-css';

describe('themeCssColors', () => {
  it('gives the value of --color-<name>, following var() through other variables', () => {
    const color = themeCssColors(`:root {
      --palette-ink: #05051c;
      --color-outline: var(--color-shade);
      --color-shade: var(--palette-ink);
    }`);

    expect(color('outline')).toBe('#05051c');
  });

  it('trims the space around a value and keeps a value that holds commas and brackets', () => {
    const color = themeCssColors(
      ':root { --color-glass:   rgba(168, 220, 255, 0.3)  ; }',
    );

    expect(color('glass')).toBe('rgba(168, 220, 255, 0.3)');
  });

  it('skips the comments', () => {
    const color = themeCssColors(`:root {
      /* --color-ball: #ff0000; */
      --color-ball: #00ff00;
    }`);

    expect(color('ball')).toBe('#00ff00');
  });

  it('throws for a colour the stylesheet does not define, also one named by var()', () => {
    const color = themeCssColors(':root { --color-a: var(--palette-gone); }');

    expect(() => color('missing')).toThrow('--color-missing');
    expect(() => color('a')).toThrow('--palette-gone');
  });
});
