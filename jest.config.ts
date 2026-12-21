import type {Config} from 'jest';

const swc = (syntax: 'typescript' | 'ecmascript'): [string, object] => [
  '@swc/jest',
  {jsc: {parser: {syntax}, target: 'es2022'}, module: {type: 'commonjs'}},
];

const config: Config = {
  testEnvironment: '<rootDir>/jest-environment.ts',
  roots: ['<rootDir>/app/src'],
  globals: {
    __FREEFALL_GIT__: {tag: null, branch: 'test-branch', baseTag: 'v1'},
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/app/src/test/style-stub.ts',
    '\\.svg$': '<rootDir>/app/src/test/image-stub.ts',
    '^virtual:third-party-notices$':
      '<rootDir>/app/src/test/third-party-notices-stub.ts',
  },
  // SWC compiles the code and the tests to CommonJS. It only removes the types: `pnpm typecheck` checks them.
  transform: {
    '^.+\\.ts$': swc('typescript'),
    // lit-html and korimath are published only as ES modules, which Jest cannot load without turning them into CommonJS.
    '^.+\\.js$': swc('ecmascript'),
    '^.+\\.wav$': '<rootDir>/jest-file-name-transform.ts',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!\\.pnpm/(lit-html|korimsoft-korimath)@|(lit-html|korimsoft-korimath)/)',
  ],
};

export default config;
