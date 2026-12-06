import { ZOOM_SCREEN_MS, ZoomScreen } from './zoom-screen';

type ZoomPage = {
    screen: HTMLElement,
    zoom: ZoomScreen,
    origin: HTMLButtonElement,
    first: HTMLButtonElement,
    second: HTMLInputElement,
    zooming: () => string[],
};

type Rect = { left: number, top: number, width: number, height: number };

function rectOf(rect: Rect): DOMRect {
    const { left, top, width, height } = rect;
    return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) };
}

// A button as the menu puts it on a 300 × 500 board: 120 × 44 at (90, 250) within the board.
const BUTTON_ON_THE_BOARD = {
    board: { left: 10, top: 20, width: 300, height: 500 },
    button: { left: 100, top: 270, width: 120, height: 44 },
};

function givenAZoomScreen(place: { board: Rect, button: Rect }): ZoomPage {
    document.body.innerHTML = `
        <div id="board">
            <button id="origin">Open</button>
            <div id="screen" hidden>
                <button id="first">First</button>
                <input id="second" type="checkbox">
            </div>
        </div>`;
    const screen: HTMLElement = document.getElementById('screen') as HTMLElement;
    const origin: HTMLButtonElement = document.getElementById('origin') as HTMLButtonElement;
    jest.spyOn(screen, 'getBoundingClientRect').mockReturnValue(rectOf(place.board));
    jest.spyOn(origin, 'getBoundingClientRect').mockReturnValue(rectOf(place.button));
    return {
        screen,
        zoom: new ZoomScreen(screen),
        origin,
        first: document.getElementById('first') as HTMLButtonElement,
        second: document.getElementById('second') as HTMLInputElement,
        zooming: () => ['zooming-in', 'zooming-out'].filter(name => screen.classList.contains(name)),
    };
}

function press(key: string, modifiers: { shiftKey: boolean } = { shiftKey: false }): KeyboardEvent {
    const event: KeyboardEvent = new KeyboardEvent('keydown', { key, ...modifiers, bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    return event;
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
});

describe('ZoomScreen', () => {
    it('shows the screen and selects its first control when opened', () => {
        const { screen, zoom, origin, first } = givenAZoomScreen(BUTTON_ON_THE_BOARD);

        zoom.open(origin);

        expect(screen.hidden).toBe(false);
        expect(document.activeElement).toBe(first);
    });

    it('zooms in from the opening button\'s place and size, which is 90 / 300 across and 250 / 500 down the board, 120 / 300 wide and 44 / 500 high', () => {
        const { screen, zoom, origin, zooming } = givenAZoomScreen(BUTTON_ON_THE_BOARD);

        zoom.open(origin);

        expect(zooming()).toEqual(['zooming-in']);
        expect(screen.style.getPropertyValue('--zoom-from-x')).toBe('30%');
        expect(screen.style.getPropertyValue('--zoom-from-y')).toBe('50%');
        expect(screen.style.getPropertyValue('--zoom-from-scale-x')).toBe('0.4');
        expect(screen.style.getPropertyValue('--zoom-from-scale-y')).toBe('0.088');
        expect(screen.style.animationDuration).toBe(`${ZOOM_SCREEN_MS}ms`);
    });

    it('zooms back out on close and hides only once it has, giving the focus back to the opening button', () => {
        const { screen, zoom, origin, zooming } = givenAZoomScreen(BUTTON_ON_THE_BOARD);
        zoom.open(origin);

        zoom.close();
        expect(zooming()).toEqual(['zooming-out']);
        jest.advanceTimersByTime(ZOOM_SCREEN_MS - 1);
        expect(screen.hidden).toBe(false);

        jest.advanceTimersByTime(1);
        expect(screen.hidden).toBe(true);
        expect(zooming()).toEqual([]);
        expect(document.activeElement).toBe(origin);
    });

    it('zooms back out on Escape, which does not reach the window', () => {
        const { screen, zoom, origin, zooming } = givenAZoomScreen(BUTTON_ON_THE_BOARD);
        const onWindow: jest.Mock = jest.fn();
        window.addEventListener('keydown', onWindow);
        zoom.open(origin);

        press('Escape');
        expect(zooming()).toEqual(['zooming-out']);
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        expect(screen.hidden).toBe(true);
        expect(onWindow).not.toHaveBeenCalled();
        window.removeEventListener('keydown', onWindow);
    });

    it.each([
        ['close is called', (zoom: ZoomScreen) => zoom.close()],
        ['Escape is pressed with the focus outside the screen', () => {
            (document.activeElement as HTMLElement | null)?.blur();
            press('Escape');
        }],
    ])('tells its closing callback when %s, before it zooms out', (_, closeIt) => {
        const { screen, origin } = givenAZoomScreen(BUTTON_ON_THE_BOARD);
        const closing: jest.Mock = jest.fn();
        const zoom: ZoomScreen = new ZoomScreen(screen, { closing });
        zoom.open(origin);

        closeIt(zoom);

        expect(closing).toHaveBeenCalledTimes(1);
        expect(screen.hidden).toBe(false);
    });

    it.each([
        [{ shiftKey: false }, 'first', 'second'],
        [{ shiftKey: false }, 'second', 'first'],
        [{ shiftKey: true }, 'first', 'second'],
        [{ shiftKey: true }, 'second', 'first'],
    ])('keeps the focus on its own controls on Tab with %o, from %s to %s', (modifiers, from, to) => {
        const { zoom, origin } = givenAZoomScreen(BUTTON_ON_THE_BOARD);
        zoom.open(origin);
        document.getElementById(from)?.focus();

        const event: KeyboardEvent = press('Tab', modifiers);

        expect(event.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(document.getElementById(to));
    });

    it.each([
        ['ArrowDown', 'first', 'second'],
        ['ArrowDown', 'second', 'first'],
        ['ArrowUp', 'first', 'second'],
        ['ArrowUp', 'second', 'first'],
    ])('moves the focus over its own controls on %s, from %s to %s, keeping the key from the control', (key, from, to) => {
        const { zoom, origin } = givenAZoomScreen(BUTTON_ON_THE_BOARD);
        zoom.open(origin);
        document.getElementById(from)?.focus();

        const event: KeyboardEvent = press(key);

        expect(event.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(document.getElementById(to));
    });

    it('leaves Tab to the browser once it is closed', () => {
        const { zoom, origin } = givenAZoomScreen(BUTTON_ON_THE_BOARD);
        zoom.open(origin);
        press('Escape');
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        const event: KeyboardEvent = press('Tab');

        expect(event.defaultPrevented).toBe(false);
    });

    it('ignores Escape while it is closed', () => {
        const { zoom, origin, zooming } = givenAZoomScreen(BUTTON_ON_THE_BOARD);
        zoom.open(origin);
        press('Escape');
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        press('Escape');

        expect(zooming()).toEqual([]);
        expect(jest.getTimerCount()).toBe(0);
    });

    it('lets only a screen opened over it answer the keys, until that one closes', () => {
        const { screen, zoom, first } = givenAZoomScreen(BUTTON_ON_THE_BOARD);
        zoom.open(first);
        const upper: HTMLElement = document.createElement('div');
        upper.innerHTML = '<button id="upper-first">Upper first</button><button id="upper-second">Upper second</button>';
        document.getElementById('board')?.append(upper);
        jest.spyOn(upper, 'getBoundingClientRect').mockReturnValue(rectOf(BUTTON_ON_THE_BOARD.board));
        const upperZoom: ZoomScreen = new ZoomScreen(upper);
        upperZoom.open(first);

        press('Tab');
        expect(document.activeElement).toBe(document.getElementById('upper-second'));

        press('Escape');
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);
        expect(upper.hidden).toBe(true);
        expect(screen.hidden).toBe(false);
        expect(document.activeElement).toBe(first);

        press('Escape');
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);
        expect(screen.hidden).toBe(true);
    });
});
