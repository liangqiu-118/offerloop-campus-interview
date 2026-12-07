"use client";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  constructor() {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem("offerloop_sound_enabled");
        if (saved !== null) {
          this.enabled = saved === "true";
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("offerloop_sound_enabled", String(val));
      } catch {
        // Ignore
      }
    }
    if (val) {
      this.playClick();
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    options: {
      type?: OscillatorType;
      volume?: number;
      delay?: number;
      endFreq?: number;
    } = {}
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const { type = "sine", volume = 0.05, delay = 0, endFreq } = options;
    const startTime = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(endFreq, 20),
        startTime + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /** Soft wooden tactile tap for buttons and cards */
  public playClick(): void {
    this.playTone(460, 0.055, {
      type: "sine",
      volume: 0.045,
      endFreq: 290,
    });
  }

  /** Crisp organic bamboo transition when moving across the 6-step loop */
  public playStepChange(): void {
    this.playTone(523.25, 0.09, { type: "triangle", volume: 0.04 });
    this.playTone(659.25, 0.13, {
      type: "sine",
      volume: 0.045,
      delay: 0.055,
    });
  }

  /** Warm encouraging rising triad when adopting STAR polish or Diff write-back */
  public playAdoptSuccess(): void {
    this.playTone(523.25, 0.14, { type: "sine", volume: 0.045, delay: 0 });
    this.playTone(659.25, 0.16, { type: "sine", volume: 0.048, delay: 0.065 });
    this.playTone(783.99, 0.24, { type: "sine", volume: 0.05, delay: 0.13 });
  }

  /** Gentle cue when toggling microphone or voice reply */
  public playMicToggle(on: boolean): void {
    if (on) {
      this.playTone(440, 0.09, { type: "sine", volume: 0.04 });
      this.playTone(587.33, 0.12, { type: "sine", volume: 0.045, delay: 0.055 });
    } else {
      this.playTone(523.25, 0.09, { type: "sine", volume: 0.038 });
      this.playTone(392.0, 0.12, { type: "sine", volume: 0.035, delay: 0.055 });
    }
  }

  /** Calming warm bell chime for the pre-interview breathing card */
  public playBreathCue(): void {
    this.playTone(392.0, 0.55, { type: "sine", volume: 0.04 });
    this.playTone(587.33, 0.65, { type: "sine", volume: 0.025, delay: 0.08 });
  }

  /** Uplifting pentatonic chord when completing a round and looping to Next Round */
  public playNextRound(): void {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.28, {
        type: "sine",
        volume: 0.045,
        delay: idx * 0.065,
      });
    });
  }
}

export const soundEngine = new SoundEngine();
