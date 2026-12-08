export const ShardPixel = {
  Shine: 'shine',
  Edge: 'edge',
} as const;

export type ShardPixel = (typeof ShardPixel)[keyof typeof ShardPixel];

const S: ShardPixel = ShardPixel.Shine;
const E: ShardPixel = ShardPixel.Edge;

export const SHARD_SHAPES: (ShardPixel | null)[][][] = [
  [
    [S, E],
    [E, E],
  ],
  [[S, E, E]],
  [
    [S, null],
    [E, E],
    [null, E],
  ],
];
