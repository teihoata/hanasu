/**
 * The voices that come with the app: one pack of recordings for each scene, fetched when the scene is
 * first needed and then kept on the phone. Lines are said through Web Audio, which one tap unlocks
 * for good, and which can put a line together from its sentences without a gap.
 */
import { Capacitor } from '@capacitor/core';
import { NAMES } from '../../content/cast.js';
import packs from '../../content/voices.json';
import { assemble, clipKey, type Pack, readPack, sentences, speaker } from '../../core/voices.js';
import { stretch } from '../../core/stretch.js';
import type { Utterance } from '../../core/types.js';
import { audioContext } from './sound.js';

const files: Record<string, { file: string; bytes: number }> = packs;
const STORE = 'hanasu-voices';
const RATE = 24_000;
const url = (name: string) => `/audio/${files[name]?.file ?? ''}`;
/** Everything that isn't one person's name. */
const places = Object.keys(files).filter((name) => !name.startsWith('names/'));

const opened = new Map<string, Promise<Pack | null>>();

/** In the apps the packs are on the phone already. Over plain http there is no store, only the browser's own cache. */
const store = async () => (Capacitor.isNativePlatform() || !('caches' in window) ? null : caches.open(STORE).catch(() => null));

const whole = (file: ArrayBuffer) => {
  try {
    readPack(file);
    return true;
  } catch {
    return false;
  }
};

async function fetchPack(name: string): Promise<ArrayBuffer> {
  const kept = await store();
  const known = await kept?.match(url(name));
  if (known) {
    const saved = await known.arrayBuffer();
    if (whole(saved)) return saved;
    // Something else was kept under its name, such as a Wi-Fi sign-in page: that would be silence for good.
    await kept?.delete(url(name));
  }
  const res = await fetch(url(name));
  if (!res.ok) throw new Error(`${url(name)}: ${res.status}`);
  const copy = res.clone();
  const file = await res.arrayBuffer();
  // No room to keep it: it still plays now.
  if (whole(file)) await kept?.put(url(name), copy).catch(() => {});
  return file;
}

/** A pack, or null when it can't be had just now. A failure is forgotten, so the next line tries again. */
export function openPack(name: string): Promise<Pack | null> {
  if (!files[name]) return Promise.resolve(null);
  const known = opened.get(name);
  if (known) return known;
  const pack = fetchPack(name)
    .then(readPack)
    .catch(() => {
      opened.delete(name);
      return null;
    });
  opened.set(name, pack);
  // A session goes through several places: the first ones needn't stay in memory.
  const held = [...opened.keys()].filter((key) => key !== 'welcome');
  if (held.length > 8 && held[0]) opened.delete(held[0]);
  return pack;
}

/** Fetches ahead, one at a time and without holding anything up. */
export async function prepare(names: string[]): Promise<void> {
  for (const name of new Set(names)) await openPack(name);
}

// ---------------------------------------------------------------------------------------------
// Everything, for a flight or a phone with no data

export const allBytes = places.reduce((sum, name) => sum + (files[name]?.bytes ?? 0), 0);

export async function keptPacks(): Promise<{ kept: number; all: number }> {
  if (Capacitor.isNativePlatform()) return { kept: places.length, all: places.length };
  const kept = await store();
  const there = new Set((await kept?.keys())?.map((request) => new URL(request.url).pathname));
  return { kept: places.filter((name) => there.has(url(name))).length, all: places.length };
}

/** False when one of them couldn't be fetched or kept. */
export async function keepAll(onKept: () => void): Promise<boolean> {
  const kept = await store();
  if (!kept) return false;
  for (const name of places) {
    try {
      if (!(await kept.match(url(name)))) await kept.add(url(name));
    } catch {
      return false;
    }
    onKept();
  }
  return true;
}

/** Recordings from an older version of the app, which nothing asks for any more. */
export async function forgetOld(): Promise<void> {
  const kept = await store();
  const wanted = new Set(Object.keys(files).map(url));
  for (const request of (await kept?.keys()) ?? []) if (!wanted.has(new URL(request.url).pathname)) await kept?.delete(request);
}

// ---------------------------------------------------------------------------------------------
// Saying a line

const PATIENCE = 6000;
/** Packs she has already waited for once. They aren't waited for again, only used once they are here. */
const slow = new Set<string>();

async function packInTime(name: string): Promise<Pack | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      slow.add(name);
      resolve(null);
    }, slow.has(name) ? 50 : PATIENCE);
  });
  const pack = await Promise.race([openPack(name), late]);
  clearTimeout(timer);
  if (pack) slow.delete(name);
  return pack;
}

let called = '';
/** What she is called, as she wrote it: the recordings have names in katakana. */
export const setCalled = (name: string | undefined) => {
  called = name ?? '';
};
const katakana = (text: string) => text.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/** The recordings that say this line, in order. Null if there are none, or some of it was never recorded. */
export async function find(line: Utterance): Promise<{ jp: string; data: Uint8Array<ArrayBuffer> }[] | null> {
  if (!line.by) return null;
  const { pack: name, who } = speaker(line.by);
  // On a slow connection the scene goes on in the phone's voice, and changes over once the pack is here.
  const pack = await packInTime(name);
  if (!pack) return null;
  const jp = called && line.jp.includes(called) ? line.jp.replaceAll(called, katakana(called)) : line.jp;
  const names = [...new Set(jp.match(/[ァ-ヶー]{2,}/g))].filter((word) => NAMES.includes(word));
  const more = (await Promise.all(names.map((word) => packInTime(`names/${word}`)))).filter((found) => !!found);
  const data = (piece: string) => {
    const key = clipKey({ who, jp: piece });
    return pack.get(key) ?? more.find((extra) => extra.has(key))?.get(key);
  };
  // Sentence by sentence, so a long line is quick to look up.
  const found = sentences(jp).map((part) => assemble(part, (piece) => !!data(piece)));
  if (found.some((part) => !part)) return null;
  return found.flatMap((part) => (part ?? []).flatMap((piece) => ({ jp: piece, data: data(piece) as Uint8Array<ArrayBuffer> })));
}

/** How long people wait before going on, in seconds at natural speed. */
const pause = (jp: string) => (/[。？！…]$/.test(jp) ? 0.32 : jp.endsWith('、') ? 0.16 : 0);

/** Cuts the silence every recording starts and ends with, so the pauses are the ones above. */
function trim(sound: Float32Array): Float32Array {
  const loud = (value: number) => Math.abs(value) > 0.006;
  const start = sound.findIndex(loud);
  if (start < 0) return sound;
  const room = Math.round(RATE * 0.02);
  return sound.subarray(Math.max(0, start - room), Math.min(sound.length, sound.findLastIndex(loud) + room));
}

/** Decoded at one rate everywhere, whatever the phone's own is. */
const decoder = () => new OfflineAudioContext(1, 1, RATE);

/**
 * Says a line from its recordings, and resolves when it has been said or stopped. False, having said
 * nothing, when it isn't recorded or can't be fetched or played: then the phone's own voice says it.
 */
export async function sayRecorded(line: Utterance, rate: number, signal?: AbortSignal): Promise<boolean> {
  const parts = await find(line);
  const audio = audioContext();
  if (!parts?.length || !audio) return false;
  let sounds: Float32Array<ArrayBuffer>[];
  try {
    const decode = decoder();
    sounds = await Promise.all(parts.map(async ({ data }) => stretch(trim((await decode.decodeAudioData(data.slice().buffer)).getChannelData(0)), rate, RATE)));
  } catch {
    return false;
  }
  if (signal?.aborted) return true;
  if (audio.state !== 'running') {
    // Asleep until a tap, after a call or in a page just opened. Give it a moment (headphones can be
    // slow to wake), then let the phone try.
    await Promise.race([audio.resume().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 1500))]);
    if ((audio.state as AudioContextState) !== 'running') return false;
  }
  if (signal?.aborted) return true;
  const began = audio.currentTime;
  await new Promise<void>((resolve) => {
    let at = began + 0.03;
    const sources = sounds.map((sound, i) => {
      const buffer = audio.createBuffer(1, Math.max(1, sound.length), RATE);
      buffer.copyToChannel(sound, 0);
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.destination);
      source.start(at);
      at += buffer.duration + (i + 1 < parts.length ? pause(parts[i]?.jp ?? '') / rate : 0);
      return source;
    });
    const over = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
      resolve();
    };
    const stop = () => {
      sources.forEach((source) => source.stop());
      over();
    };
    // A phone call can freeze the sound in the middle: the scene goes on.
    const timer = setTimeout(stop, (at - audio.currentTime) * 1000 + 1500);
    signal?.addEventListener('abort', stop);
    const last = sources.at(-1);
    if (last) last.onended = over;
  });
  // Running by its own account, yet its clock never moved: nothing came out.
  if (!signal?.aborted && audio.currentTime === began) return false;
  return true;
}
