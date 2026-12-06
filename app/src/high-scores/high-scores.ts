import './high-scores.css';
import { html, nothing, render, type TemplateResult } from 'lit-html';
import { createRef, ref, type Ref } from 'lit-html/directives/ref.js';
import { live } from 'lit-html/directives/live.js';
import { defineOnce } from '../custom-element/custom-element';
import { ZOOM_SCREEN_CLASS, ZoomScreen } from '../zoom-screen/zoom-screen';
import type { HighScore } from './high-score';
import { withEntry } from './high-score-table';
import { NICKNAME_MAX_LENGTH, nicknameCharacters, toNickname } from './nickname';

export const HIGH_SCORES_SAVED_EVENT = 'high-scores-saved';

export type NewHighScore = {
    table: HighScore[],
    rank: number,
    score: number,
};

const NEW_HIGH_SCORE_CLASS = 'high-scores-new';

class GameHighScoresElement extends HTMLElement {
    private readonly zoom = new ZoomScreen(this);
    private readonly nameInput: Ref<HTMLInputElement> = createRef();
    private readonly button: Ref<HTMLButtonElement> = createRef();
    private table: HighScore[] = [];
    private highlighted?: number;
    private entry?: NewHighScore;

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, 'text-small');
        this.addEventListener('keydown', this.onKeyDown);
        this.render();
    }

    open(origin: HTMLElement, table: HighScore[]): void {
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
        const rows: HighScore[] = this.entry
            ? withEntry(this.entry.table, this.entry.rank, { name: '', score: this.entry.score })
            : this.table;
        render(html`
            <header class="heading">High Scores</header>
            ${this.entry ? html`<p class="high-scores-message">New high score!<br>Enter your name.</p>` : nothing}
            <table class="high-scores-table text-normal" style="--nickname-length: ${NICKNAME_MAX_LENGTH}">
                <tbody>
                    ${rows.map((row: HighScore, rank: number) => html`
                        <tr class=${rank === this.highlighted ? NEW_HIGH_SCORE_CLASS : ''}>
                            <td class="high-scores-rank">${rank + 1}.</td>
                            <td class="high-scores-name">${this.entry && rank === this.entry.rank ? this.nameField() : row.name}</td>
                            <td class="high-scores-score">${row.score}</td>
                        </tr>`)}
                </tbody>
            </table>
            <button class="game-control" ${ref(this.button)} @click=${this.onButton}>${this.entry ? 'OK' : 'Back'}</button>`, this);
    }

    private nameField(): TemplateResult {
        return html`<input class="high-scores-name-input" type="text" aria-label="Your name" autocomplete="off" spellcheck="false"
            maxlength=${NICKNAME_MAX_LENGTH} .value=${live('')} ${ref(this.nameInput)} @input=${this.onInput}>`;
    }

    private save(): void {
        if (!this.entry) {
            return;
        }
        const name: string = toNickname(this.nameInput.value?.value ?? '');
        this.table = withEntry(this.entry.table, this.entry.rank, { name, score: this.entry.score });
        this.entry = undefined;
        this.render();
        this.button.value?.focus();
        this.dispatchEvent(new CustomEvent(HIGH_SCORES_SAVED_EVENT, { detail: this.table }));
    }

    private readonly onInput = (event: Event) => {
        const input: HTMLInputElement = event.currentTarget as HTMLInputElement;
        input.value = nicknameCharacters(input.value);
    };

    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Enter' && event.target === this.nameInput.value) {
            event.preventDefault();
            this.save();
        } else if (event.key === 'Escape') {
            // The zoom screen closes on Escape too; the score is kept all the same, with whatever name is typed.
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
