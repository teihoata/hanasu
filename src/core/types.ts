/**
 * The contracts every part of Hanasu builds against. Content, speech, game and screens are written
 * in parallel, so change these with care: add optional fields freely, but rename or remove one
 * only together with everything that uses it. Types only; the interfaces for things that touch the
 * device (voice, microphone, storage, partner) are in ports.ts.
 */

// ---------------------------------------------------------------------------------------------
// Words on screen

/**
 * Japanese with its readings written in place: `{温|あたた}めますか？`. The base goes before the bar,
 * the kana after it. ruby.ts turns it into plain text, a reading, or pieces for <ruby>.
 */
export type RubyText = string;

/** One thing said aloud. */
export interface Utterance {
  jp: RubyText;
  /** What it means as an English speaker would say it, not word for word. */
  en: string;
  /** A bundled recording, as a path under /audio. Without one, the device's Japanese voice reads it. */
  audio?: string;
  /** Who says it, as `pack/person`: see voices.ts. Without it, the device's own voice reads the line. */
  by?: string;
  /** Hepburn with spaces between words, particles as said (wa, e, o). */
  romaji?: string;
}

/** How formal a line is. Staff speak keigo; the learner mostly answers in polite, friends in casual. */
export type Register = 'casual' | 'polite' | 'keigo';

// ---------------------------------------------------------------------------------------------
// Scenes

export const SCENARIO_IDS = [
  'first-hello',
  'first-thanks',
  'first-yes',
  'first-again',
  'first-this',
  'first-where',
  'first-about',
  'first-chat',
  'konbini',
  'cafe',
  'train-station',
  'directions',
  'restaurant',
  'izakaya',
  'shopping',
  'daily-chat',
  'making-friends',
  'travel',
  'clinic',
  'phone-call',
  'taxi',
  'delivery',
  'post-office',
  'returns',
  'hair-salon',
  'sightseeing',
  'neighbour',
  'workplace',
  'home-visit',
  'lost-property',
  'booking-details',
  'running-late',
] as const;

export type ScenarioId = (typeof SCENARIO_IDS)[number];

/** What the scene list shows. Kept in content/catalog.ts, so it exists before the scene is written. */
export interface ScenarioSummary {
  id: ScenarioId;
  /** Easy to hard: roughly how unpredictable the other person is. 0 is the beginners' chapter. */
  level: 0 | 1 | 2 | 3 | 4;
  title: string;
  titleJp: RubyText;
  /** What you will be able to do afterwards. */
  goal: string;
}

export type ChunkId = string;

/**
 * A ready-made piece of Japanese that drops into many sentences, like 〜でお願いします. Chunks, not
 * single words, are what Hanasu teaches and tracks.
 */
export interface Chunk {
  /** Lower-case romaji with hyphens, the same in every scene: `de-onegaishimasu`. */
  id: ChunkId;
  /** The frame, with 〜 where something slots in. */
  frame: RubyText;
  /** The frame in romaji, spaced as the lines are. Kana alone can't say where the words break. */
  romaji?: string;
  meaning: string;
  /** When to reach for it, and the trap a Duolingo learner falls into, if there is one. */
  usage?: string;
  examples: Utterance[];
}

/** A complete scene: what it teaches, the warm-up drills, and the conversation. */
export interface Scenario {
  id: ScenarioId;
  /** Who you are and what you want, in one or two English sentences. */
  briefing: string;
  partner: { name: RubyText; role: string; register: Register };
  /** Chunks this scene teaches. A chunk is introduced by exactly one scene. */
  introduces: Chunk[];
  /** Chunks from other scenes that come up again here. */
  reviews: ChunkId[];
  drills: SentenceDrill[];
  turns: DialogueTurn[];
  startTurnId: TurnId;
  /** The same place on another day: played after the main run, without hints. */
  twists: ScenarioTwist[];
  /** How things are done here: manners and habits worth knowing. */
  tips?: string[];
  /** Polite or casual: who speaks how in this scene, and what that means for the learner. */
  registerNote?: string;
  /**
   * What changes from one play to the next. Text anywhere in the scene can hold `<name>`, and
   * variation.ts puts today's value there. A scene that has been through it has no slots left.
   */
  slots?: VariationSlot[];
  /** Situations to say a chunk in with nothing to lean on. The daily session draws on these. */
  recalls?: SentenceDrill[];
  /** What the partner does with real answers off the path. Kept in content/surprises/, one file a scene. */
  surprises?: Surprises;
}

/**
 * What a partner can do beyond the script. All of it is optional: surprises.ts has something
 * sensible to say in any scene, and this makes it fit the place. `<slots>` work here too.
 */
export interface Surprises {
  /** Other values she may choose for a slot, that a play never starts with: another drink, another time. */
  also?: Record<string, VariationValue[]>;
  /** The slot that holds her name. Any name in kana will do. */
  name?: string;
  /** Words of theirs she may ask about, and how they explain each one. */
  words?: { about: RubyText[]; line: Utterance }[];
  /** Questions she may put to them. `turns` limits one to where it makes sense. */
  asks?: { about: RubyText[]; line: Utterance; turns?: TurnId[] }[];
  /** How they get her attention when she says nothing. */
  call?: Utterance;
  turns?: Record<TurnId, TurnSurprises>;
}

export interface TurnSurprises {
  /** The question again as one a “yes” can answer, and then a yes is the model answer. */
  help?: Utterance;
  /** An easier way to ask that isn't a yes-or-no: a couple of things to choose from. */
  nudge?: Utterance;
  /** Sensible answers the script doesn't lead to. Without `next` it is still her turn. */
  others?: { said: RubyText[]; line: Utterance; next?: TurnId | null }[];
  /** When she politely says no. Without `next` it is still her turn. */
  refusal?: { line: Utterance; next?: TurnId | null };
  /** She named something else where only one thing was on offer. `<said>` is what she named. */
  otherwise?: Utterance;
  /** What they say to a different choice, in place of “〜, is it?”. `<said>` is what she chose. */
  takes?: Utterance;
  /** The answer needs all of these slots: what to ask when she has only given the others. */
  missing?: Record<string, Utterance>;
  /** Who is talking here, when it isn't the scene's partner. */
  voice?: Register;
}

/** One thing that changes between plays: the drink, the platform, the price. */
export interface VariationSlot {
  id: string;
  /** The first is the one a first play gets. */
  values: VariationValue[];
}

/**
 * `<drink>` becomes the Japanese in Japanese text, the romaji in romaji, and the English everywhere
 * else. `<Drink>` starts the English with a capital, and `<drink:jp>` is Japanese in an English line.
 */
export interface VariationValue {
  jp: RubyText;
  romaji: string;
  en: string;
  /** Facts that change with it, as `<drink.price>`. */
  with?: Record<string, { jp: RubyText; romaji: string; en: string }>;
}

export interface ScenarioTwist {
  id: string;
  /** What is different this time. */
  briefing: string;
  startTurnId: TurnId;
}

// ---------------------------------------------------------------------------------------------
// The conversation

export type TurnId = string;

/** A scene is a graph of turns: the partner speaks, the learner answers, and the answer picks the way. */
export type DialogueTurn = PartnerTurn | LearnerTurn;

export interface PartnerTurn {
  id: TurnId;
  speaker: 'partner';
  line: Utterance;
  /** Other ways to say the same thing. One is picked per run, so the learner can't memorise the sound. */
  variants?: Utterance[];
  /** A slower or simpler version, for when the learner asks them to repeat it. */
  simpler?: Utterance;
  /** Null ends the scene. */
  next: TurnId | null;
}

export interface LearnerTurn {
  id: TurnId;
  speaker: 'learner';
  /** What to get across, in English and never as a sentence to translate: "Say you don't need a bag". */
  intent: string;
  /** Every answer that works, best first. The first is the model answer. */
  accepts: AcceptedResponse[];
  /** Opened one at a time, from a nudge to nearly the answer. */
  hints: Hint[];
  /** After the hints run out the partner helps, and the scene goes on. Nobody gets stuck or fails. */
  rescue: { line: Utterance; next: TurnId | null };
  /**
   * What had to be understood from the partner, like the platform number. An answer without these
   * words didn't catch it, however well it was said, so it doesn't pass as a slip.
   */
  keys?: RubyText[];
  /** Wrong keys for the tiles, so quiet mode needs the ears as well. Filled in by variation.ts. */
  decoys?: RubyText[];
}

export interface AcceptedResponse {
  id: string;
  utterance: Utterance;
  register: Register;
  /** `understood` gets the point across but isn't what people say; `note` then says why. */
  quality: 'natural' | 'understood';
  note?: string;
  chunkIds: ChunkId[];
  next: TurnId | null;
}

export type Hint =
  | { kind: 'idea'; text: string }
  | { kind: 'chunk'; chunkId: ChunkId }
  | { kind: 'first-words'; jp: RubyText };

// ---------------------------------------------------------------------------------------------
// Drills

interface DrillBase {
  id: string;
  /** What this practises. */
  chunkIds: ChunkId[];
  /** The situation, in English. */
  prompt: string;
  target: Utterance;
  /** Why it is put together this way, particles above all. Shown after an attempt. */
  coaching?: string;
  /** Other sentences that are just as right. */
  alternatives?: Utterance[];
}

/** A short drill that gets one chunk ready for the scene. */
export type SentenceDrill =
  /** Hear it, then say it along with the voice. */
  | (DrillBase & { kind: 'shadow' })
  /** Put the pieces in order. `tiles` joined together are the target; `extras` don't belong. */
  | (DrillBase & { kind: 'build'; tiles: RubyText[]; extras: RubyText[] })
  /** Say the frame again with something new in the gap: coffee, then tea, then two teas. */
  | (DrillBase & { kind: 'swap'; frame: RubyText; from: Utterance })
  /** Hear a line and answer it before the timer runs out. `alternatives` also count. */
  | (DrillBase & { kind: 'respond'; cue: Utterance; seconds: number; alternatives: Utterance[] })
  /** Hear a line with no text and pick what the person wants. The target is what was said. */
  | (DrillBase & { kind: 'catch'; choices: string[]; answerIndex: number })
  /** A situation and nothing else: no line to copy, no cue. The nearest a drill gets to real life. */
  | (DrillBase & { kind: 'recall' });

export type DrillKind = SentenceDrill['kind'];

// ---------------------------------------------------------------------------------------------
// Judging an answer

/** How the answer came in. `self` is the learner's own call, after comparing with the recording. */
export type InputMode = 'speech' | 'typing' | 'tiles' | 'self';

/**
 * What a listener would make of it. `close` had the right idea with a slip worth fixing;
 * `unheard` means the microphone caught nothing usable, which never counts against the learner.
 */
export type SpeechOutcome = 'natural' | 'understood' | 'close' | 'missed' | 'unheard';

export interface SpeechEvaluation {
  outcome: SpeechOutcome;
  inputMode: InputMode;
  /** What was heard or typed, as plain text. Empty when unheard. */
  transcript: string;
  /** The accepted answer it came nearest to. */
  matchedResponseId: string | null;
  /** How near, 0 to 1, after spelling differences are evened out (大丈夫 and だいじょうぶ are equal). */
  similarity: number;
  /** The nearest answer piece by piece, to show which part slipped. */
  pieces: EvaluatedPiece[];
  feedback: SpeechFeedback[];
  /** The recogniser's own confidence, 0 to 1, when it gives one. It is not a pronunciation score. */
  confidence?: number;
  /** From the end of the partner's line to the first sound: the number that falls as speaking gets easier. */
  hesitationMs?: number;
}

export interface EvaluatedPiece {
  expected: string;
  /** Null when it was left out. */
  heard: string | null;
  status: 'match' | 'different' | 'missing';
}

export interface SpeechFeedback {
  kind: 'particle' | 'verb-form' | 'word' | 'word-order' | 'politeness' | 'missing' | 'praise';
  /** One short, kind sentence in English. */
  message: string;
}

// ---------------------------------------------------------------------------------------------
// Progress

/** Knowing a chunk by ear, building it, and saying it unprompted are three skills, tracked apart. */
export type PracticeMode = 'listen' | 'form' | 'speak';

/** Milliseconds since 1970, as from Date.now(). */
export type Timestamp = number;

/** A calendar day where the learner is: `2026-12-25`. Shown as 25/12/2026. */
export type LocalDate = string;

/** One chunk in one mode, on its spaced-repetition schedule. */
export interface MasteryStats {
  attempts: number;
  successes: number;
  /** Right answers in a row, without hints. */
  streak: number;
  /** Days until the next review, from `lastPractisedAt`. */
  intervalDays: number;
  /** How fast the interval grows, SM-2 style. Starts at 2.5, never below 1.3. */
  ease: number;
  lastPractisedAt: Timestamp;
  dueAt: Timestamp;
}

/** A mode is absent until it has been practised once. */
export type ChunkMastery = Partial<Record<PracticeMode, MasteryStats>>;

export interface ScenarioProgress {
  plays: number;
  /** 0 not finished, 1 finished, 2 finished without hints, 3 a twist finished without hints. */
  stamps: 0 | 1 | 2 | 3;
  finishedTwistIds: string[];
  lastPlayedAt: Timestamp;
}

export interface PracticeDay {
  date: LocalDate;
  /** Sentences said aloud: the number Hanasu celebrates. */
  sentencesSpoken: number;
  practiceMs: number;
  /** Time to start speaking, added up over the answers that were timed. Absent on days before v2. */
  hesitationMs?: number;
  hesitations?: number;
  /** Daily sessions finished. */
  sessions?: number;
}

export interface UserSettings {
  furigana: 'always' | 'new-words' | 'never';
  romaji: boolean;
  /** 1 is natural speed. */
  speechRate: number;
  /** Where speaking isn't possible: answers are typed or built from tiles. */
  quietMode: boolean;
  /** Chimes and taps, not voices. Absent means on. */
  sounds?: boolean;
  /** The sound of the place behind a conversation. Absent means off. */
  background?: boolean;
  dailyGoalSentences: number;
  /** Which way of talking to show first and coach towards. Absent means polite. */
  focus?: 'polite' | 'casual';
  /** What people call the learner, in kana, for the scenes that ask. */
  name?: string;
  /** The daily reminder, in the phone apps only. Absent until she has been asked. */
  reminder?: { on: boolean; /** 24-hour, "19:00". */ time: string };
  /** Whether to keep a voice diary. Absent until she has been asked. */
  voiceDiary?: boolean;
  /**
   * How much she is shown before she has to say it: see support.ts. Absent means a learner from
   * before there was a choice, who is offered it once.
   */
  support?: SupportLevel;
  /** How quickly help fades, as she chose it: see support.ts. Absent means steady. */
  pace?: Pace;
  /** The scripted partner always works. The AI one needs a connection and a server that offers it. */
  partner: 'scripted' | 'ai';
}

/** `full` shows everything and takes it away as she gets surer, `some` starts from the meaning, `none` shows nothing. */
export type SupportLevel = 'full' | 'some' | 'none';

/** `gentle` was too hard and keeps help longer, `quick` was too easy and fades it sooner. */
export type Pace = 'gentle' | 'steady' | 'quick';

/** 0 the whole answer, 1 the answer with a gap, 2 the English meaning, 3 nothing. */
export type HelpStage = 0 | 1 | 2 | 3;

/** How far one phrase has come: see support.ts. */
export interface PhraseHelp {
  stage: HelpStage;
  /** Times it has come out right at this stage. */
  good: number;
}

/** Everything kept about the learner. It lives on the device, as one document. */
export interface UserProgress {
  /** Raised when the shape changes, with a migration from the one before. */
  schemaVersion: 2;
  createdAt: Timestamp;
  settings: UserSettings;
  scenarios: Partial<Record<ScenarioId, ScenarioProgress>>;
  mastery: Record<ChunkId, ChunkMastery>;
  /** Oldest first, one per day practised. */
  days: PracticeDay[];
  /** When each chunk was first said aloud with no help. */
  unprompted: Record<ChunkId, Timestamp>;
  /** Where the first run said to start. Absent until it has been done or skipped. */
  placement?: {
    at: Timestamp;
    level: 0 | 1 | 2 | 3 | 4;
    /** Where she was before she went back to the basics, to return to. */
    before?: 1 | 2 | 3 | 4;
  };
  /** By chunk, or `scene/turn` for an answer that has none. There once a phrase has been copied. */
  help?: Record<string, PhraseHelp>;
}
