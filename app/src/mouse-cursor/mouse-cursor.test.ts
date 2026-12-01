import { CURSOR_HIDDEN_CLASS, CURSOR_IDLE_MS, MouseCursor } from './mouse-cursor';

const A_MOVE = { movementX: 4, movementY: -2 };
const NO_MOVE = { movementX: 0, movementY: 0 };

function moveTheMouse(movement: MouseEventInit): void {
    window.dispatchEvent(new MouseEvent('mousemove', movement));
}

function cursorHidden(): boolean {
    return document.body.classList.contains(CURSOR_HIDDEN_CLASS);
}

let mouseCursor: MouseCursor;

beforeEach(() => {
    jest.useFakeTimers();
    document.body.className = '';
    mouseCursor = new MouseCursor(document.body);
});

afterEach(() => {
    mouseCursor.stopAutoHide();
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('MouseCursor', () => {
    it('leaves the cursor shown until auto-hide is started', () => {
        moveTheMouse(A_MOVE);

        expect(cursorHidden()).toBe(false);
    });

    it('hides the cursor when auto-hide is started', () => {
        mouseCursor.startAutoHide();

        expect(cursorHidden()).toBe(true);
    });

    it('shows the cursor when the mouse moves', () => {
        mouseCursor.startAutoHide();

        moveTheMouse(A_MOVE);

        expect(cursorHidden()).toBe(false);
    });

    it('keeps the cursor hidden for a mousemove in which the mouse did not move', () => {
        mouseCursor.startAutoHide();

        moveTheMouse(NO_MOVE);

        expect(cursorHidden()).toBe(true);
    });

    it('hides the cursor again 2000 ms after the last move', () => {
        mouseCursor.startAutoHide();
        moveTheMouse(A_MOVE);
        jest.advanceTimersByTime(1500);
        moveTheMouse(A_MOVE);

        jest.advanceTimersByTime(CURSOR_IDLE_MS - 1);
        expect(cursorHidden()).toBe(false);

        jest.advanceTimersByTime(1);
        expect(cursorHidden()).toBe(true);
    });

    it('shows the cursor when auto-hide is stopped and keeps it shown after the mouse rests', () => {
        mouseCursor.startAutoHide();
        moveTheMouse(A_MOVE);

        mouseCursor.stopAutoHide();
        jest.advanceTimersByTime(CURSOR_IDLE_MS);
        moveTheMouse(A_MOVE);
        jest.advanceTimersByTime(CURSOR_IDLE_MS);

        expect(cursorHidden()).toBe(false);
    });
});
