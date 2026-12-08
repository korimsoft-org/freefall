import type {Breakable} from '../collision/collision-visitor';
import type {Platform} from './platform';
import type {BreakCause} from './break-cause';

export type BreakablePlatform = Platform &
  Breakable & {
    broken: (platform: Platform, cause: BreakCause) => void;
  };

export function isBreakable(platform: Platform): platform is BreakablePlatform {
  return 'broken' in platform;
}
