import {readFileSync} from 'node:fs';
import {runnerImport} from 'vite';
import type * as AppIconFilesModule from '../app/src/app-icon/app-icon-files.ts';
import type {AppIconFiles} from '../app/src/app-icon/app-icon-files.ts';

export type FolderAndFiles = {
  folder: string;
  files: AppIconFiles;
};

// Vite loads the icons' code, which imports the game's sprites the way the game does: without file endings, which Node cannot follow.
export async function loadAppIconFiles(): Promise<FolderAndFiles> {
  const {module} = await runnerImport<typeof AppIconFilesModule>(
    './app/src/app-icon/app-icon-files.ts',
    {configFile: false, logLevel: 'error'},
  );
  return {
    folder: module.APP_ICON_FOLDER,
    files: module.appIconFiles(readFileSync(module.THEME_CSS, 'utf8')),
  };
}
