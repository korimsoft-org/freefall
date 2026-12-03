import './licenses.css';
import { html, render } from 'lit-html';
import { createRef, ref, type Ref } from 'lit-html/directives/ref.js';
import { THIRD_PARTY_NOTICES } from 'virtual:third-party-notices';
import { defineOnce } from '../custom-element/custom-element';
import { ZOOM_SCREEN_CLASS, ZoomScreen } from '../zoom-screen/zoom-screen';
import type { ThirdPartyNotice } from './third-party-notice';

export const LICENSES_SCROLL_STEP = 32;

const SCROLL_KEYS: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };

// License files break their lines for an 80-column terminal, which leaves stray words on the narrow board.
function paragraphsOf(text: string): string[] {
    return text.split(/\n\s*\n/).map((paragraph: string) => paragraph.trim().split(/\s*\n\s*/).join(' '));
}

class GameLicensesElement extends HTMLElement {
    private readonly zoom = new ZoomScreen(this);
    private readonly list: Ref<HTMLElement> = createRef();

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, 'text-small');
        render(html`
            <header class="heading">Licenses</header>
            <div class="licenses-list" ${ref(this.list)}>
                <p>Freefall includes the following third-party software.</p>
                ${THIRD_PARTY_NOTICES.map((notice: ThirdPartyNotice) => html`
                    <section class="licenses-notice">
                        <h2 class="licenses-name text-small">${notice.name} ${notice.version}</h2>
                        <p class="licenses-license">${notice.license}</p>
                        ${paragraphsOf(notice.text).map((paragraph: string) => html`<p class="licenses-text text-tiny">${paragraph}</p>`)}
                    </section>`)}
            </div>
            <button class="game-control back" @click=${this.onBack} @keydown=${this.onKeyDown}>Back</button>`, this);
    }

    open(origin: HTMLElement): void {
        if (this.list.value) {
            this.list.value.scrollTop = 0;
        }
        this.zoom.open(origin);
    }

    close(): void {
        this.zoom.close();
    }

    private readonly onBack = (event: Event) => {
        event.preventDefault();
        this.close();
    };

    // Back is the only control, so the arrow keys scroll the text instead of moving the focus.
    private readonly onKeyDown = (event: KeyboardEvent) => {
        const step: number | undefined = SCROLL_KEYS[event.key];
        if (step === undefined || !this.list.value) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        this.list.value.scrollTop += step * LICENSES_SCROLL_STEP;
    };
}

export const GameLicenses = defineOnce('game-licenses', GameLicensesElement);
export type GameLicenses = GameLicensesElement;
