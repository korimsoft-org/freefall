// Runs in the page before the game: the same random numbers on every run, and a count of the frames drawn.
export function pageProbe({ seed, longFrameMs }) {
    let state = seed;
    Math.random = () => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
    };
    const probe = { frames: 0, longFrames: 0 };
    window.__freefallProbe = probe;
    let last;
    const count = (time) => {
        if (last !== undefined) {
            probe.frames++;
            if (time - last > longFrameMs) {
                probe.longFrames++;
            }
        }
        last = time;
        requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
}
