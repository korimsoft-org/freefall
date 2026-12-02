import './about.css';
import { html, nothing, render } from 'lit-html';
import { createRef, ref } from 'lit-html/directives/ref.js';
import logoUrl from '../../resources/images/logo.svg';
import { defineOnce } from '../custom-element/custom-element';
import { BuildLabel, buildLabel } from './build-label';

export const ABOUT_ZOOM_MS = 300;
export const ABOUT_CREDIT = 'Created by Korimsoft in 2019–2026';

const ZOOMING_IN_CLASS = 'zooming-in';
const ZOOMING_OUT_CLASS = 'zooming-out';

class GameAboutElement extends HTMLElement {
    private origin?: HTMLElement;
    private readonly backButton = createRef<HTMLButtonElement>();
    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            this.close();
        } else if (event.key === 'Tab') {
            // Back is the screen's only control; Tab would otherwise leave for the browser or the menu hidden behind it.
            event.preventDefault();
            this.backButton.value?.focus();
        }
    };

    connectedCallback(): void {
        const label: BuildLabel = buildLabel(__FREEFALL_GIT__);
        render(html`
            <header><img class="about-logo" src=${logoUrl} alt="Freefall"></header>
            <div class="about-lines">
                <p class="about-build">
                    <span class="about-build-name">${label.build}</span>
                    ${label.base ? html`<span class="about-build-base">${label.base}</span>` : nothing}
                </p>
                <p class="about-credit">${ABOUT_CREDIT}</p>
            </div>
            <button class="game-control back" ${ref(this.backButton)} @click=${this.onBack}>Back</button>`, this);
    }

    open(origin: HTMLElement): void {
        this.origin = origin;
        this.hidden = false;
        // Measured as fractions of this screen, the start stays right whatever --board-scale the board has.
        const from = origin.getBoundingClientRect();
        const to = this.getBoundingClientRect();
        this.style.setProperty('--about-from-x', `${(from.left - to.left) / to.width * 100}%`);
        this.style.setProperty('--about-from-y', `${(from.top - to.top) / to.height * 100}%`);
        this.style.setProperty('--about-from-scale-x', String(from.width / to.width));
        this.style.setProperty('--about-from-scale-y', String(from.height / to.height));
        this.style.animationDuration = `${ABOUT_ZOOM_MS}ms`;
        this.classList.remove(ZOOMING_OUT_CLASS);
        this.classList.add(ZOOMING_IN_CLASS);
        this.backButton.value?.focus();
        document.addEventListener('keydown', this.onKeyDown);
    }

    close(): void {
        document.removeEventListener('keydown', this.onKeyDown);
        this.classList.replace(ZOOMING_IN_CLASS, ZOOMING_OUT_CLASS);
        window.setTimeout(() => {
            this.hidden = true;
            this.classList.remove(ZOOMING_OUT_CLASS);
            this.origin?.focus();
        }, ABOUT_ZOOM_MS);
    }

    private readonly onBack = (event: Event) => {
        event.preventDefault();
        this.close();
    };
}

export const GameAbout = defineOnce('game-about', GameAboutElement);
export type GameAbout = GameAboutElement;
