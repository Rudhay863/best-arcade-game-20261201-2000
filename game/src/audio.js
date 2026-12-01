// Starfall Harvest — all sound is synthesized with WebAudio, no audio files.
// One clear job: tiny named sounds (catch pluck that climbs with the combo,
// meteor thud, round chime, dash whoosh, game-over phrase) plus a mute switch.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, duration, type, gainValue, when = 0, slideTo = null) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    // The catch pluck climbs a pentatonic step with the combo: streaks sound rewarding.
    catch(combo) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
      const note = scale[Math.min(combo, scale.length - 1)];
      tone(note, 0.22, 'sine', 0.16);
      tone(note * 2, 0.12, 'triangle', 0.05);
    },
    berry() {
      tone(659.25, 0.16, 'sine', 0.15);
      tone(987.77, 0.24, 'sine', 0.13, 0.07);
    },
    comet() {
      tone(880.0, 0.14, 'triangle', 0.16);
      tone(1318.51, 0.18, 'triangle', 0.14, 0.08);
      tone(1760.0, 0.3, 'sine', 0.12, 0.16);
    },
    shatter() {
      tone(320, 0.1, 'square', 0.08, 0, 140);
    },
    hurt() {
      tone(180, 0.35, 'sawtooth', 0.16, 0, 60);
      tone(90, 0.3, 'square', 0.1, 0.02, 45);
    },
    dash() {
      tone(500, 0.14, 'sine', 0.07, 0, 900);
    },
    roundUp() {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => tone(freq, 0.2, 'triangle', 0.12, i * 0.09));
    },
    gameOver() {
      [392.0, 329.63, 261.63, 196.0].forEach((freq, i) => tone(freq, 0.34, 'triangle', 0.13, i * 0.16));
    },
    start() {
      [261.63, 392.0, 523.25].forEach((freq, i) => tone(freq, 0.14, 'triangle', 0.12, i * 0.07));
    },
  };
}
