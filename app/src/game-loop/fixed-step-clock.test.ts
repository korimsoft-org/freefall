import { FixedStepClock } from './fixed-step-clock';

type Clocked = { clock: FixedStepClock, ticks: number[] };

function givenAClock({ stepMs = 20, maxCatchUpMs = 100 }: { stepMs?: number, maxCatchUpMs?: number } = {}): Clocked {
    const ticks: number[] = [];
    const clock: FixedStepClock = new FixedStepClock({ stepMs, maxCatchUpMs, onClockTick: tick => ticks.push(tick) });
    return { clock, ticks };
}

describe('FixedStepClock', () => {
    it('runs no step before a whole step of 20 ms has passed', () => {
        const { clock, ticks }: Clocked = givenAClock();

        clock.advance(19);

        expect(ticks).toEqual([]);
    });

    it('runs 3 steps, numbered from 1, for a frame of 60 ms', () => {
        const { clock, ticks }: Clocked = givenAClock();

        clock.advance(60);

        expect(ticks).toEqual([1, 2, 3]);
    });

    it('carries what is left of a frame over to the next: two frames of 16 ms make one step of 20 ms', () => {
        const { clock, ticks }: Clocked = givenAClock();

        clock.advance(16);
        clock.advance(16);

        expect(ticks).toEqual([1]);
    });

    it('runs at most the 5 steps of its 100 ms cap for a frame of a whole second, and keeps nothing of the rest', () => {
        const { clock, ticks }: Clocked = givenAClock();

        clock.advance(1000);
        clock.advance(10);

        expect(ticks).toEqual([1, 2, 3, 4, 5]);
        expect(clock.shareBetweenTicks).toBeCloseTo(0.5);
    });

    it('tells how far it is into the next step: 30 ms is one step of 20 ms and half of the next', () => {
        const { clock }: Clocked = givenAClock();

        clock.advance(30);

        expect(clock.shareBetweenTicks).toBeCloseTo(0.5);
    });

    it('starts at the beginning of a step', () => {
        const { clock }: Clocked = givenAClock();

        expect(clock.shareBetweenTicks).toBe(0);
    });
});
