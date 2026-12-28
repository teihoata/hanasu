import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, payment, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const taxi: Scenario = {
  id: 'taxi',
  briefing: 'You get into a taxi. Go to <place>, find out how long it takes, and say where to stop.',
  partner: { name: '{運転手|うんてんしゅ}さん', role: 'Taxi driver', register: 'keigo' },
  registerNote: 'Drivers are polite and brief. A place and お願いします is a whole, polite sentence here.',
  tips: [
    'The back door opens and closes by itself. Leave it to the driver.',
    'Nobody tips. The number on the meter is what you pay.',
    'For somewhere small, show the address or the map on your phone.',
  ],
  slots: [
    slot('place', v('{京都駅|きょうとえき}', 'kyouto eki', 'Kyoto Station'), v('{市役所|しやくしょ}', 'shiyakusho', 'the city hall'), v('さくらホテル', 'sakura hoteru', 'the Sakura Hotel'), v('{美術館|びじゅつかん}', 'bijutsukan', 'the art museum')),
    slot('minutes', v('{十五分|じゅうごふん}', 'juugofun', 'fifteen minutes'), v('{十分|じゅっぷん}', 'juppun', 'ten minutes'), v('{二十分|にじゅっぷん}', 'nijuppun', 'twenty minutes')),
    slot(
      'stop',
      v('{次|つぎ}の{信号|しんごう}', 'tsugi no shingou', 'at the next lights'),
      v('コンビニの{前|まえ}', 'konbini no mae', 'in front of the convenience store'),
      v('あの{白|しろ}い{建物|たてもの}の{前|まえ}', 'ano shiroi tatemono no mae', 'in front of that white building'),
    ),
    slot('fare', v('{千八百円|せんはっぴゃくえん}', 'senhappyakuen', '1,800 yen'), v('{九百円|きゅうひゃくえん}', 'kyuuhyakuen', '900 yen'), v('{二千四百円|にせんよんひゃくえん}', 'nisen yonhyakuen', '2,400 yen'), v('{三千二百円|さんぜんにひゃくえん}', 'sanzen nihyakuen', '3,200 yen')),
    slot('jam', v('{四十分|よんじゅっぷん}', 'yonjuppun', 'forty minutes'), v('{三十分|さんじゅっぷん}', 'sanjuppun', 'thirty minutes'), v('{一時間|いちじかん}', 'ichijikan', 'an hour')),
    slot('side', v('{右側|みぎがわ}', 'migigawa', 'on the right'), v('{左側|ひだりがわ}', 'hidarigawa', 'on the left')),
    payment,
    way('afterTime', 'near', 'highway'),
  ],
  introduces: [
    chunk('made-onegaishimasu', '〜までお{願|ねが}いします', '〜 made onegaishimasu', 'To 〜, please', 'まで is “as far as”. You don’t need a verb for going.', [u('{京都駅|きょうとえき}までお{願|ねが}いします。', 'kyouto eki made onegaishimasu', 'To Kyoto Station, please.')]),
    chunk('dono-kurai', 'どのくらいかかりますか', 'dono kurai kakarimasu ka', 'How long does it take?', 'かかる is for time and money alike. どれくらい is just as common.', [u('{駅|えき}までどのくらいかかりますか？', 'eki made dono kurai kakarimasu ka', 'How long does it take to the station?')]),
    chunk('de-tomete-kudasai', '〜で{止|と}めてください', '〜 de tomete kudasai', 'Stop at 〜, please', 'で marks where the stopping happens. すみません first gets the driver’s ear.', [u('{次|つぎ}の{信号|しんごう}で{止|と}めてください。', 'tsugi no shingou de tomete kudasai', 'Stop at the next lights, please.')]),
  ],
  reviews: ['onegaishimasu', 'daijoubu-desu', 'de-onegaishimasu', 'ni-ikitai-ndesu-ga', 'desu-ne'],
  drills: [
    listenFor('catch-where', ['made-onegaishimasu'], 'What does the driver want to know?', u('どちらまで{行|い}かれますか？', 'dochira made ikaremasu ka', 'Where are you going?'), ['Where you are going', 'How you will pay', 'Where you are from'], 0),
    shadow('shadow-to', ['made-onegaishimasu'], 'Tell the driver where to go.', u('<place>までお{願|ねが}いします。', '<place> made onegaishimasu', 'To <place>, please.')),
    build('build-time', ['dono-kurai'], 'Ask how long it takes to the airport.', u('{空港|くうこう}までどのくらいかかりますか？', 'kuukou made dono kurai kakarimasu ka', 'How long does it take to the airport?'), ['{空港|くうこう}', 'まで', 'どのくらい', 'かかりますか'], ['を', 'に'], 'まで is “as far as”. かかります covers time and money.'),
    build('build-stop', ['de-tomete-kudasai'], 'Ask to be let out by that bank.', u('あの{銀行|ぎんこう}の{前|まえ}で{止|と}めてください。', 'ano ginkou no mae de tomete kudasai', 'Stop in front of that bank, please.'), ['あの', '{銀行|ぎんこう}', 'の', '{前|まえ}', 'で', '{止|と}めてください'], ['を', 'まで'], 'の links the bank to its front, で marks where to stop.'),
    swap('swap-to', ['made-onegaishimasu'], 'Now you are going to the airport.', '〜までお{願|ねが}いします', u('{駅|えき}までお{願|ねが}いします。', 'eki made onegaishimasu', 'To the station, please.'), u('{空港|くうこう}までお{願|ねが}いします。', 'kuukou made onegaishimasu', 'To the airport, please.')),
    respond('respond-pay', ['de-onegaishimasu'], 'You are paying <pay>.', u('お{支払|しはら}いはどうなさいますか？', 'oshiharai wa dou nasaimasu ka', 'How would you like to pay?'), u('<pay>でお{願|ねが}いします。', '<pay> de onegaishimasu', '<Pay>, please.'), [u('<pay>で。', '<pay> de', '<Pay>.')]),
    shadow('shadow-long', ['dono-kurai'], 'Ask how long it takes.', u('どのくらいかかりますか？', 'dono kurai kakarimasu ka', 'How long does it take?')),
  ],
  recalls: [
    recall('to-airport', ['made-onegaishimasu'], 'Your flight leaves in three hours. You climb into a taxi: the airport.', u('{空港|くうこう}までお{願|ねが}いします。', 'kuukou made onegaishimasu', 'To the airport, please.'), [u('すみません、{空港|くうこう}までお{願|ねが}いします。', 'sumimasen, kuukou made onegaishimasu', 'Hello, to the airport, please.'), u('{空港|くうこう}までお{願|ねが}いできますか？', 'kuukou made onegai dekimasu ka', 'Could you take me to the airport?')]),
    recall('to-place', ['made-onegaishimasu'], 'It’s raining and a taxi stops for you. You need <place>.', u('<place>までお{願|ねが}いします。', '<place> made onegaishimasu', 'To <place>, please.'), [u('<place>まで。', '<place> made', 'To <place>.'), u('<place>に{行|い}きたいんですが。', '<place> ni ikitai ndesu ga', "I'd like to get to <place>.")]),
    recall('long-bus', ['dono-kurai'], 'You’re on a bus and unsure you’ll make it in time. Ask how long it takes.', u('どのくらいかかりますか？', 'dono kurai kakarimasu ka', 'How long does it take?'), [u('どれくらいかかりますか？', 'dore kurai kakarimasu ka', 'How long does it take?'), u('{何分|なんぷん}くらいかかりますか？', 'nanpun kurai kakarimasu ka', 'About how many minutes does it take?')]),
    recall('long-walk', ['dono-kurai'], 'The inn says you can walk from the station. Ask how long that takes.', u('{歩|ある}いてどのくらいかかりますか？', 'aruite dono kurai kakarimasu ka', 'How long does it take on foot?'), [u('どのくらいかかりますか？', 'dono kurai kakarimasu ka', 'How long does it take?'), u('{歩|ある}いて{何分|なんぷん}ですか？', 'aruite nanpun desu ka', 'How many minutes on foot?'), u('{歩|ある}いて{何分|なんぷん}くらいですか？', 'aruite nanpun kurai desu ka', 'About how many minutes on foot?')]),
    recall('stop-here', ['de-tomete-kudasai'], 'You can see your friend waiting on the pavement. Get the driver to stop here.', u('ここで{止|と}めてください。', 'koko de tomete kudasai', 'Stop here, please.'), [u('すみません、ここで{止|と}めてください。', 'sumimasen, koko de tomete kudasai', 'Excuse me, stop here, please.'), u('ここで{大丈夫|だいじょうぶ}です。', 'koko de daijoubu desu', 'Here is fine.'), u('ここで{止|と}めてもらえますか？', 'koko de tomete moraemasu ka', 'Could you stop here?'), u('ここで{降|お}ります。', 'koko de orimasu', "I'll get out here.")]),
    recall('stop-place', ['de-tomete-kudasai'], 'Nearly there. You want to get out <stop>.', u('<stop>で{止|と}めてください。', '<stop> de tomete kudasai', 'Stop <stop>, please.'), [u('すみません、<stop>で{止|と}めてください。', 'sumimasen, <stop> de tomete kudasai', 'Excuse me, stop <stop>, please.'), u('<stop>でお{願|ねが}いします。', '<stop> de onegaishimasu', '<Stop>, please.'), u('<stop>で{止|と}めてもらえますか？', '<stop> de tomete moraemasu ka', 'Could you stop <stop>?')]),
  ],
  startTurnId: 'where-to',
  turns: [
    partner('where-to', u('ご{乗車|じょうしゃ}ありがとうございます。どちらまで{行|い}かれますか？', 'gojousha arigatou gozaimasu. dochira made ikaremasu ka', 'Thank you for riding with us. Where are you going?'), 'say-place', { variants: [u('こんにちは。どちらまでですか？', 'konnichiwa. dochira made desu ka', 'Hello. Where to?')], simpler: u('どこまでですか？', 'doko made desu ka', 'Where to?') }),
    learner(
      'say-place',
      'You want to go to <place>. Tell the driver',
      [
        ...oks('to', 'got-it', ['made-onegaishimasu'], u('<place>までお{願|ねが}いします。', '<place> made onegaishimasu', 'To <place>, please.'), u('すみません、<place>までお{願|ねが}いします。', 'sumimasen, <place> made onegaishimasu', 'Hello, to <place>, please.')),
        ok('want', u('<place>に{行|い}きたいんですが。', '<place> ni ikitai ndesu ga', "I'd like to get to <place>."), 'got-it', ['ni-ikitai-ndesu-ga']),
        ok('short', u('<place>まで。', '<place> made', 'To <place>.'), 'got-it'),
        meh('ni-ikimasu', u('<place>に{行|い}きます。', '<place> ni ikimasu', "I'm going to <place>."), 'got-it', 'The driver would get it. It states a fact, though; 〜までお願いします asks.'),
      ],
      ['The place, then “as far as”, then please.', 'made-onegaishimasu', '<place>まで…'],
      rescue(u('<place>ですか？', '<place> desu ka', '<Place>?'), 'got-it'),
    ),
    partner('got-it', u('<place>ですね。かしこまりました。', '<place> desu ne. kashikomarimashita', '<Place>. Certainly.'), 'ask-time'),
    learner(
      'ask-time',
      'You have somewhere to be. Ask how long it takes',
      [
        ...oks('how-long', 'time', ['dono-kurai'], u('どのくらいかかりますか？', 'dono kurai kakarimasu ka', 'How long does it take?'), u('どれくらいかかりますか？', 'dore kurai kakarimasu ka', 'How long does it take?'), u('<place>までどのくらいかかりますか？', '<place> made dono kurai kakarimasu ka', 'How long does it take to <place>?')),
        ...oks('minutes', 'time', [], u('{何分|なんぷん}くらいかかりますか？', 'nanpun kurai kakarimasu ka', 'About how many minutes does it take?'), u('{何分|なんぷん}くらいですか？', 'nanpun kurai desu ka', 'About how many minutes is it?')),
      ],
      ['“About how much does it take?”', 'dono-kurai', 'どのくらい…'],
      rescue(u('お{時間|じかん}、お{急|いそ}ぎですか？', 'ojikan, oisogi desu ka', 'Are you in a hurry?'), 'time'),
    ),
    partner('time', u('そうですね、<minutes>ほどかかります。', 'sou desu ne, <minutes> hodo kakarimasu', 'Let me see, about <minutes>.'), 'check-time', { variants: [u('{今|いま}の{時間|じかん}ですと、<minutes>くらいですね。', 'ima no jikan desu to, <minutes> kurai desu ne', 'At this hour, about <minutes>.')], simpler: u('<minutes>です。', '<minutes> desu', '<Minutes>.') }),
    learner(
      'check-time',
      'Check how long they said',
      [
        ...oks('time-check', '<afterTime>', ['desu-ne'], u('<minutes>ですね。', '<minutes> desu ne', '<Minutes>, right?'), u('<minutes>ですね。わかりました。', '<minutes> desu ne. wakarimashita', '<Minutes>, right? Got it.'), u('<minutes>くらいですね。', '<minutes> kurai desu ne', 'About <minutes>, right?'), u('<minutes>ですね。お{願|ねが}いします。', '<minutes> desu ne. onegaishimasu', '<Minutes>, right? Please go ahead.')),
      ],
      ['Say the minutes back with ですね. もう一度 gets you another listen.', 'desu-ne', '<minutes>…'],
      rescue(u('<minutes>くらいですよ。', '<minutes> kurai desu yo', "It's about <minutes>."), '<afterTime>'),
      { keys: ['<minutes>'] },
    ),
    partner('highway', u('{高速|こうそく}を{使|つか}ってもよろしいですか？', 'kousoku wo tsukatte mo yoroshii desu ka', 'May I take the expressway?'), 'answer-highway', { simpler: u('{高速道路|こうそくどうろ}、いいですか？', 'kousoku douro, ii desu ka', 'Expressway, all right?') }),
    learner(
      'answer-highway',
      'They want to take the expressway. Say yes, or keep to the ordinary roads',
      [
        ...oks('yes', 'near', ['onegaishimasu'], u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('{高速|こうそく}でお{願|ねが}いします。', 'kousoku de onegaishimasu', 'By the expressway, please.')),
        ...oks('fine', 'near', [], u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine."), u('はい、いいですよ。', 'hai, ii desu yo', 'Yes, sure.')),
        ...oks('no', 'near', ['de-onegaishimasu'], u('{下|した}の{道|みち}でお{願|ねが}いします。', 'shita no michi de onegaishimasu', 'By the ordinary roads, please.'), u('いいえ、{普通|ふつう}の{道|みち}でお{願|ねが}いします。', 'iie, futsuu no michi de onegaishimasu', 'No, by the normal roads, please.')),
      ],
      ['高速 is the expressway: faster, and it costs a toll. Yes is はい、お願いします.', 'onegaishimasu', 'はい、…'],
      rescue(u('では、{早|はや}い{方|ほう}で{行|い}きますね。', 'dewa, hayai hou de ikimasu ne', "I'll go the quicker way, then."), 'near'),
    ),
    partner('near', u('そろそろ{着|つ}きますが、どちらに{止|と}めましょうか？', 'sorosoro tsukimasu ga, dochira ni tomemashou ka', "We're nearly there. Where shall I stop?"), 'say-stop', { variants: [u('もうすぐです。どの{辺|へん}がよろしいですか？', 'mou sugu desu. dono hen ga yoroshii desu ka', 'Nearly there. Whereabouts would suit you?')], simpler: u('どこで{止|と}めますか？', 'doko de tomemasu ka', 'Where shall I stop?') }),
    learner(
      'say-stop',
      'You want to get out <stop>',
      [
        ...oks('stop', 'fare', ['de-tomete-kudasai'], u('<stop>で{止|と}めてください。', '<stop> de tomete kudasai', 'Stop <stop>, please.'), u('<stop>で{止|と}めてもらえますか？', '<stop> de tomete moraemasu ka', 'Could you stop <stop>?')),
        ok('stop-please', u('<stop>でお{願|ねが}いします。', '<stop> de onegaishimasu', '<Stop>, please.'), 'fare', ['de-onegaishimasu']),
        ok('stop-fine', u('<stop>で{大丈夫|だいじょうぶ}です。', '<stop> de daijoubu desu', '<Stop> is fine.'), 'fare'),
      ],
      ['The place, で, and “please stop”.', 'de-tomete-kudasai', '<stop>で…'],
      rescue(u('この{辺|へん}でよろしいですか？', 'kono hen de yoroshii desu ka', 'Around here?'), 'fare'),
    ),
    partner('fare', u('はい、{着|つ}きました。<fare>です。お{支払|しはら}いはどうなさいますか？', 'hai, tsukimashita. <fare> desu. oshiharai wa dou nasaimasu ka', "Here we are. That's <fare>. How would you like to pay?"), 'pay', { simpler: u('<fare>です。カードですか、{現金|げんきん}ですか？', '<fare> desu. kaado desu ka, genkin desu ka', '<fare>. Card or cash?') }),
    learner(
      'pay',
      'Pay <pay>',
      [
        ok('pay', u('<pay>でお{願|ねが}いします。', '<pay> de onegaishimasu', '<Pay>, please.'), 'receipt', ['de-onegaishimasu']),
        ...oks('pay-short', 'receipt', [], u('<pay>で。', '<pay> de', '<Pay>.'), u('<pay>で{払|はら}います。', '<pay> de haraimasu', "I'll pay <pay>."), u('<pay>は{使|つか}えますか？', '<pay> wa tsukaemasu ka', 'Can I pay <pay>?')),
      ],
      ['How you pay, then で.', 'de-onegaishimasu', '<pay>で…'],
      rescue(u('<pay>でよろしいですか？', '<pay> de yoroshii desu ka', '<Pay>, is it?'), 'receipt'),
    ),
    partner('receipt', u('ありがとうございます。{領収書|りょうしゅうしょ}はお{使|つか}いになりますか？', 'arigatou gozaimasu. ryoushuusho wa otsukai ni narimasu ka', 'Thank you. Do you need a receipt?'), 'answer-receipt', { simpler: u('レシート、いりますか？', 'reshiito, irimasu ka', 'Do you need a receipt?') }),
    learner(
      'answer-receipt',
      'They are offering you a piece of paper. Take it, or say you don’t need it',
      [
        ...oks('receipt-no', 'goodbye', ['daijoubu-desu'], u('いいえ、{大丈夫|だいじょうぶ}です。', 'iie, daijoubu desu', "No, I'm fine."), u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks.")),
        ...oks('receipt-yes', 'goodbye', ['onegaishimasu'], u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('{領収書|りょうしゅうしょ}をお{願|ねが}いします。', 'ryoushuusho wo onegaishimasu', 'A receipt, please.')),
      ],
      ['領収書 is a receipt. 大丈夫です turns it down.', 'daijoubu-desu', 'いいえ、…'],
      rescue(u('こちらに{置|お}いておきますね。', 'kochira ni oite okimasu ne', "I'll leave it here."), 'goodbye'),
    ),
    partner('goodbye', u('ありがとうございました。お{忘|わす}れ{物|もの}のないようお{気|き}をつけください。', 'arigatou gozaimashita. owasuremono no nai you oki wo tsuke kudasai', 'Thank you. Please take care not to leave anything behind.'), null),

    partner('dont-know', u('すみません、その{場所|ばしょ}はちょっとわからないんですが…。ご{住所|じゅうしょ}はわかりますか？', 'sumimasen, sono basho wa chotto wakaranai ndesu ga. gojuusho wa wakarimasu ka', "Sorry, I don't know that place. Do you have the address?"), 'show-address', { simpler: u('{住所|じゅうしょ}はわかりますか？', 'juusho wa wakarimasu ka', 'Do you know the address?') }),
    learner(
      'show-address',
      'It’s on your phone. Hold it out and ask to go there',
      [
        ...oks('address', 'found-it', ['made-onegaishimasu'], u('この{住所|じゅうしょ}までお{願|ねが}いします。', 'kono juusho made onegaishimasu', 'To this address, please.'), u('はい、ここまでお{願|ねが}いします。', 'hai, koko made onegaishimasu', 'Yes, to here, please.'), u('ここまでお{願|ねが}いします。', 'koko made onegaishimasu', 'To here, please.')),
        ...oks('here', 'found-it', [], u('はい、ここです。', 'hai, koko desu', 'Yes, it is here.'), u('はい、これです。', 'hai, kore desu', 'Yes, this is it.')),
      ],
      ['“This address” is この住所. Then まで, as always.', 'made-onegaishimasu', 'この{住所|じゅうしょ}…'],
      rescue(u('{地図|ちず}を{見|み}せていただけますか？', 'chizu wo misete itadakemasu ka', 'Could you show me the map?'), 'found-it'),
    ),
    partner('found-it', u('ああ、わかりました。<place>の{近|ちか}くですね。', 'aa, wakarimashita. <place> no chikaku desu ne', 'Ah, I see. Near <place>, right?'), 'confirm-near', { simpler: u('<place>の{近|ちか}くですか？', '<place> no chikaku desu ka', 'Near <place>?') }),
    learner(
      'confirm-near',
      'They have it. Say yes',
      [
        ...oks('right', 'got-going', [], u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), u('はい、そうです。お{願|ねが}いします。', 'hai, sou desu. onegaishimasu', "Yes, that's right. Please.")),
        ok('please', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'got-going', ['onegaishimasu']),
      ],
      ['“Yes, that’s right.”', 'onegaishimasu', 'はい、…'],
      rescue(u('では、{行|い}ってみましょう。', 'dewa, itte mimashou', "Let's go and see, then."), 'got-going'),
    ),
    partner('got-going', u('では、{出発|しゅっぱつ}しますね。シートベルトをお{願|ねが}いします。', 'dewa, shuppatsu shimasu ne. shiitoberuto wo onegaishimasu', "Off we go, then. Your seat belt, please."), 'ask-time'),

    partner('traffic', u('{道|みち}がかなり{混|こ}んでいまして、<jam>くらいかかりそうです。', 'michi ga kanari konde imashite, <jam> kurai kakarisou desu', 'The traffic is quite heavy. It looks like about <jam>.'), 'react-jam', { simpler: u('{混|こ}んでいます。<jam>かかります。', 'konde imasu. <jam> kakarimasu', "It's busy. It will take <jam>.") }),
    learner(
      'react-jam',
      'That sounds long. Check how long they said',
      [
        ...oks('jam', 'walk-idea', [], u('<jam>ですか。', '<jam> desu ka', '<Jam>?'), u('<jam>もかかりますか？', '<jam> mo kakarimasu ka', 'It takes as long as <jam>?')),
        ...oks('jam-ne', 'walk-idea', ['desu-ne'], u('<jam>ですね。わかりました。', '<jam> desu ne. wakarimashita', '<Jam>, right? I see.'), u('<jam>ですね。', '<jam> desu ne', '<Jam>, right?')),
      ],
      ['Say the time back. か with a falling voice is “oh, is it”.', 'desu-ne', '<jam>…'],
      rescue(u('<jam>はかかると{思|おも}います。', '<jam> wa kakaru to omoimasu', "I think it'll take <jam>."), 'walk-idea'),
      { keys: ['<jam>'] },
    ),
    partner('walk-idea', u('{歩|ある}いた{方|ほう}が{早|はや}いかもしれませんね。どうされますか？', 'aruita hou ga hayai kamo shiremasen ne. dou saremasu ka', 'It might be quicker to walk. What would you like to do?'), 'get-out', { simpler: u('ここで{降|お}りますか？', 'koko de orimasu ka', 'Will you get out here?') }),
    learner(
      'get-out',
      'Walking may be quicker, they say. Get out here, or stay in',
      [
        ...oks('here', 'fare', ['de-tomete-kudasai'], u('じゃあ、ここで{止|と}めてください。', 'jaa, koko de tomete kudasai', 'Stop here, then, please.'), u('ここで{止|と}めてもらえますか？', 'koko de tomete moraemasu ka', 'Could you stop here?')),
        ...oks('out', 'fare', [], u('じゃあ、ここで{降|お}ります。', 'jaa, koko de orimasu', "I'll get out here, then."), u('じゃあ、{歩|ある}きます。', 'jaa, arukimasu', "I'll walk, then.")),
        ...oks('stay', 'near', [], u('このままで{大丈夫|だいじょうぶ}です。', 'kono mama de daijoubu desu', "It's fine as it is."), u('このままお{願|ねが}いします。', 'kono mama onegaishimasu', 'Carry on, please.')),
      ],
      ['“Here” is ここ. To stay in the car: このまま, “just as we are”.', 'de-tomete-kudasai', 'じゃあ、ここで…'],
      rescue(u('では、{裏道|うらみち}を{行|い}きますね。', 'dewa, uramichi wo ikimasu ne', "I'll take the back streets, then."), 'near'),
    ),

    partner('turn-right', u('この{先|さき}、{右|みぎ}に{曲|ま}がってよろしいですか？', 'kono saki, migi ni magatte yoroshii desu ka', 'Shall I turn right up ahead?'), 'say-straight', { simpler: u('{右|みぎ}ですか？', 'migi desu ka', 'Right?') }),
    learner(
      'say-straight',
      'They are about to turn right. You know it’s straight on',
      [
        ...oks('straight', 'which-side', ['onegaishimasu'], u('いいえ、まっすぐお{願|ねが}いします。', 'iie, massugu onegaishimasu', 'No, straight on, please.'), u('まっすぐお{願|ねが}いします。', 'massugu onegaishimasu', 'Straight on, please.')),
        ...oks('straight-desu', 'which-side', [], u('いいえ、まっすぐです。', 'iie, massugu desu', "No, it's straight on."), u('まっすぐ{行|い}ってください。', 'massugu itte kudasai', 'Go straight, please.')),
      ],
      ['Straight is まっすぐ.', 'onegaishimasu', 'いいえ、まっすぐ…'],
      rescue(u('では、まっすぐ{行|い}きますね。', 'dewa, massugu ikimasu ne', "I'll go straight on, then."), 'which-side'),
    ),
    partner('which-side', u('まっすぐですね。{失礼|しつれい}しました。{入口|いりぐち}は、{右側|みぎがわ}ですか、{左側|ひだりがわ}ですか？', 'massugu desu ne. shitsurei shimashita. iriguchi wa, migigawa desu ka, hidarigawa desu ka', 'Straight on. I beg your pardon. Is the entrance on the right or the left?'), 'say-side', { simpler: u('{右|みぎ}ですか、{左|ひだり}ですか？', 'migi desu ka, hidari desu ka', 'Right or left?') }),
    learner(
      'say-side',
      'The way in is <side>',
      [
        ...oks('side', 'near', [], u('<side>です。', '<side> desu', "It's <side>."), u('<side>だと{思|おも}います。', '<side> da to omoimasu', "I think it's <side>.")),
        ok('side-please', u('<side>でお{願|ねが}いします。', '<side> de onegaishimasu', '<Side>, please.'), 'near', ['de-onegaishimasu']),
      ],
      ['右 is right, 左 is left, and 側 is “side”.', null, '<side>…'],
      rescue(u('{行|い}ってみますね。', 'itte mimasu ne', "I'll go and see."), 'near'),
    ),
  ],
  twists: [
    { id: 'unknown-place', briefing: 'You name a small guesthouse, and the driver has never heard of it.', startTurnId: 'dont-know' },
    { id: 'traffic', briefing: 'You’re on your way, and the traffic has stopped.', startTurnId: 'traffic' },
    { id: 'wrong-way', briefing: 'You know this neighbourhood, and the driver is about to turn the wrong way.', startTurnId: 'turn-right' },
  ],
};

export default taxi;
