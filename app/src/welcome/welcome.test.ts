import { GameWelcome, WELCOME_DONE_EVENT, WELCOME_FALL_START_MS, WELCOME_POP_START_MS, WELCOME_SKIPPED_EVENT, WELCOME_TOTAL_MS, welcomeLogoScale } from './welcome';

type WelcomePage = {
    welcome: GameWelcome,
    logo: HTMLElement,
    dropping: () => boolean,
    popping: () => boolean,
    falling: () => boolean,
};

const ONE_DEVICE_PIXEL_PER_CSS_PIXEL = { pixelRatio: 1 };

function givenAWelcome(screen: { pixelRatio: number }): WelcomePage {
    document.body.innerHTML = '';
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: screen.pixelRatio });
    const welcome = document.createElement('game-welcome') as GameWelcome;
    document.body.append(welcome);
    return {
        welcome,
        logo: welcome.querySelector('.welcome-logo') as HTMLElement,
        dropping: () => welcome.classList.contains('dropping'),
        popping: () => welcome.classList.contains('popping'),
        falling: () => welcome.classList.contains('falling'),
    };
}

// The board as board-fit.ts draws it on a 1024 × 768 screen: 736 px high, 441.6 px wide.
const BOARD_WIDTH = 441.6;

function press(key: string): void {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
}

function pointerDown(pointerType: string): void {
    document.dispatchEvent(new PointerEvent('pointerdown', { pointerType, bubbles: true }));
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('GameWelcome', () => {
    it('drops the logo in at once, before any falling', () => {
        const { welcome, dropping, falling } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);

        welcome.play(BOARD_WIDTH);

        expect(welcome).toBeInstanceOf(GameWelcome);
        expect(welcome.hidden).toBe(false);
        expect(dropping()).toBe(true);
        expect(falling()).toBe(false);
    });

    it('draws the 186 pixels wide logo 2 screen pixels per logo pixel, 372 of a 465 px wide board, at 1 device pixel per CSS pixel', () => {
        const { welcome, logo } = givenAWelcome({ pixelRatio: 1 });

        welcome.play(465);

        expect(logo.style.width).toBe('80%');
    });

    it('draws the logo in whole device pixels on a screen with 3 of them per CSS pixel', () => {
        const { welcome, logo } = givenAWelcome({ pixelRatio: 3 });

        welcome.play(400);

        // 400 × 3 = 1200 device px: 5 × 186 = 930, popped to 1041.6, fit, which is 310 CSS px, 77.5% of the board
        expect(logo.style.width).toBe('77.5%');
    });

    it('pops the logo once it has dropped in and stopped', () => {
        const { welcome, dropping, popping } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        welcome.play(BOARD_WIDTH);

        jest.advanceTimersByTime(WELCOME_POP_START_MS - 1);
        expect(popping()).toBe(false);

        jest.advanceTimersByTime(1);
        expect(popping()).toBe(true);
        expect(dropping()).toBe(false);
    });

    it('lets the logo fall once it has popped and rested', () => {
        const { welcome, popping, falling } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        welcome.play(BOARD_WIDTH);

        jest.advanceTimersByTime(WELCOME_FALL_START_MS - 1);
        expect(falling()).toBe(false);

        jest.advanceTimersByTime(1);
        expect(falling()).toBe(true);
        expect(popping()).toBe(false);
        expect(welcome.hidden).toBe(false);
    });

    it('hides itself and says it is done a moment after the logo has fallen out', () => {
        const { welcome } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        const done = jest.fn();
        welcome.addEventListener(WELCOME_DONE_EVENT, done);
        welcome.play(BOARD_WIDTH);

        jest.advanceTimersByTime(WELCOME_TOTAL_MS - 1);
        expect(welcome.hidden).toBe(false);
        expect(done).not.toHaveBeenCalled();

        jest.advanceTimersByTime(1);
        expect(welcome.hidden).toBe(true);
        expect(done).toHaveBeenCalledTimes(1);
    });

    it.each([' ', 'Escape'])('hides itself at once and says it was skipped when %j is pressed', (key) => {
        const { welcome } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        const done = jest.fn();
        const skipped = jest.fn();
        welcome.addEventListener(WELCOME_DONE_EVENT, done);
        welcome.addEventListener(WELCOME_SKIPPED_EVENT, skipped);
        welcome.play(BOARD_WIDTH);
        jest.advanceTimersByTime(WELCOME_FALL_START_MS);

        press(key);
        jest.advanceTimersByTime(WELCOME_TOTAL_MS);

        expect(welcome.hidden).toBe(true);
        expect(skipped).toHaveBeenCalledTimes(1);
        expect(done).not.toHaveBeenCalled();
    });

    it.each(['touch', 'mouse'])('hides itself at once and says it was skipped on a %s pointer down', (pointerType) => {
        const { welcome } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        const done = jest.fn();
        const skipped = jest.fn();
        welcome.addEventListener(WELCOME_DONE_EVENT, done);
        welcome.addEventListener(WELCOME_SKIPPED_EVENT, skipped);
        welcome.play(BOARD_WIDTH);

        pointerDown(pointerType);
        jest.advanceTimersByTime(WELCOME_TOTAL_MS);

        expect(welcome.hidden).toBe(true);
        expect(skipped).toHaveBeenCalledTimes(1);
        expect(done).not.toHaveBeenCalled();
    });

    it('ignores a tap or a click once it is done', () => {
        const { welcome } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        const skipped = jest.fn();
        welcome.addEventListener(WELCOME_SKIPPED_EVENT, skipped);
        welcome.play(BOARD_WIDTH);
        jest.advanceTimersByTime(WELCOME_TOTAL_MS);

        pointerDown('touch');
        pointerDown('mouse');

        expect(skipped).not.toHaveBeenCalled();
    });

    it.each(['Enter', 'Tab', 'a'])('is not skipped by other keys: %s', (key: string) => {
        const { welcome } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        const skipped: jest.Mock = jest.fn();
        welcome.addEventListener(WELCOME_SKIPPED_EVENT, skipped);
        welcome.play(BOARD_WIDTH);

        press(key);

        expect(welcome.hidden).toBe(false);
        expect(skipped).not.toHaveBeenCalled();
    });

    it('ignores Space once it is done', () => {
        const { welcome } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        const skipped = jest.fn();
        welcome.addEventListener(WELCOME_SKIPPED_EVENT, skipped);
        welcome.play(BOARD_WIDTH);
        jest.advanceTimersByTime(WELCOME_TOTAL_MS);

        press(' ');

        expect(skipped).not.toHaveBeenCalled();
    });

    it('plays only once when asked again', () => {
        const { welcome } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        const done = jest.fn();
        welcome.addEventListener(WELCOME_DONE_EVENT, done);

        welcome.play(BOARD_WIDTH);
        jest.advanceTimersByTime(WELCOME_FALL_START_MS);
        welcome.play(BOARD_WIDTH);
        jest.advanceTimersByTime(WELCOME_TOTAL_MS);

        expect(done).toHaveBeenCalledTimes(1);
    });
});

describe('welcomeLogoScale', () => {
    it('fits the logo, popped to 112%, within the board with a whole number of screen pixels per logo pixel', () => {
        // Popped, 2 × 186 = 372 is 416.64 and fits a 461 px wide board; 3 × 186 = 558 is 624.96 and does not.
        expect(welcomeLogoScale(461, 1)).toBe(2);
    });

    it('makes the logo smaller when it would fit at rest but go past the frame popped', () => {
        // A 400 CSS px wide board at 2 device pixels each is 800 device px: 4 × 186 = 744 fits, but popped it is 833.28.
        expect(welcomeLogoScale(400, 2)).toBe(3);
    });

    it('counts device pixels on a screen with more of them per CSS pixel', () => {
        // A 358 CSS px wide board at 3 device pixels each is 1074 device px: 5 × 186 popped is 1041.6 and fits, 6 × 186 popped is 1249.92 and does not.
        expect(welcomeLogoScale(358, 3)).toBe(5);
    });

    it('draws at least one screen pixel per logo pixel on a board narrower than the logo', () => {
        expect(welcomeLogoScale(100, 1)).toBe(1);
    });
});
