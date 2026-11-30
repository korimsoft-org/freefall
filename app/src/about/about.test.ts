import { within } from '@testing-library/dom';
import { ABOUT_ZOOM_MS, GameAbout } from './about';

type AboutPage = {
    about: GameAbout,
    aboutButton: HTMLButtonElement,
    backButton: () => HTMLElement,
    zooming: () => string[],
};

function rectOf(left: number, top: number, width: number, height: number): DOMRect {
    return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) };
}

// The About button as the menu puts it on the 300 × 500 board: 120 × 44 at (90, 250).
function givenAnAbout(): AboutPage {
    document.body.innerHTML = `
        <div id="board">
            <button id="about-button">About</button>
            <game-about id="about" hidden><img class="about-logo" src="./resources/images/logo.svg" alt="Freefall"></game-about>
        </div>`;
    const about = document.getElementById('about') as GameAbout;
    const aboutButton = document.getElementById('about-button') as HTMLButtonElement;
    jest.spyOn(about, 'getBoundingClientRect').mockReturnValue(rectOf(10, 20, 300, 500));
    jest.spyOn(aboutButton, 'getBoundingClientRect').mockReturnValue(rectOf(100, 270, 120, 44));
    return {
        about,
        aboutButton,
        backButton: () => within(about).getByRole('button', { name: 'Back' }),
        zooming: () => ['zooming-in', 'zooming-out'].filter(name => about.classList.contains(name)),
    };
}

function pressEscape(): void {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
});

describe('GameAbout', () => {
    it('is hidden at first', () => {
        const { about } = givenAnAbout();

        expect(about).toBeInstanceOf(GameAbout);
        expect(about.hidden).toBe(true);
    });

    it('shows the logo in its header, the credit line and Back when opened', () => {
        const { about, aboutButton, backButton } = givenAnAbout();

        about.open(aboutButton);

        expect(about.hidden).toBe(false);
        expect(within(about.querySelector('header') as HTMLElement).getByRole('img', { name: 'Freefall' })).toBeTruthy();
        expect(within(about).getByText('Created by Korimsoft in 2019–2026')).toBeTruthy();
        expect(document.activeElement).toBe(backButton());
    });

    it('zooms in from the About button\'s place and size', () => {
        const { about, aboutButton, zooming } = givenAnAbout();

        about.open(aboutButton);

        expect(zooming()).toEqual(['zooming-in']);
        expect(about.style.getPropertyValue('--about-from-x')).toBe('30%');
        expect(about.style.getPropertyValue('--about-from-y')).toBe('50%');
        expect(about.style.getPropertyValue('--about-from-scale-x')).toBe('0.4');
        expect(about.style.getPropertyValue('--about-from-scale-y')).toBe('0.088');
        expect(about.style.animationDuration).toBe(`${ABOUT_ZOOM_MS}ms`);
    });

    it('zooms back out on Back and hides only once it has, giving the focus back to About', () => {
        const { about, aboutButton, backButton, zooming } = givenAnAbout();
        about.open(aboutButton);

        backButton().click();
        expect(zooming()).toEqual(['zooming-out']);
        jest.advanceTimersByTime(ABOUT_ZOOM_MS - 1);
        expect(about.hidden).toBe(false);

        jest.advanceTimersByTime(1);
        expect(about.hidden).toBe(true);
        expect(zooming()).toEqual([]);
        expect(document.activeElement).toBe(aboutButton);
    });

    it('zooms back out on Escape', () => {
        const { about, aboutButton, zooming } = givenAnAbout();
        about.open(aboutButton);

        pressEscape();
        expect(zooming()).toEqual(['zooming-out']);
        jest.advanceTimersByTime(ABOUT_ZOOM_MS);

        expect(about.hidden).toBe(true);
    });

    it('ignores Escape while it is closed', () => {
        const { about, aboutButton, zooming } = givenAnAbout();
        about.open(aboutButton);
        pressEscape();
        jest.advanceTimersByTime(ABOUT_ZOOM_MS);

        pressEscape();

        expect(zooming()).toEqual([]);
        expect(jest.getTimerCount()).toBe(0);
    });

    it('keeps one header and one Back button when it is moved', () => {
        const { about } = givenAnAbout();

        document.body.append(about);

        expect(about.querySelectorAll('header')).toHaveLength(1);
        expect(within(about).getAllByRole('button', { hidden: true })).toHaveLength(1);
    });
});
