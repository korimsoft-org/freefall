import type { Size } from '../geometry/geometry';
import type { Theme } from '../theme/theme';
import { ART_PIXEL, artSize } from '../pixel-art/pixel-art';
import { ditheredBands } from '../board/dithered-bands';
import { contextOf, paintRects } from '../canvas/canvas';
import type { Layout } from '../layout/layout';

export const BOARD_MARGIN = 16;
// Whole device pixels per art pixel are kept while they leave the board at least this share of the size that would fit.
const WHOLE_PIXEL_MIN_SHARE = 0.85;

export type Room = {
    screen: Size,
    // Device pixels per CSS pixel (window.devicePixelRatio).
    pixelRatio: number,
    // The left touch button, absent where the touch controls are hidden.
    button?: { right: number, top: number },
};

export type BoardFit = {
    scale: number,
    top: number,
    left: number,
    // Canvas pixels per art pixel: 1 while an art pixel covers whole device pixels, otherwise the next whole number above them.
    canvasScale: number,
};

export type FitView = {
    canvas: HTMLCanvasElement,
    backdrop: HTMLCanvasElement,
    controls: HTMLElement,
};

type ArtScale = { scale: number, canvasScale: number };

// The board keeps its size in units; it is only drawn bigger to fill the screen,
// so the ball and the platforms move the same on every screen.
export function boardFit(room: Room, layout: Layout): BoardFit {
    const { board } = layout;
    const framedBoard: Size = framed(layout);
    const { roomHeight, scale: largestScale } = largestFit(room, framedBoard);
    const { scale, canvasScale }: ArtScale = artScale(largestScale, room.pixelRatio, framedBoard);
    return {
        scale,
        top: toDevicePixels((roomHeight - board.height * scale) / 2, room.pixelRatio),
        left: toDevicePixels((room.screen.width - board.width * scale) / 2, room.pixelRatio),
        canvasScale,
    };
}

// An art pixel of whole device pixels, at least one, stays sharp and as big as every other; the space left over pads the board.
// Where that would shrink the board too much, the board fills the space instead: its canvases are drawn at the next whole
// multiple of the art and the browser shrinks them smoothly, so every art pixel still looks the same size, its edges a little soft.
function artScale(largestScale: number, pixelRatio: number, framedBoard: Size): ArtScale {
    const devicePixels: number = ART_PIXEL * largestScale * pixelRatio;
    const wholeDevicePixels: number = Math.floor(devicePixels);
    if (wholeDevicePixels < 1 || wholeDevicePixels >= WHOLE_PIXEL_MIN_SHARE * devicePixels) {
        return { scale: Math.max(1, wholeDevicePixels) / (ART_PIXEL * pixelRatio), canvasScale: 1 };
    }
    // Centring on whole device pixels can move the board half a device pixel either way, so it leaves one device pixel to spare.
    const spare: number = 1 / (pixelRatio * Math.min(framedBoard.width, framedBoard.height));
    return { scale: largestScale - spare, canvasScale: Math.ceil(devicePixels) };
}

function framed({ board, boardFrame }: Layout): Size {
    return { width: board.width + 2 * boardFrame, height: board.height + 2 * boardFrame };
}

function largestFit(room: Room, framedBoard: Size): { scale: number, roomHeight: number } {
    const { screen, button } = room;
    const fillingScreenHeight = (screen.height - 2 * BOARD_MARGIN) / framedBoard.height;
    if (!button) {
        const scale = Math.min((screen.width - 2 * BOARD_MARGIN) / framedBoard.width, fillingScreenHeight);
        return { scale, roomHeight: screen.height };
    }
    const scaleAboveButtons = Math.min(
        (screen.width - 2 * BOARD_MARGIN) / framedBoard.width,
        (button.top - 2 * BOARD_MARGIN) / framedBoard.height,
    );
    const scaleBetweenButtons = Math.min(
        (screen.width - 2 * (button.right + BOARD_MARGIN)) / framedBoard.width,
        fillingScreenHeight,
    );
    if (isHorizontalLayout(scaleAboveButtons, scaleBetweenButtons)) {
        return { scale: scaleBetweenButtons, roomHeight: screen.height };
    }
    return { scale: scaleAboveButtons, roomHeight: button.top };
}

function toDevicePixels(cssPixels: number, pixelRatio: number): number {
    return Math.round(cssPixels * pixelRatio) / pixelRatio;
}

export function fitBoard(view: FitView, theme: Theme, layout: Layout): void {
    const { scale, top, left, canvasScale }: BoardFit = boardFit(measureRoom(view), layout);
    const style: CSSStyleDeclaration = document.documentElement.style;
    style.setProperty('--board-scale', String(scale));
    style.setProperty('--board-top', `${top}px`);
    style.setProperty('--board-left', `${left}px`);
    style.setProperty('--art-rendering', canvasScale === 1 ? 'pixelated' : 'auto');
    const boardArt: Size = artSize(layout.board);
    view.canvas.width = boardArt.width * canvasScale;
    view.canvas.height = boardArt.height * canvasScale;
    paintPageBackdrop(view.backdrop, scale, canvasScale, theme);
}

export function keepBoardFitted(view: FitView, theme: Theme, layout: Layout): void {
    fitBoard(view, theme, layout);
    window.addEventListener('resize', () => fitBoard(view, theme, layout));
}

function paintPageBackdrop(backdrop: HTMLCanvasElement, scale: number, canvasScale: number, theme: Theme): void {
    const artPixelSize = ART_PIXEL * scale;
    const width = Math.ceil(window.innerWidth / artPixelSize);
    const height = Math.ceil(window.innerHeight / artPixelSize);
    backdrop.width = width * canvasScale;
    backdrop.height = height * canvasScale;
    backdrop.style.width = `${width * artPixelSize}px`;
    backdrop.style.height = `${height * artPixelSize}px`;
    const ctx: CanvasRenderingContext2D = contextOf(backdrop);
    ctx.scale(canvasScale, canvasScale);
    paintRects(ctx, ditheredBands(width, height, theme));
}

function isHorizontalLayout(scaleAboveButtons: number, scaleBetweenButtons: number): boolean {
    return scaleBetweenButtons > scaleAboveButtons;
}

function measureRoom(view: FitView): Room {
    const screen = { width: window.innerWidth, height: window.innerHeight };
    const pixelRatio = window.devicePixelRatio || 1;
    const button = view.controls.querySelector('.touch-control');
    if (isButtonHiddenOrMissing(button)) {
        return { screen, pixelRatio };
    }
    const { right, top } = button.getBoundingClientRect();
    return { screen, pixelRatio, button: { right, top } };
}

function isButtonHiddenOrMissing(button: Element | null): button is null {
    return !button || button.getBoundingClientRect().width === 0;
}
