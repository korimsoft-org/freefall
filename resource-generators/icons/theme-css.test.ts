import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {themeCssColors} from './theme-css.ts';

describe('themeCssColors', () => {
  it('gives the value of --color-<name>, following var() through other variables', () => {
    const color = themeCssColors(`:root {
      --palette-ink: #05051c;
      --color-outline: var(--color-shade);
      --color-shade: var(--palette-ink);
    }`);

    assert.equal(color('outline'), '#05051c');
  });

  it('trims the space around a value and keeps a value that holds commas and brackets', () => {
    const color = themeCssColors(
      ':root { --color-glass:   rgba(168, 220, 255, 0.3)  ; }',
    );

    assert.equal(color('glass'), 'rgba(168, 220, 255, 0.3)');
  });

  it('skips the comments', () => {
    const color = themeCssColors(`:root {
      /* --color-ball: #ff0000; */
      --color-ball: #00ff00;
    }`);

    assert.equal(color('ball'), '#00ff00');
  });

  it('throws for a colour the stylesheet does not define, also one named by var()', () => {
    const color = themeCssColors(':root { --color-a: var(--palette-gone); }');

    assert.throws(() => color('missing'), {message: /--color-missing/});
    assert.throws(() => color('a'), {message: /--palette-gone/});
  });
});
