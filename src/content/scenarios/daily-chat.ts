import type { Scenario } from '../../core/types.js';
import { build, chunk, en, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const dailyChat: Scenario = {
  id: 'daily-chat',
  briefing: 'Monday morning. You went to <trip> at the weekend, and your colleague Sato wants to hear about it.',
  partner: { name: '{佐藤|さとう}さん', role: 'Colleague', register: 'polite' },
  registerNote: 'Colleagues who are not close use です and ます. Friends would say 週末どうだった？ and 映画見たよ.',
  tips: [
    'Answer, add one detail, then ask back. That is what keeps small talk going.',
    'Little reactions (へえ, そうなんですね) show you are listening.',
    'To ask back, 佐藤さんは？ is enough. People avoid あなた.',
  ],
  slots: [
    slot('trip', v('{鎌倉|かまくら}', 'kamakura', 'Kamakura'), v('{箱根|はこね}', 'hakone', 'Hakone'), v('{京都|きょうと}', 'kyouto', 'Kyoto'), v('{日光|にっこう}', 'nikkou', 'Nikko'), v('{軽井沢|かるいざわ}', 'karuizawa', 'Karuizawa')),
    slot(
      'theirs',
      v('ずっと{家|いえ}で{寝|ね}ていました', 'zutto ie de nete imashita', 'I slept at home the whole time', { react: v('いいですね。ゆっくりできましたね。', 'ii desu ne. yukkuri dekimashita ne', 'Nice. You got a good rest.') }),
      v('{友達|ともだち}とバーベキューをしました', 'tomodachi to baabekyuu wo shimashita', 'I had a barbecue with friends', { react: v('いいですね。{楽|たの}しそうですね。', 'ii desu ne. tanoshisou desu ne', 'Nice. That sounds fun.') }),
      v('{子|こ}どもとプールに{行|い}ってきました', 'kodomo to puuru ni itte kimashita', 'I went to the pool with my kids', { react: v('いいですね。{楽|たの}しそうですね。', 'ii desu ne. tanoshisou desu ne', 'Nice. That sounds fun.') }),
    ),
    slot(
      'plan',
      v('{映画|えいが}を{見|み}る', 'eiga wo miru', 'see a film', { think: v('{映画|えいが}を{見|み}よう', 'eiga wo miyou', 'see a film'), masu: v('{映画|えいが}を{見|み}ます', 'eiga wo mimasu', "I'll see a film"), noun: v('{映画|えいが}を', 'eiga wo', 'a film') }),
      v('{買|か}い{物|もの}に{行|い}く', 'kaimono ni iku', 'go shopping', { think: v('{買|か}い{物|もの}に{行|い}こう', 'kaimono ni ikou', 'go shopping'), masu: v('{買|か}い{物|もの}に{行|い}きます', 'kaimono ni ikimasu', "I'll go shopping"), noun: v('{買|か}い{物|もの}に', 'kaimono ni', 'shopping') }),
      v('{家|いえ}で{料理|りょうり}をする', 'ie de ryouri wo suru', 'cook at home', { think: v('{家|いえ}で{料理|りょうり}をしよう', 'ie de ryouri wo shiyou', 'cook at home'), masu: v('{家|いえ}で{料理|りょうり}をします', 'ie de ryouri wo shimasu', "I'll cook at home"), noun: v('{家|いえ}で{料理|りょうり}を', 'ie de ryouri wo', 'cooking') }),
      v('{友達|ともだち}に{会|あ}う', 'tomodachi ni au', 'meet a friend', { think: v('{友達|ともだち}に{会|あ}おう', 'tomodachi ni aou', 'meet a friend'), masu: v('{友達|ともだち}に{会|あ}います', 'tomodachi ni aimasu', "I'll meet a friend"), noun: v('{友達|ともだち}に', 'tomodachi ni', 'a friend') }),
    ),
    slot('weather', v('{寒|さむ}い', 'samui', 'cold'), v('{暑|あつ}い', 'atsui', 'hot'), v('いい{天気|てんき}', 'ii tenki', 'lovely weather')),
    slot('noon', v('{十二時半|じゅうにじはん}', 'juuniji han', 'half past twelve'), v('{十二時|じゅうにじ}', 'juuniji', 'twelve'), v('{一時|いちじ}', 'ichiji', 'one')),
    slot('souvenir', v('{北海道|ほっかいどう}', 'hokkaidou', 'Hokkaido'), v('{沖縄|おきなわ}', 'okinawa', 'Okinawa'), v('{広島|ひろしま}', 'hiroshima', 'Hiroshima'), v('{金沢|かなざわ}', 'kanazawa', 'Kanazawa')),
    slot('good', en('It was wonderful'), en('It was great fun'), en('You had a lovely time')),
    way('afterHow', 'ask-back', 'ask-ate'),
  ],
  introduces: [
    chunk('ni-ittekimashita', '〜に{行|い}ってきました', '〜 ni itte kimashita', 'I went to 〜 (and came back)', 'Warmer than 行きました when telling someone about a trip.', [u('{京都|きょうと}に{行|い}ってきました。', 'kyouto ni itte kimashita', 'I went to Kyoto.')]),
    chunk('wa-dou-deshita-ka', '〜はどうでしたか', '〜 wa dou deshita ka', 'How was 〜?', 'どうですか is about now; どうでしたか about the past.', [u('{週末|しゅうまつ}はどうでしたか？', 'shuumatsu wa dou deshita ka', 'How was your weekend?')]),
    chunk('tsumori-desu', '〜つもりです', '〜 tsumori desu', 'I plan to 〜', 'Dictionary form plus つもりです: your own firm plan. 〜と思っています is softer, and very common.', [u('{映画|えいが}を{見|み}るつもりです。', 'eiga wo miru tsumori desu', "I'm planning to see a film.")]),
  ],
  reviews: ['desu-ne'],
  drills: [
    listenFor('catch-weekend', ['wa-dou-deshita-ka'], 'What is Sato asking?', u('{週末|しゅうまつ}は{何|なに}をしましたか？', 'shuumatsu wa nani wo shimashita ka', 'What did you do at the weekend?'), ['What you did at the weekend', 'What you will do tonight', 'Whether you slept well'], 0),
    shadow('shadow-went', ['ni-ittekimashita'], 'Say you went to the sea.', u('{海|うみ}に{行|い}ってきました。', 'umi ni itte kimashita', 'I went to the sea.')),
    build('build-film', ['tsumori-desu'], 'Say you plan to watch a film.', u('{映画|えいが}を{見|み}るつもりです。', 'eiga wo miru tsumori desu', 'I plan to watch a film.'), ['{映画|えいが}', 'を', '{見|み}る', 'つもりです'], ['に', '{見|み}ます'], 'Dictionary form (見る) before つもり, never 見ます.'),
    build('build-friend', ['ni-ittekimashita'], 'You went to Nara with a friend.', u('{友達|ともだち}と{奈良|なら}に{行|い}ってきました。', 'tomodachi to nara ni itte kimashita', 'I went to Nara with a friend.'), ['{友達|ともだち}', 'と', '{奈良|なら}', 'に', '{行|い}ってきました'], ['を', 'で'], 'と for who you went with, に for where.', [u('{奈良|なら}に{友達|ともだち}と{行|い}ってきました。', 'nara ni tomodachi to itte kimashita', 'I went to Nara with a friend.')]),
    swap('swap-how', ['wa-dou-deshita-ka'], 'Ask how the trip was.', '〜はどうでしたか', u('{週末|しゅうまつ}はどうでしたか？', 'shuumatsu wa dou deshita ka', 'How was the weekend?'), u('{旅行|りょこう}はどうでしたか？', 'ryokou wa dou deshita ka', 'How was the trip?')),
    respond('respond-fun', ['desu-ne'], 'It was fun. Say so.', u('どうでしたか？', 'dou deshita ka', 'How was it?'), u('とても{楽|たの}しかったです。', 'totemo tanoshikatta desu', 'It was great fun.'), [u('{楽|たの}しかったです。', 'tanoshikatta desu', 'It was fun.'), u('すごく{楽|たの}しかったです。', 'sugoku tanoshikatta desu', 'It was really fun.')]),
    shadow('shadow-plan', ['tsumori-desu'], 'Tell Sato your plan.', u('{週末|しゅうまつ}は<plan>つもりです。', 'shuumatsu wa <plan> tsumori desu', "I'm planning to <plan> at the weekend.")),
  ],
  recalls: [
    recall('been-trip', ['ni-ittekimashita'], 'Your neighbour asks what you did on your days off. You went to <trip>.', u('<trip>に{行|い}ってきました。', '<trip> ni itte kimashita', 'I went to <trip>.'), [u('<trip>に{行|い}きました。', '<trip> ni ikimashita', 'I went to <trip>.')]),
    recall('been-hotspring', ['ni-ittekimashita'], 'You look rested, says a colleague. Tell them: a hot spring.', u('{温泉|おんせん}に{行|い}ってきました。', 'onsen ni itte kimashita', 'I went to a hot spring.'), [u('{温泉|おんせん}に{行|い}ってきたんです。', 'onsen ni itte kita ndesu', 'I went to a hot spring, you see.'), u('{温泉|おんせん}に{行|い}きました。', 'onsen ni ikimashita', 'I went to a hot spring.')]),
    recall('how-trip', ['wa-dou-deshita-ka'], 'Sato is back from <souvenir>. Ask how it was.', u('<souvenir>はどうでしたか？', '<souvenir> wa dou deshita ka', 'How was <souvenir>?'), [u('{旅行|りょこう}はどうでしたか？', 'ryokou wa dou deshita ka', 'How was the trip?'), u('どうでしたか？', 'dou deshita ka', 'How was it?')]),
    recall('how-interview', ['wa-dou-deshita-ka'], 'A friend had an exam yesterday. Ask, politely, how it went.', u('{試験|しけん}はどうでしたか？', 'shiken wa dou deshita ka', 'How was the exam?'), [u('テストはどうでしたか？', 'tesuto wa dou deshita ka', 'How was the test?'), u('どうでしたか？', 'dou deshita ka', 'How was it?')]),
    recall('plan-weekend', ['tsumori-desu'], 'What are you up to at the weekend? Your plan: <plan>.', u('<plan>つもりです。', '<plan> tsumori desu', 'I plan to <plan>.'), [u('<plan.think>と{思|おも}っています。', '<plan.think> to omotte imasu', "I'm thinking of doing this: <plan>."), u('<plan>{予定|よてい}です。', '<plan> yotei desu', "I'm due to <plan>.")]),
    recall('plan-study', ['tsumori-desu'], 'Why the notebook? You are going to study Japanese every day.', u('{毎日|まいにち}{日本語|にほんご}を{勉強|べんきょう}するつもりです。', 'mainichi nihongo wo benkyou suru tsumori desu', 'I plan to study Japanese every day.'), [u('{毎日|まいにち}{日本語|にほんご}を{勉強|べんきょう}しようと{思|おも}っています。', 'mainichi nihongo wo benkyou shiyou to omotte imasu', "I'm thinking of studying Japanese every day."), u('{日本語|にほんご}を{毎日|まいにち}{勉強|べんきょう}するつもりです。', 'nihongo wo mainichi benkyou suru tsumori desu', 'I plan to study Japanese every day.')]),
  ],
  startTurnId: 'ask-weekend',
  turns: [
    partner('ask-weekend', u('おはようございます。{週末|しゅうまつ}はどうでしたか？', 'ohayou gozaimasu. shuumatsu wa dou deshita ka', 'Good morning. How was your weekend?'), 'answer-weekend', { variants: [u('おはようございます。{週末|しゅうまつ}はどこか{行|い}きましたか？', 'ohayou gozaimasu. shuumatsu wa dokoka ikimashita ka', 'Good morning. Did you go anywhere at the weekend?')], simpler: u('{週末|しゅうまつ}、{何|なに}をしましたか？', 'shuumatsu, nani wo shimashita ka', 'What did you do at the weekend?') }),
    learner(
      'answer-weekend',
      'Say you went to <trip>',
      [
        ok('went', u('<trip>に{行|い}ってきました。', '<trip> ni itte kimashita', 'I went to <trip>.'), 'how', ['ni-ittekimashita']),
        ok('went-nda', u('<trip>に{行|い}ってきたんです。', '<trip> ni itte kita ndesu', 'I went to <trip>, actually.'), 'how', ['ni-ittekimashita']),
        ok('went-plain', u('<trip>に{行|い}きました。', '<trip> ni ikimashita', 'I went to <trip>.'), 'how'),
        ok('went-fun', u('<trip>に{行|い}ってきました。{楽|たの}しかったです。', '<trip> ni itte kimashita. tanoshikatta desu', 'I went to <trip>. It was fun.'), 'how', ['ni-ittekimashita']),
      ],
      ['Where you went, and came back from.', 'ni-ittekimashita', '<trip>に…'],
      rescue(u('どこかに{行|い}きましたか？', 'dokoka ni ikimashita ka', 'Did you go anywhere?'), 'how'),
    ),
    partner('how', u('へえ、<trip>ですか。いいですね。どうでしたか？', 'hee, <trip> desu ka. ii desu ne. dou deshita ka', 'Oh, <trip>? Nice. How was it?'), 'answer-how', { simpler: u('どうでしたか？', 'dou deshita ka', 'How was it?') }),
    learner(
      'answer-how',
      '<good>, though crowded. Say as much as you can',
      [
        ...oks('fun-crowded', '<afterHow>', [], u('{楽|たの}しかったですけど、{人|ひと}が{多|おお}かったです。', 'tanoshikatta desu kedo, hito ga ookatta desu', 'It was fun, but there were lots of people.'), u('{人|ひと}が{多|おお}かったですけど、{楽|たの}しかったです。', 'hito ga ookatta desu kedo, tanoshikatta desu', 'There were lots of people, but it was fun.'), u('{楽|たの}しかったです。でも、{人|ひと}が{多|おお}かったです。', 'tanoshikatta desu. demo, hito ga ookatta desu', 'It was fun. But there were lots of people.')),
        ...oks('fun', '<afterHow>', [], u('とても{楽|たの}しかったです。', 'totemo tanoshikatta desu', 'It was great fun.'), u('{楽|たの}しかったです。', 'tanoshikatta desu', 'It was fun.'), u('すごくよかったです。', 'sugoku yokatta desu', 'It was really good.'), u('よかったです。', 'yokatta desu', 'It was good.'), u('とてもよかったです。', 'totemo yokatta desu', 'It was very good.')),
        meh('fun-deshita', u('{楽|たの}しいでした。', 'tanoshii deshita', 'It was fun.'), '<afterHow>', 'Understood. い-adjectives change themselves in the past: 楽しかったです.'),
        meh('ii-deshita', u('いいでした。', 'ii deshita', 'It was good.'), '<afterHow>', 'Understood. いい is irregular in the past: よかったです.'),
      ],
      ['“Fun” in the past is 楽しかった. For “but”, けど.', null, '{楽|たの}し…'],
      rescue(u('{楽|たの}しそうですね。', 'tanoshisou desu ne', 'Sounds fun.'), '<afterHow>'),
    ),
    partner('ask-ate', u('{何|なに}か{美味|おい}しいもの、{食|た}べましたか？', 'nanika oishii mono, tabemashita ka', 'Did you eat anything good?'), 'say-ate', { simpler: u('{何|なに}を{食|た}べましたか？', 'nani wo tabemashita ka', 'What did you eat?') }),
    learner(
      'say-ate',
      'You had soba. Say so',
      [
        ...oks('soba', 'ask-back', [], u('そばを{食|た}べました。', 'soba wo tabemashita', 'I had soba.'), u('はい、そばを{食|た}べました。{美味|おい}しかったです。', 'hai, soba wo tabemashita. oishikatta desu', 'Yes, I had soba. It was delicious.'), u('そばが{美味|おい}しかったです。', 'soba ga oishikatta desu', 'The soba was delicious.')),
        meh('soba-desu', u('そばです。', 'soba desu', "It's soba."), 'ask-back', 'They would follow. そばを食べました answers what they asked.'),
      ],
      ['What you ate, を, and “ate”.', null, 'そばを…'],
      rescue(u('やっぱり、そばですか？', 'yappari, soba desu ka', 'Soba, of course?'), 'ask-back'),
    ),
    partner('ask-back', u('そうなんですね。いいですねえ。', 'sou nan desu ne. ii desu nee', 'I see. How nice.'), 'your-turn'),
    learner(
      'your-turn',
      'Now ask about their weekend',
      [
        ok('how-weekend', u('{佐藤|さとう}さんの{週末|しゅうまつ}はどうでしたか？', 'satou san no shuumatsu wa dou deshita ka', 'How was your weekend, Sato?'), 'theirs', ['wa-dou-deshita-ka']),
        ok('satou-dou', u('{佐藤|さとう}さんはどうでしたか？', 'satou san wa dou deshita ka', 'How was yours, Sato?'), 'theirs', ['wa-dou-deshita-ka']),
        ...oks('and-you', 'theirs', [], u('{佐藤|さとう}さんは？', 'satou san wa', 'And you, Sato?'), u('{佐藤|さとう}さんは{何|なに}をしましたか？', 'satou san wa nani wo shimashita ka', 'What did you do, Sato?'), u('{佐藤|さとう}さんは{何|なに}をしていましたか？', 'satou san wa nani wo shite imashita ka', 'What were you up to, Sato?')),
        meh('anata', u('あなたの{週末|しゅうまつ}はどうでしたか？', 'anata no shuumatsu wa dou deshita ka', 'How was your weekend?'), 'theirs', 'People avoid あなた to someone they know. Use their name: 佐藤さん.', ['wa-dou-deshita-ka']),
      ],
      ['Use their name, not “you”.', 'wa-dou-deshita-ka', '{佐藤|さとう}さんの…'],
      rescue(u('{私|わたし}ですか？', 'watashi desu ka', 'Me?'), 'theirs'),
    ),
    partner('theirs', u('{私|わたし}は、<theirs>。', 'watashi wa, <theirs>', '<theirs>.'), 'react', { simpler: u('<theirs>。', '<theirs>', '<theirs>.') }),
    learner(
      'react',
      'React to what they did',
      [
        ok('react', u('<theirs.react>', '<theirs.react>', '<theirs.react>'), 'next-week'),
        ...oks('nice', 'next-week', [], u('いいですね。', 'ii desu ne', 'How nice.'), u('へえ、いいですね。', 'hee, ii desu ne', 'Oh, how nice.'), u('そうなんですね。', 'sou nan desu ne', 'Oh, I see.'), u('{楽|たの}しそうですね。', 'tanoshisou desu ne', 'That sounds fun.'), u('そうですか。いいですね。', 'sou desu ka. ii desu ne', 'Really? How nice.')),
      ],
      ['Two words and a ね will do: how nice.', 'desu-ne', 'いい…'],
      rescue(u('まあ、のんびりした{週末|しゅうまつ}でした。', 'maa, nonbiri shita shuumatsu deshita', 'Well, it was a relaxed weekend.'), 'next-week'),
    ),
    partner('next-week', u('{今度|こんど}の{週末|しゅうまつ}は、{何|なに}か{予定|よてい}がありますか？', 'kondo no shuumatsu wa, nanika yotei ga arimasu ka', 'Do you have any plans for this coming weekend?'), 'plan', { simpler: u('{週末|しゅうまつ}は{何|なに}をしますか？', 'shuumatsu wa nani wo shimasu ka', 'What will you do at the weekend?') }),
    learner(
      'plan',
      'Say you plan to <plan>',
      [
        ok('film', u('<plan>つもりです。', '<plan> tsumori desu', 'I plan to <plan>.'), 'bye', ['tsumori-desu']),
        ...oks('film-think', 'bye', [], u('<plan.think>と{思|おも}っています。', '<plan.think> to omotte imasu', "I'm thinking of this: <plan>."), u('<plan>{予定|よてい}です。', '<plan> yotei desu', "I'm due to <plan>."), u('<plan.masu>。', '<plan.masu>', '<plan.masu>.')),
      ],
      ['What you will do, plus the word for a plan.', 'tsumori-desu', '<plan.noun>…'],
      rescue(u('ゆっくりするのもいいですね。', 'yukkuri suru no mo ii desu ne', 'Taking it easy is good too.'), 'bye'),
    ),
    partner('bye', u('いいですね。じゃあ、{今週|こんしゅう}も{頑張|がんば}りましょう。', 'ii desu ne. jaa, konshuu mo ganbarimashou', "Nice. Well, let's have a good week."), null),

    partner('disagree', u('<trip>ですか。{人|ひと}が{多|おお}くて、{私|わたし}はちょっと{苦手|にがて}なんです。', '<trip> desu ka. hito ga ookute, watashi wa chotto nigate nan desu', "<Trip>? It's so crowded, I'm not really keen."), 'soften', { simpler: u('{私|わたし}はちょっと{苦手|にがて}です。', 'watashi wa chotto nigate desu', "I'm not so keen.") }),
    learner(
      'soften',
      'Agree it is crowded, but say you liked it',
      [
        ...oks('but-fun', 'your-turn-plain', ['desu-ne'], u('そうですね。でも、{楽|たの}しかったです。', 'sou desu ne. demo, tanoshikatta desu', 'True. Still, it was fun.'), u('{確|たし}かに{多|おお}いですね。でも、{楽|たの}しかったです。', 'tashika ni ooi desu ne. demo, tanoshikatta desu', 'It is busy. Still, it was fun.'), u('{確|たし}かに{多|おお}いですね。でも、{景色|けしき}がきれいでした。', 'tashika ni ooi desu ne. demo, keshiki ga kirei deshita', 'It is busy. But the views were lovely.'), u('{人|ひと}は{多|おお}いですね。でも、よかったですよ。', 'hito wa ooi desu ne. demo, yokatta desu yo', 'There are a lot of people. But it was good.')),
        meh('just-fun', u('でも、{楽|たの}しかったです。', 'demo, tanoshikatta desu', 'But it was fun.'), 'your-turn-plain', 'Fine, though starting with そうですね keeps it friendly.'),
      ],
      ['Agree first, then でも.', 'desu-ne', 'そうですね。でも…'],
      rescue(u('まあ、{人|ひと}それぞれですね。', 'maa, hito sorezore desu ne', 'Well, each to their own.'), 'your-turn-plain'),
    ),
    partner('your-turn-plain', u('なるほど。そう{聞|き}くと、{行|い}ってみたくなりますね。', 'naruhodo. sou kiku to, itte mitaku narimasu ne', 'I see. Put like that, it makes me want to go.'), 'your-turn'),

    partner('weather', u('おはようございます。{今日|きょう}は<weather>ですね。', 'ohayou gozaimasu. kyou wa <weather> desu ne', 'Good morning. <Weather> today, isn’t it.'), 'agree-weather', { simpler: u('<weather>ですね。', '<weather> desu ne', '<Weather>, isn’t it.') }),
    learner(
      'agree-weather',
      'Agree about the weather',
      [
        ...oks('weather', 'lunch', ['desu-ne'], u('{本当|ほんとう}に<weather>ですね。', 'hontou ni <weather> desu ne', '<Weather> indeed.'), u('そうですね。<weather>ですね。', 'sou desu ne. <weather> desu ne', "Yes, isn't it. <Weather>."), u('<weather>ですね。', '<weather> desu ne', '<Weather>, yes.')),
        ...oks('sou', 'lunch', ['desu-ne'], u('そうですね。', 'sou desu ne', "Yes, isn't it."), u('{本当|ほんとう}ですね。', 'hontou desu ne', 'It really is.')),
      ],
      ['Say their word back with ですね. Nobody wants a forecast.', 'desu-ne', '{本当|ほんとう}に…'],
      rescue(u('ね、{本当|ほんとう}に。', 'ne, hontou ni', 'It really is.'), 'lunch'),
    ),
    partner('lunch', u('そういえば、{今日|きょう}お{昼|ひる}、{一緒|いっしょ}にどうですか？', 'sou ieba, kyou ohiru, issho ni dou desu ka', 'By the way, how about lunch together today?'), 'answer-lunch', { simpler: u('{一緒|いっしょ}にお{昼|ひる}、{食|た}べませんか？', 'issho ni ohiru, tabemasen ka', 'Shall we have lunch together?') }),
    learner(
      'answer-lunch',
      'Say yes, or find a kind way to say no',
      [
        ...oks('yes', 'when-lunch', [], u('いいですね。{行|い}きましょう。', 'ii desu ne. ikimashou', "Nice. Let's go."), u('いいですね。', 'ii desu ne', 'Sounds good.'), u('はい、ぜひ。', 'hai, zehi', "Yes, I'd love to."), u('いいですね。ぜひ{行|い}きましょう。', 'ii desu ne. zehi ikimashou', "Nice. Let's do that.")),
        ...oks('no', 'another-time', [], u('すみません、{今日|きょう}はちょっと…。', 'sumimasen, kyou wa chotto', "Sorry, today's a little…"), u('すみません、{今日|きょう}はちょっと。また{今度|こんど}お{願|ねが}いします。', 'sumimasen, kyou wa chotto. mata kondo onegaishimasu', "Sorry, today's not great. Another time, please.")),
        meh('cant', u('{今日|きょう}は{行|い}けません。', 'kyou wa ikemasen', "I can't go today."), 'another-time', 'Clear, but flat. People leave it hanging: すみません、今日はちょっと…'),
      ],
      ['Yes is いいですね. A kind no is すみません、今日はちょっと…', null, 'いいですね。…'],
      rescue(u('{駅前|えきまえ}に{新|あたら}しい{店|みせ}ができたんですよ。', 'ekimae ni atarashii mise ga dekita ndesu yo', 'A new place has opened by the station.'), 'when-lunch'),
    ),
    partner('when-lunch', u('じゃあ、<noon>に{下|した}で{待|ま}ち{合|あ}わせましょう。', 'jaa, <noon> ni shita de machiawasemashou', "Then let's meet downstairs at <noon>."), 'check-lunch', { simpler: u('<noon>に、{下|した}で。', '<noon> ni, shita de', '<Noon>, downstairs.') }),
    learner(
      'check-lunch',
      'Check what time you are meeting',
      [
        ...oks('noon', 'see-you', ['desu-ne'], u('<noon>ですね。', '<noon> desu ne', '<Noon>, right?'), u('<noon>ですね。わかりました。', '<noon> desu ne. wakarimashita', '<Noon>, right? Got it.'), u('<noon>に{下|した}ですね。', '<noon> ni shita desu ne', '<Noon>, downstairs, right?')),
      ],
      ['Say the time back with ですね.', 'desu-ne', '<noon>…'],
      rescue(u('<noon>ですよ。', '<noon> desu yo', "It's <noon>."), 'see-you'),
      { keys: ['<noon>'] },
    ),
    partner('see-you', u('はい。じゃあ、また{後|あと}で。', 'hai. jaa, mata ato de', 'Yes. See you later, then.'), null),
    partner('another-time', u('そうですか。じゃあ、また{今度|こんど}。', 'sou desu ka. jaa, mata kondo', 'I see. Another time, then.'), null),

    partner('gift', u('これ、<souvenir>のお{土産|みやげ}です。よかったら、どうぞ。', 'kore, <souvenir> no omiyage desu. yokattara, douzo', "This is a little something from <souvenir>. Please have one, if you'd like."), 'take-gift', { simpler: u('<souvenir>のお{土産|みやげ}です。どうぞ。', '<souvenir> no omiyage desu. douzo', 'A souvenir from <souvenir>. Here you are.') }),
    learner(
      'take-gift',
      'Thank them and take one',
      [
        ...oks('thanks', 'enjoy', [], u('ありがとうございます。いただきます。', 'arigatou gozaimasu. itadakimasu', "Thank you. I'll have one."), u('わあ、ありがとうございます。', 'waa, arigatou gozaimasu', 'Oh, thank you.'), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('いいんですか？ ありがとうございます。', 'ii ndesu ka? arigatou gozaimasu', 'May I? Thank you.')),
        meh('sumimasen', u('すみません。', 'sumimasen', 'Oh, you shouldn’t have.'), 'enjoy', 'People do say it. Adding ありがとうございます makes it warmer.'),
      ],
      ['Thank them. いただきます works for sweets as well.', null, 'ありがとう…'],
      rescue(u('{一|ひと}つどうぞ。', 'hitotsu douzo', 'Go on, have one.'), 'enjoy'),
    ),
    partner('enjoy', u('{甘|あま}いので、コーヒーに{合|あ}いますよ。', 'amai node, koohii ni aimasu yo', "It's sweet, so it goes well with coffee."), 'ask-trip'),
    learner(
      'ask-trip',
      'They have been somewhere. Ask how that place was',
      [
        ...oks('trip', 'trip-good', ['wa-dou-deshita-ka'], u('<souvenir>はどうでしたか？', '<souvenir> wa dou deshita ka', 'How was <souvenir>?'), u('<souvenir>、どうでしたか？', '<souvenir>, dou deshita ka', 'How was <souvenir>?')),
        ...oks('trip-plain', 'trip-good', ['wa-dou-deshita-ka'], u('{旅行|りょこう}はどうでしたか？', 'ryokou wa dou deshita ka', 'How was the trip?'), u('どうでしたか？', 'dou deshita ka', 'How was it?')),
      ],
      ['The place was just before お土産. Then “how was it?”', 'wa-dou-deshita-ka', '<souvenir>は…'],
      rescue(u('<souvenir>、{初|はじ}めてだったんです。', '<souvenir>, hajimete datta ndesu', 'It was my first time in <souvenir>.'), 'trip-good'),
      { keys: ['<souvenir>'] },
    ),
    partner('trip-good', u('{食|た}べ{物|もの}が{美味|おい}しくて、{最高|さいこう}でしたよ。', 'tabemono ga oishikute, saikou deshita yo', 'The food was so good. It was fantastic.'), 'jealous'),
    learner(
      'jealous',
      'React: lucky them, or you’d like to go too',
      [
        ...oks('want', 'go-sometime', [], u('いいですね。{私|わたし}も{行|い}ってみたいです。', 'ii desu ne. watashi mo itte mitai desu', "How nice. I'd like to go too."), u('{私|わたし}も{行|い}ってみたいです。', 'watashi mo itte mitai desu', "I'd like to go too."), u('いいなあ。{行|い}ってみたいです。', 'ii naa. itte mitai desu', "Lucky you. I'd like to go."), u('{私|わたし}も{行|い}きたいです。', 'watashi mo ikitai desu', 'I want to go too.')),
        ...oks('nice', 'go-sometime', ['desu-ne'], u('いいですね。', 'ii desu ne', 'How nice.'), u('いいですね。{羨|うらや}ましいです。', 'ii desu ne. urayamashii desu', "How nice. I'm jealous.")),
      ],
      ['“I’d like to try going” is 行ってみたいです.', null, 'いいですね。…'],
      rescue(u('ぜひ{行|い}ってみてください。', 'zehi itte mite kudasai', 'Do go some time.'), 'go-sometime'),
    ),
    partner('go-sometime', u('ぜひ！ {写真|しゃしん}、{後|あと}で{見|み}せますね。', 'zehi! shashin, ato de misemasu ne', "Do! I'll show you the photos later."), null),
  ],
  twists: [
    { id: 'not-keen', briefing: 'You mention <trip>, and Sato isn’t a fan.', startTurnId: 'disagree' },
    { id: 'lunch', briefing: 'You meet Sato in the lift. It starts with the weather, as it always does.', startTurnId: 'weather' },
    { id: 'souvenir', briefing: 'Sato is back from a few days away, and has something for you.', startTurnId: 'gift' },
  ],
};

export default dailyChat;
