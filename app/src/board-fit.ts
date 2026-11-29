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
    // How far down the screen the board's top edge is, so the board sits in the middle of its room.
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
    const aboveButtons = Math.min(
        (screen.width - 2 * BOARD_MARGIN) / BOARD_SIZE.width,
        (button.top - 2 * BOARD_MARGIN) / BOARD_SIZE.height,
    );
    // Turned sideways, the screen is too low to fit the board above the buttons, but the board fits between them.
    const betweenButtons = Math.min(
        (screen.width - 2 * (button.right + BOARD_MARGIN)) / BOARD_SIZE.width,
        fillingScreenHeight,
    );
    if (aboveButtons >= betweenButtons) {
        return { scale: aboveButtons, top: centredTop(button.top, aboveButtons) };
    }
    return { scale: betweenButtons, top: centredTop(screen.height, betweenButtons) };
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

function centredTop(roomHeight: number, scale: number): number {
    return (roomHeight - BOARD_SIZE.height * scale) / 2;
}

function measureRoom(view: FitView): Room {
    const screen = { width: window.innerWidth, height: window.innerHeight };
    const button = view.controls.querySelector('.touch-control')?.getBoundingClientRect();
    // Hidden controls take up no room at all.
    if (!button || button.width === 0) {
        return { screen };
    }
    return { screen, button: { right: button.right, top: button.top } };
}
