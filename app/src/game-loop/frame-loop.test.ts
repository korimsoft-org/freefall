import { startFrameLoop } from './frame-loop';

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('startFrameLoop', () => {
    it('waits for the first animation frame', () => {
        const elapsed: number[] = [];

        startFrameLoop(ms => elapsed.push(ms));

        expect(elapsed).toEqual([]);
    });

    it('passes the time since the frame before, 16 ms with Jest\'s frames, and for the first frame the time since the loop started', () => {
        jest.advanceTimersByTime(10);
        const elapsed: number[] = [];
        startFrameLoop(ms => elapsed.push(ms));

        jest.advanceTimersToNextFrame();
        jest.advanceTimersToNextFrame();
        jest.advanceTimersToNextFrame();

        expect(elapsed).toEqual([6, 16, 16]);
    });
});
