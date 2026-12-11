// Motor de audio con Web Audio API (sin dependencias externas)
const SoundEngine = (() => {
  let ctx = null;
  let muted = false;
  let bpm = 75;
  let activeTimers = [];

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function setMuted(val) {
    muted = val;
  }

  function isMuted() {
    return muted;
  }

  // Frecuencias en Hz (temperamento igual, A4 = 440Hz)
  const NOTE_FREQS = {
    'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
    'C4': 261.63, 'C#4': 277.18, 'Db4': 277.18,
    'D4': 293.66, 'D#4': 311.13, 'Eb4': 311.13,
    'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'Gb4': 369.99,
    'G4': 392.00, 'G#4': 415.30, 'Ab4': 415.30,
    'A4': 440.00, 'A#4': 466.16, 'Bb4': 466.16,
    'B4': 493.88,
    'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'A5': 880.00
  };

  function playNote(noteOrFreq, duration = 0.55, type = 'triangle') {
    if (muted) return;
    const freq = typeof noteOrFreq === 'number' ? noteOrFreq : (NOTE_FREQS[noteOrFreq] || 440);
    const ac = getCtx();
    const now = ac.currentTime;

    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Envolvente suave tipo cuerda/piano
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ac.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSuccess() {
    if (muted) return;
    const notes = ['C5', 'E5', 'G5'];
    notes.forEach((n, idx) => {
      setTimeout(() => playNote(n, 0.25, 'sine'), idx * 80);
    });
  }

  function playError() {
    if (muted) return;
    playNote(180, 0.22, 'sawtooth');
    setTimeout(() => playNote(150, 0.28, 'sawtooth'), 120);
  }

  function playScale(notes) {
    if (muted) return;
    notes.forEach((n, idx) => {
      setTimeout(() => playNote(n, 0.42, 'triangle'), idx * 320);
    });
  }

  function playClick() {
    if (muted) return;
    const ac = getCtx();
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1100, now);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  function setBpm(val) {
    bpm = Math.max(40, Math.min(140, Number(val) || 75));
  }

  function getBpm() {
    return bpm;
  }

  function stopPulse() {
    activeTimers.forEach(id => clearTimeout(id));
    activeTimers = [];
  }

  function playFigureWithPulse(freq, beats, subdivisions = 1) {
    stopPulse();
    if (muted) return;
    const beatMs = Math.round(60000 / bpm);
    const loops = 4;

    if (subdivisions > 1) {
      const subMs = beatMs / subdivisions;
      for (let b = 0; b < loops; b++) {
        activeTimers.push(setTimeout(() => playClick(), b * beatMs));
        for (let s = 0; s < subdivisions; s++) {
          activeTimers.push(setTimeout(() => playNote(freq, (subMs / 1000) * 0.8, 'triangle'), b * beatMs + s * subMs));
        }
      }
      return;
    }

    const oneLoopMs = beats * beatMs;
    const clicks = Math.max(1, Math.round(beats));
    for (let l = 0; l < loops; l++) {
      const offset = l * oneLoopMs;
      activeTimers.push(setTimeout(() => playNote(freq, (oneLoopMs / 1000) * 0.92, 'triangle'), offset));
      for (let i = 0; i < clicks; i++) {
        activeTimers.push(setTimeout(() => playClick(), offset + i * beatMs));
      }
    }
  }

  return { playNote, playSuccess, playError, playScale, playFigureWithPulse, stopPulse, setBpm, getBpm, setMuted, isMuted };
})();
