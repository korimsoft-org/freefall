import { within } from '@testing-library/dom';
import { GameMenu, MENU_ABOUT_EVENT, MENU_HIGH_SCORES_EVENT, MENU_SETTINGS_EVENT, MENU_SLIDE_MS, MENU_START_EVENT } from './menu';

type MenuPage = {
    menu: GameMenu,
    buttons: () => string[],
    startButton: () => HTMLElement,
    settingsButton: () => HTMLElement,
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
        settingsButton: () => within(menu).getByRole('button', { name: 'Settings' }),
        aboutButton: () => within(menu).getByRole('button', { name: 'About' }),
        gameOverMessage: () => menu.querySelector('.game-over') as HTMLElement,
        finalScore: () => menu.querySelector('.final-score')?.textContent ?? '',
        sliding: () => menu.classList.contains('sliding-in'),
    };
}

function pressOn(target: HTMLElement, key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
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

    it('slides Start, High Scores, Settings and About in', () => {
        const { menu, buttons, sliding } = givenAMenu();

        menu.slideIn();

        expect(buttons()).toEqual(['Start', 'High Scores', 'Settings', 'About']);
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

    it('shows Start, High Scores, Settings and About at once, without sliding', () => {
        const { menu, buttons, sliding } = givenAMenu();

        menu.showButtons();

        expect(buttons()).toEqual(['Start', 'High Scores', 'Settings', 'About']);
        expect(sliding()).toBe(false);
    });

    it('does not slide the buttons in again when it shows Game Over', () => {
        const { menu, buttons, sliding } = givenAMenu();
        menu.slideIn();
        jest.advanceTimersByTime(MENU_SLIDE_MS);
        menu.hide();

        menu.showGameOver(10);

        expect(buttons()).toEqual(['Start', 'High Scores', 'Settings', 'About']);
        expect(sliding()).toBe(false);
    });

    it('sends a start event when Start is clicked', () => {
        const { menu, startButton } = givenAMenuWithItsButtons();
        const started = jest.fn();
        menu.addEventListener(MENU_START_EVENT, started);

        startButton().click();

        expect(started).toHaveBeenCalledTimes(1);
    });

    it('sends a high scores event from the High Scores button when High Scores is clicked', () => {
        const { menu } = givenAMenuWithItsButtons();
        const highScores: jest.Mock = jest.fn();
        menu.addEventListener(MENU_HIGH_SCORES_EVENT, highScores);
        const highScoresButton: HTMLElement = within(menu).getByRole('button', { name: 'High Scores' });

        highScoresButton.click();

        expect(highScores).toHaveBeenCalledTimes(1);
        expect((highScores.mock.calls[0][0] as CustomEvent<HTMLElement>).detail).toBe(highScoresButton);
    });

    it('names Start as the button a screen opened from the game over gives the focus back to', () => {
        const { menu, startButton } = givenAMenuWithItsButtons();

        expect(menu.start).toBe(startButton());
    });

    it('sends a settings event from the Settings button when Settings is clicked', () => {
        const { menu, settingsButton } = givenAMenuWithItsButtons();
        const settings: jest.Mock = jest.fn();
        menu.addEventListener(MENU_SETTINGS_EVENT, settings);

        settingsButton().click();

        expect(settings).toHaveBeenCalledTimes(1);
        expect((settings.mock.calls[0][0] as CustomEvent<HTMLElement>).detail).toBe(settingsButton());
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

    it.each([
        ['slides its buttons in', (menu: GameMenu) => menu.slideIn()],
        ['shows its buttons at once', (menu: GameMenu) => menu.showButtons()],
        ['shows Game Over', (menu: GameMenu) => { menu.showButtons(); menu.hide(); document.body.focus(); menu.showGameOver(10); }],
    ])('selects Start when it %s', (_, show) => {
        const { menu, startButton } = givenAMenu();

        show(menu);

        expect(document.activeElement).toBe(startButton());
    });

    it.each([
        ['ArrowDown', 'Start', 'High Scores'],
        ['ArrowDown', 'High Scores', 'Settings'],
        ['ArrowDown', 'Settings', 'About'],
        ['ArrowDown', 'About', 'Start'],
        ['ArrowUp', 'Start', 'About'],
        ['ArrowUp', 'About', 'Settings'],
        ['ArrowUp', 'Settings', 'High Scores'],
        ['ArrowUp', 'High Scores', 'Start'],
    ])('moves the selection with %s from %s to %s', (key, from, to) => {
        const { menu } = givenAMenuWithItsButtons();
        const button = (name: string) => within(menu).getByRole('button', { name });
        button(from).focus();

        const event = pressOn(button(from), key);

        expect(document.activeElement).toBe(button(to));
        expect(event.defaultPrevented).toBe(true);
    });

    it.each(['Enter', ' ', 'Tab', 'ArrowLeft'])('leaves %j to the browser', (key) => {
        const { startButton } = givenAMenuWithItsButtons();

        const event = pressOn(startButton(), key);

        expect(document.activeElement).toBe(startButton());
        expect(event.defaultPrevented).toBe(false);
    });

    it('keeps one set of buttons when it is moved', () => {
        const { menu, buttons } = givenAMenuWithItsButtons();
        const elsewhere = document.createElement('div');
        document.body.append(elsewhere);

        elsewhere.append(menu);

        expect(buttons()).toEqual(['Start', 'High Scores', 'Settings', 'About']);
    });
});
