import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin, UserConfig } from 'vite';
import baseConfig from '../../vite.config.ts';
import { readScenarios, type ScenarioChanges } from '../scenarios.ts';

const GAME_CONFIG_FILE = 'resources/config/game-config.json';

const scenarioName: string = process.env.FREEFALL_BENCH_SCENARIO ?? '';
const scenarioChanges: ScenarioChanges | undefined = readScenarios()[scenarioName];
if (!scenarioChanges) {
    throw new Error(`Unknown benchmark scenario "${scenarioName}"`);
}

// The game is built with its own config file, changed only where the scenario says.
const scenarioConfig: Plugin = {
    name: 'freefall-bench-scenario',
    enforce: 'pre',
    load(id) {
        if (!id.endsWith(GAME_CONFIG_FILE)) {
            return null;
        }
        const gameConfig: Record<string, unknown> = JSON.parse(readFileSync(id, 'utf8'));
        return JSON.stringify({ ...gameConfig, ...scenarioChanges });
    },
};

const benchConfig: UserConfig = {
    ...baseConfig,
    plugins: [...(baseConfig.plugins ?? []), scenarioConfig],
    build: { ...baseConfig.build, outDir: resolve(`bench/.dist/${scenarioName}`) },
    logLevel: 'warn',
};

export default benchConfig;
