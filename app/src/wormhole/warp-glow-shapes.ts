// The glow's rings, from its outer edge inwards (F faint glow, G glow, C core); everything inside them is the flare (W).
// The rings before WARP_GLOW_MARGIN lie outside what glows, so its edges blur into the board.
export const WARP_GLOW_RINGS = ['F', 'G', 'C'] as const;
export const WARP_GLOW_FILL = 'W';
export const WARP_GLOW_MARGIN = 2;
