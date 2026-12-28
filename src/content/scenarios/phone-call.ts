import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const phoneCall: Scenario = {
  id: 'phone-call',
  briefing: 'Ring a restaurant and book a table for <party>, <day> at <time>, under the name <me>.',
  partner: { name: '{店員|てんいん}さん', role: 'Restaurant, on the phone', register: 'keigo' },
  registerNote: 'Phone keigo is thick. Listen for the key words (date, number, name) and answer plainly.',
  tips: [
    'もしもし is for friends and bad lines. When ringing a business, start with すみません.',
    'End with 失礼します, and let the other side hang up first.',
  ],
  slots: [
    slot('me', v('スミス', 'sumisu', 'Smith')),
    slot('day', v('{今日|きょう}', 'kyou', 'today'), v('{明日|あした}', 'ashita', 'tomorrow'), v('{土曜日|どようび}', 'doyoubi', 'Saturday'), v('{金曜日|きんようび}', 'kinyoubi', 'Friday')),
    slot('time', v('{七時|しちじ}', 'shichiji', 'seven'), v('{六時|ろくじ}', 'rokuji', 'six'), v('{六時半|ろくじはん}', 'rokuji han', 'half past six')),
    slot('alt', v('{八時|はちじ}', 'hachiji', 'eight'), v('{八時半|はちじはん}', 'hachiji han', 'half past eight'), v('{五時半|ごじはん}', 'goji han', 'half past five'), v('{七時半|しちじはん}', 'shichiji han', 'half past seven')),
    slot(
      'party',
      v('{四人|よにん}', 'yonin', 'four', { staff: v('{四名様|よんめいさま}', 'yonmeisama', 'four') }),
      v('{二人|ふたり}', 'futari', 'two', { staff: v('{二名様|にめいさま}', 'nimeisama', 'two') }),
      v('{六人|ろくにん}', 'rokunin', 'six', { staff: v('{六名様|ろくめいさま}', 'rokumeisama', 'six') }),
      v('{三人|さんにん}', 'sannin', 'three', { staff: v('{三名様|さんめいさま}', 'sanmeisama', 'three') }),
      v('{五人|ごにん}', 'gonin', 'five', { staff: v('{五名様|ごめいさま}', 'gomeisama', 'five') }),
    ),
    slot('closed', v('{月曜日|げつようび}', 'getsuyoubi', 'Monday'), v('{水曜日|すいようび}', 'suiyoubi', 'Wednesday'), v('{火曜日|かようび}', 'kayoubi', 'Tuesday')),
    slot('open', v('{木曜日|もくようび}', 'mokuyoubi', 'Thursday'), v('{日曜日|にちようび}', 'nichiyoubi', 'Sunday')),
  ],
  introduces: [
    chunk('yoyaku-shitai', '{予約|よやく}したいんですが', 'yoyaku shitai ndesu ga', "I'd like to book…", 'State your business first, then wait for the questions.', [u('{予約|よやく}したいんですが。', 'yoyaku shitai ndesu ga', "I'd like to make a booking.")]),
    chunk('ji-ni', '〜{時|じ}に', '〜 ji ni', 'At 〜 o’clock', 'Clock times take に. 今日 and 明日 do not.', [u('{七時|しちじ}にお{願|ねが}いします。', 'shichiji ni onegaishimasu', 'At seven, please.')]),
    chunk('shitsurei-shimasu', '{失礼|しつれい}します', 'shitsurei shimasu', 'Goodbye (excuse me)', 'How a polite call ends.', [u('では、{失礼|しつれい}します。', 'dewa, shitsurei shimasu', 'Goodbye, then.')]),
  ],
  reviews: ['nin-desu', 'onegaishimasu', 'de-onegaishimasu', 'desu-ne'],
  drills: [
    listenFor('catch-when', ['ji-ni'], 'What do they ask?', u('ご{希望|きぼう}の{日時|にちじ}をお{伺|うかが}いします。', 'gokibou no nichiji wo oukagai shimasu', 'May I ask what date and time you would like?'), ['Date and time', 'Your phone number', 'What you want to eat'], 0),
    shadow('shadow-book', ['yoyaku-shitai'], 'Say why you are ringing.', u('すみません、{予約|よやく}したいんですが。', 'sumimasen, yoyaku shitai ndesu ga', "Hello, I'd like to make a booking.")),
    build('build-time', ['ji-ni'], 'Ask for tonight at seven.', u('{今日|きょう}の{七時|しちじ}にお{願|ねが}いします。', 'kyou no shichiji ni onegaishimasu', 'Tonight at seven, please.'), ['{今日|きょう}', 'の', '{七時|しちじ}', 'に', 'お{願|ねが}いします'], ['で', 'を'], 'の links the day to the time, に pins the time.', [u('{今日|きょう}の{七時|しちじ}でお{願|ねが}いします。', 'kyou no shichiji de onegaishimasu', 'Tonight at seven, please.')]),
    build('build-name', ['de-onegaishimasu'], 'Give the booking name.', u('<me>でお{願|ねが}いします。', '<me> de onegaishimasu', 'Under <me>, please.'), ['<me>', 'で', 'お{願|ねが}いします'], ['を', 'に'], 'で: under this name.'),
    swap('swap-time', ['ji-ni'], 'Seven is full. Ask for eight.', '〜{時|じ}にお{願|ねが}いします', u('{七時|しちじ}にお{願|ねが}いします。', 'shichiji ni onegaishimasu', 'At seven, please.'), u('{八時|はちじ}にお{願|ねが}いします。', 'hachiji ni onegaishimasu', 'At eight, please.'), [u('{八時|はちじ}でお{願|ねが}いします。', 'hachiji de onegaishimasu', 'At eight, please.')]),
    respond('respond-many', ['nin-desu'], 'There are four of you.', u('{何名様|なんめいさま}でしょうか？', 'nanmeisama deshou ka', 'For how many?'), u('{四人|よにん}です。', 'yonin desu', 'Four.'), [u('{四人|よにん}でお{願|ねが}いします。', 'yonin de onegaishimasu', 'Four, please.')]),
  ],
  recalls: [
    recall('book-hair', ['yoyaku-shitai'], 'You ring a hairdresser. Say why you are calling.', u('すみません、{予約|よやく}したいんですが。', 'sumimasen, yoyaku shitai ndesu ga', "Hello, I'd like to make an appointment."), [u('{予約|よやく}したいんですが。', 'yoyaku shitai ndesu ga', "I'd like to make an appointment."), u('{予約|よやく}をお{願|ねが}いしたいんですが。', 'yoyaku wo onegai shitai ndesu ga', "I'd like to make an appointment."), u('{予約|よやく}をお{願|ねが}いします。', 'yoyaku wo onegaishimasu', 'An appointment, please.')]),
    recall('book-table', ['yoyaku-shitai'], 'At a popular restaurant’s door. Say you’d like to book for <day>.', u('<day>の{予約|よやく}をしたいんですが。', '<day> no yoyaku wo shitai ndesu ga', "I'd like to make a booking for <day>."), [u('{予約|よやく}したいんですが。', 'yoyaku shitai ndesu ga', "I'd like to make a booking."), u('<day>、{予約|よやく}したいんですが。', '<day>, yoyaku shitai ndesu ga', "I'd like to book for <day>.")]),
    recall('at-time', ['ji-ni'], 'The taxi firm asks when you need the car. <Day> at <time>.', u('<day>の<time>にお{願|ねが}いします。', '<day> no <time> ni onegaishimasu', '<Day> at <time>, please.'), [u('<time>にお{願|ねが}いします。', '<time> ni onegaishimasu', 'At <time>, please.'), u('<day>の<time>でお{願|ねが}いします。', '<day> no <time> de onegaishimasu', '<Day> at <time>, please.')]),
    recall('at-wake', ['ji-ni'], 'A friend asks when you get up. At six.', u('{六時|ろくじ}に{起|お}きます。', 'rokuji ni okimasu', 'I get up at six.'), [u('{六時|ろくじ}です。', 'rokuji desu', 'Six.'), u('{毎日|まいにち}{六時|ろくじ}に{起|お}きます。', 'mainichi rokuji ni okimasu', 'I get up at six every day.')]),
    recall('hang-up', ['shitsurei-shimasu'], 'The call to the bank is done. End it politely.', u('では、{失礼|しつれい}します。', 'dewa, shitsurei shimasu', 'Goodbye, then.'), [u('{失礼|しつれい}します。', 'shitsurei shimasu', 'Goodbye.'), u('ありがとうございました。{失礼|しつれい}します。', 'arigatou gozaimashita. shitsurei shimasu', 'Thank you very much. Goodbye.'), u('よろしくお{願|ねが}いします。{失礼|しつれい}します。', 'yoroshiku onegaishimasu. shitsurei shimasu', 'Thank you. Goodbye.')]),
    recall('enter-room', ['shitsurei-shimasu'], 'You knock on your manager’s door and step in. What do you say?', u('{失礼|しつれい}します。', 'shitsurei shimasu', 'Excuse me.'), [u('{失礼|しつれい}いたします。', 'shitsurei itashimasu', 'Excuse me.')]),
  ],
  startTurnId: 'answer',
  turns: [
    partner('answer', u('お{電話|でんわ}ありがとうございます。さくら{亭|てい}でございます。', 'odenwa arigatou gozaimasu. sakuratei de gozaimasu', 'Thank you for calling. This is Sakura-tei.'), 'why', { variants: [u('はい、さくら{亭|てい}でございます。', 'hai, sakuratei de gozaimasu', 'Hello, Sakura-tei.')], simpler: u('はい、さくら{亭|てい}です。', 'hai, sakuratei desu', 'Hello, Sakura-tei.') }),
    learner(
      'why',
      'Say you want to make a booking',
      [
        ...oks('book', 'when', ['yoyaku-shitai'], u('{予約|よやく}したいんですが。', 'yoyaku shitai ndesu ga', "I'd like to book."), u('すみません、{予約|よやく}したいんですが。', 'sumimasen, yoyaku shitai ndesu ga', "Hello, I'd like to book."), u('{予約|よやく}をしたいんですけど。', 'yoyaku wo shitai ndesu kedo', "I'd like to make a booking.")),
        ...oks('book-onegai', 'when', ['onegaishimasu'], u('{予約|よやく}をお{願|ねが}いします。', 'yoyaku wo onegaishimasu', 'A booking, please.'), u('{予約|よやく}をお{願|ねが}いしたいんですが。', 'yoyaku wo onegai shitai ndesu ga', "I'd like to ask for a booking.")),
        ok('book-day', u('<day>の{予約|よやく}をお{願|ねが}いします。', '<day> no yoyaku wo onegaishimasu', 'A booking for <day>, please.'), 'when', ['onegaishimasu']),
        meh('book-want', u('{予約|よやく}したいです。', 'yoyaku shitai desu', 'I want to book.'), 'when', 'Clear, but blunt on the phone. んですが softens it and hands over the turn.', ['yoyaku-shitai']),
      ],
      ['State your business and trail off.', 'yoyaku-shitai', '{予約|よやく}…'],
      rescue(u('ご{予約|よやく}でしょうか。', 'goyoyaku deshou ka', 'Is it a booking?'), 'when'),
    ),
    partner('when', u('ありがとうございます。ご{希望|きぼう}の{日時|にちじ}をお{伺|うかが}いします。', 'arigatou gozaimasu. gokibou no nichiji wo oukagai shimasu', 'Thank you. What date and time would you like?'), 'time', { variants: [u('ありがとうございます。いつがよろしいでしょうか？', 'arigatou gozaimasu. itsu ga yoroshii deshou ka', 'Thank you. When would suit you?')], simpler: u('{何日|なんにち}の{何時|なんじ}ですか？', 'nannichi no nanji desu ka', 'Which day, what time?') }),
    learner(
      'time',
      '<Day> at <time>',
      [
        ok('seven', u('<day>の<time>にお{願|ねが}いします。', '<day> no <time> ni onegaishimasu', '<Day> at <time>, please.'), 'people', ['ji-ni']),
        ok('seven-de', u('<day>の<time>でお{願|ねが}いします。', '<day> no <time> de onegaishimasu', '<Day> at <time>, please.'), 'people', ['de-onegaishimasu']),
        ok('seven-desu', u('<day>の<time>です。', '<day> no <time> desu', '<Day> at <time>.'), 'people'),
        ok('seven-free', u('<day>の<time>は{空|あ}いていますか？', '<day> no <time> wa aite imasu ka', 'Do you have a table <day> at <time>?'), 'people'),
        meh('time-only', u('<time>にお{願|ねが}いします。', '<time> ni onegaishimasu', 'At <time>, please.'), 'people', 'They asked for the day as well: <day:jp>の<time:jp>にお願いします.', ['ji-ni']),
      ],
      ['Day, の, time, に.', 'ji-ni', '<day>の…'],
      rescue(u('<day>の<time>ですね。', '<day> no <time> desu ne', '<Day> at <time>, then.'), 'people'),
    ),
    partner('people', u('かしこまりました。{何名様|なんめいさま}でしょうか？', 'kashikomarimashita. nanmeisama deshou ka', 'Certainly. For how many?'), 'count', { simpler: u('{何人|なんにん}ですか？', 'nannin desu ka', 'How many people?') }),
    learner(
      'count',
      'They need a number. You are <party>',
      [
        ok('four', u('<party>です。', '<party> desu', '<Party>.'), 'name', ['nin-desu']),
        ok('four-de', u('<party>でお{願|ねが}いします。', '<party> de onegaishimasu', '<Party>, please.'), 'name', ['nin-desu']),
      ],
      ['Count people: ひとり, ふたり, さんにん, よにん…', 'nin-desu', '<party>…'],
      rescue(u('<party.staff>ですね。', '<party.staff> desu ne', '<Party>, then.'), 'name'),
    ),
    partner('name', u('お{名前|なまえ}をお{願|ねが}いいたします。', 'onamae wo onegai itashimasu', 'May I have your name?'), 'give-name', { variants: [u('お{名前|なまえ}をお{伺|うかが}いしてもよろしいでしょうか？', 'onamae wo oukagai shite mo yoroshii deshou ka', 'Could I take your name?')], simpler: u('お{名前|なまえ}は？', 'onamae wa', 'Your name?') }),
    learner(
      'give-name',
      'Give the name <me>',
      [
        ...oks('smith', 'confirm', [], u('<me>です。', '<me> desu', "It's <me>."), u('<me>と{申|もう}します。', '<me> to moushimasu', 'My name is <me>.'), u('<me>といいます。', '<me> to iimasu', "It's <me>.")),
        ok('smith-de', u('<me>でお{願|ねが}いします。', '<me> de onegaishimasu', 'Under <me>, please.'), 'confirm', ['de-onegaishimasu']),
      ],
      ['Just the name, politely.', 'de-onegaishimasu', '<me>…'],
      rescue(u('お{名前|なまえ}、<me>{様|さま}ですね。', 'onamae, <me> sama desu ne', 'The name is <me>.'), 'confirm'),
    ),
    partner('confirm', u('それでは、<day>の<time>に<party.staff>で、お{待|ま}ちしております。', 'soredewa, <day> no <time> ni <party.staff> de, omachi shite orimasu', 'We will expect <party> of you, <day> at <time>.'), 'end', { simpler: u('<day>の<time>、<party.staff>ですね。', '<day> no <time>, <party.staff> desu ne', '<Day> at <time>, for <party>.') }),
    learner(
      'end',
      'Thank them and end the call',
      [
        ok('bye', u('よろしくお{願|ねが}いします。{失礼|しつれい}します。', 'yoroshiku onegaishimasu. shitsurei shimasu', 'Thank you. Goodbye.'), null, ['shitsurei-shimasu']),
        ...oks('bye-short', null, ['shitsurei-shimasu'], u('{失礼|しつれい}します。', 'shitsurei shimasu', 'Goodbye.'), u('ありがとうございます。{失礼|しつれい}します。', 'arigatou gozaimasu. shitsurei shimasu', 'Thank you. Goodbye.'), u('ありがとうございました。{失礼|しつれい}します。', 'arigatou gozaimashita. shitsurei shimasu', 'Thank you very much. Goodbye.')),
        meh('thanks-only', u('よろしくお{願|ねが}いします。', 'yoroshiku onegaishimasu', 'Thank you.'), null, 'Good. Before you hang up, 失礼します closes the call.'),
      ],
      ['The polite way to take your leave.', 'shitsurei-shimasu', '{失礼|しつれい}…'],
      rescue(u('{失礼|しつれい}いたします。', 'shitsurei itashimasu', 'Goodbye.'), null),
    ),

    partner('full', u('{申|もう}し{訳|わけ}ございません。<time>は{満席|まんせき}でございます。<alt>はいかがでしょうか？', 'moushiwake gozaimasen. <time> wa manseki de gozaimasu. <alt> wa ikaga deshou ka', "I'm very sorry, <time> is full. Would <alt> suit?"), 'other-time', { simpler: u('<alt>なら、{空|あ}いています。', '<alt> nara, aite imasu', '<Alt> is free.') }),
    learner(
      'other-time',
      'They offer another time. Take it',
      [
        ...oks('eight', 'full-people', ['de-onegaishimasu'], u('じゃあ、<alt>でお{願|ねが}いします。', 'jaa, <alt> de onegaishimasu', '<Alt> then, please.')),
        ok('eight-ni', u('じゃあ、<alt>にお{願|ねが}いします。', 'jaa, <alt> ni onegaishimasu', 'At <alt> then, please.'), 'full-people', ['ji-ni']),
        ok('fine', u('<alt>で{大丈夫|だいじょうぶ}です。', '<alt> de daijoubu desu', '<Alt> is fine.'), 'full-people'),
      ],
      ['The first time is the full one; the second is on offer. Accept it with で.', 'de-onegaishimasu', 'じゃあ、<alt>…'],
      rescue(u('では、<alt>でお{取|と}りします。', 'dewa, <alt> de otori shimasu', "I'll book <alt>, then."), 'full-people'),
      { keys: ['<alt>'] },
    ),
    partner('full-people', u('ありがとうございます。{何名様|なんめいさま}でしょうか？', 'arigatou gozaimasu. nanmeisama deshou ka', 'Thank you. For how many?'), 'full-count'),
    learner(
      'full-count',
      'Tell them how many you are: <party>',
      [
        ...oks('full-party', 'full-name', ['nin-desu'], u('<party>です。', '<party> desu', '<Party>.'), u('<party>でお{願|ねが}いします。', '<party> de onegaishimasu', '<Party>, please.')),
      ],
      ['The number of people and です.', 'nin-desu', '<party>…'],
      rescue(u('<party.staff>ですね。', '<party.staff> desu ne', '<Party>, then.'), 'full-name'),
    ),
    partner('full-name', u('お{名前|なまえ}をお{願|ねが}いいたします。', 'onamae wo onegai itashimasu', 'May I have your name?'), 'full-give-name'),
    learner(
      'full-give-name',
      'Give the name <me>',
      [
        ...oks('full-me', 'full-confirm', [], u('<me>です。', '<me> desu', "It's <me>."), u('<me>と{申|もう}します。', '<me> to moushimasu', 'My name is <me>.'), u('<me>でお{願|ねが}いします。', '<me> de onegaishimasu', 'Under <me>, please.')),
      ],
      ['Just the name, politely.', null, '<me>…'],
      rescue(u('<me>{様|さま}ですね。', '<me> sama desu ne', '<Me>, then.'), 'full-confirm'),
    ),
    partner('full-confirm', u('それでは、<alt>に<party.staff>で、お{待|ま}ちしております。', 'soredewa, <alt> ni <party.staff> de, omachi shite orimasu', 'We will expect <party> of you at <alt>.'), 'end'),

    partner('bad-line', u('もしもし？ {申|もう}し{訳|わけ}ございません。お{電話|でんわ}が{少|すこ}し{遠|とお}いようなのですが…。', 'moshimoshi? moushiwake gozaimasen. odenwa ga sukoshi tooi you na no desu ga', "Hello? I'm sorry, I'm having trouble hearing you…"), 'say-again', { simpler: u('すみません、{聞|き}こえません。', 'sumimasen, kikoemasen', "Sorry, I can't hear you.") }),
    learner(
      'say-again',
      'お電話が遠い: they can’t hear you. Check they can now, or just say it again',
      [
        ...oks('hear', 'hear-now', [], u('もしもし、{聞|き}こえますか？', 'moshimoshi, kikoemasu ka', 'Hello, can you hear me?'), u('{聞|き}こえますか？', 'kikoemasu ka', 'Can you hear me?'), u('すみません、{聞|き}こえますか？', 'sumimasen, kikoemasu ka', 'Sorry, can you hear me?')),
        ...oks('again', 'when', ['yoyaku-shitai'], u('すみません、{予約|よやく}したいんですが。', 'sumimasen, yoyaku shitai ndesu ga', "Sorry, I'd like to make a booking."), u('{予約|よやく}したいんですが。', 'yoyaku shitai ndesu ga', "I'd like to make a booking.")),
      ],
      ['“Can you hear me?” is 聞こえますか. This is where もしもし belongs.', null, 'もしもし、…'],
      rescue(u('もしもし？ あ、{聞|き}こえました。', 'moshimoshi? a, kikoemashita', 'Hello? Ah, I can hear you.'), 'hear-now'),
    ),
    partner('hear-now', u('はい、{聞|き}こえます。{失礼|しつれい}いたしました。ご{用件|ようけん}をお{伺|うかが}いします。', 'hai, kikoemasu. shitsurei itashimashita. goyouken wo oukagai shimasu', 'Yes, I can hear you. My apologies. How may I help?'), 'why', { simpler: u('はい、{聞|き}こえます。どうぞ。', 'hai, kikoemasu. douzo', 'Yes, I can hear you. Go ahead.') }),

    partner('closed-day', u('{申|もう}し{訳|わけ}ございません。<closed>は{定休日|ていきゅうび}でございます。', 'moushiwake gozaimasen. <closed> wa teikyuubi de gozaimasu', "I'm very sorry. We are closed on <closed>s."), 'ask-other-day', { simpler: u('<closed>は{休|やす}みです。', '<closed> wa yasumi desu', '<Closed> is our day off.') }),
    learner(
      'ask-other-day',
      'They are closed that day. Ask about <open> instead',
      [
        ...oks('open', 'open-day', [], u('じゃあ、<open>はどうですか？', 'jaa, <open> wa dou desu ka', 'How about <open>, then?'), u('<open>は{空|あ}いていますか？', '<open> wa aite imasu ka', 'Do you have anything on <open>?'), u('じゃあ、<open>は{大丈夫|だいじょうぶ}ですか？', 'jaa, <open> wa daijoubu desu ka', 'Is <open> all right, then?')),
        ok('open-de', u('じゃあ、<open>でお{願|ねが}いします。', 'jaa, <open> de onegaishimasu', '<Open>, then, please.'), 'open-day', ['de-onegaishimasu']),
      ],
      ['定休日 is their regular day off. “How about…” is はどうですか.', null, 'じゃあ、<open>…'],
      rescue(u('ほかのお{日|ひ}にちはいかがでしょうか？', 'hoka no ohinichi wa ikaga deshou ka', 'Would another day suit you?'), 'open-day'),
    ),
    partner('open-day', u('<open>でしたら、<alt>からお{席|せき}がございます。', '<open> deshitara, <alt> kara oseki ga gozaimasu', 'On <open> we have a table from <alt>.'), 'take-open', { simpler: u('<open>の<alt>は{空|あ}いています。', '<open> no <alt> wa aite imasu', '<Open> at <alt> is free.') }),
    learner(
      'take-open',
      'Take the time they have',
      [
        ok('take', u('じゃあ、<alt>にお{願|ねが}いします。', 'jaa, <alt> ni onegaishimasu', 'At <alt>, then, please.'), 'full-people', ['ji-ni']),
        ok('take-de', u('じゃあ、<alt>でお{願|ねが}いします。', 'jaa, <alt> de onegaishimasu', '<Alt>, then, please.'), 'full-people', ['de-onegaishimasu']),
        ok('take-fine', u('<alt>で{大丈夫|だいじょうぶ}です。', '<alt> de daijoubu desu', '<Alt> is fine.'), 'full-people'),
      ],
      ['They named a time with から. Take it with に or で.', 'ji-ni', 'じゃあ、<alt>…'],
      rescue(u('では、<alt>でお{取|と}りいたします。', 'dewa, <alt> de otori itashimasu', "I'll book <alt>, then."), 'full-people'),
      { keys: ['<alt>'] },
    ),
  ],
  twists: [
    { id: 'full', briefing: 'You asked for <time>, and it is already full.', startTurnId: 'full' },
    { id: 'bad-line', briefing: 'You have said why you are ringing, but the line is bad.', startTurnId: 'bad-line' },
    { id: 'closed', briefing: 'You asked for a table on <closed>.', startTurnId: 'closed-day' },
  ],
};

export default phoneCall;
