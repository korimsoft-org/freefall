import { BOARD_MARGIN, boardFit, fitBoard, keepBoardFitted } from './board-fit';
import { givenTheme, pixelAt } from '../test/fixtures/fixtures';
import { GAME_LAYOUT } from '../test/fixtures/layout';
import type { Theme } from '../theme/theme';

const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 844;
const BUTTON_SIZE = 88;
const BUTTON_MARGIN = 16;
const BUTTON_RIGHT = BUTTON_MARGIN + BUTTON_SIZE;

const UPRIGHT_PHONE = {
    screen: { width: PHONE_WIDTH, height: PHONE_HEIGHT },
    pixelRatio: 3,
    button: { right: BUTTON_RIGHT, top: PHONE_HEIGHT - BUTTON_MARGIN - BUTTON_SIZE },
};

const SIDEWAYS_PHONE = {
    screen: { width: PHONE_HEIGHT, height: PHONE_WIDTH },
    pixelRatio: 3,
    button: { right: BUTTON_RIGHT, top: PHONE_WIDTH - BUTTON_MARGIN - BUTTON_SIZE },
};

const SHORT_PHONE_HEIGHT = 640;

const SHORT_PHONE = {
    ...UPRIGHT_PHONE,
    screen: { width: PHONE_WIDTH, height: SHORT_PHONE_HEIGHT },
    button: { right: BUTTON_RIGHT, top: SHORT_PHONE_HEIGHT - BUTTON_MARGIN - BUTTON_SIZE },
};

const DESKTOP = { screen: { width: 1000, height: 700 }, pixelRatio: 1 };

function frameEdges(fit: { scale: number, top: number, left: number }): { top: number, bottom: number, left: number, right: number } {
    const frame = GAME_LAYOUT.boardFrame * fit.scale;
    return {
        top: fit.top - frame,
        bottom: fit.top + GAME_LAYOUT.board.height * fit.scale + frame,
        left: fit.left - frame,
        right: fit.left + GAME_LAYOUT.board.width * fit.scale + frame,
    };
}

function devicePixelsPerArtPixel(scale: number, pixelRatio: number): number {
    return 2 * scale * pixelRatio;
}

type FitPage = {
    backdrop: HTMLCanvasElement,
    controls: HTMLElement,
    theme: Theme,
    scale: () => string,
    top: () => string,
    left: () => string,
};

function givenAPage(page: { screen: { width: number, height: number }, pixelRatio: number, button?: { right: number, top: number } }): FitPage {
    document.documentElement.style.removeProperty('--board-scale');
    document.documentElement.style.removeProperty('--board-top');
    document.body.innerHTML = `
        <canvas id="backdrop"></canvas>
        <game-controls><button class="touch-control left"></button></game-controls>`;
    const backdrop = document.querySelector('canvas') as HTMLCanvasElement;
    const controls = document.querySelector<HTMLElement>('game-controls') as HTMLElement;
    const button = controls.querySelector('.touch-control') as HTMLElement;

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: page.screen.width });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: page.screen.height });
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: page.pixelRatio });
    // jsdom lays nothing out, so every element measures 0 × 0, as hidden controls do in a browser.
    if (page.button) {
        jest.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(page.button.right - BUTTON_SIZE, page.button.top, BUTTON_SIZE, BUTTON_SIZE));
    }

    return {
        backdrop,
        controls,
        theme: givenTheme(),
        scale: () => document.documentElement.style.getPropertyValue('--board-scale'),
        top: () => document.documentElement.style.getPropertyValue('--board-top'),
        left: () => document.documentElement.style.getPropertyValue('--board-left'),
    };
}

function givenTheScreenTurned(controls: HTMLElement, turned: typeof SIDEWAYS_PHONE): void {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: turned.screen.width });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: turned.screen.height });
    const button = controls.querySelector('.touch-control') as HTMLElement;
    jest.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(turned.button.right - BUTTON_SIZE, turned.button.top, BUTTON_SIZE, BUTTON_SIZE));
}

afterEach(() => {
    jest.restoreAllMocks();
});

describe('boardFit', () => {
    it('makes an art pixel cover a whole number of device pixels', () => {
        for (const room of [DESKTOP, { ...DESKTOP, pixelRatio: 1.5 }, UPRIGHT_PHONE, SIDEWAYS_PHONE]) {
            const covered = devicePixelsPerArtPixel(boardFit(room, GAME_LAYOUT).scale, room.pixelRatio);

            expect(covered).toBeCloseTo(Math.round(covered));
        }
    });

    it('draws an art pixel in 2 device pixels on a 1000 × 700 desktop screen, where 2.672 would fit, and pads the rest', () => {
        // 668 px tall would be 2.672 px an art pixel
        const { scale, top, left } = boardFit(DESKTOP, GAME_LAYOUT);

        expect(scale).toBe(1);
        expect(top).toBe((700 - 500) / 2);
        expect(left).toBe((1000 - 300) / 2);
    });

    it('draws an art pixel in at least one device pixel, even on a screen too small for the whole board', () => {
        const { scale } = boardFit({ screen: { width: 100, height: 100 }, pixelRatio: 1 }, GAME_LAYOUT);

        expect(devicePixelsPerArtPixel(scale, 1)).toBe(1);
    });

    it('places the board on whole device pixels, centred to within half a device pixel', () => {
        const room = { screen: { width: 1001, height: 703 }, pixelRatio: 2 };

        const { scale, top, left } = boardFit(room, GAME_LAYOUT);

        expect(Number.isInteger(top * 2) && Number.isInteger(left * 2)).toBe(true);
        expect(Math.abs(top + GAME_LAYOUT.board.height * scale / 2 - 703 / 2)).toBeLessThanOrEqual(0.25);
        expect(Math.abs(left + GAME_LAYOUT.board.width * scale / 2 - 1001 / 2)).toBeLessThanOrEqual(0.25);
    });

    it('fills the width of an upright phone, frame included, as far as whole device pixels allow, centred above the buttons', () => {
        // 358 / 320 would fit; 6 device pixels an art pixel is 1
        const { scale, top } = boardFit(UPRIGHT_PHONE, GAME_LAYOUT);

        expect(scale).toBe(1);
        expect(top + GAME_LAYOUT.board.height * scale / 2).toBeCloseTo(UPRIGHT_PHONE.button.top / 2, 0);
    });

    it('keeps the board\'s frame at least 16 px from the top and above the buttons when the phone is too short to fill its width', () => {
        const { top, bottom } = frameEdges(boardFit(SHORT_PHONE, GAME_LAYOUT));

        expect(top).toBeGreaterThanOrEqual(BUTTON_MARGIN);
        expect(bottom).toBeLessThanOrEqual(SHORT_PHONE.button.top - BUTTON_MARGIN);
    });

    it('fits the board and its frame between the buttons, at least 16 px from the top and the bottom, on a phone turned sideways', () => {
        const { top, bottom, left, right } = frameEdges(boardFit(SIDEWAYS_PHONE, GAME_LAYOUT));

        expect(top).toBeGreaterThanOrEqual(BUTTON_MARGIN);
        expect(bottom).toBeLessThanOrEqual(PHONE_WIDTH - BUTTON_MARGIN);
        expect(left).toBeGreaterThanOrEqual(BUTTON_RIGHT + BUTTON_MARGIN);
        expect(right).toBeLessThanOrEqual(PHONE_HEIGHT - BUTTON_RIGHT - BUTTON_MARGIN);
    });

    it('keeps the board\'s frame at least 16 px from the edges of a screen without touch controls', () => {
        const room = { screen: { width: 340, height: 900 }, pixelRatio: 2 };

        const { top, bottom, left, right } = frameEdges(boardFit(room, GAME_LAYOUT));

        expect(left).toBeGreaterThanOrEqual(BOARD_MARGIN);
        expect(right).toBeLessThanOrEqual(340 - BOARD_MARGIN);
        expect(top).toBeGreaterThanOrEqual(BOARD_MARGIN);
        expect(bottom).toBeLessThanOrEqual(900 - BOARD_MARGIN);
    });
});

describe('fitBoard', () => {
    it('scales and places the board, on the phone\'s device pixels', () => {
        const { backdrop, controls, theme, scale, top, left } = givenAPage(UPRIGHT_PHONE);

        fitBoard({ backdrop, controls }, theme, GAME_LAYOUT);

        expect(scale()).toBe('1');
        expect(top()).toBe(`${boardFit(UPRIGHT_PHONE, GAME_LAYOUT).top}px`);
        expect(left()).toBe(`${boardFit(UPRIGHT_PHONE, GAME_LAYOUT).left}px`);
    });

    it('fills a screen without touch controls too', () => {
        const { backdrop, controls, theme, scale, top, left } = givenAPage(DESKTOP);

        fitBoard({ backdrop, controls }, theme, GAME_LAYOUT);

        expect(scale()).toBe('1');
        expect(top()).toBe('100px');
        expect(left()).toBe('350px');
    });

    it('covers the screen with the page\'s backdrop, in art pixels as big as the board\'s', () => {
        // 1000 × 700 at 2 device pixels a CSS pixel: an art pixel of 5 device pixels is 2.5 CSS pixels
        const { backdrop, controls, theme } = givenAPage({ ...DESKTOP, pixelRatio: 2 });

        fitBoard({ backdrop, controls }, theme, GAME_LAYOUT);

        expect([backdrop.width, backdrop.height]).toEqual([400, 280]);
        expect(backdrop.style.width).toBe('1000px');
        expect(backdrop.style.height).toBe('700px');
        expect(parseFloat(backdrop.style.width)).toBeGreaterThanOrEqual(1000);
        expect(parseFloat(backdrop.style.height)).toBeGreaterThanOrEqual(700);
    });

    it('paints the backdrop\'s bands from the lightest at the top to the darkest at the bottom', () => {
        const { backdrop, controls, theme } = givenAPage(DESKTOP);

        fitBoard({ backdrop, controls }, theme, GAME_LAYOUT);

        // 8 bands of 350 / 8 = 43.75 rows; the middle row of each is out of reach of the dithered seams
        const bandMiddles = theme.backgroundBands.map((_, i) => Math.floor((i + 0.5) * backdrop.height / 8));
        expect(bandMiddles.map(y => pixelAt(backdrop, 0, y))).toEqual([...theme.backgroundBands].reverse());
        expect(pixelAt(backdrop, backdrop.width - 1, backdrop.height - 1)).toBe(theme.backgroundBands[0]);
    });

    it('fits the board and paints the backdrop again when the screen changes size, as when the phone is turned', () => {
        const { backdrop, controls, theme, scale, top } = givenAPage(UPRIGHT_PHONE);
        keepBoardFitted({ backdrop, controls }, theme, GAME_LAYOUT);

        givenTheScreenTurned(controls, SIDEWAYS_PHONE);
        window.dispatchEvent(new Event('resize'));

        expect(Number(scale())).toBeCloseTo(boardFit(SIDEWAYS_PHONE, GAME_LAYOUT).scale);
        expect(parseFloat(top())).toBeCloseTo(boardFit(SIDEWAYS_PHONE, GAME_LAYOUT).top);
        expect(backdrop.width).toBe(Math.ceil(PHONE_HEIGHT / (2 * boardFit(SIDEWAYS_PHONE, GAME_LAYOUT).scale)));
        // a canvas is cleared when its size changes, so this pixel shows it was painted again
        expect(pixelAt(backdrop, backdrop.width - 1, backdrop.height - 1)).toBe(theme.backgroundBands[0]);
    });
});
