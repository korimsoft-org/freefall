export type BallColors = {
  highlight: string;
  light: string;
  mid: string;
  shadow: string;
  rimLit: string;
  rimDark: string;
};

export type FireColors = {
  red: string;
  orange: string;
  yellow: string;
};

// The colours themselves are in app/resources/styles/theme.css; this only reads the ones the canvas needs.
export type Theme = {
  // From the bottom of the screen to the top.
  backgroundBands: string[];
  boardShade: string;
  ball: BallColors;
  fireball: BallColors;
  platform: {
    face: string;
    top: string;
    shadow: string;
    glint: string;
  };
  glass: {
    face: string;
    edge: string;
    shine: string;
    crack: string;
  };
  goo: {
    dark: string;
    mid: string;
    light: string;
    shine: string;
  };
  ice: {
    frost: string;
    face: string;
    shade: string;
  };
  star: {
    far: string;
    near: string;
    bright: string;
    glow: string;
  };
  life: {
    outline: string;
    face: string;
    shade: string;
    shine: string;
  };
  flame: FireColors & {
    outline: string;
  };
  wormhole: {
    rim: string;
    arm: string;
    armShade: string;
    core: string;
  };
  wormholeGate: {
    faint: string;
    glow: string;
    core: string;
    flare: string;
  };
  explosion: FireColors & {
    dark: string;
  };
  floatingText: {
    face: string;
    outline: string;
  };
  spike: {
    base: string;
    light: string;
    shade: string;
    tip: string;
  };
  touchIcon: {
    face: string;
    shadow: string;
  };
};

export const BAND_COUNT = 8;

// Gives the value of the colour variable `--color-<name>`.
export type ColorLookup = (name: string) => string;

export function readTheme(root: HTMLElement = document.documentElement): Theme {
  const style = getComputedStyle(root);
  return themeFrom(name => style.getPropertyValue(`--color-${name}`).trim());
}

export function themeFrom(color: ColorLookup): Theme {
  const ballColors = (name: string): BallColors => ({
    highlight: color(`${name}-highlight`),
    light: color(`${name}-light`),
    mid: color(`${name}-mid`),
    shadow: color(`${name}-shadow`),
    rimLit: color(`${name}-rim-lit`),
    rimDark: color(`${name}-rim-dark`),
  });
  return {
    backgroundBands: Array.from({length: BAND_COUNT}, (_, i) =>
      color(`background-band-${i}`),
    ),
    boardShade: color('board-shade'),
    ball: ballColors('ball'),
    fireball: ballColors('fireball'),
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
    ice: {
      frost: color('ice-frost'),
      face: color('ice-face'),
      shade: color('ice-shade'),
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
    flame: {
      outline: color('flame-outline'),
      red: color('flame-red'),
      orange: color('flame-orange'),
      yellow: color('flame-yellow'),
    },
    wormhole: {
      rim: color('wormhole-rim'),
      arm: color('wormhole-arm'),
      armShade: color('wormhole-arm-shade'),
      core: color('wormhole-core'),
    },
    wormholeGate: {
      faint: color('wormhole-gate-faint'),
      glow: color('wormhole-gate-glow'),
      core: color('wormhole-gate-core'),
      flare: color('wormhole-gate-flare'),
    },
    explosion: {
      dark: color('explosion-dark'),
      red: color('explosion-red'),
      orange: color('explosion-orange'),
      yellow: color('explosion-yellow'),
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
