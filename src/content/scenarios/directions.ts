import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const directions: Scenario = {
  id: 'directions',
  briefing: "You're looking for the post office. Stop a passer-by, ask, and follow what they say.",
  partner: { name: '{通|とお}りがかりの{人|ひと}', role: 'Passer-by', register: 'polite' },
  registerNote: 'Strangers use polite です and ます with each other. Always start with すみません.',
  tips: [
    'A police box (交番) is the classic place to ask the way.',
    'Streets often have no names, so directions go by landmarks: コンビニの隣, 信号を右.',
  ],
  introduces: [
    chunk('wa-doko-desu-ka', '〜はどこですか', 'Where is 〜?', 'は, not を: the place is what you are talking about.', [
      u('{郵便局|ゆうびんきょく}はどこですか？', 'yuubinkyoku wa doko desu ka', 'Where is the post office?'),
    ]),
    chunk('massugu-itte', 'まっすぐ{行|い}って', 'Go straight and…', 'て-form strings the steps together.', [
      u('まっすぐ{行|い}って、{右|みぎ}です。', 'massugu itte, migi desu', 'Go straight, then it is on the right.'),
    ]),
    chunk('desu-ne', '〜ですね', '〜, right?', 'Repeating the key words back is how people check they heard.', [
      u('{二|ふた}つ{目|め}を{左|ひだり}ですね。', 'futatsume wo hidari desu ne', 'Left at the second one, right?'),
    ]),
  ],
  reviews: ['daijoubu-desu'],
  drills: [
    listenFor('catch-turn', ['massugu-itte'], 'Which way?', u('{次|つぎ}の{角|かど}を{左|ひだり}に{曲|ま}がってください。', 'tsugi no kado wo hidari ni magatte kudasai', 'Turn left at the next corner.'), ['Left at the next corner', 'Right at the next corner', 'Straight past it'], 0),
    shadow('shadow-where', ['wa-doko-desu-ka'], 'Ask where the station is.', u('すみません、{駅|えき}はどこですか？', 'sumimasen, eki wa doko desu ka', 'Excuse me, where is the station?')),
    build('build-where', ['wa-doko-desu-ka'], 'Ask where the toilet is.', u('トイレはどこですか？', 'toire wa doko desu ka', 'Where is the toilet?'), ['トイレ', 'は', 'どこ', 'ですか'], ['を', 'に'], 'は marks the thing you are looking for, then どこ.'),
    build('build-turn', ['massugu-itte'], 'Tell someone: go straight and turn right.', u('まっすぐ{行|い}って、{右|みぎ}に{曲|ま}がってください。', 'massugu itte, migi ni magatte kudasai', 'Go straight and turn right.'), ['まっすぐ', '{行|い}って', '{右|みぎ}', 'に', '{曲|ま}がってください'], ['で', 'は'], 'に marks the direction of the turn.'),
    swap('swap-place', ['wa-doko-desu-ka'], 'Now you need a convenience store.', '〜はどこですか', u('{駅|えき}はどこですか？', 'eki wa doko desu ka', 'Where is the station?'), u('コンビニはどこですか？', 'konbini wa doko desu ka', 'Where is a convenience store?')),
    respond('respond-check', ['desu-ne'], 'Check what you heard: right at the lights.', u('{信号|しんごう}を{右|みぎ}です。', 'shingou wo migi desu', 'Right at the lights.'), u('{信号|しんごう}を{右|みぎ}ですね。', 'shingou wo migi desu ne', 'Right at the lights, yes?'), [u('{右|みぎ}ですね。', 'migi desu ne', 'Right, yes?')]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('はい？', 'hai', 'Yes?'), 'ask'),
    learner(
      'ask',
      'Ask where the post office is',
      [
        ok('where', u('すみません、{郵便局|ゆうびんきょく}はどこですか？', 'sumimasen, yuubinkyoku wa doko desu ka', 'Excuse me, where is the post office?'), 'way', ['wa-doko-desu-ka']),
        ok('near', u('この{近|ちか}くに{郵便局|ゆうびんきょく}はありますか？', 'kono chikaku ni yuubinkyoku wa arimasu ka', 'Is there a post office near here?'), 'way'),
      ],
      ['Excuse yourself, name the place, ask where.', 'wa-doko-desu-ka', '{郵便局|ゆうびんきょく}は…'],
      rescue(u('{郵便局|ゆうびんきょく}ですか？', 'yuubinkyoku desu ka', 'The post office?'), 'way'),
    ),
    partner('way', u('この{道|みち}をまっすぐ{行|い}って、{二|ふた}つ{目|め}の{角|かど}を{左|ひだり}です。', 'kono michi wo massugu itte, futatsume no kado wo hidari desu', 'Go straight along this road, then left at the second corner.'), 'check', { simpler: u('まっすぐ{行|い}って、{二|ふた}つ{目|め}を{左|ひだり}。', 'massugu itte, futatsume wo hidari', 'Straight, second one, left.') }),
    learner(
      'check',
      'Check you heard it: left at the second corner',
      [
        ok('second-left', u('{二|ふた}つ{目|め}を{左|ひだり}ですね。', 'futatsume wo hidari desu ne', 'Left at the second, right?'), 'yes', ['desu-ne']),
        ok('second-corner', u('{二|ふた}つ{目|め}の{角|かど}を{左|ひだり}ですね。', 'futatsume no kado wo hidari desu ne', 'Left at the second corner, right?'), 'yes', ['desu-ne']),
        meh('say-again', u('もう{一度|いちど}お{願|ねが}いします。', 'mou ichido onegaishimasu', 'Once more, please.'), 'way', 'A very useful line. Next time try repeating what you did catch with ですね.'),
      ],
      ['Say the key words back and check with ね.', 'desu-ne', '{二|ふた}つ{目|め}を…'],
      rescue(u('{二|ふた}つ{目|め}を{左|ひだり}ですよ。', 'futatsume wo hidari desu yo', 'Left at the second one.'), 'yes'),
    ),
    partner('yes', u('そうです。コンビニの{隣|となり}ですよ。', 'sou desu. konbini no tonari desu yo', "That's right. It's next to the convenience store."), 'thank'),
    learner(
      'thank',
      'Thank them warmly',
      [
        ok('thanks', u('ありがとうございます。{助|たす}かりました。', 'arigatou gozaimasu. tasukarimashita', 'Thank you, that really helps.'), 'bye'),
        ok('thanks-short', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'bye'),
      ],
      ['Thank them, and say it helped.', 'desu-ne', 'ありがとう…'],
      rescue(u('お{気|き}をつけて。', 'oki wo tsukete', 'Take care.'), null),
    ),
    partner('bye', u('いいえ。お{気|き}をつけて。', 'iie. oki wo tsukete', "Not at all. Take care."), null),
    partner('far', u('{郵便局|ゆうびんきょく}ですか。{歩|ある}くと{遠|とお}いので、バスのほうが{早|はや}いですよ。', 'yuubinkyoku desu ka. aruku to tooi node, basu no hou ga hayai desu yo', "The post office? It's a long walk, so the bus is quicker."), 'bus'),
    learner(
      'bus',
      'Ask where the bus stop is',
      [ok('stop', u('バス{停|てい}はどこですか？', 'basutei wa doko desu ka', 'Where is the bus stop?'), 'there', ['wa-doko-desu-ka'])],
      ['Same question, new place.', 'wa-doko-desu-ka', 'バス{停|てい}は…'],
      rescue(u('バス{停|てい}はあそこです。', 'basutei wa asoko desu', 'The bus stop is over there.'), 'there'),
    ),
    partner('there', u('あそこの{信号|しんごう}の{前|まえ}です。', 'asoko no shingou no mae desu', 'In front of those lights over there.'), 'thank'),
  ],
  twists: [{ id: 'by-bus', briefing: "It turns out it's too far to walk.", startTurnId: 'far' }],
};

export default directions;
