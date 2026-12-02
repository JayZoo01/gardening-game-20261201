// Synthesized sound effects and a gentle music loop, all WebAudio — no audio
// files, no network. Everything is quiet by default until the player first
// interacts (browsers require a gesture before audio starts).

export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  // A soft pentatonic music loop: one plucked note every half second.
  const MELODY = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33,
    523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33];

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext ?? window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, gain, filterFreq, when = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(c.destination);
    src.start(t0);
  }

  function startMusic() {
    if (musicTimer !== null) return;
    musicTimer = window.setInterval(() => {
      if (muted) return;
      const note = MELODY[musicStep % MELODY.length];
      musicStep += 1;
      tone(note, 0.9, 'sine', 0.035);
      if (musicStep % 8 === 0) tone(note / 2, 1.6, 'triangle', 0.02);
    }, 480);
  }

  return {
    /** Call from the first user gesture; starts the music loop. */
    unlock() {
      ensure();
      startMusic();
    },
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
    click() { tone(660, 0.06, 'triangle', 0.05); },
    till() { noise(0.18, 0.12, 900); tone(180, 0.12, 'triangle', 0.06, 0, 120); },
    plant() { tone(520, 0.12, 'sine', 0.09, 0, 780); tone(780, 0.1, 'sine', 0.05, 0.06); },
    water() { noise(0.35, 0.10, 2400); tone(880, 0.2, 'sine', 0.03, 0.05, 440); },
    harvest() {
      tone(523.25, 0.12, 'sine', 0.09);
      tone(659.25, 0.12, 'sine', 0.09, 0.08);
      tone(783.99, 0.18, 'sine', 0.09, 0.16);
    },
    coin() { tone(1318.5, 0.09, 'sine', 0.07); tone(1760, 0.14, 'sine', 0.06, 0.07); },
    day() {
      tone(392, 0.25, 'triangle', 0.06);
      tone(523.25, 0.3, 'triangle', 0.06, 0.12);
      tone(659.25, 0.4, 'triangle', 0.05, 0.24);
    },
    season() {
      tone(523.25, 0.2, 'sine', 0.08);
      tone(659.25, 0.2, 'sine', 0.08, 0.15);
      tone(783.99, 0.2, 'sine', 0.08, 0.3);
      tone(1046.5, 0.45, 'sine', 0.08, 0.45);
    },
    error() { tone(160, 0.18, 'sawtooth', 0.05, 0, 110); },
    shoo() { tone(300, 0.1, 'square', 0.04, 0, 520); },
    bird() {
      tone(2400, 0.08, 'sine', 0.02, 0, 3200);
      tone(2800, 0.07, 'sine', 0.015, 0.12, 3400);
    },
  };
}
