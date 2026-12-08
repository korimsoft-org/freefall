export const BreakCause = {
  Impact: 'impact',
  Cracked: 'cracked',
} as const;

export type BreakCause = (typeof BreakCause)[keyof typeof BreakCause];
