import type {Theme} from '../theme/theme';
import {createDebrisSprite, type DebrisSprite} from '../debris/debris-sprite';
import {CHUNK_SHAPES} from './explosion-chunk-shapes';

export function createExplosionSprite(theme: Theme): DebrisSprite {
  return createDebrisSprite(CHUNK_SHAPES, theme.explosion);
}
