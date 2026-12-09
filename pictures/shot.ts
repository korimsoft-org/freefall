import {execFileSync} from 'node:child_process';
import {mkdirSync, readdirSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import type {PreviewServer} from 'vite';
import {withConfigSettings} from './config-settings.ts';
import {runCommand} from './command.ts';
import {
  buildFolder,
  buildGame,
  readGameConfig,
  serveBuild,
} from './game-build.ts';
import {ownPictureFiles} from './picture-files.ts';
import {parseShotOptions, type ShotOptions} from './shot-options.ts';
import {takePictures} from './take-pictures.ts';
import {picturesFolder} from './topic.ts';

function clearOwnPictures(folder: string, name: string): void {
  mkdirSync(folder, {recursive: true});
  for (const file of ownPictureFiles(readdirSync(folder), name)) {
    rmSync(join(folder, file));
  }
}

function showPreview(outDir: string, name: string): void {
  process.stdout.write(
    execFileSync('gibbonbox-preview', [outDir, name], {encoding: 'utf8'}),
  );
}

await runCommand(async () => {
  const options: ShotOptions = parseShotOptions(process.argv.slice(2));
  withConfigSettings(readGameConfig(), options.settings);
  const outDir: string = buildFolder(options.preview);
  await buildGame(options.settings, outDir);
  const server: PreviewServer = await serveBuild(outDir);
  const folder: string = picturesFolder(options.topic);
  try {
    clearOwnPictures(folder, options.name);
    const url: string = server.resolvedUrls?.local[0] ?? '';
    const saved: string[] = await takePictures(url, options, folder);
    process.stdout.write(saved.map(path => `${path}\n`).join(''));
  } finally {
    await server.close();
  }
  if (options.preview !== undefined) {
    showPreview(outDir, options.preview);
  }
});
