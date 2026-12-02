export type Point = {
    x: number,
    y: number,
};

export type Path = {
    from: Point,
    to: Point,
};

export type Rect = {
    topLeftCorner: Point,
    w: number,
    h: number,
};
