import './game-control.css';

export const GAME_SCREEN_CLASS = 'game-screen';

const SELECTION_STEPS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
const FOCUSABLE_CONTROLS = 'button:enabled, input:enabled';

export function moveFocusOnArrowKeys(event: KeyboardEvent, container: HTMLElement | undefined): void {
    const step: number | undefined = SELECTION_STEPS[event.key];
    if (step === undefined) {
        return;
    }
    event.preventDefault();
    moveFocus(container, step);
}

export function moveFocus(container: HTMLElement | undefined, step: number): void {
    const controls: HTMLElement[] = [...container?.querySelectorAll<HTMLElement>(FOCUSABLE_CONTROLS) ?? []];
    const selected: number = controls.indexOf(document.activeElement as HTMLElement);
    controls.at((selected + step) % controls.length)?.focus();
}
