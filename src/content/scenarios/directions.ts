import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const directions: Scenario = {
  id: 'directions',
  briefing: "You're looking for <place.a>. Stop a passer-by, ask, and follow what they say.",
  partner: { name: '{通|とお}りがかりの{人|ひと}', role: 'Passer-by', register: 'polite' },
  registerNote: 'Strangers use polite です and ます with each other. Always start with すみません.',
  tips: [
    'A police box (交番) is the classic place to ask the way.',
    'Streets often have no names, so directions go by landmarks: コンビニの隣, 信号を右.',
  ],
  slots: [
    slot(
      'place',
      v('{郵便局|ゆうびんきょく}', 'yuubinkyoku', 'post office', { a: v('', '', 'the post office') }),
      v('{銀行|ぎんこう}', 'ginkou', 'bank', { a: v('', '', 'a bank') }),
      v('{本屋|ほんや}', 'honya', 'bookshop', { a: v('', '', 'a bookshop') }),
      v('{図書館|としょかん}', 'toshokan', 'library', { a: v('', '', 'the library') }),
      v('スーパー', 'suupaa', 'supermarket', { a: v('', '', 'a supermarket') }),
    ),
    slot('nth', v('{二|ふた}つ{目|め}', 'futatsume', 'second'), v('{三|みっ}つ{目|め}', 'mittsume', 'third'), v('{一|ひと}つ{目|め}', 'hitotsume', 'first')),
    slot('side', v('{左|ひだり}', 'hidari', 'left'), v('{右|みぎ}', 'migi', 'right')),
    slot('landmark', v('コンビニ', 'konbini', 'convenience store'), v('{花屋|はなや}さん', 'hanaya san', 'flower shop'), v('{公園|こうえん}', 'kouen', 'park'), v('{病院|びょういん}', 'byouin', 'hospital')),
    slot('walk', v('{五分|ごふん}', 'gofun', 'five minutes'), v('{十分|じゅっぷん}', 'juppun', 'ten minutes'), v('{三分|さんぷん}', 'sanpun', 'three minutes')),
    slot('bus', v('{三番|さんばん}', 'sanban', 'number three'), v('{七番|ななばん}', 'nanaban', 'number seven'), v('{五番|ごばん}', 'goban', 'number five'), v('{十番|じゅうばん}', 'juuban', 'number ten')),
    slot('box', v('{駅|えき}の{前|まえ}', 'eki no mae', 'in front of the station'), v('スーパーの{隣|となり}', 'suupaa no tonari', 'next to the supermarket'), v('{橋|はし}の{向|む}こう', 'hashi no mukou', 'across the bridge')),
    way('afterYes', 'thank', 'ask-walk'),
  ],
  introduces: [
    chunk('wa-doko-desu-ka', '〜はどこですか', 'Where is 〜?', 'は, not を: the place is what you are talking about.', [u('{郵便局|ゆうびんきょく}はどこですか？', 'yuubinkyoku wa doko desu ka', 'Where is the post office?')]),
    chunk('massugu-itte', 'まっすぐ{行|い}って', 'Go straight and…', 'て-form strings the steps together.', [u('まっすぐ{行|い}って、{右|みぎ}です。', 'massugu itte, migi desu', 'Go straight, then it is on the right.')]),
    chunk('desu-ne', '〜ですね', '〜, right?', 'Repeating the key words back is how people check they heard.', [u('{二|ふた}つ{目|め}を{左|ひだり}ですね。', 'futatsume wo hidari desu ne', 'Left at the second one, right?')]),
  ],
  reviews: ['daijoubu-desu'],
  drills: [
    listenFor('catch-turn', ['massugu-itte'], 'Which way?', u('{次|つぎ}の{角|かど}を{左|ひだり}に{曲|ま}がってください。', 'tsugi no kado wo hidari ni magatte kudasai', 'Turn left at the next corner.'), ['Left at the next corner', 'Right at the next corner', 'Straight past it'], 0),
    shadow('shadow-where', ['wa-doko-desu-ka'], 'Ask where the station is.', u('すみません、{駅|えき}はどこですか？', 'sumimasen, eki wa doko desu ka', 'Excuse me, where is the station?')),
    build('build-where', ['wa-doko-desu-ka'], 'Ask where the toilet is.', u('トイレはどこですか？', 'toire wa doko desu ka', 'Where is the toilet?'), ['トイレ', 'は', 'どこ', 'ですか'], ['を', 'に'], 'は marks the thing you are looking for, then どこ.'),
    build('build-turn', ['massugu-itte'], 'Tell someone: go straight and turn right.', u('まっすぐ{行|い}って、{右|みぎ}に{曲|ま}がってください。', 'massugu itte, migi ni magatte kudasai', 'Go straight and turn right.'), ['まっすぐ', '{行|い}って', '{右|みぎ}', 'に', '{曲|ま}がってください'], ['で', 'は'], 'に marks the direction of the turn.'),
    swap('swap-place', ['wa-doko-desu-ka'], 'Now you need the lift.', '〜はどこですか', u('{駅|えき}はどこですか？', 'eki wa doko desu ka', 'Where is the station?'), u('エレベーターはどこですか？', 'erebeetaa wa doko desu ka', 'Where is the lift?')),
    respond('respond-check', ['desu-ne'], 'Check what you heard.', u('{信号|しんごう}を<side>です。', 'shingou wo <side> desu', '<Side> at the lights.'), u('{信号|しんごう}を<side>ですね。', 'shingou wo <side> desu ne', '<Side> at the lights, yes?'), [u('<side>ですね。', '<side> desu ne', '<Side>, yes?')]),
  ],
  recalls: [
    recall('where-place', ['wa-doko-desu-ka'], 'You have been round the block twice. Ask someone where <place.a> is.', u('すみません、<place>はどこですか？', 'sumimasen, <place> wa doko desu ka', 'Excuse me, where is <place.a>?'), [u('<place>はどこですか？', '<place> wa doko desu ka', 'Where is <place.a>?'), u('この{近|ちか}くに<place>はありますか？', 'kono chikaku ni <place> wa arimasu ka', 'Is there a <place> near here?'), u('<place>はどこにありますか？', '<place> wa doko ni arimasu ka', 'Where is <place.a>?')]),
    recall('where-toilet', ['wa-doko-desu-ka'], 'In a department store, and rather urgently: the toilets.', u('すみません、トイレはどこですか？', 'sumimasen, toire wa doko desu ka', 'Excuse me, where are the toilets?'), [u('トイレはどこですか？', 'toire wa doko desu ka', 'Where are the toilets?'), u('お{手洗|てあら}いはどこですか？', 'otearai wa doko desu ka', 'Where are the toilets?')]),
    recall('where-exit', ['wa-doko-desu-ka'], 'You are lost inside a huge station. Ask for the exit.', u('{出口|でぐち}はどこですか？', 'deguchi wa doko desu ka', 'Where is the exit?'), [u('すみません、{出口|でぐち}はどこですか？', 'sumimasen, deguchi wa doko desu ka', 'Excuse me, where is the exit?')]),
    recall('tell-way', ['massugu-itte'], 'A tourist asks you the way. It is straight on, then on the <side>.', u('まっすぐ{行|い}って、<side>です。', 'massugu itte, <side> desu', 'Go straight, then it is on the <side>.'), [u('まっすぐ{行|い}って、<side>に{曲|ま}がってください。', 'massugu itte, <side> ni magatte kudasai', 'Go straight and turn <side>.'), u('まっすぐ{行|い}って、<side>{側|がわ}です。', 'massugu itte, <side> gawa desu', 'Go straight, on the <side> side.'), u('まっすぐ{行|い}って、<side>にあります。', 'massugu itte, <side> ni arimasu', 'Go straight, it is on the <side>.')]),
    recall('tell-taxi', ['massugu-itte'], 'In a taxi near your hotel. Tell the driver to go straight on.', u('まっすぐ{行|い}ってください。', 'massugu itte kudasai', 'Go straight on, please.'), [u('まっすぐお{願|ねが}いします。', 'massugu onegaishimasu', 'Straight on, please.')]),
    recall('check-day', ['desu-ne'], 'The dentist gives you Tuesday at three. Say it back to be sure.', u('{火曜日|かようび}の{三時|さんじ}ですね。', 'kayoubi no sanji desu ne', 'Tuesday at three, right?'), [u('{火曜|かよう}の{三時|さんじ}ですね。', 'kayou no sanji desu ne', 'Tuesday at three, right?'), u('{火曜日|かようび}、{三時|さんじ}ですね。', 'kayoubi, sanji desu ne', 'Tuesday, three, right?')]),
    recall('check-floor', ['desu-ne'], 'The receptionist says your room is on the fifth floor. Check.', u('{五階|ごかい}ですね。', 'gokai desu ne', 'Fifth floor, right?')),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('はい？', 'hai', 'Yes?'), 'ask', { variants: [u('はい、{何|なん}でしょう？', 'hai, nan deshou', 'Yes, what is it?')] }),
    learner(
      'ask',
      'Ask where <place.a> is',
      [
        ok('where', u('すみません、<place>はどこですか？', 'sumimasen, <place> wa doko desu ka', 'Excuse me, where is <place.a>?'), 'way', ['wa-doko-desu-ka']),
        ...oks('where-ni', 'way', ['wa-doko-desu-ka'], u('<place>はどこにありますか？', '<place> wa doko ni arimasu ka', 'Where is <place.a>?')),
        ...oks('near', 'way', [], u('この{近|ちか}くに<place>はありますか？', 'kono chikaku ni <place> wa arimasu ka', 'Is there a <place> near here?'), u('この{辺|へん}に<place>はありますか？', 'kono hen ni <place> wa arimasu ka', 'Is there a <place> around here?')),
        ...oks('looking', 'way', [], u('<place>を{探|さが}しているんですが。', '<place> wo sagashite iru ndesu ga', "I'm looking for <place.a>…"), u('<place>に{行|い}きたいんですが。', '<place> ni ikitai ndesu ga', "I'd like to get to <place.a>…")),
      ],
      ['Excuse yourself, name the place, ask where.', 'wa-doko-desu-ka', '<place>は…'],
      rescue(u('<place>ですか？', '<place> desu ka', '<Place.a>?'), 'way'),
    ),
    partner('way', u('この{道|みち}をまっすぐ{行|い}って、<nth>の{角|かど}を<side>です。', 'kono michi wo massugu itte, <nth> no kado wo <side> desu', 'Go straight along this road, then <side> at the <nth> corner.'), 'check', {
      variants: [u('ここをまっすぐ{行|い}って、<nth>の{角|かど}を<side>に{曲|ま}がるとありますよ。', 'koko wo massugu itte, <nth> no kado wo <side> ni magaru to arimasu yo', "Go straight here, turn <side> at the <nth> corner, and there it is.")],
      simpler: u('まっすぐ{行|い}って、<nth>を<side>。', 'massugu itte, <nth> wo <side>', 'Straight, <nth> one, <side>.'),
    }),
    learner(
      'check',
      'Say back which corner and which way, to check',
      [
        ok('second-left', u('<nth>を<side>ですね。', '<nth> wo <side> desu ne', '<Side> at the <nth>, right?'), 'yes', ['desu-ne']),
        ...oks('second-corner', 'yes', ['desu-ne'], u('<nth>の{角|かど}を<side>ですね。', '<nth> no kado wo <side> desu ne', '<Side> at the <nth> corner, right?'), u('まっすぐ{行|い}って、<nth>を<side>ですね。', 'massugu itte, <nth> wo <side> desu ne', 'Straight, then <side> at the <nth>, right?'), u('まっすぐ{行|い}って、<nth>の{角|かど}を<side>ですね。', 'massugu itte, <nth> no kado wo <side> desu ne', 'Straight, then <side> at the <nth> corner, right?')),
      ],
      ['Say the key words back and check with ね. もう一度 gets you another listen.', 'desu-ne', '<nth>を…'],
      rescue(u('<nth>を<side>ですよ。', '<nth> wo <side> desu yo', '<Side> at the <nth> one.'), 'yes'),
      { keys: ['<nth>', '<side>'] },
    ),
    partner('yes', u('そうです。<landmark>の{隣|となり}ですよ。', 'sou desu. <landmark> no tonari desu yo', "That's right. It's next to the <landmark>."), '<afterYes>'),
    learner(
      'ask-walk',
      'Ask how long it takes on foot',
      [
        ...oks('walk', 'walk-time', [], u('{歩|ある}いてどのくらいですか？', 'aruite dono kurai desu ka', 'How long is it on foot?'), u('{歩|ある}いて{何分|なんぷん}ぐらいですか？', 'aruite nanpun gurai desu ka', 'About how many minutes on foot?'), u('{歩|ある}いてどのくらいかかりますか？', 'aruite dono kurai kakarimasu ka', 'How long does it take on foot?'), u('どのくらいかかりますか？', 'dono kurai kakarimasu ka', 'How long does it take?')),
        ok('far', u('{遠|とお}いですか？', 'tooi desu ka', 'Is it far?'), 'walk-time'),
      ],
      ['On foot is 歩いて. Then “about how long?”', null, '{歩|ある}いて…'],
      rescue(u('すぐそこですよ。', 'sugu soko desu yo', "It's just over there."), 'walk-time'),
    ),
    partner('walk-time', u('{歩|ある}いて<walk>ぐらいですよ。', 'aruite <walk> gurai desu yo', "It's about <walk> on foot."), 'thank'),
    learner(
      'thank',
      'Thank them warmly',
      [
        ...oks('thanks', 'bye', [], u('ありがとうございます。{助|たす}かりました。', 'arigatou gozaimasu. tasukarimashita', 'Thank you, that really helps.'), u('{助|たす}かりました。ありがとうございます。', 'tasukarimashita. arigatou gozaimasu', 'That really helps, thank you.')),
        ...oks('thanks-short', 'bye', [], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you for your help.'), u('わかりました。ありがとうございます。', 'wakarimashita. arigatou gozaimasu', 'Got it, thank you.')),
      ],
      ['Thank them, and say it helped.', null, 'ありがとう…'],
      rescue(u('お{気|き}をつけて。', 'oki wo tsukete', 'Take care.'), null),
    ),
    partner('bye', u('いえいえ。お{気|き}をつけて。', 'ieie. oki wo tsukete', 'Not at all. Take care.'), null),

    partner('far', u('<place>ですか？ {歩|ある}くと{遠|とお}いので、バスのほうが{早|はや}いですよ。', '<place> desu ka? aruku to tooi node, basu no hou ga hayai desu yo', "<Place.a>? It's a long walk, so the bus is quicker."), 'bus', { simpler: u('バスがいいですよ。', 'basu ga ii desu yo', 'The bus is best.') }),
    learner(
      'bus',
      'Ask where the bus stop is',
      [
        ok('stop', u('バス{停|てい}はどこですか？', 'basutei wa doko desu ka', 'Where is the bus stop?'), 'there', ['wa-doko-desu-ka']),
        ...oks('stop-2', 'there', ['wa-doko-desu-ka'], u('バス{停|てい}はどこにありますか？', 'basutei wa doko ni arimasu ka', 'Where is the bus stop?'), u('バス{乗|の}り{場|ば}はどこですか？', 'basu noriba wa doko desu ka', 'Where do I catch the bus?')),
      ],
      ['Same question, new place.', 'wa-doko-desu-ka', 'バス{停|てい}は…'],
      rescue(u('バス{停|てい}はあそこです。', 'basutei wa asoko desu', 'The bus stop is over there.'), 'there'),
    ),
    partner('there', u('あの{信号|しんごう}の{手前|てまえ}です。<bus>のバスに{乗|の}ってください。', 'ano shingou no temae desu. <bus> no basu ni notte kudasai', 'Just before those lights. Take bus <bus>.'), 'check-bus', { simpler: u('<bus>のバスです。', '<bus> no basu desu', 'Bus <bus>.') }),
    learner(
      'check-bus',
      'Check which bus to take',
      [
        ...oks('bus-number', 'bus-yes', ['desu-ne'], u('<bus>ですね。', '<bus> desu ne', '<Bus>, right?'), u('<bus>のバスですね。', '<bus> no basu desu ne', 'Bus <bus>, right?'), u('<bus>ですね。わかりました。', '<bus> desu ne. wakarimashita', '<Bus>, right? Got it.')),
      ],
      ['Say the number back with ですね.', 'desu-ne', '<bus>…'],
      rescue(u('<bus>ですよ。', '<bus> desu yo', "It's <bus>."), 'bus-yes'),
      { keys: ['<bus>'] },
    ),
    partner('bus-yes', u('はい、そうです。すぐ{来|き}ますよ。', 'hai, sou desu. sugu kimasu yo', "Yes, that's it. It won't be long."), 'thank'),

    partner('stranger', u('すみません、{私|わたし}もこの{辺|へん}はよく{知|し}らないんです。', 'sumimasen, watashi mo kono hen wa yoku shiranai ndesu', "Sorry, I don't know this area well either."), 'no-matter', { simpler: u('{私|わたし}もわかりません。', 'watashi mo wakarimasen', "I don't know either.") }),
    learner(
      'no-matter',
      'Tell them it’s all right, and thank them anyway',
      [
        ...oks('fine-thanks', 'try-box', ['daijoubu-desu'], u('{大丈夫|だいじょうぶ}です。ありがとうございます。', 'daijoubu desu. arigatou gozaimasu', "That's fine. Thank you."), u('いえ、{大丈夫|だいじょうぶ}です。', 'ie, daijoubu desu', "No, that's fine.")),
        ...oks('i-see', 'try-box', [], u('そうですか。ありがとうございます。', 'sou desu ka. arigatou gozaimasu', 'I see. Thank you.'), u('わかりました。ありがとうございます。', 'wakarimashita. arigatou gozaimasu', 'I understand. Thank you.'), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.')),
      ],
      ['The phrase that works for bags works here too.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}です。…'],
      rescue(u('お{役|やく}に{立|た}てなくて、すみません。', 'oyaku ni tatenakute, sumimasen', "Sorry I couldn't help."), 'try-box'),
    ),
    partner('try-box', u('あ、{交番|こうばん}で{聞|き}いてみたらどうですか？ <box>にありますよ。', 'a, kouban de kiite mitara dou desu ka? <box> ni arimasu yo', "Oh, why not ask at the police box? It's <box>."), 'check-box', { simpler: u('{交番|こうばん}は<box>です。', 'kouban wa <box> desu', 'The police box is <box>.') }),
    learner(
      'check-box',
      'Check where the police box is',
      [
        ...oks('box', 'bus-yes-plain', ['desu-ne'], u('<box>ですね。', '<box> desu ne', '<Box>, right?'), u('<box>ですね。わかりました。', '<box> desu ne. wakarimashita', '<Box>, right? Got it.'), u('<box>ですね。{行|い}ってみます。', '<box> desu ne. itte mimasu', "<Box>, right? I'll try there.")),
      ],
      ['Say the place back with ですね.', 'desu-ne', '<box>…'],
      rescue(u('<box>です。', '<box> desu', "It's <box>."), 'bus-yes-plain'),
      { keys: ['<box>'] },
    ),
    partner('bus-yes-plain', u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), 'thank'),

    partner('asks-you', u('すみません、{駅|えき}はどこですか？', 'sumimasen, eki wa doko desu ka', 'Excuse me, where is the station?'), 'tell', { simpler: u('{駅|えき}はどこですか？', 'eki wa doko desu ka', 'Where is the station?') }),
    learner(
      'tell',
      'You know this one: straight on, then it’s on the <side>',
      [
        ...oks('tell', 'told', ['massugu-itte'], u('まっすぐ{行|い}って、<side>です。', 'massugu itte, <side> desu', 'Go straight, then it is on the <side>.'), u('まっすぐ{行|い}って、<side>にあります。', 'massugu itte, <side> ni arimasu', 'Go straight, it is on the <side>.'), u('まっすぐ{行|い}って、<side>に{曲|ま}がってください。', 'massugu itte, <side> ni magatte kudasai', 'Go straight and turn <side>.'), u('この{道|みち}をまっすぐ{行|い}って、<side>です。', 'kono michi wo massugu itte, <side> desu', 'Go straight along this road, on the <side>.')),
      ],
      ['Straight on is まっすぐ. String the steps with て.', 'massugu-itte', 'まっすぐ{行|い}って、…'],
      rescue(u('まっすぐですか？', 'massugu desu ka', 'Straight on?'), 'told'),
    ),
    partner('told', u('まっすぐ{行|い}って、<side>ですね。ありがとうございます！', 'massugu itte, <side> desu ne. arigatou gozaimasu', 'Straight, then on the <side>. Thank you!'), 'welcome'),
    learner(
      'welcome',
      'Send them on their way',
      [
        ...oks('welcome', null, [], u('いえいえ。お{気|き}をつけて。', 'ieie. oki wo tsukete', 'Not at all. Take care.'), u('お{気|き}をつけて。', 'oki wo tsukete', 'Take care.'), u('いえいえ。', 'ieie', 'Not at all.'), u('どういたしまして。', 'dou itashimashite', "You're welcome.")),
      ],
      ['What people say to someone setting off.', null, 'お{気|き}を…'],
      rescue(u('{助|たす}かりました！', 'tasukarimashita', 'That really helped!'), null),
    ),
  ],
  twists: [
    { id: 'by-bus', briefing: "It turns out it's too far to walk.", startTurnId: 'far' },
    { id: 'not-local', briefing: 'The person you stopped isn’t from around here.', startTurnId: 'stranger' },
    { id: 'asked-you', briefing: 'You are standing at the corner, and someone comes up to you.', startTurnId: 'asks-you' },
  ],
};

export default directions;
