import type { Point } from '../geometry/geometry';
import type { Contact } from './contact';

export function cornerContact(side: 'left' | 'right', corner: Point, centre: Point, radius: number): Contact {
    const dx = centre.x - corner.x;
    const dy = centre.y - corner.y;
    const distance = Math.hypot(dx, dy);
    const position = distance > 0
        ? { x: corner.x + dx / distance * radius, y: corner.y + dy / distance * radius }
        : { x: centre.x, y: corner.y - radius };
    return { side, corner, position };
}
