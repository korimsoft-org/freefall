import type {Config} from 'jest';
import {appTests} from './jest.config.ts';

const benchConfig: Config = {
  ...appTests,
  roots: ['<rootDir>/bench'],
  testMatch: ['**/*.bench.ts'],
  testTimeout: 600000,
};

export default benchConfig;
