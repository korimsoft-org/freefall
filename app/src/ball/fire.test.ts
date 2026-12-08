import { Fire } from './fire';

function tickTimes(fire: Fire, times: number): void {
    for (let tick = 0; tick < times; tick++) {
        fire.tick();
    }
}

describe('Fire', () => {
    it('is out until it is started, with nothing left', () => {
        const fire: Fire = new Fire();

        expect([fire.active, fire.remainingShare]).toEqual([false, 0]);
    });

    it('burns for the 4 ticks it was started with, its share left falling 1, 0.75, 0.5, 0.25 and then out', () => {
        const fire: Fire = new Fire();
        fire.start(4);
        const shares: number[] = [];

        for (let tick = 0; tick < 4; tick++) {
            expect(fire.active).toBe(true);
            shares.push(fire.remainingShare);
            fire.tick();
        }

        expect(shares).toEqual([1, 0.75, 0.5, 0.25]);
        expect([fire.active, fire.remainingShare]).toEqual([false, 0]);
    });

    it('counts its age in ticks from 0 at the start: 3 after 3 ticks', () => {
        const fire: Fire = new Fire();
        fire.start(10);

        tickTimes(fire, 3);

        expect(fire.age).toBe(3);
    });

    it('started again while burning with 1 of 4 ticks left, burns all 4 again from age 0', () => {
        const fire: Fire = new Fire();
        fire.start(4);
        tickTimes(fire, 3);

        fire.start(4);

        expect([fire.remainingShare, fire.age]).toEqual([1, 0]);
        tickTimes(fire, 3);
        expect(fire.active).toBe(true);
    });

    it('goes out at once when stopped, with 6 of 10 ticks left', () => {
        const fire: Fire = new Fire();
        fire.start(10);
        tickTimes(fire, 4);

        fire.stop();

        expect([fire.active, fire.remainingShare]).toEqual([false, 0]);
    });

    it('stays out when it ticks without burning', () => {
        const fire: Fire = new Fire();

        fire.tick();

        expect([fire.active, fire.age]).toEqual([false, 0]);
    });
});
