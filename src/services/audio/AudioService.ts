import { DEFAULT_SETTINGS } from '@/constants/game';
import type { GameSettings, SfxId } from '@/types/game';

// Pentatonic notes (C5 major pentatonic: C5, D5, E5, G5, A5, C6) for cozy school BGM
const INDOOR_MELODY = [523.25, 659.25, 587.33, 783.99, 659.25, 523.25, 587.33, 440.0];
const OUTDOOR_MELODY = [587.33, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25];
const BASS_NOTES = [261.63, 220.0, 174.61, 196.0];

export class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private settings: GameSettings = { ...DEFAULT_SETTINGS };
  private bgmTimer: number | null = null;
  private stepIdx = 0;
  private mood: 'indoor' | 'outdoor' = 'outdoor';
  private started = false;
  private visHandler: (() => void) | null = null;

  applySettings(settings: GameSettings): void {
    this.settings = { ...settings };
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const master = settings.muted ? 0 : settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.04);
    this.musicGain.gain.setTargetAtTime(settings.musicVolume * 0.25, now, 0.04);
    this.sfxGain.gain.setTargetAtTime(settings.sfxVolume * 0.45, now, 0.04);
  }

  setMood(mood: 'indoor' | 'outdoor'): void {
    this.mood = mood;
  }

  unlockAndStart(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applySettings(this.settings);

      this.visHandler = () => {
        if (!this.ctx) return;
        if (document.visibilityState === 'hidden') {
          this.ctx.suspend().catch(() => {});
        } else {
          this.ctx.resume().catch(() => {});
        }
      };
      document.addEventListener('visibilitychange', this.visHandler);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.started) {
      this.started = true;
      this.startBgmLoop();
    }
  }

  playSfx(id: SfxId): void {
    if (this.settings.muted || !this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;

    switch (id) {
      case 'footstep':
        this.tone(180 + (this.stepIdx % 2) * 28, 'triangle', 0.045, 0.16, now, this.sfxGain);
        break;
      case 'door':
        this.sweep(240, 140, 'sine', 0.16, 0.28, now, this.sfxGain);
        break;
      case 'interact':
        this.tone(587.33, 'sine', 0.06, 0.25, now, this.sfxGain);
        this.tone(880.0, 'sine', 0.08, 0.22, now + 0.05, this.sfxGain);
        break;
      case 'menu_move':
        this.tone(440, 'triangle', 0.04, 0.15, now, this.sfxGain);
        break;
      case 'menu_confirm':
        this.tone(523.25, 'sine', 0.06, 0.22, now, this.sfxGain);
        this.tone(659.25, 'sine', 0.09, 0.22, now + 0.055, this.sfxGain);
        break;
      case 'menu_back':
        this.tone(440, 'sine', 0.06, 0.2, now, this.sfxGain);
        this.tone(330, 'sine', 0.08, 0.18, now + 0.055, this.sfxGain);
        break;
      case 'notify':
        this.tone(659.25, 'sine', 0.08, 0.22, now, this.sfxGain);
        this.tone(783.99, 'sine', 0.09, 0.22, now + 0.075, this.sfxGain);
        this.tone(1046.5, 'sine', 0.14, 0.2, now + 0.15, this.sfxGain);
        break;
      case 'bell': {
        // Gentle Japanese school chime (E5 - C5 - D5 - G4)
        const chime = [659.25, 523.25, 587.33, 392.0];
        chime.forEach((f, i) => {
          this.tone(f, 'sine', 0.36, 0.28, now + i * 0.32, this.sfxGain!);
        });
        break;
      }
    }
  }

  dispose(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.visHandler && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visHandler);
      this.visHandler = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.started = false;
  }

  private startBgmLoop(): void {
    if (typeof window === 'undefined') return;
    if (this.bgmTimer !== null) window.clearInterval(this.bgmTimer);
    this.bgmTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running' || this.settings.muted) {
        return;
      }
      const now = this.ctx.currentTime;
      const seq = this.mood === 'indoor' ? INDOOR_MELODY : OUTDOOR_MELODY;
      const note = seq[this.stepIdx % seq.length]!;
      this.tone(note, 'triangle', 0.42, 0.24, now, this.musicGain);

      if (this.stepIdx % 2 === 0) {
        const bass = BASS_NOTES[Math.floor(this.stepIdx / 2) % BASS_NOTES.length]!;
        this.tone(bass, 'sine', 0.85, 0.18, now, this.musicGain);
      }
      this.stepIdx = (this.stepIdx + 1) % 32;
    }, 520);
  }

  private tone(
    freq: number,
    type: OscillatorType,
    duration: number,
    peakGain: number,
    startTime: number,
    dest: AudioNode,
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private sweep(
    fromFreq: number,
    toFreq: number,
    type: OscillatorType,
    duration: number,
    peakGain: number,
    startTime: number,
    dest: AudioNode,
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(toFreq, startTime + duration);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}
