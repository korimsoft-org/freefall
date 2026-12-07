import type { Theme } from '../../theme/theme';
import type { PlatformShape } from '../../renderer/board-visitor';
import type { Point } from '../../geometry/geometry';
import type { ColoredRect } from '../../pixel-art/colored-rect';
import { paintRects } from '../../canvas/canvas';
import { BoardSprite, sprite } from '../../pixel-art/sprite-canvas';
import { PLATFORM_HEIGHT, PLATFORM_WIDTH } from '../platform';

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
    { x: 4, y: 1 }, { x: 5, y: 1 }, { x: 31, y: 1 }, { x: 47, y: 2 }, { x: 64, y: 1 }, { x: 65, y: 1 }, { x: 82, y: 1 },
];

export class StickyPlatformSprite extends BoardSprite {
    draw(ctx: CanvasRenderingContext2D, platform: PlatformShape): void {
        this.drawAt(ctx, platform.position);
    }
}

export function createStickyPlatformSprite(theme: Theme): StickyPlatformSprite {
    const w: number = PLATFORM_WIDTH;
    const h: number = PLATFORM_HEIGHT;
    const { face, top, shadow } = theme.platform;
    const { dark, mid, light, shine } = theme.goo;
    const body: ColoredRect[] = [
        { position: { x: 0, y: 0 }, w, h, color: face },
        { position: { x: 0, y: 0 }, w: 1, h, color: top },
        { position: { x: 0, y: h - 1 }, w, h: 1, color: shadow },
        { position: { x: w - 1, y: 0 }, w: 1, h, color: shadow },
    ];
    const goo: ColoredRect[] = [
        { position: { x: 0, y: 0 }, w, h: GOO_DEPTH, color: mid },
        { position: { x: 0, y: 0 }, w, h: 1, color: light },
        { position: { x: 0, y: GOO_DEPTH }, w, h: 1, color: dark },
        { position: { x: 0, y: 0 }, w: 1, h: GOO_DEPTH, color: dark },
        { position: { x: w - 1, y: 0 }, w: 1, h: GOO_DEPTH, color: dark },
    ];
    const drips: ColoredRect[] = GOO_DRIPS.flatMap(({ x, length }) => [
        { position: { x, y: GOO_DEPTH }, w: DRIP_WIDTH, h: length, color: mid },
        { position: { x, y: GOO_DEPTH + length }, w: DRIP_WIDTH, h: 1, color: dark },
    ]);
    const shines: ColoredRect[] = GOO_SHINES.map(position => ({ position, w: 1, h: 1, color: shine }));
    return new StickyPlatformSprite(sprite(w, h, ctx => paintRects(ctx, [...body, ...goo, ...drips, ...shines])));
}
