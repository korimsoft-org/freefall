import {Fire} from './fire';

function tickTimes(fire: Fire, times: number): void {
  for (let tick = 0; tick < times; tick++) {
    fire.tick();
  }
}

describe('Fire', () => {
  it('counts its age in ticks from 0 at the start: 3 after 3 ticks', () => {
    const fire: Fire = new Fire();
    fire.start(10);

    tickTimes(fire, 3);

    expect(fire.age).toBe(3);
  });

  it('started again while burning, counts its age from 0 again', () => {
    const fire: Fire = new Fire();
    fire.start(4);
    tickTimes(fire, 3);

    fire.start(4);

    expect(fire.age).toBe(0);
  });

  it('does not age when it ticks without burning', () => {
    const fire: Fire = new Fire();

    fire.tick();

    expect(fire.age).toBe(0);
  });
});
