import { SPIKE_HEIGHT, Spikes } from './spikes';

// 300 ms at a tick of 20 ms: 15 moves to grow all the way.
const TIMING = { tickMs: 20, growMs: 300 };

function moved(spikes: Spikes, moves: number): Spikes {
    for (let i = 0; i < moves; i++) {
        spikes.move();
    }
    return spikes;
}

describe('Spikes', () => {
    it('are 8 board units tall, 4 art pixels', () => {
        expect(SPIKE_HEIGHT).toBe(8);
    });

    it('start hidden and stay hidden until told to grow', () => {
        const spikes = moved(new Spikes(TIMING), 20);

        expect(spikes.shown).toBe(0);
    });

    it('grow by the same step each move and are all out after 15 moves, not before', () => {
        const spikes = new Spikes(TIMING);
        spikes.grow();

        expect(moved(spikes, 1).shown).toBeCloseTo(8 / 15);
        expect(moved(spikes, 13).shown).toBeLessThan(8);
        expect(moved(spikes, 1).shown).toBe(8);
    });

    it('stay out once grown', () => {
        const spikes = new Spikes(TIMING);
        spikes.grow();

        expect(moved(spikes, 30).shown).toBe(8);
    });

    it('retract into the edge in 15 moves and stay there', () => {
        const spikes = new Spikes(TIMING);
        spikes.grow();
        moved(spikes, 15);
        spikes.retract();

        expect(moved(spikes, 14).shown).toBeGreaterThan(0);
        expect(moved(spikes, 1).shown).toBe(0);
        expect(moved(spikes, 5).shown).toBe(0);
    });

    it('turn back and grow again when told to grow while retracting', () => {
        const spikes = new Spikes(TIMING);
        spikes.grow();
        moved(spikes, 15);
        spikes.retract();
        moved(spikes, 5);

        spikes.grow();

        expect(moved(spikes, 4).shown).toBeLessThan(8);
        expect(moved(spikes, 1).shown).toBe(8);
    });
});
