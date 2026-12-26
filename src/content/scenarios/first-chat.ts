import type { Scenario } from '../../core/types.js';
import { build, learner, listenFor, meh, oks, partner, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const me = u('<me>です。', '<me> desu', "I'm <me>.");
const from = u('<from>から{来|き}ました。', '<from> kara kimashita', "I'm from <from>.");
const yes = u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.');
const thanks = u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.');

const greet = (next: string) => oks('hello', next, ['konnichiwa'], u('こんにちは。', 'konnichiwa', 'Hello.'), u('はい、こんにちは。', 'hai, konnichiwa', 'Hello there.'));
const sayName = (next: string | null) => oks('name', next, ['desu-namae'], me, u('<me>です。よろしくお{願|ねが}いします。', '<me> desu. yoroshiku onegaishimasu', "I'm <me>. Nice to meet you."));
const sayFrom = (next: string | null) => oks('from', next, ['kara-kimashita'], from, u('<from>です。', '<from> desu', '<From>.'));
const takeDrink = (next: string | null) => [
  ...oks('yes', next, ['onegaishimasu'], yes, u('お{願|ねが}いします。', 'onegaishimasu', 'Please.'), u('ありがとうございます。お{願|ねが}いします。', 'arigatou gozaimasu. onegaishimasu', 'Thank you. Yes, please.')),
  ...oks('no', next, ['daijoubu-desu'], u('いいえ、{大丈夫|だいじょうぶ}です。', 'iie, daijoubu desu', "No, I'm fine, thank you."), u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thank you.")),
  meh('hai', u('はい。', 'hai', 'Yes.'), next, 'It works. はい、お願いします sounds warmer.'),
];
const thank = (next: string | null) => oks('thanks', next, ['arigatou-gozaimasu'], thanks, u('どうもありがとうございます。', 'doumo arigatou gozaimasu', 'Thank you very much.'));

const firstChat: Scenario = {
  id: 'first-chat',
  briefing: 'Your first real chat, with nothing new in it. Every word you need, you already have.',
  partner: { name: '{鈴木|すずき}さん', role: 'Someone friendly', register: 'polite' },
  registerNote: 'They speak polite Japanese. If you miss something, say もう一度お願いします.',
  tips: [
    'Nothing here is new. Take your time.',
    'If you get stuck, ゆっくりお願いします works every time.',
    'After this, the convenience store is the same thing with a till.',
  ],
  slots: [
    slot('me', v('アレックス', 'arekkusu', 'Alex')),
    slot('from', v('ニュージーランド', 'nyuujiirando', 'New Zealand'), v('オーストラリア', 'oosutoraria', 'Australia'), v('カナダ', 'kanada', 'Canada'), v('イギリス', 'igirisu', 'the UK')),
    slot('drink', v('お{茶|ちゃ}', 'ocha', 'tea'), v('コーヒー', 'koohii', 'coffee'), v('お{水|みず}', 'omizu', 'water')),
  ],
  introduces: [],
  reviews: ['konnichiwa', 'desu-namae', 'kara-kimashita', 'onegaishimasu', 'daijoubu-desu', 'arigatou-gozaimasu'],
  drills: [
    listenFor('catch-name', ['desu-namae'], 'What do they want to know?', u('お{名前|なまえ}は？', 'onamae wa', 'Your name?'), ['Your name', 'Where you are from', 'What you like'], 0),
    shadow('shadow-hello', ['konnichiwa'], 'Say hello.', u('こんにちは。', 'konnichiwa', 'Hello.')),
    build('build-from', ['kara-kimashita'], 'Say you are from <from>.', from, ['<from>', 'から', '{来|き}ました'], ['まで', 'に'], 'から is “from”.'),
    swap('swap-from', ['kara-kimashita'], 'Now you are from Japan.', '〜から{来|き}ました', from, u('{日本|にほん}から{来|き}ました。', 'nihon kara kimashita', "I'm from Japan.")),
    respond('respond-drink', ['onegaishimasu'], 'You would love some. Answer.', u('<drink>、{飲|の}みますか？', '<drink>, nomimasu ka', 'Would you like some <drink>?'), yes, [u('お{願|ねが}いします。', 'onegaishimasu', 'Please.')], 8),
  ],
  recalls: [],
  startTurnId: 'hi',
  turns: [
    partner('hi', u('こんにちは。', 'konnichiwa', 'Hello.'), 'say-hi'),
    learner('say-hi', 'Say hello', greet('name-q'), ['A hello for the daytime.', 'konnichiwa', 'こん…'], rescue(u('こんにちは。', 'konnichiwa', 'Hello.'), 'name-q')),
    partner('name-q', u('お{名前|なまえ}は？', 'onamae wa', 'Your name?'), 'say-name', { simpler: u('お{名前|なまえ}は{何|なん}ですか？', 'onamae wa nan desu ka', 'What is your name?') }),
    learner('say-name', 'Say your name: it is <me>', sayName('from-q'), ['Your name, then です.', 'desu-namae', '<me>…'], rescue(u('<me>さんですね。', '<me> san desu ne', '<Me>, is it?'), 'from-q')),
    partner('from-q', u('<me>さん、どこから{来|き}ましたか？', '<me> san, doko kara kimashita ka', 'Where are you from, <me>?'), 'say-from', { simpler: u('どこから{来|き}ましたか？', 'doko kara kimashita ka', 'Where are you from?') }),
    learner('say-from', 'You are from <from>. Say so', sayFrom('drink-q'), ['The place, then “from”.', 'kara-kimashita', '<from>から…'], rescue(u('{外国|がいこく}からですね。', 'gaikoku kara desu ne', 'From abroad, then.'), 'drink-q')),
    partner('drink-q', u('いいですね。<drink>、{飲|の}みますか？', 'ii desu ne. <drink>, nomimasu ka', 'Nice. Would you like some <drink>?'), 'say-drink', { simpler: u('<drink>は？', '<drink> wa', '<Drink>?') }),
    learner('say-drink', 'Take it or leave it, as you like', takeDrink('bye'), ['Yes please, or no thank you.', 'onegaishimasu', 'はい、…'], rescue(u('ここに{置|お}きますね。', 'koko ni okimasu ne', "I'll put it here."), 'bye')),
    partner('bye', u('わかりました。また。', 'wakarimashita. mata', 'All right. See you.'), null),

    partner('gift', u('こんにちは。お{菓子|かし}、どうぞ。', 'konnichiwa. okashi, douzo', 'Hello. Have a sweet.'), 'say-thanks', { simpler: u('どうぞ。', 'douzo', 'Here.') }),
    learner('say-thanks', 'They are giving you something. Thank them', thank('who'), ['A kindness, so thanks.', 'arigatou-gozaimasu', 'ありがとう…'], rescue(u('どうぞ、どうぞ。', 'douzo, douzo', 'Please, please.'), 'who')),
    partner('who', u('お{名前|なまえ}は？', 'onamae wa', 'Your name?'), 'say-name', { simpler: u('お{名前|なまえ}は{何|なん}ですか？', 'onamae wa nan desu ka', 'What is your name?') }),

    partner('tea-first', u('こんにちは。<drink>、{飲|の}みますか？', 'konnichiwa. <drink>, nomimasu ka', 'Hello. Would you like some <drink>?'), 'take-first', { simpler: u('<drink>は？', '<drink> wa', '<Drink>?') }),
    learner('take-first', 'Take it or leave it, as you like', takeDrink('who'), ['Yes please, or no thank you.', 'onegaishimasu', 'はい、…'], rescue(u('ここに{置|お}きますね。', 'koko ni okimasu ne', "I'll put it here."), 'who')),

    partner('fast', u('こんにちは！ お{名前|なまえ}は{何|なん}ですか？', 'konnichiwa! onamae wa nan desu ka', 'Hello! What is your name?'), 'say-name'),
  ],
  twists: [
    { id: 'gift', briefing: 'They begin by giving you a sweet.', startTurnId: 'gift' },
    { id: 'tea', briefing: 'A drink is offered before anything else.', startTurnId: 'tea-first' },
    { id: 'eager', briefing: 'They can’t wait to know your name.', startTurnId: 'fast' },
  ],
};

export default firstChat;
