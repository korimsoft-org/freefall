import {createCanvas, loadImage, type Image} from '@napi-rs/canvas';

// Each pixel of a PNG file as 'r,g,b,a', row by row.
export async function pixelsOfPng(png: Buffer): Promise<string[][]> {
  const image: Image = await loadImage(png);
  const ctx = createCanvas(image.width, image.height).getContext('2d');
  ctx.drawImage(image, 0, 0);
  const {data} = ctx.getImageData(0, 0, image.width, image.height);
  return Array.from({length: image.height}, (_, y) =>
    Array.from({length: image.width}, (_, x) => {
      const i: number = (y * image.width + x) * 4;
      return Array.from(data.slice(i, i + 4)).join(',');
    }),
  );
}
