let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(frequency, startTime, duration, ctx, type = 'sine') {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.3, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

export function playCorrect() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  playTone(523.25, now, 0.12, ctx);
  playTone(783.99, now + 0.1, 0.15, ctx);
}

export function playWrong() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  playTone(196, now, 0.2, ctx, 'triangle');
}

export function playFanfare() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
    playTone(freq, now + index * 0.12, 0.18, ctx);
  });
}

export function playClick() {
  const ctx = getAudioContext();
  playTone(440, ctx.currentTime, 0.05, ctx, 'square');
}
