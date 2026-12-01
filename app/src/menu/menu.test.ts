import { within } from '@testing-library/dom';
import { GameMenu, MENU_ABOUT_EVENT, MENU_SLIDE_MS, MENU_START_EVENT } from './menu';

type MenuPage = {
    menu: GameMenu,
    buttons: () => string[],
    startButton: () => HTMLElement,
    aboutButton: () => HTMLElement,
    gameOverMessage: () => HTMLElement,
    finalScore: () => string,
    sliding: () => boolean,
};

function givenAMenu(): MenuPage {
    document.body.innerHTML = '';
    const menu = document.createElement('game-menu') as GameMenu;
    document.body.append(menu);
    return {
        menu,
        buttons: () => within(menu).getAllByRole('button').map(button => button.textContent ?? ''),
        startButton: () => within(menu).getByRole('button', { name: 'Start' }),
        aboutButton: () => within(menu).getByRole('button', { name: 'About' }),
        gameOverMessage: () => menu.querySelector('.game-over') as HTMLElement,
        finalScore: () => menu.querySelector('.final-score')?.textContent ?? '',
        sliding: () => menu.classList.contains('sliding-in'),
    };
}

function givenAMenuWithItsButtons(): MenuPage {
    const page = givenAMenu();
    page.menu.showButtons();
    return page;
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('GameMenu', () => {
    it('shows itself without buttons and without the Game Over message at first', () => {
        const { menu, gameOverMessage } = givenAMenu();

        expect(menu).toBeInstanceOf(GameMenu);
        expect(menu.hidden).toBe(false);
        expect(within(menu).queryAllByRole('button')).toEqual([]);
        expect(gameOverMessage().hidden).toBe(true);
    });

    it('slides Start and About in', () => {
        const { menu, buttons, sliding } = givenAMenu();

        menu.slideIn();

        expect(buttons()).toEqual(['Start', 'About']);
        expect(sliding()).toBe(true);
    });

    it('stops sliding once the buttons are in', () => {
        const { menu, sliding } = givenAMenu();
        menu.slideIn();

        jest.advanceTimersByTime(MENU_SLIDE_MS - 1);
        expect(sliding()).toBe(true);

        jest.advanceTimersByTime(1);
        expect(sliding()).toBe(false);
    });

    it('shows Start and About at once, without sliding', () => {
        const { menu, buttons, sliding } = givenAMenu();

        menu.showButtons();

        expect(buttons()).toEqual(['Start', 'About']);
        expect(sliding()).toBe(false);
    });

    it('does not slide the buttons in again when it shows Game Over', () => {
        const { menu, buttons, sliding } = givenAMenu();
        menu.slideIn();
        jest.advanceTimersByTime(MENU_SLIDE_MS);
        menu.hide();

        menu.showGameOver(10);

        expect(buttons()).toEqual(['Start', 'About']);
        expect(sliding()).toBe(false);
    });

    it('sends a start event when Start is clicked', () => {
        const { menu, startButton } = givenAMenuWithItsButtons();
        const started = jest.fn();
        menu.addEventListener(MENU_START_EVENT, started);

        startButton().click();

        expect(started).toHaveBeenCalledTimes(1);
    });

    it('sends an about event from the About button when About is clicked', () => {
        const { menu, aboutButton } = givenAMenuWithItsButtons();
        const about = jest.fn();
        menu.addEventListener(MENU_ABOUT_EVENT, about);

        aboutButton().click();

        expect(about).toHaveBeenCalledTimes(1);
        expect((about.mock.calls[0][0] as CustomEvent<HTMLElement>).detail).toBe(aboutButton());
    });

    it('hides itself', () => {
        const { menu } = givenAMenu();

        menu.hide();

        expect(menu.hidden).toBe(true);
    });

    it('shows itself again with Game Over and the final score in whole points', () => {
        const { menu, gameOverMessage, finalScore } = givenAMenu();
        menu.hide();

        menu.showGameOver(1234.7);

        expect(menu.hidden).toBe(false);
        expect(gameOverMessage().hidden).toBe(false);
        expect(gameOverMessage().textContent).toContain('Game Over');
        expect(finalScore()).toBe('1234');
    });

    it('keeps one set of buttons when it is moved', () => {
        const { menu, buttons } = givenAMenuWithItsButtons();
        const elsewhere = document.createElement('div');
        document.body.append(elsewhere);

        elsewhere.append(menu);

        expect(buttons()).toEqual(['Start', 'About']);
    });
});
