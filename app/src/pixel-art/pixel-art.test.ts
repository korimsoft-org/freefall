import { artSize, gridRects, pixel, rectsSvg } from './pixel-art';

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
    it('is the size in art pixels of 2 × 2 board units', () => {
        expect(artSize({ width: 300, height: 500 })).toEqual({ width: 150, height: 250 });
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
