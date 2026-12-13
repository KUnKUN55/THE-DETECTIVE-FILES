import { GameSettings } from '../types/game';

export type MusicScene =
  | 'main-menu'
  | 'investigation'
  | 'crime-scene'
  | 'interrogation'
  | 'puzzle'
  | 'resolution';

export type SfxType =
  | 'click'
  | 'folder'
  | 'paper'
  | 'pin'
  | 'string'
  | 'typewriter'
  | 'safe-dial'
  | 'unlock'
  | 'discovery'
  | 'contradiction'
  | 'clock-tick';

/**
 * Procedural Web Audio API Noir Soundtrack, Rain/Clock Ambience, and Foley Engine.
 * Works 100% offline with zero external audio network requests.
 */
class NoirAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;

  private unlocked = false;
  private currentScene: MusicScene = 'main-menu';
  private musicInterval: number | null = null;
  private stepIndex = 0;

  private rainNode: AudioBufferSourceNode | null = null;
  private clockInterval: number | null = null;

  private settings: Pick<
    GameSettings,
    'masterVolume' | 'musicVolume' | 'sfxVolume' | 'ambienceVolume' | 'muted'
  > = {
    masterVolume: 0.75,
    musicVolume: 0.5,
    sfxVolume: 0.7,
    ambienceVolume: 0.45,
    muted: false,
  };

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambienceGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.ambienceGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
      this.startRainAmbience();
      this.startClockAmbience();
      this.startMusicLoop();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    this.unlocked = true;
  }

  public updateSettings(
    next: Pick<
      GameSettings,
      'masterVolume' | 'musicVolume' | 'sfxVolume' | 'ambienceVolume' | 'muted'
    >
  ): void {
    this.settings = { ...next };
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain || !this.ambienceGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const master = this.settings.muted ? 0 : this.settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.08);
    this.musicGain.gain.setTargetAtTime(this.settings.musicVolume * 0.42, now, 0.12);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume * 0.7, now, 0.05);
    this.ambienceGain.gain.setTargetAtTime(this.settings.ambienceVolume * 0.25, now, 0.15);
  }

  public setScene(scene: MusicScene): void {
    if (this.currentScene === scene) return;
    this.currentScene = scene;
    this.stepIndex = 0;
  }

  private startRainAmbience(): void {
    if (!this.ctx || !this.ambienceGain || this.rainNode) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish noise for warm rain outside Victorian window
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.35;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 680;
    filter.Q.value = 0.65;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.55;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambienceGain);
    src.start();
    this.rainNode = src;
  }

  private startClockAmbience(): void {
    if (this.clockInterval !== null) return;
    let tock = false;
    this.clockInterval = window.setInterval(() => {
      if (!this.ctx || !this.ambienceGain || this.ctx.state !== 'running') return;
      if (this.currentScene === 'main-menu' || this.currentScene === 'crime-scene') {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(tock ? 1480 : 1820, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
        osc.connect(g);
        g.connect(this.ambienceGain);
        osc.start(now);
        osc.stop(now + 0.035);
        tock = !tock;
      }
    }, 1000);
  }

  private startMusicLoop(): void {
    if (this.musicInterval !== null) return;

    // Musical noir progressions (in Hz) by scene — warm, sparse, non-intrusive while reading
    const progressions: Record<MusicScene, number[][]> = {
      'main-menu': [
        [146.83, 220.0, 261.63, 329.63], // Dm9
        [116.54, 174.61, 220.0, 293.66], // Bbmaj7
        [130.81, 196.0, 246.94, 293.66], // C6/9
        [110.0, 164.81, 207.65, 261.63], // A7b9-feel
      ],
      investigation: [
        [130.81, 196.0, 233.08, 293.66], // Cm9
        [103.83, 155.56, 196.0, 261.63], // Abmaj7
        [116.54, 174.61, 207.65, 261.63], // Bb9sus
        [98.0, 146.83, 185.0, 233.08], // G7alt
      ],
      'crime-scene': [
        [110.0, 164.81, 196.0, 246.94], // Am9
        [116.54, 164.81, 220.0, 261.63], // Bbdim-ish
        [98.0, 146.83, 196.0, 233.08], // Gm
        [82.41, 123.47, 164.81, 196.0], // Em
      ],
      interrogation: [
        [123.47, 185.0, 220.0, 277.18], // Bm7
        [110.0, 164.81, 207.65, 246.94], // A6
        [98.0, 146.83, 185.0, 220.0], // Gmaj7
        [92.5, 138.59, 185.0, 220.0], // F#m7
      ],
      puzzle: [
        [146.83, 220.0, 293.66, 349.23], // Dm
        [130.81, 196.0, 261.63, 329.63], // C
        [116.54, 174.61, 233.08, 293.66], // Bb
        [110.0, 164.81, 220.0, 277.18], // A
      ],
      resolution: [
        [146.83, 220.0, 293.66, 369.99], // Dmaj
        [110.0, 164.81, 220.0, 277.18], // A
        [123.47, 185.0, 246.94, 293.66], // Bm
        [98.0, 146.83, 196.0, 246.94], // G
      ],
    };

    this.musicInterval = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      const chords = progressions[this.currentScene];
      const chord = chords[this.stepIndex % chords.length];
      this.stepIndex++;

      const now = this.ctx.currentTime;
      // Warm low pad
      this.playPadNote(chord[0] * 0.5, now, 3.8, 0.22);

      // Arpeggiated noir felt-piano notes
      chord.forEach((freq, idx) => {
        const start = now + idx * 0.42 + (idx === 3 ? 0.25 : 0);
        this.playPianoNote(freq * (idx === 3 ? 2 : 1), start, 2.4, idx === 0 ? 0.16 : 0.11);
      });
    }, 3600);
  }

  private playPadNote(freq: number, start: number, duration: number, peak: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(start);
    osc.stop(start + duration + 0.1);
  }

  private playPianoNote(freq: number, start: number, duration: number, peak: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, start);
    filter.frequency.exponentialRampToValueAtTime(380, start + duration);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    overtone.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + duration + 0.05);
    overtone.stop(start + duration + 0.05);
  }

  public playSfx(type: SfxType): void {
    if (!this.unlocked) this.unlock();
    if (!this.ctx || !this.sfxGain || this.settings.muted) return;
    const now = this.ctx.currentTime;

    switch (type) {
      case 'click':
        this.tone(540, 280, 0.045, 0.14, 'triangle', now);
        break;
      case 'folder':
        this.noiseBurst(0.16, 450, 0.22, now);
        this.tone(180, 120, 0.09, 0.12, 'sine', now + 0.03);
        break;
      case 'paper':
        this.noiseBurst(0.13, 1800, 0.18, now);
        break;
      case 'pin':
        this.tone(240, 85, 0.07, 0.3, 'triangle', now);
        this.noiseBurst(0.04, 900, 0.14, now);
        break;
      case 'string':
        this.tone(310, 420, 0.09, 0.16, 'sine', now);
        this.tone(620, 460, 0.11, 0.12, 'triangle', now + 0.03);
        break;
      case 'typewriter':
        this.noiseBurst(0.03, 2800, 0.22, now);
        this.tone(920, 320, 0.03, 0.14, 'square', now);
        break;
      case 'safe-dial':
        this.tone(1350, 740, 0.035, 0.2, 'triangle', now);
        break;
      case 'unlock':
        this.tone(220, 180, 0.09, 0.24, 'square', now);
        this.tone(440, 660, 0.22, 0.22, 'triangle', now + 0.08);
        this.tone(659.25, 880, 0.45, 0.2, 'sine', now + 0.18);
        break;
      case 'discovery':
        this.tone(392.0, 392.0, 0.4, 0.18, 'sine', now);
        this.tone(493.88, 493.88, 0.45, 0.16, 'sine', now + 0.12);
        this.tone(587.33, 587.33, 0.7, 0.2, 'triangle', now + 0.24);
        break;
      case 'contradiction':
        this.tone(146.83, 110.0, 0.35, 0.3, 'sawtooth', now);
        this.tone(311.13, 293.66, 0.45, 0.2, 'triangle', now + 0.06);
        break;
      case 'clock-tick':
        this.tone(1600, 300, 0.025, 0.12, 'triangle', now);
        break;
    }
  }

  private tone(
    startFreq: number,
    endFreq: number,
    dur: number,
    vol: number,
    wave: OscillatorType,
    start: number
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(startFreq, start);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + dur);
    }
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  private noiseBurst(dur: number, freq: number, vol: number, start: number): void {
    if (!this.ctx || !this.sfxGain) return;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(start);
  }
}

export const audioEngine = new NoirAudioEngine();
