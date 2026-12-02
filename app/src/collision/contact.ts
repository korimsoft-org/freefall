import type { Point } from '../geometry/geometry';

export type Side = 'top' | 'bottom' | 'left' | 'right';

export type Contact = {
    side: Side,
    position: Point,
    corner?: Point,
};
