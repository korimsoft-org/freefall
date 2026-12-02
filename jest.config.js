export default {
    testEnvironment: '<rootDir>/jest-environment.js',
    roots: ['<rootDir>/app/src'],
    globals: { __FREEFALL_GIT__: { tag: null, branch: 'test-branch', baseTag: 'v1' } },
    moduleNameMapper: {
        '\\.css$': '<rootDir>/app/src/test/style-stub.cjs',
        '\\.svg$': '<rootDir>/app/src/test/image-stub.cjs',
    },
    transform: {
        '^.+\\.ts$': 'ts-jest',
        // lit-html is published only as ES modules, which Jest cannot load without turning them into CommonJS.
        '^.+\\.js$': ['ts-jest', { tsconfig: { allowJs: true } }],
    },
    transformIgnorePatterns: ['/node_modules/(?!\\.pnpm/lit-html@|lit-html/)'],
};
