import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {iconSvg} from './icon-svg.ts';

const RED = '#ff0000';
const BLUE = '#0000ff';

describe('iconSvg', () => {
  it('draws a row of one colour as one rect, sharp-edged, in a view box of the art pixels', () => {
    const svg: string = iconSvg([
      [RED, RED, BLUE],
      [null, BLUE, BLUE],
    ]);

    assert.equal(
      svg,
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" shape-rendering="crispEdges" aria-hidden="true">' +
        `<rect x="0" y="0" width="2" height="1" fill="${RED}"/>` +
        `<rect x="2" y="0" width="1" height="1" fill="${BLUE}"/>` +
        `<rect x="1" y="1" width="2" height="1" fill="${BLUE}"/>` +
        '</svg>\n',
    );
  });
});
