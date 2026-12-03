import { circleOverlapsRect } from '../collision/circle-overlaps-rect';
import type { CollisionCircle, CollisionRect, HasCollisionZone } from '../collision/collision-zones';

export class PassThrough {
    active = false;
    age = 0;
    private ticksLeft = 0;

    start(ticks: number): void {
        this.active = true;
        this.age = 0;
        this.ticksLeft = ticks;
    }

    // Kept on past its time while the ball is inside a platform, which would otherwise snap it on top.
    tick(ball: CollisionCircle, platforms: HasCollisionZone<CollisionRect>[]): void {
        if (!this.active) {
            return;
        }
        if (this.ticksLeft > 0) {
            this.ticksLeft--;
            this.age++;
        } else if (platforms.some(platform => circleOverlapsRect(ball, platform.getCollisionZone()))) {
            this.age++;
        } else {
            this.active = false;
        }
    }
}
