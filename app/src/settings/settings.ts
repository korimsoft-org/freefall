import './settings.css';
import { html, render } from 'lit-html';
import { defineOnce } from '../custom-element/custom-element';
import { ZOOM_SCREEN_CLASS, ZoomScreen } from '../zoom-screen/zoom-screen';
import type { EffectsSettings } from '../sound/sound-effects';

export const SETTINGS_VOLUME_MAX = 10;
export const SETTINGS_EFFECTS_EVENT = 'effects-settings';
export const SETTINGS_EFFECTS_PREVIEW_EVENT = 'effects-preview';

class GameSettingsElement extends HTMLElement {
    private readonly zoom = new ZoomScreen(this);
    private muted = false;

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, 'text-small');
        this.draw();
    }

    private draw(): void {
        render(html`
            <header class="heading">Settings</header>
            <div class="settings-options">
                <label class="settings-volume">
                    <span>Effects volume</span>
                    <input type="range" class="settings-effects-volume" min="0" max=${SETTINGS_VOLUME_MAX} value=${SETTINGS_VOLUME_MAX} ?disabled=${this.muted}
                        @input=${this.onEffectsChanged} @change=${this.onEffectsVolumeSet}>
                </label>
                <label class="settings-volume">
                    <span>Music volume</span>
                    <input type="range" class="settings-music-volume" min="0" max=${SETTINGS_VOLUME_MAX} value=${SETTINGS_VOLUME_MAX} ?disabled=${this.muted}>
                </label>
                <label class="settings-switch">
                    <input type="checkbox" class="settings-mute-all game-control-sunken" @change=${this.onMuteToggled}>
                    <span>Mute all</span>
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

    private effectsSettings(): EffectsSettings {
        if (this.muted) {
            return { volume: 0 };
        }
        const slider: HTMLInputElement = this.querySelector('.settings-effects-volume') as HTMLInputElement;
        return { volume: Number(slider.value) / SETTINGS_VOLUME_MAX };
    }

    private readonly onEffectsChanged = () => {
        this.dispatchEvent(new CustomEvent<EffectsSettings>(SETTINGS_EFFECTS_EVENT, { detail: this.effectsSettings() }));
    };

    // Only when the slider is let go, so dragging it does not play a burst of samples.
    private readonly onEffectsVolumeSet = () => {
        this.onEffectsChanged();
        this.dispatchEvent(new CustomEvent(SETTINGS_EFFECTS_PREVIEW_EVENT));
    };

    private readonly onMuteToggled = (event: Event) => {
        this.muted = (event.target as HTMLInputElement).checked;
        this.draw();
        this.onEffectsChanged();
    };

    private readonly onBack = (event: Event) => {
        event.preventDefault();
        this.close();
    };
}

export const GameSettings = defineOnce('game-settings', GameSettingsElement);
export type GameSettings = GameSettingsElement;
