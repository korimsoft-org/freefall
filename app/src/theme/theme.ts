// The colours themselves are in app/resources/styles/theme.css; this only reads the ones the canvas needs.
export type Theme = {
    // From the bottom of the screen to the top.
    backgroundBands: string[],
    boardShade: string,
    ball: {
        highlight: string,
        light: string,
        mid: string,
        shadow: string,
        rimLit: string,
        rimDark: string,
    },
    platform: {
        face: string,
        top: string,
        shadow: string,
        glint: string,
    },
    glass: {
        face: string,
        edge: string,
        shine: string,
        crack: string,
    },
    goo: {
        dark: string,
        mid: string,
        light: string,
        shine: string,
    },
    star: {
        far: string,
        near: string,
        bright: string,
        glow: string,
    },
    life: {
        outline: string,
        face: string,
        shade: string,
        shine: string,
    },
    floatingText: {
        face: string,
        outline: string,
    },
    spike: {
        base: string,
        light: string,
        shade: string,
        tip: string,
    },
    touchIcon: {
        face: string,
        shadow: string,
    },
};

export const BAND_COUNT = 8;

export function readTheme(root: HTMLElement = document.documentElement): Theme {
    const style = getComputedStyle(root);
    const color = (name: string): string => style.getPropertyValue(`--color-${name}`).trim();
    return {
        backgroundBands: Array.from({ length: BAND_COUNT }, (_, i) => color(`background-band-${i}`)),
        boardShade: color('board-shade'),
        ball: {
            highlight: color('ball-highlight'),
            light: color('ball-light'),
            mid: color('ball-mid'),
            shadow: color('ball-shadow'),
            rimLit: color('ball-rim-lit'),
            rimDark: color('ball-rim-dark'),
        },
        platform: {
            face: color('platform-face'),
            top: color('platform-top'),
            shadow: color('platform-shadow'),
            glint: color('platform-glint'),
        },
        glass: {
            face: color('glass-face'),
            edge: color('glass-edge'),
            shine: color('glass-shine'),
            crack: color('glass-crack'),
        },
        goo: {
            dark: color('goo-dark'),
            mid: color('goo-mid'),
            light: color('goo-light'),
            shine: color('goo-shine'),
        },
        star: {
            far: color('star-far'),
            near: color('star-near'),
            bright: color('star-bright'),
            glow: color('star-glow'),
        },
        life: {
            outline: color('life-outline'),
            face: color('life-face'),
            shade: color('life-shade'),
            shine: color('life-shine'),
        },
        floatingText: {
            face: color('floating-text-face'),
            outline: color('floating-text-outline'),
        },
        spike: {
            base: color('spike-base'),
            light: color('spike-light'),
            shade: color('spike-shade'),
            tip: color('spike-tip'),
        },
        touchIcon: {
            face: color('touch-icon-face'),
            shadow: color('touch-icon-shadow'),
        },
    };
}
