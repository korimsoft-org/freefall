import type { Size } from '../geometry/geometry';
import { aSize } from '../geometry/size';

// The sizes themselves are in app/resources/styles/style.css; this only reads the ones the code needs, in CSS pixels.
export type Layout = {
    board: Size,
    boardFrame: number,
    lifeBall: number,
    powerUpLine: number,
};

export function readLayout(root: HTMLElement = document.documentElement): Layout {
    const style = getComputedStyle(root);
    const size = (name: string): number => {
        const value = parseFloat(style.getPropertyValue(`--${name}`));
        if (Number.isNaN(value)) {
            throw new Error(`The stylesheet gives no size in --${name}`);
        }
        return value;
    };
    return {
        board: aSize(size('board-width'), size('board-height')),
        boardFrame: size('board-frame'),
        lifeBall: size('hud-life-size'),
        powerUpLine: size('hud-power-up-width'),
    };
}
