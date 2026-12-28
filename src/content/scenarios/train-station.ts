import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const trainStation: Scenario = {
  id: 'train-station',
  briefing: "You're at a big station and need to get to <dest>. Ask at the ticket gate.",
  partner: { name: '{駅員|えきいん}さん', role: 'Station attendant', register: 'keigo' },
  registerNote: 'Station staff are formal. Open with すみません and keep to です and ます.',
  tips: [
    'An IC card such as Suica covers most trains: tap in and tap out.',
    'Queue on the painted marks and let people off first.',
    '各駅停車 stops everywhere; 快速 and 急行 skip stations.',
  ],
  slots: [
    slot(
      'dest',
      v('{鎌倉|かまくら}', 'kamakura', 'Kamakura', { line: v('{横須賀線|よこすかせん}', 'yokosukasen', 'the Yokosuka line') }),
      v('{浅草|あさくさ}', 'asakusa', 'Asakusa', { line: v('{銀座線|ぎんざせん}', 'ginzasen', 'the Ginza line') }),
      v('{横浜|よこはま}', 'yokohama', 'Yokohama', { line: v('{東海道線|とうかいどうせん}', 'toukaidousen', 'the Tokaido line') }),
      v('{上野|うえの}', 'ueno', 'Ueno', { line: v('{山手線|やまのてせん}', 'yamanotesen', 'the Yamanote line') }),
      v('{吉祥寺|きちじょうじ}', 'kichijouji', 'Kichijoji', { line: v('{中央線|ちゅうおうせん}', 'chuuousen', 'the Chuo line') }),
    ),
    slot('platform', v('{一番線|いちばんせん}', 'ichibansen', 'platform one'), v('{四番線|よんばんせん}', 'yonbansen', 'platform four'), v('{八番線|はちばんせん}', 'hachibansen', 'platform eight'), v('{三番線|さんばんせん}', 'sanbansen', 'platform three'), v('{六番線|ろくばんせん}', 'rokubansen', 'platform six'), v('{十番線|じゅうばんせん}', 'juubansen', 'platform ten')),
    slot('time', v('{十時|じゅうじ}{五分|ごふん}', 'juuji gofun', '10:05'), v('{九時|くじ}{二十分|にじゅっぷん}', 'kuji nijuppun', '9:20'), v('{四時半|よじはん}', 'yoji han', '4:30'), v('{七時|しちじ}{十五分|じゅうごふん}', 'shichiji juugofun', '7:15')),
    slot('late', v('{二十分|にじゅっぷん}', 'nijuppun', 'twenty minutes'), v('{十分|じゅっぷん}', 'juppun', 'ten minutes'), v('{三十分|さんじゅっぷん}', 'sanjuppun', 'thirty minutes'), v('{十五分|じゅうごふん}', 'juugofun', 'fifteen minutes')),
    slot('exit', v('{南口|みなみぐち}', 'minamiguchi', 'the south exit'), v('{北口|きたぐち}', 'kitaguchi', 'the north exit'), v('{中央口|ちゅうおうぐち}', 'chuuouguchi', 'the central exit'), v('{東口|ひがしぐち}', 'higashiguchi', 'the east exit')),
    slot('from', v('{新宿|しんじゅく}', 'shinjuku', 'Shinjuku'), v('{品川|しながわ}', 'shinagawa', 'Shinagawa'), v('{渋谷|しぶや}', 'shibuya', 'Shibuya'), v('{東京|とうきょう}', 'toukyou', 'Tokyo')),
    way('afterCheck', 'confirmed', 'two-kinds', 'two-kinds'),
    way('rapid', 'stops', 'skips'),
  ],
  introduces: [
    chunk('ni-ikitai-ndesu-ga', '〜に{行|い}きたいんですが', '〜 ni ikitai ndesu ga', 'I want to get to 〜…', 'The trailing が invites help. It is gentler than a bare 行きたいです.', [u('{鎌倉|かまくら}に{行|い}きたいんですが。', 'kamakura ni ikitai ndesu ga', "I'd like to get to Kamakura…")]),
    chunk('nanbansen', '{何番線|なんばんせん}', 'nanbansen', 'Which platform', 'どこ gets you an arm waved at the stairs; 何番線 gets you a number.', [u('{何番線|なんばんせん}ですか？', 'nanbansen desu ka', 'Which platform is it?')]),
    chunk('wa-tomarimasu-ka', '〜に{止|と}まりますか', '〜 ni tomarimasu ka', 'Does it stop at 〜?', 'The question to ask before stepping onto a fast train.', [u('この{電車|でんしゃ}は{鎌倉|かまくら}に{止|と}まりますか？', 'kono densha wa kamakura ni tomarimasu ka', 'Does this train stop at Kamakura?')]),
  ],
  reviews: ['daijoubu-desu', 'desu-ne'],
  drills: [
    listenFor('catch-platform', ['nanbansen'], 'Which platform did you hear?', u('{三番線|さんばんせん}です。', 'sanbansen desu', 'Platform three.'), ['Platform 1', 'Platform 3', 'Platform 4'], 1),
    shadow('shadow-want', ['ni-ikitai-ndesu-ga'], 'Say you want to get to Kamakura.', u('すみません、{鎌倉|かまくら}に{行|い}きたいんですが。', 'sumimasen, kamakura ni ikitai ndesu ga', "Excuse me, I'd like to get to Kamakura.")),
    build('build-go', ['ni-ikitai-ndesu-ga'], 'You want to get to Shinjuku.', u('{新宿|しんじゅく}に{行|い}きたいんですが。', 'shinjuku ni ikitai ndesu ga', "I'd like to get to Shinjuku."), ['{新宿|しんじゅく}', 'に', '{行|い}きたい', 'んですが'], ['を', 'で'], 'に marks where you are going. へ works too.', [u('{新宿|しんじゅく}へ{行|い}きたいんですが。', 'shinjuku e ikitai ndesu ga', "I'd like to get to Shinjuku.")]),
    build('build-stop', ['wa-tomarimasu-ka'], 'Ask if this train stops at Shibuya.', u('これは{渋谷|しぶや}に{止|と}まりますか？', 'kore wa shibuya ni tomarimasu ka', 'Does this stop at Shibuya?'), ['これ', 'は', '{渋谷|しぶや}', 'に', '{止|と}まりますか'], ['を', 'で'], 'は sets the topic (this train), に the place it stops.'),
    swap('swap-place', ['ni-ikitai-ndesu-ga'], 'Now you need Kyoto.', '〜に{行|い}きたいんですが', u('{鎌倉|かまくら}に{行|い}きたいんですが。', 'kamakura ni ikitai ndesu ga', "I'd like to get to Kamakura."), u('{京都|きょうと}に{行|い}きたいんですが。', 'kyouto ni ikitai ndesu ga', "I'd like to get to Kyoto.")),
    respond('respond-where', ['nanbansen'], 'They told you the line. Ask for the platform.', u('<dest.line>ですよ。', '<dest.line> desu yo', "It's <dest.line>."), u('{何番線|なんばんせん}ですか？', 'nanbansen desu ka', 'Which platform?'), [u('{何番線|なんばんせん}から{出|で}ますか？', 'nanbansen kara demasu ka', 'Which platform does it leave from?')]),
  ],
  recalls: [
    recall('go-dest', ['ni-ikitai-ndesu-ga'], 'At a tourist desk. You want to get to <dest>, and don’t know how.', u('<dest>に{行|い}きたいんですが。', '<dest> ni ikitai ndesu ga', "I'd like to get to <dest>."), [u('すみません、<dest>に{行|い}きたいんですが。', 'sumimasen, <dest> ni ikitai ndesu ga', "Excuse me, I'd like to get to <dest>."), u('<dest>へ{行|い}きたいんですが。', '<dest> e ikitai ndesu ga', "I'd like to get to <dest>."), u('<dest>まではどう{行|い}けばいいですか？', '<dest> made wa dou ikeba ii desu ka', 'How do I get to <dest>?')]),
    recall('go-airport', ['ni-ikitai-ndesu-ga'], 'Checking out of your hotel. You need to get to the airport.', u('{空港|くうこう}に{行|い}きたいんですが。', 'kuukou ni ikitai ndesu ga', "I'd like to get to the airport."), [u('{空港|くうこう}へ{行|い}きたいんですが。', 'kuukou e ikitai ndesu ga', "I'd like to get to the airport."), u('{空港|くうこう}まで{行|い}きたいんですが。', 'kuukou made ikitai ndesu ga', "I'd like to get to the airport.")]),
    recall('platform-kyoto', ['nanbansen'], 'You have a ticket for the Kyoto train. Ask which platform it is.', u('{京都|きょうと}{行|ゆ}きは{何番線|なんばんせん}ですか？', 'kyouto yuki wa nanbansen desu ka', 'Which platform is the Kyoto train?'), [u('{何番線|なんばんせん}ですか？', 'nanbansen desu ka', 'Which platform?'), u('{京都|きょうと}{行|ゆ}きは{何番線|なんばんせん}から{出|で}ますか？', 'kyouto yuki wa nanbansen kara demasu ka', 'Which platform does the Kyoto train leave from?'), u('{京都|きょうと}{行|ゆ}きの{電車|でんしゃ}は{何番線|なんばんせん}ですか？', 'kyouto yuki no densha wa nanbansen desu ka', 'Which platform is the Kyoto train?')]),
    recall('platform-line', ['nanbansen'], 'You know you need <dest.line>. Ask where it leaves from.', u('<dest.line>は{何番線|なんばんせん}ですか？', '<dest.line> wa nanbansen desu ka', 'Which platform is <dest.line>?'), [u('{何番線|なんばんせん}ですか？', 'nanbansen desu ka', 'Which platform?'), u('<dest.line>は{何番線|なんばんせん}から{出|で}ますか？', '<dest.line> wa nanbansen kara demasu ka', 'Which platform does <dest.line> leave from?')]),
    recall('stop-train', ['wa-tomarimasu-ka'], 'The doors are about to close. Ask someone if this train stops at <dest>.', u('この{電車|でんしゃ}は<dest>に{止|と}まりますか？', 'kono densha wa <dest> ni tomarimasu ka', 'Does this train stop at <dest>?'), [u('これは<dest>に{止|と}まりますか？', 'kore wa <dest> ni tomarimasu ka', 'Does this stop at <dest>?'), u('<dest>に{止|と}まりますか？', '<dest> ni tomarimasu ka', 'Does it stop at <dest>?')]),
    recall('stop-bus', ['wa-tomarimasu-ka'], 'A bus pulls in. Ask the driver if it stops at the hospital.', u('このバスは{病院|びょういん}に{止|と}まりますか？', 'kono basu wa byouin ni tomarimasu ka', 'Does this bus stop at the hospital?'), [u('{病院|びょういん}に{止|と}まりますか？', 'byouin ni tomarimasu ka', 'Does it stop at the hospital?'), u('これは{病院|びょういん}に{止|と}まりますか？', 'kore wa byouin ni tomarimasu ka', 'Does this stop at the hospital?')]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('はい、どうされましたか？', 'hai, dou saremashita ka', 'Yes, how can I help?'), 'ask-way', { variants: [u('はい、どうなさいましたか？', 'hai, dou nasaimashita ka', 'Yes, what can I do for you?')], simpler: u('どうしましたか？', 'dou shimashita ka', "What's the matter?") }),
    learner(
      'ask-way',
      'Say you want to get to <dest>',
      [
        ok('want', u('<dest>に{行|い}きたいんですが。', '<dest> ni ikitai ndesu ga', "I'd like to get to <dest>."), 'line', ['ni-ikitai-ndesu-ga']),
        ...oks('want-e', 'line', ['ni-ikitai-ndesu-ga'], u('<dest>へ{行|い}きたいんですが。', '<dest> e ikitai ndesu ga', "I'd like to get to <dest>."), u('<dest>まで{行|い}きたいんですが。', '<dest> made ikitai ndesu ga', "I'd like to get as far as <dest>.")),
        ...oks('how', 'line', [], u('<dest>まではどう{行|い}けばいいですか？', '<dest> made wa dou ikeba ii desu ka', 'How do I get to <dest>?'), u('<dest>にはどう{行|い}けばいいですか？', '<dest> ni wa dou ikeba ii desu ka', 'How do I get to <dest>?')),
        meh('want-bare', u('<dest>に{行|い}きたいです。', '<dest> ni ikitai desu', 'I want to go to <dest>.'), 'line', 'Understood, but it states a wish. んですが asks for help.'),
      ],
      ['Say where you want to go and let the sentence trail off.', 'ni-ikitai-ndesu-ga', '<dest>に…'],
      rescue(u('どちらまでですか？ <dest>ですね。', 'dochira made desu ka? <dest> desu ne', 'Where to? <dest>, then.'), 'line'),
    ),
    partner('line', u('<dest>でしたら、<dest.line>をご{利用|りよう}ください。', '<dest> deshitara, <dest.line> wo go riyou kudasai', 'For <dest>, take <dest.line>.'), 'ask-platform', {
      variants: [u('<dest>ですね。<dest.line>で{一本|いっぽん}です。', '<dest> desu ne. <dest.line> de ippon desu', "<Dest>? It's straight there on <dest.line>.")],
      simpler: u('<dest.line>です。', '<dest.line> desu', '<Dest.line>.'),
    }),
    learner(
      'ask-platform',
      'Ask which platform it is',
      [
        ok('platform', u('{何番線|なんばんせん}ですか？', 'nanbansen desu ka', 'Which platform?'), 'platform', ['nanbansen']),
        ...oks('platform-from', 'platform', ['nanbansen'], u('{何番線|なんばんせん}から{出|で}ますか？', 'nanbansen kara demasu ka', 'Which platform does it leave from?'), u('それは{何番線|なんばんせん}ですか？', 'sore wa nanbansen desu ka', 'Which platform is that?')),
        ok('platform-hoomu', u('{何番|なんばん}ホームですか？', 'nanban hoomu desu ka', 'Which platform?'), 'platform'),
        meh('where', u('どこですか？', 'doko desu ka', 'Where is it?'), 'platform', 'Fine, though 何番線 gets you the number straight away.'),
      ],
      ['Ask for the platform number.', 'nanbansen', '{何番|なんばん}…'],
      rescue(u('ホームをご{案内|あんない}しますね。', 'hoomu wo goannai shimasu ne', "I'll tell you the platform."), 'platform'),
    ),
    partner('platform', u('<platform>です。{次|つぎ}は<time>{発|はつ}です。', '<platform> desu. tsugi wa <time> hatsu desu', '<Platform>. The next leaves at <time>.'), 'check-platform', { simpler: u('<platform>です。', '<platform> desu', '<Platform>.') }),
    learner(
      'check-platform',
      'Check the platform before you go',
      [
        ...oks('check', '<afterCheck>', ['desu-ne'], u('<platform>ですね。', '<platform> desu ne', '<Platform>, right?'), u('<platform>ですね。ありがとうございます。', '<platform> desu ne. arigatou gozaimasu', '<Platform>, right? Thank you.'), u('<platform>ですね。わかりました。', '<platform> desu ne. wakarimashita', '<Platform>, right? Got it.')),
      ],
      ['Say the platform back with ですね. もう一度 gets you another listen.', 'desu-ne', '<platform>…'],
      rescue(u('<platform>ですよ。', '<platform> desu yo', "It's <platform>."), '<afterCheck>'),
      { keys: ['<platform>'] },
    ),
    partner('confirmed', u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), 'thank'),
    partner('two-kinds', u('はい。{快速|かいそく}と{各駅停車|かくえきていしゃ}がありますので、お{気|き}をつけください。', 'hai. kaisoku to kakueki teisha ga arimasu node, oki wo tsuke kudasai', 'Yes. There are rapid and local trains, so do take care.'), 'ask-rapid', { simpler: u('{快速|かいそく}と{各駅停車|かくえきていしゃ}があります。', 'kaisoku to kakueki teisha ga arimasu', 'There are rapids and locals.') }),
    learner(
      'ask-rapid',
      'Ask if the rapid stops at <dest>',
      [
        ...oks('rapid', '<rapid>', ['wa-tomarimasu-ka'], u('{快速|かいそく}は<dest>に{止|と}まりますか？', 'kaisoku wa <dest> ni tomarimasu ka', 'Does the rapid stop at <dest>?'), u('<dest>に{止|と}まりますか？', '<dest> ni tomarimasu ka', 'Does it stop at <dest>?')),
        ok('rapid-ok', u('{快速|かいそく}でも{大丈夫|だいじょうぶ}ですか？', 'kaisoku demo daijoubu desu ka', 'Is the rapid all right too?'), '<rapid>', ['daijoubu-desu']),
      ],
      ['Rapid is 快速. Then where, に, and “does it stop?”', 'wa-tomarimasu-ka', '{快速|かいそく}は…'],
      rescue(u('<dest>までですね。', '<dest> made desu ne', 'As far as <dest>.'), '<rapid>'),
    ),
    partner('stops', u('はい、{快速|かいそく}も{止|と}まります。', 'hai, kaisoku mo tomarimasu', 'Yes, the rapid stops there too.'), 'thank'),
    partner('skips', u('いいえ、{止|と}まりません。{各駅停車|かくえきていしゃ}にお{乗|の}りください。', 'iie, tomarimasen. kakueki teisha ni onori kudasai', "No, it doesn't. Please take the local."), 'which-train', { simpler: u('{快速|かいそく}は{止|と}まりません。', 'kaisoku wa tomarimasen', "The rapid doesn't stop.") }),
    learner(
      'which-train',
      'Check which train you should take',
      [
        ...oks('local', 'confirmed', ['desu-ne'], u('{各駅停車|かくえきていしゃ}ですね。', 'kakueki teisha desu ne', 'The local, right?'), u('{各駅停車|かくえきていしゃ}ですね。わかりました。', 'kakueki teisha desu ne. wakarimashita', 'The local, right? Got it.'), u('{各駅|かくえき}ですね。', 'kakueki desu ne', 'The local, right?')),
      ],
      ['The train that stops at each (各) station (駅).', 'desu-ne', '{各駅|かくえき}…'],
      rescue(u('{各駅停車|かくえきていしゃ}ですよ。', 'kakueki teisha desu yo', "It's the local."), 'confirmed'),
    ),
    learner(
      'thank',
      'Thank them',
      [
        ...oks('thanks', 'bye', [], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you for your help.')),
        ...oks('got-it', 'bye', [], u('わかりました。ありがとうございます。', 'wakarimashita. arigatou gozaimasu', 'Got it, thank you.'), u('{助|たす}かりました。ありがとうございます。', 'tasukarimashita. arigatou gozaimasu', 'That really helps. Thank you.')),
      ],
      ['A polite thank you.', null, 'ありがとう…'],
      rescue(u('お{気|き}をつけて。', 'oki wo tsukete', 'Take care.'), null),
    ),
    partner('bye', u('お{気|き}をつけて。', 'oki wo tsukete', 'Have a safe trip.'), null),

    partner('delay', u('{申|もう}し{訳|わけ}ございません。<dest.line>は、ただいま{遅|おく}れております。', 'moushiwake gozaimasen. <dest.line> wa, tadaima okurete orimasu', "We're very sorry. <Dest.line> is running late."), 'ask-long', { simpler: u('{電車|でんしゃ}が{遅|おく}れています。', 'densha ga okurete imasu', 'The train is late.') }),
    learner(
      'ask-long',
      'Ask how long it will be',
      [
        ...oks('how-long', 'minutes', [], u('どのくらい{遅|おく}れますか？', 'dono kurai okuremasu ka', 'How late will it be?'), u('どのくらい{遅|おく}れていますか？', 'dono kurai okurete imasu ka', 'How late is it?'), u('どのくらいかかりますか？', 'dono kurai kakarimasu ka', 'How long will it take?'), u('どのくらいですか？', 'dono kurai desu ka', 'About how long?')),
        ...oks('how-many', 'minutes', [], u('{何分|なんぷん}ぐらいですか？', 'nanpun gurai desu ka', 'About how many minutes?'), u('{何分|なんぷん}ぐらい{遅|おく}れますか？', 'nanpun gurai okuremasu ka', 'About how many minutes late?')),
      ],
      ['Ask “about how long” or “how many minutes”.', null, 'どのくらい…'],
      rescue(u('お{急|いそ}ぎですよね。', 'oisogi desu yo ne', 'You must be in a hurry.'), 'minutes'),
    ),
    partner('minutes', u('{今|いま}のところ、<late>ほど{遅|おく}れております。', 'ima no tokoro, <late> hodo okurete orimasu', "At the moment it's about <late> late."), 'check-late', { simpler: u('<late>ぐらいです。', '<late> gurai desu', 'About <late>.') }),
    learner(
      'check-late',
      'Check how long you have to wait',
      [
        ...oks('late', 'confirmed', ['desu-ne'], u('<late>ですね。', '<late> desu ne', '<Late>, right?'), u('<late>ですね。わかりました。', '<late> desu ne. wakarimashita', '<Late>, right? Got it.'), u('<late>ぐらいですね。', '<late> gurai desu ne', 'About <late>, right?')),
      ],
      ['Say the minutes back with ですね.', 'desu-ne', '<late>…'],
      rescue(u('<late>ほどです。', '<late> hodo desu', 'About <late>.'), 'confirmed'),
      { keys: ['<late>'] },
    ),

    partner('wrong-gate', u('<dest.line>ですか？ こちらの{改札|かいさつ}ではなくて、<exit>になります。', '<dest.line> desu ka? kochira no kaisatsu dewa nakute, <exit> ni narimasu', "<Dest.line>? It isn't this gate, it's <exit>."), 'check-exit', { simpler: u('<exit>です。', '<exit> desu', "It's <exit>.") }),
    learner(
      'check-exit',
      'Check where you should go',
      [
        ...oks('exit', 'exit-way', ['desu-ne'], u('<exit>ですね。', '<exit> desu ne', '<Exit>, right?'), u('<exit>ですね。わかりました。', '<exit> desu ne. wakarimashita', '<Exit>, right? Got it.')),
        ok('exit-where', u('<exit>はどこですか？', '<exit> wa doko desu ka', 'Where is <exit>?'), 'exit-way'),
      ],
      ['They named an exit: something 口, “guchi”.', 'desu-ne', '<exit>…'],
      rescue(u('<exit>ですよ。', '<exit> desu yo', "It's <exit>."), 'exit-way'),
      { keys: ['<exit>'] },
    ),
    partner('exit-way', u('はい。この{通路|つうろ}をまっすぐ{行|い}ってください。', 'hai. kono tsuuro wo massugu itte kudasai', 'Yes. Go straight along this passage.'), 'ask-platform'),

    partner('lost', u('はい、どうされましたか？', 'hai, dou saremashita ka', 'Yes, how can I help?'), 'say-lost', { simpler: u('どうしましたか？', 'dou shimashita ka', "What's the matter?") }),
    learner(
      'say-lost',
      'Say you have lost your ticket',
      [
        ...oks('lost', 'where-from', [], u('{切符|きっぷ}をなくしてしまったんですが。', 'kippu wo nakushite shimatta ndesu ga', "I'm afraid I've lost my ticket…"), u('{切符|きっぷ}をなくしたんですが。', 'kippu wo nakushita ndesu ga', "I've lost my ticket…"), u('{切符|きっぷ}をなくしてしまいました。', 'kippu wo nakushite shimaimashita', "I've gone and lost my ticket.")),
        meh('lost-plain', u('{切符|きっぷ}をなくしました。', 'kippu wo nakushimashita', 'I lost my ticket.'), 'where-from', 'Clear. なくしてしまったんですが adds “I’m afraid” and asks for help.'),
        ok('gone', u('{切符|きっぷ}がないんですが。', 'kippu ga nai ndesu ga', "I can't find my ticket…"), 'where-from'),
      ],
      ['Ticket is 切符, to lose is なくす. Trail off with んですが.', null, '{切符|きっぷ}を…'],
      rescue(u('{切符|きっぷ}をなくされましたか？', 'kippu wo nakusaremashita ka', 'Have you lost your ticket?'), 'where-from'),
    ),
    partner('where-from', u('どちらから{乗|の}られましたか？', 'dochira kara noraremashita ka', 'Where did you get on?'), 'say-from', { simpler: u('どこから{乗|の}りましたか？', 'doko kara norimashita ka', 'Where did you get on?') }),
    learner(
      'say-from',
      'You got on at <from>',
      [
        ...oks('from', 'settle', [], u('<from>からです。', '<from> kara desu', 'From <from>.'), u('<from>から{乗|の}りました。', '<from> kara norimashita', 'I got on at <from>.'), u('<from>です。', '<from> desu', '<From>.')),
      ],
      ['The place, then “from”.', null, '<from>から…'],
      rescue(u('<from>からでしょうか？', '<from> kara deshou ka', 'From <from>, was it?'), 'settle'),
    ),
    partner('settle', u('では、もう{一度|いちど}{切符|きっぷ}を{買|か}っていただけますか？', 'dewa, mou ichido kippu wo katte itadakemasu ka', 'Could you buy the ticket again, then, please?'), 'agree', { simpler: u('もう{一度|いちど}{買|か}ってください。', 'mou ichido katte kudasai', 'Please buy it again.') }),
    learner(
      'agree',
      'Fair enough. Agree',
      [
        ...oks('ok', 'bye', [], u('はい、わかりました。', 'hai, wakarimashita', 'Yes, I understand.'), u('わかりました。すみません。', 'wakarimashita. sumimasen', 'I understand. Sorry.'), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine.")),
      ],
      ['“I understand”, politely.', null, 'わかり…'],
      rescue(u('{券売機|けんばいき}はあちらです。', 'kenbaiki wa achira desu', 'The ticket machine is over there.'), 'bye'),
    ),
  ],
  twists: [
    { id: 'delayed', briefing: 'The line you need is running late.', startTurnId: 'delay' },
    { id: 'wrong-gate', briefing: 'You have asked for the train to <dest>, but this may be the wrong gate.', startTurnId: 'wrong-gate' },
    { id: 'lost-ticket', briefing: 'You are at the gate to go out, and your ticket has vanished.', startTurnId: 'lost' },
  ],
};

export default trainStation;
