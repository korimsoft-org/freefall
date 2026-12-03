import './about.css';
import { html, nothing, render } from 'lit-html';
import logoUrl from '../../resources/images/logo.svg';
import { defineOnce } from '../custom-element/custom-element';
import { ZOOM_SCREEN_CLASS, ZoomScreen } from '../zoom-screen/zoom-screen';
import { BuildLabel, buildLabel } from './build-label';

export const ABOUT_CREDIT = 'Created by Korimsoft in 2019–2026';
export const ABOUT_LICENSE = 'GPL-3.0';
export const ABOUT_LICENSES_EVENT = 'licenses';

const COPYLEFT_PIXELS = 'M3 0h3v1h-3zM1 1h2v1h-2zM6 1h2v1h-2zM1 2h1v1h-1zM7 2h1v1h-1zM0 3h1v3h-1zM8 3h1v3h-1zM3 3h2v1h-2zM5 4h1v1h-1zM3 5h2v1h-2zM1 6h1v1h-1zM7 6h1v1h-1zM1 7h2v1h-2zM6 7h2v1h-2zM3 8h3v1h-3z';

class GameAboutElement extends HTMLElement {
    private readonly zoom = new ZoomScreen(this);

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, 'text-small');
        const label: BuildLabel = buildLabel(__FREEFALL_GIT__);
        render(html`
            <header><img class="about-logo" src=${logoUrl} alt="Freefall"></header>
            <div class="about-lines">
                <p class="about-build">
                    <span class="about-build-name">${label.build}</span>
                    ${label.base ? html`<span class="about-build-base">${label.base}</span>` : nothing}
                </p>
                <p class="about-credit">${ABOUT_CREDIT}</p>
                <p class="about-license">
                    <svg class="about-copyleft" viewBox="0 0 9 9" shape-rendering="crispEdges" role="img" aria-label="Copyleft">
                        <path fill="currentColor" d=${COPYLEFT_PIXELS}></path>
                    </svg>
                    <span>${ABOUT_LICENSE}</span>
                </p>
            </div>
            <button class="game-control licenses" @click=${this.onLicenses}>Licenses</button>
            <button class="game-control back" @click=${this.onBack}>Back</button>`, this);
    }

    open(origin: HTMLElement): void {
        this.zoom.open(origin);
    }

    close(): void {
        this.zoom.close();
    }

    private readonly onLicenses = (event: Event) => {
        event.preventDefault();
        this.dispatchEvent(new CustomEvent(ABOUT_LICENSES_EVENT, { detail: event.currentTarget }));
    };

    private readonly onBack = (event: Event) => {
        event.preventDefault();
        this.close();
    };
}

export const GameAbout = defineOnce('game-about', GameAboutElement);
export type GameAbout = GameAboutElement;
