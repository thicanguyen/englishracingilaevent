import { AudioPreferences, Difficulty, MapId } from '../types/game';

export type MusicTrackId =
  | 'lobby:classic'
  | 'lobby:christmas'
  | 'lobby:halloween'
  | 'lobby:jungle'
  | 'lobby:space'
  | 'lobby:ocean'
  | 'race:classic'
  | 'race:christmas'
  | 'race:halloween'
  | 'race:jungle'
  | 'race:space'
  | 'race:ocean'
  | 'victory';

const AUDIO_PREFS_KEY = 'ebr_audio_prefs_v1';

interface TrackScore {
  bpm: number;
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  padWave: OscillatorType;
  leadGain: number;
  bassGain: number;
  padGain: number;
  percussion: 'arcade' | 'sleigh' | 'spooky' | 'tropical' | 'cosmic' | 'victory';
  // 16-step pattern of MIDI note numbers (0 = rest)
  lead: number[];
  bass: number[];
  pad: number[];
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const TRACK_SCORES: Record<MusicTrackId, TrackScore> = {
  'lobby:classic': {
    bpm: 124,
    leadWave: 'triangle',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.14,
    bassGain: 0.14,
    padGain: 0.06,
    percussion: 'arcade',
    // Bright energetic C major -> G -> Am -> F arcade groove (32 steps = 2 bars)
    lead: [
      72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 79, 83, 79, 0, 74, 0,
      76, 0, 79, 81, 84, 0, 81, 79, 77, 0, 81, 79, 76, 0, 74, 0,
    ],
    bass: [
      48, 0, 60, 0, 48, 0, 55, 0, 43, 0, 55, 0, 43, 0, 50, 0,
      45, 0, 57, 0, 45, 0, 52, 0, 41, 0, 53, 0, 43, 0, 55, 0,
    ],
    pad: [
      60, 0, 0, 0, 0, 0, 0, 0, 55, 0, 0, 0, 0, 0, 0, 0,
      57, 0, 0, 0, 0, 0, 0, 0, 53, 0, 0, 0, 55, 0, 0, 0,
    ],
  },
  'race:classic': {
    bpm: 148,
    leadWave: 'sawtooth',
    bassWave: 'triangle',
    padWave: 'triangle',
    leadGain: 0.11,
    bassGain: 0.16,
    padGain: 0.06,
    percussion: 'arcade',
    lead: [
      72, 76, 79, 84, 0, 84, 83, 79, 74, 77, 79, 83, 0, 79, 74, 0,
      76, 79, 84, 88, 0, 86, 84, 81, 77, 81, 84, 83, 79, 76, 74, 0,
    ],
    bass: [
      48, 48, 60, 48, 48, 48, 60, 48, 43, 43, 55, 43, 43, 43, 55, 43,
      45, 45, 57, 45, 45, 45, 57, 45, 41, 41, 53, 41, 43, 43, 55, 43,
    ],
    pad: [
      64, 0, 0, 0, 67, 0, 0, 0, 62, 0, 0, 0, 67, 0, 0, 0,
      64, 0, 0, 0, 69, 0, 0, 0, 65, 0, 0, 0, 67, 0, 0, 0,
    ],
  },
  'lobby:christmas': {
    bpm: 118,
    leadWave: 'sine',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.17,
    bassGain: 0.12,
    padGain: 0.07,
    percussion: 'sleigh',
    // Cheerful Jingle Bells + Deck the Halls sleigh-bell instrumental (G major / C major feel)
    lead: [
      76, 0, 76, 0, 76, 0, 0, 0, 76, 0, 76, 0, 76, 0, 0, 0,
      76, 0, 79, 0, 72, 0, 74, 0, 76, 0, 0, 0, 0, 0, 79, 0,
    ],
    bass: [
      48, 0, 55, 0, 48, 0, 55, 0, 48, 0, 55, 0, 48, 0, 55, 0,
      48, 0, 55, 0, 43, 0, 50, 0, 48, 0, 52, 0, 55, 0, 55, 0,
    ],
    pad: [
      64, 0, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0, 67, 0, 0, 0,
      67, 0, 0, 0, 62, 0, 0, 0, 64, 0, 0, 0, 67, 0, 0, 0,
    ],
  },
  'race:christmas': {
    bpm: 144,
    leadWave: 'triangle',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.16,
    bassGain: 0.15,
    padGain: 0.07,
    percussion: 'sleigh',
    // Fast festive sleigh race variation
    lead: [
      76, 76, 76, 0, 76, 76, 76, 0, 76, 79, 72, 74, 76, 0, 79, 0,
      77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, 0, 79, 0,
    ],
    bass: [
      48, 48, 55, 48, 48, 48, 55, 48, 48, 48, 52, 55, 48, 0, 55, 0,
      41, 41, 53, 41, 48, 48, 55, 48, 43, 43, 50, 43, 43, 0, 55, 0,
    ],
    pad: [
      64, 0, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0, 67, 0, 0, 0,
      65, 0, 0, 0, 64, 0, 0, 0, 62, 0, 0, 0, 67, 0, 0, 0,
    ],
  },
  'lobby:halloween': {
    bpm: 118,
    leadWave: 'triangle',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.15,
    bassGain: 0.14,
    padGain: 0.06,
    percussion: 'spooky',
    // Playful D-minor mystery bounce
    lead: [
      69, 0, 72, 0, 74, 0, 73, 0, 72, 0, 69, 0, 67, 0, 64, 0,
      69, 0, 72, 0, 74, 0, 77, 0, 76, 0, 74, 0, 72, 0, 69, 0,
    ],
    bass: [
      45, 0, 52, 0, 45, 0, 52, 0, 41, 0, 48, 0, 40, 0, 47, 0,
      45, 0, 52, 0, 45, 0, 52, 0, 40, 0, 47, 0, 45, 0, 52, 0,
    ],
    pad: [
      60, 0, 0, 0, 0, 0, 0, 0, 57, 0, 0, 0, 56, 0, 0, 0,
      60, 0, 0, 0, 0, 0, 0, 0, 59, 0, 0, 0, 57, 0, 0, 0,
    ],
  },
  'race:halloween': {
    bpm: 142,
    leadWave: 'sawtooth',
    bassWave: 'triangle',
    padWave: 'triangle',
    leadGain: 0.1,
    bassGain: 0.16,
    padGain: 0.06,
    percussion: 'spooky',
    lead: [
      69, 72, 74, 76, 74, 72, 69, 0, 69, 72, 75, 76, 75, 72, 69, 0,
      77, 76, 74, 72, 74, 72, 69, 0, 76, 74, 72, 71, 69, 0, 76, 0,
    ],
    bass: [
      45, 45, 57, 45, 45, 45, 57, 45, 41, 41, 53, 41, 40, 40, 52, 40,
      45, 45, 57, 45, 41, 41, 53, 41, 40, 40, 52, 40, 45, 45, 57, 45,
    ],
    pad: [
      64, 0, 0, 0, 60, 0, 0, 0, 65, 0, 0, 0, 64, 0, 0, 0,
      65, 0, 0, 0, 60, 0, 0, 0, 64, 0, 0, 0, 60, 0, 0, 0,
    ],
  },
  'lobby:jungle': {
    bpm: 122,
    leadWave: 'sine',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.17,
    bassGain: 0.14,
    padGain: 0.06,
    percussion: 'tropical',
    // Sunny G major pentatonic marimba groove
    lead: [
      79, 0, 81, 79, 76, 0, 74, 76, 79, 0, 83, 81, 79, 0, 0, 0,
      74, 0, 76, 79, 81, 0, 83, 81, 79, 0, 76, 74, 72, 0, 0, 0,
    ],
    bass: [
      43, 0, 0, 50, 43, 0, 55, 0, 48, 0, 0, 55, 48, 0, 52, 0,
      45, 0, 0, 52, 45, 0, 50, 0, 43, 0, 50, 0, 43, 0, 55, 0,
    ],
    pad: [
      67, 0, 0, 0, 0, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0,
      69, 0, 0, 0, 62, 0, 0, 0, 67, 0, 0, 0, 0, 0, 0, 0,
    ],
  },
  'race:jungle': {
    bpm: 146,
    leadWave: 'triangle',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.16,
    bassGain: 0.15,
    padGain: 0.06,
    percussion: 'tropical',
    lead: [
      79, 81, 83, 79, 86, 0, 83, 81, 79, 76, 74, 76, 79, 0, 83, 0,
      81, 83, 86, 83, 81, 79, 76, 74, 76, 79, 81, 79, 74, 0, 79, 0,
    ],
    bass: [
      43, 43, 55, 43, 43, 50, 55, 43, 48, 48, 60, 48, 48, 55, 60, 48,
      45, 45, 57, 45, 50, 50, 62, 50, 43, 43, 55, 43, 43, 50, 55, 43,
    ],
    pad: [
      67, 0, 0, 0, 71, 0, 0, 0, 64, 0, 0, 0, 67, 0, 0, 0,
      69, 0, 0, 0, 66, 0, 0, 0, 67, 0, 0, 0, 71, 0, 0, 0,
    ],
  },
  'lobby:space': {
    bpm: 120,
    leadWave: 'triangle',
    bassWave: 'sawtooth',
    padWave: 'sine',
    leadGain: 0.14,
    bassGain: 0.09,
    padGain: 0.08,
    percussion: 'cosmic',
    // Dreamy sci-fi synthwave arpeggio
    lead: [
      72, 76, 79, 84, 79, 76, 72, 76, 71, 74, 79, 83, 79, 74, 71, 74,
      69, 72, 76, 81, 76, 72, 69, 72, 69, 72, 77, 81, 77, 72, 69, 72,
    ],
    bass: [
      48, 0, 48, 0, 48, 0, 48, 0, 43, 0, 43, 0, 43, 0, 43, 0,
      45, 0, 45, 0, 45, 0, 45, 0, 41, 0, 41, 0, 43, 0, 43, 0,
    ],
    pad: [
      64, 0, 0, 0, 0, 0, 0, 0, 62, 0, 0, 0, 0, 0, 0, 0,
      60, 0, 0, 0, 0, 0, 0, 0, 65, 0, 0, 0, 67, 0, 0, 0,
    ],
  },
  'race:space': {
    bpm: 150,
    leadWave: 'sawtooth',
    bassWave: 'sawtooth',
    padWave: 'triangle',
    leadGain: 0.1,
    bassGain: 0.11,
    padGain: 0.06,
    percussion: 'cosmic',
    lead: [
      72, 79, 84, 79, 88, 79, 84, 79, 71, 79, 83, 79, 86, 79, 83, 79,
      69, 76, 81, 76, 84, 76, 81, 76, 77, 81, 84, 81, 86, 83, 79, 74,
    ],
    bass: [
      48, 48, 60, 48, 48, 48, 60, 48, 43, 43, 55, 43, 43, 43, 55, 43,
      45, 45, 57, 45, 45, 45, 57, 45, 41, 41, 53, 41, 43, 43, 55, 43,
    ],
    pad: [
      60, 0, 0, 0, 67, 0, 0, 0, 59, 0, 0, 0, 67, 0, 0, 0,
      57, 0, 0, 0, 64, 0, 0, 0, 65, 0, 0, 0, 67, 0, 0, 0,
    ],
  },
  'lobby:ocean': {
    bpm: 116,
    leadWave: 'sine',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.17,
    bassGain: 0.12,
    padGain: 0.07,
    percussion: 'tropical',
    // Breezy F major steelpan / kalimba wave
    lead: [
      77, 0, 81, 84, 81, 0, 77, 0, 79, 0, 82, 86, 84, 0, 79, 0,
      77, 0, 81, 84, 89, 0, 86, 84, 81, 0, 79, 77, 76, 0, 72, 0,
    ],
    bass: [
      41, 0, 53, 0, 41, 0, 48, 0, 43, 0, 55, 0, 48, 0, 55, 0,
      41, 0, 53, 0, 46, 0, 58, 0, 48, 0, 55, 0, 41, 0, 53, 0,
    ],
    pad: [
      65, 0, 0, 0, 0, 0, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0,
      65, 0, 0, 0, 62, 0, 0, 0, 64, 0, 0, 0, 65, 0, 0, 0,
    ],
  },
  'race:ocean': {
    bpm: 142,
    leadWave: 'triangle',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.15,
    bassGain: 0.15,
    padGain: 0.06,
    percussion: 'tropical',
    lead: [
      77, 81, 84, 89, 86, 84, 81, 77, 79, 82, 86, 84, 82, 79, 76, 0,
      77, 81, 84, 89, 88, 86, 84, 81, 79, 81, 82, 84, 79, 76, 77, 0,
    ],
    bass: [
      41, 41, 53, 41, 41, 48, 53, 41, 43, 43, 55, 43, 48, 48, 60, 48,
      41, 41, 53, 41, 46, 46, 58, 46, 48, 48, 60, 48, 41, 48, 53, 41,
    ],
    pad: [
      65, 0, 0, 0, 69, 0, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0,
      65, 0, 0, 0, 70, 0, 0, 0, 67, 0, 0, 0, 65, 0, 0, 0,
    ],
  },
  victory: {
    bpm: 132,
    leadWave: 'triangle',
    bassWave: 'triangle',
    padWave: 'sine',
    leadGain: 0.16,
    bassGain: 0.14,
    padGain: 0.07,
    percussion: 'victory',
    lead: [
      72, 0, 76, 79, 84, 0, 84, 0, 86, 0, 84, 81, 79, 0, 84, 0,
      81, 0, 84, 86, 88, 0, 86, 84, 83, 0, 79, 83, 84, 0, 0, 0,
    ],
    bass: [
      48, 0, 60, 0, 48, 0, 55, 0, 41, 0, 53, 0, 48, 0, 55, 0,
      45, 0, 57, 0, 41, 0, 53, 0, 43, 0, 55, 0, 48, 0, 60, 0,
    ],
    pad: [
      64, 0, 0, 0, 67, 0, 0, 0, 65, 0, 0, 0, 64, 0, 0, 0,
      69, 0, 0, 0, 65, 0, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0,
    ],
  },
};

function loadAudioPrefs(): AudioPreferences {
  try {
    const raw = localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) {
      return { musicEnabled: true, sfxEnabled: true, musicVolume: 0.45 };
    }
    const parsed = JSON.parse(raw) as Partial<AudioPreferences>;
    return {
      musicEnabled: parsed.musicEnabled ?? true,
      sfxEnabled: parsed.sfxEnabled ?? true,
      musicVolume:
        typeof parsed.musicVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.musicVolume))
          : 0.45,
    };
  } catch {
    return { musicEnabled: true, sfxEnabled: true, musicVolume: 0.45 };
  }
}

function saveAudioPrefs(prefs: AudioPreferences): void {
  try {
    localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

interface ActiveMusicChannel {
  trackId: MusicTrackId;
  gainNode: GainNode;
  step: number;
  nextNoteTime: number;
  timerId: number | null;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private prefs: AudioPreferences = loadAudioPrefs();
  private listeners = new Set<(prefs: AudioPreferences) => void>();

  private activeChannel: ActiveMusicChannel | null = null;
  private pendingTrackId: MusicTrackId | null = null;
  private musicMasterGain: GainNode | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.musicMasterGain) {
      this.musicMasterGain = this.ctx.createGain();
      this.musicMasterGain.gain.setValueAtTime(
        this.prefs.musicEnabled ? this.prefs.musicVolume : 0,
        this.ctx.currentTime
      );
      this.musicMasterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public subscribe(listener: (prefs: AudioPreferences) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyPrefs(): void {
    const snap = { ...this.prefs };
    this.listeners.forEach((fn) => fn(snap));
  }

  public getPreferences(): AudioPreferences {
    return { ...this.prefs };
  }

  public isAudioUnlocked(): boolean {
    return this.unlocked;
  }

  public unlock(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.01);
      this.unlocked = true;
    } catch {
      // Ignore
    }
    if (this.pendingTrackId && this.prefs.musicEnabled && !this.activeChannel) {
      this.startMusicInternal(this.pendingTrackId);
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, musicEnabled: enabled };
    saveAudioPrefs(this.prefs);
    this.notifyPrefs();

    const ctx = this.getContext();
    if (ctx && this.musicMasterGain) {
      const now = ctx.currentTime;
      this.musicMasterGain.gain.cancelScheduledValues(now);
      this.musicMasterGain.gain.setValueAtTime(this.musicMasterGain.gain.value, now);
      this.musicMasterGain.gain.linearRampToValueAtTime(
        enabled ? this.prefs.musicVolume : 0,
        now + 0.25
      );
    }

    if (enabled && this.unlocked && this.pendingTrackId && !this.activeChannel) {
      this.startMusicInternal(this.pendingTrackId);
    } else if (!enabled && this.activeChannel) {
      this.stopChannel(this.activeChannel, 0.25);
      this.activeChannel = null;
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.prefs = { ...this.prefs, sfxEnabled: enabled };
    saveAudioPrefs(this.prefs);
    this.notifyPrefs();
  }

  public setMusicVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.prefs = { ...this.prefs, musicVolume: clamped };
    saveAudioPrefs(this.prefs);
    this.notifyPrefs();

    const ctx = this.getContext();
    if (ctx && this.musicMasterGain && this.prefs.musicEnabled) {
      const now = ctx.currentTime;
      this.musicMasterGain.gain.cancelScheduledValues(now);
      this.musicMasterGain.gain.setTargetAtTime(clamped, now, 0.06);
    }
  }

  // Legacy helper kept for GameArena header mute toggle (mutes/unmutes both cleanly)
  public setMuted(muted: boolean): void {
    this.setMusicEnabled(!muted);
    this.setSfxEnabled(!muted);
  }

  public isMuted(): boolean {
    return !this.prefs.musicEnabled && !this.prefs.sfxEnabled;
  }

  public playMusic(trackId: MusicTrackId): void {
    this.pendingTrackId = trackId;
    if (!this.prefs.musicEnabled || !this.unlocked) {
      return;
    }
    if (this.activeChannel && this.activeChannel.trackId === trackId) {
      // Seamless persistence: do NOT restart if same track is already playing
      return;
    }
    this.startMusicInternal(trackId);
  }

  private stopChannel(ch: ActiveMusicChannel, fadeSec = 0.6): void {
    if (ch.timerId !== null) {
      window.clearInterval(ch.timerId);
      ch.timerId = null;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      ch.gainNode.gain.cancelScheduledValues(now);
      ch.gainNode.gain.setValueAtTime(ch.gainNode.gain.value, now);
      ch.gainNode.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      window.setTimeout(() => {
        try {
          ch.gainNode.disconnect();
        } catch {
          // Ignore
        }
      }, fadeSec * 1000 + 80);
    } catch {
      // Ignore
    }
  }

  private startMusicInternal(trackId: MusicTrackId): void {
    const ctx = this.getContext();
    if (!ctx || !this.musicMasterGain) return;

    const fadeSec = 0.6;
    if (this.activeChannel) {
      this.stopChannel(this.activeChannel, fadeSec);
    }

    const bus = ctx.createGain();
    const now = ctx.currentTime;
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1, now + fadeSec);
    bus.connect(this.musicMasterGain);

    const channel: ActiveMusicChannel = {
      trackId,
      gainNode: bus,
      step: 0,
      nextNoteTime: now + 0.05,
      timerId: null,
    };

    const score = TRACK_SCORES[trackId] || TRACK_SCORES['lobby:classic'];
    const stepDuration = 60 / score.bpm / 2; // eighth-note pulse

    const scheduleStep = (stepIndex: number, time: number) => {
      const idx = stepIndex % score.lead.length;
      const leadNote = score.lead[idx];
      const bassNote = score.bass[idx];
      const padNote = score.pad[idx];

      if (leadNote > 0) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = score.leadWave;
        osc.frequency.setValueAtTime(midiToFreq(leadNote), time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(
          score.leadWave === 'sawtooth' ? 2400 : 3800,
          time
        );

        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(score.leadGain, time + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0008, time + stepDuration * 0.92);

        osc.connect(filter);
        filter.connect(g);
        g.connect(bus);
        osc.start(time);
        osc.stop(time + stepDuration * 0.95);
      }

      if (bassNote > 0) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = score.bassWave;
        osc.frequency.setValueAtTime(midiToFreq(bassNote), time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(620, time);

        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(score.bassGain, time + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0008, time + stepDuration * 0.85);

        osc.connect(filter);
        filter.connect(g);
        g.connect(bus);
        osc.start(time);
        osc.stop(time + stepDuration * 0.9);
      }

      if (padNote > 0) {
        const padDur = stepDuration * 3.8;
        [padNote, padNote + 4].forEach((n) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = score.padWave;
          osc.frequency.setValueAtTime(midiToFreq(n), time);
          g.gain.setValueAtTime(0.0001, time);
          g.gain.linearRampToValueAtTime(score.padGain, time + 0.06);
          g.gain.exponentialRampToValueAtTime(0.0008, time + padDur);
          osc.connect(g);
          g.connect(bus);
          osc.start(time);
          osc.stop(time + padDur + 0.02);
        });
      }

      // Light, rhythmic percussion tailored to theme
      if (score.percussion === 'sleigh' && idx % 2 === 1) {
        const bell = ctx.createOscillator();
        const bg = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(idx % 4 === 1 ? 3136 : 2637, time);
        bg.gain.setValueAtTime(0.022, time);
        bg.gain.exponentialRampToValueAtTime(0.0005, time + 0.09);
        bell.connect(bg);
        bg.connect(bus);
        bell.start(time);
        bell.stop(time + 0.1);
      } else if (
        (score.percussion === 'arcade' || score.percussion === 'victory' || score.percussion === 'cosmic') &&
        idx % 4 === 0
      ) {
        // Gentle kick thump on downbeats
        const kick = ctx.createOscillator();
        const kg = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(125, time);
        kick.frequency.exponentialRampToValueAtTime(48, time + 0.1);
        kg.gain.setValueAtTime(0.11, time);
        kg.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        kick.connect(kg);
        kg.connect(bus);
        kick.start(time);
        kick.stop(time + 0.13);
      } else if (score.percussion === 'tropical' && (idx % 4 === 0 || idx % 4 === 3)) {
        // Warm bongo tap
        const bongo = ctx.createOscillator();
        const bg = ctx.createGain();
        bongo.type = 'sine';
        bongo.frequency.setValueAtTime(idx % 4 === 0 ? 190 : 250, time);
        bongo.frequency.exponentialRampToValueAtTime(120, time + 0.07);
        bg.gain.setValueAtTime(0.06, time);
        bg.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
        bongo.connect(bg);
        bg.connect(bus);
        bongo.start(time);
        bongo.stop(time + 0.09);
      }
    };

    channel.timerId = window.setInterval(() => {
      if (!this.ctx || !this.prefs.musicEnabled) return;
      const lookahead = 0.16;
      while (channel.nextNoteTime < this.ctx.currentTime + lookahead) {
        scheduleStep(channel.step, channel.nextNoteTime);
        channel.nextNoteTime += stepDuration;
        channel.step += 1;
      }
    }, 50);

    this.activeChannel = channel;
  }

  // ==================== UI & GAMEPLAY SFX ====================

  public playTapConfirm(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.07);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playSelectMode(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playSelectDifficulty(diff: Difficulty): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      diff === 'easy'
        ? [523.25, 659.25]
        : diff === 'medium'
        ? [587.33, 739.99, 880]
        : [659.25, 830.61, 987.77, 1318.51];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.05;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  public playSelectVehicle(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.14);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playStartRaceRev(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.34);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.34);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.39);
  }

  public playMapThemeCue(mapId: MapId | string): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    let notes = [523.25, 659.25, 783.99];
    let wave: OscillatorType = 'triangle';
    if (mapId === 'christmas') {
      notes = [659.25, 659.25, 659.25, 783.99];
      wave = 'sine';
    } else if (mapId === 'halloween') {
      notes = [440, 415.3, 392, 349.23];
      wave = 'triangle';
    } else if (mapId === 'space') {
      notes = [440, 880, 1318.5];
      wave = 'sawtooth';
    } else if (mapId === 'ocean') {
      notes = [587.33, 739.99, 880];
      wave = 'sine';
    } else if (mapId === 'jungle') {
      notes = [392, 523.25, 659.25];
      wave = 'triangle';
    }

    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  public playCountdownBeep(isGo: boolean, mapId?: MapId | string): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (isGo) {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = mapId === 'space' ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.03);
        gain.gain.setValueAtTime(0.14, now + idx * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.03);
        osc.stop(now + 0.46);
      });
      if (mapId) {
        setTimeout(() => this.playMapThemeCue(mapId), 200);
      }
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);
    }
  }

  public playBuzzer(playerIndex: number): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseFreqs = [587.33, 659.25, 698.46, 783.99];
    const f1 = baseFreqs[playerIndex % baseFreqs.length];

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(f1 * 1.25, now + 0.14);
    osc2.frequency.setValueAtTime(f1 * 1.5, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.25);
    osc2.stop(now + 0.25);
  }

  public playCorrect(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + i * 0.07;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }

  public playIncorrect(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [330, 261.63];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = now + i * 0.12;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, start + 0.18);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.23);
    });
  }

  public playCarAccelerate(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.35);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.35);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.43);
  }

  public playNitroBoost(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'sawtooth';
    sweep.frequency.setValueAtTime(180, now);
    sweep.frequency.exponentialRampToValueAtTime(920, now + 0.45);
    sweepGain.gain.setValueAtTime(0.16, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    sweep.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweep.start(now);
    sweep.stop(now + 0.52);

    [784, 987.77, 1174.66, 1567.98].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + 0.08 + i * 0.06;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }

  public playVictory(): void {
    if (!this.prefs.sfxEnabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const melody = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.14, d: 0.14 },
      { f: 783.99, t: 0.28, d: 0.14 },
      { f: 1046.5, t: 0.44, d: 0.35 },
      { f: 783.99, t: 0.8, d: 0.14 },
      { f: 1046.5, t: 0.96, d: 0.55 },
    ];
    melody.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.22, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  }
}

export const soundEngine = new SoundEngine();

export function getLobbyTrackForMap(mapId: MapId | string): MusicTrackId {
  switch (mapId) {
    case 'christmas':
      return 'lobby:christmas';
    case 'halloween':
      return 'lobby:halloween';
    case 'jungle':
      return 'lobby:jungle';
    case 'space':
      return 'lobby:space';
    case 'ocean':
      return 'lobby:ocean';
    default:
      return 'lobby:classic';
  }
}

export function getRaceTrackForMap(mapId: MapId | string): MusicTrackId {
  switch (mapId) {
    case 'christmas':
      return 'race:christmas';
    case 'halloween':
      return 'race:halloween';
    case 'jungle':
      return 'race:jungle';
    case 'space':
      return 'race:space';
    case 'ocean':
      return 'race:ocean';
    default:
      return 'race:classic';
  }
}
