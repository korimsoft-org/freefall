import {readFileSync} from 'node:fs';
import type {Plugin} from 'vite';

export type GameConfigJson = Record<string, unknown>;
export type GameConfigChange = (config: GameConfigJson) => GameConfigJson;

const GAME_CONFIG_FILE = 'resources/config/game-config.json';

// The game is built from its own config file, changed only at load, so the file itself stays as it is.
export function gameConfigPlugin(change: GameConfigChange): Plugin {
  return {
    name: 'freefall-game-config',
    enforce: 'pre',
    load(id: string): string | null {
      if (!id.endsWith(GAME_CONFIG_FILE)) {
        return null;
      }
      return JSON.stringify(change(JSON.parse(readFileSync(id, 'utf8'))));
    },
  };
}
