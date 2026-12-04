// Original synthesized sound design; no recordings or third-party samples.
let ctx, master, musicTimer;
export function setupAudio(volume = 0.25) {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.connect(ctx.destination); }
  master.gain.value = volume; ctx.resume();
}
export function setVolume(value) { if (master) master.gain.setTargetAtTime(value, ctx.currentTime, .05); }
function note(freq, at, duration, type = 'triangle', gain = .12) {
  if (!ctx || ctx.state !== 'running') return;
  const oscillator = ctx.createOscillator(), env = ctx.createGain();
  oscillator.type = type; oscillator.frequency.value = freq;
  env.gain.setValueAtTime(0, at); env.gain.linearRampToValueAtTime(gain, at + .015); env.gain.exponentialRampToValueAtTime(.0001, at + duration);
  oscillator.connect(env); env.connect(master); oscillator.start(at); oscillator.stop(at + duration + .02);
}
export function sound(kind) {
  if (!ctx) return;
  const t = ctx.currentTime;
  if (kind === 'paper') [390,270,190].forEach((f,i) => note(f,t+i*.045,.07,'sawtooth',.045));
  else if (kind === 'print') Array.from({length:12},(_,i) => note(i%2 ? 90 : 130,t+i*.105,.09,'square',.06));
  else if (kind === 'verify') [523.25,659.25,783.99].forEach((f,i) => note(f,t+i*.1,.35,'triangle',.1));
  else [920,650].forEach((f,i) => note(f,t+i*.08,.05,'square',.055));
}
export function stopAudio() { clearInterval(musicTimer); if (ctx) ctx.suspend(); }
export function playMusic(year) {
  clearInterval(musicTimer);
  let beat = 0;
  const melody = Number(year) < 1800 ? [293.66,369.99,440,369.99,329.63,293.66,220,0] : Number(year) < 1920 ? [261.63,329.63,392,523.25,440,392,329.63,0] : [220,261.63,329.63,392,369.99,293.66,246.94,0];
  musicTimer = setInterval(() => { if (ctx && ctx.state === 'running') { const f = melody[beat++ % melody.length]; if (f) note(f,ctx.currentTime,.65, Number(year)<1800 ? 'triangle' : 'sine',.075); } }, 720);
}
