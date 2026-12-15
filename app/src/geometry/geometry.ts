import type {Point} from 'korimsoft-korimath';

export type Path = {
  from: Point;
  to: Point;
};

export type Rect = {
  position: Point;
  w: number;
  h: number;
};

export type Size = {
  width: number;
  height: number;
};
