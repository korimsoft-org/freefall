import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {gameConfigPlugin, type GameConfigJson} from './game-config-plugin.ts';

type Load = (id: string) => string | null;

let folder: string;
let configFile: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'game-config-plugin-'));
  const configFolder: string = join(folder, 'resources', 'config');
  mkdirSync(configFolder, {recursive: true});
  configFile = join(configFolder, 'game-config.json');
  writeFileSync(configFile, JSON.stringify({lives: {start: 3, max: 5}}));
});

afterEach(() => {
  rmSync(folder, {recursive: true});
});

function loadOf(change: (config: GameConfigJson) => GameConfigJson): Load {
  return gameConfigPlugin(change).load as Load;
}

describe('gameConfigPlugin', () => {
  it('loads the game config file as the change makes it', () => {
    const load: Load = loadOf(config => ({...config, lives: {start: 1}}));
    expect(JSON.parse(load(configFile) ?? '')).toEqual({lives: {start: 1}});
  });

  it('hands the change the config as the file has it', () => {
    const seen: GameConfigJson[] = [];
    const load: Load = loadOf(config => {
      seen.push(config);
      return config;
    });
    load(configFile);
    expect(seen).toEqual([{lives: {start: 3, max: 5}}]);
  });

  it('leaves every other file to Vite', () => {
    const load: Load = loadOf(config => config);
    expect(load(join(folder, 'other.json'))).toBeNull();
  });
});
