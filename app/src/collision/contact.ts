import type {Point} from 'korimsoft-korimath';

export type Side = 'top' | 'bottom' | 'left' | 'right';

export type Contact = {
  side: Side;
  position: Point;
  corner?: Point;
};

export function aContact(side: Side, position: Point, corner?: Point): Contact {
  return corner === undefined ? {side, position} : {side, position, corner};
}
