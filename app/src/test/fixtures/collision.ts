import { CollisionZoneKind, type CollisionCircle, type CollisionRect } from '../../collision/collision-zones';
import type { Point } from '../../geometry/geometry';

export function givenACollisionCircle(circle: { at: Point, from?: Point, radius: number, velocityX?: number }): CollisionCircle {
    return {
        kind: CollisionZoneKind.Circle,
        path: { from: circle.from ?? circle.at, to: circle.at },
        radius: circle.radius,
        velocity: { x: circle.velocityX ?? 0, y: 0 },
    };
}

export function givenA100By10Rect(rect: { at: Point, from?: Point }): CollisionRect {
    return { kind: CollisionZoneKind.Rect, previousPosition: rect.from ?? rect.at, position: rect.at, width: 100, height: 10 };
}
