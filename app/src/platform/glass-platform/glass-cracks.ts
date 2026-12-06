import type { Path } from '../../geometry/geometry';

// Cracks in the 100 × 10 art pixel pane, spreading from where the ball landed in the middle; each stage adds to the ones before it.
export const GLASS_CRACKS: Path[][] = [
    [
        { from: { x: 50, y: 5 }, to: { x: 44, y: 2 } },
        { from: { x: 50, y: 5 }, to: { x: 57, y: 8 } },
        { from: { x: 50, y: 5 }, to: { x: 55, y: 1 } },
    ],
    [
        { from: { x: 44, y: 2 }, to: { x: 36, y: 6 } },
        { from: { x: 36, y: 6 }, to: { x: 30, y: 3 } },
        { from: { x: 57, y: 8 }, to: { x: 66, y: 3 } },
        { from: { x: 50, y: 5 }, to: { x: 46, y: 8 } },
    ],
    [
        { from: { x: 30, y: 3 }, to: { x: 18, y: 7 } },
        { from: { x: 18, y: 7 }, to: { x: 8, y: 2 } },
        { from: { x: 66, y: 3 }, to: { x: 80, y: 7 } },
        { from: { x: 80, y: 7 }, to: { x: 92, y: 4 } },
        { from: { x: 36, y: 6 }, to: { x: 40, y: 8 } },
    ],
];

export const GLASS_SHINES: Path[] = [
    { from: { x: 9, y: 8 }, to: { x: 15, y: 2 } },
    { from: { x: 13, y: 8 }, to: { x: 16, y: 5 } },
    { from: { x: 82, y: 8 }, to: { x: 88, y: 2 } },
];
