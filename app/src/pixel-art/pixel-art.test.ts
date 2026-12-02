import { rectsSvg } from './pixel-art';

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
