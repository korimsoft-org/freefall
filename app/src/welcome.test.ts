import { GameWelcome, WELCOME_DONE_EVENT, WELCOME_FADE_START_MS, WELCOME_TOTAL_MS, welcomeLogoScale } from './welcome';

type WelcomePage = {
    welcome: GameWelcome,
    logo: HTMLElement,
    rolling: () => boolean,
    fading: () => boolean,
};

function givenAWelcome(): WelcomePage {
    document.body.innerHTML = `
        <game-welcome id="welcome"><img class="welcome-logo" src="./resources/images/logo.svg" alt="Freefall"></game-welcome>`;
    const welcome = document.getElementById('welcome') as GameWelcome;
    return {
        welcome,
        logo: welcome.querySelector('.welcome-logo') as HTMLElement,
        rolling: () => welcome.classList.contains('rolling'),
        fading: () => welcome.classList.contains('fading'),
    };
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('GameWelcome', () => {
    it('rolls the logo down at once, before any fading', () => {
        const { welcome, rolling, fading } = givenAWelcome();

        welcome.play();

        expect(welcome).toBeInstanceOf(GameWelcome);
        expect(welcome.hidden).toBe(false);
        expect(rolling()).toBe(true);
        expect(fading()).toBe(false);
    });

    it('draws the 186 pixels wide logo 4 screen pixels per logo pixel on a 1024 px wide screen', () => {
        const { welcome, logo } = givenAWelcome();

        welcome.play();

        expect(window.innerWidth).toBe(1024);
        expect(logo.style.width).toBe('744px');
    });

    it('starts fading once the logo has rolled down and rested', () => {
        const { welcome, fading } = givenAWelcome();
        welcome.play();

        jest.advanceTimersByTime(WELCOME_FADE_START_MS - 1);
        expect(fading()).toBe(false);

        jest.advanceTimersByTime(1);
        expect(fading()).toBe(true);
        expect(welcome.hidden).toBe(false);
    });

    it('hides itself and says it is done once it has faded out', () => {
        const { welcome } = givenAWelcome();
        const done = jest.fn();
        welcome.addEventListener(WELCOME_DONE_EVENT, done);
        welcome.play();

        jest.advanceTimersByTime(WELCOME_TOTAL_MS - 1);
        expect(welcome.hidden).toBe(false);
        expect(done).not.toHaveBeenCalled();

        jest.advanceTimersByTime(1);
        expect(welcome.hidden).toBe(true);
        expect(done).toHaveBeenCalledTimes(1);
    });

    it('plays only once when asked again', () => {
        const { welcome } = givenAWelcome();
        const done = jest.fn();
        welcome.addEventListener(WELCOME_DONE_EVENT, done);

        welcome.play();
        jest.advanceTimersByTime(WELCOME_FADE_START_MS);
        welcome.play();
        jest.advanceTimersByTime(WELCOME_TOTAL_MS);

        expect(done).toHaveBeenCalledTimes(1);
    });
});

describe('welcomeLogoScale', () => {
    it('fits the logo into 80 % of the screen width with a whole number of pixels per logo pixel', () => {
        // 80 % of 600 px is 480 px: 2 × 186 = 372 fits, 3 × 186 = 558 does not.
        expect(welcomeLogoScale(600, 1)).toBe(2);
    });

    it('counts device pixels on a screen with more of them per CSS pixel', () => {
        // 80 % of 390 CSS px at 3 device pixels each is 936 device px: 5 × 186 = 930 fits.
        expect(welcomeLogoScale(390, 3)).toBe(5);
    });

    it('draws at least one screen pixel per logo pixel on a very narrow screen', () => {
        expect(welcomeLogoScale(100, 1)).toBe(1);
    });

    it('draws at most 4 CSS pixels per logo pixel on a wide screen', () => {
        expect(welcomeLogoScale(2560, 1)).toBe(4);
        expect(welcomeLogoScale(2560, 2)).toBe(8);
    });
});
