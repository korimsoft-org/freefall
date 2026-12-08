import {Better, type Metric} from '../metric.ts';

export type ProbeCounts = {
  frames: number;
  longFrames: number;
};

export type PageMeasurement = {
  seconds: number;
  cpuMs: number;
  scriptMs: number;
  heapBytes: number;
  probe: ProbeCounts;
};

export type Pass = {
  name: string;
  chromiumArgs: string[];
  metrics: (measurement: PageMeasurement) => Metric[];
};

// Paced runs at the screen's frame rate, as a player sees it: what counts is the CPU time it takes.
// Unthrottled draws frames as fast as it can: what counts is how many.
export const PASSES: Pass[] = [
  {
    name: 'paced',
    chromiumArgs: [],
    metrics: ({seconds, cpuMs, scriptMs, heapBytes, probe}) => [
      {
        name: 'CPU time',
        unit: 'ms/s',
        value: cpuMs / seconds,
        better: Better.Lower,
      },
      {
        name: 'script time',
        unit: 'ms/s',
        value: scriptMs / seconds,
        better: Better.Lower,
      },
      {
        name: 'JS heap left after a collection',
        unit: 'MB',
        value: heapBytes / 1e6,
        better: Better.Lower,
      },
      {
        name: 'frames over 25 ms',
        unit: 'frames',
        value: probe.longFrames,
        better: Better.Lower,
      },
    ],
  },
  {
    name: 'unthrottled',
    chromiumArgs: ['--disable-frame-rate-limit', '--disable-gpu-vsync'],
    metrics: ({seconds, probe}) => [
      {
        name: 'frame rate',
        unit: 'fps',
        value: probe.frames / seconds,
        better: Better.Higher,
      },
    ],
  },
];
