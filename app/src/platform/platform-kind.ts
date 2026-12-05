export const PlatformKind = {
    Basic: 'basic',
    Glass: 'glass',
} as const;

export type PlatformKind = typeof PlatformKind[keyof typeof PlatformKind];
