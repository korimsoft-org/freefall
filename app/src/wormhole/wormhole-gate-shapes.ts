// One letter per row, from the board's edge inwards: F faint glow, G glow, C core, W flare.
// The line pulses between these frames; each is symmetric, so the top and the bottom line are the same.
export const GATE_LINE_FRAMES = [
  ['F', 'G', 'C', 'G', 'F'],
  ['G', 'C', 'W', 'C', 'G'],
] as const;

export const GATE_LINE_THICKNESS = GATE_LINE_FRAMES[0].length;

// The particles' variants: a spark of the core's colour with glowing arms, and a 2 × 2 speck of the core's colour.
// No flare in them, so they are not mistaken for stars.
export const GATE_PARTICLES = [
  [
    ['.', 'G', '.'],
    ['G', 'C', 'G'],
    ['.', 'G', '.'],
  ],
  [
    ['C', 'C'],
    ['C', 'C'],
  ],
] as const;
