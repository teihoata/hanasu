/** Small synthesised chimes and a buzz, so there are no files to load or license. */
let context: AudioContext | undefined;

export function chime(kind: 'good' | 'done' | 'nudge'): void {
  navigator.vibrate?.(kind === 'nudge' ? 30 : [20, 40, 20]);
  try {
    context ??= new AudioContext();
    const notes = kind === 'done' ? [523, 659, 784, 1047] : kind === 'good' ? [659, 988] : [330];
    notes.forEach((frequency, i) => {
      const at = (context as AudioContext).currentTime + i * 0.09;
      const osc = (context as AudioContext).createOscillator();
      const gain = (context as AudioContext).createGain();
      osc.type = 'triangle';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.12, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.25);
      osc.connect(gain).connect((context as AudioContext).destination);
      osc.start(at);
      osc.stop(at + 0.26);
    });
  } catch {
    // No sound is fine.
  }
}
