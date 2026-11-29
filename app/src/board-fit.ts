import type { Size } from './ball';

// The game plays on a board of this many units; it is only drawn bigger to fill the screen,
// so the ball and the platforms move the same on every screen.
export const BOARD_SIZE: Size = { width: 300, height: 500 };

export const BOARD_MARGIN = 16;

export type Room = {
    screen: Size,
    // The left touch button, absent where the touch controls are hidden.
    button?: { right: number, top: number },
};

export type BoardFit = {
    scale: number,
    top: number,
};

export type FitView = {
    canvas: HTMLCanvasElement,
    controls: HTMLElement,
};

export function boardFit(room: Room): BoardFit {
    const { screen, button } = room;
    const fillingScreenHeight = (screen.height - 2 * BOARD_MARGIN) / BOARD_SIZE.height;
    if (!button) {
        const scale = Math.min((screen.width - 2 * BOARD_MARGIN) / BOARD_SIZE.width, fillingScreenHeight);
        return { scale, top: centredTop(screen.height, scale) };
    }
    const scaleAboveButtons = Math.min(
        (screen.width - 2 * BOARD_MARGIN) / BOARD_SIZE.width,
        (button.top - 2 * BOARD_MARGIN) / BOARD_SIZE.height,
    );
    const scaleBetweenButtons = Math.min(
        (screen.width - 2 * (button.right + BOARD_MARGIN)) / BOARD_SIZE.width,
        fillingScreenHeight,
    );
    if (isHorizontalLayout(scaleAboveButtons, scaleBetweenButtons)) {
        return { scale: scaleBetweenButtons, top: centredTop(screen.height, scaleBetweenButtons) };
    }
    return { scale: scaleAboveButtons, top: centredTop(button.top, scaleAboveButtons) };
}

export function fitBoard(view: FitView): void {
    const { scale, top } = boardFit(measureRoom(view));
    document.documentElement.style.setProperty('--board-scale', String(scale));
    document.documentElement.style.setProperty('--board-top', `${top}px`);

    // One canvas pixel per screen pixel, so the scaled board stays sharp; the renderer maps board units onto it.
    const pixels = scale * window.devicePixelRatio;
    view.canvas.width = Math.round(BOARD_SIZE.width * pixels);
    view.canvas.height = Math.round(BOARD_SIZE.height * pixels);
}

export function keepBoardFitted(view: FitView): void {
    fitBoard(view);
    window.addEventListener('resize', () => fitBoard(view));
}

// Turned sideways, the screen is too low to fit the board above the buttons, but the board fits between them.
function isHorizontalLayout(scaleAboveButtons: number, scaleBetweenButtons: number): boolean {
    return scaleBetweenButtons > scaleAboveButtons;
}

function centredTop(roomHeight: number, scale: number): number {
    return (roomHeight - BOARD_SIZE.height * scale) / 2;
}

function measureRoom(view: FitView): Room {
    const screen = { width: window.innerWidth, height: window.innerHeight };
    const button = view.controls.querySelector('.touch-control');
    if (!button || isButtonHidden(button)) {
        return { screen };
    }
    const { right, top } = button.getBoundingClientRect();
    return { screen, button: { right, top } };
}

function isButtonHidden(button: Element): boolean {
    return button.getBoundingClientRect().width === 0;
}
