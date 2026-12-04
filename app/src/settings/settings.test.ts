import { within } from '@testing-library/dom';
import { GameSettings, SETTINGS_EFFECTS_EVENT, SETTINGS_EFFECTS_PREVIEW_EVENT } from './settings';
import type { EffectsSettings } from '../sound/sound-effects';
import { ZOOM_SCREEN_MS } from '../zoom-screen/zoom-screen';

type SettingsPage = {
    settings: GameSettings,
    settingsButton: HTMLButtonElement,
    button: (name: string) => HTMLButtonElement,
    slider: (name: string) => HTMLInputElement,
    backButton: () => HTMLElement,
};

function listenFor<T>(settings: GameSettings, eventName: string): T[] {
    const details: T[] = [];
    settings.addEventListener(eventName, (event) => details.push((event as CustomEvent<T>).detail));
    return details;
}

function slideTo(slider: HTMLInputElement, value: string, eventName: string): void {
    slider.value = value;
    slider.dispatchEvent(new Event(eventName, { bubbles: true }));
}

function givenSettings(): SettingsPage {
    document.body.innerHTML = `
        <div id="board">
            <button id="settings-button">Settings</button>
            <game-settings id="settings" hidden></game-settings>
        </div>`;
    const settings: GameSettings = document.getElementById('settings') as GameSettings;
    return {
        settings,
        settingsButton: document.getElementById('settings-button') as HTMLButtonElement,
        button: (name) => within(settings).getByRole('button', { name }) as HTMLButtonElement,
        slider: (name) => within(settings).getByRole('slider', { name }) as HTMLInputElement,
        backButton: () => within(settings).getByRole('button', { name: 'Back' }),
    };
}

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
});

describe('GameSettings', () => {
    it('is hidden at first', () => {
        const { settings } = givenSettings();

        expect(settings).toBeInstanceOf(GameSettings);
        expect(settings.hidden).toBe(true);
    });

    it('zooms in with its title, the effects and music volume at full, Mute all and Back, selecting the effects volume', () => {
        const { settings, settingsButton, button, slider, backButton } = givenSettings();

        settings.open(settingsButton);

        expect(settings.hidden).toBe(false);
        expect(settings.classList.contains('zooming-in')).toBe(true);
        expect(within(settings).queryByText('Settings')).not.toBeNull();
        expect([slider('Effects volume').value, slider('Music volume').value]).toEqual(['10', '10']);
        expect(button('Mute all')).not.toBeNull();
        expect(backButton()).not.toBeNull();
        expect(document.activeElement).toBe(slider('Effects volume'));
    });

    it('lists its controls in Tab order: the effects volume, the music volume, Mute all, then Back', () => {
        const { settings } = givenSettings();

        const controls: string[] = [...settings.querySelectorAll('input, button')].map(control => control.className);

        expect(controls).toEqual(['settings-effects-volume', 'settings-music-volume', 'game-control settings-mute-all', 'game-control back']);
    });

    it('zooms back out on Back, giving the focus back to Settings', () => {
        const { settings, settingsButton, backButton } = givenSettings();
        settings.open(settingsButton);

        backButton().click();
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        expect(settings.hidden).toBe(true);
        expect(document.activeElement).toBe(settingsButton);
    });

    it('keeps one set of controls when it is moved', () => {
        const { settings } = givenSettings();

        document.body.append(settings);

        expect(settings.querySelectorAll('input, button')).toHaveLength(4);
    });

    it('locks both sliders at their levels on Mute all and tells the effects volume of 0, without a sample', () => {
        const { settings, settingsButton, button, slider } = givenSettings();
        settings.open(settingsButton);
        slideTo(slider('Effects volume'), '3', 'change');
        const changes: EffectsSettings[] = listenFor<EffectsSettings>(settings, SETTINGS_EFFECTS_EVENT);
        const previews: unknown[] = listenFor<unknown>(settings, SETTINGS_EFFECTS_PREVIEW_EVENT);

        button('Mute all').click();

        expect([slider('Effects volume').disabled, slider('Music volume').disabled]).toEqual([true, true]);
        expect([slider('Effects volume').value, slider('Music volume').value]).toEqual(['3', '10']);
        expect(button('Unmute all')).not.toBeNull();
        expect(changes).toEqual([{ volume: 0 }]);
        expect(previews).toHaveLength(0);
    });

    it('unlocks both sliders on Unmute all and tells the effects volume of 3 out of 10 again, without a sample', () => {
        const { settings, settingsButton, button, slider } = givenSettings();
        settings.open(settingsButton);
        slideTo(slider('Effects volume'), '3', 'change');
        button('Mute all').click();
        const changes: EffectsSettings[] = listenFor<EffectsSettings>(settings, SETTINGS_EFFECTS_EVENT);
        const previews: unknown[] = listenFor<unknown>(settings, SETTINGS_EFFECTS_PREVIEW_EVENT);

        button('Unmute all').click();

        expect([slider('Effects volume').disabled, slider('Music volume').disabled]).toEqual([false, false]);
        expect(button('Mute all')).not.toBeNull();
        expect(changes).toEqual([{ volume: 0.3 }]);
        expect(previews).toHaveLength(0);
    });

    it('selects Unmute all when it opens again while muted, as the sliders cannot be selected', () => {
        const { settings, settingsButton, button, backButton } = givenSettings();
        settings.open(settingsButton);
        button('Mute all').click();
        backButton().click();
        jest.advanceTimersByTime(ZOOM_SCREEN_MS);

        settings.open(settingsButton);

        expect(document.activeElement).toBe(button('Unmute all'));
    });

    it('tells the effects volume of 3 out of 10 as 0.3 while the slider moves, without a sample', () => {
        const { settings, settingsButton, slider } = givenSettings();
        settings.open(settingsButton);
        const changes: EffectsSettings[] = listenFor<EffectsSettings>(settings, SETTINGS_EFFECTS_EVENT);
        const previews: unknown[] = listenFor<unknown>(settings, SETTINGS_EFFECTS_PREVIEW_EVENT);

        slideTo(slider('Effects volume'), '3', 'input');

        expect(changes).toEqual([{ volume: 0.3 }]);
        expect(previews).toHaveLength(0);
    });

    it('asks for a sample at the new volume once the effects slider is let go', () => {
        const { settings, settingsButton, slider } = givenSettings();
        settings.open(settingsButton);
        const changes: EffectsSettings[] = listenFor<EffectsSettings>(settings, SETTINGS_EFFECTS_EVENT);
        const previews: unknown[] = listenFor<unknown>(settings, SETTINGS_EFFECTS_PREVIEW_EVENT);

        slideTo(slider('Effects volume'), '4', 'change');

        expect(changes).toEqual([{ volume: 0.4 }]);
        expect(previews).toHaveLength(1);
    });

    it('asks for no sample when the music volume is let go', () => {
        const { settings, settingsButton, slider } = givenSettings();
        settings.open(settingsButton);
        const previews: unknown[] = listenFor<unknown>(settings, SETTINGS_EFFECTS_PREVIEW_EVENT);

        slideTo(slider('Music volume'), '4', 'change');

        expect(previews).toHaveLength(0);
    });
});
