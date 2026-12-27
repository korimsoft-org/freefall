import './game-screen.css';

export const GAME_SCREEN_CLASS = 'game-screen';

export const ARROW_KEY_STEPS: Record<string, number> = {
  ArrowDown: 1,
  ArrowUp: -1,
};
const FOCUSABLE_CONTROLS = 'button:enabled, input:enabled, a[href]';

export function moveFocusOnArrowKeys(
  event: KeyboardEvent,
  container: HTMLElement | undefined,
): void {
  const step: number | undefined = ARROW_KEY_STEPS[event.key];
  if (step === undefined) {
    return;
  }
  event.preventDefault();
  moveFocus(container, step);
}

export function moveFocus(
  container: HTMLElement | undefined,
  step: number,
): void {
  const controls: HTMLElement[] = [
    ...(container?.querySelectorAll<HTMLElement>(FOCUSABLE_CONTROLS) ?? []),
  ];
  const selected: number = controls.indexOf(
    document.activeElement as HTMLElement,
  );
  controls.at((selected + step) % controls.length)?.focus();
}

export function dispatchOnClick(
  element: HTMLElement,
  eventName: string,
): (event: Event) => void {
  return (event: Event) => {
    event.preventDefault();
    element.dispatchEvent(
      new CustomEvent<EventTarget | null>(eventName, {
        detail: event.currentTarget,
      }),
    );
  };
}

export function clickedControl(event: Event): HTMLElement {
  return (event as CustomEvent<HTMLElement>).detail;
}
