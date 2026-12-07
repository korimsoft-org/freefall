// Animation frames are timed on performance.now()'s clock.
export function startFrameLoop(onFrame: (elapsedMs: number) => void): void {
    let lastFrameTime: number = performance.now();
    const frame = (time: number): void => {
        onFrame(time - lastFrameTime);
        lastFrameTime = time;
        window.requestAnimationFrame(frame);
    };
    window.requestAnimationFrame(frame);
}
