export const PlatformKind = {
  Basic: 'basic',
  Glass: 'glass',
  Sticky: 'sticky',
  Ice: 'ice',
} as const;

export type PlatformKind = (typeof PlatformKind)[keyof typeof PlatformKind];
