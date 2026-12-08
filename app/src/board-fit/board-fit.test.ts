import { BOARD_MARGIN, boardFit, fitBoard, keepBoardFitted } from './board-fit';
import type { BoardFit, FitView, Room } from './board-fit';
import { givenTheme, pixelAt, pixelsOf } from '../test/fixtures/fixtures';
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
    return scale * pixelRatio;
}

type FitPage = {
    view: FitView,
    canvas: HTMLCanvasElement,
    backdrop: HTMLCanvasElement,
    controls: HTMLElement,
    theme: Theme,
    scale: () => string,
    artRendering: () => string,
    top: () => string,
    left: () => string,
};

function givenAPage(page: { screen: { width: number, height: number }, pixelRatio: number, button?: { right: number, top: number } }): FitPage {
    document.documentElement.style.removeProperty('--board-scale');
    document.documentElement.style.removeProperty('--board-top');
    document.body.innerHTML = `
        <canvas id="backdrop"></canvas>
        <canvas id="canvas"></canvas>
        <game-controls><button class="touch-control left"></button></game-controls>`;
    const backdrop = document.querySelector('#backdrop') as HTMLCanvasElement;
    const canvas = document.querySelector('#canvas') as HTMLCanvasElement;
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
        view: { canvas, backdrop, controls },
        canvas,
        backdrop,
        controls,
        theme: givenTheme(),
        scale: () => document.documentElement.style.getPropertyValue('--board-scale'),
        artRendering: () => document.documentElement.style.getPropertyValue('--art-rendering'),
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
    it.each([
        ['an upright phone', UPRIGHT_PHONE],
        ['a sideways phone', SIDEWAYS_PHONE],
        ['a 1000 × 900 screen at 2 device pixels per CSS pixel', { screen: { width: 1000, height: 900 }, pixelRatio: 2 }],
    ])('keeps an art pixel on whole device pixels, one canvas pixel each, where that leaves the board at least 85%% of the size that fits: on %s', (_screen: string, room: Room) => {
        const fit: BoardFit = boardFit(room, GAME_LAYOUT);
        const covered: number = devicePixelsPerArtPixel(fit.scale, room.pixelRatio);

        expect(covered).toBe(Math.round(covered));
        expect(fit.canvasScale).toBe(1);
    });

    it('fills a 1000 × 700 desktop screen, where 668 / 520 = 1.285 fits and 1 device pixel an art pixel would waste too much, with 2 canvas pixels per art pixel and one device pixel to spare', () => {
        const fit: BoardFit = boardFit(DESKTOP, GAME_LAYOUT);

        expect(fit.scale).toBeCloseTo(668 / 520 - 1 / 320);
        expect(fit.canvasScale).toBe(2);
    });

    it('draws the canvases at the next whole number above the device pixels an art pixel covers: 2 for 1.5 · 1.285 = 1.927', () => {
        const fit: BoardFit = boardFit({ ...DESKTOP, pixelRatio: 1.5 }, GAME_LAYOUT);

        expect(fit.scale).toBeCloseTo(668 / 520 - 1 / (1.5 * 320));
        expect(fit.canvasScale).toBe(2);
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
        // 358 / 320 would fit; 3 device pixels an art pixel is 1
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
        const { view, theme, scale, top, left } = givenAPage(UPRIGHT_PHONE);

        fitBoard(view, theme, GAME_LAYOUT);

        expect(scale()).toBe('1');
        expect(top()).toBe(`${boardFit(UPRIGHT_PHONE, GAME_LAYOUT).top}px`);
        expect(left()).toBe(`${boardFit(UPRIGHT_PHONE, GAME_LAYOUT).left}px`);
    });

    it('gives the board\'s canvas one pixel per art pixel, scaled up sharp, where an art pixel covers whole device pixels', () => {
        const { view, canvas, theme, artRendering } = givenAPage(UPRIGHT_PHONE);

        fitBoard(view, theme, GAME_LAYOUT);

        expect([canvas.width, canvas.height]).toEqual([300, 500]);
        expect(artRendering()).toBe('pixelated');
    });

    it('gives the board\'s canvas 2 pixels per art pixel, shrunk smoothly, where it fills a 1000 × 700 screen', () => {
        const { view, canvas, theme, artRendering } = givenAPage(DESKTOP);

        fitBoard(view, theme, GAME_LAYOUT);

        expect([canvas.width, canvas.height]).toEqual([600, 1000]);
        expect(artRendering()).toBe('auto');
    });

    it('paints the page\'s backdrop at 2 canvas pixels per art pixel where it fills a 1000 × 700 screen', () => {
        const { view, backdrop, theme } = givenAPage(DESKTOP);
        const artPixelSize: number = boardFit(DESKTOP, GAME_LAYOUT).scale;
        const artWidth: number = Math.ceil(1000 / artPixelSize);

        fitBoard(view, theme, GAME_LAYOUT);

        expect([backdrop.width, backdrop.height]).toEqual([2 * artWidth, 2 * Math.ceil(700 / artPixelSize)]);
        expect(parseFloat(backdrop.style.width)).toBeCloseTo(artWidth * artPixelSize);
        const ditheredRow: string[] = pixelsOf(backdrop).find(row => new Set(row).size > 1) ?? [];
        expect(ditheredRow.filter((color, x) => x % 2 === 1 && color !== ditheredRow[x - 1])).toEqual([]);
        expect(new Set(ditheredRow).size).toBe(2);
    });

    it('fills a screen without touch controls too', () => {
        const { view, theme, scale, top, left } = givenAPage(DESKTOP);

        const fit: BoardFit = boardFit(DESKTOP, GAME_LAYOUT);

        fitBoard(view, theme, GAME_LAYOUT);

        expect(Number(scale())).toBe(fit.scale);
        expect([top(), left()]).toEqual([`${fit.top}px`, `${fit.left}px`]);
    });

    it('covers the screen with the page\'s backdrop, in art pixels as big as the board\'s', () => {
        // 1000 × 900 at 2 device pixels a CSS pixel: an art pixel of 3 device pixels is 1.5 CSS pixels
        const { view, backdrop, theme } = givenAPage({ screen: { width: 1000, height: 900 }, pixelRatio: 2 });

        fitBoard(view, theme, GAME_LAYOUT);

        expect([backdrop.width, backdrop.height]).toEqual([667, 600]);
        expect(backdrop.style.width).toBe('1000.5px');
        expect(backdrop.style.height).toBe('900px');
    });

    it('paints the backdrop\'s bands from the lightest at the top to the darkest at the bottom', () => {
        const { view, backdrop, theme } = givenAPage(DESKTOP);

        fitBoard(view, theme, GAME_LAYOUT);

        // 8 bands of 1092 / 8 = 136.5 canvas rows; the middle row of each is out of reach of the dithered seams
        const bandMiddles = theme.backgroundBands.map((_, i) => Math.floor((i + 0.5) * backdrop.height / 8));
        expect(bandMiddles.map(y => pixelAt(backdrop, { x: 0, y }))).toEqual([...theme.backgroundBands].reverse());
        expect(pixelAt(backdrop, { x: backdrop.width - 1, y: backdrop.height - 1 })).toBe(theme.backgroundBands[0]);
    });

    it('fits the board and paints the backdrop again when the screen changes size, as when the phone is turned', () => {
        const { view, backdrop, controls, theme, scale, top } = givenAPage(UPRIGHT_PHONE);
        keepBoardFitted(view, theme, GAME_LAYOUT);

        givenTheScreenTurned(controls, SIDEWAYS_PHONE);
        window.dispatchEvent(new Event('resize'));

        expect(Number(scale())).toBeCloseTo(boardFit(SIDEWAYS_PHONE, GAME_LAYOUT).scale);
        expect(parseFloat(top())).toBeCloseTo(boardFit(SIDEWAYS_PHONE, GAME_LAYOUT).top);
        expect(backdrop.width).toBe(Math.ceil(PHONE_HEIGHT / boardFit(SIDEWAYS_PHONE, GAME_LAYOUT).scale));
        // a canvas is cleared when its size changes, so this pixel shows it was painted again
        expect(pixelAt(backdrop, { x: backdrop.width - 1, y: backdrop.height - 1 })).toBe(theme.backgroundBands[0]);
    });
});
