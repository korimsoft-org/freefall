import {readFileSync} from 'node:fs';
import {build, preview, type PreviewServer} from 'vite';
import baseConfig from '../vite.config.ts';
import {
  gameConfigPlugin,
  type GameConfigJson,
} from '../browser-game/game-config-plugin.ts';
import {withConfigSettings, type ConfigSetting} from './config-settings.ts';

const GAME_CONFIG_URL: URL = new URL(
  '../app/resources/config/game-config.json',
  import.meta.url,
);

export function readGameConfig(): GameConfigJson {
  return JSON.parse(readFileSync(GAME_CONFIG_URL, 'utf8'));
}

export function buildFolder(preview: string | undefined): string {
  const folder: string = preview === undefined ? 'shot' : `preview/${preview}`;
  return new URL(`.dist/${folder}`, import.meta.url).pathname;
}

export async function buildGame(
  settings: ConfigSetting[],
  outDir: string,
): Promise<void> {
  await build({
    ...baseConfig,
    configFile: false,
    plugins: [
      ...(baseConfig.plugins ?? []),
      gameConfigPlugin(config => withConfigSettings(config, settings)),
    ],
    build: {...baseConfig.build, outDir},
    logLevel: 'warn',
  });
}

export async function serveBuild(outDir: string): Promise<PreviewServer> {
  return preview({
    ...baseConfig,
    configFile: false,
    build: {...baseConfig.build, outDir},
    preview: {host: '127.0.0.1', port: 0, strictPort: false},
    logLevel: 'warn',
  });
}
