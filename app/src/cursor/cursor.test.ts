import { CURSOR_HIDDEN_CLASS, CURSOR_IDLE_MS, CursorHider } from './cursor';

const A_MOVE = { movementX: 4, movementY: -2 };
const NO_MOVE = { movementX: 0, movementY: 0 };

function moveTheMouse(movement: MouseEventInit): void {
    window.dispatchEvent(new MouseEvent('mousemove', movement));
}

function cursorHidden(): boolean {
    return document.body.classList.contains(CURSOR_HIDDEN_CLASS);
}

let hider: CursorHider;

beforeEach(() => {
    jest.useFakeTimers();
    document.body.className = '';
    hider = new CursorHider(document.body);
});

afterEach(() => {
    hider.stop();
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('CursorHider', () => {
    it('leaves the cursor shown until it is started', () => {
        moveTheMouse(A_MOVE);

        expect(cursorHidden()).toBe(false);
    });

    it('hides the cursor when it is started', () => {
        hider.start();

        expect(cursorHidden()).toBe(true);
    });

    it('shows the cursor when the mouse moves', () => {
        hider.start();

        moveTheMouse(A_MOVE);

        expect(cursorHidden()).toBe(false);
    });

    it('keeps the cursor hidden for a mousemove in which the mouse did not move', () => {
        hider.start();

        moveTheMouse(NO_MOVE);

        expect(cursorHidden()).toBe(true);
    });

    it('hides the cursor again 2000 ms after the last move', () => {
        hider.start();
        moveTheMouse(A_MOVE);
        jest.advanceTimersByTime(1500);
        moveTheMouse(A_MOVE);

        jest.advanceTimersByTime(CURSOR_IDLE_MS - 1);
        expect(cursorHidden()).toBe(false);

        jest.advanceTimersByTime(1);
        expect(cursorHidden()).toBe(true);
    });

    it('shows the cursor when it is stopped and keeps it shown after the mouse rests', () => {
        hider.start();
        moveTheMouse(A_MOVE);

        hider.stop();
        jest.advanceTimersByTime(CURSOR_IDLE_MS);
        moveTheMouse(A_MOVE);
        jest.advanceTimersByTime(CURSOR_IDLE_MS);

        expect(cursorHidden()).toBe(false);
    });
});
