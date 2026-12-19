import type {Theme} from '../../theme/theme';
import {
  createDebrisSprite,
  type DebrisSprite,
} from '../../debris/debris-sprite';
import {SHARD_SHAPES} from './glass-shard-shapes';

export function createGlassShardsSprite(theme: Theme): DebrisSprite {
  return createDebrisSprite(SHARD_SHAPES, theme.glass);
}
