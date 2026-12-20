import {PowerUpLifespan} from './power-up-lifespan';

function tickTimes(lifespan: PowerUpLifespan, times: number): void {
  for (let tick = 0; tick < times; tick++) {
    lifespan.tick();
  }
}

describe('PowerUpLifespan', () => {
  it('is not running until it is started, with nothing left', () => {
    const lifespan: PowerUpLifespan = new PowerUpLifespan();

    expect([lifespan.active, lifespan.remainingShare]).toEqual([false, 0]);
  });

  it('runs for the 4 ticks it was started with, its share left falling 1, 0.75, 0.5, 0.25 and then over', () => {
    const lifespan: PowerUpLifespan = new PowerUpLifespan();
    lifespan.start(4);
    const shares: number[] = [];

    for (let tick = 0; tick < 4; tick++) {
      expect(lifespan.active).toBe(true);
      shares.push(lifespan.remainingShare);
      lifespan.tick();
    }

    expect(shares).toEqual([1, 0.75, 0.5, 0.25]);
    expect([lifespan.active, lifespan.remainingShare]).toEqual([false, 0]);
  });

  it('started again while running with 1 of 4 ticks left, runs all 4 again', () => {
    const lifespan: PowerUpLifespan = new PowerUpLifespan();
    lifespan.start(4);
    tickTimes(lifespan, 3);

    lifespan.start(4);

    expect(lifespan.remainingShare).toBe(1);
    tickTimes(lifespan, 3);
    expect(lifespan.active).toBe(true);
  });

  it('ends at once when stopped, with 6 of 10 ticks left', () => {
    const lifespan: PowerUpLifespan = new PowerUpLifespan();
    lifespan.start(10);
    tickTimes(lifespan, 4);

    lifespan.stop();

    expect([lifespan.active, lifespan.remainingShare]).toEqual([false, 0]);
  });
});
