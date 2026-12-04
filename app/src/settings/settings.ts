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

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, 'text-small');
        render(html`
            <header class="heading">Settings</header>
            <div class="settings-options">
                <label class="settings-volume">
                    <span>Effects volume</span>
                    <input type="range" class="settings-effects-volume" min="0" max=${SETTINGS_VOLUME_MAX} value=${SETTINGS_VOLUME_MAX}
                        @input=${this.onEffectsChanged} @change=${this.onEffectsVolumeSet}>
                </label>
                <label class="settings-volume">
                    <span>Music volume</span>
                    <input type="range" class="settings-music-volume" min="0" max=${SETTINGS_VOLUME_MAX} value=${SETTINGS_VOLUME_MAX}>
                </label>
                <button class="game-control settings-mute-all" @click=${this.onMuteAll}>Mute all</button>
            </div>
            <button class="game-control back" @click=${this.onBack}>Back</button>`, this);
    }

    open(origin: HTMLElement): void {
        this.zoom.open(origin);
    }

    close(): void {
        this.zoom.close();
    }

    private slider(className: string): HTMLInputElement {
        return this.querySelector(`.${className}`) as HTMLInputElement;
    }

    private effectsSettings(): EffectsSettings {
        return { volume: Number(this.slider('settings-effects-volume').value) / SETTINGS_VOLUME_MAX };
    }

    private readonly onEffectsChanged = () => {
        this.dispatchEvent(new CustomEvent<EffectsSettings>(SETTINGS_EFFECTS_EVENT, { detail: this.effectsSettings() }));
    };

    // Only when the slider is let go, so dragging it does not play a burst of samples.
    private readonly onEffectsVolumeSet = () => {
        this.onEffectsChanged();
        this.dispatchEvent(new CustomEvent(SETTINGS_EFFECTS_PREVIEW_EVENT));
    };

    private readonly onMuteAll = (event: Event) => {
        event.preventDefault();
        this.slider('settings-effects-volume').value = '0';
        this.slider('settings-music-volume').value = '0';
        this.onEffectsChanged();
    };

    private readonly onBack = (event: Event) => {
        event.preventDefault();
        this.close();
    };
}

export const GameSettings = defineOnce('game-settings', GameSettingsElement);
export type GameSettings = GameSettingsElement;
