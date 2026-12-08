import type { Theme } from '../theme/theme';
import type { FloatingTextShape } from '../renderer/board-visitor';
import type { PixelGrid } from '../pixel-art/pixel-art';
import { gridSprite } from '../pixel-art/sprite-canvas';
import { drawImageAt } from '../pixel-art/art-pixels';
import { textMask, type TextMask } from '../pixel-font/pixel-font';
import { aPoint } from '../geometry/point';

export type FloatingTextColors = Theme['floatingText'];

const OUTLINE = 1;

function isInked(mask: TextMask, x: number, y: number): boolean {
    return mask[y]?.[x] ?? false;
}

function touchesInk(mask: TextMask, x: number, y: number): boolean {
    for (let dy = -OUTLINE; dy <= OUTLINE; dy++) {
        for (let dx = -OUTLINE; dx <= OUTLINE; dx++) {
            if (isInked(mask, x + dx, y + dy)) {
                return true;
            }
        }
    }
    return false;
}

export function outlinedTextGrid(text: string, colors: FloatingTextColors): PixelGrid {
    const mask: TextMask = textMask(text);
    const width: number = mask[0].length + 2 * OUTLINE;
    const height: number = mask.length + 2 * OUTLINE;
    return Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => {
        const maskX: number = x - OUTLINE;
        const maskY: number = y - OUTLINE;
        if (isInked(mask, maskX, maskY)) {
            return colors.face;
        }
        return touchesInk(mask, maskX, maskY) ? colors.outline : null;
    }));
}

// A text is drawn the first time it is shown and kept, since the game shows only a few different ones.
export class FloatingTextSprite {
    private readonly colors: FloatingTextColors;
    private readonly drawn = new Map<string, HTMLCanvasElement>();

    constructor(colors: FloatingTextColors) {
        this.colors = colors;
    }

    imageOf(text: string): HTMLCanvasElement {
        const known: HTMLCanvasElement | undefined = this.drawn.get(text);
        if (known) {
            return known;
        }
        const image: HTMLCanvasElement = gridSprite(outlinedTextGrid(text, this.colors));
        this.drawn.set(text, image);
        return image;
    }

    draw(ctx: CanvasRenderingContext2D, { text, position, alpha }: FloatingTextShape): void {
        const image: HTMLCanvasElement = this.imageOf(text);
        ctx.globalAlpha = alpha;
        drawImageAt(ctx, image, aPoint(position.x - image.width / 2, position.y - image.height));
        ctx.globalAlpha = 1;
    }
}

export function createFloatingTextSprite(theme: Theme): FloatingTextSprite {
    return new FloatingTextSprite(theme.floatingText);
}
