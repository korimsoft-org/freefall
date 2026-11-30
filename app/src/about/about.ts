import './about.css';
import { defineOnce } from '../custom-element/custom-element';

export const ABOUT_ZOOM_MS = 300;
export const ABOUT_CREDIT = 'Created by Korimsoft in 2019–2026';

const ZOOMING_IN_CLASS = 'zooming-in';
const ZOOMING_OUT_CLASS = 'zooming-out';

class GameAboutElement extends HTMLElement {
    private rendered = false;
    private origin?: HTMLElement;
    private backButton?: HTMLButtonElement;
    private readonly onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            this.close();
        }
    };

    connectedCallback(): void {
        // Moving the element connects it again, which must not build a second header and Back button.
        if (this.rendered) {
            return;
        }
        this.rendered = true;

        const logo = this.querySelector('.about-logo');
        const header = document.createElement('header');
        if (logo) {
            header.append(logo);
        }
        const lines = document.createElement('div');
        lines.className = 'about-lines';
        const credit = document.createElement('p');
        credit.className = 'about-credit';
        credit.textContent = ABOUT_CREDIT;
        lines.append(credit);
        const back = document.createElement('button');
        back.className = 'game-control back';
        back.textContent = 'Back';
        back.addEventListener('click', (event) => {
            event.preventDefault();
            this.close();
        });
        this.backButton = back;
        this.replaceChildren(header, lines, back);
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
        this.backButton?.focus();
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
}

export const GameAbout = defineOnce('game-about', GameAboutElement);
export type GameAbout = GameAboutElement;
