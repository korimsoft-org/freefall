import './high-scores.css';
import { html, nothing, render, type TemplateResult } from 'lit-html';
import { createRef, ref, type Ref } from 'lit-html/directives/ref.js';
import { live } from 'lit-html/directives/live.js';
import { defineOnce } from '../custom-element/custom-element';
import { ZOOM_SCREEN_CLASS, ZoomScreen } from '../zoom-screen/zoom-screen';
import { aHighScore, type HighScore } from './high-score';
import { HighScoreTable } from './high-score-table';

export const HIGH_SCORES_SAVED_EVENT = 'high-scores-saved';

export type NewHighScore = {
    table: HighScoreTable,
    rank: number,
    score: number,
};

const NEW_HIGH_SCORE_CLASS = 'high-scores-new';
const NICKNAME_MAX_LENGTH = 10;
const NO_NICKNAME = '???';

// The arcade font draws only plain ASCII, so other characters would show in a fallback font.
const NOT_NICKNAME_CHARACTERS = /[^A-Za-z0-9 ]/g;

function sanitizeNickname(text: string): string {
    return text.replace(NOT_NICKNAME_CHARACTERS, '').slice(0, NICKNAME_MAX_LENGTH);
}

function toNickname(text: string): string {
    return sanitizeNickname(text).trim().toUpperCase() || NO_NICKNAME;
}

function rankLabel(rank: number): string {
    return `${rank + 1}.`;
}

function getLongestTextLength(texts: string[]): number {
    return Math.max(0, ...texts.map((text: string) => text.length));
}

class GameHighScoresElement extends HTMLElement {
    private readonly zoom: ZoomScreen = new ZoomScreen(this, { closing: () => this.save() });
    private readonly nameInput: Ref<HTMLInputElement> = createRef();
    private readonly button: Ref<HTMLButtonElement> = createRef();
    private table: HighScoreTable = new HighScoreTable([]);
    private highlighted?: number;
    private entry?: NewHighScore;

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, 'text-small');
        this.addEventListener('keydown', this.onKeyDown);
        this.render();
    }

    open(origin: HTMLElement, table: HighScoreTable): void {
        this.table = table;
        this.highlighted = undefined;
        this.entry = undefined;
        this.render();
        this.zoom.open(origin);
    }

    openNewHighScore(origin: HTMLElement, entry: NewHighScore): void {
        this.table = entry.table;
        this.highlighted = entry.rank;
        this.entry = entry;
        this.render();
        this.zoom.open(origin);
    }

    close(): void {
        this.zoom.close();
    }

    private render(): void {
        const rows: readonly HighScore[] = (this.entry
            ? this.entry.table.addEntryToHighScores(this.entry.rank, aHighScore('', this.entry.score))
            : this.table).entries;
        const rankLength: number = getLongestTextLength(rows.map((_: HighScore, rank: number) => rankLabel(rank)));
        const scoreLength: number = getLongestTextLength(rows.map((row: HighScore) => String(row.score)));
        render(html`
            <header class="heading">High Scores</header>
            ${this.entry ? html`<p class="high-scores-message">New high score!<br>Enter your name.</p>` : nothing}
            <table class="high-scores-table text-normal" style="--rank-length: ${rankLength}; --nickname-length: ${NICKNAME_MAX_LENGTH}; --score-length: ${scoreLength}">
                <tbody>
                    ${rows.map((row: HighScore, rank: number) => html`
                        <tr class=${rank === this.highlighted ? NEW_HIGH_SCORE_CLASS : ''}>
                            <td class="high-scores-rank">${rankLabel(rank)}</td>
                            <td class="high-scores-name">${this.entry && rank === this.entry.rank ? this.nameField() : row.name}</td>
                            <td class="high-scores-score">${row.score}</td>
                        </tr>`)}
                </tbody>
            </table>
            <button class="game-control" ${ref(this.button)} @click=${this.onButton}>${this.entry ? 'OK' : 'Back'}</button>`, this);
    }

    private nameField(): TemplateResult {
        return html`<input class="high-scores-name-input game-control-sunken" type="text" aria-label="Your name" autocomplete="off" spellcheck="false"
            maxlength=${NICKNAME_MAX_LENGTH} .value=${live('')} ${ref(this.nameInput)} @input=${this.onInput}>`;
    }

    private save(): void {
        if (!this.entry) {
            return;
        }
        const name: string = toNickname(this.nameInput.value?.value ?? '');
        this.table = this.entry.table.addEntryToHighScores(this.entry.rank, aHighScore(name, this.entry.score));
        this.entry = undefined;
        this.render();
        this.button.value?.focus();
        this.dispatchEvent(new CustomEvent(HIGH_SCORES_SAVED_EVENT, { detail: this.table }));
    }

    private readonly onInput = (event: Event) => {
        const input: HTMLInputElement = event.currentTarget as HTMLInputElement;
        const sanitizedInput: string = sanitizeNickname(input.value);
        if (sanitizedInput === input.value) {
            return;
        }
        const caret: number = sanitizeNickname(input.value.slice(0, input.selectionStart ?? input.value.length)).length;
        input.value = sanitizedInput;
        input.setSelectionRange(caret, caret);
    };

    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Enter' && event.target === this.nameInput.value) {
            event.preventDefault();
            this.save();
        }
    };

    private readonly onButton = (event: Event) => {
        event.preventDefault();
        if (this.entry) {
            this.save();
        } else {
            this.close();
        }
    };
}

export const GameHighScores = defineOnce('game-high-scores', GameHighScoresElement);
export type GameHighScores = GameHighScoresElement;
