import {medianMs} from './measure';
import {Better, type Metric, reportMetrics} from '../metric';
import {SCENARIOS, type Scenario} from './scenarios';
import {type Play, startPlay, TICKS_TO_FILL_THE_BOARD} from './play';

const TIMED_TICKS = 20000;
const MICROSECONDS_PER_MS = 1000;

function onAFullBoard(scenario: Scenario): Play {
  const play: Play = startPlay(scenario);
  for (let i = 0; i < TICKS_TO_FILL_THE_BOARD; i++) {
    play.tick();
  }
  return play;
}

function tickMetrics(scenario: Scenario): Metric[] {
  let play: Play = onAFullBoard(scenario);
  const ms: number = medianMs(() => {
    play = onAFullBoard(scenario);
    const start: number = performance.now();
    for (let i = 0; i < TIMED_TICKS; i++) {
      play.tick();
    }
    return performance.now() - start;
  });
  expect(play.game.platforms.length).toBeGreaterThan(0);
  return [
    {
      name: `node ${scenario.name}: game tick`,
      unit: 'µs/tick',
      value: (ms * MICROSECONDS_PER_MS) / TIMED_TICKS,
      better: Better.Lower,
    },
    {
      name: `node ${scenario.name}: elements on the board`,
      unit: 'elements',
      value: play.game.elements().length,
      better: Better.Neither,
    },
  ];
}

it('times the game tick on a full board', () => {
  reportMetrics('tick', SCENARIOS.flatMap(tickMetrics));
});
