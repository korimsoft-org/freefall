import type { FireColors } from '../theme/theme';
import type { PixelGrid } from '../pixel-art/pixel-art';
import { FLAME_TRACE_PUFFS } from './flame-trace';
import { flameTraceFrames, puffPixels } from './flame-trace-pixels';

const FLAME: FireColors = { red: '#ff0000', orange: '#ff8000', yellow: '#ffff00' };

describe('puffPixels', () => {
    it('fills a 2 × 2 puff completely', () => {
        const grid: PixelGrid = puffPixels(2, '#ff0000');

        expect(grid).toEqual([['#ff0000', '#ff0000'], ['#ff0000', '#ff0000']]);
    });

    it('leaves the corners of a 7 × 7 puff empty and fills its middle row', () => {
        const grid: PixelGrid = puffPixels(7, '#ff0000');

        expect([grid[0][0], grid[0][6], grid[6][0], grid[6][6]]).toEqual([null, null, null, null]);
        expect(grid[3]).toEqual(Array(7).fill('#ff0000'));
    });
});

describe('flameTraceFrames', () => {
    it('paints the first frame\'s puffs in their own heat colours: yellow, orange, red, red', () => {
        const frames: PixelGrid[][] = flameTraceFrames(FLAME);

        expect(frames[0]).toEqual(FLAME_TRACE_PUFFS.map(puff => puffPixels(puff.diameter, FLAME[puff.heat])));
    });

    it('swaps yellow and orange in the second frame: orange, yellow, red, red', () => {
        const frames: PixelGrid[][] = flameTraceFrames(FLAME);

        expect(frames[1]).toEqual([
            puffPixels(FLAME_TRACE_PUFFS[0].diameter, FLAME.orange),
            puffPixels(FLAME_TRACE_PUFFS[1].diameter, FLAME.yellow),
            puffPixels(FLAME_TRACE_PUFFS[2].diameter, FLAME.red),
            puffPixels(FLAME_TRACE_PUFFS[3].diameter, FLAME.red),
        ]);
    });
});
