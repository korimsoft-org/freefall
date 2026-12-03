import gameConfigJson from '../../app/resources/config/game-config.json';
import scenarioChanges from '../scenarios.json';
import type { GameConfig } from '../../app/src/game-config/game-config';

export type Scenario = {
    name: string,
    config: GameConfig,
};

// So many lives that no benchmark run ends the game.
const ENDLESS_LIVES: GameConfig['lives'] = { start: 1e6, max: 1e6 };

export const SCENARIOS: Scenario[] = Object.entries(scenarioChanges).map(([name, changes]) => ({
    name,
    config: { ...gameConfigJson, ...changes, lives: ENDLESS_LIVES },
}));
