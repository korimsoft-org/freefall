import {givenTheme} from '../../app/src/test/fixtures/fixtures';
import {createFloatingTextSprite} from '../../app/src/floating-text/floating-text-sprite';
import {spriteImages} from './sprite-images';

function aCanvas(width: number): HTMLCanvasElement {
  const canvas: HTMLCanvasElement = document.createElement('canvas');
  canvas.width = width;
  canvas.height = 1;
  return canvas;
}

describe('spriteImages', () => {
  it('gives a sprite that is one image as that image', () => {
    const image: HTMLCanvasElement = aCanvas(1);
    expect(spriteImages(image, '')).toEqual([image]);
  });

  it('gives every image in the fields of a sprite, in arrays of arrays too, in order', () => {
    const [a, b, c, d]: HTMLCanvasElement[] = [1, 2, 3, 4].map(aCanvas);
    const sprite: object = {canvas: a, burning: [b], trace: [[c], [d]]};
    expect(spriteImages(sprite, '')).toEqual([a, b, c, d]);
  });

  it('leaves out fields that are not images', () => {
    const image: HTMLCanvasElement = aCanvas(1);
    const sprite: object = {colors: {face: '#ffffff'}, size: 3, image};
    expect(spriteImages(sprite, '')).toEqual([image]);
  });

  it('gives a sprite that draws texts as the image of the text', () => {
    const [image]: HTMLCanvasElement[] = spriteImages(
      createFloatingTextSprite(givenTheme()),
      '+200',
    );
    const [shorter]: HTMLCanvasElement[] = spriteImages(
      createFloatingTextSprite(givenTheme()),
      '+2',
    );
    expect(image.width).toBeGreaterThan(shorter.width);
  });
});
