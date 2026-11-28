export class ContinuityBuzzer {
  constructor(AudioContext) {
    this.AudioContext = AudioContext;
    this.context = null;
    this.tone = null;
  }

  async enable() {
    if (!this.AudioContext) return false;
    try {
      this.context ??= new this.AudioContext();
      if (this.context.state !== 'running') await this.context.resume();
      return this.context.state === 'running';
    } catch { return false; }
  }

  update(playing) {
    const active = playing && this.context?.state === 'running';
    if (active && !this.tone) {
      const tone = this.context.createOscillator();
      const gain = this.context.createGain();
      tone.frequency.value = 660;
      gain.gain.value = 0.035;
      tone.connect(gain);
      gain.connect(this.context.destination);
      tone.start();
      this.tone = { tone, gain };
    } else if (!active && this.tone) {
      this.tone.tone.stop();
      this.tone.tone.disconnect();
      this.tone.gain.disconnect();
      this.tone = null;
    }
    return Boolean(this.tone);
  }
}
