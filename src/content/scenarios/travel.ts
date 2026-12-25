import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const travel: Scenario = {
  id: 'travel',
  briefing: 'You arrive at an inn with a booking under Smith. Check in and find out about dinner and the bath.',
  partner: { name: 'フロントの{人|ひと}', role: 'Front desk', register: 'keigo' },
  registerNote: 'Inns and hotels use the most formal keigo you will meet. You still only need です and ます.',
  tips: [
    'Shoes come off at the entrance; use the slippers, but not on tatami.',
    'Wash before getting into the bath, and keep your towel out of the water.',
    'Have your passport ready: visitors from abroad are asked for it.',
  ],
  introduces: [
    chunk('yoyaku-shita', '{予約|よやく}した〜です', "I'm 〜, I have a booking", 'The past verb sits right before your name.', [
      u('{予約|よやく}したスミスです。', 'yoyaku shita sumisu desu', "I'm Smith, I booked."),
    ]),
    chunk('wa-nanji-kara', '〜は{何時|なんじ}からですか', 'What time does 〜 start?', 'Pair it with 何時までですか for when it ends.', [
      u('{夕食|ゆうしょく}は{何時|なんじ}からですか？', 'yuushoku wa nanji kara desu ka', 'What time is dinner from?'),
    ]),
    chunk('wo-azukatte', '〜を{預|あず}かってもらえますか', 'Could you look after 〜?', 'てもらえますか asks a favour politely.', [
      u('{荷物|にもつ}を{預|あず}かってもらえますか？', 'nimotsu wo azukatte moraemasu ka', 'Could you look after my bags?'),
    ]),
  ],
  reviews: ['temo-ii-desu-ka', 'wa-doko-desu-ka', 'desu-ne'],
  drills: [
    listenFor('catch-name', ['yoyaku-shita'], 'What do they need?', u('お{名前|なまえ}をお{伺|うかが}いしてもよろしいですか？', 'onamae wo oukagai shite mo yoroshii desu ka', 'May I have your name?'), ['Your name', 'Your passport', 'Your payment'], 0),
    shadow('shadow-checkin', ['yoyaku-shita'], 'Say you have a booking.', u('{予約|よやく}した{田中|たなか}です。', 'yoyaku shita tanaka desu', "I'm Tanaka, I have a booking.")),
    build('build-bath', ['wa-nanji-kara'], 'Ask what time the bath opens.', u('お{風呂|ふろ}は{何時|なんじ}からですか？', 'ofuro wa nanji kara desu ka', 'What time is the bath from?'), ['お{風呂|ふろ}', 'は', '{何時|なんじ}', 'から', 'ですか'], ['まで', 'を'], 'は sets the topic, から is “from”.'),
    build('build-bags', ['wo-azukatte'], 'Ask them to hold this bag.', u('このかばんを{預|あず}かってもらえますか？', 'kono kaban wo azukatte moraemasu ka', 'Could you look after this bag?'), ['この', 'かばん', 'を', '{預|あず}かって', 'もらえますか'], ['に', 'が'], 'The thing handed over takes を.'),
    swap('swap-until', ['wa-nanji-kara'], 'Now ask when breakfast ends.', '〜は{何時|なんじ}までですか', u('{朝食|ちょうしょく}は{何時|なんじ}からですか？', 'choushoku wa nanji kara desu ka', 'What time does breakfast start?'), u('{朝食|ちょうしょく}は{何時|なんじ}までですか？', 'choushoku wa nanji made desu ka', 'What time does breakfast end?')),
    respond('respond-nights', ['desu-ne'], 'Confirm: two nights.', u('{二泊|にはく}でよろしいですか？', 'nihaku de yoroshii desu ka', 'Two nights, is that right?'), u('はい、{二泊|にはく}です。', 'hai, nihaku desu', 'Yes, two nights.'), [u('はい、そうです。', 'hai, sou desu', "Yes, that's right.")]),
  ],
  startTurnId: 'welcome',
  turns: [
    partner('welcome', u('いらっしゃいませ。チェックインでございますか？', 'irasshaimase. chekku in de gozaimasu ka', 'Welcome. Are you checking in?'), 'name'),
    learner(
      'name',
      'Say you are Smith and you booked',
      [
        ok('booked', u('はい、{予約|よやく}したスミスです。', 'hai, yoyaku shita sumisu desu', "Yes, I'm Smith, I booked."), 'passport', ['yoyaku-shita']),
        ok('booked-alt', u('はい、スミスで{予約|よやく}しています。', 'hai, sumisu de yoyaku shite imasu', 'Yes, I have a booking under Smith.'), 'passport'),
      ],
      ['“The Smith who booked.”', 'yoyaku-shita', '{予約|よやく}した…'],
      rescue(u('お{名前|なまえ}をお{願|ねが}いします。', 'onamae wo onegaishimasu', 'Your name, please.'), 'passport'),
    ),
    partner('passport', u('スミス{様|さま}、{二泊|にはく}ですね。パスポートを{拝見|はいけん}してもよろしいですか？', 'sumisu sama, nihaku desu ne. pasupooto wo haiken shite mo yoroshii desu ka', 'Mr or Ms Smith, two nights. May I see your passport?'), 'give'),
    learner(
      'give',
      'Hand it over',
      [
        ok('douzo', u('はい、どうぞ。', 'hai, douzo', 'Yes, here you are.'), 'dinner'),
        ok('kore', u('はい、これです。', 'hai, kore desu', 'Yes, here it is.'), 'dinner'),
      ],
      ['The word for “here you are”.', 'desu-ne', 'はい、…'],
      rescue(u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'dinner'),
    ),
    partner('dinner', u('ありがとうございます。ご{夕食|ゆうしょく}は{一階|いっかい}でご{用意|ようい}いたします。', 'arigatou gozaimasu. goyuushoku wa ikkai de goyoui itashimasu', 'Thank you. Dinner is served on the ground floor.'), 'ask-dinner'),
    learner(
      'ask-dinner',
      'Ask what time dinner is from',
      [
        ok('dinner-from', u('{夕食|ゆうしょく}は{何時|なんじ}からですか？', 'yuushoku wa nanji kara desu ka', 'What time is dinner from?'), 'six', ['wa-nanji-kara']),
        ok('dinner-what', u('{夕食|ゆうしょく}は{何時|なんじ}ですか？', 'yuushoku wa nanji desu ka', 'What time is dinner?'), 'six'),
      ],
      ['“As for dinner, from what time?”', 'wa-nanji-kara', '{夕食|ゆうしょく}は…'],
      rescue(u('{六時|ろくじ}からでございます。', 'rokuji kara de gozaimasu', 'From six.'), 'bath'),
    ),
    partner('six', u('{六時|ろくじ}から{九時|くじ}まででございます。', 'rokuji kara kuji made de gozaimasu', 'From six until nine.'), 'bath'),
    partner('bath', u('{大浴場|だいよくじょう}は{三階|さんがい}にございます。', 'daiyokujou wa sangai ni gozaimasu', 'The big bath is on the third floor.'), 'ask-bath'),
    learner(
      'ask-bath',
      'Ask until what time the bath is open',
      [
        ok('until', u('お{風呂|ふろ}は{何時|なんじ}までですか？', 'ofuro wa nanji made desu ka', 'Until what time is the bath open?'), 'eleven', ['wa-nanji-kara']),
        ok('until-big', u('{大浴場|だいよくじょう}は{何時|なんじ}まで{入|はい}れますか？', 'daiyokujou wa nanji made hairemasu ka', 'How late can I use the big bath?'), 'eleven'),
      ],
      ['Same shape, with “until”.', 'wa-nanji-kara', 'お{風呂|ふろ}は…'],
      rescue(u('{十一時|じゅういちじ}まででございます。', 'juuichiji made de gozaimasu', 'Until eleven.'), 'key'),
    ),
    partner('eleven', u('{夜|よる}{十一時|じゅういちじ}まででございます。', 'yoru juuichiji made de gozaimasu', 'Until eleven at night.'), 'key'),
    partner('key', u('こちらがお{部屋|へや}の{鍵|かぎ}です。ごゆっくりどうぞ。', 'kochira ga oheya no kagi desu. goyukkuri douzo', 'Here is your room key. Enjoy your stay.'), null),
    partner('lost', u('{申|もう}し{訳|わけ}ございません。ご{予約|よやく}が{見|み}つからないのですが。', 'moushiwake gozaimasen. goyoyaku ga mitsukaranai no desu ga', "I'm very sorry. I can't find your booking."), 'show'),
    learner(
      'show',
      'Ask them to check this email',
      [
        ok('mail', u('このメールを{見|み}てもらえますか？', 'kono meeru wo mite moraemasu ka', 'Could you look at this email?'), 'found'),
        ok('again', u('もう{一度|いちど}{確認|かくにん}してもらえますか？', 'mou ichido kakunin shite moraemasu ka', 'Could you check again?'), 'found'),
      ],
      ['Ask a favour with てもらえますか.', 'wo-azukatte', 'このメールを…'],
      rescue(u('もう{一度|いちど}お{調|しら}べします。', 'mou ichido oshirabe shimasu', "I'll look once more."), 'found'),
    ),
    partner('found', u('{大変|たいへん}{失礼|しつれい}いたしました。ございました。', 'taihen shitsurei itashimashita. gozaimashita', 'My sincere apologies. Here it is.'), 'dinner'),
  ],
  twists: [{ id: 'no-booking', briefing: 'The desk cannot find your booking.', startTurnId: 'lost' }],
};

export default travel;
