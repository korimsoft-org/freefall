import { within } from '@testing-library/dom';
import { GameSettings, SETTINGS_EFFECTS_EVENT, SETTINGS_EFFECTS_PREVIEW_EVENT } from './settings';
import type { EffectsSettings } from '../sound/sound-effects';
import { ZOOM_SCREEN_MS } from '../zoom-screen/zoom-screen';

type SettingsPage = {
    settings: GameSettings,
    settingsButton: HTMLButtonElement,
    checkbox: (name: string) => HTMLInputElement,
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
        checkbox: (name) => within(settings).getByRole('checkbox', { name }) as HTMLInputElement,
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

    it('zooms in with its title, sound effects and music switched on at full volume, and Back, selecting the first switch', () => {
        const { settings, settingsButton, checkbox, slider, backButton } = givenSettings();

        settings.open(settingsButton);

        expect(settings.hidden).toBe(false);
        expect(settings.classList.contains('zooming-in')).toBe(true);
        expect(within(settings).queryByText('Settings')).not.toBeNull();
        expect([checkbox('Sound effects').checked, checkbox('Music').checked]).toEqual([true, true]);
        expect([slider('Effects volume').value, slider('Music volume').value]).toEqual(['100', '100']);
        expect(backButton()).not.toBeNull();
        expect(document.activeElement).toBe(checkbox('Sound effects'));
    });

    it('lists its controls in Tab order: the effects switch and volume, the music switch and volume, then Back', () => {
        const { settings } = givenSettings();

        const controls: string[] = [...settings.querySelectorAll('input, button')].map(control => control.className);

        expect(controls).toEqual(['settings-effects', 'settings-effects-volume', 'settings-music', 'settings-music-volume', 'game-control back']);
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

        expect(settings.querySelectorAll('input, button')).toHaveLength(5);
    });

    it('tells that sound effects are switched off, and on again, at the volume the slider shows', () => {
        const { settings, settingsButton, checkbox } = givenSettings();
        settings.open(settingsButton);
        const changes: EffectsSettings[] = listenFor<EffectsSettings>(settings, SETTINGS_EFFECTS_EVENT);

        checkbox('Sound effects').click();
        checkbox('Sound effects').click();

        expect(changes).toEqual([{ enabled: false, volume: 1 }, { enabled: true, volume: 1 }]);
    });

    it('tells the effects volume of 30 out of 100 as 0.3 while the slider moves, without a sample', () => {
        const { settings, settingsButton, slider } = givenSettings();
        settings.open(settingsButton);
        const changes: EffectsSettings[] = listenFor<EffectsSettings>(settings, SETTINGS_EFFECTS_EVENT);
        const previews: unknown[] = listenFor<unknown>(settings, SETTINGS_EFFECTS_PREVIEW_EVENT);

        slideTo(slider('Effects volume'), '30', 'input');

        expect(changes).toEqual([{ enabled: true, volume: 0.3 }]);
        expect(previews).toHaveLength(0);
    });

    it('asks for a sample at the new volume once the effects slider is let go', () => {
        const { settings, settingsButton, slider } = givenSettings();
        settings.open(settingsButton);
        const changes: EffectsSettings[] = listenFor<EffectsSettings>(settings, SETTINGS_EFFECTS_EVENT);
        const previews: unknown[] = listenFor<unknown>(settings, SETTINGS_EFFECTS_PREVIEW_EVENT);

        slideTo(slider('Effects volume'), '45', 'change');

        expect(changes).toEqual([{ enabled: true, volume: 0.45 }]);
        expect(previews).toHaveLength(1);
    });

    it('asks for no sample when the music volume is let go', () => {
        const { settings, settingsButton, slider } = givenSettings();
        settings.open(settingsButton);
        const previews: unknown[] = listenFor<unknown>(settings, SETTINGS_EFFECTS_PREVIEW_EVENT);

        slideTo(slider('Music volume'), '45', 'change');

        expect(previews).toHaveLength(0);
    });
});
