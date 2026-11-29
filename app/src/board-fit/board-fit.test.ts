import { BOARD_SIZE, boardFit, fitBoard, keepBoardFitted } from './board-fit';
import { FakeContext, givenCanvasContexts, givenTheme } from '../fixtures/fixtures';
import type { Theme } from '../theme/theme';

// A 390 × 844 phone held upright: the 88 px left button sits 16 px from the bottom left corner.
const UPRIGHT_PHONE = {
    screen: { width: 390, height: 844 },
    button: { right: 104, top: 740 },
};

// The same phone turned sideways.
const SIDEWAYS_PHONE = {
    screen: { width: 844, height: 390 },
    button: { right: 104, top: 286 },
};

type FitPage = {
    backdrop: HTMLCanvasElement,
    backdropContext: () => FakeContext | undefined,
    controls: HTMLElement,
    theme: Theme,
    scale: () => string,
    top: () => string,
};

function givenAPage(page: { screen: { width: number, height: number }, button?: { right: number, top: number } }): FitPage {
    document.documentElement.style.removeProperty('--board-scale');
    document.documentElement.style.removeProperty('--board-top');
    document.body.innerHTML = `
        <canvas id="backdrop"></canvas>
        <game-controls><button class="touch-control left"></button></game-controls>`;
    const backdrop = document.querySelector('canvas') as HTMLCanvasElement;
    const contexts = givenCanvasContexts();
    const controls = document.querySelector<HTMLElement>('game-controls') as HTMLElement;
    const button = controls.querySelector('.touch-control') as HTMLElement;

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: page.screen.width });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: page.screen.height });
    // jsdom lays nothing out, so every element measures 0 × 0, as hidden controls do in a browser.
    if (page.button) {
        jest.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(page.button.right - 88, page.button.top, 88, 88));
    }

    return {
        backdrop,
        backdropContext: () => contexts.get(backdrop),
        controls,
        theme: givenTheme(),
        scale: () => document.documentElement.style.getPropertyValue('--board-scale'),
        top: () => document.documentElement.style.getPropertyValue('--board-top'),
    };
}

function givenTheScreenTurned(controls: HTMLElement, turned: typeof SIDEWAYS_PHONE): void {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: turned.screen.width });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: turned.screen.height });
    const button = controls.querySelector('.touch-control') as HTMLElement;
    jest.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(turned.button.right - 88, turned.button.top, 88, 88));
}

afterEach(() => {
    jest.restoreAllMocks();
});

describe('boardFit', () => {
    it('fills the height of a wide screen without touch controls, less a 16 px margin above and below', () => {
        const { scale, top } = boardFit({ screen: { width: 1000, height: 700 } });

        expect(BOARD_SIZE.height * scale).toBeCloseTo(700 - 2 * 16);
        expect(top).toBeCloseTo(16);
    });

    it('fills the width of a narrow screen without touch controls and centres the board from top to bottom', () => {
        const { scale, top } = boardFit({ screen: { width: 400, height: 900 } });

        expect(BOARD_SIZE.width * scale).toBeCloseTo(400 - 2 * 16);
        expect(top + BOARD_SIZE.height * scale / 2).toBeCloseTo(900 / 2);
    });

    it('fills the width of an upright phone, less a 16 px margin on each side, centred above the buttons', () => {
        const { scale, top } = boardFit(UPRIGHT_PHONE);

        expect(BOARD_SIZE.width * scale).toBeCloseTo(390 - 2 * 16);
        expect(top + BOARD_SIZE.height * scale / 2).toBeCloseTo(740 / 2);
    });

    it('keeps the board 16 px from the top and 16 px above the buttons when the phone is too short to fill its width', () => {
        const shortPhone = { ...UPRIGHT_PHONE, screen: { width: 390, height: 640 }, button: { right: 104, top: 536 } };

        const { scale, top } = boardFit(shortPhone);

        expect(top).toBeCloseTo(16);
        expect(top + BOARD_SIZE.height * scale).toBeCloseTo(536 - 16);
    });

    it('fits the board between the buttons, 16 px from the top and the bottom, on a phone turned sideways', () => {
        const { scale, top } = boardFit(SIDEWAYS_PHONE);

        expect(top).toBeCloseTo(16);
        expect(top + BOARD_SIZE.height * scale).toBeCloseTo(390 - 16);
        expect(BOARD_SIZE.width * scale).toBeLessThanOrEqual(844 - 2 * (104 + 16));
    });
});

describe('fitBoard', () => {
    it('scales and places the board', () => {
        const { backdrop, controls, theme, scale, top } = givenAPage(UPRIGHT_PHONE);

        fitBoard({ backdrop, controls }, theme);

        expect(Number(scale())).toBeCloseTo(358 / 300);
        expect(parseFloat(top())).toBeCloseTo((740 - 500 * 358 / 300) / 2);
        expect(top()).toMatch(/px$/);
    });

    it('fills a screen without touch controls too', () => {
        const { backdrop, controls, theme, scale, top } = givenAPage({ screen: { width: 1000, height: 700 } });

        fitBoard({ backdrop, controls }, theme);

        expect(Number(scale())).toBeCloseTo(668 / 500);
        expect(top()).toBe('16px');
    });

    it('covers the screen with the page\'s backdrop, in art pixels as big as the board\'s', () => {
        // 1000 × 700: the board is drawn 668 / 500 times its size, so an art pixel of 2 units is 2.672 px
        const { backdrop, controls, theme } = givenAPage({ screen: { width: 1000, height: 700 } });

        fitBoard({ backdrop, controls }, theme);

        expect([backdrop.width, backdrop.height]).toEqual([Math.ceil(1000 / 2.672), Math.ceil(700 / 2.672)]);
        expect(parseFloat(backdrop.style.width)).toBeCloseTo(backdrop.width * 2.672);
        expect(parseFloat(backdrop.style.height)).toBeCloseTo(backdrop.height * 2.672);
        expect(parseFloat(backdrop.style.width)).toBeGreaterThanOrEqual(1000);
        expect(parseFloat(backdrop.style.height)).toBeGreaterThanOrEqual(700);
    });

    it('paints the backdrop\'s bands from the lightest at the top to the darkest at the bottom', () => {
        const { backdrop, backdropContext, controls, theme } = givenAPage({ screen: { width: 1000, height: 700 } });

        fitBoard({ backdrop, controls }, theme);

        const bands = backdropContext()?.filled.filter(rect => rect.w === backdrop.width) ?? [];
        expect(bands.map(band => band.color)).toEqual([...theme.bands].reverse());
        expect(bands.at(-1)?.y).toBeLessThan(backdrop.height);
    });

    it('fits the board and paints the backdrop again when the screen changes size, as when the phone is turned', () => {
        const { backdrop, backdropContext, controls, theme, scale, top } = givenAPage(UPRIGHT_PHONE);
        keepBoardFitted({ backdrop, controls }, theme);
        const paintedBefore = backdropContext()?.filled.length ?? 0;

        givenTheScreenTurned(controls, SIDEWAYS_PHONE);
        window.dispatchEvent(new Event('resize'));

        expect(Number(scale())).toBeCloseTo(boardFit(SIDEWAYS_PHONE).scale);
        expect(parseFloat(top())).toBeCloseTo(boardFit(SIDEWAYS_PHONE).top);
        expect(backdrop.width).toBe(Math.ceil(844 / (2 * boardFit(SIDEWAYS_PHONE).scale)));
        expect(backdropContext()?.filled.length).toBeGreaterThan(paintedBefore);
    });
});
