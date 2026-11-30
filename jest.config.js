export default {
    testEnvironment: '<rootDir>/jest-environment.js',
    roots: ['<rootDir>/app/src'],
    moduleNameMapper: {
        '\\.css$': '<rootDir>/jest-style-stub.cjs',
    },
    transform: {
        '^.+\\.ts$': 'ts-jest',
    },
};
