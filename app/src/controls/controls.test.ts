import { within } from '@testing-library/dom';
import { CONTROLS_PAUSE_EVENT, CONTROLS_STEER_EVENT, GameControls, SteerDirection } from './controls';
import { ControlIcon, controlIconSvg } from './control-icon-pixels';
import { givenTheme } from '../test/fixtures/fixtures';
import type { Theme } from '../theme/theme';

type ControlsPage = {
    controls: GameControls,
    buttons: () => string[],
    left: () => HTMLElement,
    right: () => HTMLElement,
    pause: () => HTMLElement,
    steered: SteerDirection[],
    paused: Event[],
};

function givenControls(): ControlsPage {
    document.body.innerHTML = '';
    const controls = document.createElement('game-controls') as GameControls;
    document.body.append(controls);
    const steered: SteerDirection[] = [];
    controls.addEventListener(CONTROLS_STEER_EVENT, (event) => steered.push((event as CustomEvent<SteerDirection>).detail));
    const paused: Event[] = [];
    controls.addEventListener(CONTROLS_PAUSE_EVENT, (event) => paused.push(event));
    return {
        controls,
        buttons: () => within(controls).getAllByRole('button').map(button => button.getAttribute('aria-label') ?? ''),
        left: () => within(controls).getByRole('button', { name: 'Left' }),
        right: () => within(controls).getByRole('button', { name: 'Right' }),
        pause: () => within(controls).getByRole('button', { name: 'Pause' }),
        steered,
        paused,
    };
}

function touch(button: HTMLElement, type: 'pointerdown' | 'pointerup' | 'pointercancel', pointerId: number): void {
    button.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId }));
}

describe('GameControls', () => {
    it('shows a Left and a Right button, and no Pause button at first', () => {
        const { controls, buttons } = givenControls();

        expect(controls).toBeInstanceOf(GameControls);
        expect(buttons()).toEqual(['Left', 'Right']);
    });

    it('steers left while Left is held and stops when it is lifted', () => {
        const { left, steered } = givenControls();

        touch(left(), 'pointerdown', 1);
        touch(left(), 'pointerup', 1);

        expect(steered).toEqual(['left', 'none']);
    });

    it('steers right while Right is held and stops when it is lifted', () => {
        const { right, steered } = givenControls();

        touch(right(), 'pointerdown', 1);
        touch(right(), 'pointerup', 1);

        expect(steered).toEqual(['right', 'none']);
    });

    it('goes back to the button still held when the other one is lifted', () => {
        const { left, right, steered } = givenControls();

        touch(left(), 'pointerdown', 1);
        touch(right(), 'pointerdown', 2);
        touch(right(), 'pointerup', 2);
        touch(left(), 'pointerup', 1);

        expect(steered).toEqual(['left', 'right', 'left', 'none']);
    });

    it('treats a cancelled touch as a lifted finger', () => {
        const { left, steered } = givenControls();

        touch(left(), 'pointerdown', 1);
        touch(left(), 'pointercancel', 1);

        expect(steered).toEqual(['left', 'none']);
    });

    it('stops the page from handling the press, so the phone neither scrolls nor selects', () => {
        const { left } = givenControls();
        const press = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1 });

        left().dispatchEvent(press);

        expect(press.defaultPrevented).toBe(true);
    });

    it('builds no second pair of buttons when it is connected again', () => {
        const { controls, buttons } = givenControls();

        document.body.append(controls);

        expect(buttons()).toEqual(['Left', 'Right']);
    });

    it('shows a Pause button between Left and Right when asked to', () => {
        const { controls, buttons } = givenControls();

        controls.showPause();

        expect(buttons()).toEqual(['Left', 'Pause', 'Right']);
    });

    it('hides the Pause button again when asked to', () => {
        const { controls, buttons } = givenControls();
        controls.showPause();

        controls.hidePause();

        expect(buttons()).toEqual(['Left', 'Right']);
    });

    it('sends a pause event when Pause is tapped, and no steering', () => {
        const { controls, pause, paused, steered } = givenControls();
        controls.showPause();

        pause().click();

        expect(paused).toHaveLength(1);
        expect(steered).toEqual([]);
    });

    it('shows each button\'s pixel-art icon in the colours of the theme', () => {
        const { controls, left, right, pause } = givenControls();
        const theme: Theme = givenTheme();
        const markupOf = (icon: ControlIcon): string => {
            const expected: HTMLSpanElement = document.createElement('span');
            expected.innerHTML = controlIconSvg(icon, theme);
            return expected.innerHTML;
        };

        controls.useTheme(theme);
        controls.showPause();

        expect(left().querySelector('.touch-icon')?.innerHTML).toBe(markupOf(ControlIcon.left));
        expect(right().querySelector('.touch-icon')?.innerHTML).toBe(markupOf(ControlIcon.right));
        expect(pause().querySelector('.touch-icon')?.innerHTML).toBe(markupOf(ControlIcon.pause));
    });
});
