import type { Path } from '../../geometry/geometry';
import { aPath } from '../../geometry/path';
import { aPoint } from '../../geometry/point';

// Cracks in the 100 × 10 art pixel pane, spreading from where the ball landed in the middle; each stage adds to the ones before it.
export const GLASS_CRACKS: Path[][] = [
    [
        aPath(aPoint(50, 5), aPoint(44, 2)),
        aPath(aPoint(50, 5), aPoint(57, 8)),
        aPath(aPoint(50, 5), aPoint(55, 1)),
    ],
    [
        aPath(aPoint(44, 2), aPoint(36, 6)),
        aPath(aPoint(36, 6), aPoint(30, 3)),
        aPath(aPoint(57, 8), aPoint(66, 3)),
        aPath(aPoint(50, 5), aPoint(46, 8)),
    ],
    [
        aPath(aPoint(30, 3), aPoint(18, 7)),
        aPath(aPoint(18, 7), aPoint(8, 2)),
        aPath(aPoint(66, 3), aPoint(80, 7)),
        aPath(aPoint(80, 7), aPoint(92, 4)),
        aPath(aPoint(36, 6), aPoint(40, 8)),
    ],
];

export const GLASS_SHINES: Path[] = [
    aPath(aPoint(9, 8), aPoint(15, 2)),
    aPath(aPoint(13, 8), aPoint(16, 5)),
    aPath(aPoint(82, 8), aPoint(88, 2)),
];
