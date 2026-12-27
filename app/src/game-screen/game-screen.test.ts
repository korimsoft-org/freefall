import {
  clickedControl,
  dispatchOnClick,
  moveFocusOnArrowKeys,
} from './game-screen';

type ButtonList = {
  container: HTMLElement;
  buttons: HTMLButtonElement[];
  focused: () => string;
};

function givenButtons(...names: string[]): ButtonList {
  const container: HTMLDivElement = document.createElement('div');
  const buttons: HTMLButtonElement[] = names.map((name: string) => {
    const button: HTMLButtonElement = document.createElement('button');
    button.textContent = name;
    return button;
  });
  container.append(...buttons);
  document.body.replaceChildren(container);
  return {
    container,
    buttons,
    focused: () => document.activeElement?.textContent ?? '',
  };
}

function press(key: string, container: HTMLElement): KeyboardEvent {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    cancelable: true,
  });
  moveFocusOnArrowKeys(event, container);
  return event;
}

describe('moveFocusOnArrowKeys', () => {
  it.each([
    ['ArrowDown', 'One', 'Two', 'to the next button'],
    ['ArrowDown', 'Three', 'One', 'from the last button to the first'],
    ['ArrowUp', 'Two', 'One', 'to the previous button'],
    ['ArrowUp', 'One', 'Three', 'from the first button to the last'],
  ])(
    'moves the focus with %s from %s to %s, %s, and keeps the key from scrolling the page',
    (key: string, from: string, to: string) => {
      const {container, buttons, focused} = givenButtons('One', 'Two', 'Three');
      buttons
        .find((button: HTMLButtonElement) => button.textContent === from)
        ?.focus();

      const event: KeyboardEvent = press(key, container);

      expect(focused()).toBe(to);
      expect(event.defaultPrevented).toBe(true);
    },
  );

  it('moves the focus to an input as it does to a button', () => {
    const {container, buttons, focused} = givenButtons('One');
    const input: HTMLInputElement = document.createElement('input');
    container.append(input);
    buttons[0].focus();

    press('ArrowDown', container);

    expect(document.activeElement).toBe(input);
    expect(focused()).toBe('');
  });

  it('moves the focus to a link as it does to a button', () => {
    const {container, buttons} = givenButtons('One');
    const link: HTMLAnchorElement = document.createElement('a');
    link.href = 'https://example.com/';
    container.append(link);
    buttons[0].focus();

    press('ArrowDown', container);

    expect(document.activeElement).toBe(link);
  });

  it('skips a disabled control', () => {
    const {container, buttons, focused} = givenButtons('One', 'Two', 'Three');
    buttons[1].disabled = true;
    buttons[0].focus();

    press('ArrowDown', container);

    expect(focused()).toBe('Three');
  });

  it('leaves the focus and the key alone for any other key', () => {
    const {container, buttons, focused} = givenButtons('One', 'Two');
    buttons[0].focus();

    const event: KeyboardEvent = press('ArrowLeft', container);

    expect(focused()).toBe('One');
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('dispatchOnClick', () => {
  it("sends the event from the element with the clicked control as its detail, instead of the click's default action", () => {
    const element: HTMLElement = document.createElement('div');
    const button: HTMLButtonElement = document.createElement('button');
    element.append(button);
    button.addEventListener('click', dispatchOnClick(element, 'chosen'));
    const sent: Event[] = [];
    element.addEventListener('chosen', event => sent.push(event));
    const click: MouseEvent = new MouseEvent('click', {cancelable: true});

    button.dispatchEvent(click);

    expect(sent.map(clickedControl)).toEqual([button]);
    expect(click.defaultPrevented).toBe(true);
  });
});
