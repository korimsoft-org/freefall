import {dissolveFrames, dissolveStep} from './dissolve';
import {givenACanvasPainted, pixelsOf} from '../test/fixtures/fixtures';
import {aPoint} from 'korimsoft-korimath';

const RED: string = '#ff0000';

function givenARedCanvas(width: number, height: number): HTMLCanvasElement {
  return givenACanvasPainted(width, height, [
    {position: aPoint(0, 0), w: width, h: height, color: RED},
  ]);
}

function redCount(canvas: HTMLCanvasElement): number {
  return pixelsOf(canvas)
    .flat()
    .filter(pixel => pixel === RED).length;
}

describe('dissolveFrames', () => {
  it('makes 16 frames of a 4 × 4 picture, the first one whole and each next one a pixel emptier', () => {
    const frames: HTMLCanvasElement[] = dissolveFrames(givenARedCanvas(4, 4));

    expect(frames.map(redCount)).toEqual(
      Array.from({length: 16}, (_, step) => 16 - step),
    );
  });

  it('leaves a checkerboard halfway, at frame 8, repeating its 4 × 4 pattern across an 8 × 4 picture', () => {
    const frames: HTMLCanvasElement[] = dissolveFrames(givenARedCanvas(8, 4));

    expect(pixelsOf(frames[8])).toEqual(
      Array.from({length: 4}, (_, y) =>
        Array.from({length: 8}, (_, x) =>
          (x + y) % 2 === 1 ? RED : 'transparent',
        ),
      ),
    );
  });

  it('leaves the picture it was made from whole', () => {
    const picture: HTMLCanvasElement = givenARedCanvas(4, 4);

    dissolveFrames(picture);

    expect(redCount(picture)).toBe(16);
  });
});

describe('dissolveStep', () => {
  it.each([
    {share: 0, step: 0},
    {share: 0.5, step: 8},
    {share: 0.99, step: 15},
    {share: 1, step: 15},
  ])(
    'gives frame $step of the 16 for a share of $share gone, the last frame for all of it',
    ({share, step}: {share: number; step: number}) => {
      expect(dissolveStep(share)).toBe(step);
    },
  );
});
