import {
  AIR_GRIP,
  nextSidewaysSpeed,
  Steering,
  type Grip,
  type SidewaysMotion,
} from './sideways';

const MOTION: SidewaysMotion = {
  topSpeed: 6.5,
  acceleration: 1.3,
  airFriction: 1.3,
  minimalUserControlShare: 0.15,
};

type NextSpeed = (
  speed: number,
  steering: Steering,
  grip: Grip,
  motion: SidewaysMotion,
) => number;

type Progression = {
  moves: number;
  from: number;
  steering: Steering;
  grip: Grip;
};

function testProgression(
  nextSpeed: NextSpeed,
  {moves, from, steering, grip}: Progression,
): number[] {
  const speeds: number[] = [];
  let speed: number = from;
  for (let move = 0; move < moves; move++) {
    speed = nextSpeed(speed, steering, grip, MOTION);
    speeds.push(speed);
  }
  return speeds;
}

const FULL_TOP_SPEED = 1;

function onAPlatform(
  friction: number,
  topSpeedShare: number = FULL_TOP_SPEED,
): Grip {
  return {friction, topSpeedShare};
}

describe('nextSidewaysSpeed', () => {
  it('speeds up by the acceleration, 1.3 a move, up to the top speed of 6.5 and no further', () => {
    const right: number[] = testProgression(nextSidewaysSpeed, {
      moves: 6,
      from: 0,
      steering: Steering.Right,
      grip: AIR_GRIP,
    });
    const left: number[] = testProgression(nextSidewaysSpeed, {
      moves: 6,
      from: 0,
      steering: Steering.Left,
      grip: AIR_GRIP,
    });

    expect(right).toEqual(
      [1.3, 2.6, 3.9, 5.2, 6.5, 6.5].map(speed => expect.closeTo(speed)),
    );
    expect(left).toEqual(
      [-1.3, -2.6, -3.9, -5.2, -6.5, -6.5].map(speed => expect.closeTo(speed)),
    );
  });

  it('slows by the air friction, 1.3 a move, when not steered, and stays at 0 without turning back', () => {
    const fromRight: number[] = testProgression(nextSidewaysSpeed, {
      moves: 6,
      from: 6.5,
      steering: Steering.None,
      grip: AIR_GRIP,
    });
    const fromLeft: number[] = testProgression(nextSidewaysSpeed, {
      moves: 3,
      from: -2,
      steering: Steering.None,
      grip: AIR_GRIP,
    });

    expect(fromRight).toEqual(
      [5.2, 3.9, 2.6, 1.3, 0, 0].map(speed => expect.closeTo(speed)),
    );
    expect(fromLeft).toEqual([-0.7, 0, 0].map(speed => expect.closeTo(speed)));
  });

  it('turns by the acceleration and the air friction together, 2.6 a move, when steered against its motion', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 4,
      from: 6.5,
      steering: Steering.Left,
      grip: AIR_GRIP,
    });

    expect(speeds).toEqual(
      [3.9, 1.3, -1.3, -2.6].map(speed => expect.closeTo(speed)),
    );
  });

  it('gains 0.8 a move on a sticky platform of friction 0.5 (1.3 − 0.5), yet reaches the same top speed', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 9,
      from: 0,
      steering: Steering.Right,
      grip: onAPlatform(0.5),
    });

    expect(speeds).toEqual(
      [0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6, 6.4, 6.5].map(speed =>
        expect.closeTo(speed),
      ),
    );
  });

  it('brakes 1.8 a move on a sticky platform of friction 0.5 (1.3 + 0.5)', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 4,
      from: 6.5,
      steering: Steering.None,
      grip: onAPlatform(0.5),
    });

    expect(speeds).toEqual(
      [4.7, 2.9, 1.1, 0].map(speed => expect.closeTo(speed)),
    );
  });

  it('gains 1.9 a move and brakes only 0.7 on a slippery platform of friction −0.6', () => {
    const gaining: number[] = testProgression(nextSidewaysSpeed, {
      moves: 4,
      from: 0,
      steering: Steering.Right,
      grip: onAPlatform(-0.6),
    });
    const braking: number[] = testProgression(nextSidewaysSpeed, {
      moves: 2,
      from: 6.5,
      steering: Steering.None,
      grip: onAPlatform(-0.6),
    });

    expect(gaining).toEqual(
      [1.9, 3.8, 5.7, 6.5].map(speed => expect.closeTo(speed)),
    );
    expect(braking).toEqual([5.8, 5.1].map(speed => expect.closeTo(speed)));
  });

  it('still brakes 0.195 a move, the minimal user control share of 15 % of the air friction, on a platform so slippery (−2) that it would push the ball on', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 2,
      from: 1,
      steering: Steering.None,
      grip: onAPlatform(-2),
    });

    expect(speeds).toEqual([0.805, 0.61].map(speed => expect.closeTo(speed)));
  });

  it('still gains 0.195 a move, the minimal user control share of 15 % of the acceleration, on a platform so sticky (3) that it would hold the ball', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 2,
      from: 0,
      steering: Steering.Right,
      grip: onAPlatform(3),
    });

    expect(speeds).toEqual([0.195, 0.39].map(speed => expect.closeTo(speed)));
  });

  it('gains 0.65 a move on that platform of friction 3 with a minimal user control share of 50 %', () => {
    const halfControl: NextSpeed = (speed, steering, grip, motion) =>
      nextSidewaysSpeed(speed, steering, grip, {
        ...motion,
        minimalUserControlShare: 0.5,
      });

    const speeds: number[] = testProgression(halfControl, {
      moves: 2,
      from: 0,
      steering: Steering.Right,
      grip: onAPlatform(3),
    });

    expect(speeds).toEqual([0.65, 1.3].map(speed => expect.closeTo(speed)));
  });

  it('never turns faster than the top speed, however sticky the platform', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 1,
      from: 0.5,
      steering: Steering.Left,
      grip: onAPlatform(20),
    });

    expect(speeds).toEqual([-6.5].map(speed => expect.closeTo(speed)));
  });

  it('reaches only its share of the top speed on a platform with a top speed share of 0.4: 2.6 of 6.5', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 4,
      from: 0,
      steering: Steering.Right,
      grip: onAPlatform(0, 0.4),
    });

    expect(speeds).toEqual(
      [1.3, 2.6, 2.6, 2.6].map(speed => expect.closeTo(speed)),
    );
  });

  it('brakes down to that share of the top speed by the air and platform friction, 1.3 + 0.5 a move, while still steered the same way', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 4,
      from: -6.5,
      steering: Steering.Left,
      grip: onAPlatform(0.5, 0.4),
    });

    expect(speeds).toEqual(
      [-4.7, -2.9, -2.6, -2.6].map(speed => expect.closeTo(speed)),
    );
  });

  it('turns no faster than that share of the top speed', () => {
    const speeds: number[] = testProgression(nextSidewaysSpeed, {
      moves: 1,
      from: 0.5,
      steering: Steering.Left,
      grip: onAPlatform(20, 0.4),
    });

    expect(speeds).toEqual([-2.6].map(speed => expect.closeTo(speed)));
  });
});
