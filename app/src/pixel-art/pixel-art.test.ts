import { artSize, gridRects, linePixels, pixel, rectsSvg } from './pixel-art';

describe('rectsSvg', () => {
    it('is a sharp-edged SVG of the given size with one rectangle per rect, in its colour', () => {
        const host = document.createElement('div');

        host.innerHTML = rectsSvg(12, 4, [{ position: { x: 1, y: 2 }, w: 3, h: 1, color: '#123456' }, { position: { x: 0, y: 0 }, w: 12, h: 1, color: '#abcdef' }]);

        const svg = host.querySelector('svg') as SVGSVGElement;
        expect(svg.getAttribute('viewBox')).toBe('0 0 12 4');
        expect(svg.getAttribute('shape-rendering')).toBe('crispEdges');
        const rects = Array.from(svg.querySelectorAll('rect'))
            .map(r => ['x', 'y', 'width', 'height', 'fill'].map(name => r.getAttribute(name)));
        expect(rects).toEqual([['1', '2', '3', '1', '#123456'], ['0', '0', '12', '1', '#abcdef']]);
    });
});

describe('artSize', () => {
    it('is the size in art pixels of 1 × 1 board unit', () => {
        expect(artSize({ width: 300, height: 500 })).toEqual({ width: 300, height: 500 });
    });
});

describe('pixel', () => {
    it('is a rect of one art pixel at the given spot, in its colour', () => {
        expect(pixel(3, 4, '#123456')).toEqual({ position: { x: 3, y: 4 }, w: 1, h: 1, color: '#123456' });
    });
});

describe('gridRects', () => {
    it('is one pixel for each coloured cell of the grid, row by row, and none for an empty cell', () => {
        const rects = gridRects([
            ['#aa0001', null],
            [null, '#bb0001'],
        ]);

        expect(rects).toEqual([pixel(0, 0, '#aa0001'), pixel(1, 1, '#bb0001')]);
    });
});

describe('linePixels', () => {
    it('steps one pixel at a time along the longer side, rounding the shorter: (0, 0) to (4, 2) is (0, 0), (1, 1), (2, 1), (3, 2), (4, 2)', () => {
        const line = linePixels({ from: { x: 0, y: 0 }, to: { x: 4, y: 2 } }, '#123456');

        expect(line.map(({ position }) => position)).toEqual([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 2 }, { x: 4, y: 2 }]);
        expect(line.every(rect => rect.w === 1 && rect.h === 1 && rect.color === '#123456')).toBe(true);
    });

    it('goes up and to the left as well: (2, 2) to (0, 0) is (2, 2), (1, 1), (0, 0)', () => {
        expect(linePixels({ from: { x: 2, y: 2 }, to: { x: 0, y: 0 } }, '#123456').map(({ position }) => position)).toEqual([{ x: 2, y: 2 }, { x: 1, y: 1 }, { x: 0, y: 0 }]);
    });
});
