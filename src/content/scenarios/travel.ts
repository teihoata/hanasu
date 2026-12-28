import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const travel: Scenario = {
  id: 'travel',
  briefing: 'You arrive at an inn with a booking under <me>, for <nights>. Check in and find out about dinner and the bath.',
  partner: { name: 'フロントの{人|ひと}', role: 'Front desk', register: 'keigo' },
  registerNote: 'Inns and hotels use the most formal keigo you will meet. You still only need です and ます.',
  tips: [
    'Shoes come off at the entrance; use the slippers, but not on tatami.',
    'Wash before getting into the bath, and keep your towel out of the water.',
    'Have your passport ready: visitors from abroad are asked for it.',
  ],
  slots: [
    slot('me', v('スミス', 'sumisu', 'Smith')),
    slot('nights', v('{二泊|にはく}', 'nihaku', 'two nights'), v('{一泊|いっぱく}', 'ippaku', 'one night'), v('{三泊|さんぱく}', 'sanpaku', 'three nights')),
    slot('dinner', v('{六時|ろくじ}', 'rokuji', 'six'), v('{七時|しちじ}', 'shichiji', 'seven'), v('{五時半|ごじはん}', 'goji han', 'half past five'), v('{六時半|ろくじはん}', 'rokuji han', 'half past six')),
    slot('bathEnd', v('{十一時|じゅういちじ}', 'juuichiji', 'eleven'), v('{十時|じゅうじ}', 'juuji', 'ten'), v('{十二時|じゅうにじ}', 'juuniji', 'midnight'), v('{十時半|じゅうじはん}', 'juuji han', 'half past ten')),
    slot('floor', v('{三階|さんがい}', 'sangai', 'the third floor'), v('{二階|にかい}', 'nikai', 'the second floor'), v('{五階|ごかい}', 'gokai', 'the fifth floor')),
    slot('checkIn', v('{三時|さんじ}', 'sanji', 'three'), v('{四時|よじ}', 'yoji', 'four'), v('{二時半|にじはん}', 'niji han', 'half past two')),
    slot('breakfast', v('{七時半|しちじはん}', 'shichiji han', 'half past seven'), v('{八時|はちじ}', 'hachiji', 'eight'), v('{七時|しちじ}', 'shichiji', 'seven')),
    way('afterBath', 'key', 'bath-floor'),
  ],
  introduces: [
    chunk('yoyaku-shita', '{予約|よやく}した〜です', 'yoyaku shita 〜 desu', "I'm 〜, I have a booking", 'The past verb sits right before your name.', [u('{予約|よやく}した<me>です。', 'yoyaku shita <me> desu', "I'm <me>, I booked.")]),
    chunk('wa-nanji-kara', '〜は{何時|なんじ}からですか', '〜 wa nanji kara desu ka', 'What time does 〜 start?', 'Pair it with 何時までですか for when it ends.', [u('{夕食|ゆうしょく}は{何時|なんじ}からですか？', 'yuushoku wa nanji kara desu ka', 'What time is dinner from?')]),
    chunk('wo-azukatte', '〜を{預|あず}かってもらえますか', '〜 wo azukatte moraemasu ka', 'Could you look after 〜?', 'てもらえますか asks a favour politely.', [u('{荷物|にもつ}を{預|あず}かってもらえますか？', 'nimotsu wo azukatte moraemasu ka', 'Could you look after my bags?')]),
  ],
  reviews: ['temo-ii-desu-ka', 'wa-doko-desu-ka', 'desu-ne'],
  drills: [
    listenFor('catch-name', ['yoyaku-shita'], 'What do they need?', u('お{名前|なまえ}をお{伺|うかが}いしてもよろしいですか？', 'onamae wo oukagai shite mo yoroshii desu ka', 'May I have your name?'), ['Your name', 'Your passport', 'Your payment'], 0),
    shadow('shadow-checkin', ['yoyaku-shita'], 'Say you have a booking.', u('{予約|よやく}した<me>です。', 'yoyaku shita <me> desu', "I'm <me>, I have a booking.")),
    build('build-bath', ['wa-nanji-kara'], 'Ask what time the bath opens.', u('お{風呂|ふろ}は{何時|なんじ}からですか？', 'ofuro wa nanji kara desu ka', 'What time is the bath from?'), ['お{風呂|ふろ}', 'は', '{何時|なんじ}', 'から', 'ですか'], ['まで', 'を'], 'は sets the topic, から is “from”.'),
    build('build-bags', ['wo-azukatte'], 'Ask them to hold this bag.', u('このかばんを{預|あず}かってもらえますか？', 'kono kaban wo azukatte moraemasu ka', 'Could you look after this bag?'), ['この', 'かばん', 'を', '{預|あず}かって', 'もらえますか'], ['に', 'が'], 'The thing handed over takes を.'),
    swap('swap-until', ['wa-nanji-kara'], 'Now ask when breakfast ends.', '〜は{何時|なんじ}までですか', u('{朝食|ちょうしょく}は{何時|なんじ}からですか？', 'choushoku wa nanji kara desu ka', 'What time does breakfast start?'), u('{朝食|ちょうしょく}は{何時|なんじ}までですか？', 'choushoku wa nanji made desu ka', 'What time does breakfast end?')),
    respond('respond-nights', ['desu-ne'], 'You booked <nights>. Confirm.', u('<nights>でよろしいですか？', '<nights> de yoroshii desu ka', '<Nights>, is that right?'), u('はい、<nights>です。', 'hai, <nights> desu', 'Yes, <nights>.'), [u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine.")]),
    shadow('shadow-bags', ['wo-azukatte'], 'Your room isn’t ready. Ask about your suitcase.', u('スーツケースを{預|あず}かってもらえますか？', 'suutsukeesu wo azukatte moraemasu ka', 'Could you look after my suitcase?')),
  ],
  recalls: [
    recall('booked-dinner', ['yoyaku-shita'], 'You walk into a restaurant where you have a table booked. Tell them who you are.', u('{予約|よやく}した<me>です。', 'yoyaku shita <me> desu', "I'm <me>, I have a booking."), [u('{予約|よやく}している<me>です。', 'yoyaku shite iru <me> desu', "I'm <me>, I have a booking."), u('<me>で{予約|よやく}しています。', '<me> de yoyaku shite imasu', 'I have a booking under <me>.')]),
    recall('booked-dentist', ['yoyaku-shita'], 'At the hairdresser’s desk, on time for your appointment.', u('{予約|よやく}した<me>です。', 'yoyaku shita <me> desu', "I'm <me>, I have an appointment."), [u('{予約|よやく}している<me>です。', 'yoyaku shite iru <me> desu', "I'm <me>, I have an appointment."), u('<me>で{予約|よやく}しています。', '<me> de yoyaku shite imasu', 'I have an appointment under <me>.')]),
    recall('from-breakfast', ['wa-nanji-kara'], 'You want to eat early tomorrow. Ask when breakfast starts.', u('{朝食|ちょうしょく}は{何時|なんじ}からですか？', 'choushoku wa nanji kara desu ka', 'What time does breakfast start?'), [u('{朝|あさ}ごはんは{何時|なんじ}からですか？', 'asagohan wa nanji kara desu ka', 'What time does breakfast start?')]),
    recall('from-shop', ['wa-nanji-kara'], 'You ring a museum. Ask what time it opens.', u('{美術館|びじゅつかん}は{何時|なんじ}からですか？', 'bijutsukan wa nanji kara desu ka', 'What time does the museum open?'), [u('{何時|なんじ}からですか？', 'nanji kara desu ka', 'From what time?'), u('{何時|なんじ}に{開|あ}きますか？', 'nanji ni akimasu ka', 'What time do you open?'), u('{何時|なんじ}から{開|あ}いていますか？', 'nanji kara aite imasu ka', 'What time are you open from?')]),
    recall('until-pool', ['wa-nanji-kara'], 'Is there time for a swim? Ask how late the pool is open.', u('プールは{何時|なんじ}までですか？', 'puuru wa nanji made desu ka', 'How late is the pool open?'), [u('プールは{何時|なんじ}まで{開|あ}いていますか？', 'puuru wa nanji made aite imasu ka', 'How late is the pool open?')]),
    recall('hold-suitcase', ['wo-azukatte'], 'You have checked out, but your train is at six. Ask the desk to keep your bags.', u('{荷物|にもつ}を{預|あず}かってもらえますか？', 'nimotsu wo azukatte moraemasu ka', 'Could you look after my bags?'), [u('{荷物|にもつ}を{預|あず}かっていただけますか？', 'nimotsu wo azukatte itadakemasu ka', 'Could you possibly look after my bags?'), u('{荷物|にもつ}を{預|あず}けてもいいですか？', 'nimotsu wo azukete mo ii desu ka', 'May I leave my bags here?')]),
    recall('hold-coat', ['wo-azukatte'], 'A smart restaurant, a wet coat. Ask them to take it.', u('コートを{預|あず}かってもらえますか？', 'kooto wo azukatte moraemasu ka', 'Could you take my coat?'), [u('コートを{預|あず}かっていただけますか？', 'kooto wo azukatte itadakemasu ka', 'Could you possibly take my coat?'), u('このコートを{預|あず}かってもらえますか？', 'kono kooto wo azukatte moraemasu ka', 'Could you take this coat?')]),
  ],
  startTurnId: 'welcome',
  turns: [
    partner('welcome', u('いらっしゃいませ。チェックインでございますか？', 'irasshaimase. chekku in de gozaimasu ka', 'Welcome. Are you checking in?'), 'name', { variants: [u('ようこそお{越|こ}しくださいました。ご{宿泊|しゅくはく}のお{客様|きゃくさま}ですか？', 'youkoso okoshi kudasaimashita. goshukuhaku no okyakusama desu ka', 'Welcome to our inn. Are you staying with us?')], simpler: u('チェックインですか？', 'chekku in desu ka', 'Checking in?') }),
    learner(
      'name',
      'Say you are <me> and you booked',
      [
        ok('booked', u('はい、{予約|よやく}した<me>です。', 'hai, yoyaku shita <me> desu', "Yes, I'm <me>, I booked."), 'nights', ['yoyaku-shita']),
        ...oks('booked-iru', 'nights', ['yoyaku-shita'], u('{予約|よやく}している<me>です。', 'yoyaku shite iru <me> desu', "I'm <me>, I have a booking."), u('{予約|よやく}していた<me>です。', 'yoyaku shite ita <me> desu', "I'm <me>, I had booked.")),
        ...oks('booked-alt', 'nights', [], u('はい、<me>で{予約|よやく}しています。', 'hai, <me> de yoyaku shite imasu', 'Yes, I have a booking under <me>.'), u('はい、<me>です。', 'hai, <me> desu', "Yes, I'm <me>.")),
      ],
      ['“The <me> who booked.”', 'yoyaku-shita', '{予約|よやく}した…'],
      rescue(u('お{名前|なまえ}をお{願|ねが}いいたします。', 'onamae wo onegai itashimasu', 'Your name, please.'), 'nights'),
    ),
    partner('nights', u('<me>{様|さま}ですね。<nights>でよろしいでしょうか？', '<me> sama desu ne. <nights> de yoroshii deshou ka', '<Me>, thank you. <Nights>, is that right?'), 'confirm-nights', { simpler: u('<nights>ですか？', '<nights> desu ka', '<Nights>?') }),
    learner(
      'confirm-nights',
      'They have it right. Confirm',
      [
        ...oks('nights', 'passport', [], u('はい、<nights>です。', 'hai, <nights> desu', 'Yes, <nights>.'), u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine.")),
      ],
      ['“Yes, that’s right.”', null, 'はい、…'],
      rescue(u('では、<nights>でお{取|と}りしております。', 'dewa, <nights> de otori shite orimasu', 'We have you down for <nights>, then.'), 'passport'),
    ),
    partner('passport', u('ありがとうございます。パスポートを{拝見|はいけん}してもよろしいですか？', 'arigatou gozaimasu. pasupooto wo haiken shite mo yoroshii desu ka', 'Thank you. May I see your passport?'), 'give', { simpler: u('パスポートをお{願|ねが}いします。', 'pasupooto wo onegaishimasu', 'Your passport, please.') }),
    learner(
      'give',
      'Hand it over',
      [
        ...oks('douzo', 'dinner', [], u('はい、どうぞ。', 'hai, douzo', 'Yes, here you are.'), u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, here you are.')),
        meh('kore', u('はい、これです。', 'hai, kore desu', 'Yes, this is it.'), 'dinner', 'They will understand. When you hand something over, どうぞ is the word.'),
      ],
      ['The word for “here you are”.', null, 'はい、…'],
      rescue(u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'dinner'),
    ),
    partner('dinner', u('ありがとうございます。ご{夕食|ゆうしょく}は{一階|いっかい}のお{食事処|しょくじどころ}でご{用意|ようい}いたします。', 'arigatou gozaimasu. goyuushoku wa ikkai no oshokujidokoro de goyoui itashimasu', 'Thank you. Dinner is served in the dining room on the ground floor.'), 'ask-dinner', { simpler: u('ご{夕食|ゆうしょく}は{一階|いっかい}です。', 'goyuushoku wa ikkai desu', 'Dinner is on the ground floor.') }),
    learner(
      'ask-dinner',
      'Ask what time dinner is from',
      [
        ok('dinner-from', u('{夕食|ゆうしょく}は{何時|なんじ}からですか？', 'yuushoku wa nanji kara desu ka', 'What time is dinner from?'), 'six', ['wa-nanji-kara']),
        ...oks('dinner-from-alt', 'six', ['wa-nanji-kara'], u('{何時|なんじ}からですか？', 'nanji kara desu ka', 'From what time?'), u('{晩|ばん}ごはんは{何時|なんじ}からですか？', 'bangohan wa nanji kara desu ka', 'What time is dinner from?')),
        ok('dinner-what', u('{夕食|ゆうしょく}は{何時|なんじ}ですか？', 'yuushoku wa nanji desu ka', 'What time is dinner?'), 'six'),
      ],
      ['“As for dinner, from what time?”', 'wa-nanji-kara', '{夕食|ゆうしょく}は…'],
      rescue(u('お{時間|じかん}をご{案内|あんない}いたします。', 'ojikan wo goannai itashimasu', "Let me tell you the times."), 'six'),
    ),
    partner('six', u('<dinner>からでございます。', '<dinner> kara de gozaimasu', 'From <dinner>.'), 'check-dinner', { simpler: u('<dinner>からです。', '<dinner> kara desu', 'From <dinner>.') }),
    learner(
      'check-dinner',
      'Check the time, so you don’t miss it',
      [
        ...oks('dinner', 'bath', ['desu-ne'], u('<dinner>からですね。', '<dinner> kara desu ne', 'From <dinner>, right?'), u('<dinner>ですね。', '<dinner> desu ne', '<Dinner>, right?'), u('<dinner>からですね。わかりました。', '<dinner> kara desu ne. wakarimashita', 'From <dinner>, right? Got it.')),
      ],
      ['Say the time back with ですね. もう一度 gets you another listen.', 'desu-ne', '<dinner>…'],
      rescue(u('<dinner>からですよ。', '<dinner> kara desu yo', "It's from <dinner>."), 'bath'),
      { keys: ['<dinner>'] },
    ),
    partner('bath', u('はい。{大浴場|だいよくじょう}は<floor>にございます。', 'hai. daiyokujou wa <floor> ni gozaimasu', 'Yes. The big bath is on <floor>.'), 'ask-bath', { simpler: u('お{風呂|ふろ}は<floor>です。', 'ofuro wa <floor> desu', 'The bath is on <floor>.') }),
    learner(
      'ask-bath',
      'Ask until what time the bath is open',
      [
        ok('until', u('お{風呂|ふろ}は{何時|なんじ}までですか？', 'ofuro wa nanji made desu ka', 'Until what time is the bath open?'), 'eleven', ['wa-nanji-kara']),
        ...oks('until-alt', 'eleven', [], u('{何時|なんじ}までですか？', 'nanji made desu ka', 'Until what time?'), u('お{風呂|ふろ}は{何時|なんじ}まで{入|はい}れますか？', 'ofuro wa nanji made hairemasu ka', 'How late can I use the bath?'), u('{大浴場|だいよくじょう}は{何時|なんじ}までですか？', 'daiyokujou wa nanji made desu ka', 'Until what time is the big bath open?')),
      ],
      ['Same shape, with “until”.', 'wa-nanji-kara', 'お{風呂|ふろ}は…'],
      rescue(u('ご{利用|りよう}{時間|じかん}ですね。', 'goriyou jikan desu ne', 'You mean the hours.'), 'eleven'),
    ),
    partner('eleven', u('{夜|よる}は<bathEnd>まででございます。', 'yoru wa <bathEnd> made de gozaimasu', 'Until <bathEnd> at night.'), '<afterBath>', { simpler: u('<bathEnd>までです。', '<bathEnd> made desu', 'Until <bathEnd>.') }),
    learner(
      'bath-floor',
      'You heard the hours. Which floor was it, though? Ask',
      [
        ...oks('floor', 'floor-again', [], u('お{風呂|ふろ}は{何階|なんがい}ですか？', 'ofuro wa nangai desu ka', 'Which floor is the bath on?'), u('{何階|なんがい}ですか？', 'nangai desu ka', 'Which floor?'), u('お{風呂|ふろ}は{何階|なんがい}でしたか？', 'ofuro wa nangai deshita ka', 'Which floor was the bath on?')),
        ok('floor-where', u('お{風呂|ふろ}はどこですか？', 'ofuro wa doko desu ka', 'Where is the bath?'), 'floor-again', ['wa-doko-desu-ka']),
      ],
      ['A floor is 階. “Which one” is 何.', null, 'お{風呂|ふろ}は{何|なん}…'],
      rescue(u('{場所|ばしょ}でございますか？', 'basho de gozaimasu ka', 'Where it is, you mean?'), 'floor-again'),
    ),
    partner('floor-again', u('<floor>でございます。', '<floor> de gozaimasu', "It's on <floor>."), 'check-floor'),
    learner(
      'check-floor',
      'Now check the floor',
      [
        ...oks('floor-check', 'key', ['desu-ne'], u('<floor>ですね。', '<floor> desu ne', '<Floor>, right?'), u('<floor>ですね。ありがとうございます。', '<floor> desu ne. arigatou gozaimasu', '<Floor>, right? Thank you.')),
      ],
      ['Say the floor back with ですね.', 'desu-ne', '<floor>…'],
      rescue(u('<floor>でございますよ。', '<floor> de gozaimasu yo', "It's <floor>."), 'key'),
      { keys: ['<floor>'] },
    ),
    partner('key', u('こちらがお{部屋|へや}の{鍵|かぎ}でございます。どうぞごゆっくりお{過|す}ごしください。', 'kochira ga oheya no kagi de gozaimasu. douzo goyukkuri osugoshi kudasai', 'Here is your room key. Please enjoy your stay.'), null),

    partner('lost', u('{申|もう}し{訳|わけ}ございません。ご{予約|よやく}が{見|み}つからないのですが。', 'moushiwake gozaimasen. goyoyaku ga mitsukaranai no desu ga', "I'm very sorry. I can't find your booking."), 'show', { simpler: u('ご{予約|よやく}がありません。', 'goyoyaku ga arimasen', 'There is no booking.') }),
    learner(
      'show',
      'Ask them to look at this email, or to check again',
      [
        ...oks('mail', 'found', [], u('このメールを{見|み}てもらえますか？', 'kono meeru wo mite moraemasu ka', 'Could you look at this email?'), u('このメールを{見|み}ていただけますか？', 'kono meeru wo mite itadakemasu ka', 'Could you possibly look at this email?')),
        ...oks('again', 'found', [], u('もう{一度|いちど}{確認|かくにん}してもらえますか？', 'mou ichido kakunin shite moraemasu ka', 'Could you check again?'), u('もう{一度|いちど}{調|しら}べてもらえますか？', 'mou ichido shirabete moraemasu ka', 'Could you look again?')),
        meh('mail-kudasai', u('このメールを{見|み}てください。', 'kono meeru wo mite kudasai', 'Please look at this email.'), 'found', 'Clear, and polite enough. てもらえますか asks rather than tells.'),
      ],
      ['Ask a favour with てもらえますか.', 'wo-azukatte', 'このメールを…'],
      rescue(u('もう{一度|いちど}お{調|しら}べいたします。', 'mou ichido oshirabe itashimasu', "I'll look once more."), 'found'),
    ),
    partner('found', u('{大変|たいへん}{失礼|しつれい}いたしました。ご{予約|よやく}、{確認|かくにん}できました。', 'taihen shitsurei itashimashita. goyoyaku, kakunin dekimashita', 'My sincere apologies. I have found your booking.'), 'relief', { simpler: u('ご{予約|よやく}、ありました。', 'goyoyaku, arimashita', 'Your booking is here.') }),
    learner(
      'relief',
      'That’s a relief. Say so, or thank them',
      [
        ...oks('good', 'nights', [], u('よかったです。', 'yokatta desu', "I'm glad."), u('よかったです。ありがとうございます。', 'yokatta desu. arigatou gozaimasu', "I'm glad. Thank you."), u('ああ、よかった。', 'aa, yokatta', 'Oh, thank goodness.'), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('いえいえ、{大丈夫|だいじょうぶ}です。', 'ieie, daijoubu desu', "Not at all, it's fine.")),
      ],
      ['“It was good” doubles as “I’m relieved”.', null, 'よか…'],
      rescue(u('ご{心配|しんぱい}をおかけしました。', 'goshinpai wo okake shimashita', 'Sorry to have worried you.'), 'nights'),
    ),

    partner('early', u('{申|もう}し{訳|わけ}ございません。チェックインは<checkIn>からでございます。', 'moushiwake gozaimasen. chekku in wa <checkIn> kara de gozaimasu', "I'm very sorry. Check-in is from <checkIn>."), 'ask-bags', { simpler: u('チェックインは<checkIn>からです。', 'chekku in wa <checkIn> kara desu', 'Check-in is from <checkIn>.') }),
    learner(
      'ask-bags',
      'You are early. Ask them to look after your bags',
      [
        ok('bags', u('{荷物|にもつ}を{預|あず}かってもらえますか？', 'nimotsu wo azukatte moraemasu ka', 'Could you look after my bags?'), 'bags-ok', ['wo-azukatte']),
        ...oks('bags-alt', 'bags-ok', ['wo-azukatte'], u('{荷物|にもつ}を{預|あず}かっていただけますか？', 'nimotsu wo azukatte itadakemasu ka', 'Could you possibly look after my bags?'), u('じゃあ、{荷物|にもつ}だけ{預|あず}かってもらえますか？', 'jaa, nimotsu dake azukatte moraemasu ka', 'Could you just look after my bags, then?')),
        ok('bags-may', u('{荷物|にもつ}を{預|あず}けてもいいですか？', 'nimotsu wo azukete mo ii desu ka', 'May I leave my bags here?'), 'bags-ok', ['temo-ii-desu-ka']),
      ],
      ['Bags are 荷物. Then “could you look after…?”', 'wo-azukatte', '{荷物|にもつ}を…'],
      rescue(u('お{荷物|にもつ}をお{預|あず}かりしましょうか？', 'onimotsu wo oazukari shimashou ka', 'Shall I look after your bags?'), 'bags-ok'),
    ),
    partner('bags-ok', u('はい、お{預|あず}かりいたします。', 'hai, oazukari itashimasu', 'Certainly, we will look after them.'), 'be-back'),
    learner(
      'be-back',
      'Say you will be back when check-in opens',
      [
        ...oks('back', 'early-bye', [], u('じゃあ、<checkIn>にまた{来|き}ます。', 'jaa, <checkIn> ni mata kimasu', "I'll be back at <checkIn>, then."), u('<checkIn>に{戻|もど}ります。', '<checkIn> ni modorimasu', "I'll be back at <checkIn>."), u('<checkIn>ですね。また{来|き}ます。', '<checkIn> desu ne. mata kimasu', "<CheckIn>, right? I'll be back.")),
      ],
      ['They told you the time with から. Then に, and “I’ll come again”.', null, '<checkIn>に…'],
      rescue(u('では、<checkIn>にお{待|ま}ちしております。', 'dewa, <checkIn> ni omachi shite orimasu', 'We will see you at <checkIn>, then.'), 'early-bye'),
      { keys: ['<checkIn>'] },
    ),
    partner('early-bye', u('かしこまりました。いってらっしゃいませ。', 'kashikomarimashita. itte rasshaimase', 'Certainly. Have a good time out.'), null),

    partner('anything', u('お{部屋|へや}のことで、{何|なに}かご{不明|ふめい}な{点|てん}はございますか？', 'oheya no koto de, nanika gofumei na ten wa gozaimasu ka', 'Is there anything you would like to know about the room?'), 'ask-wifi', { simpler: u('{何|なに}か、{質問|しつもん}はありますか？', 'nanika, shitsumon wa arimasu ka', 'Any questions?') }),
    learner(
      'ask-wifi',
      'You need the Wi-Fi password. Ask',
      [
        ...oks('wifi', 'wifi-card', [], u('{Wi-Fi|ワイファイ}のパスワードは{何|なん}ですか？', 'waifai no pasuwaado wa nan desu ka', 'What is the Wi-Fi password?'), u('{Wi-Fi|ワイファイ}のパスワードを{教|おし}えてもらえますか？', 'waifai no pasuwaado wo oshiete moraemasu ka', 'Could you tell me the Wi-Fi password?'), u('{Wi-Fi|ワイファイ}はありますか？', 'waifai wa arimasu ka', 'Is there Wi-Fi?')),
      ],
      ['Both words are English, said the Japanese way.', null, '{Wi-Fi|ワイファイ}の…'],
      rescue(u('{Wi-Fi|ワイファイ}でございますか？', 'waifai de gozaimasu ka', 'The Wi-Fi?'), 'wifi-card'),
    ),
    partner('wifi-card', u('お{部屋|へや}のカードに{書|か}いてございます。ほかにはございますか？', 'oheya no kaado ni kaite gozaimasu. hoka ni wa gozaimasu ka', "It's written on the card in your room. Is there anything else?"), 'ask-breakfast', { simpler: u('ほかにありますか？', 'hoka ni arimasu ka', 'Anything else?') }),
    learner(
      'ask-breakfast',
      'Ask what time breakfast starts',
      [
        ok('breakfast', u('{朝食|ちょうしょく}は{何時|なんじ}からですか？', 'choushoku wa nanji kara desu ka', 'What time does breakfast start?'), 'breakfast-time', ['wa-nanji-kara']),
        ...oks('breakfast-alt', 'breakfast-time', ['wa-nanji-kara'], u('{朝|あさ}ごはんは{何時|なんじ}からですか？', 'asagohan wa nanji kara desu ka', 'What time does breakfast start?')),
        ok('breakfast-what', u('{朝食|ちょうしょく}は{何時|なんじ}ですか？', 'choushoku wa nanji desu ka', 'What time is breakfast?'), 'breakfast-time'),
      ],
      ['The dinner question, with breakfast in it.', 'wa-nanji-kara', '{朝食|ちょうしょく}は…'],
      rescue(u('{朝食|ちょうしょく}のお{時間|じかん}ですね。', 'choushoku no ojikan desu ne', 'You mean the breakfast hours.'), 'breakfast-time'),
    ),
    partner('breakfast-time', u('<breakfast>から{九時半|くじはん}まででございます。', '<breakfast> kara kuji han made de gozaimasu', 'From <breakfast> until half past nine.'), 'check-breakfast', { simpler: u('<breakfast>からです。', '<breakfast> kara desu', 'From <breakfast>.') }),
    learner(
      'check-breakfast',
      'Check when it starts',
      [
        ...oks('breakfast-check', 'good-night', ['desu-ne'], u('<breakfast>からですね。', '<breakfast> kara desu ne', 'From <breakfast>, right?'), u('<breakfast>ですね。', '<breakfast> desu ne', '<Breakfast>, right?'), u('<breakfast>からですね。ありがとうございます。', '<breakfast> kara desu ne. arigatou gozaimasu', 'From <breakfast>, right? Thank you.')),
      ],
      ['They gave you a start (から) and an end (まで). You want the start.', 'desu-ne', '<breakfast>…'],
      rescue(u('<breakfast>からでございますよ。', '<breakfast> kara de gozaimasu yo', "It's from <breakfast>."), 'good-night'),
      { keys: ['<breakfast>'] },
    ),
    partner('good-night', u('はい。では、ごゆっくりお{休|やす}みくださいませ。', 'hai. dewa, goyukkuri oyasumi kudasaimase', 'Yes. Have a good night, then.'), null),
  ],
  twists: [
    { id: 'no-booking', briefing: 'The desk cannot find your booking.', startTurnId: 'lost' },
    { id: 'too-early', briefing: 'You have arrived well before check-in time.', startTurnId: 'early' },
    { id: 'questions', briefing: 'You have seen your room and come back down with a couple of questions.', startTurnId: 'anything' },
  ],
};

export default travel;
