import type { Point } from '../geometry/geometry';
import type { BoardElement, BoardVisitor } from '../renderer/board-visitor';

export const FLOATING_TEXT_LIFE_TICKS = 24;
export const FLOATING_TEXT_RISE = 1;
const FADE_STEPS = 4;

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

    // Fades in a few hard steps rather than smoothly, as 16-bit era hardware would.
    get alpha(): number {
        return 1 - Math.floor(this.age * FADE_STEPS / FLOATING_TEXT_LIFE_TICKS) / FADE_STEPS;
    }

    get done(): boolean {
        return this.age >= FLOATING_TEXT_LIFE_TICKS;
    }

    move(): void {
        this.age++;
        this.previousPosition = this.position;
        this.position = { x: this.position.x, y: this.position.y - FLOATING_TEXT_RISE };
    }

    accept(visitor: BoardVisitor): void {
        visitor.visitFloatingText(this);
    }
}
