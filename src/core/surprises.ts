/**
 * What the partner makes of an answer, on the path or off it. The judge says how near it came to an
 * expected answer; this decides what a person across the counter would do about it. She may ask them
 * to say it again, ask what a word means, choose something else, change her mind, say no, ask
 * something back, or say nothing at all.
 *
 * No AI: patterns, the values a scene knows, and lines written for each scene in content/surprises/.
 * When nothing fits, they say so and ask in an easier way. They never act as if they had understood.
 */
import { judge, type JudgeOptions, similarity } from './judge.js';
import { buildLexicon, isRomaji, type Lexicon, normalize } from './normalize.js';
import type { HeardSpeech } from './ports.js';
import { kanaToRomaji } from './romaji.js';
import { rubyPieces, rubyToPlain, rubyToReading } from './ruby.js';
import type {
  AcceptedResponse,
  LearnerTurn,
  PartnerTurn,
  Register,
  Scenario,
  SpeechEvaluation,
  TurnId,
  TurnSurprises,
  Utterance,
  VariationValue,
} from './types.js';
import { fillAll, type Picks, withPicks } from './variation.js';

/** A scene being played, and what it was made from, so that her choices can change the rest of it. */
export interface Play {
  template: Scenario;
  picks: Picks;
  scene: Scenario;
}

export type ReplyKind =
  /** An expected answer, or a small slip in one. */
  | 'answer'
  /** Something else that works just as well. */
  | 'choice'
  | 'changed'
  | 'refusal'
  /** They were understood wrongly, and put it right. */
  | 'correction'
  | 'again'
  | 'slower'
  | 'word'
  | 'stuck'
  | 'question'
  | 'language'
  | 'wait'
  | 'social'
  | 'silence'
  /** Half of what they need: the day but not the time. */
  | 'partial'
  | 'unplaced';

/** They put the answer to her. After “is that all right?” 大丈夫です is a yes; after “how about…?” it is a no. */
export type Offer = boolean | 'all-right';

export interface Reply {
  kind: ReplyKind;
  evaluation: SpeechEvaluation;
  /** What the partner says to it, before anything the next turn has them say. */
  line: Utterance | null;
  /** Say it slowly. */
  slow?: boolean;
  /** Where the scene goes. Absent while it is still her turn. */
  next?: TurnId | null;
  /** What her choice changed. The rest of the scene is to be played with these. */
  picks?: Picks;
  /** They offered the answer as a question, so a plain yes will do now. */
  helped?: Offer;
  /** Slots she has settled on this turn, while they ask for the rest. */
  given?: string[];
}

/** What has happened so far, as far as it matters to the next reply. */
export interface Memory {
  /** The partner's last turn. */
  asker?: PartnerTurn;
  /** How often this turn has already gone nowhere, silence included. */
  tries?: number;
  helped?: Offer;
  given?: string[];
  /** Answers already given, oldest first. */
  history?: { turnId: TurnId; responseId: string }[];
}

// ---------------------------------------------------------------------------------------------
// Things partners say anywhere

const u = (jp: string, romaji: string, en: string): Utterance => ({ jp, romaji, en });

type Stock = 'again' | 'slower' | 'easy' | 'easier' | 'sorry' | 'sorryAgain' | 'call' | 'noRush' | 'change' | 'then' | 'wait' | 'language' | 'thanks' | 'prompt' | 'no';

const STOCK: Record<Register, Record<Stock, Utterance>> = {
  keigo: {
    again: u('はい、{失礼|しつれい}いたしました。', 'hai, shitsurei itashimashita', 'Yes, excuse me.'),
    slower: u('{失礼|しつれい}いたしました。ゆっくり{申|もう}し{上|あ}げますね。', 'shitsurei itashimashita. yukkuri moushiagemasu ne', "Excuse me. I'll say it slowly."),
    easy: u('{大丈夫|だいじょうぶ}ですよ。', 'daijoubu desu yo', "That's all right."),
    easier: u('では、', 'dewa', 'Well then,'),
    sorry: u('{申|もう}し{訳|わけ}ございません、もう{一度|いちど}よろしいですか？', 'moushiwake gozaimasen, mou ichido yoroshii desu ka', "I'm so sorry, could you say that again?"),
    sorryAgain: u('{何度|なんど}もすみません。', 'nando mo sumimasen', 'Sorry to keep asking.'),
    call: u('お{客様|きゃくさま}？', 'okyakusama', 'Excuse me?'),
    noRush: u('ごゆっくりで{大丈夫|だいじょうぶ}ですよ。', 'go yukkuri de daijoubu desu yo', 'Take your time.'),
    change: u('あ、かしこまりました。', 'a, kashikomarimashita', 'Oh, certainly.'),
    then: u('かしこまりました。では、', 'kashikomarimashita. dewa', 'Certainly. Then,'),
    wait: u('はい、ごゆっくりどうぞ。', 'hai, go yukkuri douzo', 'Of course, take your time.'),
    language: u('{大丈夫|だいじょうぶ}ですよ。ゆっくり{話|はな}しますね。', 'daijoubu desu yo. yukkuri hanashimasu ne', "That's all right. I'll speak slowly."),
    thanks: u('こちらこそ、ありがとうございます。', 'kochira koso, arigatou gozaimasu', 'Thank you, too.'),
    prompt: u('{何|なに}かお{手伝|てつだ}いしましょうか？', 'nani ka otetsudai shimashou ka', 'Can I help you with something?'),
    no: u('いえ、', 'ie', 'No,'),
  },
  polite: {
    again: u('あ、はい。', 'a, hai', 'Oh, sure.'),
    slower: u('あ、ごめんなさい。ゆっくり{言|い}いますね。', 'a, gomen nasai. yukkuri iimasu ne', "Oh, sorry. I'll say it slowly."),
    easy: u('{大丈夫|だいじょうぶ}ですよ。', 'daijoubu desu yo', "That's all right."),
    easier: u('じゃあ、', 'jaa', 'Well,'),
    sorry: u('ごめんなさい、もう{一度|いちど}いいですか？', 'gomen nasai, mou ichido ii desu ka', 'Sorry, one more time?'),
    sorryAgain: u('{何度|なんど}もすみません。', 'nando mo sumimasen', 'Sorry to keep asking.'),
    call: u('{大丈夫|だいじょうぶ}ですか？', 'daijoubu desu ka', 'Are you all right?'),
    noRush: u('ゆっくりで{大丈夫|だいじょうぶ}ですよ。', 'yukkuri de daijoubu desu yo', 'Take your time.'),
    change: u('あ、わかりました。', 'a, wakarimashita', 'Oh, all right.'),
    then: u('わかりました。じゃあ、', 'wakarimashita. jaa', 'All right. Then,'),
    wait: u('はい、ゆっくりどうぞ。', 'hai, yukkuri douzo', 'Sure, take your time.'),
    language: u('{大丈夫|だいじょうぶ}ですよ。ゆっくり{話|はな}しますね。', 'daijoubu desu yo. yukkuri hanashimasu ne', "That's all right. I'll speak slowly."),
    thanks: u('いえいえ、こちらこそ。', 'ieie, kochira koso', 'Not at all, thank you.'),
    prompt: u('{何|なん}でしょう？', 'nan deshou', 'What is it?'),
    no: u('いえ、', 'ie', 'No,'),
  },
  casual: {
    again: u('あ、ごめん。', 'a, gomen', 'Oh, sorry.'),
    slower: u('ごめん、ゆっくり{言|い}うね。', 'gomen, yukkuri iu ne', "Sorry, I'll say it slowly."),
    easy: u('{大丈夫|だいじょうぶ}だよ。', 'daijoubu da yo', "That's OK."),
    easier: u('じゃあ、', 'jaa', 'Well,'),
    sorry: u('ごめん、もう{一回|いっかい}いい？', 'gomen, mou ikkai ii', 'Sorry, one more time?'),
    sorryAgain: u('{何回|なんかい}もごめんね。', 'nankai mo gomen ne', 'Sorry to keep asking.'),
    call: u('{大丈夫|だいじょうぶ}？', 'daijoubu', 'You OK?'),
    noRush: u('ゆっくりでいいよ。', 'yukkuri de ii yo', 'Take your time.'),
    change: u('あ、オッケー。', 'a, okkee', 'Oh, OK.'),
    then: u('そっか。じゃあ、', 'sokka. jaa', 'I see. Then,'),
    wait: u('うん、ゆっくりでいいよ。', 'un, yukkuri de ii yo', 'Sure, take your time.'),
    language: u('{大丈夫|だいじょうぶ}、ゆっくり{話|はな}すね。', 'daijoubu, yukkuri hanasu ne', "It's OK, I'll talk slowly."),
    thanks: u('ううん、こちらこそ。', 'uun, kochira koso', 'No, thank you.'),
    prompt: u('なに？', 'nani', 'What is it?'),
    no: u('ううん、', 'uun', 'No,'),
  },
};

/** What anyone who talks like this may say, for the voices to have it ready. */
export const stockLines = (register: Register): Utterance[] => [...Object.values(STOCK[register]), ...GREETINGS];

/** The ways a choice of hers is said back, for the voices. `several`: two choices in one answer. `ordering`: asked back as a question. */
export const echoes = (register: Register, values: VariationValue[], { several, ordering }: { several: boolean; ordering: boolean }): string[] =>
  values.flatMap((value) => [echoOf(value, register).jp, ...(several ? [`${value.jp}、`] : []), ...(ordering && value.jp !== '<me>' ? [offerOf(value).jp] : [])]).concat('あ、', '{大丈夫|だいじょうぶ}です。', 'はい、{大丈夫|だいじょうぶ}です。');

const echoOf = (value: VariationValue, register: Register): Utterance => {
  const capital = value.en.charAt(0).toUpperCase() + value.en.slice(1);
  return register === 'casual' ? u(`${value.jp}ね。`, `${value.romaji} ne`, `${capital}, got it.`) : u(`${value.jp}ですね。`, `${value.romaji} desu ne`, `${capital}, then.`);
};
const offerOf = (said: VariationValue): Utterance =>
  fillAll(u('はい、{大丈夫|だいじょうぶ}です。<said>になさいますか？', 'hai, daijoubu desu. <said> ni nasaimasu ka', 'Yes, that is fine. Would you like <said>?'), { said });

const GREETINGS = [
  u('おはようございます。', 'ohayou gozaimasu', 'Good morning.'),
  u('こんばんは。', 'konbanwa', 'Good evening.'),
  u('こんにちは。', 'konnichiwa', 'Hello.'),
];

/** Two things said in one breath. */
function join(...lines: (Utterance | null | undefined)[]): Utterance {
  const all = lines.filter((line): line is Utterance => !!line);
  const en = all.reduce((text, line) => (text.endsWith(',') ? `${text} ${/^(I\b|[A-Z][a-z]+ is)/.test(line.en) ? line.en : line.en.charAt(0).toLowerCase() + line.en.slice(1)}` : text ? `${text} ${line.en}` : line.en), '');
  return {
    jp: all.reduce((text, line) => text + (/[？！]$/.test(text) ? ' ' : '') + line.jp, ''),
    romaji: all.map((line) => (line.romaji ?? '').replace(/[.,]$/, '')).join('. '),
    en,
  };
}

// ---------------------------------------------------------------------------------------------
// Things she may say anywhere, as bare hiragana

/** Kanji these patterns need that the scenes may not have. */
const SPELLINGS = [
  '{一度|いちど}', '{一回|いっかい}', '{何度|なんど}', '{好|す}き', '{嫌|きら}い', '{使|つか}う', '{番|ばん}', '{前|まえ}', '{二日|ふつか}', '{三日|みっか}', '{四日|よっか}', '{五日|いつか}', '{苦手|にがて}',
  '{分か|わか}る', '{分から|わから}ない', '{言|い}う', '{言葉|ことば}', '{意味|いみ}', '{聞|き}く', '{取|と}る', '{遅|おそ}い', '{早|はや}い', '{速|はや}い', '{速|はや}すぎる', '{話|はな}す',
  '{知|し}る', '{英語|えいご}', '{日本語|にほんご}', '{待|ま}つ', '{少々|しょうしょう}', '{少|すこ}し', '{結構|けっこう}', '{遠慮|えんりょ}', '{今度|こんど}', '{今日|きょう}', '{今|いま}',
  '{考|かんが}える', '{違|ちが}う', '{要|い}る', '{他|ほか}', '{難|むずか}しい', '{忘|わす}れる', '{繰|く}り{返|かえ}す', '{止|や}める', '{辞|や}める', '{来|き}ます', '{食|た}べる', '{飲|の}む', '{行|い}く',
  '{何時|なんじ}', '{何人|なんにん}', '{別|べつ}', '{持|も}つ', '{後|あと}', '{大|おお}きい', '{小|ちい}さい',
];

const AGAIN =
  /^(すみません|ごめんなさい|ごめん)?(もう(いちど|いっかい)(だけ)?(ゆっくり)?(おねがい(します|できますか)?|いって(ください|もらえますか|いただけますか|くれますか|くれる)?|いいですか|いい|きいてもいいですか|どうぞ)?|えっ?|え+|は|なんですか|なに|なんて|なんて(いい|いっ|おっしゃい).*|なんと(いい|おっしゃい).*|(ちょっと|よく)?きこえ(ません|ない|なかった|づらい).*|(ちょっと|よく)?ききと(れ|り).*|くりかえして.*|りぴいと.*|わんもあ.*)$/;
const SLOWER = /(ゆっくり(おねがい|いって|はなして|しゃべって|で|いい)|ゆっくり$|はやすぎ|はやくて|はやいです)/;
const STUCK = /(わかりません(でした)?|わからない(です)?|わかんない(です)?|しりません|しらないです|おもいだせません|わすれました|むずかしいです)(ね|が|けど)?$|^(どうしよう|なんでもいいです|どれでもいいです|まだきめてません|まだきめていません|まよっています|まよってます)$/;
const MEANING = /^(.*?)(って|とは|は)(なん|どういう)(ですか|でしょうか|だっけ|の.*|いみ.*|こと.*|もの.*)?$|^(.*?)(って)?の?いみ(は|が|を|って).*$|^()どういういみ.*$|^(.*?)(ということば|のことば)?がわかりません$/;
const LANGUAGE = /(えいご|いんぐりっしゅ|いんぐりしゅ|にほんご(が|は|まだ))/;
const WAIT = /^((えっと|ええと|えーと|えと|あの|あのう|うん?うん|んん?|ううん|うーん|そうですね|さあ)+|(すみません)?(ちょっと|すこし|しょうしょう)?(まって|おまち).*|.*かんが(え|えさ)(て|せて|ます|ちゅう).*)$/;
const GREETING = /^(こんにち[はわ]|こんばん[はわ]|おはよう(ございます)?)$/;
const THANKS = /^(どうも)?(ありがとう(ございます|ございました)?|どうも)$/;
const YES = /^(はい|ええ|うん|そうです|そう|そうですね|おねがいします|おねがい|だいじょうぶです|いいです|それで|それです|それでおねがいします|おっけえ|おうけえ|ぜひ)+$/;
const BARE_YES = /^(はい|ええ|うん)+$/;
const ACK = /^(はい|ええ|うん|わかりました|そうです|そうですか|なるほど|だいじょうぶです|いいです|おっけえ)+$/;
const BARE_NO = /^(いいえ|いえ|いや|ううん|のう)+$/;
/** Softer ones come first; the learner is told when hers was blunt. */
const SOFT_NO =
  /(だいじょうぶです|けっこうです|ちょっと|(^|いえ|いや|は|もう|じゃあ|やっぱり)いいです|えんりょ(します|しておきます)|またこんど(にします|おねがいします)?|また(に|あとで)?(します|きます)|かんがえます)$/;
const BLUNT_NO = /(いりません|いらないです|いらない|やめます|やめておきます|やめときます|きゃんせる(します|おねがいします|で)?|むりです|だめです|いやです|いやだ|できません|きらいです|にがてです|すきじゃない(です)?|すきではありません)$/;
const CHANGED = /(やっぱり|やっぱ|やはり)(?!$)|(?:です|ます|ください|はい)あ?(?:いいえ|いえ|いや|ちがいます|ちがう)(?=.)/g;
const NEGATIVE = /(ません|ない|じゃなく|ではなく|きらい|にがて)/;
const QUESTION = /(か|かな|かね)$|なに|なん(ですか|時|じ|ぷん)|どこ|いくら|いつ|どう|どれ|どちら|だれ|(?<!い)たい(んです|です)/;

/** Everyday words with one of the values inside: すこし isn't こし, the lower back. */
const NOT_VALUES = /すこし|ちょっと|もしもし/g;

// ---------------------------------------------------------------------------------------------

const PLACES = /<([A-Za-z]\w*)(?:\.(\w+))?>/g;

/** The slots in these texts, each with the forms it appears in. */
function slotsIn(texts: string[]): Map<string, Set<string | undefined>> {
  const found = new Map<string, Set<string | undefined>>();
  for (const text of texts) {
    for (const [, name = '', fact] of text.matchAll(PLACES)) found.set(name, (found.get(name) ?? new Set()).add(fact));
  }
  return found;
}

interface Ears {
  raw: string;
  /** Bare hiragana. */
  text: string;
  lexicon: Lexicon;
}

/** Bare hiragana, with 何 read as people say it before です, 時 and 人, whatever the scene does with it. */
const bare = (text: string, lexicon?: Lexicon) => normalize(text, lexicon).toLowerCase().replace(/なに(?=です|でしょう|じ|にん|ぷん|ばん)/g, 'なん');
/** The ways a phrase may come out. Letters stay letters: Wi-Fi in a sentence isn't romaji. */
const spell = (jp: string, lexicon?: Lexicon) => {
  const plain = rubyToPlain(jp);
  return [bare(rubyToReading(jp)), isRomaji(plain) ? plain.toLowerCase().replace(/[^a-z0-9]/g, '') : bare(plain, lexicon)].filter((form) => form.length > 1);
};
const offers = (line: Utterance): Offer => {
  const text = rubyToPlain(line.jp).split(/[。？！]\s*(?=.)/).at(-1) ?? '';
  if (/何|どれ|どちら|どなた|いつ/.test(text)) return false;
  return /(よろしい|いい|大丈夫)(です|でしょう)?か？$/.test(text) ? 'all-right' : /(いかがです|いかがでしょう|どうです|お一つ|なさいます|ましょう)か？$/.test(text);
};
/** Asking for a thing by asking whether it can be had. */
const CAN_HAVE = /(は|も)?(ありますか|できますか|つかえますか|あいていますか|あいてますか|ございますか)$/;
/** A request or a suggestion, though it ends like a question. */
const PLEASE = /((を|で)?(もらえますか|いただけますか|くれますか|おねがいできますか)|で(も)?(いい|だいじょうぶ)ですか|は(どう|いかが)(ですか|でしょうか)?|は(いい|だいじょうぶ)ですか)$/;
const isQuestion = (line: Utterance) => /(か|？|\?)[？?。]*$/.test(rubyToPlain(line.jp).trim());

/** A question that yes or no answers. “Where to?” and “your name?” aren't; “how about Thursday?” is. */
const isYesNo = (line: Utterance) => {
  const text = rubyToPlain(line.jp).split(/[。？！]\s*(?=.)/).at(-1) ?? '';
  return !/何|どれ|どちら|どなた|どこ|どの|どんな|いつ|いくら|誰|だれ|どう(?!です|でしょう|？)|は[？?]?$/.test(text);
};
/** “Is that all right?”, “how about…?”: 大丈夫です agrees to these. */
const asksIfFine = (line: Utterance) => /(よろしい|いい|大丈夫|どう|いかが)(です|でしょう)?か?[？?]?$/.test(rubyToPlain(line.jp).trim());

/** 駅 in 駅はどこ, and not in 東京駅 or, spelled out, in anything that happens to have えき in it. */
function alone(written: string, form: string, raw: string, text: string): boolean {
  const at = raw.indexOf(written);
  if (at >= 0) return !(/^\p{Script=Han}/u.test(written) && at > 0 && /\p{Script=Han}/u.test(raw.charAt(at - 1)));
  return new RegExp(`(^|[、をはがのも]|はい|いいえ|いえ|じゃあ|すみません)${form}(?=$|です|は|を|が|の|で|に|も|あれるぎい)`).test(text);
}

/** The longest of these values in what she said, so アイスコーヒー isn't taken for コーヒー. */
function named(values: { slot: string; value: VariationValue; facts: Iterable<string | undefined> }[], ears: Ears) {
  const all = ears.text.replace(/ぐらい|くらい|ごろ/g, '');
  const without = all.replace(NOT_VALUES, '、');
  let best: { slot: string; value: VariationValue; length: number } | null = null;
  for (const { slot, value, facts } of values) {
    for (const fact of facts) {
      const jp = fact ? value.with?.[fact]?.jp : value.jp;
      if (!jp) continue;
      for (const form of spell(jp, ears.lexicon)) {
        // 少し短く is a value with one of those words in it.
        const text = form.search(NOT_VALUES) < 0 ? without : all;
        // Two sounds turn up inside other words (先生 has a 生 in it), so those have to stand on their own.
        const there = text.includes(form) && (form.length > 2 || alone(rubyToPlain(jp), form, ears.raw, text));
        if (form.length > (best?.length ?? 0) && there) best = { slot, value, length: form.length };
      }
      // 歯, 目 and 胃 are one sound each: only the kanji can tell them from anything else.
      if (!best && normalize(rubyToReading(jp)).length === 1 && ears.raw.includes(rubyToPlain(jp))) best = { slot, value, length: 1 };
    }
  }
  return best;
}

/** サラ from サラです, 私はサラです, サラと申します. Kana only: a name in kanji has no reading to show. */
function nameIn(ears: Ears): VariationValue | null {
  const typed = isRomaji(ears.raw);
  const raw = typed ? normalize(ears.raw.toLowerCase().replace(/m(?=[mbp])/g, 'n').replace(/([b-df-hj-np-tvz])y\b/g, '$1i').replace(/l/g, 'r').replace(/v/g, 'b').replace(/c(?!h)/g, 'k')) : ears.raw.normalize('NFKC').replace(/[\s、。,.!！]/g, '');
  const said = /^(?:はい|あの|えっと|すみません|はじめまして)*(?:(?:私|わたし)(?:の名前|のなまえ)?は|名前は|なまえは|(?:予約|よやく)(?:した|している|していた))?([\p{Script=Katakana}ー・]{2,14}|[\p{Script=Hiragana}ー]{2,8}?)(?:です|ともうします|と申します|といいます|と言います|でお願いします|でおねがいします|でよやく.*|で予約.*)(?:よろしく.*)?$/u.exec(raw)?.[1];
  if (!said || /^(はい|いいえ|だいじょうぶ|そう|それ|これ|ここ|いい|けっこう|だめ|なん|どこ|よやく|ひとり|ふたり|わたし|チェックイン)/.test(said)) return null;
  const jp = said.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  const romaji = kanaToRomaji(jp.replace(/・/g, ''));
  const spelled = (typed && /([a-z]+)[\s,]*(?:desu|to )/i.exec(ears.raw)?.[1]) || romaji;
  return { jp, romaji, en: spelled.charAt(0).toUpperCase() + spelled.slice(1) };
}

/** A near miss with another word where the meaning is: “cake, please” is no slip for “cookie, please”. */
function wrongWord(turn: { accepts: AcceptedResponse[] }, evaluation: SpeechEvaluation): boolean {
  const response = turn.accepts.find((answer) => answer.id === evaluation.matchedResponseId);
  if (!response) return false;
  const carrying = new Set(
    rubyPieces(response.utterance.jp).flatMap((piece) => (piece.reading ? [piece.reading] : (piece.base.match(/[\p{Script=Katakana}ー]+/gu) ?? []))),
  );
  return evaluation.pieces.some((piece) => {
    const expected = normalize(piece.expected);
    if (!carrying.has(piece.expected) || expected.length < 2 || piece.status === 'match') return false;
    return similarity(expected, piece.heard ?? '') < 0.5;
  });
}

const got = (evaluation: SpeechEvaluation) => evaluation.outcome === 'natural' || evaluation.outcome === 'understood';

/** What the partner does about an answer. Pure: the same scene, answer and memory always give the same reply. */
export function respond(play: Play, turn: LearnerTurn, speech: HeardSpeech, memory: Memory = {}, options: JudgeOptions = {}): Reply {
  const said = react(play, turn, speech, memory, options);
  // Whoever has this turn says all of it, the stock phrases too.
  const reply = said.line ? { ...said, line: { ...said.line, by: `${play.scene.id}/${play.scene.surprises?.turns?.[turn.id]?.voice ? 'other' : play.scene.id}` } } : said;
  if (!reply.line || !reply.next) return reply;
  // “Certainly. Certainly, that comes to…”: where the next line opens with the same words, once will do.
  const { turns } = reply.picks ? withPicks(play.template, reply.picks) : play.scene;
  const after = turns.find((t) => t.id === reply.next);
  return after?.speaker === 'partner' && after.line.jp.startsWith(reply.line.jp) ? { ...reply, line: null } : reply;
}

function react(play: Play, turn: LearnerTurn, speech: HeardSpeech, memory: Memory, options: JudgeOptions): Reply {
  const { scene, template, picks } = play;
  const off: TurnSurprises = scene.surprises?.turns?.[turn.id] ?? {};
  const slots = template.slots ?? [];
  const also = scene.surprises?.also ?? {};
  const valuesOf = (id: string) => [...(slots.find((slot) => slot.id === id)?.values ?? []), ...(also[id] ?? [])];
  const asker = memory.asker ?? scene.turns.find((t): t is PartnerTurn => t.speaker === 'partner' && t.next === turn.id);
  const register = off.voice ?? (turn.accepts[0]?.register === 'casual' ? 'casual' : scene.partner.register);
  const stock = STOCK[register];
  const tries = memory.tries ?? 0;

  // Later spellings win where a kanji reads two ways, so what this turn expects goes last.
  const lexicon = buildLexicon([
    ...SPELLINGS,
    ...(scene.surprises?.asks ?? []).flatMap((ask) => ask.about),
    ...(scene.surprises?.words ?? []).flatMap((word) => word.about),
    ...scene.introduces.flatMap((chunk) => chunk.examples.map((example) => example.jp)),
    ...slots.flatMap((slot) => valuesOf(slot.id).flatMap((value) => [value.jp, ...Object.values(value.with ?? {}).map((fact) => fact.jp)])),
    ...(asker ? [asker.line.jp] : []),
    ...(off.others ?? []).flatMap((other) => other.said),
    ...turn.accepts.map((answer) => answer.utterance.jp),
  ]);
  const judging = { ...options, lexicon };
  const evaluation = judge(turn, speech, judging);
  const heard = speech.guesses.find((guess) => normalize(guess.transcript, lexicon) !== '');

  /** The question, as plainly as they can put it. */
  const plain = asker ? (asker.simpler ?? asker.line) : undefined;
  const question = plain && isQuestion(plain) ? plain : undefined;
  // What they told her, said again: where she has to catch something, that is what helps.
  const source = turn.keys && [asker, ...scene.turns].find((t): t is PartnerTurn => t?.speaker === 'partner' && (turn.keys ?? []).every((key) => t.line.jp.includes(key)));
  const detail = source?.simpler && turn.keys?.every((key) => source.simpler?.jp.includes(key)) ? source.simpler : source?.line;
  const easier = off.help ?? off.nudge ?? question ?? detail ?? stock.prompt;
  const helped: Offer = off.help ? offers(off.help) || true : (memory.helped ?? false);
  /** Still her turn, and nothing held against her. */
  const stay = (kind: ReplyKind, line: Utterance, extra: Partial<Reply> = {}): Reply => ({
    kind,
    evaluation: { ...evaluation, outcome: evaluation.outcome === 'unheard' ? 'unheard' : 'missed', matchedResponseId: null, feedback: [] },
    line,
    ...extra,
  });
  /** She got through. `message` says how, when it wasn't the usual way. */
  const go = (kind: ReplyKind, next: TurnId | null, from: SpeechEvaluation, line: Utterance | null, message?: string, extra: Partial<Reply> = {}): Reply => ({
    kind,
    evaluation: message ? { ...from, feedback: [{ kind: 'praise', message }] } : from,
    line,
    next,
    ...extra,
  });

  if (!heard) {
    // “Yes?” is no question to repeat.
    const asks = question && question.jp.length > 4 ? question : undefined;
    return tries === 0
      ? stay('silence', join(scene.surprises?.call ?? stock.call, asks ?? easier), { helped: !asks && helped })
      : stay('silence', join(stock.noRush, easier), { helped });
  }
  if (got(evaluation)) return go('answer', nextOf(turn, evaluation), evaluation, null);

  const ears: Ears = { raw: heard.transcript, text: bare(heard.transcript, lexicon), lexicon };

  /** Accepting an answer the list doesn't have, as one that got the point across. */
  const understood = (model: AcceptedResponse | undefined, message: string): SpeechEvaluation => ({
    ...evaluation,
    outcome: 'understood',
    matchedResponseId: model?.id ?? null,
    pieces: [],
    feedback: [{ kind: 'praise', message }],
  });

  /** An answer to `at` with other values in it, or in words of her own. */
  const chosen = (at: LearnerTurn, said: Ears): { picks: Picks; changed: VariationValue[]; settled: string[]; evaluation: SpeechEvaluation; turn: LearnerTurn } | null => {
    const written = template.turns.find((t) => t.id === at.id);
    if (written?.speaker !== 'learner') return null;
    const listening = slotsIn(written.keys ?? []);
    const open = [...slotsIn(written.accepts.map((answer) => answer.utterance.jp))].filter(([id]) => !listening.has(id) && slots.some((slot) => slot.id === id));
    if (!open.length) return null;
    const changed: Picks = {};
    const settled: string[] = [];
    for (const [id, facts] of open) {
      const isName = id === scene.surprises?.name;
      const value = (isName ? nameIn(said) : null) ?? named([...valuesOf(id), ...(picks[id] ? [picks[id]] : [])].map((v) => ({ slot: id, value: v, facts })), said)?.value;
      if (!value) continue;
      settled.push(id);
      if (value.jp !== picks[id]?.jp) changed[id] = value;
    }
    if (!settled.length) return null;
    const now = { ...picks, ...changed };
    const filled = fillAll(written, now);
    const result = judge(filled, { guesses: [{ transcript: said.raw, confidence: heard.confidence }] }, judging);
    // In her own words, but only where it could be an answer.
    // “Only cash” names cash, for all its ない.
    const words = said.text.replace(/しか(ない|ありません|もって).*$/, '');
    if (!got(result) && (NEGATIVE.test(words) || ((QUESTION.test(words) || /[？?]$/.test(said.raw.trim())) && !PLEASE.test(words)))) return null;
    const names = Object.values(changed);
    const way = got(result) ? result : { ...result, outcome: 'understood' as const, matchedResponseId: filled.accepts[0]?.id ?? null, pieces: [], feedback: [{ kind: 'praise' as const, message: 'They got what you meant from that.' }] };
    return { picks: now, changed: names, settled, evaluation: { ...way, transcript: heard.transcript }, turn: filled };
  };

  const echo = (...values: VariationValue[]): Utterance => {
    const value: VariationValue = { jp: values.map((v) => v.jp).join('、'), romaji: values.map((v) => v.romaji).join(', '), en: values.map((v) => v.en).join(', ') };
    if (off.takes) return fillAll(off.takes, { said: value });
    return echoOf(value, register);
  };

  const choose = (said: Ears): Reply | null => {
    const choice = chosen(turn, said);
    if (!choice) return null;
    const settled = [...new Set([...(memory.given ?? []), ...choice.settled])];
    const wanted = Object.entries(off.missing ?? {}).find(([slot]) => !settled.includes(slot));
    const [first] = choice.changed;
    if (wanted && !got(judge(choice.turn, { guesses: [{ transcript: said.raw }] }, judging))) {
      const value = choice.picks[choice.settled[0] ?? ''];
      return stay('partial', join(value && echo(value), fillAll(wanted[1], choice.picks)), { picks: choice.picks, given: settled });
    }
    const next = nextOf(choice.turn, choice.evaluation);
    if (!first) return go('answer', next, choice.evaluation, null);
    // Their next line may name it already, and nobody says it twice.
    const after = withPicks(template, choice.picks).turns.find((t) => t.id === next);
    const repeats = after?.speaker === 'partner' && [after.line, ...(after.variants ?? [])].every((line) => line.jp.includes(first.jp));
    const message = `Not the one you were given, and it works: they go with ${choice.changed.map((value) => `“${value.en}”`).join(' and ')}.`;
    return go('choice', next, choice.evaluation, repeats && !off.takes ? null : echo(...choice.changed), message, { picks: choice.picks });
  };

  /** She named a Wednesday where the answer it came near has a Sunday. */
  const strays = (said: Ears, accepts: AcceptedResponse[], result: SpeechEvaluation): boolean => {
    const model = accepts.find((answer) => answer.id === result.matchedResponseId)?.utterance.jp ?? '';
    return slots.some(({ id }) => {
      const values = valuesOf(id).map((value) => ({ slot: id, value, facts: [undefined] }));
      const theirs = named(values, { raw: rubyToPlain(model), text: bare(model, lexicon), lexicon });
      const hers = named(values, said);
      return !!theirs && !!hers && rubyToPlain(theirs.value.jp) !== rubyToPlain(hers.value.jp);
    });
  };

  /** One of the answers written for this turn alone. */
  const other = (said: Ears, exact: boolean, at: TurnSurprises = off): Reply | null => {
    const others = at.others ?? [];
    // “いいです” turns something down; “いいですね” likes it. The judge lets ね go, so they are told apart here.
    const declining = /^(じゃあ|もう|いえ|いや)*いいです$/.test(said.text);
    const accepts = others.flatMap((reply, i) =>
      (declining ? reply.said.filter((jp) => !jp.endsWith('いいですね')) : reply.said).map((jp, j): AcceptedResponse => ({ id: `other-${i}-${j}`, utterance: { jp, en: '' }, register: 'polite', quality: 'natural', chunkIds: [], next: reply.next ?? null })),
    );
    if (!accepts.length) return null;
    const result = judge({ accepts }, { guesses: [{ transcript: said.raw, confidence: heard.confidence }] }, judging);
    const reply = others[Number(result.matchedResponseId?.split('-')[1] ?? -1)];
    if (!reply || (exact ? !got(result) : result.outcome !== 'close' || wrongWord({ accepts }, result) || strays(said, accepts, result))) return null;
    const from = { ...result, transcript: heard.transcript, matchedResponseId: null };
    return reply.next === undefined ? stay('question', reply.line, { helped: offers(reply.line) }) : go('choice', reply.next, from, reply.line, 'Not what they expected, and they went with it.');
  };

  const refuse = (said: Ears): Reply | null => {
    const soft = SOFT_NO.test(said.text);
    if (QUESTION.test(said.text) || !(soft || BLUNT_NO.test(said.text) || BARE_NO.test(said.text))) return null;
    if (off.refusal) {
      const { line, next } = off.refusal;
      if (next === undefined) return stay('refusal', line, { helped: offers(line) });
      const message = soft ? 'A polite no, and they took it well.' : 'They took that as a no. 大丈夫です is a softer way to say it.';
      return go('refusal', next, { ...understood(undefined, message), outcome: soft ? 'natural' : 'understood' }, line);
    }
    return question ? stay('refusal', join(stock.then, question)) : null;
  };

  // --- She thought better of it, now or a moment ago ---
  const turns = [...ears.text.matchAll(CHANGED)];
  const last = turns.at(-1);
  if (last) {
    const tail = ears.text.slice(last.index + last[0].length);
    const after: Ears = { raw: tail, text: tail, lexicon };
    const now = judge(turn, tail, judging);
    if (got(now)) return go('changed', nextOf(turn, now), { ...now, transcript: heard.transcript }, stock.change, 'You changed your mind, and they followed.');
    const here = other(after, true) ?? choose(after);
    if (here) return { ...here, kind: here.next === undefined ? here.kind : 'changed' };
    for (const { turnId, responseId } of [...(memory.history ?? [])].reverse()) {
      const earlier = scene.turns.find((t) => t.id === turnId);
      if (earlier?.speaker !== 'learner') continue;
      const choice = chosen(earlier, after);
      const answer = judge(earlier, tail, judging);
      const differs = got(answer) && answer.matchedResponseId !== responseId;
      if (!choice?.changed.length && !differs) {
        const written = other(after, true, scene.surprises?.turns?.[turnId]);
        if (written?.line && written.next !== undefined) return stay('changed', join(written.line, question));
        continue;
      }
      const ack = choice?.changed[0] ? echoPlain(choice.changed[0], register) : stock.change;
      const extra = choice?.changed.length ? { picks: choice.picks } : {};
      // Where the new answer leads straight back here, they say what changed: the new total, say.
      const via = scene.turns.find((t) => t.id === nextOf(earlier, answer));
      // What they last told her may not hold any more: the line to take, the time they wrote down.
      const again = choice?.changed.length && asker ? withPicks(template, choice.picks).turns.find((t) => t.id === asker.id) : undefined;
      if (again?.speaker === 'partner' && again.line.jp !== asker?.line.jp) return stay('changed', join(stock.change, again.line), extra);
      if (got(answer) && via?.speaker === 'partner' && via.next === turn.id && via.id !== asker?.id) {
        return stay('changed', join(stock.change, via.line), extra);
      }
      return stay('changed', join(ack, question), extra);
    }
    const no = refuse(after);
    if (no) return { ...no, kind: 'changed' };
  }

  const says = (offer: Offer | undefined) => !!offer && YES.test(ears.text) && (offer === 'all-right' || !/(だいじょうぶ|いい)です$/.test(ears.text));
  if (says(memory.helped)) {
    const [model] = turn.accepts;
    return go('answer', model?.next ?? null, understood(model, `Yes was enough, now they had asked. On your own: ${rubyToPlain(model?.utterance.jp ?? '')}`), null);
  }

  const exactly = other(ears, true);
  if (exactly) return exactly;
  // “How about an iced tea, then?” “Yes.” They put it to her, so that is an answer.
  if (asker && says(offers(asker.simpler && isQuestion(asker.simpler) ? asker.simpler : asker.line)) && (!turn.keys || turn.keys.every((key) => asker.line.jp.includes(key)))) {
    const [model] = turn.accepts;
    return go('answer', model?.next ?? null, understood(model, `Yes was enough. To say the whole thing: ${rubyToPlain(model?.utterance.jp ?? '')}`), null);
  }

  // --- Getting the conversation back on its feet ---
  if (LANGUAGE.test(ears.text)) return stay('language', join(stock.language, plain), { slow: true });
  const meaning = MEANING.exec(ears.text);
  if (meaning) {
    const about = [meaning[1], meaning[5], meaning[8], meaning[9]].find((part) => part !== undefined) ?? '';
    const words = scene.surprises?.words ?? [];
    const line = asker ? spell(asker.line.jp, lexicon) : [];
    const asked = about.replace(/^(すみません|えっと|あの|その)+/, '');
    const vague = /^(それ|これ|どういう|いま|いまの)?$/.test(asked);
    const word = words.find((entry) => entry.about.some((jp) => spell(jp, lexicon).some((form) => (vague ? line.some((l) => l.includes(form)) : asked.includes(form)))));
    if (word && !(vague && evaluation.outcome === 'close')) return stay('word', join(word.line, question));
    if (plain && ((vague && /いみ/.test(ears.text)) || (asked.length > 1 && line.some((l) => l.includes(asked))))) return stay('word', join(stock.easier, plain), { slow: true });
  }
  if (SLOWER.test(ears.text) && evaluation.outcome !== 'close') return stay('slower', join(stock.slower, plain ?? easier), { slow: true });
  if (AGAIN.test(ears.text)) return stay('again', join(stock.again, plain ?? easier));

  // --- They said one thing and she heard another ---
  if (turn.keys) {
    const written = template.turns.find((t) => t.id === turn.id);
    // 一番 for 一番線 will do.
    const keys = turn.keys.map((key) => spell(key, lexicon).map((form) => form.replace(/ばんせん$/, 'ばん')));
    const missed = keys.some((forms) => !forms.some((form) => ears.text.includes(form)));
    const listening = slotsIn((written?.speaker === 'learner' && written.keys) || []);
    const facts = (id: string) => listening.get(id) ?? [undefined];
    const everything = slots.filter((slot) => off.otherwise || listening.has(slot.id));
    const instead = named(everything.flatMap((slot) => valuesOf(slot.id).map((value) => ({ slot: slot.id, value, facts: facts(slot.id) }))), ears);
    if (missed) {
      if (off.otherwise && instead) return stay('correction', fillAll(off.otherwise, { said: instead.value }), { helped: offers(off.otherwise) });
      const near = evaluation.outcome === 'close' || evaluation.similarity >= 0.6;
      // A bare yes doesn't show she caught it, so they make sure, as people do. A second one will do.
      // To “we do have iced tea”, a please is an order.
      if (/おねがいします$/.test(ears.text) && YES.test(ears.text) && /お{願|ください/.test(turn.accepts[0]?.utterance.jp ?? '')) {
        return go('answer', turn.accepts[0]?.next ?? null, understood(turn.accepts[0], `They knew what you meant. To name it: ${rubyToPlain(turn.accepts[0]?.utterance.jp ?? '')}`), null);
      }
      const declines = off.refusal && /(だいじょうぶ|いい)です$/.test(ears.text) ? refuse(ears) : null;
      if (declines) return declines;
      if (detail && !memory.helped && ACK.test(ears.text)) return stay('again', join(stock.again, detail), { helped: true });
      if ((instead || near) && detail && !(QUESTION.test(ears.text) && !near)) return stay('correction', join(stock.no, detail));
    } else if (!NEGATIVE.test(ears.text) && !QUESTION.test(ears.text) && evaluation.outcome === 'missed') {
      return go('answer', turn.accepts[0]?.next ?? null, understood(turn.accepts[0], 'You caught it, and that is what counts.'), null);
    }
  }

  // --- Another choice, or the expected one in her own words ---
  const can = CAN_HAVE.exec(ears.text);
  if (can && register === 'keigo' && !turn.keys && /ください|お{願|ねが}い|にします/.test(turn.accepts[0]?.utterance.jp ?? '')) {
    const thing = ears.text.slice(0, can.index);
    const choice = chosen(turn, { raw: thing, text: thing, lexicon });
    const value = choice?.picks[choice.settled[0] ?? ''];
    if (choice && value) {
      return stay('question', offerOf(value), { picks: choice.picks, given: choice.settled, helped: true });
    }
  }
  const swapped = /^(.+?)(?:じゃなくて|ではなくて|じゃなく|ではなく)(.+)$/.exec(ears.text)?.[2];
  const choice = choose(swapped ? { raw: swapped, text: swapped, lexicon } : ears);
  if (choice) return choice;

  if (evaluation.outcome === 'close' && !wrongWord(turn, evaluation) && !strays(ears, turn.accepts, evaluation)) return go('answer', nextOf(turn, evaluation), evaluation, null);
  const nearly = other(ears, false);
  if (nearly) return nearly;

  // --- A question back ---
  if (QUESTION.test(ears.text) || /[？?]$/.test(ears.raw.trim())) {
    const ask = (scene.surprises?.asks ?? []).find(
      ({ about, turns: where }) => (!where || where.includes(turn.id)) && about.some((jp) => spell(jp, lexicon).some((form) => ears.text.includes(form))),
    );
    if (ask) return stay('question', join(ask.line, question));
  }
  if (STUCK.test(ears.text)) return stay('stuck', join(stock.easy, easier), { helped });

  // --- Yes and no ---
  const yes = BARE_YES.test(ears.text);
  if ((yes || BARE_NO.test(ears.text)) && question && isYesNo(question)) {
    const answers = turn.accepts.filter(({ utterance }) => {
      const text = normalize(rubyToReading(utterance.jp)).replace(/すみません/g, '');
      if (yes) return /^(はい|うん)/.test(text);
      return !/^(はい|うん)/.test(text) && (/^(いいえ|いえ)|ません|ないです/.test(text) || (/だいじょうぶです/.test(text) && !asksIfFine(question)));
    });
    const [model] = answers;
    if (model) return go('answer', model.next, understood(model, `It works. ${rubyToPlain(model.utterance.jp)} sounds more finished.`), null);
  }
  // 温めて, to “shall I heat it up?”: the question's own words back are a yes.
  const back = ears.text.replace(/^(はい|ええ|うん)+/, '');
  const agrees = turn.accepts.find(({ utterance }) => /^(はい|うん)/.test(normalize(rubyToReading(utterance.jp))));
  if (agrees && question && back.length > 3 && !NEGATIVE.test(back) && !QUESTION.test(back) && bare(rubyToReading(question.jp)).includes(back.slice(0, 4))) {
    return go('answer', agrees.next, understood(agrees, 'They got what you meant from that.'), null);
  }
  // Yes to “what would you like?”: heard, and still to be answered.
  if (yes) return stay('social', easier, { helped });
  if (WAIT.test(ears.text)) return stay('wait', stock.wait);
  const refused = refuse(ears);
  if (refused) return refused;
  if (GREETING.test(ears.text)) {
    const back = GREETINGS[/^おはよう/.test(ears.text) ? 0 : /^こんばん/.test(ears.text) ? 1 : 2];
    return stay('social', join(back, easier), { helped });
  }
  if (THANKS.test(ears.text)) return stay('social', join(stock.thanks, easier), { helped });

  // --- No idea ---
  const line = tries === 0 ? join(stock.sorry, easier) : join(stock.sorryAgain, easier);
  const { feedback } = evaluation;
  const reply = stay('unplaced', line, { helped });
  return { ...reply, evaluation: { ...reply.evaluation, feedback: evaluation.outcome === 'missed' ? feedback : [{ kind: 'missing', message: `People would say ${rubyToPlain(turn.accepts[0]?.utterance.jp ?? '')}` }] } };
}

const echoPlain = (value: VariationValue, register: Register): Utterance =>
  register === 'casual' ? u(`あ、${value.jp}ね。`, `a, ${value.romaji} ne`, `Oh, ${value.en}.`) : u(`あ、${value.jp}ですね。`, `a, ${value.romaji} desu ne`, `Oh, ${value.en}, then.`);

const nextOf = (turn: LearnerTurn, evaluation: SpeechEvaluation): TurnId | null =>
  turn.accepts.find((answer) => answer.id === evaluation.matchedResponseId)?.next ?? null;
