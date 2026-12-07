// Both layers rise slower than the platforms, the far one slowest, so the stars seem to lie behind them.
const FAR_STAR_SHARE = 0.2;
const NEAR_STAR_SHARE = 0.45;

export type StarLayersOffsets = { far: number, near: number };

// The stars themselves are drawn once into the star layer images; a game only keeps how far each layer has scrolled.
export class Starfield implements StarLayersOffsets {
    // In board units, from 0 up to (but not reaching) minus the board's height.
    far = 0;
    near = 0;
    private readonly height: number;
    private readonly farSpeed: number;
    private readonly nearSpeed: number;

    constructor(boardHeight: number, platformSpeed: number) {
        this.height = boardHeight;
        this.farSpeed = platformSpeed * FAR_STAR_SHARE;
        this.nearSpeed = platformSpeed * NEAR_STAR_SHARE;
    }

    move(): void {
        this.far = this.wrapped(this.far + this.farSpeed);
        this.near = this.wrapped(this.near + this.nearSpeed);
    }

    // Where the layers are a share of the way to their next move, for a frame drawn between two moves.
    adjustedToFrameTime(share: number): StarLayersOffsets {
        return {
            far: this.wrapped(this.far + this.farSpeed * share),
            near: this.wrapped(this.near + this.nearSpeed * share),
        };
    }

    private wrapped(offset: number): number {
        return offset <= -this.height ? offset + this.height : offset;
    }
}
