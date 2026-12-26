import {SAMPLE_RATE} from './sample-rate.ts';

export type BandPass = (sample: number, centreHz: number) => number;

// A state-variable filter, which stays stable while its centre frequency sweeps.
export function bandPass(bandwidthShare: number): BandPass {
  let bandState = 0;
  let lowState = 0;
  return (sample, centreHz) => {
    const g: number = Math.tan((Math.PI * centreHz) / SAMPLE_RATE);
    const band: number =
      (bandState + g * (sample - lowState)) / (1 + g * (g + bandwidthShare));
    const low: number = lowState + g * band;
    bandState = 2 * band - bandState;
    lowState = 2 * low - lowState;
    return band;
  };
}
