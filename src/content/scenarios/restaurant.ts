import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const restaurant: Scenario = {
  id: 'restaurant',
  briefing: 'A ramen shop at lunchtime. <party.who> Get seats, order, and pay.',
  partner: { name: '{店員|てんいん}さん', role: 'Ramen shop staff', register: 'keigo' },
  registerNote: 'Ramen shop staff are brisk and loud, still polite. Short polite answers suit the room.',
  tips: [
    'Many ramen shops use a ticket machine (券売機) by the door: buy first, then sit.',
    'Slurping is fine. Eat while it is hot and give up your seat when done.',
    'Say ごちそうさまでした as you leave.',
  ],
  slots: [
    slot(
      'party',
      v('{二人|ふたり}', 'futari', 'two', { who: v('', '', 'You are with a friend.'), say: v('', '', 'Say there are two of you'), staff: v('{二名様|にめいさま}', 'nimeisama', 'two'), bowls: v('{二|ふた}つ', 'futatsu', 'two') }),
      v('{三人|さんにん}', 'sannin', 'three', { who: v('', '', 'You are with two friends.'), say: v('', '', 'Say there are three of you'), staff: v('{三名様|さんめいさま}', 'sanmeisama', 'three'), bowls: v('{三|みっ}つ', 'mittsu', 'three') }),
      v('{一人|ひとり}', 'hitori', 'one', { who: v('', '', 'You are on your own.'), say: v('', '', 'Say you are on your own'), staff: v('{一名様|いちめいさま}', 'ichimeisama', 'one'), bowls: v('{一|ひと}つ', 'hitotsu', 'one') }),
      v('{四人|よにん}', 'yonin', 'four', { who: v('', '', 'You are with three friends.'), say: v('', '', 'Say there are four of you'), staff: v('{四名様|よんめいさま}', 'yonmeisama', 'four'), bowls: v('{四|よっ}つ', 'yottsu', 'four') }),
    ),
    slot('dish', v('{味噌|みそ}ラーメン', 'miso raamen', 'miso ramen'), v('{塩|しお}ラーメン', 'shio raamen', 'salt ramen'), v('{豚骨|とんこつ}ラーメン', 'tonkotsu raamen', 'tonkotsu ramen'), v('{醤油|しょうゆ}ラーメン', 'shouyu raamen', 'soy sauce ramen')),
    slot('alt', v('つけ{麺|めん}', 'tsukemen', 'dipping noodles'), v('{担々麺|たんたんめん}', 'tantanmen', 'spicy sesame noodles'), v('チャーシュー{麺|めん}', 'chaashuumen', 'roast pork noodles')),
    slot('topping', v('ねぎ', 'negi', 'spring onions'), v('{卵|たまご}', 'tamago', 'egg'), v('にんにく', 'ninniku', 'garlic'), v('もやし', 'moyashi', 'bean sprouts')),
    slot('allergy', v('{卵|たまご}', 'tamago', 'egg'), v('えび', 'ebi', 'prawns'), v('そば', 'soba', 'buckwheat'), v('ピーナッツ', 'piinattsu', 'peanuts')),
    slot('price', v('{二千円|にせんえん}', 'nisen en', '2,000 yen'), v('{千八百円|せんはっぴゃくえん}', 'sen happyaku en', '1,800 yen'), v('{二千六百円|にせんろっぴゃくえん}', 'nisen roppyaku en', '2,600 yen')),
    slot('wait', v('{十分|じゅっぷん}', 'juppun', 'ten minutes'), v('{二十分|にじゅっぷん}', 'nijuppun', 'twenty minutes'), v('{十五分|じゅうごふん}', 'juugofun', 'fifteen minutes'), v('{三十分|さんじゅっぷん}', 'sanjuppun', 'half an hour')),
    way('afterOrder', 'leek', 'firm', 'leek', 'firm'),
  ],
  introduces: [
    chunk('nin-desu', '〜{人|にん}です', '〜 nin desu', 'There are 〜 of us', 'One is ひとり and two is ふたり; from three it is さんにん.', [u('{二人|ふたり}です。', 'futari desu', 'Two of us.')]),
    chunk('osusume-wa', 'おすすめは{何|なん}ですか', 'osusume wa nan desu ka', 'What do you recommend?', 'Rescues you from a menu you cannot read.', [u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?')]),
    chunk('nuki-de', '〜{抜|ぬ}きでお{願|ねが}いします', '〜 nuki de onegaishimasu', 'Without 〜, please', 'For things you do not want in the dish.', [u('ねぎ{抜|ぬ}きでお{願|ねが}いします。', 'negi nuki de onegaishimasu', 'No spring onion, please.')]),
    chunk('okaikei', 'お{会計|かいけい}お{願|ねが}いします', 'okaikei onegaishimasu', 'The bill, please', 'Also お勘定. Do not wait for the bill to come by itself.', [u('お{会計|かいけい}お{願|ねが}いします。', 'okaikei onegaishimasu', 'The bill, please.')]),
  ],
  reviews: ['de-onegaishimasu', 'wo-hitotsu-kudasai', 'daijoubu-desu', 'desu-ne'],
  drills: [
    listenFor('catch-people', ['nin-desu'], 'What are they asking?', u('{何名様|なんめいさま}ですか？', 'nanmeisama desu ka', 'How many of you?'), ['How many people', 'Your name', 'What to drink'], 0),
    shadow('shadow-recommend', ['osusume-wa'], 'Ask what is good.', u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?')),
    build('build-ramen', ['wo-hitotsu-kudasai'], 'Order one miso ramen.', u('{味噌|みそ}ラーメンを{一|ひと}つください。', 'miso raamen wo hitotsu kudasai', 'One miso ramen, please.'), ['{味噌|みそ}ラーメン', 'を', '{一|ひと}つ', 'ください'], ['は', 'に'], 'Thing, を, number, ください.', [u('{味噌|みそ}ラーメンをお{願|ねが}いします。', 'miso raamen wo onegaishimasu', 'A miso ramen, please.')]),
    build('build-without', ['nuki-de'], 'Ask for it without egg.', u('{卵|たまご}{抜|ぬ}きでお{願|ねが}いします。', 'tamago nuki de onegaishimasu', 'No egg, please.'), ['{卵|たまご}', '{抜|ぬ}き', 'で', 'お{願|ねが}いします'], ['を', 'の'], '抜き sticks to the thing, and で says how you want it.'),
    swap('swap-people', ['nin-desu'], 'This time there are three of you.', '〜{人|にん}です', u('{二人|ふたり}です。', 'futari desu', 'Two of us.'), u('{三人|さんにん}です。', 'sannin desu', 'Three of us.')),
    respond('respond-firm', ['de-onegaishimasu'], 'You like your noodles firm.', u('{麺|めん}の{硬|かた}さは？', 'men no katasa wa', 'How firm would you like the noodles?'), u('{硬|かた}めでお{願|ねが}いします。', 'katame de onegaishimasu', 'Firm, please.'), [u('{硬|かた}めで。', 'katame de', 'Firm.')]),
    shadow('shadow-bill', ['okaikei'], 'Catch their eye and ask for the bill.', u('すみません、お{会計|かいけい}お{願|ねが}いします。', 'sumimasen, okaikei onegaishimasu', 'Excuse me, the bill, please.')),
  ],
  recalls: [
    recall('party', ['nin-desu'], 'A restaurant door. They hold up fingers: how many? <party.who>', u('<party>です。', '<party> desu', '<Party>.')),
    recall('party-five', ['nin-desu'], 'Buying museum tickets for your family of five. How many people?', u('{五人|ごにん}です。', 'gonin desu', 'Five.'), [u('{五枚|ごまい}お{願|ねが}いします。', 'gomai onegaishimasu', 'Five tickets, please.')]),
    recall('good-here', ['osusume-wa'], 'The menu is all handwriting. Ask what is good.', u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?'), [u('どれがおすすめですか？', 'dore ga osusume desu ka', 'Which do you recommend?'), u('おすすめはありますか？', 'osusume wa arimasu ka', 'Do you have a recommendation?')]),
    recall('good-gift', ['osusume-wa'], 'A sweet shop with forty kinds of biscuit. Ask the assistant to choose for you.', u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?'), [u('どれがおすすめですか？', 'dore ga osusume desu ka', 'Which do you recommend?'), u('おすすめはありますか？', 'osusume wa arimasu ka', 'Do you have a recommendation?')]),
    recall('without', ['nuki-de'], 'Ordering noodles. You can’t stand <topping>.', u('<topping>{抜|ぬ}きでお{願|ねが}いします。', '<topping> nuki de onegaishimasu', 'No <topping>, please.'), [u('<topping>なしでお{願|ねが}いします。', '<topping> nashi de onegaishimasu', 'Without <topping>, please.')]),
    recall('without-ice', ['nuki-de'], 'Ordering a cold drink. No ice, please.', u('{氷|こおり}{抜|ぬ}きでお{願|ねが}いします。', 'koori nuki de onegaishimasu', 'No ice, please.'), [u('{氷|こおり}なしでお{願|ねが}いします。', 'koori nashi de onegaishimasu', 'Without ice, please.')]),
    recall('without-wasabi', ['nuki-de'], 'At a sushi counter with a child who hates wasabi.', u('わさび{抜|ぬ}きでお{願|ねが}いします。', 'wasabi nuki de onegaishimasu', 'No wasabi, please.'), [u('さび{抜|ぬ}きでお{願|ねが}いします。', 'sabi nuki de onegaishimasu', 'No wasabi, please.'), u('わさびなしでお{願|ねが}いします。', 'wasabi nashi de onegaishimasu', 'Without wasabi, please.')]),
    recall('bill', ['okaikei'], 'You have finished and nobody is coming. Ask for the bill.', u('すみません、お{会計|かいけい}お{願|ねが}いします。', 'sumimasen, okaikei onegaishimasu', 'Excuse me, the bill, please.'), [u('お{会計|かいけい}お{願|ねが}いします。', 'okaikei onegaishimasu', 'The bill, please.'), u('お{勘定|かんじょう}お{願|ねが}いします。', 'okanjou onegaishimasu', 'The bill, please.')]),
    recall('bill-late', ['okaikei'], 'Your last train is in fifteen minutes. Get the bill.', u('お{会計|かいけい}お{願|ねが}いします。', 'okaikei onegaishimasu', 'The bill, please.'), [u('お{勘定|かんじょう}お{願|ねが}いします。', 'okanjou onegaishimasu', 'The bill, please.')]),
  ],
  startTurnId: 'how-many',
  turns: [
    partner('how-many', u('いらっしゃいませ！ {何名様|なんめいさま}ですか？', 'irasshaimase! nanmeisama desu ka', 'Welcome! How many of you?'), 'answer-many', { variants: [u('いらっしゃいませ！ お{客様|きゃくさま}、{何名様|なんめいさま}でしょうか？', 'irasshaimase! okyakusama, nanmeisama deshou ka', 'Welcome! How many in your party?')], simpler: u('{何人|なんにん}ですか？', 'nannin desu ka', 'How many people?') }),
    learner(
      'answer-many',
      '<party.say>',
      [
        ok('two', u('<party>です。', '<party> desu', '<Party>.'), 'seat', ['nin-desu']),
      ],
      ['Just the number of people and です.', 'nin-desu', '<party>…'],
      rescue(u('<party.staff>ですね。', '<party.staff> desu ne', '<Party.staff>, is it?'), 'seat'),
    ),
    partner('seat', u('お{好|す}きな{席|せき}へどうぞ。ご{注文|ちゅうもん}がお{決|き}まりになりましたら、お{呼|よ}びください。', 'osuki na seki e douzo. gochuumon ga okimari ni narimashitara, oyobi kudasai', 'Sit wherever you like. Call us when you are ready to order.'), 'recommend', { simpler: u('どうぞ、{座|すわ}ってください。', 'douzo, suwatte kudasai', 'Please, have a seat.') }),
    learner(
      'recommend',
      'Ask what they recommend',
      [
        ok('osusume', u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?'), 'miso', ['osusume-wa']),
        ...oks('which', 'miso', ['osusume-wa'], u('どれがおすすめですか？', 'dore ga osusume desu ka', 'Which one do you recommend?'), u('おすすめはありますか？', 'osusume wa arimasu ka', 'Do you have a recommendation?')),
        ok('popular', u('{何|なに}が{人気|にんき}ですか？', 'nani ga ninki desu ka', "What's popular?"), 'miso'),
      ],
      ['Ask for their recommendation.', 'osusume-wa', 'おすすめ…'],
      rescue(u('おすすめですか？', 'osusume desu ka', 'A recommendation?'), 'miso'),
    ),
    partner('miso', u('<dish>が{一番|いちばん}{人気|にんき}です。', '<dish> ga ichiban ninki desu', 'The <dish> is the most popular.'), 'order', { variants: [u('そうですね、やっぱり<dish>ですね。', 'sou desu ne, yappari <dish> desu ne', "Let's see, it has to be the <dish>.")], simpler: u('<dish>です。', '<dish> desu', 'The <dish>.') }),
    learner(
      'order',
      'Order <party.bowls> of what they suggested',
      [
        ...oks('two-miso', '<afterOrder>', ['wo-hitotsu-kudasai'], u('じゃあ、それを<party.bowls>ください。', 'jaa, sore wo <party.bowls> kudasai', '<Party.bowls> of those, then.'), u('じゃあ、それを<party.bowls>お{願|ねが}いします。', 'jaa, sore wo <party.bowls> onegaishimasu', '<Party.bowls> of those, then, please.')),
        ...oks('two-miso-full', '<afterOrder>', ['wo-hitotsu-kudasai'], u('<dish>を<party.bowls>お{願|ねが}いします。', '<dish> wo <party.bowls> onegaishimasu', '<Party.bowls> <dish>, please.'), u('<dish><party.bowls>ください。', '<dish> <party.bowls> kudasai', '<Party.bowls> <dish>, please.')),
      ],
      ['“Then, <party.bowls> of those.” それ saves you the name.', 'wo-hitotsu-kudasai', 'じゃあ、それを…'],
      rescue(u('<dish>を<party.bowls>ですね。', '<dish> wo <party.bowls> desu ne', '<Party.bowls> <dish>, then.'), '<afterOrder>'),
    ),
    partner('firm', u('{麺|めん}の{硬|かた}さはいかがなさいますか？', 'men no katasa wa ikaga nasaimasu ka', 'How would you like your noodles?'), 'answer-firm', { simpler: u('{麺|めん}は、{硬|かた}めですか、{普通|ふつう}ですか？', 'men wa, katame desu ka, futsuu desu ka', 'Noodles: firm, or normal?') }),
    learner(
      'answer-firm',
      'They ask how firm you want your noodles. Choose',
      [
        ...oks('firm', 'leek', ['de-onegaishimasu'], u('{硬|かた}めでお{願|ねが}いします。', 'katame de onegaishimasu', 'Firm, please.'), u('{普通|ふつう}でお{願|ねが}いします。', 'futsuu de onegaishimasu', 'Normal, please.'), u('{柔|やわ}らかめでお{願|ねが}いします。', 'yawarakame de onegaishimasu', 'Soft, please.')),
        ok('normal-ok', u('{普通|ふつう}で{大丈夫|だいじょうぶ}です。', 'futsuu de daijoubu desu', 'Normal is fine.'), 'leek', ['daijoubu-desu']),
      ],
      ['Firm is 硬め, normal is 普通. Then “with that, please”.', 'de-onegaishimasu', '{硬|かた}めで…'],
      rescue(u('では、{普通|ふつう}でお{作|つく}りしますね。', 'dewa, futsuu de otsukuri shimasu ne', "I'll make them normal, then."), 'leek'),
    ),
    partner('leek', u('<topping>は{大丈夫|だいじょうぶ}ですか？', '<topping> wa daijoubu desu ka', 'Is <topping> all right?'), 'answer-leek', { variants: [u('<topping>はお{入|い}れしてもよろしいですか？', '<topping> wa oire shite mo yoroshii desu ka', 'May I put in <topping>?')] }),
    learner(
      'answer-leek',
      'They check one of the toppings. Say it’s fine, or leave it out',
      [
        ...oks('fine', 'serve', ['daijoubu-desu'], u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine.")),
        ok('without', u('<topping>{抜|ぬ}きでお{願|ねが}いします。', '<topping> nuki de onegaishimasu', 'No <topping>, please.'), 'serve', ['nuki-de']),
        ok('without-nashi', u('<topping>なしでお{願|ねが}いします。', '<topping> nashi de onegaishimasu', 'Without <topping>, please.'), 'serve', ['nuki-de']),
        ok('please', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'serve'),
      ],
      ['Accept, or ask for it without.', 'nuki-de', '<topping>…'],
      rescue(u('では、そのままお{作|つく}りします。', 'dewa, sono mama otsukuri shimasu', "I'll make it as it comes."), 'serve'),
    ),
    partner('serve', u('お{待|ま}たせしました。{熱|あつ}いので、お{気|き}をつけください。ごゆっくりどうぞ。', 'omatase shimashita. atsui node, oki wo tsuke kudasai. goyukkuri douzo', "Sorry to keep you. It's hot, so take care. Enjoy."), 'bill'),
    learner(
      'bill',
      'You have finished. Ask to pay',
      [
        ok('kaikei', u('お{会計|かいけい}お{願|ねが}いします。', 'okaikei onegaishimasu', 'The bill, please.'), 'total', ['okaikei']),
        ...oks('kanjou', 'total', ['okaikei'], u('お{勘定|かんじょう}お{願|ねが}いします。', 'okanjou onegaishimasu', 'The bill, please.'), u('ごちそうさまでした。お{会計|かいけい}お{願|ねが}いします。', 'gochisousama deshita. okaikei onegaishimasu', 'That was delicious. The bill, please.')),
      ],
      ['Ask for the bill.', 'okaikei', 'お{会計|かいけい}…'],
      rescue(u('お{会計|かいけい}ですね。', 'okaikei desu ne', 'The bill, is it?'), 'total'),
    ),
    partner('total', u('<price>になります。ありがとうございます！', '<price> ni narimasu. arigatou gozaimasu', 'That will be <price>. Thank you!'), 'leaving'),
    learner(
      'leaving',
      'It was good. Tell them so on your way out',
      [
        ...oks('gochisou', 'come-again', [], u('ごちそうさまでした。', 'gochisousama deshita', 'Thank you for the meal.'), u('ごちそうさまでした。{美味|おい}しかったです。', 'gochisousama deshita. oishikatta desu', 'Thank you for the meal. It was delicious.'), u('とても{美味|おい}しかったです。', 'totemo oishikatta desu', 'It was really good.'), u('{美味|おい}しかったです。', 'oishikatta desu', 'It was good.')),
        meh('oishii', u('{美味|おい}しいです。', 'oishii desu', "It's good."), 'come-again', 'You have finished, so put it in the past: 美味しかったです.'),
      ],
      ['The set phrase after a meal, or “it was delicious”.', null, 'ごちそう…'],
      rescue(u('いかがでしたか？', 'ikaga deshita ka', 'How was it?'), 'come-again'),
    ),
    partner('come-again', u('ありがとうございました！ またどうぞ！', 'arigatou gozaimashita! mata douzo', 'Thank you! See you again!'), null),

    partner('sold-out', u('すみません、<dish>は{売|う}り{切|き}れなんです。<alt>ならありますけど。', 'sumimasen, <dish> wa urikire nan desu. <alt> nara arimasu kedo', 'Sorry, the <dish> is sold out. We do have <alt>.'), 'instead', { simpler: u('<alt>はあります。', '<alt> wa arimasu', 'We have <alt>.') }),
    learner(
      'instead',
      'Have the thing they do have',
      [
        ...oks('alt', 'leek', ['de-onegaishimasu'], u('じゃあ、<alt>でお{願|ねが}いします。', 'jaa, <alt> de onegaishimasu', '<Alt>, then, please.'), u('じゃあ、<alt>をお{願|ねが}いします。', 'jaa, <alt> wo onegaishimasu', '<Alt>, then, please.')),
        ...oks('alt-count', 'leek', ['wo-hitotsu-kudasai'], u('じゃあ、<alt>を<party.bowls>ください。', 'jaa, <alt> wo <party.bowls> kudasai', '<Party.bowls> <alt>, then, please.')),
        ok('that', u('じゃあ、それでお{願|ねが}いします。', 'jaa, sore de onegaishimasu', 'That, then, please.'), 'leek', ['de-onegaishimasu']),
      ],
      ['The dish just before なら is the one they have.', 'de-onegaishimasu', 'じゃあ、<alt>…'],
      rescue(u('<alt>でご{用意|ようい}しますね。', '<alt> de goyoui shimasu ne', "I'll get you the <alt>."), 'leek'),
      { keys: ['<alt>'] },
    ),

    partner('allergies', u('{何|なに}か、アレルギーはございますか？', 'nanika, arerugii wa gozaimasu ka', 'Do you have any allergies?'), 'say-allergy', { simpler: u('アレルギー、ありますか？', 'arerugii, arimasu ka', 'Any allergies?') }),
    learner(
      'say-allergy',
      'Yes: <allergy>. Tell them',
      [
        ...oks('allergy', 'allergy-ok', [], u('はい、<allergy>アレルギーがあります。', 'hai, <allergy> arerugii ga arimasu', "Yes, I'm allergic to <allergy>."), u('<allergy>のアレルギーがあります。', '<allergy> no arerugii ga arimasu', "I'm allergic to <allergy>."), u('<allergy>アレルギーです。', '<allergy> arerugii desu', "I'm allergic to <allergy>.")),
        ...oks('cant-eat', 'allergy-ok', [], u('<allergy>が{食|た}べられないんです。', '<allergy> ga taberarenai ndesu', "I can't eat <allergy>."), u('<allergy>が{食|た}べられません。', '<allergy> ga taberaremasen', "I can't eat <allergy>."), u('<allergy>がだめなんです。', '<allergy> ga dame nan desu', "I can't have <allergy>.")),
        ok('allergy-nuki', u('<allergy>{抜|ぬ}きでお{願|ねが}いします。', '<allergy> nuki de onegaishimasu', 'No <allergy>, please.'), 'allergy-ok', ['nuki-de']),
      ],
      ['The food, then アレルギーがあります. It’s nearly English.', null, '<allergy>アレルギー…'],
      rescue(u('{食|た}べられないものはありますか？', 'taberarenai mono wa arimasu ka', "Is there anything you can't eat?"), 'allergy-ok'),
    ),
    partner('allergy-ok', u('<allergy>ですね。<dish>でしたら{入|はい}っていませんので、{大丈夫|だいじょうぶ}ですよ。', '<allergy> desu ne. <dish> deshitara haitte imasen node, daijoubu desu yo', "<Allergy>, right. There's none in the <dish>, so that would be fine."), 'safe-order', { simpler: u('<dish>は{大丈夫|だいじょうぶ}です。', '<dish> wa daijoubu desu', 'The <dish> is fine.') }),
    learner(
      'safe-order',
      'Order the one that is safe for you',
      [
        ...oks('safe', 'firm', ['de-onegaishimasu'], u('じゃあ、<dish>でお{願|ねが}いします。', 'jaa, <dish> de onegaishimasu', 'The <dish>, then, please.'), u('じゃあ、<dish>をお{願|ねが}いします。', 'jaa, <dish> wo onegaishimasu', 'The <dish>, then, please.'), u('じゃあ、<dish>をください。', 'jaa, <dish> wo kudasai', 'The <dish>, then, please.')),
        ok('safe-that', u('じゃあ、それでお{願|ねが}いします。', 'jaa, sore de onegaishimasu', 'That, then, please.'), 'firm', ['de-onegaishimasu']),
      ],
      ['They named a dish that is 大丈夫. それで works too.', 'de-onegaishimasu', 'じゃあ、<dish>…'],
      rescue(u('<dish>になさいますか？', '<dish> ni nasaimasu ka', 'Will you have the <dish>?'), 'firm'),
      { keys: ['<dish>'] },
    ),

    partner('full', u('すみません、ただいま{満席|まんせき}でして、<wait>ほどお{待|ま}ちいただけますか？', 'sumimasen, tadaima manseki deshite, <wait> hodo omachi itadakemasu ka', 'Sorry, we are full just now. Could you wait about <wait>?'), 'wait-or-go', { simpler: u('<wait>ぐらい{待|ま}ちます。', '<wait> gurai machimasu', 'The wait is about <wait>.') }),
    learner(
      'wait-or-go',
      'Say you will wait, or that you will come back',
      [
        ...oks('wait', 'name-list', ['daijoubu-desu'], u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine."), u('{大丈夫|だいじょうぶ}です。{待|ま}ちます。', 'daijoubu desu. machimasu', "That's fine. I'll wait.")),
        ...oks('wait-plain', 'name-list', [], u('はい、{待|ま}ちます。', 'hai, machimasu', "Yes, I'll wait."), u('<wait>ですね。{待|ま}ちます。', '<wait> desu ne. machimasu', "<Wait>? I'll wait.")),
        ...oks('later', 'later-ok', [], u('じゃあ、また{来|き}ます。', 'jaa, mata kimasu', "I'll come back, then."), u('じゃあ、また{後|あと}で{来|き}ます。', 'jaa, mata ato de kimasu', "I'll come back later, then.")),
      ],
      ['To wait is 待ちます. To come again is また来ます.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}です。{待|ま}…'],
      rescue(u('こちらでお{待|ま}ちください。', 'kochira de omachi kudasai', 'Please wait here.'), 'name-list'),
    ),
    partner('name-list', u('ありがとうございます。{何名様|なんめいさま}ですか？', 'arigatou gozaimasu. nanmeisama desu ka', 'Thank you. How many of you?'), 'answer-many'),
    partner('later-ok', u('すみません。またお{待|ま}ちしております！', 'sumimasen. mata omachi shite orimasu', 'Sorry about that. We hope to see you later!'), null),
  ],
  twists: [
    { id: 'sold-out', briefing: 'You order the <dish>, but they are out of it.', startTurnId: 'sold-out' },
    { id: 'allergy', briefing: 'You can’t eat <allergy>, and they ask before you order.', startTurnId: 'allergies' },
    { id: 'full', briefing: 'There is a queue at the door.', startTurnId: 'full' },
  ],
};

export default restaurant;
