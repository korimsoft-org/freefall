import { within } from '@testing-library/dom';
import { GamePause, PAUSE_QUIT_EVENT, PAUSE_RESUME_EVENT, PAUSE_SETTINGS_EVENT } from './pause';

type PausePage = {
    pause: GamePause,
    buttons: () => string[],
    title: () => string,
    score: () => string,
    focused: () => string,
    events: string[],
    origins: unknown[],
};

function givenAPauseScreen(): PausePage {
    document.body.innerHTML = '';
    const pause = document.createElement('game-pause') as GamePause;
    pause.hidden = true;
    document.body.append(pause);
    const events: string[] = [];
    const origins: unknown[] = [];
    pause.addEventListener(PAUSE_RESUME_EVENT, () => events.push(PAUSE_RESUME_EVENT));
    pause.addEventListener(PAUSE_SETTINGS_EVENT, (event) => {
        events.push(PAUSE_SETTINGS_EVENT);
        origins.push((event as CustomEvent<HTMLElement>).detail);
    });
    pause.addEventListener(PAUSE_QUIT_EVENT, () => events.push(PAUSE_QUIT_EVENT));
    return {
        pause,
        buttons: () => within(pause).getAllByRole('button').map(button => button.textContent ?? ''),
        title: () => pause.querySelector('.game-screen-title')?.textContent ?? '',
        score: () => pause.querySelector('.pause-score')?.textContent ?? '',
        focused: () => document.activeElement?.textContent ?? '',
        events,
        origins,
    };
}

function pressOn(target: HTMLElement, key: string): void {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('GamePause', () => {
    it('stays hidden until it is shown', () => {
        const { pause } = givenAPauseScreen();

        expect(pause).toBeInstanceOf(GamePause);
        expect(pause.hidden).toBe(true);
    });

    it('shows PAUSED, the score in whole points, Resume, Settings and Quit, with Resume selected', () => {
        const { pause, buttons, title, score, focused } = givenAPauseScreen();

        pause.show(1234.7);

        expect(pause.hidden).toBe(false);
        expect(title()).toBe('PAUSED');
        expect(score()).toBe('1234');
        expect(buttons()).toEqual(['Resume', 'Settings', 'Quit']);
        expect(focused()).toBe('Resume');
    });

    it('shows the score of the latest pause', () => {
        const { pause, score } = givenAPauseScreen();
        pause.show(10);

        pause.show(250);

        expect(score()).toBe('250');
    });

    it.each([
        ['Resume', PAUSE_RESUME_EVENT, 'no origin', (): HTMLElement[] => []],
        ['Settings', PAUSE_SETTINGS_EVENT, 'the button as its origin', (button: HTMLElement): HTMLElement[] => [button]],
        ['Quit', PAUSE_QUIT_EVENT, 'no origin', (): HTMLElement[] => []],
    ])('sends from the %s button, when it is clicked, its event %s with %s', (name: string, eventName: string, _origin: string, originsFor: (button: HTMLElement) => HTMLElement[]) => {
        const { pause, events, origins } = givenAPauseScreen();
        pause.show(0);
        const button: HTMLElement = within(pause).getByRole('button', { name });

        button.click();

        expect(events).toEqual([eventName]);
        expect(origins).toEqual(originsFor(button));
    });

    it('moves the selection between Resume, Settings and Quit with the up and down arrow keys', () => {
        const { pause, focused } = givenAPauseScreen();
        pause.show(0);
        const selected: string[] = [];

        for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) {
            pressOn(document.activeElement as HTMLElement, key);
            selected.push(focused());
        }

        expect(selected).toEqual(['Settings', 'Quit', 'Resume', 'Quit']);
    });

    it('hides itself', () => {
        const { pause } = givenAPauseScreen();
        pause.show(0);

        pause.hide();

        expect(pause.hidden).toBe(true);
    });
});
