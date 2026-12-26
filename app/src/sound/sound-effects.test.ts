import {
  SoundEffect,
  SoundEffects,
  type AudioBackend,
  type SoundEffectUrls,
} from './sound-effects';
import {FakeAudioContext, fakeSoundData} from '../test/fixtures/audio';

const URLS: SoundEffectUrls = {
  [SoundEffect.Bounce]: 'bounce.wav',
  [SoundEffect.LifeLost]: 'life-lost.wav',
  [SoundEffect.HeartPicked]: 'heart.wav',
  [SoundEffect.GlassBroke]: 'glass-break.wav',
  [SoundEffect.Goo]: 'goo.wav',
  [SoundEffect.IceScrape]: 'ice-scrape.wav',
  [SoundEffect.FireballPicked]: 'fireball.wav',
  [SoundEffect.Explosion]: 'explosion.wav',
  [SoundEffect.WormholePicked]: 'wormhole.wav',
  [SoundEffect.SpikesBack]: 'spikes-back.wav',
  [SoundEffect.BallWarped]: 'whoosh.wav',
};

function backendWith(context?: FakeAudioContext): AudioBackend {
  return {
    createContext: () => context as unknown as AudioContext | undefined,
    fetchData: async url => fakeSoundData(url),
  };
}

async function givenLoadedEffects(
  context: FakeAudioContext,
  urls: SoundEffectUrls = URLS,
): Promise<SoundEffects> {
  const effects: SoundEffects = new SoundEffects(urls, backendWith(context));
  await effects.load();
  return effects;
}

describe('SoundEffects', () => {
  it('decodes each file once when it loads, and not again for each play', async () => {
    const context: FakeAudioContext = new FakeAudioContext();
    const effects: SoundEffects = await givenLoadedEffects(context);

    effects.play(SoundEffect.Bounce);
    effects.play(SoundEffect.Bounce);
    effects.play(SoundEffect.LifeLost);

    expect(context.decoded.sort()).toEqual([
      'bounce.wav',
      'explosion.wav',
      'fireball.wav',
      'glass-break.wav',
      'goo.wav',
      'heart.wav',
      'ice-scrape.wav',
      'life-lost.wav',
      'spikes-back.wav',
      'whoosh.wav',
      'wormhole.wav',
    ]);
    expect(context.started).toEqual([
      {decodedFrom: 'bounce.wav'},
      {decodedFrom: 'bounce.wav'},
      {decodedFrom: 'life-lost.wav'},
    ]);
  });

  it('plays through one shared volume control connected to the speakers', async () => {
    const context: FakeAudioContext = new FakeAudioContext();
    await givenLoadedEffects(context);

    expect(context.gain.connect).toHaveBeenCalledWith(context.destination);
  });

  it('plays nothing at volume 0, and plays again once the volume is back at 0.1', async () => {
    const context: FakeAudioContext = new FakeAudioContext();
    const effects: SoundEffects = await givenLoadedEffects(context);

    effects.configure({volume: 0});
    effects.play(SoundEffect.Bounce);
    expect(context.started).toEqual([]);

    effects.configure({volume: 0.1});
    effects.play(SoundEffect.Bounce);
    expect(context.started).toEqual([{decodedFrom: 'bounce.wav'}]);
  });

  it('sets the shared volume to the configured 0.3', async () => {
    const context: FakeAudioContext = new FakeAudioContext();
    const effects: SoundEffects = await givenLoadedEffects(context);

    effects.configure({volume: 0.3});

    expect(context.gain.gain.value).toBe(0.3);
  });

  it('resumes audio that the browser keeps suspended until the player acts', async () => {
    const context: FakeAudioContext = new FakeAudioContext();
    const effects: SoundEffects = await givenLoadedEffects(context);

    effects.resume();

    expect(context.state).toBe('running');
  });

  it('stays silent for a file it cannot decode, and still plays the others', async () => {
    const context: FakeAudioContext = new FakeAudioContext();
    const effects: SoundEffects = await givenLoadedEffects(context, {
      ...URLS,
      [SoundEffect.Bounce]: 'broken.wav',
    });

    effects.play(SoundEffect.Bounce);
    effects.play(SoundEffect.LifeLost);

    expect(context.started).toEqual([{decodedFrom: 'life-lost.wav'}]);
  });

  it('does nothing, without failing, where the browser has no Web Audio', async () => {
    const effects: SoundEffects = new SoundEffects(
      URLS,
      backendWith(undefined),
    );

    await effects.load();
    effects.resume();
    effects.configure({volume: 0.5});

    expect(() => effects.play(SoundEffect.Bounce)).not.toThrow();
  });
});
