import type {BoardVisitor} from '../renderer/board-visitor';
import {FloatingText, FLOATING_TEXT_LIFE_TICKS} from './floating-text';
import {aPoint} from 'korimsoft-korimath';

describe('FloatingText', () => {
  it('starts where it was made, rises 1 px each move and remembers where it was before', () => {
    const text: FloatingText = new FloatingText('+500', aPoint(100, 200));
    expect([text.previousPosition, text.position]).toEqual([
      aPoint(100, 200),
      aPoint(100, 200),
    ]);

    text.move();
    text.move();

    expect([text.previousPosition, text.position]).toEqual([
      aPoint(100, 199),
      aPoint(100, 198),
    ]);
  });

  it('fades in 4 steps over its 24 ticks: 1, 0.75, 0.5 and 0.25, 6 moves each, and is done after 24', () => {
    const text: FloatingText = new FloatingText('+500', aPoint(100, 200));
    const movesPerStep: number = FLOATING_TEXT_LIFE_TICKS / 4;
    const alphas: number[] = [];

    for (let move = 0; move < FLOATING_TEXT_LIFE_TICKS; move++) {
      alphas.push(text.alpha);
      expect(text.done).toBe(false);
      text.move();
    }

    expect(alphas).toEqual([
      ...Array(movesPerStep).fill(1),
      ...Array(movesPerStep).fill(0.75),
      ...Array(movesPerStep).fill(0.5),
      ...Array(movesPerStep).fill(0.25),
    ]);
    expect(text.done).toBe(true);
  });

  it('accepts a visitor as floating text', () => {
    const text: FloatingText = new FloatingText('+500', aPoint(100, 200));
    const visitor: BoardVisitor = {
      visitBall: jest.fn(),
      visitPlatform: jest.fn(),
      visitGlassPlatform: jest.fn(),
      visitStickyPlatform: jest.fn(),
      visitGlassShards: jest.fn(),
      visitLife: jest.fn(),
      visitFloatingText: jest.fn(),
      visitFireball: jest.fn(),
      visitExplosion: jest.fn(),
    };

    text.accept(visitor);

    expect(visitor.visitFloatingText).toHaveBeenCalledWith(text);
  });
});
