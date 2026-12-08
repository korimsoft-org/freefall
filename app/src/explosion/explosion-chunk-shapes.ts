export const ChunkPixel = {
  Dark: 'dark',
  Red: 'red',
  Orange: 'orange',
  Yellow: 'yellow',
} as const;

export type ChunkPixel = (typeof ChunkPixel)[keyof typeof ChunkPixel];

const D: ChunkPixel = ChunkPixel.Dark;
const R: ChunkPixel = ChunkPixel.Red;
const O: ChunkPixel = ChunkPixel.Orange;
const Y: ChunkPixel = ChunkPixel.Yellow;

export const CHUNK_SHAPES: (ChunkPixel | null)[][][] = [
  [
    [Y, O],
    [O, R],
  ],
  [[O, R, D]],
  [
    [null, Y, null],
    [Y, O, R],
    [null, R, null],
  ],
  [
    [R, D],
    [D, null],
  ],
];
