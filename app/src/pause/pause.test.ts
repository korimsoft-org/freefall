import { within } from '@testing-library/dom';
import { GamePause, PAUSE_QUIT_EVENT, PAUSE_RESUME_EVENT } from './pause';

type PausePage = {
    pause: GamePause,
    buttons: () => string[],
    resumeButton: () => HTMLElement,
    quitButton: () => HTMLElement,
    title: () => string,
    score: () => string,
    focused: () => string,
    events: string[],
};

function givenAPauseScreen(): PausePage {
    document.body.innerHTML = '';
    const pause = document.createElement('game-pause') as GamePause;
    pause.hidden = true;
    document.body.append(pause);
    const events: string[] = [];
    pause.addEventListener(PAUSE_RESUME_EVENT, () => events.push(PAUSE_RESUME_EVENT));
    pause.addEventListener(PAUSE_QUIT_EVENT, () => events.push(PAUSE_QUIT_EVENT));
    return {
        pause,
        buttons: () => within(pause).getAllByRole('button').map(button => button.textContent ?? ''),
        resumeButton: () => within(pause).getByRole('button', { name: 'Resume' }),
        quitButton: () => within(pause).getByRole('button', { name: 'Quit' }),
        title: () => pause.querySelector('.game-screen-title')?.textContent ?? '',
        score: () => pause.querySelector('.pause-score')?.textContent ?? '',
        focused: () => document.activeElement?.textContent ?? '',
        events,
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

    it('shows PAUSED, the score in whole points, Resume and Quit, with Resume selected', () => {
        const { pause, buttons, title, score, focused } = givenAPauseScreen();

        pause.show(1234.7);

        expect(pause.hidden).toBe(false);
        expect(title()).toBe('PAUSED');
        expect(score()).toBe('1234');
        expect(buttons()).toEqual(['Resume', 'Quit']);
        expect(focused()).toBe('Resume');
    });

    it('shows the score of the latest pause', () => {
        const { pause, score } = givenAPauseScreen();
        pause.show(10);

        pause.show(250);

        expect(score()).toBe('250');
    });

    it('sends a resume event when Resume is clicked', () => {
        const { pause, resumeButton, events } = givenAPauseScreen();
        pause.show(0);

        resumeButton().click();

        expect(events).toEqual([PAUSE_RESUME_EVENT]);
    });

    it('sends a quit event when Quit is clicked', () => {
        const { pause, quitButton, events } = givenAPauseScreen();
        pause.show(0);

        quitButton().click();

        expect(events).toEqual([PAUSE_QUIT_EVENT]);
    });

    it('moves the selection between Resume and Quit with the up and down arrow keys', () => {
        const { pause, resumeButton, quitButton, focused } = givenAPauseScreen();
        pause.show(0);

        pressOn(resumeButton(), 'ArrowDown');
        const afterDown = focused();
        pressOn(quitButton(), 'ArrowUp');

        expect([afterDown, focused()]).toEqual(['Quit', 'Resume']);
    });

    it('hides itself', () => {
        const { pause } = givenAPauseScreen();
        pause.show(0);

        pause.hide();

        expect(pause.hidden).toBe(true);
    });
});
