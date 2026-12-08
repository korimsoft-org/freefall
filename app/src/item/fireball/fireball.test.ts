import { Fireball, FIREBALL_HEIGHT, FIREBALL_WIDTH } from './fireball';
import type { BoardVisitor } from '../../renderer/board-visitor';
import { ItemKind, type ItemTarget } from '../item';
import { givenAPlatform } from '../../test/fixtures/fixtures';
import { aPoint } from '../../geometry/point';

function givenAFireball(): Fireball {
    return new Fireball(givenAPlatform({ position: aPoint(100, 200), speed: 0 }), 30);
}

describe('Fireball', () => {
    it('is an 11 × 15 px flame', () => {
        expect([FIREBALL_WIDTH, FIREBALL_HEIGHT]).toEqual([11, 15]);
    });

    it('sits on top of its platform: 15 px above y 200 and 30 px right of x 100', () => {
        expect(givenAFireball().position).toEqual(aPoint(130, 185));
    });

    it('is of the fireball kind', () => {
        expect(givenAFireball().kind).toBe(ItemKind.Fireball);
    });

    it('sets its target\'s ball on fire, and gives no life', () => {
        const target: ItemTarget = { gainLife: jest.fn(), igniteBall: jest.fn() };

        givenAFireball().applyTo(target);

        expect(target.igniteBall).toHaveBeenCalledTimes(1);
        expect(target.gainLife).not.toHaveBeenCalled();
    });

    it('accepts a visitor as a fireball', () => {
        const fireball: Fireball = givenAFireball();
        const visitor: BoardVisitor = { visitBall: jest.fn(), visitPlatform: jest.fn(), visitGlassPlatform: jest.fn(), visitStickyPlatform: jest.fn(), visitGlassShards: jest.fn(), visitLife: jest.fn(), visitFloatingText: jest.fn(), visitFireball: jest.fn(), visitExplosion: jest.fn() };

        fireball.accept(visitor);

        expect(visitor.visitFireball).toHaveBeenCalledWith(fireball);
        expect(visitor.visitLife).not.toHaveBeenCalled();
    });
});
