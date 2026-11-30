export default {
    testEnvironment: '<rootDir>/jest-environment.js',
    roots: ['<rootDir>/app/src'],
    moduleNameMapper: {
        '\\.css$': '<rootDir>/app/src/test/style-stub.cjs',
        '\\.svg$': '<rootDir>/app/src/test/image-stub.cjs',
    },
    transform: {
        '^.+\\.ts$': 'ts-jest',
    },
};
