import {Countdown} from './countdown';

function tickTimes(countdown: Countdown, times: number): void {
  for (let tick = 0; tick < times; tick++) {
    countdown.tick();
  }
}

describe('Countdown', () => {
  it('is not running until it is started, with nothing left', () => {
    const countdown: Countdown = new Countdown();

    expect([countdown.active, countdown.remainingShare]).toEqual([false, 0]);
  });

  it('runs for the 4 ticks it was started with, its share left falling 1, 0.75, 0.5, 0.25 and then over', () => {
    const countdown: Countdown = new Countdown();
    countdown.start(4);
    const shares: number[] = [];

    for (let tick = 0; tick < 4; tick++) {
      expect(countdown.active).toBe(true);
      shares.push(countdown.remainingShare);
      countdown.tick();
    }

    expect(shares).toEqual([1, 0.75, 0.5, 0.25]);
    expect([countdown.active, countdown.remainingShare]).toEqual([false, 0]);
  });

  it('started again while running with 1 of 4 ticks left, runs all 4 again', () => {
    const countdown: Countdown = new Countdown();
    countdown.start(4);
    tickTimes(countdown, 3);

    countdown.start(4);

    expect(countdown.remainingShare).toBe(1);
    tickTimes(countdown, 3);
    expect(countdown.active).toBe(true);
  });

  it('ends at once when stopped, with 6 of 10 ticks left', () => {
    const countdown: Countdown = new Countdown();
    countdown.start(10);
    tickTimes(countdown, 4);

    countdown.stop();

    expect([countdown.active, countdown.remainingShare]).toEqual([false, 0]);
  });
});
