export const PlatformKind = {
    Basic: 'basic',
    Glass: 'glass',
    Sticky: 'sticky',
} as const;

export type PlatformKind = typeof PlatformKind[keyof typeof PlatformKind];
