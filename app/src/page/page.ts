import { html, render } from 'lit-html';
import { createRef, ref, type Ref } from 'lit-html/directives/ref.js';
import { GameHud } from '../hud/hud';
import { GameSpikes } from '../spikes/spikes';
import { GameMenu } from '../menu/menu';
import { GamePause } from '../pause/pause';
import { GameAbout } from '../about/about';
import { GameLicenses } from '../licenses/licenses';
import { GameHighScores } from '../high-scores/high-scores';
import { GameSettings } from '../settings/settings';
import { GameControls } from '../controls/controls';
import { GameWelcome } from '../welcome/welcome';

export type Page = {
    backdrop: HTMLCanvasElement,
    board: HTMLElement,
    canvas: HTMLCanvasElement,
    spikes: GameSpikes,
    hud: GameHud,
    menu: GameMenu,
    pause: GamePause,
    highScores: GameHighScores,
    settings: GameSettings,
    about: GameAbout,
    licenses: GameLicenses,
    controls: GameControls,
    welcome: GameWelcome,
};

type PageRefs = { [Part in keyof Page]: Ref<Page[Part]> };

export function renderPage(container: HTMLElement): Page {
    const refs: PageRefs = {
        backdrop: createRef(),
        board: createRef(),
        canvas: createRef(),
        spikes: createRef(),
        hud: createRef(),
        menu: createRef(),
        pause: createRef(),
        highScores: createRef(),
        settings: createRef(),
        about: createRef(),
        licenses: createRef(),
        controls: createRef(),
        welcome: createRef(),
    };
    render(html`
        <canvas id="backdrop" ${ref(refs.backdrop)}></canvas>
        <div class="center">
            <div class="game">
                <div class="board" id="board" ${ref(refs.board)}>
                    <canvas id="canvas" tabindex="-1" ${ref(refs.canvas)}></canvas>
                    <game-spikes id="spikes" ${ref(refs.spikes)}></game-spikes>
                    <game-hud id="hud" hidden ${ref(refs.hud)}></game-hud>
                    <game-menu id="menu" ${ref(refs.menu)}></game-menu>
                    <game-pause id="pause" hidden ${ref(refs.pause)}></game-pause>
                    <game-high-scores id="high-scores" hidden ${ref(refs.highScores)}></game-high-scores>
                    <game-settings id="settings" hidden ${ref(refs.settings)}></game-settings>
                    <game-about id="about" hidden ${ref(refs.about)}></game-about>
                    <game-licenses id="licenses" hidden ${ref(refs.licenses)}></game-licenses>
                    <game-welcome id="welcome" ${ref(refs.welcome)}></game-welcome>
                </div>
            </div>
        </div>
        <game-controls id="controls" ${ref(refs.controls)}></game-controls>`, container);
    return {
        backdrop: rendered(refs.backdrop, HTMLCanvasElement),
        board: rendered(refs.board, HTMLElement),
        canvas: rendered(refs.canvas, HTMLCanvasElement),
        spikes: rendered(refs.spikes, GameSpikes),
        hud: rendered(refs.hud, GameHud),
        menu: rendered(refs.menu, GameMenu),
        pause: rendered(refs.pause, GamePause),
        highScores: rendered(refs.highScores, GameHighScores),
        settings: rendered(refs.settings, GameSettings),
        about: rendered(refs.about, GameAbout),
        licenses: rendered(refs.licenses, GameLicenses),
        controls: rendered(refs.controls, GameControls),
        welcome: rendered(refs.welcome, GameWelcome),
    };
}

function rendered<T extends HTMLElement>(part: Ref<T>, type: new () => T): T {
    if (!(part.value instanceof type)) {
        throw new Error(`The page has no ${type.name} where it should be`);
    }
    return part.value;
}
