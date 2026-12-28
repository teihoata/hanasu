/**
 * What the recogniser inside the Android app is measured on: the app's own recordings of the model
 * answers, each with what the judge would ask of it, and each also put to another question in the
 * same scene, where it must not pass.
 */
import { readdirSync, readFileSync } from 'node:fs';
import packs from '../../src/content/voices.json' with { type: 'json' };
import { drillAnswers } from '../../src/core/drills.js';
import type { Answerable } from '../../src/core/judge.js';
import { rubyToReading } from '../../src/core/ruby.js';
import type { Scenario, Utterance } from '../../src/core/types.js';
import { vary } from '../../src/core/variation.js';
import { assemble, castScene, clipKey, readPack, sentences, speaker } from '../../src/core/voices.js';

export interface Case {
  /** Also the name of its sound file. */
  id: string;
  /** The learner's voice, or one of the partners'. */
  voice: 'you' | 'partner';
  line: Utterance;
  turn: Answerable;
  /** Another question from the same scene: saying this line to it is a wrong answer. */
  wrong: Answerable;
  /** The recordings that say it, in order. */
  parts: Uint8Array[];
}

const files: Record<string, { file: string }> = packs;

async function scenes(): Promise<Scenario[]> {
  const names = readdirSync('src/content/scenarios').sort();
  return Promise.all(names.map(async (file) => castScene(vary(((await import(`../../src/content/scenarios/${file}`)) as { default: Scenario }).default, 0))));
}

function recordings(line: Utterance): Uint8Array[] | null {
  if (!line.by) return null;
  const { pack: name, who } = speaker(line.by);
  const entry = files[name];
  if (!entry) return null;
  const { buffer, byteOffset, length } = readFileSync(`src/web/public/audio/${entry.file}`);
  const pack = readPack(buffer.slice(byteOffset, byteOffset + length) as ArrayBuffer);
  const data = (jp: string) => pack.get(clipKey({ who, jp }));
  const found = sentences(line.jp).map((part) => assemble(part, (piece) => !!data(piece)));
  if (found.some((part) => !part)) return null;
  return found.flatMap((part) => (part ?? []).map((piece) => data(piece) as Uint8Array));
}

/** `count` items spread evenly through the list. */
const spread = <T>(items: T[], count: number) => items.filter((_, i) => Math.floor((i * count) / items.length) !== Math.floor(((i - 1) * count) / items.length));

export async function cases(learner = 200, partner = 60): Promise<Case[]> {
  const all: Omit<Case, 'id'>[] = [];
  for (const scene of await scenes()) {
    const asked: { line: Utterance; turn: Answerable }[] = [];
    for (const turn of scene.turns) {
      const model = turn.speaker === 'learner' ? turn.accepts[0] : undefined;
      if (turn.speaker === 'learner' && model) asked.push({ line: model.utterance, turn });
    }
    for (const drill of [...scene.drills, ...(scene.recalls ?? [])]) {
      if (drill.kind !== 'catch') asked.push({ line: drill.target, turn: { accepts: drillAnswers(drill) } });
    }
    const readings = (turn: Answerable) => turn.accepts.map((answer) => rubyToReading(answer.utterance.jp).replace(/[\s\p{P}]/gu, ''));
    const lines = [...new Map(asked.map((item) => [item.line.jp, item])).values()];
    lines.forEach((item, i) => {
      const own = readings(item.turn)[0] ?? '';
      // The next question along that this isn't also an answer to.
      const other = [...lines.slice(i + 1), ...lines.slice(0, i)].find((next) => !readings(next.turn).includes(own));
      const parts = recordings(item.line);
      if (other && parts) all.push({ voice: 'you', line: item.line, turn: item.turn, wrong: other.turn, parts });
    });
    for (const turn of scene.turns) {
      if (turn.speaker !== 'partner') continue;
      const line = turn.line;
      const parts = recordings(line);
      const accepts = [{ id: 'line', utterance: line, register: 'polite' as const, quality: 'natural' as const, chunkIds: [], next: null }];
      const other = lines[all.length % Math.max(1, lines.length)];
      if (parts && other) all.push({ voice: 'partner', line, turn: { accepts }, wrong: other.turn, parts });
    }
  }
  const of = (voice: Case['voice'], count: number) => spread(all.filter((item) => item.voice === voice), count);
  return [...of('you', learner), ...of('partner', partner)].map((item, i) => ({ id: String(i).padStart(3, '0'), ...item }));
}
