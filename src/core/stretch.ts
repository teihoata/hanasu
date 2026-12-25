/**
 * Slower or faster speech at the same pitch, from one recording (WSOLA: short pieces are laid over
 * each other further apart or closer together, each moved a little to where it fits the last one best).
 * Browsers have their own way for this, but not for sound from Web Audio, and it varies by phone.
 */
export function stretch(sound: Float32Array, rate: number, sampleRate: number): Float32Array<ArrayBuffer> {
  if (Math.abs(rate - 1) < 0.02) return new Float32Array(sound);
  const size = 2 * Math.round(sampleRate * 0.015);
  const step = size / 2;
  const reach = Math.round(sampleRate * 0.008);
  const length = Math.round(sound.length / rate);
  const out = new Float32Array(length + size);
  const fade = Float32Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size));
  let last = 0;
  for (let at = 0; at < length; at += step) {
    let from = Math.round(at * rate);
    if (at > 0) {
      // Where the last piece would have gone on: the next one should look like that.
      const natural = last + step;
      let best = -Infinity;
      const middle = from;
      for (let to = Math.max(0, middle - reach); to <= middle + reach; to += 2) {
        let match = 0;
        for (let i = 0; i < step; i += 2) match += (sound[to + i] ?? 0) * (sound[natural + i] ?? 0);
        if (match > best) {
          best = match;
          from = to;
        }
      }
    }
    for (let i = 0; i < size; i++) {
      // The first piece starts at full strength: there is nothing before it to blend with.
      const strength = at === 0 && i < step ? 1 : (fade[i] ?? 0);
      out[at + i] = (out[at + i] ?? 0) + (sound[from + i] ?? 0) * strength;
    }
    last = from;
  }
  return out.slice(0, length);
}
