import type { Size } from '../ball/ball';
import type { Theme } from '../theme/theme';
import { ART_PIXEL, ditheredBands } from '../pixel-art/pixel-art';
import { contextOf, paintRects } from '../canvas/canvas';

// The game plays on a board of this many units; it is only drawn bigger to fill the screen,
// so the ball and the platforms move the same on every screen.
export const BOARD_SIZE: Size = { width: 300, height: 500 };

export const BOARD_MARGIN = 16;

// The frame drawn around the board, outside it, in board units on each side; --board-frame in style.css must match.
export const BOARD_FRAME = 10;

const FRAMED_BOARD: Size = { width: BOARD_SIZE.width + 2 * BOARD_FRAME, height: BOARD_SIZE.height + 2 * BOARD_FRAME };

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
};

export type FitView = {
    backdrop: HTMLCanvasElement,
    controls: HTMLElement,
};

// The board is drawn as big as fits, then shrunk so that an art pixel covers a whole number of device pixels,
// at least one: otherwise some art pixels come out a device pixel wider than others. The space left over pads the board.
export function boardFit(room: Room): BoardFit {
    const { roomHeight, scale: largestScale } = largestFit(room);
    const scale = Math.max(1, Math.floor(ART_PIXEL * largestScale * room.pixelRatio)) / (ART_PIXEL * room.pixelRatio);
    return {
        scale,
        top: toDevicePixels((roomHeight - BOARD_SIZE.height * scale) / 2, room.pixelRatio),
        left: toDevicePixels((room.screen.width - BOARD_SIZE.width * scale) / 2, room.pixelRatio),
    };
}

function largestFit(room: Room): { scale: number, roomHeight: number } {
    const { screen, button } = room;
    const fillingScreenHeight = (screen.height - 2 * BOARD_MARGIN) / FRAMED_BOARD.height;
    if (!button) {
        const scale = Math.min((screen.width - 2 * BOARD_MARGIN) / FRAMED_BOARD.width, fillingScreenHeight);
        return { scale, roomHeight: screen.height };
    }
    const scaleAboveButtons = Math.min(
        (screen.width - 2 * BOARD_MARGIN) / FRAMED_BOARD.width,
        (button.top - 2 * BOARD_MARGIN) / FRAMED_BOARD.height,
    );
    const scaleBetweenButtons = Math.min(
        (screen.width - 2 * (button.right + BOARD_MARGIN)) / FRAMED_BOARD.width,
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

export function fitBoard(view: FitView, theme: Theme): void {
    const { scale, top, left } = boardFit(measureRoom(view));
    document.documentElement.style.setProperty('--board-scale', String(scale));
    document.documentElement.style.setProperty('--board-top', `${top}px`);
    document.documentElement.style.setProperty('--board-left', `${left}px`);
    paintPageBackdrop(view.backdrop, scale, theme);
}

export function keepBoardFitted(view: FitView, theme: Theme): void {
    fitBoard(view, theme);
    window.addEventListener('resize', () => fitBoard(view, theme));
}

function paintPageBackdrop(backdrop: HTMLCanvasElement, scale: number, theme: Theme): void {
    const artPixelSize = ART_PIXEL * scale;
    const width = Math.ceil(window.innerWidth / artPixelSize);
    const height = Math.ceil(window.innerHeight / artPixelSize);
    backdrop.width = width;
    backdrop.height = height;
    backdrop.style.width = `${width * artPixelSize}px`;
    backdrop.style.height = `${height * artPixelSize}px`;
    paintRects(contextOf(backdrop), ditheredBands(width, height, theme));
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
