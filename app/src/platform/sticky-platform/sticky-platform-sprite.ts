import type { Theme } from '../../theme/theme';
import type { Point } from '../../geometry/geometry';
import type { ColoredRect } from '../../pixel-art/colored-rect';
import { paintRects } from '../../canvas/canvas';
import { sprite } from '../../pixel-art/sprite-canvas';
import { PlacedSprite } from '../../pixel-art/board-sprite';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH } from '../platform';
import { aPoint } from '../../geometry/point';

export const GOO_DEPTH = 3;
const DRIP_WIDTH = 2;
export const GOO_DRIPS: { x: number, length: number }[] = [
    { x: 7, length: 2 },
    { x: 22, length: 4 },
    { x: 40, length: 1 },
    { x: 56, length: 3 },
    { x: 73, length: 2 },
    { x: 88, length: 4 },
];
export const GOO_SHINES: Point[] = [
    aPoint(4, 1), aPoint(5, 1), aPoint(31, 1), aPoint(47, 2), aPoint(64, 1), aPoint(65, 1), aPoint(82, 1),
];

export function createStickyPlatformSprite(theme: Theme): PlacedSprite {
    const w: number = PLATFORM_WIDTH;
    const h: number = PLATFORM_HEIGHT;
    const { face, top, shadow } = theme.platform;
    const { dark, mid, light, shine } = theme.goo;
    const body: ColoredRect[] = [
        { position: aPoint(0, 0), w, h, color: face },
        { position: aPoint(0, 0), w: 1, h, color: top },
        { position: aPoint(0, h - 1), w, h: 1, color: shadow },
        { position: aPoint(w - 1, 0), w: 1, h, color: shadow },
    ];
    const goo: ColoredRect[] = [
        { position: aPoint(0, 0), w, h: GOO_DEPTH, color: mid },
        { position: aPoint(0, 0), w, h: 1, color: light },
        { position: aPoint(0, GOO_DEPTH), w, h: 1, color: dark },
        { position: aPoint(0, 0), w: 1, h: GOO_DEPTH, color: dark },
        { position: aPoint(w - 1, 0), w: 1, h: GOO_DEPTH, color: dark },
    ];
    const drips: ColoredRect[] = GOO_DRIPS.flatMap(({ x, length }) => [
        { position: aPoint(x, GOO_DEPTH), w: DRIP_WIDTH, h: length, color: mid },
        { position: aPoint(x, GOO_DEPTH + length), w: DRIP_WIDTH, h: 1, color: dark },
    ]);
    const shines: ColoredRect[] = GOO_SHINES.map(position => ({ position, w: 1, h: 1, color: shine }));
    return new PlacedSprite(sprite(w, h, ctx => paintRects(ctx, [...body, ...goo, ...drips, ...shines])));
}
