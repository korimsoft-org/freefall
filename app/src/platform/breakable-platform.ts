import type { Breakable } from '../collision/collision-visitor';
import type { Platform } from './platform';

export type BreakablePlatform = Platform & Breakable & {
    broken: (platform: Platform) => void,
};

export function isBreakable(platform: Platform): platform is BreakablePlatform {
    return 'broken' in platform;
}
