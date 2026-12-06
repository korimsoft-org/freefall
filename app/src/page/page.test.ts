import { renderPage } from './page';
import { GameHud } from '../hud/hud';
import { GameSpikes } from '../spikes/spikes';
import { GameMenu } from '../menu/menu';
import { GamePause } from '../pause/pause';
import { GameAbout } from '../about/about';
import { GameLicenses } from '../licenses/licenses';
import { GameSettings } from '../settings/settings';
import { GameHighScores } from '../high-scores/high-scores';
import { GameControls } from '../controls/controls';
import { GameWelcome } from '../welcome/welcome';

function givenAnEmptyContainer(): HTMLElement {
    const container = document.createElement('div');
    document.body.replaceChildren(container);
    return container;
}

describe('renderPage', () => {
    it('renders the board with the canvas, the spikes over it, a hidden HUD, the menu, a hidden pause screen, a hidden high scores screen, a hidden settings screen, a hidden about screen, a hidden licenses screen and the welcome, and the controls beside it', () => {
        const container = givenAnEmptyContainer();

        const page = renderPage(container);

        expect(page.backdrop).toBeInstanceOf(HTMLCanvasElement);
        expect(page.canvas).toBeInstanceOf(HTMLCanvasElement);
        expect(page.spikes).toBeInstanceOf(GameSpikes);
        expect(page.hud).toBeInstanceOf(GameHud);
        expect(page.menu).toBeInstanceOf(GameMenu);
        expect(page.pause).toBeInstanceOf(GamePause);
        expect(page.highScores).toBeInstanceOf(GameHighScores);
        expect(page.settings).toBeInstanceOf(GameSettings);
        expect(page.about).toBeInstanceOf(GameAbout);
        expect(page.licenses).toBeInstanceOf(GameLicenses);
        expect(page.controls).toBeInstanceOf(GameControls);
        expect(page.welcome).toBeInstanceOf(GameWelcome);
        expect(Array.from(page.board.children)).toEqual([page.canvas, page.spikes, page.hud, page.menu, page.pause, page.highScores, page.settings, page.about, page.licenses, page.welcome]);
        expect(page.hud.hidden).toBe(true);
        expect(page.pause.hidden).toBe(true);
        expect(page.highScores.hidden).toBe(true);
        expect(page.settings.hidden).toBe(true);
        expect(page.about.hidden).toBe(true);
        expect(page.licenses.hidden).toBe(true);
        expect(container.contains(page.board)).toBe(true);
    });

    it('lets the canvas take the keyboard focus', () => {
        const page = renderPage(givenAnEmptyContainer());

        page.canvas.focus();

        expect(document.activeElement).toBe(page.canvas);
    });

    it('keeps the same elements when rendered again into the same container', () => {
        const container = givenAnEmptyContainer();
        const first = renderPage(container);

        const second = renderPage(container);

        expect(second.menu).toBe(first.menu);
        expect(second.canvas).toBe(first.canvas);
        expect(container.querySelectorAll('game-menu')).toHaveLength(1);
    });
});
