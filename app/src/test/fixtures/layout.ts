import type { Layout } from '../../layout/layout';
import { aSize } from '../../geometry/size';

export const GAME_LAYOUT: Layout = { board: aSize(300, 500), boardFrame: 10, lifeBall: 12, powerUpLine: 60 };

// jsdom does not load style.css, so the root gets the game's own sizes.
export function givenLayout(): Layout {
    const { board, boardFrame, lifeBall, powerUpLine } = GAME_LAYOUT;
    const variables = {
        'board-width': board.width,
        'board-height': board.height,
        'board-frame': boardFrame,
        'hud-life-size': lifeBall,
        'hud-power-up-width': powerUpLine,
    };
    for (const [name, value] of Object.entries(variables)) {
        document.documentElement.style.setProperty(`--${name}`, `${value}px`);
    }
    return GAME_LAYOUT;
}
