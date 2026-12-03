import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import baseConfig from '../../vite.config.js';

const GAME_CONFIG_FILE = 'resources/config/game-config.json';

const scenarioName = process.env.FREEFALL_BENCH_SCENARIO;
const scenarioChanges = JSON.parse(readFileSync(new URL('../scenarios.json', import.meta.url), 'utf8'))[scenarioName];
if (!scenarioChanges) {
    throw new Error(`Unknown benchmark scenario "${scenarioName}"`);
}

// The game is built with its own config file, changed only where the scenario says.
const scenarioConfig = {
    name: 'freefall-bench-scenario',
    enforce: 'pre',
    load(id) {
        if (!id.endsWith(GAME_CONFIG_FILE)) {
            return null;
        }
        const gameConfig = JSON.parse(readFileSync(id, 'utf8'));
        return JSON.stringify({ ...gameConfig, ...scenarioChanges });
    },
};

export default {
    ...baseConfig,
    plugins: [...(baseConfig.plugins ?? []), scenarioConfig],
    build: { ...baseConfig.build, outDir: resolve(`bench/.dist/${scenarioName}`) },
    logLevel: 'warn',
};
