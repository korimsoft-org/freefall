import type { Point } from '../geometry/geometry';
import type { Contact } from './contact';
import { distanceBetween } from '../geometry/vector';

export function cornerContact(side: 'left' | 'right', corner: Point, centre: Point, radius: number): Contact {
    const dx = centre.x - corner.x;
    const dy = centre.y - corner.y;
    const distance: number = distanceBetween(corner, centre);
    const position = distance > 0
        ? { x: corner.x + dx / distance * radius, y: corner.y + dy / distance * radius }
        : { x: centre.x, y: corner.y - radius };
    return { side, corner, position };
}
