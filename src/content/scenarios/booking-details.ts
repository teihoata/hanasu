import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const bookingDetails: Scenario = {
  id: 'booking-details',
  briefing: 'Your friend <guest> has toothache, and no Japanese. Ring the dentist for them. The name is spelled <guest.spell>, and your number is <number>.',
  partner: { name: '{受付|うけつけ}の{人|ひと}', role: 'Dentist’s reception, on the phone', register: 'keigo' },
  registerNote: 'Phone keigo, all about details. Give each one slowly with です, and wait for it to be read back.',
  tips: [
    'Say a phone number a digit at a time, with の for each dash. Zero is ゼロ or れい.',
    '4 is よん, 7 is なな and 9 is きゅう in numbers like these: しち and いち are too easy to mix up.',
    'Letters have Japanese names: エー, ビー, シー. If one gets lost, name something: バナナのビー.',
  ],
  slots: [
    slot(
      'guest',
      v('スミス', 'sumisu', 'Smith', { spell: v('{S|エス}{M|エム}{I|アイ}{T|ティー}{H|エイチ}', 'esu emu ai tii eichi', 'S-M-I-T-H') }),
      v('リー', 'rii', 'Lee', { spell: v('{L|エル}{E|イー}{E|イー}', 'eru ii ii', 'L-E-E') }),
      v('キム', 'kimu', 'Kim', { spell: v('{K|ケー}{I|アイ}{M|エム}', 'kee ai emu', 'K-I-M') }),
      v('クラーク', 'kuraaku', 'Clark', { spell: v('{C|シー}{L|エル}{A|エー}{R|アール}{K|ケー}', 'shii eru ee aaru kee', 'C-L-A-R-K') }),
    ),
    slot(
      'number',
      v('{090|ゼロきゅうゼロ}の{1234|いちにさんよん}の{5678|ごろくななはち}', 'zero kyuu zero no ichi ni san yon no go roku nana hachi', '090-1234-5678', {
        bare: v('{090|ゼロきゅうゼロ}、{1234|いちにさんよん}、{5678|ごろくななはち}', 'zero kyuu zero, ichi ni san yon, go roku nana hachi', '090-1234-5678'),
        wrong: v('{090|ゼロきゅうゼロ}の{1234|いちにさんよん}の{5687|ごろくはちなな}', 'zero kyuu zero no ichi ni san yon no go roku hachi nana', '090-1234-5687'),
      }),
      v('{080|ゼロはちゼロ}の{0000|ゼロゼロゼロゼロ}の{2468|によんろくはち}', 'zero hachi zero no zero zero zero zero no ni yon roku hachi', '080-0000-2468', {
        bare: v('{080|ゼロはちゼロ}、{0000|ゼロゼロゼロゼロ}、{2468|によんろくはち}', 'zero hachi zero, zero zero zero zero, ni yon roku hachi', '080-0000-2468'),
        wrong: v('{090|ゼロきゅうゼロ}の{0000|ゼロゼロゼロゼロ}の{2468|によんろくはち}', 'zero kyuu zero no zero zero zero zero no ni yon roku hachi', '090-0000-2468'),
      }),
      v('{070|ゼロななゼロ}の{0000|ゼロゼロゼロゼロ}の{1357|いちさんごなな}', 'zero nana zero no zero zero zero zero no ichi san go nana', '070-0000-1357', {
        bare: v('{070|ゼロななゼロ}、{0000|ゼロゼロゼロゼロ}、{1357|いちさんごなな}', 'zero nana zero, zero zero zero zero, ichi san go nana', '070-0000-1357'),
        wrong: v('{070|ゼロななゼロ}の{0000|ゼロゼロゼロゼロ}の{1375|いちさんななご}', 'zero nana zero no zero zero zero zero no ichi san nana go', '070-0000-1375'),
      }),
    ),
    slot('offer', v('{木曜日|もくようび}の{三時|さんじ}', 'mokuyoubi no sanji', 'Thursday at three'), v('{明日|あした}の{十時|じゅうじ}', 'ashita no juuji', 'tomorrow at ten'), v('{月曜日|げつようび}の{四時半|よじはん}', 'getsuyoubi no yoji han', 'Monday at half past four'), v('{火曜日|かようび}の{九時|くじ}', 'kayoubi no kuji', 'Tuesday at nine')),
    slot('ticket', v('{417|よんいちなな}', 'yon ichi nana', '417'), v('{285|にはちご}', 'ni hachi go', '285'), v('{639|ろくさんきゅう}', 'roku san kyuu', '639')),
    slot('later', v('{金曜日|きんようび}の{五時|ごじ}', 'kinyoubi no goji', 'Friday at five'), v('{土曜日|どようび}の{十一時|じゅういちじ}', 'doyoubi no juuichiji', 'Saturday at eleven'), v('{水曜日|すいようび}の{二時|にじ}', 'suiyoubi no niji', 'Wednesday at two')),
    slot(
      'letter',
      v('{B|ビー}', 'bii', 'B', { heard: v('{D|ディー}', 'dii', 'D'), as: v('バナナ', 'banana', 'banana') }),
      v('{M|エム}', 'emu', 'M', { heard: v('{N|エヌ}', 'enu', 'N'), as: v('メロン', 'meron', 'melon') }),
      v('{T|ティー}', 'tii', 'T', { heard: v('{P|ピー}', 'pii', 'P'), as: v('トマト', 'tomato', 'tomato') }),
    ),
    way('afterNumber', 'read-back', 'read-wrong'),
  ],
  introduces: [
    chunk('tsuzuri-wa', 'つづりは〜です', "It's spelled 〜", 'Then the letters, one by one, with their Japanese names: エス, エム, アイ…', [u('つづりは{K|ケー}{I|アイ}{M|エム}です。', 'tsuzuri wa kee ai emu desu', "It's spelled K-I-M.")]),
    chunk('denwa-bangou-wa', '{電話番号|でんわばんごう}は〜です', 'My phone number is 〜', 'Digit by digit, with の for the dashes.', [u('{電話番号|でんわばんごう}は{090|ゼロきゅうゼロ}の{1234|いちにさんよん}の{5678|ごろくななはち}です。', 'denwa bangou wa zero kyuu zero no ichi ni san yon no go roku nana hachi desu', 'My phone number is 090-1234-5678.')]),
    chunk('atte-imasu', '{合|あ}っています', "That's right", 'For checking facts: a name, a number, a date. If it’s wrong: いいえ, then the right one.', [u('はい、{合|あ}っています。', 'hai, atte imasu', "Yes, that's right.")]),
  ],
  reviews: ['yoyaku-shitai', 'de-onegaishimasu', 'ga-itai-ndesu', 'hajimete-desu', 'shitsurei-shimasu', 'desu-ne'],
  drills: [
    listenFor('catch-digits', ['denwa-bangou-wa'], 'Which number did you hear?', u('{417|よんいちなな}です。', 'yon ichi nana desu', "It's 417."), ['417', '471', '411'], 0),
    shadow('shadow-spell', ['tsuzuri-wa'], 'Spell your friend’s name.', u('つづりは<guest.spell>です。', 'tsuzuri wa <guest.spell> desu', "It's spelled <guest.spell>.")),
    build('build-number', ['denwa-bangou-wa'], 'Give your number: <number>.', u('{電話番号|でんわばんごう}は<number>です。', 'denwa bangou wa <number> desu', 'My phone number is <number>.'), ['{電話番号|でんわばんごう}', 'は', '<number>', 'です'], ['を', 'で'], 'は for what you’re talking about. Inside the number, の stands for each dash.'),
    build('build-spell', ['tsuzuri-wa'], 'The name is Kim. Spell it.', u('つづりは{K|ケー}{I|アイ}{M|エム}です。', 'tsuzuri wa kee ai emu desu', "It's spelled K-I-M."), ['つづり', 'は', '{K|ケー}', '{I|アイ}', '{M|エム}', 'です'], ['{N|エヌ}', '{A|エー}'], 'Each letter has its own name: K is ケー, not キー.'),
    swap('swap-room', ['denwa-bangou-wa'], 'Now give your room number, 417.', '{番号|ばんごう}は〜です', u('{予約番号|よやくばんごう}は{285|にはちご}です。', 'yoyaku bangou wa ni hachi go desu', 'My booking number is 285.'), u('{部屋番号|へやばんごう}は{417|よんいちなな}です。', 'heya bangou wa yon ichi nana desu', 'My room number is 417.')),
    respond('respond-right', ['atte-imasu'], 'They’ve got it right.', u('<guest>{様|さま}でよろしいですか？', '<guest> sama de yoroshii desu ka', '<Guest>, is that right?'), u('はい、{合|あ}っています。', 'hai, atte imasu', "Yes, that's right."), [u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine.")]),
    shadow('shadow-right', ['atte-imasu'], 'They read it back, and it’s correct.', u('はい、{合|あ}っています。', 'hai, atte imasu', "Yes, that's right.")),
  ],
  recalls: [
    recall('spell-hotel', ['tsuzuri-wa'], 'A hotel desk can’t find <guest>. Help them with the spelling, <guest.spell>.', u('つづりは<guest.spell>です。', 'tsuzuri wa <guest.spell> desu', "It's spelled <guest.spell>."), [u('<guest.spell>です。', '<guest.spell> desu', '<guest.spell>.'), u('<guest>のつづりは<guest.spell>です。', '<guest> no tsuzuri wa <guest.spell> desu', '<Guest> is spelled <guest.spell>.')]),
    recall('spell-cake', ['tsuzuri-wa'], 'You’re ordering a birthday cake with KEN on it. They ask how it’s spelled.', u('つづりは{K|ケー}{E|イー}{N|エヌ}です。', 'tsuzuri wa kee ii enu desu', "It's spelled K-E-N."), [u('{K|ケー}{E|イー}{N|エヌ}です。', 'kee ii enu desu', 'K-E-N.')]),
    recall('number-wait', ['denwa-bangou-wa'], 'The restaurant will ring you when a table is free. Give your number, <number>.', u('{電話番号|でんわばんごう}は<number>です。', 'denwa bangou wa <number> desu', 'My phone number is <number>.'), [u('<number>です。', '<number> desu', "It's <number>."), u('<number.bare>です。', '<number.bare> desu', "It's <number.bare>."), u('{番号|ばんごう}は<number>です。', 'bangou wa <number> desu', 'The number is <number>.'), u('{電話番号|でんわばんごう}は<number.bare>です。', 'denwa bangou wa <number.bare> desu', 'My phone number is <number.bare>.')]),
    recall('number-courier', ['denwa-bangou-wa'], 'You’re filling in a parcel form with the clerk, who asks for a phone number. <number>.', u('<number>です。', '<number> desu', "It's <number>."), [u('{電話番号|でんわばんごう}は<number>です。', 'denwa bangou wa <number> desu', 'My phone number is <number>.'), u('<number.bare>です。', '<number.bare> desu', "It's <number.bare>."), u('{電話番号|でんわばんごう}は<number.bare>です。', 'denwa bangou wa <number.bare> desu', 'My phone number is <number.bare>.')]),
    recall('right-address', ['atte-imasu'], 'The taxi driver shows you the address on the screen. It’s the right one.', u('はい、{合|あ}っています。', 'hai, atte imasu', "Yes, that's right."), [u('{合|あ}っています。', 'atte imasu', "That's right."), u('はい、そこです。', 'hai, soko desu', "Yes, that's the place."), u('はい、そうです。', 'hai, sou desu', "Yes, that's right.")]),
    recall('right-order', ['atte-imasu'], 'The waiter reads your long order back, without a single mistake.', u('はい、{合|あ}っています。', 'hai, atte imasu', "Yes, that's right."), [u('{合|あ}っています。', 'atte imasu', "That's right."), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine."), u('はい、それでお{願|ねが}いします。', 'hai, sore de onegaishimasu', 'Yes, that’s it, please.')]),
  ],
  startTurnId: 'answer',
  turns: [
    partner('answer', u('お{電話|でんわ}ありがとうございます。さくら{歯科|しか}でございます。', 'odenwa arigatou gozaimasu. sakura shika de gozaimasu', 'Thank you for calling. This is Sakura Dental.'), 'why', { variants: [u('はい、さくら{歯科|しか}、{受付|うけつけ}でございます。', 'hai, sakura shika, uketsuke de gozaimasu', 'Hello, Sakura Dental, reception.')], simpler: u('はい、さくら{歯科|しか}です。', 'hai, sakura shika desu', 'Hello, Sakura Dental.') }),
    learner(
      'why',
      'Say you’d like to book, for a friend',
      [
        ...oks('book', 'whose-name', ['yoyaku-shitai'], u('{友達|ともだち}の{予約|よやく}をしたいんですが。', 'tomodachi no yoyaku wo shitai ndesu ga', "I'd like to make an appointment for a friend."), u('すみません、{友達|ともだち}の{予約|よやく}をしたいんですが。', 'sumimasen, tomodachi no yoyaku wo shitai ndesu ga', "Hello, I'd like to make an appointment for a friend."), u('{予約|よやく}したいんですが。', 'yoyaku shitai ndesu ga', "I'd like to make an appointment."), u('すみません、{予約|よやく}したいんですが。', 'sumimasen, yoyaku shitai ndesu ga', "Hello, I'd like to make an appointment.")),
        ok('book-please', u('{友達|ともだち}の{予約|よやく}をお{願|ねが}いします。', 'tomodachi no yoyaku wo onegaishimasu', 'An appointment for a friend, please.'), 'whose-name'),
      ],
      ['A friend’s booking: 友達の予約.', 'yoyaku-shitai', '{友達|ともだち}の{予約|よやく}…'],
      rescue(u('ご{予約|よやく}でしょうか？', 'goyoyaku deshou ka', 'Is it for an appointment?'), 'whose-name'),
    ),
    partner('whose-name', u('かしこまりました。{患者様|かんじゃさま}のお{名前|なまえ}をお{願|ねが}いします。', 'kashikomarimashita. kanjasama no onamae wo onegaishimasu', "Certainly. The patient's name, please."), 'say-guest', { simpler: u('お{友達|ともだち}のお{名前|なまえ}は？', 'otomodachi no onamae wa', "Your friend's name?") }),
    learner(
      'say-guest',
      '患者 is a patient. Give your friend’s name, <guest>',
      [
        ...oks('guest', 'how-spelled', [], u('<guest>です。', '<guest> desu', "It's <guest>."), u('<guest>さんです。', '<guest> san desu', "It's <guest>."), u('{名前|なまえ}は<guest>です。', 'namae wa <guest> desu', 'The name is <guest>.'), u('<guest>といいます。', '<guest> to iimasu', "They're called <guest>.")),
      ],
      ['Just the name, and です.', null, '<guest>…'],
      rescue(u('<guest>{様|さま}でしょうか？', '<guest> sama deshou ka', '<Guest>, is it?'), 'how-spelled'),
    ),
    partner('how-spelled', u('<guest>{様|さま}ですね。{恐|おそ}れ{入|い}りますが、アルファベットのつづりを{教|おし}えていただけますか？', '<guest> sama desu ne. osoreirimasu ga, arufabetto no tsuzuri wo oshiete itadakemasu ka', '<Guest>, thank you. Could you tell me how it’s spelled in letters?'), 'spell', { simpler: u('つづりをお{願|ねが}いします。', 'tsuzuri wo onegaishimasu', 'The spelling, please.') }),
    learner(
      'spell',
      'Spell it for them, letter by letter: <guest.spell>',
      [
        ok('spell', u('つづりは<guest.spell>です。', 'tsuzuri wa <guest.spell> desu', "It's spelled <guest.spell>."), 'ask-number', ['tsuzuri-wa']),
        ...oks('spell-short', 'ask-number', ['tsuzuri-wa'], u('<guest.spell>です。', '<guest.spell> desu', '<guest.spell>.'), u('はい、<guest.spell>です。', 'hai, <guest.spell> desu', 'Yes, <guest.spell>.')),
      ],
      ['The letters by their Japanese names, slowly.', 'tsuzuri-wa', 'つづりは…'],
      rescue(u('<guest.spell>でよろしいですか？', '<guest.spell> de yoroshii desu ka', '<guest.spell>, is that right?'), 'ask-number'),
    ),
    partner('ask-number', u('ありがとうございます。{続|つづ}いて、お{電話番号|でんわばんごう}をお{願|ねが}いします。', 'arigatou gozaimasu. tsuzuite, odenwa bangou wo onegaishimasu', 'Thank you. And a phone number, please.'), 'give-number', { variants: [u('ありがとうございます。ご{連絡先|れんらくさき}のお{電話番号|でんわばんごう}は？', 'arigatou gozaimasu. gorenrakusaki no odenwa bangou wa', 'Thank you. And a number we can reach you on?')], simpler: u('{電話番号|でんわばんごう}は？', 'denwa bangou wa', 'Your phone number?') }),
    learner(
      'give-number',
      'Give your number, a digit at a time: <number>',
      [
        ...oks('number', '<afterNumber>', ['denwa-bangou-wa'], u('{電話番号|でんわばんごう}は<number>です。', 'denwa bangou wa <number> desu', 'My phone number is <number>.'), u('<number>です。', '<number> desu', "It's <number>."), u('はい、<number>です。', 'hai, <number> desu', "Yes, it's <number>."), u('{電話番号|でんわばんごう}は<number.bare>です。', 'denwa bangou wa <number.bare> desu', 'My phone number is <number.bare>.'), u('<number.bare>です。', '<number.bare> desu', "It's <number.bare>.")),
      ],
      ['Zero is ゼロ, and の stands for the dash. No hurry.', 'denwa-bangou-wa', '{電話番号|でんわばんごう}は…'],
      rescue(u('ゆっくりで{大丈夫|だいじょうぶ}ですよ。', 'yukkuri de daijoubu desu yo', 'Take your time.'), '<afterNumber>'),
    ),
    partner('read-back', u('{復唱|ふくしょう}いたします。<number>でよろしいですか？', 'fukushou itashimasu. <number> de yoroshii desu ka', "I'll read that back. <number>. Is that right?"), 'judge-right', { simpler: u('<number>ですか？', '<number> desu ka', '<number>?') }),
    learner(
      'judge-right',
      'Your number is <number>. Listen to them read it back: have they got it?',
      [
        ...oks('right', 'offer-time', ['atte-imasu'], u('はい、{合|あ}っています。', 'hai, atte imasu', "Yes, that's right."), u('{合|あ}っています。', 'atte imasu', "That's right.")),
        ...oks('yes', 'offer-time', [], u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine."), u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.')),
      ],
      ['Follow along digit by digit. If it all matches, say so.', 'atte-imasu', 'はい、…'],
      rescue(u('{間違|まちが}いなさそうですね。', 'machigai nasasou desu ne', 'That seems to be right.'), 'offer-time'),
    ),
    partner('read-wrong', u('{復唱|ふくしょう}いたします。<number.wrong>でよろしいですか？', 'fukushou itashimasu. <number.wrong> de yoroshii desu ka', "I'll read that back. <number.wrong>. Is that right?"), 'put-right', { simpler: u('<number.wrong>ですか？', '<number.wrong> desu ka', '<number.wrong>?') }),
    learner(
      'put-right',
      'Your number is <number>. Listen to them read it back: have they got it?',
      [
        ...oks('correct', 'offer-time', ['denwa-bangou-wa'], u('いいえ、<number>です。', 'iie, <number> desu', "No, it's <number>."), u('いいえ、{違|ちが}います。<number>です。', 'iie, chigaimasu. <number> desu', "No, that's not right. It's <number>."), u('いいえ、<number.bare>です。', 'iie, <number.bare> desu', "No, it's <number.bare>."), u('すみません、<number>です。', 'sumimasen, <number> desu', "Sorry, it's <number>.")),
        ok('not-right', u('いいえ、{違|ちが}います。', 'iie, chigaimasu', "No, that's not right."), 'offer-time'),
      ],
      ['Two digits changed places, or the start was off. Say いいえ, then the whole number again.', 'denwa-bangou-wa', 'いいえ、…'],
      rescue(u('{失礼|しつれい}しました。<number>ですね。', 'shitsurei shimashita. <number> desu ne', 'I beg your pardon. <number>.'), 'offer-time'),
    ),
    partner('offer-time', u('ありがとうございます。では、<offer>はいかがでしょうか？', 'arigatou gozaimasu. dewa, <offer> wa ikaga deshou ka', 'Thank you. How would <offer> be, then?'), 'take-time', { simpler: u('<offer>はどうですか？', '<offer> wa dou desu ka', 'How about <offer>?') }),
    learner(
      'take-time',
      'They offer a day and a time. Take it',
      [
        ok('take', u('はい、<offer>でお{願|ねが}いします。', 'hai, <offer> de onegaishimasu', 'Yes, <offer>, please.'), 'booking-number', ['de-onegaishimasu']),
        ...oks('take-alt', 'booking-number', [], u('<offer>で{大丈夫|だいじょうぶ}です。', '<offer> de daijoubu desu', '<Offer> is fine.'), u('<offer>にお{願|ねが}いします。', '<offer> ni onegaishimasu', '<Offer>, please.'), u('<offer>ですね。お{願|ねが}いします。', '<offer> desu ne. onegaishimasu', '<Offer>, right? Yes, please.')),
      ],
      ['A day, の, a time. Say both back, with で.', 'de-onegaishimasu', 'はい、<offer>…'],
      rescue(u('では、<offer>でお{取|と}りしますね。', 'dewa, <offer> de otori shimasu ne', "I'll book <offer>, then."), 'booking-number'),
      { keys: ['<offer>'] },
    ),
    partner('booking-number', u('かしこまりました。ご{予約番号|よやくばんごう}は、<ticket>です。', 'kashikomarimashita. goyoyaku bangou wa, <ticket> desu', 'Certainly. Your booking number is <ticket>.'), 'check-ticket', { simpler: u('{番号|ばんごう}は<ticket>です。', 'bangou wa <ticket> desu', 'The number is <ticket>.') }),
    learner(
      'check-ticket',
      'Write the number down, and read it back',
      [
        ...oks('ticket', 'see-you', ['desu-ne'], u('<ticket>ですね。', '<ticket> desu ne', '<ticket>, right?'), u('<ticket>ですね。わかりました。', '<ticket> desu ne. wakarimashita', '<ticket>, right? Got it.'), u('<ticket>ですね。ありがとうございます。', '<ticket> desu ne. arigatou gozaimasu', '<ticket>, right? Thank you.')),
      ],
      ['Three digits. もう一度 gets you another listen.', 'desu-ne', '<ticket>…'],
      rescue(u('<ticket>でございます。', '<ticket> de gozaimasu', "It's <ticket>."), 'see-you'),
      { keys: ['<ticket>'] },
    ),
    partner('see-you', u('はい。それでは、お{待|ま}ちしております。', 'hai. soredewa, omachi shite orimasu', 'Yes. We look forward to seeing you, then.'), 'hang-up'),
    learner(
      'hang-up',
      'All done. End the call politely',
      [
        ...oks('bye', null, ['shitsurei-shimasu'], u('よろしくお{願|ねが}いします。{失礼|しつれい}します。', 'yoroshiku onegaishimasu. shitsurei shimasu', 'Thank you. Goodbye.'), u('ありがとうございます。{失礼|しつれい}します。', 'arigatou gozaimasu. shitsurei shimasu', 'Thank you. Goodbye.'), u('{失礼|しつれい}します。', 'shitsurei shimasu', 'Goodbye.'), u('ありがとうございました。{失礼|しつれい}します。', 'arigatou gozaimashita. shitsurei shimasu', 'Thank you very much. Goodbye.')),
        meh('thanks-only', u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you very much.'), null, 'Good. 失礼します after it closes the call.'),
      ],
      ['The polite way to take your leave.', 'shitsurei-shimasu', '{失礼|しつれい}…'],
      rescue(u('お{大事|だいじ}になさってください。', 'odaiji ni nasatte kudasai', 'Do take care.'), null),
    ),

    partner('which-letter', u('{申|もう}し{訳|わけ}ございません、お{電話|でんわ}が{少|すこ}し{遠|とお}くて…。{最初|さいしょ}の{文字|もじ}は、<letter.heard>でしょうか？', 'moushiwake gozaimasen, odenwa ga sukoshi tookute. saisho no moji wa, <letter.heard> deshou ka', "I'm so sorry, the line is a little faint… Is the first letter <letter.heard>?"), 'say-letter', { simpler: u('<letter.heard>ですか？', '<letter.heard> desu ka', 'Is it <letter.heard>?') }),
    learner(
      'say-letter',
      'It’s <letter>, not what they heard. Make it clear: <letter>, as in <letter.as>',
      [
        ...oks('letter', 'got-letter', [], u('いいえ、<letter>です。<letter.as>の<letter>です。', 'iie, <letter> desu. <letter.as> no <letter> desu', "No, it's <letter>. <letter> for <letter.as>."), u('いいえ、<letter.as>の<letter>です。', 'iie, <letter.as> no <letter> desu', "No, it's <letter> for <letter.as>."), u('<letter.as>の<letter>です。', '<letter.as> no <letter> desu', "It's <letter> for <letter.as>."), u('いいえ、<letter>です。', 'iie, <letter> desu', "No, it's <letter>.")),
      ],
      ['The word, の, and the letter: “banana’s B”.', null, 'いいえ、<letter.as>の…'],
      rescue(u('<letter.as>の<letter>でしょうか？', '<letter.as> no <letter> deshou ka', '<letter> for <letter.as>?'), 'got-letter'),
    ),
    partner('got-letter', u('<letter.as>の<letter>ですね。ありがとうございます。', '<letter.as> no <letter> desu ne. arigatou gozaimasu', '<letter> for <letter.as>. Thank you.'), 'confirm-letter', { simpler: u('<letter>ですね。', '<letter> desu ne', '<letter>, right?') }),
    learner(
      'confirm-letter',
      'They have it now. Tell them that’s right',
      [
        ...oks('right', 'ask-number', ['atte-imasu'], u('はい、{合|あ}っています。', 'hai, atte imasu', "Yes, that's right."), u('{合|あ}っています。', 'atte imasu', "That's right.")),
        ok('yes', u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), 'ask-number'),
      ],
      ['For facts: “it matches”.', 'atte-imasu', 'はい、{合|あ}って…'],
      rescue(u('では、{次|つぎ}に{進|すす}みますね。', 'dewa, tsugi ni susumimasu ne', "I'll move on, then."), 'ask-number'),
    ),

    partner('your-number', u('さくら{歯科|しか}でございます。ご{予約|よやく}の{変更|へんこう}ですね。{予約番号|よやくばんごう}をお{願|ねが}いします。', 'sakura shika de gozaimasu. goyoyaku no henkou desu ne. yoyaku bangou wo onegaishimasu', 'Sakura Dental. You’d like to change a booking. The booking number, please.'), 'give-ticket', { simpler: u('{予約番号|よやくばんごう}は？', 'yoyaku bangou wa', 'The booking number?') }),
    learner(
      'give-ticket',
      'It’s on your notepad: 番号 <ticket>',
      [
        ...oks('ticket', 'which-day', [], u('<ticket>です。', '<ticket> desu', "It's <ticket>."), u('{予約番号|よやくばんごう}は<ticket>です。', 'yoyaku bangou wa <ticket> desu', 'The booking number is <ticket>.'), u('{番号|ばんごう}は<ticket>です。', 'bangou wa <ticket> desu', 'The number is <ticket>.')),
      ],
      ['A digit at a time, then です.', null, '<ticket>…'],
      rescue(u('<ticket>でしょうか？', '<ticket> deshou ka', 'Is it <ticket>?'), 'which-day'),
    ),
    partner('which-day', u('<guest>{様|さま}ですね。でしたら、<later>が{空|あ}いておりますが。', '<guest> sama desu ne. deshitara, <later> ga aite orimasu ga', '<Guest>, thank you. In that case, we have <later> free.'), 'take-later', { simpler: u('<later>はどうですか？', '<later> wa dou desu ka', 'How about <later>?') }),
    learner(
      'take-later',
      'That suits your friend. Take the new day and time',
      [
        ok('later', u('じゃあ、<later>でお{願|ねが}いします。', 'jaa, <later> de onegaishimasu', '<Later>, then, please.'), 'changed', ['de-onegaishimasu']),
        ...oks('later-alt', 'changed', [], u('<later>で{大丈夫|だいじょうぶ}です。', '<later> de daijoubu desu', '<Later> is fine.'), u('<later>にお{願|ねが}いします。', '<later> ni onegaishimasu', '<Later>, please.'), u('<later>ですね。お{願|ねが}いします。', '<later> desu ne. onegaishimasu', '<Later>, right? Yes, please.')),
      ],
      ['空いています is “is free”. Say the day and the time back, with で.', 'de-onegaishimasu', 'じゃあ、<later>…'],
      rescue(u('では、<later>に{変更|へんこう}しますね。', 'dewa, <later> ni henkou shimasu ne', "I'll change it to <later>, then."), 'changed'),
      { keys: ['<later>'] },
    ),
    partner('changed', u('かしこまりました。{変更|へんこう}いたしました。お{待|ま}ちしております。', 'kashikomarimashita. henkou itashimashita. omachi shite orimasu', "Certainly. That's changed for you. We look forward to seeing you."), 'hang-up'),

    partner('been-before', u('{患者様|かんじゃさま}は、{当院|とういん}は{初|はじ}めてでいらっしゃいますか？', 'kanjasama wa, touin wa hajimete de irasshaimasu ka', 'Is this the patient’s first visit to us?'), 'first-visit', { simpler: u('お{友達|ともだち}は、{初|はじ}めてですか？', 'otomodachi wa, hajimete desu ka', "Is it your friend's first time?") }),
    learner(
      'first-visit',
      'Your friend has never been there. Say so',
      [
        ...oks('first', 'what-trouble', ['hajimete-desu'], u('はい、{初|はじ}めてです。', 'hai, hajimete desu', "Yes, it's the first time."), u('{初|はじ}めてです。', 'hajimete desu', "It's the first time.")),
        ok('yes', u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), 'what-trouble'),
      ],
      ['当院 is “this clinic”. The rest you know.', 'hajimete-desu', 'はい、…'],
      rescue(u('{診察券|しんさつけん}はお{持|も}ちではないですね。', 'shinsatsuken wa omochi de wa nai desu ne', 'No patient card yet, then.'), 'what-trouble'),
    ),
    partner('what-trouble', u('どうなさいましたか？', 'dou nasaimashita ka', 'What seems to be the trouble?'), 'toothache', { simpler: u('どうしましたか？', 'dou shimashita ka', "What's wrong?") }),
    learner(
      'toothache',
      'It’s a tooth, and it hurts. A tooth is 歯',
      [
        ...oks('tooth', 'whose-name', ['ga-itai-ndesu'], u('{歯|は}が{痛|いた}いんです。', 'ha ga itai ndesu', 'It’s a tooth that hurts.'), u('{友達|ともだち}は{歯|は}が{痛|いた}いんです。', 'tomodachi wa ha ga itai ndesu', 'My friend has toothache.'), u('{歯|は}が{痛|いた}いです。', 'ha ga itai desu', 'It’s a tooth that hurts.')),
        ok('tooth-says', u('{歯|は}が{痛|いた}いそうです。', 'ha ga itai sou desu', 'They say a tooth hurts.'), 'whose-name'),
      ],
      ['The part that hurts takes が.', 'ga-itai-ndesu', '{歯|は}が…'],
      rescue(u('{歯|は}の{痛|いた}みでしょうか？', 'ha no itami deshou ka', 'Is it toothache?'), 'whose-name'),
    ),
  ],
  twists: [
    { id: 'first-visit', briefing: 'You’ve said you want to book, and they have some questions first.', startTurnId: 'been-before' },
    { id: 'lost-letter', briefing: 'You’ve just spelled a friend’s name, but the line isn’t good.', startTurnId: 'which-letter' },
    { id: 'change', briefing: '<guest> can’t make the appointment. You ring to move it.', startTurnId: 'your-number' },
  ],
};

export default bookingDetails;
