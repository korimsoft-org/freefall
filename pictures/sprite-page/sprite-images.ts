type TextSprite = {imageOf: (text: string) => HTMLCanvasElement};

function isTextSprite(sprite: unknown): sprite is TextSprite {
  return (
    typeof sprite === 'object' &&
    sprite !== null &&
    typeof (sprite as Partial<TextSprite>).imageOf === 'function'
  );
}

function canvasesIn(value: unknown): HTMLCanvasElement[] {
  if (value instanceof HTMLCanvasElement) {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(canvasesIn);
  }
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap(canvasesIn);
  }
  return [];
}

// Every image a sprite holds, found by looking into its fields, so a sprite added to createSprites needs no change here.
// A sprite that draws a text when asked holds none until then.
export function spriteImages(
  sprite: unknown,
  text: string,
): HTMLCanvasElement[] {
  return isTextSprite(sprite) ? [sprite.imageOf(text)] : canvasesIn(sprite);
}
