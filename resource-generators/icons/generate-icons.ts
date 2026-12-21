import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import type * as IconFilesModule from './icon-files.ts';
import {importThroughVite} from './import-through-vite.ts';
import {iconPng} from './png.ts';

const {ICON_FOLDER, THEME_CSS, iconFiles} = await importThroughVite<
  typeof IconFilesModule
>(new URL('./icon-files.ts', import.meta.url));

const {texts, pngs} = iconFiles(readFileSync(THEME_CSS, 'utf8'));
mkdirSync(ICON_FOLDER, {recursive: true});
const write = (name: string, contents: string | Buffer): void => {
  const file: string = join(ICON_FOLDER, name);
  writeFileSync(file, contents);
  console.log(`Wrote ${file}`);
};
for (const {name, text} of texts) {
  write(name, text);
}
for (const {name, pixels, size} of pngs) {
  write(name, iconPng(pixels, size));
}
