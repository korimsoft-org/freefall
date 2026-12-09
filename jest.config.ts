import type {Config} from 'jest';

export const appTests: Config = {
  displayName: 'app',
  testEnvironment: '<rootDir>/jest-environment.ts',
  roots: ['<rootDir>/app/src', '<rootDir>/pictures/sprite-page'],
  globals: {
    __FREEFALL_GIT__: {tag: null, branch: 'test-branch', baseTag: 'v1'},
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/app/src/test/style-stub.ts',
    '\\.svg$': '<rootDir>/app/src/test/image-stub.ts',
    '^virtual:third-party-notices$':
      '<rootDir>/app/src/test/third-party-notices-stub.ts',
  },
  transform: {
    '^.+\\.ts$': 'ts-jest',
    // lit-html is published only as ES modules, which Jest cannot load without turning them into CommonJS.
    '^.+\\.js$': ['ts-jest', {tsconfig: {allowJs: true}}],
    '^.+\\.wav$': '<rootDir>/jest-file-name-transform.ts',
  },
  transformIgnorePatterns: ['/node_modules/(?!\\.pnpm/lit-html@|lit-html/)'],
};

// The scripts Node runs name the files they import with their .ts ending, which only tsconfig.node.json allows.
const scriptTests: Config = {
  displayName: 'scripts',
  testEnvironment: 'node',
  roots: ['<rootDir>/pictures', '<rootDir>/browser-game'],
  testPathIgnorePatterns: ['/node_modules/', '/pictures/sprite-page/'],
  transform: {
    '^.+\\.ts$': ['ts-jest', {tsconfig: '<rootDir>/tsconfig.node.json'}],
  },
};

const config: Config = {projects: [appTests, scriptTests]};

export default config;
