import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {loadAppIconFiles} from './app-icon-files.ts';
import {iconPng} from './png.ts';

const {folder, files} = await loadAppIconFiles();
mkdirSync(folder, {recursive: true});
const write = (name: string, contents: string | Buffer): void => {
  const file: string = join(folder, name);
  writeFileSync(file, contents);
  console.log(`Wrote ${file}`);
};
for (const {name, text} of files.texts) {
  write(name, text);
}
for (const {name, pixels, size} of files.pngs) {
  write(name, iconPng(pixels, size));
}
