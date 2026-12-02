import { within } from '@testing-library/dom';
import { ABOUT_ZOOM_MS, GameAbout } from './about';

type AboutPage = {
    about: GameAbout,
    aboutButton: HTMLButtonElement,
    backButton: () => HTMLElement,
    zooming: () => string[],
};

type Rect = { left: number, top: number, width: number, height: number };

function rectOf(rect: Rect): DOMRect {
    const { left, top, width, height } = rect;
    return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) };
}

// The About button as the menu puts it on a 300 × 500 board: 120 × 44 at (90, 250) within the board.
const ABOUT_BUTTON_ON_THE_BOARD = {
    board: { left: 10, top: 20, width: 300, height: 500 },
    button: { left: 100, top: 270, width: 120, height: 44 },
};

function givenAnAbout(screen: { board: Rect, button: Rect }): AboutPage {
    document.body.innerHTML = `
        <div id="board">
            <button id="about-button">About</button>
            <game-about id="about" hidden></game-about>
        </div>`;
    const about = document.getElementById('about') as GameAbout;
    const aboutButton = document.getElementById('about-button') as HTMLButtonElement;
    jest.spyOn(about, 'getBoundingClientRect').mockReturnValue(rectOf(screen.board));
    jest.spyOn(aboutButton, 'getBoundingClientRect').mockReturnValue(rectOf(screen.button));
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

function pressTab(modifiers: { shiftKey: boolean }): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key: 'Tab', ...modifiers, cancelable: true });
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

describe('GameAbout', () => {
    it('is hidden at first', () => {
        const { about } = givenAnAbout(ABOUT_BUTTON_ON_THE_BOARD);

        expect(about).toBeInstanceOf(GameAbout);
        expect(about.hidden).toBe(true);
    });

    it('shows the logo in its header, the credit line, the build of the test globals and Back when opened', () => {
        const { about, aboutButton, backButton } = givenAnAbout(ABOUT_BUTTON_ON_THE_BOARD);

        about.open(aboutButton);

        expect(about.hidden).toBe(false);
        expect(within(about.querySelector('header') as HTMLElement).queryByRole('img', { name: 'Freefall' })).not.toBeNull();
        expect(within(about).queryByText('Created by Korimsoft in 2019–2026')).not.toBeNull();
        expect(within(about).queryByText('Build test-branch')).not.toBeNull();
        expect(within(about).queryByText('(based on v1)')).not.toBeNull();
        expect(document.activeElement).toBe(backButton());
    });

    it('zooms in from the About button\'s place and size', () => {
        const { about, aboutButton, zooming } = givenAnAbout({
            board: { left: 10, top: 20, width: 300, height: 500 },
            button: { left: 100, top: 270, width: 120, height: 44 },
        });

        about.open(aboutButton);

        expect(zooming()).toEqual(['zooming-in']);
        // the button is 90 / 300 across and 250 / 500 down the board, 120 / 300 wide and 44 / 500 high
        expect(about.style.getPropertyValue('--about-from-x')).toBe('30%');
        expect(about.style.getPropertyValue('--about-from-y')).toBe('50%');
        expect(about.style.getPropertyValue('--about-from-scale-x')).toBe('0.4');
        expect(about.style.getPropertyValue('--about-from-scale-y')).toBe('0.088');
        expect(about.style.animationDuration).toBe(`${ABOUT_ZOOM_MS}ms`);
    });

    it('zooms back out on Back and hides only once it has, giving the focus back to About', () => {
        const { about, aboutButton, backButton, zooming } = givenAnAbout(ABOUT_BUTTON_ON_THE_BOARD);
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
        const { about, aboutButton, zooming } = givenAnAbout(ABOUT_BUTTON_ON_THE_BOARD);
        about.open(aboutButton);

        pressEscape();
        expect(zooming()).toEqual(['zooming-out']);
        jest.advanceTimersByTime(ABOUT_ZOOM_MS);

        expect(about.hidden).toBe(true);
    });

    it.each([{ shiftKey: false }, { shiftKey: true }])('keeps Back selected on Tab with %o', (modifiers) => {
        const { about, aboutButton, backButton } = givenAnAbout(ABOUT_BUTTON_ON_THE_BOARD);
        about.open(aboutButton);

        const event = pressTab(modifiers);

        expect(event.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(backButton());
    });

    it('leaves Tab to the browser once it is closed', () => {
        const { about, aboutButton } = givenAnAbout(ABOUT_BUTTON_ON_THE_BOARD);
        about.open(aboutButton);
        pressEscape();
        jest.advanceTimersByTime(ABOUT_ZOOM_MS);

        const event = pressTab({ shiftKey: false });

        expect(event.defaultPrevented).toBe(false);
    });

    it('ignores Escape while it is closed', () => {
        const { about, aboutButton, zooming } = givenAnAbout(ABOUT_BUTTON_ON_THE_BOARD);
        about.open(aboutButton);
        pressEscape();
        jest.advanceTimersByTime(ABOUT_ZOOM_MS);

        pressEscape();

        expect(zooming()).toEqual([]);
        expect(jest.getTimerCount()).toBe(0);
    });

    it('keeps one header and one Back button when it is moved', () => {
        const { about } = givenAnAbout(ABOUT_BUTTON_ON_THE_BOARD);

        document.body.append(about);

        expect(about.querySelectorAll('header')).toHaveLength(1);
        expect(within(about).getAllByRole('button', { hidden: true })).toHaveLength(1);
    });
});
