import type { Config } from 'jest';
import config from './jest.config.ts';

const benchConfig: Config = {
    ...config,
    roots: ['<rootDir>/bench'],
    testMatch: ['**/*.bench.ts'],
    testTimeout: 600000,
};

export default benchConfig;
