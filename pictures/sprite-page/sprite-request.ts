export type SpriteRequest = {
  name: string;
  text: string;
  scale: number | undefined;
};

export type SpritePage = {
  names: () => string[];
  pngDataUrl: (request: SpriteRequest) => string;
};

export const SPRITE_PAGE_GLOBAL = 'freefallSpritePage';
