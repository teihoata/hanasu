/** Short ways to write a scene, so the file reads like a script. */
import type {
  AcceptedResponse,
  Chunk,
  ChunkId,
  Hint,
  LearnerTurn,
  PartnerTurn,
  Register,
  SentenceDrill,
  TurnId,
  Utterance,
  VariationSlot,
  VariationValue,
} from '../core/types.js';
import { kanaToRomaji } from '../core/romaji.js';
import { rubyToReading } from '../core/ruby.js';

/** A line: Japanese with furigana, its romaji, and what an English speaker would say. */
export const u = (jp: string, romaji: string, en: string): Utterance => ({ jp, romaji, en });

export const chunk = (id: ChunkId, frame: string, romaji: string, meaning: string, usage: string, examples: Utterance[]): Chunk => ({
  id,
  frame,
  romaji,
  meaning,
  usage,
  examples,
});

export function partner(
  id: TurnId,
  line: Utterance,
  next: TurnId | null,
  extra: { variants?: Utterance[]; simpler?: Utterance } = {},
): PartnerTurn {
  return { id, speaker: 'partner', line, next, ...extra };
}

export function learner(
  id: TurnId,
  intent: string,
  accepts: AcceptedResponse[],
  /** No chunk when none of the scene's would help here. */
  hints: [idea: string, chunkId: ChunkId | null, firstWords: string],
  rescue: LearnerTurn['rescue'],
  extra: { keys?: string[] } = {},
): LearnerTurn {
  const [idea, chunkId, jp] = hints;
  const opened: Hint[] = [
    { kind: 'idea', text: idea },
    ...(chunkId ? [{ kind: 'chunk', chunkId } as const] : []),
    { kind: 'first-words', jp },
  ];
  return { id, speaker: 'learner', intent, accepts, hints: opened, rescue, ...extra };
}

/** An answer that sounds natural. */
export const ok = (
  id: string,
  utterance: Utterance,
  next: TurnId | null,
  chunkIds: ChunkId[] = [],
  register: Register = 'polite',
): AcceptedResponse => ({ id, utterance, register, quality: 'natural', chunkIds, next });

/** Several natural ways to say one thing, all leading the same way. The first is the model. */
export const oks = (id: string, next: TurnId | null, chunkIds: ChunkId[], ...utterances: Utterance[]): AcceptedResponse[] =>
  utterances.map((utterance, i) => ok(i ? `${id}-${i + 1}` : id, utterance, next, chunkIds));

/** An answer that gets through, with what people say instead. */
export const meh = (
  id: string,
  utterance: Utterance,
  next: TurnId | null,
  note: string,
  chunkIds: ChunkId[] = [],
  register: Register = 'polite',
): AcceptedResponse => ({ id, utterance, register, quality: 'understood', note, chunkIds, next });

export const rescue = (line: Utterance, next: TurnId | null): LearnerTurn['rescue'] => ({ line, next });

export const listenFor = (
  id: string,
  chunkIds: ChunkId[],
  prompt: string,
  target: Utterance,
  choices: string[],
  answerIndex: number,
): SentenceDrill => ({ id, kind: 'catch', chunkIds, prompt, target, choices, answerIndex });

export const shadow = (id: string, chunkIds: ChunkId[], prompt: string, target: Utterance): SentenceDrill => ({
  id,
  kind: 'shadow',
  chunkIds,
  prompt,
  target,
});

/** `coaching` says why the particles go where they do, shown after an attempt. */
export const build = (
  id: string,
  chunkIds: ChunkId[],
  prompt: string,
  target: Utterance,
  tiles: string[],
  extras: string[],
  coaching: string,
  alternatives: Utterance[] = [],
): SentenceDrill => ({ id, kind: 'build', chunkIds, prompt, target, tiles, extras, coaching, alternatives });

export const swap = (
  id: string,
  chunkIds: ChunkId[],
  prompt: string,
  frame: string,
  from: Utterance,
  target: Utterance,
  alternatives: Utterance[] = [],
): SentenceDrill => ({ id, kind: 'swap', chunkIds, prompt, frame, from, target, alternatives });

export const respond = (
  id: string,
  chunkIds: ChunkId[],
  prompt: string,
  cue: Utterance,
  target: Utterance,
  alternatives: Utterance[] = [],
  seconds = 5,
): SentenceDrill => ({ id, kind: 'respond', chunkIds, prompt, cue, target, alternatives, seconds });

/** A situation, and nothing to lean on. */
export const recall = (id: string, chunkIds: ChunkId[], prompt: string, target: Utterance, alternatives: Utterance[] = []): SentenceDrill => ({
  id: `recall-${id}`,
  kind: 'recall',
  chunkIds,
  prompt,
  target,
  alternatives,
});

/** One thing that changes between plays. The first value is the first play's. */
export const slot = (id: string, ...values: VariationValue[]): VariationSlot => ({ id, values });

export const v = (jp: string, romaji: string, en: string, facts?: VariationValue['with']): VariationValue => ({
  jp,
  romaji,
  en,
  ...(facts ? { with: facts } : {}),
});

/** English only: part of an instruction, or the turn a scene goes to next. */
export const en = (text: string): VariationValue => v(text, text, text);

/** Which way the scene goes this time. */
export const way = (id: string, ...turns: TurnId[]): VariationSlot => slot(id, ...turns.map(en));

/** How to pay, the same at every till. */
export const payment = slot(
  'pay',
  v('カード', 'kaado', 'by card'),
  v('{現金|げんきん}', 'genkin', 'in cash'),
  v('スイカ', 'suika', 'with Suica'),
  v('ペイペイ', 'peipei', 'with PayPay'),
);

// ---------------------------------------------------------------------------------------------
// Off the path: see content/surprises/

/** Answers that make sense, and what they say to them. Without `next` it is still her turn. */
export const other = (said: string[], line: Utterance, next?: TurnId | null) => ({ said, line, ...(next === undefined ? {} : { next }) });

/** What she asks about, in any of these words, and what they tell her. */
export const about = (words: string[], line: Utterance, ...turns: TurnId[]) => ({ about: words, line, ...(turns.length ? { turns } : {}) });

/** Other ways to pay. */
export const morePay: VariationValue[] = [
  v('クレジットカード', 'kurejitto kaado', 'by credit card'),
  v('パスモ', 'pasumo', 'with Pasmo'),
  v('カード', 'kaado', 'by card'),
  v('{現金|げんきん}', 'genkin', 'in cash'),
  v('スイカ', 'suika', 'with Suica'),
  v('ペイペイ', 'peipei', 'with PayPay'),
];

export const cardOrCash = u('カードですか、{現金|げんきん}ですか？', 'kaado desu ka, genkin desu ka', 'By card, or in cash?');

const HOURS: [string, string, string, string][] = [
  ['{一時|いちじ}', 'ichiji', 'one', 'half past one'], ['{二時|にじ}', 'niji', 'two', 'half past two'], ['{三時|さんじ}', 'sanji', 'three', 'half past three'], ['{四時|よじ}', 'yoji', 'four', 'half past four'],
  ['{五時|ごじ}', 'goji', 'five', 'half past five'], ['{六時|ろくじ}', 'rokuji', 'six', 'half past six'], ['{七時|しちじ}', 'shichiji', 'seven', 'half past seven'], ['{八時|はちじ}', 'hachiji', 'eight', 'half past eight'],
  ['{九時|くじ}', 'kuji', 'nine', 'half past nine'], ['{十時|じゅうじ}', 'juuji', 'ten', 'half past ten'], ['{十一時|じゅういちじ}', 'juuichiji', 'eleven', 'half past eleven'], ['{十二時|じゅうにじ}', 'juuniji', 'twelve', 'half past twelve'],
];

/** Every hour and half hour. */
export const clock: VariationValue[] = HOURS.flatMap(([jp, romaji, hour, half]) => [
  v(jp, romaji, hour),
  v(jp.replace('|', '半|').replace('}', 'はん}'), `${romaji} han`, half),
]);

export const weekdays: VariationValue[] = [
  v('{月曜日|げつようび}', 'getsuyoubi', 'Monday'), v('{火曜日|かようび}', 'kayoubi', 'Tuesday'), v('{水曜日|すいようび}', 'suiyoubi', 'Wednesday'), v('{木曜日|もくようび}', 'mokuyoubi', 'Thursday'),
  v('{金曜日|きんようび}', 'kinyoubi', 'Friday'), v('{土曜日|どようび}', 'doyoubi', 'Saturday'), v('{日曜日|にちようび}', 'nichiyoubi', 'Sunday'),
];

const DATES = [
  '{一日|ついたち}', '{二日|ふつか}', '{三日|みっか}', '{四日|よっか}', '{五日|いつか}', '{六日|むいか}', '{七日|なのか}', '{八日|ようか}', '{九日|ここのか}', '{十日|とおか}',
  '{十一日|じゅういちにち}', '{十二日|じゅうににち}', '{十三日|じゅうさんにち}', '{十四日|じゅうよっか}', '{十五日|じゅうごにち}', '{十六日|じゅうろくにち}', '{十七日|じゅうしちにち}', '{十八日|じゅうはちにち}', '{十九日|じゅうくにち}', '{二十日|はつか}',
  '{二十一日|にじゅういちにち}', '{二十二日|にじゅうににち}', '{二十三日|にじゅうさんにち}', '{二十四日|にじゅうよっか}', '{二十五日|にじゅうごにち}', '{二十六日|にじゅうろくにち}', '{二十七日|にじゅうしちにち}', '{二十八日|にじゅうはちにち}', '{二十九日|にじゅうくにち}', '{三十日|さんじゅうにち}', '{三十一日|さんじゅういちにち}',
];

/** The 1st to the 31st. */
export const dates: VariationValue[] = DATES.map((jp, i) => {
  const n = i + 1;
  const ending = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th';
  return v(jp, kanaToRomaji(rubyToReading(jp)), `the ${n}${ending}`);
});
