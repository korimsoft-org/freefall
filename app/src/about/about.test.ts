import { within } from '@testing-library/dom';
import { GameAbout } from './about';
import { ZOOM_SCREEN_MS } from '../zoom-screen/zoom-screen';

type AboutPage = {
    about: GameAbout,
    aboutButton: HTMLButtonElement,
    backButton: () => HTMLElement,
};

function givenAnAbout(): AboutPage {
    document.body.innerHTML = `
        <div id="board">
            <button id="about-button">About</button>
            <game-about id="about" hidden></game-about>
        </div>`;
    const about: GameAbout = document.getElementById('about') as GameAbout;
    return {
        about,
        aboutButton: document.getElementById('about-button') as HTMLButtonElement,
        backButton: () => within(about).getByRole('button', { name: 'Back' }),
    };
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('GameAbout', () => {
    it('is hidden at first', () => {
        const { about } = givenAnAbout();

        expect(about).toBeInstanceOf(GameAbout);
        expect(about.hidden).toBe(true);
    });

    it('shows the logo in its header, the credit line, the build of the test globals and Back when opened', () => {
        const { about, aboutButton, backButton } = givenAnAbout();

        about.open(aboutButton);

        expect(about.hidden).toBe(false);
        expect(about.classList.contains('zooming-in')).toBe(true);
        expect(within(about.querySelector('header') as HTMLElement).queryByRole('img', { name: 'Freefall' })).not.toBeNull();
        expect(within(about).queryByText('Created by Korimsoft in 2019–2026')).not.toBeNull();
        expect(within(about).queryByText('Build test-branch')).not.toBeNull();
        expect(within(about).queryByText('(based on v1)')).not.toBeNull();
        expect(document.activeElement).toBe(backButton());
    });

    it('zooms back out on Back, giving the focus back to About', () => {
        const { about, aboutButton, backButton } = givenAnAbout();
        about.open(aboutButton);

        backButton().click();
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        expect(about.hidden).toBe(true);
        expect(document.activeElement).toBe(aboutButton);
    });

    it('keeps one header and one Back button when it is moved', () => {
        const { about } = givenAnAbout();

        document.body.append(about);

        expect(about.querySelectorAll('header')).toHaveLength(1);
        expect(within(about).getAllByRole('button', { hidden: true })).toHaveLength(1);
    });
});
