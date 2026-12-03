import './settings.css';
import { html, render } from 'lit-html';
import { defineOnce } from '../custom-element/custom-element';
import { ZOOM_SCREEN_CLASS, ZoomScreen } from '../zoom-screen/zoom-screen';
import { TextStyle } from '../text-style/text-style';

export const SETTINGS_VOLUME_MAX = 100;

class GameSettingsElement extends HTMLElement {
    private readonly zoom = new ZoomScreen(this);

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, TextStyle.small);
        render(html`
            <header class=${TextStyle.heading}>Settings</header>
            <div class="settings-options">
                <label class="settings-switch">
                    <input type="checkbox" class="settings-effects" checked>
                    <span>Sound effects</span>
                </label>
                <label class="settings-volume">
                    <span>Effects volume</span>
                    <input type="range" class="settings-effects-volume" min="0" max=${SETTINGS_VOLUME_MAX} value=${SETTINGS_VOLUME_MAX}>
                </label>
                <label class="settings-switch">
                    <input type="checkbox" class="settings-music" checked>
                    <span>Music</span>
                </label>
                <label class="settings-volume">
                    <span>Music volume</span>
                    <input type="range" class="settings-music-volume" min="0" max=${SETTINGS_VOLUME_MAX} value=${SETTINGS_VOLUME_MAX}>
                </label>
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

export const GameSettings = defineOnce('game-settings', GameSettingsElement);
export type GameSettings = GameSettingsElement;
