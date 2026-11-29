import { BOARD_SIZE, boardFit, fitBoard, keepBoardFitted } from './board-fit';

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
    canvas: HTMLCanvasElement,
    controls: HTMLElement,
    scale: () => string,
    top: () => string,
};

function givenAPage(page: { screen: { width: number, height: number }, button?: { right: number, top: number }, pixelRatio: number }): FitPage {
    document.documentElement.style.removeProperty('--board-scale');
    document.documentElement.style.removeProperty('--board-top');
    document.body.innerHTML = `
        <canvas></canvas>
        <game-controls><button class="touch-control left"></button></game-controls>`;
    const canvas = document.querySelector('canvas') as HTMLCanvasElement;
    const controls = document.querySelector<HTMLElement>('game-controls') as HTMLElement;
    const button = controls.querySelector('.touch-control') as HTMLElement;

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: page.screen.width });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: page.screen.height });
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: page.pixelRatio });
    // jsdom lays nothing out, so every element measures 0 × 0, as hidden controls do in a browser.
    if (page.button) {
        jest.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(page.button.right - 88, page.button.top, 88, 88));
    }

    return {
        canvas,
        controls,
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
    it('scales and places the board and gives the canvas one pixel per screen pixel', () => {
        const { canvas, controls, scale, top } = givenAPage({ ...UPRIGHT_PHONE, pixelRatio: 3 });

        fitBoard({ canvas, controls });

        expect(Number(scale())).toBeCloseTo(358 / 300);
        expect(parseFloat(top())).toBeCloseTo((740 - 500 * 358 / 300) / 2);
        expect(top()).toMatch(/px$/);
        expect(canvas.width).toBe(358 * 3);
        expect(canvas.height).toBe(Math.round(500 * (358 / 300) * 3));
    });

    it('fills a screen without touch controls too', () => {
        const { canvas, controls, scale, top } = givenAPage({ screen: { width: 1000, height: 700 }, pixelRatio: 1 });

        fitBoard({ canvas, controls });

        expect(Number(scale())).toBeCloseTo(668 / 500);
        expect(top()).toBe('16px');
        expect(canvas.width).toBe(Math.round(300 * 668 / 500));
        expect(canvas.height).toBe(668);
    });

    it('fits the board again when the screen changes size, as when the phone is turned', () => {
        const { canvas, controls, scale, top } = givenAPage({ ...UPRIGHT_PHONE, pixelRatio: 1 });
        keepBoardFitted({ canvas, controls });

        givenTheScreenTurned(controls, SIDEWAYS_PHONE);
        window.dispatchEvent(new Event('resize'));

        expect(Number(scale())).toBeCloseTo(boardFit(SIDEWAYS_PHONE).scale);
        expect(parseFloat(top())).toBeCloseTo(boardFit(SIDEWAYS_PHONE).top);
    });
});
