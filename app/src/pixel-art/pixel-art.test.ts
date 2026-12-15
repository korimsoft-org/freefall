import {gridRects, pixelGridToSvg, ddaLine, pixel, rectsSvg} from './pixel-art';
import {aPoint} from 'korimsoft-korimath';
import {aPath} from '../geometry/path';

describe('rectsSvg', () => {
  it('is a sharp-edged SVG of the given size with one rectangle per rect, in its colour', () => {
    const host = document.createElement('div');

    host.innerHTML = rectsSvg(12, 4, [
      {position: aPoint(1, 2), w: 3, h: 1, color: '#123456'},
      {position: aPoint(0, 0), w: 12, h: 1, color: '#abcdef'},
    ]);

    const svg = host.querySelector('svg') as SVGSVGElement;
    expect(svg.getAttribute('viewBox')).toBe('0 0 12 4');
    expect(svg.getAttribute('shape-rendering')).toBe('crispEdges');
    const rects = Array.from(svg.querySelectorAll('rect')).map(r =>
      ['x', 'y', 'width', 'height', 'fill'].map(name => r.getAttribute(name)),
    );
    expect(rects).toEqual([
      ['1', '2', '3', '1', '#123456'],
      ['0', '0', '12', '1', '#abcdef'],
    ]);
  });
});

describe('pixel', () => {
  it('is a rect of one art pixel at the given spot, in its colour', () => {
    expect(pixel(3, 4, '#123456')).toEqual({
      position: aPoint(3, 4),
      w: 1,
      h: 1,
      color: '#123456',
    });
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

describe('pixelGridToSvg', () => {
  it('is an SVG as wide as a row and as high as the rows of a 3 × 2 grid, with one square per coloured cell', () => {
    const host: HTMLDivElement = document.createElement('div');

    host.innerHTML = pixelGridToSvg([
      ['#aa0001', null, null],
      [null, null, '#bb0001'],
    ]);

    const svg: SVGSVGElement = host.querySelector('svg') as SVGSVGElement;
    expect(svg.getAttribute('viewBox')).toBe('0 0 3 2');
    const rects: (string | null)[][] = Array.from(
      svg.querySelectorAll('rect'),
    ).map(r => ['x', 'y', 'fill'].map(name => r.getAttribute(name)));
    expect(rects).toEqual([
      ['0', '0', '#aa0001'],
      ['2', '1', '#bb0001'],
    ]);
  });
});

describe('ddaLine', () => {
  it('steps one pixel at a time along the longer side, rounding the shorter: (0, 0) to (4, 2) is (0, 0), (1, 1), (2, 1), (3, 2), (4, 2)', () => {
    const line = ddaLine(aPath(aPoint(0, 0), aPoint(4, 2)), '#123456');

    expect(line.map(({position}) => position)).toEqual([
      aPoint(0, 0),
      aPoint(1, 1),
      aPoint(2, 1),
      aPoint(3, 2),
      aPoint(4, 2),
    ]);
    expect(
      line.every(
        rect => rect.w === 1 && rect.h === 1 && rect.color === '#123456',
      ),
    ).toBe(true);
  });

  it('goes up and to the left as well: (2, 2) to (0, 0) is (2, 2), (1, 1), (0, 0)', () => {
    expect(
      ddaLine(aPath(aPoint(2, 2), aPoint(0, 0)), '#123456').map(
        ({position}) => position,
      ),
    ).toEqual([aPoint(2, 2), aPoint(1, 1), aPoint(0, 0)]);
  });
});
