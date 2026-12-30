let audioContext: AudioContext | null = null;

export function playGameSound(muted: boolean, kind: "click" | "tick" | "finish" | "success" = "click") {
  if (muted || !window.AudioContext) return;
  audioContext ??= new AudioContext();
  if (audioContext.state === "suspended") void audioContext.resume();

  const oscillator = audioContext.createOscillator();
  const volume = audioContext.createGain();
  const frequency = kind === "finish" ? 740 : kind === "success" ? 620 : kind === "tick" ? 520 : 440;
  const duration = kind === "finish" || kind === "success" ? 0.2 : 0.09;
  const now = audioContext.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.12, now + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(volume);
  volume.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}
