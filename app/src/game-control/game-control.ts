import './game-control.css';

export const GAME_SCREEN_CLASS = 'game-screen';

const SELECTION_STEPS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };

export function moveFocusOnArrowKeys(event: KeyboardEvent, container: HTMLElement | undefined): void {
    const step = SELECTION_STEPS[event.key];
    if (step === undefined) {
        return;
    }
    event.preventDefault();
    const buttons = [...container?.querySelectorAll('button') ?? []];
    const selected = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons.at((selected + step) % buttons.length)?.focus();
}
