export const SoundEffect = {
    Bounce: 'bounce',
    LifeLost: 'life-lost',
    HeartPicked: 'heart',
    GlassBroke: 'glass-break',
    Goo: 'goo',
    FireballPicked: 'fireball',
    Explosion: 'explosion',
} as const;

export type SoundEffect = typeof SoundEffect[keyof typeof SoundEffect];

export type SoundEffectUrls = Record<SoundEffect, string>;

export type EffectsSettings = {
    volume: number,
};

export type AudioBackend = {
    createContext: () => AudioContext | undefined,
    fetchData: (url: string) => Promise<ArrayBuffer>,
};

const WEB_AUDIO: AudioBackend = {
    createContext: () => typeof AudioContext === 'undefined' ? undefined : new AudioContext(),
    fetchData: async (url) => (await fetch(url)).arrayBuffer(),
};

type Output = {
    context: AudioContext,
    gain: GainNode,
};

export class SoundEffects {
    private readonly urls: SoundEffectUrls;
    private readonly backend: AudioBackend;
    private readonly output?: Output;
    private readonly buffers: Map<SoundEffect, AudioBuffer> = new Map();
    private volume = 1;

    constructor(urls: SoundEffectUrls, backend: AudioBackend = WEB_AUDIO) {
        this.urls = urls;
        this.backend = backend;
        const context: AudioContext | undefined = backend.createContext();
        if (context) {
            const gain: GainNode = context.createGain();
            gain.connect(context.destination);
            this.output = { context, gain };
        }
    }

    async load(): Promise<void> {
        const output: Output | undefined = this.output;
        if (!output) {
            return;
        }
        const effects: SoundEffect[] = Object.values(SoundEffect);
        await Promise.all(effects.map(async (effect) => {
            try {
                const data: ArrayBuffer = await this.backend.fetchData(this.urls[effect]);
                this.buffers.set(effect, await output.context.decodeAudioData(data));
            } catch {
                // A sound that cannot be loaded stays silent rather than stopping the game.
            }
        }));
    }

    resume(): void {
        if (this.output?.context.state === 'suspended') {
            this.output.context.resume().catch(() => {});
        }
    }

    play(effect: SoundEffect): void {
        const buffer: AudioBuffer | undefined = this.buffers.get(effect);
        if (!this.output || !buffer || this.volume === 0) {
            return;
        }
        const source: AudioBufferSourceNode = this.output.context.createBufferSource();
        source.buffer = buffer;
        source.connect(this.output.gain);
        source.start();
    }

    configure({ volume }: EffectsSettings): void {
        this.volume = volume;
        if (this.output) {
            this.output.gain.gain.value = volume;
        }
    }
}
