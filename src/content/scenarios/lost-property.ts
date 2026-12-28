import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const lostProperty: Scenario = {
  id: 'lost-property',
  briefing: 'You left <item> <where> <when>. It’s <colour>, with <contents> in it. Get it back from the lost property office.',
  partner: { name: '{忘|わす}れ{物|もの}センターの{人|ひと}', role: 'Lost property office', register: 'keigo' },
  registerNote: 'They need facts, one at a time: what, when, where, what’s in it. Short です answers are clearer than long ones.',
  tips: [
    'Tell any member of station staff at once. They can ring ahead to the next stop.',
    'Things handed in in the street go to the 交番, the small police box.',
    'Bring something with your name on it when you collect. They will ask.',
  ],
  slots: [
    slot('me', v('スミス', 'sumisu', 'Smith')),
    slot('item', v('かばん', 'kaban', 'a bag'), v('リュック', 'ryukku', 'a rucksack'), v('{紙袋|かみぶくろ}', 'kamibukuro', 'a paper bag')),
    slot('colour', v('{黒|くろ}い', 'kuroi', 'black'), v('{青|あお}い', 'aoi', 'blue'), v('{赤|あか}い', 'akai', 'red'), v('{白|しろ}い', 'shiroi', 'white')),
    slot('contents', v('カメラ', 'kamera', 'a camera'), v('{本|ほん}と{鍵|かぎ}', 'hon to kagi', 'a book and some keys'), v('{上着|うわぎ}', 'uwagi', 'a jacket'), v('お{土産|みやげ}', 'omiyage', 'some souvenirs')),
    slot('where', v('{電車|でんしゃ}の{中|なか}', 'densha no naka', 'on the train'), v('ホームのベンチ', 'hoomu no benchi', 'on a bench on the platform'), v('{駅|えき}のトイレ', 'eki no toire', 'in the station toilets')),
    slot('when', v('{今朝|けさ}', 'kesa', 'this morning'), v('{昨日|きのう}の{夜|よる}', 'kinou no yoru', 'last night'), v('{昨日|きのう}', 'kinou', 'yesterday')),
    slot('station', v('{横浜駅|よこはまえき}', 'yokohama eki', 'Yokohama Station'), v('{上野駅|うえのえき}', 'ueno eki', 'Ueno Station'), v('{千葉駅|ちばえき}', 'chiba eki', 'Chiba Station'), v('{大宮駅|おおみやえき}', 'oomiya eki', 'Omiya Station')),
    slot('until', v('{八時|はちじ}', 'hachiji', 'eight'), v('{七時半|しちじはん}', 'shichiji han', 'half past seven'), v('{九時|くじ}', 'kuji', 'nine')),
    slot('car', v('{一番前|いちばんまえ}', 'ichiban mae', 'right at the front'), v('{真|ま}ん{中|なか}', 'mannaka', 'in the middle'), v('{一番後|いちばんうし}ろ', 'ichiban ushiro', 'right at the back')),
    slot('ring', v('{十分|じゅっぷん}', 'juppun', 'ten minutes'), v('{二十分|にじゅっぷん}', 'nijuppun', 'twenty minutes'), v('{五分|ごふん}', 'gofun', 'five minutes')),
    slot('koban', v('{南口|みなみぐち}の{前|まえ}', 'minamiguchi no mae', 'in front of the south exit'), v('{銀行|ぎんこう}の{隣|となり}', 'ginkou no tonari', 'next to the bank'), v('バス{停|てい}の{前|まえ}', 'basutei no mae', 'in front of the bus stop')),
    slot('spotted', v('{公園|こうえん}のベンチ', 'kouen no benchi', 'on a bench in the park'), v('バスの{中|なか}', 'basu no naka', 'on the bus'), v('{自動販売機|じどうはんばいき}の{前|まえ}', 'jidou hanbaiki no mae', 'in front of a vending machine')),
    way('afterContents', 'found', 'this-one'),
  ],
  introduces: [
    chunk('wo-nakushita', '〜をなくしてしまったんですが', '〜 wo nakushite shimatta ndesu ga', "I've lost 〜", 'てしまった says it’s a pity it happened. The trailing が asks for help.', [u('{財布|さいふ}をなくしてしまったんですが。', 'saifu wo nakushite shimatta ndesu ga', "I've lost my wallet.")]),
    chunk('ni-wasuremashita', '〜に{忘|わす}れました', '〜 ni wasuremashita', 'I left it 〜', 'に marks where it was left. For something that slipped your mind, use を: 名前を忘れました.', [u('{電車|でんしゃ}の{中|なか}に{忘|わす}れました。', 'densha no naka ni wasuremashita', 'I left it on the train.')]),
    chunk('ga-haitte-imasu', '〜が{入|はい}っています', '〜 ga haitte imasu', "There's 〜 in it", 'What’s inside takes が. It works for bags, food and envelopes.', [u('カメラが{入|はい}っています。', 'kamera ga haitte imasu', "There's a camera in it.")]),
  ],
  reviews: ['desu-ne', 'onegaishimasu', 'wa-doko-desu-ka', 'to-moushimasu'],
  drills: [
    listenFor('catch-inside', ['ga-haitte-imasu'], 'What are they asking?', u('{中|なか}に{何|なに}が{入|はい}っていますか？', 'naka ni nani ga haitte imasu ka', 'What is in it?'), ['What’s inside', 'What colour it is', 'How much it cost'], 0),
    shadow('shadow-lost', ['wo-nakushita'], 'Say you’ve lost your bag.', u('かばんをなくしてしまったんですが。', 'kaban wo nakushite shimatta ndesu ga', "I've lost my bag.")),
    build('build-left', ['ni-wasuremashita'], 'You left it on the bus.', u('バスの{中|なか}に{忘|わす}れました。', 'basu no naka ni wasuremashita', 'I left it on the bus.'), ['バス', 'の', '{中|なか}', 'に', '{忘|わす}れました'], ['で', 'を'], 'に marks where the thing still is. で would be where you did something.'),
    build('build-inside', ['ga-haitte-imasu'], 'Your passport is in there.', u('{中|なか}にパスポートが{入|はい}っています。', 'naka ni pasupooto ga haitte imasu', 'My passport is in it.'), ['{中|なか}', 'に', 'パスポート', 'が', '{入|はい}っています'], ['を', '{入|い}れます'], 'に for where, が for the thing that’s in there.', [u('パスポートが{中|なか}に{入|はい}っています。', 'pasupooto ga naka ni haitte imasu', 'My passport is in it.')]),
    swap('swap-lost', ['wo-nakushita'], 'Now it’s your key.', '〜をなくしてしまったんですが', u('かばんをなくしてしまったんですが。', 'kaban wo nakushite shimatta ndesu ga', "I've lost my bag."), u('{鍵|かぎ}をなくしてしまったんですが。', 'kagi wo nakushite shimatta ndesu ga', "I've lost my key.")),
    respond('respond-where', ['ni-wasuremashita'], 'You left it <where>.', u('どこでなくされましたか？', 'doko de nakusaremashita ka', 'Where did you lose it?'), u('<where>に{忘|わす}れました。', '<where> ni wasuremashita', 'I left it <where>.'), [u('<where>です。', '<where> desu', '<Where>.'), u('<where>だと{思|おも}います。', '<where> da to omoimasu', 'I think it was <where>.')]),
    shadow('shadow-inside', ['ga-haitte-imasu'], 'Say what’s in it: <contents>.', u('<contents>が{入|はい}っています。', '<contents> ga haitte imasu', "There's <contents> in it.")),
  ],
  recalls: [
    recall('lost-wallet', ['wo-nakushita'], 'You pat your pockets: no wallet. There’s a police box right there.', u('{財布|さいふ}をなくしてしまったんですが。', 'saifu wo nakushite shimatta ndesu ga', "I've lost my wallet."), [u('すみません、{財布|さいふ}をなくしてしまったんですが。', 'sumimasen, saifu wo nakushite shimatta ndesu ga', "Excuse me, I've lost my wallet."), u('{財布|さいふ}をなくしました。', 'saifu wo nakushimashita', 'I lost my wallet.'), u('すみません、{財布|さいふ}をなくしたんですが。', 'sumimasen, saifu wo nakushita ndesu ga', "Excuse me, I've lost my wallet.")]),
    recall('lost-ticket', ['wo-nakushita'], 'At the ticket gate, on your way out. Your ticket is nowhere.', u('{切符|きっぷ}をなくしてしまったんですが。', 'kippu wo nakushite shimatta ndesu ga', "I've lost my ticket."), [u('すみません、{切符|きっぷ}をなくしてしまったんですが。', 'sumimasen, kippu wo nakushite shimatta ndesu ga', "Excuse me, I've lost my ticket."), u('{切符|きっぷ}をなくしました。', 'kippu wo nakushimashita', 'I lost my ticket.'), u('すみません、{切符|きっぷ}をなくしたんですが。', 'sumimasen, kippu wo nakushita ndesu ga', "Excuse me, I've lost my ticket.")]),
    recall('left-umbrella', ['ni-wasuremashita'], 'It’s raining, and a friend asks where your umbrella is. You left it in the restaurant.', u('レストランに{忘|わす}れました。', 'resutoran ni wasuremashita', 'I left it in the restaurant.'), [u('{傘|かさ}をレストランに{忘|わす}れました。', 'kasa wo resutoran ni wasuremashita', 'I left my umbrella in the restaurant.'), u('レストランに{傘|かさ}を{忘|わす}れました。', 'resutoran ni kasa wo wasuremashita', 'I left my umbrella in the restaurant.'), u('レストランに{忘|わす}れてしまいました。', 'resutoran ni wasurete shimaimashita', "I'm afraid I left it in the restaurant.")]),
    recall('left-room', ['ni-wasuremashita'], 'You’ve checked out, and your charger is still in the room. Tell the front desk where you left it.', u('{部屋|へや}に{忘|わす}れました。', 'heya ni wasuremashita', 'I left it in the room.'), [u('{部屋|へや}に{充電器|じゅうでんき}を{忘|わす}れました。', 'heya ni juudenki wo wasuremashita', 'I left my charger in the room.'), u('{充電器|じゅうでんき}を{部屋|へや}に{忘|わす}れました。', 'juudenki wo heya ni wasuremashita', 'I left my charger in the room.'), u('{部屋|へや}に{忘|わす}れ{物|もの}をしました。', 'heya ni wasuremono wo shimashita', 'I left something in the room.')]),
    recall('inside-bag', ['ga-haitte-imasu'], 'Airport security points at your bag: what’s inside? <contents>.', u('<contents>が{入|はい}っています。', '<contents> ga haitte imasu', "There's <contents> in it."), [u('<contents>です。', '<contents> desu', '<Contents>.')]),
    recall('inside-food', ['ga-haitte-imasu'], 'Your friend can’t eat egg, and is reaching for a sandwich you made. Warn them.', u('{卵|たまご}が{入|はい}っています。', 'tamago ga haitte imasu', "There's egg in it."), [u('{卵|たまご}が{入|はい}っていますよ。', 'tamago ga haitte imasu yo', "There's egg in it, you know."), u('これ、{卵|たまご}が{入|はい}っています。', 'kore, tamago ga haitte imasu', 'This has egg in it.')]),
  ],
  startTurnId: 'how-help',
  turns: [
    partner('how-help', u('はい、どうなさいましたか？', 'hai, dou nasaimashita ka', 'Yes, how can I help?'), 'say-lost', { variants: [u('こんにちは。お{忘|わす}れ{物|もの}ですか？', 'konnichiwa. owasuremono desu ka', 'Hello. Have you lost something?')], simpler: u('どうしましたか？', 'dou shimashita ka', "What's the matter?") }),
    learner(
      'say-lost',
      'Say you’ve lost something: <item>',
      [
        ...oks('lost', 'when-where', ['wo-nakushita'], u('<item>をなくしてしまったんですが。', '<item> wo nakushite shimatta ndesu ga', "I've lost <item>."), u('すみません、<item>をなくしてしまったんですが。', 'sumimasen, <item> wo nakushite shimatta ndesu ga', "Excuse me, I've lost <item>."), u('<item>をなくしたんですが。', '<item> wo nakushita ndesu ga', "I've lost <item>.")),
        ok('forgot', u('<item>を{忘|わす}れてしまったんですが。', '<item> wo wasurete shimatta ndesu ga', "I've left <item> behind."), 'when-where'),
        meh('lost-plain', u('<item>をなくしました。', '<item> wo nakushimashita', 'I lost <item>.'), 'when-where', 'Clear. んですが on the end turns the news into a request for help.', ['wo-nakushita']),
      ],
      ['The thing, を, and “I’ve gone and lost”.', 'wo-nakushita', '<item>を…'],
      rescue(u('<item>をお{探|さが}しですか？', '<item> wo osagashi desu ka', 'Are you looking for something? (<Item>.)'), 'when-where'),
    ),
    partner('when-where', u('それはご{心配|しんぱい}ですね。いつ、どこでなくされましたか？', 'sore wa goshinpai desu ne. itsu, doko de nakusaremashita ka', 'You must be worried. When and where did you lose it?'), 'say-where', { simpler: u('いつですか？ どこですか？', 'itsu desu ka? doko desu ka', 'When? Where?') }),
    learner(
      'say-where',
      'They ask two things at once. It was <when>, <where>',
      [
        ...oks('left', 'what-kind', ['ni-wasuremashita'], u('<when>、<where>に{忘|わす}れました。', '<when>, <where> ni wasuremashita', 'I left it <where> <when>.'), u('<when>、<where>に{忘|わす}れてしまいました。', '<when>, <where> ni wasurete shimaimashita', "I'm afraid I left it <where> <when>."), u('<where>に{忘|わす}れました。<when>です。', '<where> ni wasuremashita. <when> desu', 'I left it <where>. It was <when>.')),
        ...oks('short', 'what-kind', [], u('<when>、<where>です。', '<when>, <where> desu', '<When>, <where>.'), u('<when>、<where>だと{思|おも}います。', '<when>, <where> da to omoimasu', '<When>, <where>, I think.')),
      ],
      ['When first, then the place, に, and “I left it”.', 'ni-wasuremashita', '<when>、<where>…'],
      rescue(u('<when>、<where>ですね。', '<when>, <where> desu ne', '<When>, <where>, then.'), 'what-kind'),
    ),
    partner('what-kind', u('どんな<item>でしょうか？', 'donna <item> deshou ka', 'What does it look like?'), 'describe', { variants: [u('<item>の{特徴|とくちょう}を{教|おし}えていただけますか？', '<item> no tokuchou wo oshiete itadakemasu ka', 'Could you describe it for me?')], simpler: u('{何色|なにいろ}ですか？', 'naniiro desu ka', 'What colour is it?') }),
    learner(
      'describe',
      'It’s <colour>',
      [
        ...oks('colour', 'whats-inside', [], u('<colour><item>です。', '<colour> <item> desu', "It's <colour>."), u('<colour>です。', '<colour> desu', "It's <colour>.")),
      ],
      ['A colour ending in い goes straight before the noun.', null, '<colour>…'],
      rescue(u('{色|いろ}は<colour>ですか？', 'iro wa <colour> desu ka', 'Is it <colour>?'), 'whats-inside'),
    ),
    partner('whats-inside', u('{中|なか}には{何|なに}が{入|はい}っていますか？', 'naka ni wa nani ga haitte imasu ka', 'What is in it?'), 'say-inside', { simpler: u('{中|なか}は{何|なん}ですか？', 'naka wa nan desu ka', "What's inside?") }),
    learner(
      'say-inside',
      'Tell them what’s in it: <contents>',
      [
        ...oks('inside', 'let-me-look', ['ga-haitte-imasu'], u('<contents>が{入|はい}っています。', '<contents> ga haitte imasu', "There's <contents> in it."), u('{中|なか}に<contents>が{入|はい}っています。', 'naka ni <contents> ga haitte imasu', "There's <contents> inside.")),
        ok('inside-short', u('<contents>です。', '<contents> desu', '<Contents>.'), 'let-me-look'),
        meh('there-is', u('<contents>があります。', '<contents> ga arimasu', 'There is <contents>.'), 'let-me-look', 'They would follow. For something inside something, it’s 入っています.'),
      ],
      ['The thing, が, and “is in there”.', 'ga-haitte-imasu', '<contents>が…'],
      rescue(u('<contents>ですか？', '<contents> desu ka', '<Contents>?'), 'let-me-look'),
    ),
    partner('let-me-look', u('お{調|しら}べしますので、{少々|しょうしょう}お{待|ま}ちください。', 'oshirabe shimasu node, shoushou omachi kudasai', "I'll look it up. Just a moment, please."), 'wait'),
    learner(
      'wait',
      'They’ve gone to look. Say yes, please',
      [
        ok('please', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), '<afterContents>', ['onegaishimasu']),
        ...oks('thanks', '<afterContents>', [], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('よろしくお{願|ねが}いします。', 'yoroshiku onegaishimasu', 'Thank you for your help.'), u('はい、すみません。', 'hai, sumimasen', 'Yes, sorry to trouble you.')),
      ],
      ['少々 is a politer 少し. Two words will do.', 'onegaishimasu', 'はい、…'],
      rescue(u('すぐに{終|お}わりますから。', 'sugu ni owarimasu kara', "It won't take a minute."), '<afterContents>'),
    ),
    partner('this-one', u('お{待|ま}たせしました。{黄色|きいろ}い<item>が{一|ひと}つ{届|とど}いていますが、こちらですか？', 'omatase shimashita. kiiroi <item> ga hitotsu todoite imasu ga, kochira desu ka', 'Thank you for waiting. We have a yellow one here. Is this it?'), 'not-mine', { simpler: u('{黄色|きいろ}いですか？ これですか？', 'kiiroi desu ka? kore desu ka', 'Is it yellow? Is this it?') }),
    learner(
      'not-mine',
      'Look at the colour they’ve brought. Yours is <colour>',
      [
        ...oks('no-colour', 'found', [], u('いいえ、{違|ちが}います。<colour><item>です。', 'iie, chigaimasu. <colour> <item> desu', "No, that's not it. Mine is <colour>."), u('いいえ、<colour><item>です。', 'iie, <colour> <item> desu', 'No, mine is <colour>.'), u('いいえ、{違|ちが}います。<colour>です。', 'iie, chigaimasu. <colour> desu', "No, that's not it. It's <colour>.")),
        ok('no', u('いいえ、{違|ちが}います。', 'iie, chigaimasu', "No, that's not it."), 'found'),
      ],
      ['黄色い is yellow. “That’s not it” is 違います.', null, 'いいえ、{違|ちが}…'],
      rescue(u('{違|ちが}いますか。もう{一度|いちど}{見|み}てみますね。', 'chigaimasu ka. mou ichido mite mimasu ne', "It isn't? I'll look again."), 'found'),
    ),
    partner('found', u('お{待|ま}たせしました。{似|に}たものが<station>に{届|とど}いています。', 'omatase shimashita. nita mono ga <station> ni todoite imasu', 'Thank you for waiting. Something like it has been handed in at <station>.'), 'check-station', { simpler: u('<station>にあります。', '<station> ni arimasu', "It's at <station>.") }),
    learner(
      'check-station',
      'They have it, but not here. Check where',
      [
        ...oks('station', 'open-until', ['desu-ne'], u('<station>ですね。', '<station> desu ne', '<Station>, right?'), u('<station>ですね。ありがとうございます。', '<station> desu ne. arigatou gozaimasu', '<Station>, right? Thank you.'), u('<station>ですね。よかったです。', '<station> desu ne. yokatta desu', "<Station>, right? I'm so glad.")),
      ],
      ['届いている is “has been handed in”. Say the station back.', 'desu-ne', '<station>…'],
      rescue(u('<station>の{窓口|まどぐち}です。', '<station> no madoguchi desu', "It's at the counter at <station>."), 'open-until'),
      { keys: ['<station>'] },
    ),
    partner('open-until', u('はい。{窓口|まどぐち}は<until>まで{開|あ}いています。', 'hai. madoguchi wa <until> made aite imasu', 'Yes. The counter is open until <until>.'), 'check-until', { simpler: u('<until>までです。', '<until> made desu', 'Until <until>.') }),
    learner(
      'check-until',
      'Can you make it today? Check when they shut',
      [
        ...oks('until', 'good-news', ['desu-ne'], u('<until>までですね。', '<until> made desu ne', 'Until <until>, right?'), u('<until>までですね。{今|いま}{行|い}きます。', '<until> made desu ne. ima ikimasu', "Until <until>, right? I'll go now."), u('<until>までですね。わかりました。', '<until> made desu ne. wakarimashita', 'Until <until>, right? Got it.')),
      ],
      ['まで is “until”. Say the time back with ですね.', 'desu-ne', '<until>まで…'],
      rescue(u('<until>に{閉|し}まりますので。', '<until> ni shimarimasu node', 'It closes at <until>.'), 'good-news'),
      { keys: ['<until>'] },
    ),
    partner('good-news', u('はい。{見|み}つかってよかったですね。', 'hai. mitsukatte yokatta desu ne', "Yes. I'm glad it's turned up."), 'relieved'),
    learner(
      'relieved',
      'What a relief. Say so, and thank them',
      [
        ...oks('glad', 'take-care', [], u('はい、{本当|ほんとう}によかったです。ありがとうございました。', 'hai, hontou ni yokatta desu. arigatou gozaimashita', "Yes, I'm so relieved. Thank you very much."), u('はい、{助|たす}かりました。ありがとうございました。', 'hai, tasukarimashita. arigatou gozaimashita', "Yes, you've saved me. Thank you very much."), u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you very much.'), u('{本当|ほんとう}にありがとうございました。', 'hontou ni arigatou gozaimashita', 'Thank you so very much.')),
      ],
      ['“I’m glad” is よかったです. 助かりました is “you saved me”.', null, '{本当|ほんとう}に…'],
      rescue(u('いえいえ、{仕事|しごと}ですから。', 'ieie, shigoto desu kara', "Not at all, it's what I'm here for."), 'take-care'),
    ),
    partner('take-care', u('お{気|き}をつけて。', 'oki wo tsukete', 'Take care.'), null),

    partner('just-left', u('どうしました？ {今|いま}の{電車|でんしゃ}に{何|なに}か{忘|わす}れましたか？', 'dou shimashita? ima no densha ni nanika wasuremashita ka', 'What is it? Did you leave something on that train?'), 'yes-left', { simpler: u('{忘|わす}れ{物|もの}ですか？', 'wasuremono desu ka', 'Have you left something?') }),
    learner(
      'yes-left',
      'Yes! Say what: <item>',
      [
        ...oks('left', 'which-car', ['ni-wasuremashita'], u('はい、{電車|でんしゃ}に<item>を{忘|わす}れました。', 'hai, densha ni <item> wo wasuremashita', 'Yes, I left <item> on the train.'), u('{電車|でんしゃ}に<item>を{忘|わす}れてしまいました。', 'densha ni <item> wo wasurete shimaimashita', "I'm afraid I left <item> on the train."), u('<item>を{電車|でんしゃ}に{忘|わす}れました。', '<item> wo densha ni wasuremashita', 'I left <item> on the train.')),
        ...oks('left-short', 'which-car', [], u('はい、<item>を{忘|わす}れました。', 'hai, <item> wo wasuremashita', 'Yes, I left <item>.'), u('はい、<item>です。', 'hai, <item> desu', 'Yes, <item>.')),
      ],
      ['On the train, に; the thing, を; “I left”.', 'ni-wasuremashita', 'はい、{電車|でんしゃ}に…'],
      rescue(u('<item>ですか？ {大丈夫|だいじょうぶ}ですよ。', '<item> desu ka? daijoubu desu yo', "<Item>? Don't worry."), 'which-car'),
    ),
    partner('which-car', u('どの{辺|へん}に{乗|の}っていましたか？', 'dono hen ni notte imashita ka', 'Whereabouts on the train were you?'), 'say-car', { simpler: u('{前|まえ}ですか、{後|うし}ろですか？', 'mae desu ka, ushiro desu ka', 'At the front or the back?') }),
    learner(
      'say-car',
      'You were <car>',
      [
        ...oks('car', 'ring-ahead', [], u('<car>です。', '<car> desu', '<Car>.'), u('<car>に{乗|の}っていました。', '<car> ni notte imashita', 'I was <car>.'), u('<car>の{車両|しゃりょう}です。', '<car> no sharyou desu', 'In the carriage <car>.'), u('<car>だと{思|おも}います。', '<car> da to omoimasu', '<Car>, I think.')),
      ],
      ['Front is 前, back is 後ろ, middle is 真ん中. 一番 is “most”.', null, '<car>…'],
      rescue(u('<car>あたりですね。', '<car> atari desu ne', 'Somewhere <car>, then.'), 'ring-ahead'),
    ),
    partner('ring-ahead', u('わかりました。{次|つぎ}の{駅|えき}に{連絡|れんらく}します。<ring>ほどお{待|ま}ちください。', 'wakarimashita. tsugi no eki ni renraku shimasu. <ring> hodo omachi kudasai', "Right. I'll ring the next station. Please wait about <ring>."), 'check-ring', { simpler: u('{電話|でんわ}します。<ring>{待|ま}ってください。', 'denwa shimasu. <ring> matte kudasai', "I'll ring them. Please wait <ring>.") }),
    learner(
      'check-ring',
      'They’re ringing ahead. Check how long you should wait',
      [
        ...oks('ring', 'they-have-it', ['desu-ne'], u('<ring>ですね。お{願|ねが}いします。', '<ring> desu ne. onegaishimasu', '<Ring>, right? Thank you.'), u('<ring>ですね。', '<ring> desu ne', '<Ring>, right?'), u('<ring>ですね。わかりました。', '<ring> desu ne. wakarimashita', '<Ring>, right? All right.')),
      ],
      ['連絡 is getting in touch. Say the minutes back.', 'desu-ne', '<ring>…'],
      rescue(u('<ring>くらいで、わかると{思|おも}います。', '<ring> kurai de, wakaru to omoimasu', 'We should know in about <ring>.'), 'they-have-it'),
      { keys: ['<ring>'] },
    ),
    partner('they-have-it', u('ありましたよ！ {次|つぎ}の{駅|えき}で{預|あず}かっています。', 'arimashita yo! tsugi no eki de azukatte imasu', "They've got it! They're keeping it at the next station."), 'relieved'),

    partner('not-there', u('{申|もう}し{訳|わけ}ございません。まだ{届|とど}いていないようです。', 'moushiwake gozaimasen. mada todoite inai you desu', "I'm very sorry. It doesn't seem to have been handed in yet."), 'what-now', { simpler: u('まだありません。', 'mada arimasen', "It isn't here yet.") }),
    learner(
      'what-now',
      'Not yet, they say. Ask them to ring you if it turns up',
      [
        ...oks('ring-me', 'try-koban', [], u('{見|み}つかったら、{電話|でんわ}をもらえますか？', 'mitsukattara, denwa wo moraemasu ka', 'Could you ring me if it turns up?'), u('{見|み}つかったら、{連絡|れんらく}してもらえますか？', 'mitsukattara, renraku shite moraemasu ka', 'Could you let me know if it turns up?'), u('{見|み}つかったら、{連絡|れんらく}をお{願|ねが}いします。', 'mitsukattara, renraku wo onegaishimasu', 'Please let me know if it turns up.')),
        ok('what-do', u('どうしたらいいですか？', 'dou shitara ii desu ka', 'What should I do?'), 'try-koban'),
      ],
      ['“If it’s found” is 見つかったら. Then a phone call, 電話 or 連絡.', 'onegaishimasu', '{見|み}つかったら、…'],
      rescue(u('{見|み}つかったら、ご{連絡|れんらく}しますね。', 'mitsukattara, gorenraku shimasu ne', "I'll let you know if it turns up."), 'try-koban'),
    ),
    partner('try-koban', u('かしこまりました。{交番|こうばん}にも{聞|き}いてみてください。', 'kashikomarimashita. kouban ni mo kiite mite kudasai', 'Certainly. Do ask at the police box too.'), 'where-koban', { simpler: u('{交番|こうばん}にも{行|い}ってください。', 'kouban ni mo itte kudasai', 'Go to the police box too.') }),
    learner(
      'where-koban',
      'Another place to try. Ask where it is',
      [
        ...oks('koban', 'koban-is', ['wa-doko-desu-ka'], u('{交番|こうばん}はどこですか？', 'kouban wa doko desu ka', 'Where is the police box?'), u('すみません、{交番|こうばん}はどこですか？', 'sumimasen, kouban wa doko desu ka', 'Sorry, where is the police box?'), u('{交番|こうばん}はどこにありますか？', 'kouban wa doko ni arimasu ka', 'Where is the police box?')),
      ],
      ['交番 is a small neighbourhood police box.', 'wa-doko-desu-ka', '{交番|こうばん}は…'],
      rescue(u('{場所|ばしょ}はおわかりですか？', 'basho wa owakari desu ka', 'Do you know where it is?'), 'koban-is'),
    ),
    partner('koban-is', u('<koban>にございます。', '<koban> ni gozaimasu', "It's <koban>."), 'check-koban', { simpler: u('<koban>です。', '<koban> desu', "It's <koban>.") }),
    learner(
      'check-koban',
      'Check where they said',
      [
        ...oks('koban-check', 'hope', ['desu-ne'], u('<koban>ですね。{行|い}ってみます。', '<koban> desu ne. itte mimasu', "<Koban>, right? I'll try there."), u('<koban>ですね。ありがとうございます。', '<koban> desu ne. arigatou gozaimasu', '<Koban>, right? Thank you.'), u('<koban>ですね。', '<koban> desu ne', '<Koban>, right?')),
      ],
      ['Say the place back with ですね.', 'desu-ne', '<koban>…'],
      rescue(u('<koban>です。すぐそこですよ。', '<koban> desu. sugu soko desu yo', "It's <koban>. It's very close."), 'hope'),
      { keys: ['<koban>'] },
    ),
    partner('hope', u('はい。{早|はや}く{見|み}つかるといいですね。', 'hai. hayaku mitsukaru to ii desu ne', 'Yes. I hope it turns up soon.'), null),

    partner('police-box', u('こんにちは。どうしました？', 'konnichiwa. dou shimashita', 'Hello. What is it?'), 'hand-in'),
    learner(
      'hand-in',
      'You found a wallet in the street. Hand it over: it had been dropped',
      [
        ...oks('dropped', 'found-where', [], u('これ、{落|お}ちていました。', 'kore, ochite imashita', 'This was lying on the ground.'), u('{財布|さいふ}が{落|お}ちていました。', 'saifu ga ochite imashita', 'There was a wallet on the ground.'), u('{財布|さいふ}を{拾|ひろ}いました。', 'saifu wo hiroimashita', 'I picked up a wallet.'), u('これ、{落|お}ちていたんですが。', 'kore, ochite ita ndesu ga', 'I found this lying on the ground…')),
      ],
      ['落ちる is “fall”. It was lying there: 落ちていました.', null, 'これ、{落|お}ちて…'],
      rescue(u('{落|お}とし{物|もの}ですか？', 'otoshimono desu ka', 'Something you found?'), 'found-where'),
    ),
    partner('found-where', u('ああ、ありがとうございます。どこにありましたか？', 'aa, arigatou gozaimasu. doko ni arimashita ka', 'Ah, thank you. Where was it?'), 'say-found', { simpler: u('どこですか？', 'doko desu ka', 'Where?') }),
    learner(
      'say-found',
      'It was <spotted>',
      [
        ...oks('spotted', 'finder-name', [], u('<spotted>にありました。', '<spotted> ni arimashita', 'It was <spotted>.'), u('<spotted>に{落|お}ちていました。', '<spotted> ni ochite imashita', 'It was lying <spotted>.'), u('<spotted>です。', '<spotted> desu', '<Spotted>.')),
      ],
      ['The place, に, and “was”: ありました.', null, '<spotted>に…'],
      rescue(u('<spotted>ですね。', '<spotted> desu ne', '<Spotted>, then.'), 'finder-name'),
    ),
    partner('finder-name', u('わかりました。お{名前|なまえ}を{聞|き}いてもいいですか？', 'wakarimashita. onamae wo kiite mo ii desu ka', 'Right. May I ask your name?'), 'give-name', { simpler: u('お{名前|なまえ}は？', 'onamae wa', 'Your name?') }),
    learner(
      'give-name',
      'Give the name <me>',
      [
        ok('mousu', u('<me>と{申|もう}します。', '<me> to moushimasu', 'My name is <me>.'), 'kind-of-you', ['to-moushimasu']),
        ...oks('name', 'kind-of-you', [], u('<me>です。', '<me> desu', "I'm <me>."), u('はい、<me>です。', 'hai, <me> desu', "Yes, I'm <me>."), u('<me>といいます。', '<me> to iimasu', "I'm called <me>.")),
      ],
      ['To the police, the humble way fits well.', 'to-moushimasu', '<me>と…'],
      rescue(u('ここに{書|か}いてもらえますか？', 'koko ni kaite moraemasu ka', 'Could you write it here?'), 'kind-of-you'),
    ),
    partner('kind-of-you', u('ありがとうございます。きっと{喜|よろこ}びますよ。', 'arigatou gozaimasu. kitto yorokobimasu yo', 'Thank you. Someone will be very happy.'), null),
  ],
  twists: [
    { id: 'just-left', briefing: 'The doors close, the train pulls out, and your hands are empty. You run to the platform staff.', startTurnId: 'just-left' },
    { id: 'not-there', briefing: 'You’ve described it, and they come back with nothing.', startTurnId: 'not-there' },
    { id: 'finder', briefing: 'This time you’re the one who found something. You take it to a police box.', startTurnId: 'police-box' },
  ],
};

export default lostProperty;
