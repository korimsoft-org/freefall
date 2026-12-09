import {
  givenACanvasPainted,
  pixelAt,
} from '../../app/src/test/fixtures/fixtures';
import {aPoint} from '../../app/src/geometry/point';
import {aSize} from '../../app/src/geometry/size';
import {
  BOARD_SIZED_SCALE,
  DEFAULT_SCALE,
  defaultScale,
  spriteSheet,
} from './sprite-sheet';

const RED = '#ff0000';
const BLUE = '#0000ff';
const BACKGROUND = '#000011';

function aRedPixel(): HTMLCanvasElement {
  return givenACanvasPainted(1, 1, [
    {position: aPoint(0, 0), w: 1, h: 1, color: RED},
  ]);
}

function aBlueBar(): HTMLCanvasElement {
  return givenACanvasPainted(2, 3, [
    {position: aPoint(0, 0), w: 2, h: 3, color: BLUE},
  ]);
}

describe('spriteSheet', () => {
  const scale = 4;

  it('lays the images out in a row, enlarged, with a gap of an art pixel around each', () => {
    const sheet: HTMLCanvasElement = spriteSheet([aRedPixel(), aBlueBar()], {
      scale,
      background: [BACKGROUND],
    });
    expect([sheet.width, sheet.height]).toEqual([
      (1 + 1 + 1 + 2 + 1) * scale,
      (1 + 3 + 1) * scale,
    ]);
  });

  it('enlarges each art pixel with hard edges', () => {
    const sheet: HTMLCanvasElement = spriteSheet([aRedPixel()], {
      scale,
      background: [BACKGROUND],
    });
    expect([
      pixelAt(sheet, aPoint(scale, scale)),
      pixelAt(sheet, aPoint(2 * scale - 1, 2 * scale - 1)),
      pixelAt(sheet, aPoint(2 * scale, 2 * scale)),
    ]).toEqual([RED, RED, BACKGROUND]);
  });

  it('puts the next image after the gap', () => {
    const sheet: HTMLCanvasElement = spriteSheet([aRedPixel(), aBlueBar()], {
      scale,
      background: [BACKGROUND],
    });
    expect([
      pixelAt(sheet, aPoint(2 * scale, scale)),
      pixelAt(sheet, aPoint(3 * scale, scale)),
    ]).toEqual([BACKGROUND, BLUE]);
  });

  it('paints the background colours one over the other', () => {
    const sheet: HTMLCanvasElement = spriteSheet([aRedPixel()], {
      scale,
      background: ['#000000', 'rgba(255, 255, 255, 0.5)'],
    });
    expect(pixelAt(sheet, aPoint(0, 0))).toBe('#808080');
  });
});

describe('defaultScale', () => {
  const board = aSize(2, 3);

  it('enlarges sprites smaller than the board', () => {
    expect(defaultScale([aRedPixel()], board)).toBe(DEFAULT_SCALE);
  });

  it('keeps a sprite as big as the board as it is', () => {
    expect(defaultScale([aRedPixel(), aBlueBar()], board)).toBe(
      BOARD_SIZED_SCALE,
    );
  });
});
