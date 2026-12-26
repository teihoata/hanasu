/**
 * The voice diary: a few of her recordings, kept on the device, so week one can be played beside
 * today. Nothing here listens to them or marks them. They are apart from UserProgress on purpose, so
 * they can't leave with it by accident.
 */
import { localDate } from './progress.js';
import type { Timestamp, UserProgress, Utterance } from './types.js';

/** A few phrases, said again and again, show more than many said once. */
export const MAX_PHRASES = 5;
export const MAX_TAKE_MS = 15_000;
/** A phrase comes back once it was last said this long ago. */
export const DAYS_BETWEEN = 7;

export interface Take {
  id: string;
  /** Exactly what was said, with its readings. The same words each time, so the two can be compared. */
  line: Utterance;
  at: Timestamp;
  /** The kind of sound file this phone makes. */
  mime: string;
  /** The recording, in base64: what every store and file can hold. */
  audio: string;
}

export interface DiaryStore {
  /** Oldest first. */
  list(): Promise<Take[]>;
  add(take: Take): Promise<void>;
  remove(ids: string[]): Promise<void>;
}

export interface DiaryPhrase {
  line: Utterance;
  first: Take;
  /** Absent until it has been said a second time. */
  latest?: Take;
}

const oldestFirst = (a: Take, b: Take) => a.at - b.at;

/** What is kept, by phrase, in the order they were begun. */
export function phrases(takes: Take[]): DiaryPhrase[] {
  const byLine = new Map<string, Take[]>();
  for (const take of [...takes].sort(oldestFirst)) byLine.set(take.line.jp, [...(byLine.get(take.line.jp) ?? []), take]);
  return [...byLine.values()].flatMap(([first, ...later]) => {
    const latest = later.at(-1);
    return first ? [{ line: first.line, first, ...(latest ? { latest } : {}) }] : [];
  });
}

/** Recordings no longer needed: each phrase keeps its first and its newest. */
export function surplus(takes: Take[]): string[] {
  const kept = new Set(phrases(takes).flatMap(({ first, latest }) => [first.id, latest?.id]));
  return takes.filter((take) => !kept.has(take.id)).map((take) => take.id);
}

const daysApart = (from: Timestamp, to: Timestamp) => Math.round((Date.parse(localDate(to)) - Date.parse(localDate(from))) / 86_400_000);

/**
 * What to record at the end of a visit, or nothing. One a day at most. A phrase from a week ago or
 * more comes first; otherwise a new one, from what she has just said out loud.
 */
export function diaryMoment(takes: Take[], said: Utterance[], now: Timestamp): { line: Utterance; before?: DiaryPhrase } | null {
  if (takes.some((take) => localDate(take.at) === localDate(now))) return null;
  const known = phrases(takes);
  const lastAt = ({ first, latest }: DiaryPhrase) => (latest ?? first).at;
  const [back] = known.filter((phrase) => daysApart(lastAt(phrase), now) >= DAYS_BETWEEN).sort((a, b) => lastAt(a) - lastAt(b));
  if (back) return { line: back.line, before: back };
  if (known.length >= MAX_PHRASES) return null;
  // The longest: there is more of her voice in it.
  const [line] = said.filter(({ jp }) => !known.some((phrase) => phrase.line.jp === jp)).sort((a, b) => b.jp.length - a.jp.length);
  return line ? { line } : null;
}

/** Bytes kept. */
export const spaceUsed = (takes: Take[]) => takes.reduce((sum, take) => sum + take.audio.length, 0);

export const showSpace = (bytes: number) => (bytes < 1_000_000 ? `${bytes ? Math.max(1, Math.round(bytes / 1000)) : 0} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);

// ---------------------------------------------------------------------------------------------
// In a saved copy, only when she chooses

/**
 * A copy with her recordings, a piece at a time: joined, it is the file. The apps write one piece
 * after another, so the whole of it never has to cross into the phone's own code at once.
 */
export function copyParts(progress: UserProgress, takes: Take[]): string[] {
  const head = `${JSON.stringify(progress).slice(0, -1)},"recordings":[`;
  return [head, ...takes.map((take, i) => `${i ? ',' : ''}${JSON.stringify(take)}`), ']}'];
}

export const exportWithDiary = (progress: UserProgress, takes: Take[]) => copyParts(progress, takes).join('');

export function isTake(value: unknown): value is Take {
  if (typeof value !== 'object' || value === null) return false;
  const { id, line, at, mime, audio } = value as Partial<Record<keyof Take, unknown>>;
  return (
    typeof id === 'string' &&
    // It names a file on phones.
    /^[\w-]+$/.test(id) &&
    typeof at === 'number' &&
    Number.isFinite(at) &&
    typeof mime === 'string' &&
    mime.startsWith('audio/') &&
    typeof audio === 'string' &&
    /^[A-Za-z0-9+/]+=*$/.test(audio) &&
    typeof line === 'object' &&
    line !== null &&
    typeof (line as Partial<Utterance>).jp === 'string' &&
    typeof (line as Partial<Utterance>).en === 'string'
  );
}

/** The recordings in a saved copy. None is usual. */
export function takesIn(text: string): Take[] {
  const { recordings } = JSON.parse(text) as { recordings?: unknown };
  return Array.isArray(recordings) ? recordings.filter(isTake) : [];
}
