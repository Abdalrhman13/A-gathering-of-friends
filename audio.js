// Web Audio API Arcade Synthesizer — zero external files required
window.SFX = (() => {
  let ctx = null;
  let muted = localStorage.getItem('arcade_muted') === '1';

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur = 0.08, type = 'sine', vol = 0.12, endFreq = null, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    isMuted: () => muted,
    toggle() {
      muted = !muted;
      localStorage.setItem('arcade_muted', muted ? '1' : '0');
      if (!muted) tone(660, 0.08, 'triangle', 0.1);
      return muted;
    },
    click: () => tone(520, 0.05, 'triangle', 0.08, 700),
    score: () => tone(580, 0.09, 'sine', 0.12, 880),
    coin: () => { tone(880, 0.07, 'square', 0.06); tone(1320, 0.11, 'square', 0.06, null, 0.06); },
    pop: () => tone(420, 0.07, 'sine', 0.12, 920),
    bounce: () => tone(300, 0.06, 'triangle', 0.09, 180),
    shoot: () => tone(780, 0.08, 'sawtooth', 0.05, 190),
    boom: () => tone(150, 0.22, 'sawtooth', 0.12, 42),
    correct: () => { tone(523, 0.08, 'triangle', 0.1); tone(659, 0.09, 'triangle', 0.1, null, 0.07); tone(784, 0.12, 'triangle', 0.1, null, 0.14); },
    wrong: () => { tone(240, 0.14, 'sawtooth', 0.09, 160); tone(180, 0.18, 'sawtooth', 0.08, 110, 0.12); },
    win: () => {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', 0.11, null, i * 0.09));
    },
    lose: () => {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.16, 'sawtooth', 0.07, null, i * 0.11));
    },
    note: (freq, dur = 0.26) => tone(freq, dur, 'sine', 0.14)
  };
})();
