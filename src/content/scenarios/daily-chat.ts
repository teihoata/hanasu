import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const dailyChat: Scenario = {
  id: 'daily-chat',
  briefing: 'Monday morning. Your colleague Sato asks about your weekend, and you make plans for the next one.',
  partner: { name: '{佐藤|さとう}さん', role: 'Colleague', register: 'polite' },
  registerNote: 'Colleagues who are not close use です and ます. Friends would say 週末どうだった？ and 映画見たよ.',
  tips: [
    'Answer, add one detail, then ask back. That is what keeps small talk going.',
    'Little reactions (へえ, そうなんですね) show you are listening.',
  ],
  introduces: [
    chunk('ni-ittekimashita', '〜に{行|い}ってきました', 'I went to 〜 (and came back)', 'Warmer than 行きました when telling someone about a trip.', [
      u('{京都|きょうと}に{行|い}ってきました。', 'kyouto ni itte kimashita', 'I went to Kyoto.'),
    ]),
    chunk('wa-dou-deshita-ka', '〜はどうでしたか', 'How was 〜?', 'どうですか is about now; どうでしたか about the past.', [
      u('{週末|しゅうまつ}はどうでしたか？', 'shuumatsu wa dou deshita ka', 'How was your weekend?'),
    ]),
    chunk('tsumori-desu', '〜つもりです', 'I plan to 〜', 'Dictionary form plus つもりです. Softer and vaguer: 〜と思っています.', [
      u('{映画|えいが}を{見|み}るつもりです。', 'eiga wo miru tsumori desu', "I'm planning to see a film."),
    ]),
  ],
  reviews: ['desu-ne'],
  drills: [
    listenFor('catch-weekend', ['wa-dou-deshita-ka'], 'What is Sato asking?', u('{週末|しゅうまつ}は{何|なに}をしましたか？', 'shuumatsu wa nani wo shimashita ka', 'What did you do at the weekend?'), ['What you did at the weekend', 'What you will do tonight', 'Whether you slept well'], 0),
    shadow('shadow-went', ['ni-ittekimashita'], 'Say you went to the sea.', u('{海|うみ}に{行|い}ってきました。', 'umi ni itte kimashita', 'I went to the sea.')),
    build('build-film', ['tsumori-desu'], 'Say you plan to watch a film.', u('{映画|えいが}を{見|み}るつもりです。', 'eiga wo miru tsumori desu', 'I plan to watch a film.'), ['{映画|えいが}', 'を', '{見|み}る', 'つもりです'], ['に', '{見|み}ます'], 'Dictionary form (見る) before つもり, never 見ます.'),
    build('build-friend', ['ni-ittekimashita'], 'You went to Nara with a friend.', u('{友達|ともだち}と{奈良|なら}に{行|い}ってきました。', 'tomodachi to nara ni itte kimashita', 'I went to Nara with a friend.'), ['{友達|ともだち}', 'と', '{奈良|なら}', 'に', '{行|い}ってきました'], ['を', 'で'], 'と for who you went with, に for where.', [u('{奈良|なら}に{友達|ともだち}と{行|い}ってきました。', 'nara ni tomodachi to itte kimashita', 'I went to Nara with a friend.')]),
    swap('swap-how', ['wa-dou-deshita-ka'], 'Ask how the trip was.', '〜はどうでしたか', u('{週末|しゅうまつ}はどうでしたか？', 'shuumatsu wa dou deshita ka', 'How was the weekend?'), u('{旅行|りょこう}はどうでしたか？', 'ryokou wa dou deshita ka', 'How was the trip?')),
    respond('respond-fun', ['desu-ne'], 'It was fun. Say so.', u('どうでしたか？', 'dou deshita ka', 'How was it?'), u('とても{楽|たの}しかったです。', 'totemo tanoshikatta desu', 'It was great fun.'), [u('{楽|たの}しかったです。', 'tanoshikatta desu', 'It was fun.'), u('すごく{楽|たの}しかったです。', 'sugoku tanoshikatta desu', 'It was really fun.')]),
  ],
  startTurnId: 'ask-weekend',
  turns: [
    partner('ask-weekend', u('おはようございます。{週末|しゅうまつ}はどうでしたか？', 'ohayou gozaimasu. shuumatsu wa dou deshita ka', 'Good morning. How was your weekend?'), 'answer-weekend', { simpler: u('{週末|しゅうまつ}、{何|なに}をしましたか？', 'shuumatsu, nani wo shimashita ka', 'What did you do at the weekend?') }),
    learner(
      'answer-weekend',
      'Say you went to Kamakura',
      [
        ok('went', u('{鎌倉|かまくら}に{行|い}ってきました。', 'kamakura ni itte kimashita', 'I went to Kamakura.'), 'how', ['ni-ittekimashita']),
        ok('went-plain', u('{鎌倉|かまくら}に{行|い}きました。', 'kamakura ni ikimashita', 'I went to Kamakura.'), 'how'),
      ],
      ['Where you went, in the past.', 'ni-ittekimashita', '{鎌倉|かまくら}に…'],
      rescue(u('どこかに{行|い}きましたか。', 'dokoka ni ikimashita ka', 'Did you go anywhere?'), 'how'),
    ),
    partner('how', u('へえ、いいですね。どうでしたか？', 'hee, ii desu ne. dou deshita ka', 'Oh, nice. How was it?'), 'answer-how'),
    learner(
      'answer-how',
      'Say it was fun, though crowded',
      [
        ok('fun-crowded', u('{楽|たの}しかったですけど、{人|ひと}が{多|おお}かったです。', 'tanoshikatta desu kedo, hito ga ookatta desu', 'It was fun, but there were lots of people.'), 'ask-back'),
        ok('fun', u('とても{楽|たの}しかったです。', 'totemo tanoshikatta desu', 'It was great fun.'), 'ask-back'),
        meh('fun-deshita', u('{楽|たの}しいでした。', 'tanoshii deshita', 'It was fun.'), 'ask-back', 'Understood. い-adjectives change themselves in the past: 楽しかったです.'),
      ],
      ['Past form of “fun”, then です.', 'desu-ne', '{楽|たの}し…'],
      rescue(u('{楽|たの}しそうですね。', 'tanoshisou desu ne', 'Sounds fun.'), 'ask-back'),
    ),
    partner('ask-back', u('そうなんですね。', 'sou nan desu ne', 'I see.'), 'your-turn'),
    learner(
      'your-turn',
      'Ask about their weekend',
      [
        ok('how-weekend', u('{佐藤|さとう}さんの{週末|しゅうまつ}はどうでしたか？', 'satou san no shuumatsu wa dou deshita ka', 'How was your weekend, Sato?'), 'theirs', ['wa-dou-deshita-ka']),
        ok('and-you', u('{佐藤|さとう}さんは{何|なに}をしましたか？', 'satou san wa nani wo shimashita ka', 'What did you do, Sato?'), 'theirs'),
        meh('anata', u('あなたの{週末|しゅうまつ}はどうでしたか？', 'anata no shuumatsu wa dou deshita ka', 'How was your weekend?'), 'theirs', 'People avoid あなた to someone they know. Use their name: 佐藤さん.', ['wa-dou-deshita-ka']),
      ],
      ['Use their name, not “you”.', 'wa-dou-deshita-ka', '{佐藤|さとう}さんの…'],
      rescue(u('{私|わたし}は{家|いえ}にいました。', 'watashi wa ie ni imashita', 'I stayed at home.'), 'next-week'),
    ),
    partner('theirs', u('{私|わたし}はずっと{家|いえ}で{寝|ね}ていました。', 'watashi wa zutto ie de nete imashita', 'I slept at home the whole time.'), 'next-week'),
    partner('next-week', u('{来週|らいしゅう}の{週末|しゅうまつ}は{何|なに}をしますか？', 'raishuu no shuumatsu wa nani wo shimasu ka', 'What are you doing next weekend?'), 'plan'),
    learner(
      'plan',
      'Say you plan to see a film',
      [
        ok('film', u('{映画|えいが}を{見|み}るつもりです。', 'eiga wo miru tsumori desu', 'I plan to see a film.'), 'bye', ['tsumori-desu']),
        ok('film-think', u('{映画|えいが}を{見|み}ようと{思|おも}っています。', 'eiga wo miyou to omotte imasu', "I'm thinking of seeing a film."), 'bye'),
        meh('film-masu', u('{映画|えいが}を{見|み}ます。', 'eiga wo mimasu', "I'll see a film."), 'bye', 'Fine. つもりです makes clear it is a plan rather than a certainty.'),
      ],
      ['What you will do, plus the word for a plan.', 'tsumori-desu', '{映画|えいが}を…'],
      rescue(u('ゆっくりするのもいいですね。', 'yukkuri suru no mo ii desu ne', 'Taking it easy is good too.'), 'bye'),
    ),
    partner('bye', u('いいですね。じゃあ、{今週|こんしゅう}も{頑張|がんば}りましょう。', 'ii desu ne. jaa, konshuu mo ganbarimashou', "Nice. Well, let's have a good week."), null),
    partner('disagree', u('{鎌倉|かまくら}ですか。{人|ひと}が{多|おお}くて、{私|わたし}はちょっと{苦手|にがて}です。', 'kamakura desu ka. hito ga ookute, watashi wa chotto nigate desu', "Kamakura? It's so crowded, I'm not really keen."), 'soften'),
    learner(
      'soften',
      'Agree it is crowded, but say you liked it',
      [
        ok('but-fun', u('そうですね。でも、{楽|たの}しかったです。', 'sou desu ne. demo, tanoshikatta desu', 'True. Still, it was fun.'), 'next-week', ['desu-ne']),
        ok('crowded', u('{確|たし}かに{多|おお}いですね。でも、{海|うみ}がきれいでした。', 'tashika ni ooi desu ne. demo, umi ga kirei deshita', 'It is busy. But the sea was lovely.'), 'next-week', ['desu-ne']),
      ],
      ['Agree first, then でも.', 'desu-ne', 'そうですね。でも…'],
      rescue(u('まあ、{人|ひと}それぞれですね。', 'maa, hito sorezore desu ne', 'Well, each to their own.'), 'next-week'),
    ),
  ],
  twists: [{ id: 'not-keen', briefing: "This time Sato isn't a fan of where you went.", startTurnId: 'disagree' }],
};

export default dailyChat;
