
// Tiny generated royal loop (no audio files to download).
let ctx = null, timer = null, step = 0, playing = false;
const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
function pluck(freq, time, gainValue) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(gainValue, time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.55);
  o.connect(g).connect(ctx.destination);
  o.start(time); o.stop(time + 0.6);
}
export function toggleMusic() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  playing = !playing;
  if (playing) {
    timer = setInterval(() => {
      pluck(notes[step % notes.length], ctx.currentTime, 0.10);
      if (step % 4 === 0) pluck(notes[step % notes.length] / 2, ctx.currentTime, 0.07);
      step++;
    }, 340);
  } else { clearInterval(timer); timer = null; }
  return playing;
}
