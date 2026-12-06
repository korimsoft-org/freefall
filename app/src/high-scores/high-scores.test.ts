import { within } from '@testing-library/dom';
import { ZOOM_SCREEN_MS } from '../zoom-screen/zoom-screen';
import type { HighScore } from './high-score';
import { HighScoreTable } from './high-score-table';
import { GameHighScores, HIGH_SCORES_SAVED_EVENT } from './high-scores';

const TABLE: HighScoreTable = new HighScoreTable([
    { name: 'A', score: 300 },
    { name: 'B', score: 200 },
    { name: 'C', score: 100 },
]);

type HighScoresPage = {
    highScores: GameHighScores,
    origin: HTMLButtonElement,
    rows: () => string[],
    highlightedRows: () => number[],
    nameInput: () => HTMLInputElement,
    button: (name: string) => HTMLElement,
};

function givenHighScores(): HighScoresPage {
    document.body.innerHTML = `
        <div id="board">
            <button id="origin">High Scores</button>
            <game-high-scores id="high-scores" hidden></game-high-scores>
        </div>`;
    const highScores: GameHighScores = document.getElementById('high-scores') as GameHighScores;
    const tableRows = (): HTMLTableRowElement[] => Array.from(highScores.querySelectorAll('tr'));
    return {
        highScores,
        origin: document.getElementById('origin') as HTMLButtonElement,
        rows: () => tableRows().map((row: HTMLTableRowElement) =>
            Array.from(row.cells, (cell: HTMLTableCellElement) => cell.textContent?.trim()).join(' ')),
        highlightedRows: () => tableRows().flatMap((row: HTMLTableRowElement, index: number) => row.classList.contains('high-scores-new') ? [index] : []),
        nameInput: () => within(highScores).getByRole('textbox', { name: 'Your name' }) as HTMLInputElement,
        button: (name: string) => within(highScores).getByRole('button', { name }),
    };
}

function type(input: HTMLInputElement, text: string): void {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function pressOn(element: Element, key: string): KeyboardEvent {
    const event: KeyboardEvent = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    element.dispatchEvent(event);
    return event;
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('GameHighScores', () => {
    it('is hidden at first', () => {
        const { highScores } = givenHighScores();

        expect(highScores).toBeInstanceOf(GameHighScores);
        expect(highScores.hidden).toBe(true);
    });

    it('shows the board with rank, name and score, no row highlighted, and Back selected when opened', () => {
        const { highScores, origin, rows, highlightedRows, button } = givenHighScores();

        highScores.open(origin, TABLE);

        expect(highScores.hidden).toBe(false);
        expect(within(highScores).queryByText('High Scores')).not.toBeNull();
        expect(rows()).toEqual(['1. A 300', '2. B 200', '3. C 100']);
        expect(highlightedRows()).toEqual([]);
        expect(document.activeElement).toBe(button('Back'));
    });

    it('zooms back out on Back, giving the focus back to its origin', () => {
        const { highScores, origin, button } = givenHighScores();
        highScores.open(origin, TABLE);

        button('Back').click();
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        expect(highScores.hidden).toBe(true);
        expect(document.activeElement).toBe(origin);
    });

    describe('with a new high score of 250 at rank 1', () => {
        function givenANewHighScore(): HighScoresPage {
            const page: HighScoresPage = givenHighScores();
            page.highScores.openNewHighScore(page.origin, { table: TABLE, rank: 1, score: 250 });
            return page;
        }

        it('asks for a name in a highlighted second row, pushing C out, with the name field selected and OK instead of Back', () => {
            const { highScores, rows, highlightedRows, nameInput, button } = givenANewHighScore();

            expect(within(highScores).queryByText('New high score!', { exact: false })).not.toBeNull();
            expect(rows()).toEqual(['1. A 300', '2.  250', '3. B 200']);
            expect(highlightedRows()).toEqual([1]);
            expect(document.activeElement).toBe(nameInput());
            expect(nameInput().maxLength).toBe(10);
            expect(button('OK')).not.toBeNull();
            expect(within(highScores).queryByRole('button', { name: 'Back' })).toBeNull();
        });

        it('drops the characters of the name the arcade font does not draw as they are typed', () => {
            const { nameInput } = givenANewHighScore();

            type(nameInput(), 'Zoë_<3!');

            expect(nameInput().value).toBe('Zo3');
        });

        it('cuts a name pasted longer than 10 characters, keeping letters, digits and spaces', () => {
            const { nameInput } = givenANewHighScore();

            type(nameInput(), 'Ann B 42XYZ');

            expect(nameInput().value).toBe('Ann B 42XY');
        });

        it('saves the name without the spaces around it', () => {
            const { rows, nameInput, button } = givenANewHighScore();
            type(nameInput(), '  ZED  ');

            button('OK').click();

            expect(rows()[1]).toBe('2. ZED 250');
        });

        it('saves ??? for a name of only spaces', () => {
            const { rows, nameInput, button } = givenANewHighScore();
            type(nameInput(), '   ');

            button('OK').click();

            expect(rows()[1]).toBe('2. ??? 250');
        });

        it('saves the name on Enter, showing the board with the row still highlighted, Back selected, and sending the new board', () => {
            const { highScores, rows, highlightedRows, nameInput, button } = givenANewHighScore();
            const saved: jest.Mock = jest.fn();
            highScores.addEventListener(HIGH_SCORES_SAVED_EVENT, saved);
            type(nameInput(), 'ZED');

            const event: KeyboardEvent = pressOn(nameInput(), 'Enter');

            expect(event.defaultPrevented).toBe(true);
            expect(rows()).toEqual(['1. A 300', '2. ZED 250', '3. B 200']);
            expect(highlightedRows()).toEqual([1]);
            expect(document.activeElement).toBe(button('Back'));
            expect((saved.mock.calls[0][0] as CustomEvent<HighScoreTable>).detail.entries).toEqual([
                { name: 'A', score: 300 },
                { name: 'ZED', score: 250 },
                { name: 'B', score: 200 },
            ]);
        });

        it('saves the name on OK, in capitals', () => {
            const { rows, nameInput, button } = givenANewHighScore();
            type(nameInput(), 'zed');

            button('OK').click();

            expect(rows()[1]).toBe('2. ZED 250');
        });

        it('saves ??? when Escape closes it with no name typed, and closes', () => {
            const { highScores, origin, nameInput } = givenANewHighScore();
            const saved: jest.Mock = jest.fn();
            highScores.addEventListener(HIGH_SCORES_SAVED_EVENT, saved);

            pressOn(nameInput(), 'Escape');
            jest.advanceTimersByTime(ZOOM_SCREEN_MS);

            expect((saved.mock.calls[0][0] as CustomEvent<HighScoreTable>).detail.entries[1]).toEqual({ name: '???', score: 250 });
            expect(highScores.hidden).toBe(true);
            expect(document.activeElement).toBe(origin);
        });

        it('saves ??? when Escape closes it with the focus outside the screen, for example after a click beside the table', () => {
            const { highScores, nameInput } = givenANewHighScore();
            const saved: jest.Mock = jest.fn();
            highScores.addEventListener(HIGH_SCORES_SAVED_EVENT, saved);
            nameInput().blur();

            pressOn(document.body, 'Escape');

            expect((saved.mock.calls[0][0] as CustomEvent<HighScoreTable>).detail.entries[1]).toEqual({ name: '???', score: 250 });
        });

        it('keeps the caret after the last allowed character before it when a dropped one is typed in the middle', () => {
            const { nameInput } = givenANewHighScore();
            const input: HTMLInputElement = nameInput();
            input.value = 'Z!ED';
            input.setSelectionRange(2, 2);

            input.dispatchEvent(new Event('input', { bubbles: true }));

            expect(input.value).toBe('ZED');
            expect(input.selectionStart).toBe(1);
        });

        it('saves only once, so Escape after Enter sends nothing more', () => {
            const { highScores, nameInput, button } = givenANewHighScore();
            const saved: jest.Mock = jest.fn();
            highScores.addEventListener(HIGH_SCORES_SAVED_EVENT, saved);
            pressOn(nameInput(), 'Enter');

            pressOn(button('Back'), 'Escape');

            expect(saved).toHaveBeenCalledTimes(1);
        });

        it('starts with an empty name field the next time, whatever was typed before', () => {
            const { highScores, origin, nameInput } = givenANewHighScore();
            type(nameInput(), 'ZED');
            pressOn(nameInput(), 'Enter');

            highScores.openNewHighScore(origin, { table: TABLE, rank: 1, score: 250 });

            expect(nameInput().value).toBe('');
        });
    });

    it.each([
        ['ranks up to 3. and scores of up to 3 digits', TABLE, '2', '3'],
        ['ranks up to 10. and a score of 6 digits', new HighScoreTable([{ name: 'A', score: 123456 }, ...Array.from({ length: 9 }, (): HighScore => ({ name: 'B', score: 1 }))]), '3', '6'],
    ])('sizes its columns to the longest rank and score, for %s', (_, table, rankLength, scoreLength) => {
        const { highScores, origin } = givenHighScores();

        highScores.open(origin, table);

        const style: CSSStyleDeclaration = (highScores.querySelector('table') as HTMLTableElement).style;
        expect(style.getPropertyValue('--rank-length')).toBe(rankLength);
        expect(style.getPropertyValue('--score-length')).toBe(scoreLength);
    });

    it('keeps one board when it is moved', () => {
        const { highScores, origin, rows } = givenHighScores();
        highScores.open(origin, TABLE);
        const elsewhere: HTMLElement = document.createElement('div');
        document.body.append(elsewhere);

        elsewhere.append(highScores);

        expect(rows()).toHaveLength(TABLE.entries.length);
    });
});
