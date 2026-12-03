import config from './jest.config.js';

export default {
    ...config,
    roots: ['<rootDir>/bench'],
    testMatch: ['**/*.bench.ts'],
    testTimeout: 600000,
};
