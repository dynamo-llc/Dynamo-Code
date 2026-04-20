/**
 * AudioManifestationService - High-fidelity neural audio synthesis
 * Provides ambient soundscapes and event chirps for the Blackwell Evolution Suite.
 */

class AudioManifestationService {
  private static instance: AudioManifestationService;
  private ctx: AudioContext | null = null;
  private humOscillator: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private isAtmosphereEnabled: boolean = false;

  private constructor() {}

  public static getInstance(): AudioManifestationService {
    if (!AudioManifestationService.instance) {
      AudioManifestationService.instance = new AudioManifestationService();
    }
    return AudioManifestationService.instance;
  }

  /**
   * Initializes the AudioContext. Must be called after a user interaction.
   */
  public async initialize(): Promise<void> {
    if (this.ctx) return;
    
    this.ctx = new AudioContext();
    this.setupNeuralHum();
    
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  private setupNeuralHum(): void {
    if (!this.ctx) return;

    // Create a low-frequency granular hum
    this.humOscillator = this.ctx.createOscillator();
    this.humOscillator.type = 'sawtooth';
    this.humOscillator.frequency.setValueAtTime(40, this.ctx.currentTime); // Abyssal baseline

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(200, this.ctx.currentTime);
    this.filter.Q.setValueAtTime(10, this.ctx.currentTime);

    this.humGain = this.ctx.createGain();
    this.humGain.gain.setValueAtTime(0, this.ctx.currentTime); // Start silent

    this.humOscillator.connect(this.filter);
    this.filter.connect(this.humGain);
    this.humGain.connect(this.ctx.destination);

    this.humOscillator.start();
  }

  /**
   * Adjusts the hum pitch and intensity based on the agent's state
   */
  public updateState(state: 'idle' | 'thinking' | 'executing'): void {
    if (!this.ctx || !this.humOscillator || !this.filter || !this.humGain || !this.isAtmosphereEnabled) return;

    const now = this.ctx.currentTime;
    
    switch (state) {
      case 'idle':
        this.humOscillator.frequency.exponentialRampToValueAtTime(40, now + 1);
        this.filter.frequency.exponentialRampToValueAtTime(150, now + 2);
        this.humGain.gain.linearRampToValueAtTime(0.02, now + 2); // Barely audible
        break;
      case 'thinking':
        this.humOscillator.frequency.exponentialRampToValueAtTime(60, now + 0.5);
        this.filter.frequency.exponentialRampToValueAtTime(400, now + 1);
        this.humGain.gain.linearRampToValueAtTime(0.05, now + 1);
        break;
      case 'executing':
        this.humOscillator.frequency.exponentialRampToValueAtTime(80, now + 0.3);
        this.filter.frequency.exponentialRampToValueAtTime(800, now + 0.5);
        this.humGain.gain.linearRampToValueAtTime(0.08, now + 0.5);
        break;
    }
  }

  /**
   * Triggers a high-frequency tech chirp for events
   */
  public triggerChirp(type: 'success' | 'alert' | 'data'): void {
    if (!this.ctx || !this.isAtmosphereEnabled) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    osc.type = 'sine';
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    switch (type) {
      case 'success':
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.1);
        break;
      case 'alert':
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.2);
        break;
      case 'data':
        osc.type = 'square';
        osc.frequency.setValueAtTime(2000, now);
        g.gain.setValueAtTime(0.03, now);
        break;
    }

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public setAtmosphereEnabled(enabled: boolean): void {
    this.isAtmosphereEnabled = enabled;
    if (!enabled && this.humGain && this.ctx) {
      this.humGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
    } else if (enabled && this.humGain && this.ctx) {
      this.updateState('idle');
    }
  }
}

export default AudioManifestationService;
