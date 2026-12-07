export const BenchBuild = {
    Release: 'release',
    Readable: 'readable',
} as const;

export type BenchBuild = typeof BenchBuild[keyof typeof BenchBuild];

export const BENCH_BUILD_VARIABLE = 'FREEFALL_BENCH_BUILD';
