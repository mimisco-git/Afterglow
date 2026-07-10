/**
 * Original ambient premiere score, synthesized live in WebAudio, with an
 * analyser tap so the theater's rim glow can breathe with the music.
 * Replaced by a Higgsfield-generated soundtrack when the manifest has one.
 */
export function createScore() {
  let AC = null;
  let nodes = null;
  let analyser = null;
  let levelBuf = null;
  let muted = false;

  function start() {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      stop(false);

      const master = AC.createGain();
      master.gain.value = 0;
      analyser = AC.createAnalyser();
      analyser.fftSize = 256;
      levelBuf = new Uint8Array(analyser.frequencyBinCount);
      master.connect(analyser);
      analyser.connect(AC.destination);

      const lp = AC.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 900;
      lp.connect(master);

      const chord = [220, 277.18, 329.63, 440]; // A, C#, E, A
      const oscs = chord.map((f, i) => {
        const o = AC.createOscillator();
        o.type = i % 2 ? "sine" : "triangle";
        o.frequency.value = f * (i === 3 ? 0.5 : 1);
        const g = AC.createGain();
        g.gain.value = i === 0 ? 0.16 : 0.09;
        o.connect(g); g.connect(lp);
        const lfo = AC.createOscillator();
        lfo.frequency.value = 0.07 + 0.03 * i;
        const lg = AC.createGain(); lg.gain.value = 2.2;
        lfo.connect(lg); lg.connect(o.detune);
        lfo.start(); o.start();
        return { o, lfo };
      });
      master.gain.linearRampToValueAtTime(0.5, AC.currentTime + 3);
      nodes = { master, oscs };
    } catch { /* audio is a garnish, never a blocker */ }
  }

  function stop(fade = true) {
    if (!nodes || !AC) return;
    try {
      const t = AC.currentTime;
      nodes.master.gain.cancelScheduledValues(t);
      nodes.master.gain.setValueAtTime(nodes.master.gain.value, t);
      nodes.master.gain.linearRampToValueAtTime(0, t + (fade ? 2.5 : 0.15));
      nodes.oscs.forEach(({ o, lfo }) => {
        try { o.stop(t + (fade ? 2.6 : 0.2)); lfo.stop(t + (fade ? 2.6 : 0.2)); } catch {}
      });
    } catch {}
    nodes = null;
  }

  /** 0..1 loudness for audio-reactive visuals. */
  function getLevel() {
    if (!analyser || !levelBuf || !nodes) return 0;
    analyser.getByteFrequencyData(levelBuf);
    let sum = 0;
    for (let i = 0; i < levelBuf.length; i++) sum += levelBuf[i];
    return Math.min(1, (sum / levelBuf.length / 255) * 2.2);
  }

  return {
    start,
    stop,
    getLevel,
    setMuted(m) { muted = m; if (m) stop(false); else start(); },
    get muted() { return muted; },
  };
}
