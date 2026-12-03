import './about.css';
import { html, nothing, render } from 'lit-html';
import logoUrl from '../../resources/images/logo.svg';
import { defineOnce } from '../custom-element/custom-element';
import { ZOOM_SCREEN_CLASS, ZoomScreen } from '../zoom-screen/zoom-screen';
import { BuildLabel, buildLabel } from './build-label';
import { TextStyle } from '../text-style/text-style';

export const ABOUT_CREDIT = 'Created by Korimsoft in 2019–2026';

class GameAboutElement extends HTMLElement {
    private readonly zoom = new ZoomScreen(this);

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, TextStyle.small);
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
            <button class="game-control back" @click=${this.onBack}>Back</button>`, this);
    }

    open(origin: HTMLElement): void {
        this.zoom.open(origin);
    }

    close(): void {
        this.zoom.close();
    }

    private readonly onBack = (event: Event) => {
        event.preventDefault();
        this.close();
    };
}

export const GameAbout = defineOnce('game-about', GameAboutElement);
export type GameAbout = GameAboutElement;
