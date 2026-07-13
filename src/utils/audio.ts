/**
 * Web Audio API Synthesizer for high-quality, lightweight retro sound effects.
 */

class AudioSynth {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;

  constructor() {
    // AudioContext will be initialized on first user interaction to comply with browser autoplay policies
  }

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
  }

  setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  private createOscillator(
    type: OscillatorType,
    freq: number,
    duration: number,
    gainStart: number,
    gainEnd: number = 0.0001
  ) {
    if (!this.soundEnabled) return null;
    this.init();
    if (!this.ctx) return null;

    // Resume context if suspended (browser security)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gainNode.gain.setValueAtTime(gainStart, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(gainEnd, this.ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    return { osc, gainNode, ctx: this.ctx };
  }

  playSelect() {
    const audio = this.createOscillator('sine', 523.25, 0.08, 0.15); // C5 pluck
    if (!audio) return;
    audio.osc.start();
    audio.osc.stop(audio.ctx.currentTime + 0.08);
  }

  playRotate() {
    const audio = this.createOscillator('triangle', 392.00, 0.15, 0.2); // G4 sweep to C5
    if (!audio) return;
    audio.osc.frequency.exponentialRampToValueAtTime(523.25, audio.ctx.currentTime + 0.15);
    audio.osc.start();
    audio.osc.stop(audio.ctx.currentTime + 0.15);
  }

  playPlace() {
    const audio = this.createOscillator('sine', 180, 0.12, 0.3); // Low thud
    if (!audio) return;
    audio.osc.frequency.exponentialRampToValueAtTime(80, audio.ctx.currentTime + 0.12);
    audio.osc.start();
    audio.osc.stop(audio.ctx.currentTime + 0.12);
  }

  playClear(comboCount: number = 1) {
    // Plays ascending notes depending on combo
    const notes = [
      [261.63, 329.63, 392.00, 523.25], // C4 major arpeggio
      [329.63, 392.00, 523.25, 659.25], // E4 minor
      [392.00, 493.88, 587.33, 783.99], // G4 major
      [523.25, 659.25, 783.99, 1046.50] // C5 major arpeggio (max combo)
    ];

    const scale = notes[Math.min(comboCount - 1, notes.length - 1)];
    scale.forEach((freq, idx) => {
      setTimeout(() => {
        const audio = this.createOscillator('sine', freq, 0.25, 0.15);
        if (audio) {
          audio.osc.start();
          audio.osc.stop(audio.ctx.currentTime + 0.25);
        }
      }, idx * 60);
    });
  }

  playError() {
    const audio = this.createOscillator('triangle', 150, 0.2, 0.25); // low sad buzz
    if (!audio) return;
    audio.osc.frequency.setValueAtTime(150, audio.ctx.currentTime);
    audio.osc.frequency.linearRampToValueAtTime(100, audio.ctx.currentTime + 0.2);
    audio.osc.start();
    audio.osc.stop(audio.ctx.currentTime + 0.2);
  }

  playGameOver() {
    const notes = [293.66, 261.63, 220.00, 196.00]; // D4, C4, A3, G3 (melancholic down)
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        const audio = this.createOscillator('sawtooth', freq, 0.4, 0.1);
        if (audio) {
          audio.osc.start();
          audio.osc.stop(audio.ctx.currentTime + 0.4);
        }
      }, idx * 150);
    });
  }
}

export const sfx = new AudioSynth();
