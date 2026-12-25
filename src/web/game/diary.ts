/**
 * Where the voice diary is kept, and how it is played. In the apps each recording is a file outside
 * the phone's cloud backup; on the web it is in IndexedDB. Neither ever goes to a server.
 */
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { useSyncExternalStore } from 'react';
import { isTake, surplus, type DiaryStore, type Take } from '../../core/diary.js';
import type { Utterance } from '../../core/types.js';
import { hush } from './voice.js';

// ---------------------------------------------------------------------------------------------
// On the web

const TAKES = 'takes';

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('hanasu.voice-diary', 1);
    open.onupgradeneeded = () => open.result.createObjectStore(TAKES, { keyPath: 'id' });
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error ?? new Error('No storage'));
  });
}

async function inDatabase<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T> | undefined): Promise<T | undefined> {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const change = db.transaction(TAKES, mode);
      const request = work(change.objectStore(TAKES));
      // Not before it is really on the disk.
      change.oncomplete = () => resolve(request?.result);
      change.onabort = change.onerror = () => reject(change.error ?? new Error('Not saved'));
    });
  } finally {
    db.close();
  }
}

const webStore: DiaryStore = {
  list: async () => ((await inDatabase<Take[]>('readonly', (store) => store.getAll())) ?? []).sort((a, b) => a.at - b.at),
  add: async (take) => {
    await inDatabase('readwrite', (store) => store.put(take));
  },
  remove: async (ids) => {
    await inDatabase('readwrite', (store) => ids.map((id) => store.delete(id)).at(-1));
  },
};

// ---------------------------------------------------------------------------------------------
// In the apps

// On iPhones this folder is left out of iCloud. On Android res/xml/backup_rules.xml does the same.
const directory = Capacitor.getPlatform() === 'ios' ? Directory.LibraryNoCloud : Directory.Data;
const FOLDER = 'voice-diary';
const file = (id: string) => ({ path: `${FOLDER}/${id}.json`, directory });

const nativeStore: DiaryStore = {
  async list() {
    // Not there until the first recording.
    const { files } = await Filesystem.readdir({ path: FOLDER, directory }).catch(() => ({ files: [] }));
    const takes = await Promise.all(
      files.map(async ({ name }) => {
        try {
          const { data } = await Filesystem.readFile({ path: `${FOLDER}/${name}`, directory, encoding: Encoding.UTF8 });
          return JSON.parse(data as string) as unknown;
        } catch {
          return null;
        }
      }),
    );
    return takes.filter(isTake).sort((a, b) => a.at - b.at);
  },
  async add(take) {
    await Filesystem.writeFile({ ...file(take.id), data: JSON.stringify(take), encoding: Encoding.UTF8, recursive: true });
  },
  async remove(ids) {
    for (const id of ids) await Filesystem.deleteFile(file(id));
  },
};

const store = Capacitor.isNativePlatform() ? nativeStore : webStore;

// ---------------------------------------------------------------------------------------------
// What the screens see

let kept: Take[] | undefined;
const watchers = new Set<() => void>();

async function refresh(): Promise<void> {
  kept = await store.list().catch(() => []);
  watchers.forEach((tell) => tell());
}

function watch(changed: () => void) {
  watchers.add(changed);
  if (!kept) void refresh();
  return () => void watchers.delete(changed);
}

/** Every recording kept, oldest first. Undefined while it is still looking. */
export const useTakes = () => useSyncExternalStore(watch, () => kept);

const toBase64 = (sound: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',').pop() ?? '');
    reader.onerror = () => reject(reader.error ?? new Error('Unreadable'));
    reader.readAsDataURL(sound);
  });

/** Keeps a recording. The new one is safe before any older one goes. Throws if it can't be saved. */
export async function keepTake(line: Utterance, sound: Blob, at = Date.now()): Promise<void> {
  const { jp, en, romaji, by } = line;
  await store.add({ id: String(at), line: { jp, en, ...(romaji ? { romaji } : {}), ...(by ? { by } : {}) }, at, mime: sound.type || 'audio/mp4', audio: await toBase64(sound) });
  await tidy();
}

async function tidy() {
  const extra = surplus(await store.list());
  if (extra.length) await store.remove(extra);
  await refresh();
}

export async function removeTakes(ids: string[]): Promise<void> {
  stopTakes();
  try {
    await store.remove(ids);
  } finally {
    await refresh();
  }
}

/** Recordings from a saved copy join the ones here: restoring never deletes her voice. */
export async function restoreTakes(takes: Take[]): Promise<void> {
  const here = new Set((await store.list()).map((take) => take.id));
  for (const take of takes) if (!here.has(take.id)) await store.add(take);
  await tidy();
}

// ---------------------------------------------------------------------------------------------
// Playing

let stop: (() => void) | null = null;

export const stopTakes = () => stop?.();

/** Stopped by her, or by another starting; or in a kind of file this phone can't play. */
export type Played = 'whole' | 'stopped' | 'failed';

export function playTake({ mime, audio }: Pick<Take, 'mime' | 'audio'>): Promise<Played> {
  return playSound(new Blob([Uint8Array.from(atob(audio), (char) => char.charCodeAt(0))], { type: mime }));
}

export function playSound(sound: Blob): Promise<Played> {
  hush();
  stopTakes();
  const url = URL.createObjectURL(sound);
  const player = new Audio(url);
  return new Promise((resolve) => {
    const finish = (how: Played) => {
      player.onended = player.onerror = null;
      player.pause();
      URL.revokeObjectURL(url);
      if (stop === halt) stop = null;
      resolve(how);
    };
    const halt = () => finish('stopped');
    stop = halt;
    player.onended = () => finish('whole');
    player.onerror = () => finish('failed');
    player.play().catch(() => finish('failed'));
  });
}
