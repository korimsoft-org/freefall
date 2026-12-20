export const PowerUpKind = {
  Fire: 'fire',
  Wormhole: 'wormhole',
} as const;

export type PowerUpKind = (typeof PowerUpKind)[keyof typeof PowerUpKind];
