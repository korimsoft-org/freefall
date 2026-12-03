import { within } from '@testing-library/dom';
import { GameLicenses, LICENSES_SCROLL_STEP } from './licenses';
import { ZOOM_SCREEN_MS } from '../zoom-screen/zoom-screen';

type LicensesPage = {
    licenses: GameLicenses,
    licensesButton: HTMLButtonElement,
    backButton: () => HTMLElement,
    list: () => HTMLElement,
};

function givenLicenses(): LicensesPage {
    document.body.innerHTML = `
        <div id="board">
            <button id="licenses-button">Licenses</button>
            <game-licenses id="licenses" hidden></game-licenses>
        </div>`;
    const licenses: GameLicenses = document.getElementById('licenses') as GameLicenses;
    return {
        licenses,
        licensesButton: document.getElementById('licenses-button') as HTMLButtonElement,
        backButton: () => within(licenses).getByRole('button', { name: 'Back' }),
        list: () => licenses.querySelector('.licenses-list') as HTMLElement,
    };
}

function press(key: string): KeyboardEvent {
    const event: KeyboardEvent = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    (document.activeElement ?? document).dispatchEvent(event);
    return event;
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('GameLicenses', () => {
    it('is hidden at first', () => {
        const { licenses } = givenLicenses();

        expect(licenses).toBeInstanceOf(GameLicenses);
        expect(licenses.hidden).toBe(true);
    });

    it('shows the name, version, license and text of each third-party package of the stub, and focuses Back when opened', () => {
        const { licenses, licensesButton, backButton } = givenLicenses();

        licenses.open(licensesButton);

        expect(licenses.hidden).toBe(false);
        expect(within(licenses).queryByText('Licenses')).not.toBeNull();
        expect(within(licenses).queryByText('pixel-font 1.0.0')).not.toBeNull();
        expect(within(licenses).queryByText('OFL-1.1')).not.toBeNull();
        expect(within(licenses).queryByText('Copyright 2012 The Pixel Font Authors')).not.toBeNull();
        expect(within(licenses).queryByText('tiny-templates 2.3.4')).not.toBeNull();
        expect(within(licenses).queryByText('BSD-3-Clause')).not.toBeNull();
        expect(document.activeElement).toBe(backButton());
    });

    it('joins the lines of each paragraph of a license text, so they wrap to the width of the board', () => {
        const { licenses, licensesButton } = givenLicenses();

        licenses.open(licensesButton);

        expect(within(licenses).queryByText('Copyright 2017 Tiny Templates All rights reserved.')).not.toBeNull();
        expect(within(licenses).queryByText('Use it freely.')).not.toBeNull();
    });

    it('sets the license texts in the tiny size and leaves each package name in the screen\'s small size, so it marks where a license starts', () => {
        const { licenses, licensesButton } = givenLicenses();

        licenses.open(licensesButton);

        expect(within(licenses).getByText('Use it freely.').classList.contains('text-tiny')).toBe(true);
        expect(within(licenses).getByText('pixel-font 1.0.0').classList.contains('text-small')).toBe(true);
    });

    it('zooms back out on Back, giving the focus back to Licenses', () => {
        const { licenses, licensesButton, backButton } = givenLicenses();
        licenses.open(licensesButton);

        backButton().click();
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        expect(licenses.hidden).toBe(true);
        expect(document.activeElement).toBe(licensesButton);
    });

    it.each([
        ['ArrowDown', 100, 100 + LICENSES_SCROLL_STEP],
        ['ArrowUp', 100, 100 - LICENSES_SCROLL_STEP],
    ])('scrolls the text one step on %s, from %i to %i, keeping the focus on Back', (key, from, to) => {
        const { licenses, licensesButton, backButton, list } = givenLicenses();
        licenses.open(licensesButton);
        list().scrollTop = from;

        const event: KeyboardEvent = press(key);

        expect(event.defaultPrevented).toBe(true);
        expect(list().scrollTop).toBe(to);
        expect(document.activeElement).toBe(backButton());
    });

    it('starts at the top of the text each time it opens', () => {
        const { licenses, licensesButton, backButton, list } = givenLicenses();
        licenses.open(licensesButton);
        list().scrollTop = 200;
        backButton().click();
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        licenses.open(licensesButton);

        expect(list().scrollTop).toBe(0);
    });
});
