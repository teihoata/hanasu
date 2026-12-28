import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const thanks = u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.');
const where = (next: string) => [
  ...oks('where', next, ['wa-doko-desu-ka'], u('すみません、<place>はどこですか？', 'sumimasen, <place> wa doko desu ka', 'Excuse me, where is <place.a>?'), u('<place>はどこですか？', '<place> wa doko desu ka', 'Where is <place.a>?')),
  meh('name-only', u('<place>は？', '<place> wa', '<Place>?'), next, 'Understood. どこですか on the end makes it a full, polite question.', ['wa-doko-desu-ka']),
];
const back = (next: string) => [
  ...oks('back', next, [], u('<way>ですね。', '<way> desu ne', '<Way>, right?'), u('<way>ですね。わかりました。', '<way> desu ne. wakarimashita', '<Way>, right? Got it.')),
  meh('bare', u('<way>。', '<way>', '<Way>.'), next, 'Clear. Adding ですね turns it into a friendly check.'),
];
const thank = (next: string | null) => oks('thanks', next, ['arigatou-gozaimasu'], thanks, u('わかりました。ありがとうございます。', 'wakarimashita. arigatou gozaimasu', 'Got it. Thank you.'));

const firstWhere: Scenario = {
  id: 'first-where',
  briefing: 'You need <place.a>. Stop someone, ask where it is, and check you caught the answer.',
  partner: { name: '{駅員|えきいん}さん', role: 'Station staff', register: 'polite' },
  registerNote: 'Station staff speak polite Japanese. The answer is usually one word and です.',
  tips: [
    'ここ is here, そこ is there by you, あそこ is over there.',
    '右 (migi) is right and 左 (hidari) is left.',
    'Start with すみません and people will stop for you.',
  ],
  slots: [
    slot('place', v('トイレ', 'toire', 'the toilet', { a: v('トイレ', 'toire', 'a toilet') }), v('{駅|えき}', 'eki', 'the station', { a: v('{駅|えき}', 'eki', 'the station') }), v('コンビニ', 'konbini', 'the convenience store', { a: v('コンビニ', 'konbini', 'a convenience store') }), v('バス{停|てい}', 'basutei', 'the bus stop', { a: v('バス{停|てい}', 'basutei', 'the bus stop') })),
    slot('way', v('あそこ', 'asoko', 'over there'), v('{右|みぎ}', 'migi', 'on the right'), v('{左|ひだり}', 'hidari', 'on the left'), v('ここ', 'koko', 'here'), v('そこ', 'soko', 'just there')),
  ],
  introduces: [
    chunk('wa-doko-desu-ka', '〜はどこですか', '〜 wa doko desu ka', 'Where is 〜?', 'Name the place, then は (said “wa”) to say what you are asking about, then どこ, “where”, and ですか for a polite question.', [u('トイレはどこですか？', 'toire wa doko desu ka', 'Where is the toilet?')]),
  ],
  reviews: ['sumimasen', 'arigatou-gozaimasu', 'desu-ne'],
  drills: [
    listenFor('catch-way', ['wa-doko-desu-ka'], 'Which way is it?', u('{左|ひだり}です。', 'hidari desu', "It's on the left."), ['On the left', 'On the right', 'Over there'], 0),
    shadow('shadow-where', ['wa-doko-desu-ka'], 'Ask where the toilet is.', u('すみません、トイレはどこですか？', 'sumimasen, toire wa doko desu ka', 'Excuse me, where is the toilet?')),
    shadow('shadow-way', [], 'Say “over there”.', u('あそこです。', 'asoko desu', "It's over there.")),
    build('build-where', ['wa-doko-desu-ka'], 'Ask where the station is.', u('{駅|えき}はどこですか？', 'eki wa doko desu ka', 'Where is the station?'), ['{駅|えき}', 'は', 'どこ', 'ですか'], ['を', 'に'], 'は marks what you are asking about, then どこ.'),
    swap('swap-place', ['wa-doko-desu-ka'], 'Now you need a convenience store.', '〜はどこですか', u('{駅|えき}はどこですか？', 'eki wa doko desu ka', 'Where is the station?'), u('コンビニはどこですか？', 'konbini wa doko desu ka', 'Where is the convenience store?')),
    respond('respond-help', ['wa-doko-desu-ka'], 'Ask where <place> is.', u('はい、どうしましたか？', 'hai, dou shimashita ka', 'Yes, what is the matter?'), u('<place>はどこですか？', '<place> wa doko desu ka', 'Where is <place.a>?'), [u('すみません、<place>はどこですか？', 'sumimasen, <place> wa doko desu ka', 'Excuse me, where is <place.a>?')], 8),
  ],
  recalls: [
    recall('lost-toilet', ['wa-doko-desu-ka'], 'A department store, and you are in a hurry: the toilet.', u('すみません、トイレはどこですか？', 'sumimasen, toire wa doko desu ka', 'Excuse me, where is the toilet?'), [u('トイレはどこですか？', 'toire wa doko desu ka', 'Where is the toilet?')]),
    recall('lost-station', ['wa-doko-desu-ka'], 'You can’t find the station. Ask a passer-by.', u('すみません、{駅|えき}はどこですか？', 'sumimasen, eki wa doko desu ka', 'Excuse me, where is the station?'), [u('{駅|えき}はどこですか？', 'eki wa doko desu ka', 'Where is the station?')]),
    recall('lost-exit', ['wa-doko-desu-ka'], 'Inside a big station, ask for the exit, 出口 (deguchi).', u('{出口|でぐち}はどこですか？', 'deguchi wa doko desu ka', 'Where is the exit?'), [u('すみません、{出口|でぐち}はどこですか？', 'sumimasen, deguchi wa doko desu ka', 'Excuse me, where is the exit?')]),
  ],
  startTurnId: 'what',
  turns: [
    partner('what', u('こんにちは。どうしましたか？', 'konnichiwa. dou shimashita ka', 'Hello. Can I help?'), 'ask', { simpler: u('どうしましたか？', 'dou shimashita ka', 'What is it?') }),
    learner('ask', 'Ask where <place> is', where('answer'), ['Name the place, then “where”.', 'wa-doko-desu-ka', '<place>は…'], rescue(u('<place>ですね。', '<place> desu ne', '<Place>, is it?'), 'answer')),
    partner('answer', u('<place>は<way>です。', '<place> wa <way> desu', '<Place> is <way>.'), 'check', { simpler: u('<way>です。', '<way> desu', "It's <way>.") }),
    learner('check', 'Check you caught which way', back('yes'), ['Say the word back, then ですね.', 'desu-ne', '<way>…'], rescue(u('<way>ですよ。', '<way> desu yo', "It's <way>."), 'yes'), { keys: ['<way>'] }),
    partner('yes', u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), 'thank'),
    learner('thank', 'Thank them', thank('welcome'), ['They helped you.', 'arigatou-gozaimasu', 'ありがとう…'], rescue(u('どういたしまして。', 'douitashimashite', "You're welcome."), 'welcome')),
    partner('welcome', u('いいえ。お{気|き}をつけて。', 'iie. oki wo tsukete', 'Not at all. Take care.'), null),

    partner('map', u('{地図|ちず}を{見|み}ますか？ <place>は<way>です。', 'chizu wo mimasu ka? <place> wa <way> desu', 'Shall we look at the map? <Place> is <way>.'), 'check', { simpler: u('<way>です。', '<way> desu', "It's <way>.") }),
    partner('busy', u('すみません、ちょっと{急|いそ}いでいます。どうしましたか？', 'sumimasen, chotto isoide imasu. dou shimashita ka', 'Sorry, I am in a bit of a hurry. What is it?'), 'ask', { simpler: u('どうしましたか？', 'dou shimashita ka', 'What is it?') }),
    partner('evening', u('こんばんは。どうしましたか？', 'konbanwa. dou shimashita ka', 'Good evening. Can I help?'), 'ask', { simpler: u('どうしましたか？', 'dou shimashita ka', 'What is it?') }),
  ],
  twists: [
    { id: 'evening', briefing: 'It is evening now, and the same station.', startTurnId: 'evening' },
    { id: 'busy', briefing: 'The staff are busy. Be quick and clear.', startTurnId: 'busy' },
    { id: 'map', briefing: 'They point at the map before you have asked.', startTurnId: 'map' },
  ],
};

export default firstWhere;
