import { GameWelcome, WELCOME_DONE_EVENT, WELCOME_FADE_START_MS, WELCOME_TOTAL_MS, welcomeLogoScale } from './welcome';

type WelcomePage = {
    welcome: GameWelcome,
    logo: HTMLElement,
    rolling: () => boolean,
    fading: () => boolean,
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
        rolling: () => welcome.classList.contains('rolling'),
        fading: () => welcome.classList.contains('fading'),
    };
}

// The board as board-fit.ts draws it on a 1024 × 768 screen: 736 px high, 441.6 px wide.
const BOARD_WIDTH = 441.6;

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('GameWelcome', () => {
    it('rolls the logo down at once, before any fading', () => {
        const { welcome, rolling, fading } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);

        welcome.play(BOARD_WIDTH);

        expect(welcome).toBeInstanceOf(GameWelcome);
        expect(welcome.hidden).toBe(false);
        expect(rolling()).toBe(true);
        expect(fading()).toBe(false);
    });

    it('draws the 186 pixels wide logo 2 screen pixels per logo pixel within a 441.6 px wide board, at 1 device pixel per CSS pixel', () => {
        const { welcome, logo } = givenAWelcome({ pixelRatio: 1 });

        welcome.play(BOARD_WIDTH);

        expect(logo.style.width).toBe('372px');
    });

    it('draws the logo in whole device pixels on a screen with 3 of them per CSS pixel', () => {
        const { welcome, logo } = givenAWelcome({ pixelRatio: 3 });

        welcome.play(BOARD_WIDTH);

        // 441.6 × 3 = 1324.8 device px: 7 × 186 = 1302 fit, which is 434 CSS px
        expect(logo.style.width).toBe('434px');
    });

    it('starts fading once the logo has rolled down and rested', () => {
        const { welcome, fading } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        welcome.play(BOARD_WIDTH);

        jest.advanceTimersByTime(WELCOME_FADE_START_MS - 1);
        expect(fading()).toBe(false);

        jest.advanceTimersByTime(1);
        expect(fading()).toBe(true);
        expect(welcome.hidden).toBe(false);
    });

    it('hides itself and says it is done once it has faded out', () => {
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

    it('plays only once when asked again', () => {
        const { welcome } = givenAWelcome(ONE_DEVICE_PIXEL_PER_CSS_PIXEL);
        const done = jest.fn();
        welcome.addEventListener(WELCOME_DONE_EVENT, done);

        welcome.play(BOARD_WIDTH);
        jest.advanceTimersByTime(WELCOME_FADE_START_MS);
        welcome.play(BOARD_WIDTH);
        jest.advanceTimersByTime(WELCOME_TOTAL_MS);

        expect(done).toHaveBeenCalledTimes(1);
    });
});

describe('welcomeLogoScale', () => {
    it('fits the logo within the board with a whole number of screen pixels per logo pixel', () => {
        // 2 × 186 = 372 fits a 461 px wide board, 3 × 186 = 558 does not.
        expect(welcomeLogoScale(461, 1)).toBe(2);
    });

    it('counts device pixels on a screen with more of them per CSS pixel', () => {
        // A 358 CSS px wide board at 3 device pixels each is 1074 device px: 5 × 186 = 930 fits, 6 × 186 = 1116 does not.
        expect(welcomeLogoScale(358, 3)).toBe(5);
    });

    it('draws at least one screen pixel per logo pixel on a board narrower than the logo', () => {
        expect(welcomeLogoScale(100, 1)).toBe(1);
    });
});
