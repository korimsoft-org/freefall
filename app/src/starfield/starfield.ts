import { PLATFORM_SPEED } from '../platform/platform-speed';

// Both layers rise slower than the platforms, the far one slowest, so the stars seem to lie behind them.
export const FAR_STAR_SPEED = PLATFORM_SPEED * 0.2;
export const NEAR_STAR_SPEED = PLATFORM_SPEED * 0.45;

// The stars themselves are drawn once into the star layer images; a game only keeps how far each layer has scrolled.
export class Starfield {
    // In board units, from 0 up to (but not reaching) minus the board's height.
    far = 0;
    near = 0;
    private readonly height: number;

    constructor(boardHeight: number) {
        this.height = boardHeight;
    }

    move(): void {
        this.far = this.wrapped(this.far + FAR_STAR_SPEED);
        this.near = this.wrapped(this.near + NEAR_STAR_SPEED);
    }

    private wrapped(offset: number): number {
        return offset <= -this.height ? offset + this.height : offset;
    }
}
