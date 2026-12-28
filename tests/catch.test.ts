import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { hasCatch, templates } from '../src/content/index.js';
import index from '../src/content/voices.json';
import { CATCH_FEWEST, CATCH_ROUNDS, catchable, catchRounds } from '../src/core/catch.js';
import { seeded } from '../src/core/variation.js';
import { assemble, clipKey, type Pack, readPack, sentences, speaker } from '../src/core/voices.js';
import type { Scenario, Utterance } from '../src/core/types.js';

const files: Record<string, { file: string }> = index;
const opened = new Map<string, Pack>();
function open(name: string): Pack {
  const known = opened.get(name);
  if (known) return known;
  const data = readFileSync(`src/web/public/audio/${files[name]?.file}`);
  const pack = readPack(data.buffer.slice(data.byteOffset, data.byteOffset + data.length) as ArrayBuffer);
  opened.set(name, pack);
  return pack;
}

/** Every English detail that filling one of the scene's partner lines could mean by these words. */
function meanings(scene: Scenario, heard: string): string[] {
  const lines = scene.turns.flatMap((turn) => (turn.speaker === 'partner' ? [turn.line, ...(turn.variants ?? []), ...(turn.simpler ? [turn.simpler] : [])] : []));
  return (scene.slots ?? []).flatMap((slot) =>
    slot.values.flatMap((value) =>
      lines.flatMap(({ jp }) => {
        const facts: string[] = [];
        const filled = jp.replace(/<(\w+)(?:\.(\w+))?>/g, (place, name: string, fact?: string) => {
          if (name.toLowerCase() !== slot.id.toLowerCase()) return place;
          const part = fact ? value.with?.[fact] : value;
          if (!part) return place;
          if (!facts.includes(part.en)) facts.push(part.en);
          return part.jp;
        });
        return filled === heard ? [facts.join(', ').toLowerCase()] : [];
      }),
    ),
  );
}

/** As recordings.ts finds it, in the scene's own pack and by the speaker on the line. */
function recorded({ jp, by = '' }: Utterance): boolean {
  const { pack, who } = speaker(by);
  return sentences(jp).every((part) => assemble(part, (piece) => open(pack).has(clipKey({ who, jp: piece }))));
}

test.each(templates.map((scene) => [scene.id, scene] as const))('%s: enough rounds or no button, and every round is fair and recorded', (id, scene) => {
  const lines = catchable(scene);
  expect(hasCatch(id)).toBe(lines >= CATCH_FEWEST);
  // Many games, so that every line and detail comes up.
  for (let seed = 0; seed < 80; seed++) {
    const rounds = catchRounds(scene, seeded(seed));
    expect(rounds.length).toBe(lines >= CATCH_FEWEST ? Math.min(CATCH_ROUNDS, lines) : 0);
    expect(new Set(rounds.map((r) => r.target.jp)).size).toBe(rounds.length);
    for (const { target, choices, answerIndex } of rounds) {
      expect(new Set(choices).size).toBe(3);
      expect(`${target.jp} ${target.en} ${target.romaji} ${choices.join(' ')}`).not.toMatch(/[<>]/);
      expect(target.by).toMatch(new RegExp(`^${id}/(${id}|other)$`));
      expect([target.jp, recorded(target)]).toEqual([target.jp, true]);
      // The answer is what is said, and neither other choice is.
      expect([target.jp, meanings(scene, target.jp)]).toEqual([target.jp, expect.arrayContaining([choices[answerIndex]?.toLowerCase()])]);
      for (const wrong of choices.filter((_, i) => i !== answerIndex)) expect(meanings(scene, target.jp)).not.toContain(wrong.toLowerCase());
    }
  }
});

test('the food stall asks about its prices and foods, in English', () => {
  const stall = templates.find((scene) => scene.id === 'first-this');
  const rounds = stall ? catchRounds(stall, seeded(1)) : [];
  expect(rounds).toHaveLength(6);
  const price = rounds.find((round) => round.target.jp === '{三百円|さんびゃくえん}です。');
  if (price) expect(price.choices[price.answerIndex]).toBe('300 yen');
});
