const WARM_UP_SAMPLES = 3;
const SAMPLES = 15;

// Each sample sets up a fresh run and times only the part that counts. The median of several
// samples keeps one slow sample (a garbage collection, another process) from moving the result.
export function medianMs(timedSample: () => number): number {
    for (let i = 0; i < WARM_UP_SAMPLES; i++) {
        timedSample();
    }
    const times: number[] = Array.from({ length: SAMPLES }, timedSample);
    times.sort((a, b) => a - b);
    return times[Math.floor(times.length / 2)];
}
