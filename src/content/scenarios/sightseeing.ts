import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const sightseeing: Scenario = {
  id: 'sightseeing',
  briefing: 'You’re at a temple garden, on your <visit> in Japan, from <country>. Someone from the town is enjoying the view too. Get a photo taken, and chat.',
  partner: { name: '{地元|じもと}の{人|ひと}', role: 'Someone from the town', register: 'polite' },
  registerNote: 'Strangers use です and ます with each other, however friendly it gets.',
  tips: [
    'Told your Japanese is good? いえいえ、まだまだです is the answer everyone expects.',
    'Look for 撮影禁止 before you take a picture indoors: no photography.',
    'A remark about the view or the weather is a perfectly good way to start talking.',
  ],
  slots: [
    slot('country', v('カナダ', 'kanada', 'Canada'), v('ニュージーランド', 'nyuujiirando', 'New Zealand'), v('イギリス', 'igirisu', 'Britain'), v('オーストラリア', 'oosutoraria', 'Australia')),
    slot('visit', v('{初|はじ}めて', 'hajimete', 'first time', { my: v('{初|はじ}めて', 'hajimete', 'my first time') }), v('{二回目|にかいめ}', 'nikaime', 'second time', { my: v('{二回目|にかいめ}', 'nikaime', 'my second time') }), v('{三回目|さんかいめ}', 'sankaime', 'third time', { my: v('{三回目|さんかいめ}', 'sankaime', 'my third time') })),
    slot('sight', v('{紅葉|こうよう}', 'kouyou', 'the autumn leaves'), v('{桜|さくら}', 'sakura', 'the cherry blossom'), v('お{庭|にわ}', 'oniwa', 'the garden')),
    slot('view', v('{門|もん}', 'mon', 'the gate'), v('{池|いけ}', 'ike', 'the pond'), v('{橋|はし}', 'hashi', 'the bridge'), v('{山|やま}', 'yama', 'the mountains')),
    slot(
      'tip',
      v('{竹林|ちくりん}', 'chikurin', 'the bamboo grove', { when: v('{朝|あさ}', 'asa', 'in the morning') }),
      v('{展望台|てんぼうだい}', 'tenboudai', 'the lookout', { when: v('{夕方|ゆうがた}', 'yuugata', 'in the early evening') }),
      v('お{城|しろ}', 'oshiro', 'the castle', { when: v('{夜|よる}', 'yoru', 'at night') }),
    ),
    slot('allowed', v('お{庭|にわ}', 'oniwa', 'the garden'), v('{入口|いりぐち}', 'iriguchi', 'the entrance'), v('{二階|にかい}', 'nikai', 'the upper floor')),
    slot('closing', v('{四時半|よじはん}', 'yoji han', 'half past four'), v('{五時|ごじ}', 'goji', 'five'), v('{五時半|ごじはん}', 'goji han', 'half past five')),
    way('afterFrom', 'ask-first', 'praise'),
  ],
  introduces: [
    chunk('totte-moraemasu-ka', '{写真|しゃしん}を{撮|と}ってもらえますか', 'Could you take a photo for me?', 'て-form plus もらえますか asks anyone for a favour. Start with すみません.', [u('すみません、{写真|しゃしん}を{撮|と}ってもらえますか？', 'sumimasen, shashin wo totte moraemasu ka', 'Excuse me, could you take a photo for me?')]),
    chunk('kara-kimashita', '〜から{来|き}ました', "I'm from 〜", 'Literally “I came from”. Good for a country, a town or the next street.', [u('カナダから{来|き}ました。', 'kanada kara kimashita', "I'm from Canada.")]),
    chunk('hajimete-desu', '{初|はじ}めてです', "It's my first time", 'は marks what is new to you: 日本は初めてです. The second time is 二回目.', [u('{日本|にほん}は{初|はじ}めてです。', 'nihon wa hajimete desu', "It's my first time in Japan.")]),
  ],
  reviews: ['temo-ii-desu-ka', 'onegaishimasu', 'desu-ne', 'daijoubu-desu'],
  drills: [
    listenFor('catch-from', ['kara-kimashita'], 'What do they want to know?', u('どちらからいらっしゃったんですか？', 'dochira kara irasshatta ndesu ka', 'Where have you come from?'), ['Where you’re from', 'Where you’re going', 'How long you’re staying'], 0),
    shadow('shadow-photo', ['totte-moraemasu-ka'], 'Ask a stranger to take your photo.', u('すみません、{写真|しゃしん}を{撮|と}ってもらえますか？', 'sumimasen, shashin wo totte moraemasu ka', 'Excuse me, could you take a photo for me?')),
    build('build-from', ['kara-kimashita'], 'Say you’re from <country>.', u('<country>から{来|き}ました。', '<country> kara kimashita', "I'm from <country>."), ['<country>', 'から', '{来|き}ました'], ['まで', 'に'], 'から is where you started from.'),
    build('build-first', ['hajimete-desu'], 'It’s your first time in Kyoto.', u('{京都|きょうと}は{初|はじ}めてです。', 'kyouto wa hajimete desu', "It's my first time in Kyoto."), ['{京都|きょうと}', 'は', '{初|はじ}めて', 'です'], ['に', 'を'], 'は, not に: the place is the topic, and “first time” is what you say about it.'),
    swap('swap-first', ['hajimete-desu'], 'Now it’s your first go at tempura.', '〜は{初|はじ}めてです', u('{日本|にほん}は{初|はじ}めてです。', 'nihon wa hajimete desu', "It's my first time in Japan."), u('{天|てん}ぷらは{初|はじ}めてです。', 'tenpura wa hajimete desu', "It's my first time having tempura.")),
    respond('respond-good', ['desu-ne'], 'They praise your Japanese. Be modest.', u('{日本語|にほんご}、お{上手|じょうず}ですね。', 'nihongo, ojouzu desu ne', 'Your Japanese is very good.'), u('いえいえ、まだまだです。', 'ieie, madamada desu', 'Oh no, I have a long way to go.'), [u('まだまだです。', 'madamada desu', 'I have a long way to go.'), u('ありがとうございます。まだまだです。', 'arigatou gozaimasu. madamada desu', 'Thank you. I have a long way to go.'), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.')]),
    shadow('shadow-from', ['kara-kimashita'], 'Say where you’re from.', u('<country>から{来|き}ました。', '<country> kara kimashita', "I'm from <country>.")),
  ],
  recalls: [
    recall('photo-tower', ['totte-moraemasu-ka'], 'Tokyo Tower is lit up behind you and nobody is with you. Stop a passer-by.', u('すみません、{写真|しゃしん}を{撮|と}ってもらえますか？', 'sumimasen, shashin wo totte moraemasu ka', 'Excuse me, could you take a photo for me?'), [u('{写真|しゃしん}を{撮|と}ってもらえますか？', 'shashin wo totte moraemasu ka', 'Could you take a photo for me?'), u('すみません、{写真|しゃしん}を{撮|と}っていただけますか？', 'sumimasen, shashin wo totte itadakemasu ka', 'Excuse me, could you possibly take a photo for me?'), u('すみません、{写真|しゃしん}をお{願|ねが}いします。', 'sumimasen, shashin wo onegaishimasu', 'Excuse me, a photo, please.')]),
    recall('photo-again', ['totte-moraemasu-ka'], 'Your eyes were shut. Ask for one more.', u('もう{一枚|いちまい}{撮|と}ってもらえますか？', 'mou ichimai totte moraemasu ka', 'Could you take one more?'), [u('すみません、もう{一枚|いちまい}{撮|と}ってもらえますか？', 'sumimasen, mou ichimai totte moraemasu ka', 'Sorry, could you take one more?'), u('もう{一枚|いちまい}お{願|ねが}いします。', 'mou ichimai onegaishimasu', 'One more, please.'), u('すみません、もう{一枚|いちまい}お{願|ねが}いします。', 'sumimasen, mou ichimai onegaishimasu', 'Sorry, one more, please.')]),
    recall('from-bar', ['kara-kimashita'], 'The person beside you at a counter asks where you’re from. It’s <country>.', u('<country>から{来|き}ました。', '<country> kara kimashita', "I'm from <country>."), [u('<country>です。', '<country> desu', '<Country>.'), u('<country>から{来|き}たんです。', '<country> kara kita ndesu', "I'm from <country>.")]),
    recall('from-osaka', ['kara-kimashita'], 'You’ve taken the train over from Osaka for the day. An innkeeper asks where you’ve come from.', u('{大阪|おおさか}から{来|き}ました。', 'oosaka kara kimashita', "I've come from Osaka."), [u('{今日|きょう}は{大阪|おおさか}から{来|き}ました。', 'kyou wa oosaka kara kimashita', "I've come from Osaka today."), u('{大阪|おおさか}からです。', 'oosaka kara desu', 'From Osaka.')]),
    recall('first-hotspring', ['hajimete-desu'], 'At a hot spring, someone sees you looking lost. Tell them you’ve never been to one.', u('{温泉|おんせん}は{初|はじ}めてです。', 'onsen wa hajimete desu', "It's my first time at a hot spring."), [u('{初|はじ}めてです。', 'hajimete desu', "It's my first time."), u('{温泉|おんせん}は{初|はじ}めてなんです。', 'onsen wa hajimete nan desu', "It's my first time at a hot spring, you see."), u('{初|はじ}めてなんです。', 'hajimete nan desu', "It's my first time, you see.")]),
    recall('first-shop', ['hajimete-desu'], 'The barber asks if you’ve been to this shop before. You haven’t.', u('いいえ、{初|はじ}めてです。', 'iie, hajimete desu', "No, it's my first time."), [u('{初|はじ}めてです。', 'hajimete desu', "It's my first time."), u('この{店|みせ}は{初|はじ}めてです。', 'kono mise wa hajimete desu', "It's my first time in this shop.")]),
  ],
  startTurnId: 'lovely',
  turns: [
    partner('lovely', u('<sight>、きれいですねえ。', '<sight>, kirei desu nee', '<Sight>: how beautiful.'), 'agree', { variants: [u('いやあ、<sight>がきれいですねえ。', 'iyaa, <sight> ga kirei desu nee', 'My, <sight>. How beautiful.')], simpler: u('きれいですね。', 'kirei desu ne', 'Beautiful, isn’t it?') }),
    learner(
      'agree',
      'A stranger remarks on the view. Agree',
      [
        ...oks('agree', 'best-season', ['desu-ne'], u('{本当|ほんとう}にきれいですね。', 'hontou ni kirei desu ne', "It really is beautiful."), u('そうですね。', 'sou desu ne', 'Yes, isn’t it?'), u('きれいですね。', 'kirei desu ne', 'It’s beautiful.'), u('そうですね。すごくきれいですね。', 'sou desu ne. sugoku kirei desu ne', "Yes, isn't it? It's so beautiful.")),
        ok('agree-nee', u('{本当|ほんとう}ですね。', 'hontou desu ne', 'It really is.'), 'best-season', ['desu-ne']),
      ],
      ['Say their word back: きれい, with ですね.', 'desu-ne', '{本当|ほんとう}に…'],
      rescue(u('ね、{本当|ほんとう}に。', 'ne, hontou ni', 'It really is.'), 'best-season'),
    ),
    partner('best-season', u('ええ、{今|いま}がちょうどいい{時期|じき}ですよ。', 'ee, ima ga choudo ii jiki desu yo', 'Yes, this is just the time to come.'), 'ask-photo', { simpler: u('{今|いま}が{一番|いちばん}いいですよ。', 'ima ga ichiban ii desu yo', 'Now is the best time.') }),
    learner(
      'ask-photo',
      'They seem kind. Ask them to take your photo',
      [
        ...oks('photo', 'frame-it', ['totte-moraemasu-ka'], u('すみません、{写真|しゃしん}を{撮|と}ってもらえますか？', 'sumimasen, shashin wo totte moraemasu ka', 'Excuse me, could you take a photo for me?'), u('{写真|しゃしん}を{撮|と}ってもらえますか？', 'shashin wo totte moraemasu ka', 'Could you take a photo for me?'), u('すみません、{写真|しゃしん}を{撮|と}っていただけますか？', 'sumimasen, shashin wo totte itadakemasu ka', 'Excuse me, could you possibly take a photo for me?')),
        ok('photo-please', u('すみません、{写真|しゃしん}をお{願|ねが}いします。', 'sumimasen, shashin wo onegaishimasu', 'Excuse me, a photo, please.'), 'frame-it', ['onegaishimasu']),
        meh('photo-kudasai', u('{写真|しゃしん}を{撮|と}ってください。', 'shashin wo totte kudasai', 'Take a photo, please.'), 'frame-it', 'Understood, though it sounds like an order. もらえますか asks.', ['totte-moraemasu-ka']),
      ],
      ['A photo, を, and “could you take?”', 'totte-moraemasu-ka', 'すみません、{写真|しゃしん}…'],
      rescue(u('{写真|しゃしん}、{撮|と}りましょうか？', 'shashin, torimashou ka', 'Shall I take your photo?'), 'frame-it'),
    ),
    partner('frame-it', u('いいですよ。{後|うし}ろの<view>も{入|い}れましょうか？', 'ii desu yo. ushiro no <view> mo iremashou ka', 'Of course. Shall I get <view> behind you in as well?'), 'yes-include', { simpler: u('<view>も{入|い}れますか？', '<view> mo iremasu ka', 'With <view> as well?') }),
    learner(
      'yes-include',
      'Good idea. Yes, please',
      [
        ok('yes', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'cheese', ['onegaishimasu']),
        ...oks('view-too', 'cheese', ['onegaishimasu'], u('<view>もお{願|ねが}いします。', '<view> mo onegaishimasu', '<View> too, please.'), u('はい、<view>もお{願|ねが}いします。', 'hai, <view> mo onegaishimasu', 'Yes, <view> too, please.')),
        ok('nice', u('いいですね。お{願|ねが}いします。', 'ii desu ne. onegaishimasu', 'Nice. Yes, please.'), 'cheese', ['onegaishimasu']),
      ],
      ['入れる is “put in”: here, in the picture. Accept.', 'onegaishimasu', 'はい、…'],
      rescue(u('じゃあ、{入|い}れておきますね。', 'jaa, irete okimasu ne', "I'll get it in, then."), 'cheese'),
    ),
    partner('cheese', u('はい、{撮|と}りますよ。はい、チーズ！ …{確認|かくにん}してください。', 'hai, torimasu yo. hai, chiizu! kakunin shite kudasai', 'Here we go. Say cheese! … Have a look.'), 'thank-photo', { simpler: u('はい、チーズ！ どうですか？', 'hai, chiizu! dou desu ka', 'Say cheese! How is it?') }),
    learner(
      'thank-photo',
      'They hand your phone back. It’s a good one: thank them',
      [
        ...oks('thanks', 'where-from', [], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('ありがとうございます。{完璧|かんぺき}です。', 'arigatou gozaimasu. kanpeki desu', "Thank you. It's perfect."), u('いい{写真|しゃしん}ですね。ありがとうございます。', 'ii shashin desu ne. arigatou gozaimasu', "What a nice photo. Thank you."), u('ありがとうございます。とてもいいです。', 'arigatou gozaimasu. totemo ii desu', "Thank you. It's very good.")),
      ],
      ['Thank you, and a word about the photo if you can.', null, 'ありがとう…'],
      rescue(u('きれいに{撮|と}れましたよ。', 'kirei ni toremashita yo', 'It came out nicely.'), 'where-from'),
    ),
    partner('where-from', u('いえいえ。どちらからいらっしゃったんですか？', 'ieie. dochira kara irasshatta ndesu ka', 'Not at all. Where have you come from?'), 'say-from', { variants: [u('いえいえ。お{国|くに}はどちらですか？', 'ieie. okuni wa dochira desu ka', 'Not at all. Which country are you from?')], simpler: u('どこから{来|き}ましたか？', 'doko kara kimashita ka', 'Where are you from?') }),
    learner(
      'say-from',
      'You’re from <country>',
      [
        ok('from', u('<country>から{来|き}ました。', '<country> kara kimashita', "I'm from <country>."), '<afterFrom>', ['kara-kimashita']),
        ...oks('from-alt', '<afterFrom>', [], u('<country>です。', '<country> desu', '<Country>.'), u('<country>からです。', '<country> kara desu', 'From <country>.')),
      ],
      ['The country, “from”, and “came”.', 'kara-kimashita', '<country>から…'],
      rescue(u('{海外|かいがい}からですか？', 'kaigai kara desu ka', 'From abroad?'), '<afterFrom>'),
    ),
    partner('praise', u('へえ、<country>！ {日本語|にほんご}、お{上手|じょうず}ですね。', 'hee, <country>! nihongo, ojouzu desu ne', 'Oh, <country>! Your Japanese is very good.'), 'modest', { simpler: u('{日本語|にほんご}、{上手|じょうず}ですね。', 'nihongo, jouzu desu ne', 'Your Japanese is good.') }),
    learner(
      'modest',
      'They praise your Japanese. Wave it away, the way people do',
      [
        ...oks('modest', 'ask-first', [], u('いえいえ、まだまだです。', 'ieie, madamada desu', 'Oh no, I have a long way to go.'), u('まだまだです。', 'madamada desu', 'I have a long way to go.'), u('ありがとうございます。まだまだです。', 'arigatou gozaimasu. madamada desu', 'Thank you. I have a long way to go.'), u('いえいえ、そんなことないです。', 'ieie, sonna koto nai desu', 'Oh no, not at all.'), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.')),
      ],
      ['“Still, still”: まだまだ. You have a way to go.', null, 'いえいえ、…'],
      rescue(u('いやいや、{本当|ほんとう}に。', 'iyaiya, hontou ni', 'No, really.'), 'ask-first'),
    ),
    partner('ask-first', u('{日本|にほん}は{初|はじ}めてですか？', 'nihon wa hajimete desu ka', 'Is it your first time in Japan?'), 'say-first', { variants: [u('{日本|にほん}には、よくいらっしゃるんですか？', 'nihon ni wa, yoku irassharu ndesu ka', 'Do you come to Japan often?')] }),
    learner(
      'say-first',
      'This is your <visit> here',
      [
        ...oks('first', 'recommend', ['hajimete-desu'], u('<visit>です。', '<visit> desu', "It's <visit.my>."), u('{日本|にほん}は<visit>です。', 'nihon wa <visit> desu', "It's <visit.my> in Japan."), u('<visit>なんです。', '<visit> nan desu', "It's <visit.my>, actually.")),
      ],
      ['First time: 初めて. After that: 二回目, 三回目…', 'hajimete-desu', '{日本|にほん}は…'],
      rescue(u('{旅行|りょこう}は{楽|たの}しいですよね。', 'ryokou wa tanoshii desu yo ne', "Travelling is fun, isn't it?"), 'recommend'),
    ),
    partner('recommend', u('そうですか。それなら、<tip>もおすすめですよ。<tip.when>が{一番|いちばん}きれいです。', 'sou desu ka. sore nara, <tip> mo osusume desu yo. <tip.when> ga ichiban kirei desu', "I see. In that case, I'd recommend <tip> too. It's most beautiful <tip.when>."), 'check-tip', { simpler: u('<tip>もいいですよ。<tip.when>がきれいです。', '<tip> mo ii desu yo. <tip.when> ga kirei desu', '<Tip> is nice too, <tip.when>.') }),
    learner(
      'check-tip',
      'A local’s tip. Check what time of day is best',
      [
        ...oks('tip', 'enjoy', ['desu-ne'], u('<tip.when>ですね。{行|い}ってみます。', '<tip.when> desu ne. itte mimasu', "<Tip.when>, right? I'll go and see."), u('<tip.when>ですね。ありがとうございます。', '<tip.when> desu ne. arigatou gozaimasu', '<Tip.when>, right? Thank you.'), u('<tip.when>ですね。', '<tip.when> desu ne', '<Tip.when>, right?')),
      ],
      ['朝, 夕方 or 夜? Say it back with ですね.', 'desu-ne', '<tip.when>…'],
      rescue(u('<tip.when>がいいですよ。', '<tip.when> ga ii desu yo', '<Tip.when> is best.'), 'enjoy'),
      { keys: ['<tip.when>'] },
    ),
    partner('enjoy', u('ええ、ぜひ。{楽|たの}しんでくださいね。', 'ee, zehi. tanoshinde kudasai ne', 'Yes, do. Enjoy yourself.'), null),

    partner('asked', u('すみません、{写真|しゃしん}を{撮|と}ってもらえますか？', 'sumimasen, shashin wo totte moraemasu ka', 'Excuse me, could you take a photo for us?'), 'sure', { simpler: u('{写真|しゃしん}、お{願|ねが}いできますか？', 'shashin, onegai dekimasu ka', 'Could you take a photo?') }),
    learner(
      'sure',
      'This time they’re asking you. Of course',
      [
        ...oks('sure', 'with-view', [], u('はい、いいですよ。', 'hai, ii desu yo', 'Yes, of course.'), u('いいですよ。', 'ii desu yo', 'Of course.'), u('もちろんです。', 'mochiron desu', 'Certainly.'), u('はい、もちろん。', 'hai, mochiron', 'Yes, certainly.'), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine.")),
      ],
      ['いいですよ says yes to a favour.', null, 'はい、…'],
      rescue(u('ここを{押|お}すだけです。', 'koko wo osu dake desu', 'You just press here.'), 'with-view'),
    ),
    partner('with-view', u('ありがとうございます。{後|うし}ろの<view>も{入|い}れてもらえますか？', 'arigatou gozaimasu. ushiro no <view> mo irete moraemasu ka', 'Thank you. Could you get <view> behind us in too?'), 'check-view', { simpler: u('<view>もお{願|ねが}いします。', '<view> mo onegaishimasu', '<View> too, please.') }),
    learner(
      'check-view',
      'They want something in the picture. Check what',
      [
        ...oks('view', 'one-more', ['desu-ne'], u('<view>ですね。わかりました。', '<view> desu ne. wakarimashita', '<View>, right? Got it.'), u('<view>ですね。', '<view> desu ne', '<View>, right?'), u('<view>もですね。', '<view> mo desu ne', '<View> too, right?')),
      ],
      ['後ろの… is “the … behind”. Say the thing back with ですね.', 'desu-ne', '<view>…'],
      rescue(u('あの<view>です。', 'ano <view> desu', 'That one there: <view>.'), 'one-more'),
      { keys: ['<view>'] },
    ),
    partner('one-more', u('はい、お{願|ねが}いします！', 'hai, onegaishimasu!', 'Yes, please!'), 'count-in'),
    learner(
      'count-in',
      'They’re posing. Tell them you’re taking it',
      [
        ...oks('taking', 'their-thanks', [], u('はい、{撮|と}ります。はい、チーズ！', 'hai, torimasu. hai, chiizu', 'Right, here goes. Say cheese!'), u('{撮|と}りますよ。はい、チーズ！', 'torimasu yo. hai, chiizu', "I'm taking it. Say cheese!"), u('はい、チーズ！', 'hai, chiizu', 'Say cheese!'), u('じゃあ、{撮|と}りますね。', 'jaa, torimasu ne', "I'll take it, then.")),
      ],
      ['Cheese is チーズ here as well.', null, 'はい、チー…'],
      rescue(u('いつでもどうぞ！', 'itsudemo douzo', 'Whenever you’re ready!'), 'their-thanks'),
    ),
    partner('their-thanks', u('ありがとうございます！ {旅行|りょこう}ですか？ {楽|たの}しんでくださいね。', 'arigatou gozaimasu! ryokou desu ka? tanoshinde kudasai ne', 'Thank you! Are you travelling? Have a lovely time.'), null),

    partner('no-photos', u('すみません、ここは{撮影|さつえい}{禁止|きんし}なんです。', 'sumimasen, koko wa satsuei kinshi nan desu', "I'm sorry, photos aren't allowed here."), 'apologise', { simpler: u('ここで{写真|しゃしん}を{撮|と}らないでください。', 'koko de shashin wo toranaide kudasai', "Please don't take photos here.") }),
    learner(
      'apologise',
      'You’ve done something you shouldn’t have. Apologise; you didn’t know',
      [
        ...oks('sorry', 'where-allowed', [], u('すみません、{知|し}りませんでした。', 'sumimasen, shirimasen deshita', "I'm sorry, I didn't know."), u('あ、すみません。{知|し}りませんでした。', 'a, sumimasen. shirimasen deshita', "Oh, I'm sorry. I didn't know."), u('すみません、{知|し}らなかったんです。', 'sumimasen, shiranakatta ndesu', "I'm sorry, I didn't know."), u('すみませんでした。', 'sumimasen deshita', "I'm sorry about that.")),
      ],
      ['撮影禁止 is “no photography”. “I didn’t know” is 知りませんでした.', null, 'すみません、…'],
      rescue(u('いえいえ、{大丈夫|だいじょうぶ}ですよ。', 'ieie, daijoubu desu yo', "It's quite all right."), 'where-allowed'),
    ),
    partner('where-allowed', u('いえいえ。<allowed>なら、{撮|と}っていただけますよ。', 'ieie. <allowed> nara, totte itadakemasu yo', "Not to worry. You're welcome to take them at <allowed>."), 'check-allowed', { simpler: u('<allowed>なら、いいですよ。', '<allowed> nara, ii desu yo', "At <allowed> it's all right.") }),
    learner(
      'check-allowed',
      'So there is a place where it’s fine. Check where',
      [
        ok('may', u('<allowed>なら、{撮|と}ってもいいですか？', '<allowed> nara, totte mo ii desu ka', 'So I may take photos at <allowed>?'), 'allowed-yes', ['temo-ii-desu-ka']),
        ok('may-de', u('<allowed>で{撮|と}ってもいいですか？', '<allowed> de totte mo ii desu ka', 'May I take photos at <allowed>?'), 'allowed-yes', ['temo-ii-desu-ka']),
        ...oks('allowed', 'allowed-yes', ['desu-ne'], u('<allowed>ですね。わかりました。', '<allowed> desu ne. wakarimashita', '<Allowed>, right? Got it.'), u('<allowed>ですね。ありがとうございます。', '<allowed> desu ne. arigatou gozaimasu', '<Allowed>, right? Thank you.')),
      ],
      ['なら is “if it’s…”. Say the place back, and ask if you may.', 'temo-ii-desu-ka', '<allowed>なら…'],
      rescue(u('<allowed>はどうぞ、ご{自由|じゆう}に。', '<allowed> wa douzo, gojiyuu ni', '<Allowed> is fine. Please go ahead.'), 'allowed-yes'),
      { keys: ['<allowed>'] },
    ),
    partner('allowed-yes', u('はい、どうぞ。いい{写真|しゃしん}が{撮|と}れるといいですね。', 'hai, douzo. ii shashin ga toreru to ii desu ne', 'Yes, please do. I hope you get a good one.'), null),

    partner('closing-soon', u('あ、{急|いそ}いだ{方|ほう}がいいですよ。ここ、<closing>までなんです。', 'a, isoida hou ga ii desu yo. koko, <closing> made nan desu', "Oh, you'd better hurry. This place is only open until <closing>."), 'check-closing', { simpler: u('ここは<closing>までです。', 'koko wa <closing> made desu', 'It’s open until <closing>.') }),
    learner(
      'check-closing',
      'Check when it shuts',
      [
        ...oks('closing', 'go-in', ['desu-ne'], u('<closing>までですね。', '<closing> made desu ne', 'Until <closing>, right?'), u('<closing>までですね。ありがとうございます。', '<closing> made desu ne. arigatou gozaimasu', 'Until <closing>, right? Thank you.'), u('<closing>ですね。', '<closing> desu ne', '<Closing>, right?')),
      ],
      ['まで is “until”. Say the time back with ですね.', 'desu-ne', '<closing>まで…'],
      rescue(u('<closing>に{閉|し}まりますよ。', '<closing> ni shimarimasu yo', 'It shuts at <closing>.'), 'go-in'),
      { keys: ['<closing>'] },
    ),
    partner('go-in', u('ええ。でも、まだ{大丈夫|だいじょうぶ}ですよ。{入口|いりぐち}はそこです。', 'ee. demo, mada daijoubu desu yo. iriguchi wa soko desu', "Yes. But there's still time. The way in is just there."), 'may-enter', { simpler: u('{入口|いりぐち}はそこです。', 'iriguchi wa soko desu', 'The way in is there.') }),
    learner(
      'may-enter',
      'There’s a step, and shoes lined up beside it. Ask if you may go in like this, with your shoes on',
      [
        ...oks('shoes', 'shoes-off', ['temo-ii-desu-ka'], u('{靴|くつ}のまま{入|はい}ってもいいですか？', 'kutsu no mama haitte mo ii desu ka', 'May I go in with my shoes on?'), u('このまま{入|はい}ってもいいですか？', 'kono mama haitte mo ii desu ka', 'May I go in like this?'), u('{靴|くつ}で{入|はい}ってもいいですか？', 'kutsu de haitte mo ii desu ka', 'May I go in with shoes?'), u('{入|はい}ってもいいですか？', 'haitte mo ii desu ka', 'May I go in?')),
      ],
      ['このまま is “just as I am”. Go in is 入る: 入って…', 'temo-ii-desu-ka', 'このまま…'],
      rescue(u('{靴|くつ}のことですか？', 'kutsu no koto desu ka', 'You mean your shoes?'), 'shoes-off'),
    ),
    partner('shoes-off', u('あ、{靴|くつ}はここで{脱|ぬ}いでくださいね。', 'a, kutsu wa koko de nuide kudasai ne', 'Oh, please take your shoes off here.'), 'shoes-ok', { simpler: u('{靴|くつ}を{脱|ぬ}いでください。', 'kutsu wo nuide kudasai', 'Take your shoes off, please.') }),
    learner(
      'shoes-ok',
      'Say you will, and thank them',
      [
        ...oks('will', 'have-fun', [], u('わかりました。ありがとうございます。', 'wakarimashita. arigatou gozaimasu', 'I will. Thank you.'), u('はい、わかりました。', 'hai, wakarimashita', 'Yes, I will.'), u('はい、ありがとうございます。', 'hai, arigatou gozaimasu', 'Yes, thank you.')),
      ],
      ['脱ぐ is “take off”. わかりました says you will.', null, 'わかり…'],
      rescue(u('{棚|たな}に{置|お}いてくださいね。', 'tana ni oite kudasai ne', 'Put them on the shelf.'), 'have-fun'),
    ),
    partner('have-fun', u('ごゆっくりどうぞ。', 'goyukkuri douzo', 'Take your time.'), null),
  ],
  twists: [
    { id: 'your-turn', briefing: 'A family is looking around for someone with a free hand, and spots you.', startTurnId: 'asked' },
    { id: 'no-photos', briefing: 'You’ve just raised your phone inside the hall, and someone comes over.', startTurnId: 'no-photos' },
    { id: 'closing', briefing: 'It’s late in the day, and you’re still outside.', startTurnId: 'closing-soon' },
  ],
};

export default sightseeing;
