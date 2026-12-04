export type FakeBuffer = { decodedFrom: string };

type FakeSource = { buffer?: FakeBuffer, connect: jest.Mock, start: () => void };

export class FakeAudioContext {
    state: AudioContextState = 'suspended';
    destination = {};
    gain = { gain: { value: 1 }, connect: jest.fn() };
    decoded: string[] = [];
    started: FakeBuffer[] = [];

    createGain(): FakeAudioContext['gain'] {
        return this.gain;
    }

    async decodeAudioData(data: ArrayBuffer): Promise<FakeBuffer> {
        const url: string = new TextDecoder().decode(data);
        if (url === 'broken.wav') {
            throw new Error('not a sound');
        }
        this.decoded.push(url);
        return { decodedFrom: url };
    }

    createBufferSource(): FakeSource {
        const source: FakeSource = {
            connect: jest.fn(),
            start: () => {
                if (source.buffer) {
                    this.started.push(source.buffer);
                }
            },
        };
        return source;
    }

    async resume(): Promise<void> {
        this.state = 'running';
    }
}

export function fakeSoundData(url: string): ArrayBuffer {
    return new TextEncoder().encode(url).buffer as ArrayBuffer;
}

type WebAudioGlobals = { AudioContext?: unknown, fetch?: unknown };

// jsdom has neither Web Audio nor fetch: the page gets fakes that hand each file's name to the decoder as its data.
export function givenWebAudio(): { contexts: FakeAudioContext[], remove: () => void } {
    const globals: WebAudioGlobals = window as unknown as WebAudioGlobals;
    const contexts: FakeAudioContext[] = [];
    globals.AudioContext = class extends FakeAudioContext {
        constructor() {
            super();
            contexts.push(this);
        }
    };
    globals.fetch = async (url: string) => ({ arrayBuffer: async () => fakeSoundData(url) });
    return {
        contexts,
        remove: () => {
            delete globals.AudioContext;
            delete globals.fetch;
        },
    };
}

export async function soundsLoaded(): Promise<void> {
    for (let step = 0; step < 10; step++) {
        await Promise.resolve();
    }
}
