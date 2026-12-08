import type { Point } from '../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../renderer/board-visitor';
import { steppedFade } from '../pixel-art/stepped-fade';
import { aPoint } from '../geometry/point';

export const FLOATING_TEXT_LIFE_TICKS = 24;
export const FLOATING_TEXT_RISE = 1;

export class FloatingText implements BoardElement {
    readonly text: string;
    position: Point;
    previousPosition: Point;
    age = 0;

    constructor(text: string, bottomCentre: Point) {
        this.text = text;
        this.position = bottomCentre;
        this.previousPosition = bottomCentre;
    }

    get alpha(): number {
        return steppedFade(this.age, FLOATING_TEXT_LIFE_TICKS);
    }

    get done(): boolean {
        return this.age >= FLOATING_TEXT_LIFE_TICKS;
    }

    move(): void {
        this.age++;
        this.previousPosition = this.position;
        this.position = aPoint(this.position.x, this.position.y - FLOATING_TEXT_RISE);
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitFloatingText(this);
    }
}
