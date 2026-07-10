/** Tiny original UI sounds: a velvet tick and a soft swell. Subtle by design. */
let AC = null;
const ctx = () => (AC = AC || new (window.AudioContext || window.webkitAudioContext)());

export function tick() {
  try {
    const a = ctx(); if (a.state === "suspended") a.resume();
    const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = "sine"; o.frequency.setValueAtTime(880, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(440, a.currentTime + 0.08);
    f.type = "lowpass"; f.frequency.value = 1600;
    g.gain.setValueAtTime(0.08, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.12);
    o.connect(f); f.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + 0.14);
  } catch {}
}

export function swell() {
  try {
    const a = ctx(); if (a.state === "suspended") a.resume();
    const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = "triangle"; o.frequency.value = 220;
    f.type = "lowpass"; f.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, a.currentTime + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 1.8);
    o.connect(f); f.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + 2);
  } catch {}
}
