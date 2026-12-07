import { defineOnce } from '../custom-element/custom-element';
import { ZOOM_SCREEN_CLASS, ZOOM_SCREEN_MS } from './zoom-screen';
import { ZoomScreenElement } from './zoom-screen-element';

class TestScreenElement extends ZoomScreenElement {
    connectedCallback(): void {
        super.connectedCallback();
        this.innerHTML = '<button class="back">Back</button>';
        this.querySelector('.back')?.addEventListener('click', this.onBack);
    }
}

const TestScreen = defineOnce('test-zoom-screen', TestScreenElement);

type ScreenPage = {
    screen: TestScreenElement,
    origin: HTMLButtonElement,
};

function givenAScreen(): ScreenPage {
    const origin: HTMLButtonElement = document.createElement('button');
    const screen: TestScreenElement = new TestScreen();
    screen.hidden = true;
    document.body.replaceChildren(origin, screen);
    return { screen, origin };
}

describe('ZoomScreenElement', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => {
        jest.clearAllTimers();
        jest.useRealTimers();
    });

    it('is a zoom screen in small text', () => {
        const { screen } = givenAScreen();

        expect([...screen.classList]).toEqual([ZOOM_SCREEN_CLASS, 'text-small']);
    });

    it('shows itself when opened', () => {
        const { screen, origin } = givenAScreen();

        screen.open(origin);

        expect(screen.hidden).toBe(false);
    });

    it('hides itself once the zoom has run after Back is clicked, and gives the focus back to the control it was opened from', () => {
        const { screen, origin } = givenAScreen();
        screen.open(origin);

        (screen.querySelector('.back') as HTMLButtonElement).click();
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        expect(screen.hidden).toBe(true);
        expect(document.activeElement).toBe(origin);
    });
});
