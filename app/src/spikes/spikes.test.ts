import { GameSpikes, SPIKE_HEIGHT } from './spikes';
import { givenTheme } from '../test/fixtures/fixtures';

const BOARD_WIDTH = 300;
const MOVE_MS = 300;

type SpikesPage = {
    spikes: GameSpikes,
    strips: () => HTMLElement[],
    // The colour of each art pixel of a strip's picture, row by row; undefined where nothing is painted.
    pixels: (strip: HTMLElement) => (string | undefined)[][],
};

function givenSpikes(): SpikesPage {
    document.body.innerHTML = '';
    const spikes = document.createElement('game-spikes') as GameSpikes;
    document.body.append(spikes);
    spikes.setUp({ theme: givenTheme(), boardWidth: BOARD_WIDTH, moveMs: MOVE_MS });
    return {
        spikes,
        strips: () => Array.from(spikes.querySelectorAll<HTMLElement>('.spike-strip')),
        pixels: strip => {
            const [, , width, height] = (strip.querySelector('svg')?.getAttribute('viewBox') ?? '').split(' ').map(Number);
            const rows: (string | undefined)[][] = Array.from({ length: height }, () => Array(width).fill(undefined));
            for (const rect of Array.from(strip.querySelectorAll('rect'))) {
                rows[Number(rect.getAttribute('y'))][Number(rect.getAttribute('x'))] = rect.getAttribute('fill') ?? undefined;
            }
            return rows;
        },
    };
}

describe('GameSpikes', () => {
    it('are 8 board units tall, 4 art pixels', () => {
        expect(SPIKE_HEIGHT).toBe(8);
    });

    it('show a strip pointing down from the top edge and the same strip mirrored at the bottom, 150 art pixels across for a 300 px board', () => {
        const { base, tip } = givenTheme().spike;
        const { strips, pixels } = givenSpikes();

        const [top, bottom] = strips().map(pixels);

        expect(top).toHaveLength(4);
        expect(top[0]).toEqual(Array(150).fill(base));
        expect(top[3][2]).toBe(tip);
        expect(bottom).toEqual([...top].reverse());
    });

    it('make each strip 8 px tall and move it in 4 steps of one art pixel over 300 ms', () => {
        const { strips } = givenSpikes();

        for (const strip of strips()) {
            expect(strip.style.height).toBe('8px');
            expect(strip.style.transitionDuration).toBe('300ms');
            expect(strip.style.transitionTimingFunction).toBe('steps(4)');
        }
    });

    it('start retracted and grow when told to', () => {
        const { spikes } = givenSpikes();
        expect(spikes.classList.contains('grown')).toBe(false);

        spikes.grow();

        expect(spikes.classList.contains('grown')).toBe(true);
    });

    it('retract when told to', () => {
        const { spikes } = givenSpikes();
        spikes.grow();

        spikes.retract();

        expect(spikes.classList.contains('grown')).toBe(false);
    });
});
