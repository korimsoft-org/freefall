import {wormholeItemPixels} from './wormhole-item-pixels';
import {givenTheme} from '../../test/fixtures/fixtures';
import type {Theme} from '../../theme/theme';

describe('wormholeItemPixels', () => {
  it('is a swirl 13 art pixels wide and high: a lilac rim, violet spiral arms on purple and a dark core', () => {
    const theme: Theme = givenTheme();
    const {rim: L, arm: V, armShade: P, core: K} = theme.wormhole;
    const _ = null;

    expect(wormholeItemPixels(theme)).toEqual([
      [_, _, _, _, L, L, L, L, L, _, _, _, _],
      [_, _, _, L, V, V, P, P, P, L, _, _, _],
      [_, _, L, V, P, P, P, P, P, P, L, _, _],
      [_, L, V, P, P, P, V, V, V, P, P, L, _],
      [L, V, V, P, P, V, V, V, V, V, V, P, L],
      [L, V, V, P, K, V, K, K, K, V, V, P, L],
      [L, V, V, P, K, K, K, K, K, P, V, V, L],
      [L, P, V, V, K, K, K, V, K, P, V, V, L],
      [L, P, V, V, V, V, V, V, P, P, V, V, L],
      [_, L, P, P, V, V, V, P, P, P, V, L, _],
      [_, _, L, P, P, P, P, P, P, V, L, _, _],
      [_, _, _, L, P, P, P, V, V, L, _, _, _],
      [_, _, _, _, L, L, L, L, L, _, _, _, _],
    ]);
  });
});
