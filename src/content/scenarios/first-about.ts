import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const me = u('<me>です。', '<me> desu', "I'm <me>.");
const from = u('<from>から{来|き}ました。', '<from> kara kimashita', "I'm from <from>.");
const like = u('<like>が{好|す}きです。', '<like> ga suki desu', 'I like <like>.');
const want = u('<pick>がいいです。', '<pick> ga ii desu', "I'd like <pick>.");

const sayName = (next: string | null) => oks('name', next, ['desu-namae'], me, u('<me>です。よろしくお{願|ねが}いします。', '<me> desu. yoroshiku onegaishimasu', "I'm <me>. Nice to meet you."), u('はじめまして、<me>です。', 'hajimemashite, <me> desu', "Nice to meet you, I'm <me>."));
const sayFrom = (next: string | null) => [
  ...oks('from', next, ['kara-kimashita'], from, u('<from>です。', '<from> desu', '<From>.')),
];
const sayLike = (next: string | null) => oks('like', next, ['ga-suki-desu'], like, u('<like>です。', '<like> desu', '<Like>.'));
const sayWant = (next: string | null) => [
  ...oks('want', next, ['ga-ii-desu'], want, u('<pick>でお{願|ねが}いします。', '<pick> de onegaishimasu', '<Pick>, please.')),
  ok('give', u('<pick>をください。', '<pick> wo kudasai', '<Pick>, please.'), next, ['wo-kudasai']),
];

const firstAbout: Scenario = {
  id: 'first-about',
  briefing: 'At a friendly gathering, someone new says hello. Say your name, where you are from and what you like.',
  partner: { name: '{山田|やまだ}さん', role: 'Someone new', register: 'polite' },
  registerNote: 'They speak polite Japanese, one short question at a time. Answer with one short sentence.',
  tips: [
    'Give your name in kana in Settings and they will say it.',
    'はじめまして means “nice to meet you” and is only said the first time.',
    'さん after a name is like Mr or Ms. You use it for them, never for yourself.',
  ],
  slots: [
    slot('me', v('アレックス', 'arekkusu', 'Alex')),
    slot('from', v('ニュージーランド', 'nyuujiirando', 'New Zealand'), v('オーストラリア', 'oosutoraria', 'Australia'), v('カナダ', 'kanada', 'Canada'), v('イギリス', 'igirisu', 'the UK'), v('アメリカ', 'amerika', 'America')),
    slot('like', v('コーヒー', 'koohii', 'coffee'), v('すし', 'sushi', 'sushi'), v('{犬|いぬ}', 'inu', 'dogs'), v('{音楽|おんがく}', 'ongaku', 'music')),
    // What else is on offer goes with the pick, so she is never asked “tea or tea?”.
    slot(
      'pick',
      v('コーヒー', 'koohii', 'coffee', { other: v('お{茶|ちゃ}', 'ocha', 'tea') }),
      v('お{茶|ちゃ}', 'ocha', 'tea', { other: v('コーヒー', 'koohii', 'coffee') }),
      v('ジュース', 'juusu', 'juice', { other: v('お{水|みず}', 'omizu', 'water') }),
      v('お{水|みず}', 'omizu', 'water', { other: v('ジュース', 'juusu', 'juice') }),
    ),
  ],
  introduces: [
    chunk('desu-namae', '〜です', '〜 desu', "I'm 〜", 'Your name and then です, which is like “am” or “is” said politely. No word for “I” is needed.', [me]),
    chunk('kara-kimashita', '〜から{来|き}ました', '〜 kara kimashita', "I'm from 〜", 'The place, then から, “from”, then 来ました, “came”. Literally “I came from 〜”.', [u('ニュージーランドから{来|き}ました。', 'nyuujiirando kara kimashita', "I'm from New Zealand.")]),
    chunk('ga-suki-desu', '〜が{好|す}きです', '〜 ga suki desu', 'I like 〜', 'The thing you like, then が to mark it, then 好き, “liked”, and です.', [u('コーヒーが{好|す}きです。', 'koohii ga suki desu', 'I like coffee.')]),
    chunk('ga-ii-desu', '〜がいいです', '〜 ga ii desu', "I'd like 〜", 'Choose between things: the one you want, then が, then いいです, “is good”.', [u('お{茶|ちゃ}がいいです。', 'ocha ga ii desu', "I'd like tea.")]),
  ],
  reviews: ['wo-kudasai', 'onegaishimasu'],
  drills: [
    listenFor('catch-from', ['kara-kimashita'], 'What do they want to know?', u('どこから{来|き}ましたか？', 'doko kara kimashita ka', 'Where are you from?'), ['Where you are from', 'Your name', 'What you like'], 0),
    shadow('shadow-name', ['desu-namae'], 'Say your name.', me),
    shadow('shadow-from', ['kara-kimashita'], 'Say where you are from.', from),
    shadow('shadow-want', ['ga-ii-desu'], 'Say what you would like.', want),
    build('build-like', ['ga-suki-desu'], 'Say you like sushi.', u('すしが{好|す}きです。', 'sushi ga suki desu', 'I like sushi.'), ['すし', 'が', '{好|す}き', 'です'], ['を', 'は'], 'With 好き, the thing you like takes が.'),
    swap('swap-like', ['ga-suki-desu'], 'Now you love cats.', '〜が{好|す}きです', u('コーヒーが{好|す}きです。', 'koohii ga suki desu', 'I like coffee.'), u('{猫|ねこ}が{好|す}きです。', 'neko ga suki desu', 'I like cats.')),
    respond('respond-name', ['desu-namae'], 'Tell them your name.', u('お{名前|なまえ}は？', 'onamae wa', 'Your name?'), me, [u('<me>です。よろしくお{願|ねが}いします。', '<me> desu. yoroshiku onegaishimasu', "I'm <me>. Nice to meet you.")], 8),
  ],
  recalls: [
    recall('name-desk', ['desu-namae'], 'At a front desk, they ask for your name.', me),
    recall('name-class', ['desu-namae'], 'First evening at a class. Say who you are.', me),
    recall('from-bar', ['kara-kimashita'], 'The person beside you asks where you are from.', from, [u('<from>です。', '<from> desu', '<From>.')]),
    recall('from-shop', ['kara-kimashita'], 'A shopkeeper asks where you have come from.', from, [u('<from>です。', '<from> desu', '<From>.')]),
    recall('like-host', ['ga-suki-desu'], 'Your host asks what you like. It is <like>.', like),
    recall('like-friend', ['ga-suki-desu'], 'A new friend asks what you enjoy. You love <like>.', like),
    recall('want-table', ['ga-ii-desu'], 'Tea or coffee? You would like <pick>.', want),
    recall('want-picnic', ['ga-ii-desu'], 'They ask which drink you want from the basket. You want <pick>.', want),
  ],
  startTurnId: 'hello',
  turns: [
    partner('hello', u('はじめまして。{山田|やまだ}です。お{名前|なまえ}は？', 'hajimemashite. yamada desu. onamae wa', "Nice to meet you, I'm Yamada. Your name?"), 'name', { simpler: u('お{名前|なまえ}は{何|なん}ですか？', 'onamae wa nan desu ka', 'What is your name?') }),
    learner('name', 'Say your name: it is <me>', sayName('where'), ['Your name, then です.', 'desu-namae', '<me>…'], rescue(u('<me>さんですね。', '<me> san desu ne', '<Me>, is it?'), 'where')),
    partner('where', u('<me>さんですね。どこから{来|き}ましたか？', '<me> san desu ne. doko kara kimashita ka', '<Me>, then. Where are you from?'), 'from', { simpler: u('どこから{来|き}ましたか？', 'doko kara kimashita ka', 'Where are you from?') }),
    learner('from', 'You are from <from>. Say so', sayFrom('what'), ['The place, then “from”.', 'kara-kimashita', '<from>から…'], rescue(u('{外国|がいこく}からですね。', 'gaikoku kara desu ne', 'From abroad, then.'), 'what')),
    partner('what', u('いいですね。{何|なに}が{好|す}きですか？', 'ii desu ne. nani ga suki desu ka', 'Nice. What do you like?'), 'like', { simpler: u('{何|なに}が{好|す}きですか？', 'nani ga suki desu ka', 'What do you like?') }),
    learner('like', 'You like <like>. Say so', sayLike('share'), ['The thing, then が好きです.', 'ga-suki-desu', '<like>が…'], rescue(u('いろいろありますよね。', 'iroiro arimasu yo ne', 'There are so many things, aren’t there?'), 'share')),
    partner('share', u('わたしも<like>が{好|す}きです。<pick>と<pick.other>、どちらがいいですか？', 'watashi mo <like> ga suki desu. <pick> to <pick.other>, dochira ga ii desu ka', 'I like <like> too. <Pick> or <pick.other>, which would you like?'), 'pick', { simpler: u('<pick>ですか、<pick.other>ですか？', '<pick> desu ka, <pick.other> desu ka', '<Pick> or <pick.other>?') }),
    learner('pick', 'You would like <pick>. Say so', sayWant('enjoy'), ['The one you want, then がいいです.', 'ga-ii-desu', '<pick>が…'], rescue(u('じゃあ、<pick>にしますね。', 'jaa, <pick> ni shimasu ne', "I'll make it <pick>, then."), 'enjoy')),
    partner('enjoy', u('はい、どうぞ。', 'hai, douzo', 'Here you are.'), null),

    partner('where-first', u('こんにちは。どこから{来|き}ましたか？', 'konnichiwa. doko kara kimashita ka', 'Hello. Where are you from?'), 'from2', { simpler: u('どこから{来|き}ましたか？', 'doko kara kimashita ka', 'Where are you from?') }),
    learner('from2', 'You are from <from>. Say so', sayFrom('then-name'), ['The place, then “from”.', 'kara-kimashita', '<from>から…'], rescue(u('{外国|がいこく}からですね。', 'gaikoku kara desu ne', 'From abroad, then.'), 'then-name')),
    partner('then-name', u('そうですか。お{名前|なまえ}は？', 'sou desu ka. onamae wa', 'I see. And your name?'), 'name2', { simpler: u('お{名前|なまえ}は{何|なん}ですか？', 'onamae wa nan desu ka', 'What is your name?') }),
    learner('name2', 'Say your name: it is <me>', sayName('enjoy2'), ['Your name, then です.', 'desu-namae', '<me>…'], rescue(u('<me>さんですね。', '<me> san desu ne', '<Me>, is it?'), 'enjoy2')),
    partner('enjoy2', u('<me>さん、よろしくお{願|ねが}いします。', '<me> san, yoroshiku onegaishimasu', 'Good to meet you, <me>.'), null),

    partner('drink', u('<pick>と<pick.other>、どちらがいいですか？', '<pick> to <pick.other>, dochira ga ii desu ka', '<Pick> or <pick.other>, which would you like?'), 'pick2', { simpler: u('<pick>ですか、<pick.other>ですか？', '<pick> desu ka, <pick.other> desu ka', '<Pick> or <pick.other>?') }),
    learner('pick2', 'You would like <pick>. Say so', sayWant('then-like'), ['The one you want, then がいいです.', 'ga-ii-desu', '<pick>が…'], rescue(u('じゃあ、<pick>にしますね。', 'jaa, <pick> ni shimasu ne', "I'll make it <pick>, then."), 'then-like')),
    partner('then-like', u('はい、どうぞ。{何|なに}が{好|す}きですか？', 'hai, douzo. nani ga suki desu ka', 'Here you are. What do you like?'), 'like2', { simpler: u('{何|なに}が{好|す}きですか？', 'nani ga suki desu ka', 'What do you like?') }),
    learner('like2', 'You like <like>. Say so', sayLike('enjoy3'), ['The thing, then が好きです.', 'ga-suki-desu', '<like>が…'], rescue(u('いろいろありますよね。', 'iroiro arimasu yo ne', 'So many things, aren’t there?'), 'enjoy3')),
    partner('enjoy3', u('わたしも{好|す}きです。', 'watashi mo suki desu', 'I like that too.'), null),

    partner('name-again', u('すみません、お{名前|なまえ}は{何|なん}でしたか？', 'sumimasen, onamae wa nan deshita ka', 'Sorry, what was your name again?'), 'name3', { simpler: u('お{名前|なまえ}は？', 'onamae wa', 'Your name?') }),
    learner('name3', 'Say your name again: it is <me>', sayName('where'), ['Your name, then です.', 'desu-namae', '<me>…'], rescue(u('<me>さんですね。', '<me> san desu ne', '<Me>, is it?'), 'where')),
  ],
  twists: [
    { id: 'from-first', briefing: 'They ask where you are from before your name.', startTurnId: 'where-first' },
    { id: 'drinks', briefing: 'They start by offering a drink.', startTurnId: 'drink' },
    { id: 'forgot', briefing: 'They have already forgotten your name.', startTurnId: 'name-again' },
  ],
};

export default firstAbout;
