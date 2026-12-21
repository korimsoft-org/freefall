import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {describe, it} from 'node:test';
import {loadAppIconFiles} from './app-icon-files.ts';
import {iconPng} from './png.ts';
import {pixelsOfPng} from './png-pixels.ts';

const {folder, files} = await loadAppIconFiles();
const HINT = 'run pnpm generate-icons after changing the icons or theme.css';

describe('the icon files', () => {
  for (const {name, text} of files.texts) {
    it(`make ${name} as it is committed (${HINT})`, () => {
      assert.equal(readFileSync(join(folder, name), 'utf8'), text);
    });
  }

  // PNG encoders may compress the same pixels differently, so the images are compared by their pixels.
  for (const {name, pixels, size} of files.pngs) {
    it(`make the pixels of ${name} as it is committed (${HINT})`, async () => {
      const committed: string[][] = await pixelsOfPng(
        readFileSync(join(folder, name)),
      );
      const generated: string[][] = await pixelsOfPng(iconPng(pixels, size));
      // A diff of every pixel would be thousands of lines.
      assert.ok(isDeepStrictEqual(committed, generated), `${name} differs`);
    });
  }
});
