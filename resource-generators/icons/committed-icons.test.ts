import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, it} from 'node:test';
import {isDeepStrictEqual} from 'node:util';
import type * as IconFilesModule from './icon-files.ts';
import {importThroughVite} from './import-through-vite.ts';
import {iconPng} from './png.ts';
import {pixelsOfPng} from './png-pixels.ts';

const {ICON_FOLDER, THEME_CSS, iconFiles} = await importThroughVite<
  typeof IconFilesModule
>(new URL('./icon-files.ts', import.meta.url));
const {texts, pngs} = iconFiles(readFileSync(THEME_CSS, 'utf8'));
const HINT = 'run pnpm generate-icons after changing the icons or theme.css';

describe('the committed icon files', () => {
  for (const {name, text} of texts) {
    it(`hold ${name} as the code makes it (${HINT})`, () => {
      assert.equal(readFileSync(join(ICON_FOLDER, name), 'utf8'), text);
    });
  }

  // PNG encoders may compress the same pixels differently, so the images are compared by their pixels.
  for (const {name, pixels, size} of pngs) {
    it(`hold the pixels of ${name} as the code draws them (${HINT})`, async () => {
      const committed: string[][] = await pixelsOfPng(
        readFileSync(join(ICON_FOLDER, name)),
      );
      const generated: string[][] = await pixelsOfPng(iconPng(pixels, size));
      // A diff of every pixel would be thousands of lines.
      assert.ok(isDeepStrictEqual(committed, generated), `${name} differs`);
    });
  }
});
