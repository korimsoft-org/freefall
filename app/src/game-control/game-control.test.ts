import { clickedControl, dispatchOnClick, moveFocusOnArrowKeys } from './game-control';

type ButtonList = {
    container: HTMLElement,
    buttons: HTMLButtonElement[],
    focused: () => string,
};

function givenButtons(...names: string[]): ButtonList {
    const container = document.createElement('div');
    const buttons = names.map(name => {
        const button = document.createElement('button');
        button.textContent = name;
        return button;
    });
    container.append(...buttons);
    document.body.replaceChildren(container);
    return { container, buttons, focused: () => document.activeElement?.textContent ?? '' };
}

function press(key: string, container: HTMLElement): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, cancelable: true });
    moveFocusOnArrowKeys(event, container);
    return event;
}

describe('moveFocusOnArrowKeys', () => {
    it('moves the focus to the next button on ArrowDown', () => {
        const { container, buttons, focused } = givenButtons('One', 'Two', 'Three');
        buttons[0].focus();

        const event = press('ArrowDown', container);

        expect(focused()).toBe('Two');
        expect(event.defaultPrevented).toBe(true);
    });

    it('moves the focus from the last button to the first on ArrowDown', () => {
        const { container, buttons, focused } = givenButtons('One', 'Two', 'Three');
        buttons[2].focus();

        press('ArrowDown', container);

        expect(focused()).toBe('One');
    });

    it('moves the focus to the previous button on ArrowUp', () => {
        const { container, buttons, focused } = givenButtons('One', 'Two', 'Three');
        buttons[1].focus();

        press('ArrowUp', container);

        expect(focused()).toBe('One');
    });

    it('moves the focus from the first button to the last on ArrowUp', () => {
        const { container, buttons, focused } = givenButtons('One', 'Two', 'Three');
        buttons[0].focus();

        press('ArrowUp', container);

        expect(focused()).toBe('Three');
    });

    it('moves the focus to an input as it does to a button', () => {
        const { container, buttons, focused } = givenButtons('One');
        const input: HTMLInputElement = document.createElement('input');
        container.append(input);
        buttons[0].focus();

        press('ArrowDown', container);

        expect(document.activeElement).toBe(input);
        expect(focused()).toBe('');
    });

    it('skips a disabled control', () => {
        const { container, buttons, focused } = givenButtons('One', 'Two', 'Three');
        buttons[1].disabled = true;
        buttons[0].focus();

        press('ArrowDown', container);

        expect(focused()).toBe('Three');
    });

    it('leaves the focus and the key alone for any other key', () => {
        const { container, buttons, focused } = givenButtons('One', 'Two');
        buttons[0].focus();

        const event = press('ArrowLeft', container);

        expect(focused()).toBe('One');
        expect(event.defaultPrevented).toBe(false);
    });
});

describe('dispatchOnClick', () => {
    it('sends the event from the element with the clicked control as its detail, instead of the click\'s default action', () => {
        const element: HTMLElement = document.createElement('div');
        const button: HTMLButtonElement = document.createElement('button');
        element.append(button);
        button.addEventListener('click', dispatchOnClick(element, 'chosen'));
        const sent: Event[] = [];
        element.addEventListener('chosen', event => sent.push(event));
        const click: MouseEvent = new MouseEvent('click', { cancelable: true });

        button.dispatchEvent(click);

        expect(sent.map(clickedControl)).toEqual([button]);
        expect(click.defaultPrevented).toBe(true);
    });
});
