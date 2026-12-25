import type { Scenario } from '../../core/types.js';
import { build, chunk, en, learner, listenFor, meh, ok, oks, partner, payment, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const konbini: Scenario = {
  id: 'konbini',
  briefing: "You're at the till with your <item>. Get through the quick questions, and pay <pay>.",
  partner: { name: '{店員|てんいん}さん', role: 'Shop assistant', register: 'keigo' },
  registerNote: 'The assistant speaks keigo, very formal shop Japanese. You only need plain polite です and ます.',
  tips: [
    'You needn’t greet the assistant back after いらっしゃいませ. A small nod is plenty.',
    'Put cash on the little tray rather than handing it over.',
    'Bags cost a few yen, so you are always asked. ポイントカードはお持ちですか is about a point card: answer ないです.',
  ],
  slots: [
    slot('item', v('お{弁当|べんとう}', 'obentou', 'bento'), v('パスタ', 'pasuta', 'pasta'), v('グラタン', 'guratan', 'gratin'), v('カレー', 'karee', 'curry')),
    slot(
      'pairs',
      v('{二膳|にぜん}', 'nizen', 'two pairs', { things: v('{二|ふた}つ', 'futatsu', 'two') }),
      v('{一膳|いちぜん}', 'ichizen', 'one pair', { things: v('{一|ひと}つ', 'hitotsu', 'one') }),
      v('{三膳|さんぜん}', 'sanzen', 'three pairs', { things: v('{三|みっ}つ', 'mittsu', 'three') }),
    ),
    slot(
      'one',
      v('お{箸|はし}', 'ohashi', 'chopsticks', { other: v('フォーク', 'fooku', 'a fork') }),
      v('スプーン', 'supuun', 'a spoon', { other: v('フォーク', 'fooku', 'a fork') }),
      v('お{箸|はし}', 'ohashi', 'chopsticks', { other: v('スプーン', 'supuun', 'a spoon') }),
    ),
    slot('snack', v('{肉|にく}まん', 'nikuman', 'steamed pork bun'), v('コロッケ', 'korokke', 'croquette'), v('フライドチキン', 'furaido chikin', 'piece of fried chicken'), v('アメリカンドッグ', 'amerikan doggu', 'corn dog')),
    slot('price', v('{六百八十円|ろっぴゃくはちじゅうえん}', 'roppyaku hachijuu en', '680 yen'), v('{五百四十円|ごひゃくよんじゅうえん}', 'gohyaku yonjuu en', '540 yen'), v('{千二十円|せんにじゅうえん}', 'sen nijuu en', '1,020 yen'), v('{八百六十円|はっぴゃくろくじゅうえん}', 'happyaku rokujuu en', '860 yen')),
    payment,
    slot('gift', en('a scarf'), en('a book'), en('some sweets')),
    slot('wait', v('{三分|さんぷん}', 'sanpun', 'three minutes'), v('{五分|ごふん}', 'gofun', 'five minutes'), v('{二分|にふん}', 'nifun', 'two minutes')),
    way('snackReady', 'snack-ok', 'frying'),
    way('afterHeat', 'ask-bag', 'ask-point', 'ask-bag', 'ask-point', 'ask-point'),
    way('bag', 'answer-bag', 'answer-bag', 'need-bag'),
    way('cutlery', 'ask-chopsticks', 'ask-which'),
    way('wrapUp', 'goodbye', 'ask-receipt', 'goodbye', 'ask-receipt', 'ask-receipt'),
  ],
  introduces: [
    chunk('onegaishimasu', 'お{願|ねが}いします', 'Yes please', 'After はい, this is how you accept an offer. はい alone sounds unfinished.', [u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.')]),
    chunk('daijoubu-desu', '〜は{大丈夫|だいじょうぶ}です', "I'm fine without 〜", 'The soft way to turn something down. いいえ on its own sounds abrupt.', [u('{袋|ふくろ}は{大丈夫|だいじょうぶ}です。', 'fukuro wa daijoubu desu', "I don't need a bag, thanks.")]),
    chunk('de-onegaishimasu', '〜でお{願|ねが}いします', 'With 〜, please', 'Names the way you want something done: by card, iced, to take away.', [
      u('カードでお{願|ねが}いします。', 'kaado de onegaishimasu', 'By card, please.'),
      u('{現金|げんきん}でお{願|ねが}いします。', 'genkin de onegaishimasu', 'In cash, please.'),
    ]),
  ],
  reviews: ['wo-hitotsu-kudasai'],
  drills: [
    listenFor('catch-bag', ['daijoubu-desu'], 'What is the assistant asking about?', u('{袋|ふくろ}はご{利用|りよう}ですか？', 'fukuro wa go riyou desu ka', 'Would you like a bag?'), ['A bag', 'Chopsticks', 'A point card'], 0),
    shadow('shadow-bag', ['daijoubu-desu'], 'Turn down a bag, politely.', u('{袋|ふくろ}は{大丈夫|だいじょうぶ}です。', 'fukuro wa daijoubu desu', "I don't need a bag, thanks.")),
    build('build-card', ['de-onegaishimasu'], 'You want to pay by card.', u('カードでお{願|ねが}いします。', 'kaado de onegaishimasu', 'By card, please.'), ['カード', 'で', 'お{願|ねが}いします'], ['を', 'に'], 'で marks the means: paying by card.'),
    swap('swap-cash', ['de-onegaishimasu'], 'Your card is declined. Pay in cash instead.', '〜でお{願|ねが}いします', u('カードでお{願|ねが}いします。', 'kaado de onegaishimasu', 'By card, please.'), u('{現金|げんきん}でお{願|ねが}いします。', 'genkin de onegaishimasu', 'In cash, please.')),
    respond('respond-heat', ['onegaishimasu'], 'You want it hot. Answer before the assistant moves on.', u('{温|あたた}めますか？', 'atatamemasu ka', 'Shall I heat it up?'), u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), [u('お{願|ねが}いします。', 'onegaishimasu', 'Please.')], 4),
  ],
  recalls: [
    recall('wrap', ['onegaishimasu'], 'You are buying <gift> for a friend. The assistant offers to gift-wrap it. Accept.', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.')),
    recall('taxi-call', ['onegaishimasu'], 'It is pouring. The hotel offers to call you a taxi. You’d love one.', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.')),
    recall('refill', ['onegaishimasu'], 'A waiter lifts the water jug and looks at your glass. Say yes.', u('お{願|ねが}いします。', 'onegaishimasu', 'Please.'), [u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.')]),
    recall('no-receipt', ['daijoubu-desu'], 'They hold out the receipt. You don’t need it.', u('レシートは{大丈夫|だいじょうぶ}です。', 'reshiito wa daijoubu desu', "I don't need the receipt, thanks."), [u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks.")]),
    recall('no-chopsticks', ['daijoubu-desu'], 'You are eating at home. Turn down the chopsticks.', u('お{箸|はし}は{大丈夫|だいじょうぶ}です。', 'ohashi wa daijoubu desu', "I don't need chopsticks, thanks."), [u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks.")]),
    recall('no-help', ['daijoubu-desu'], 'Someone offers to carry your suitcase up the stairs. You can manage.', u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks."), [
      u('{大丈夫|だいじょうぶ}です。ありがとうございます。', 'daijoubu desu. arigatou gozaimasu', "I'm fine. Thank you."),
      u('ありがとうございます。{大丈夫|だいじょうぶ}です。', 'arigatou gozaimasu. daijoubu desu', "Thank you. I'm fine."),
    ]),
    recall('pay-today', ['de-onegaishimasu'], 'They ask how you are paying. <Pay>, today.', u('<pay>でお{願|ねが}いします。', '<pay> de onegaishimasu', '<Pay>, please.')),
    recall('taxi-here', ['de-onegaishimasu'], 'In a taxi. This corner is where you want to get out.', u('ここでお{願|ねが}いします。', 'koko de onegaishimasu', 'Here, please.'), [
      u('ここで{大丈夫|だいじょうぶ}です。', 'koko de daijoubu desu', 'Here is fine.'),
      u('ここで{降|お}ります。', 'koko de orimasu', "I'll get out here."),
    ]),
    recall('window-seat', ['de-onegaishimasu'], 'Booking a train seat: window or aisle? You want the window.', u('{窓側|まどがわ}でお{願|ねが}いします。', 'madogawa de onegaishimasu', 'A window seat, please.'), [
      u('{窓側|まどがわ}の{席|せき}でお{願|ねが}いします。', 'madogawa no seki de onegaishimasu', 'A window seat, please.'),
      u('{窓側|まどがわ}をお{願|ねが}いします。', 'madogawa wo onegaishimasu', 'The window, please.'),
    ]),
  ],
  startTurnId: 'ask-heat',
  turns: [
    partner('ask-heat', u('<item>、{温|あたた}めますか？', '<item>, atatamemasu ka', 'Shall I heat up your <item>?'), 'answer-heat', {
      variants: [u('こちら、{温|あたた}めますか？', 'kochira, atatamemasu ka', 'Shall I heat this up?'), u('こちら、{温|あたた}めてよろしいですか？', 'kochira, atatamete yoroshii desu ka', 'Is it all right to heat this up?')],
      simpler: u('{温|あたた}めますか？', 'atatamemasu ka', 'Heat it up?'),
    }),
    learner(
      'answer-heat',
      'Decide whether you want it hot',
      [
        ok('yes-please', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), '<afterHeat>', ['onegaishimasu']),
        ...oks('no-thanks', '<afterHeat>', ['daijoubu-desu'], u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "It's fine as it is."), u('そのままで{大丈夫|だいじょうぶ}です。', 'sono mama de daijoubu desu', "It's fine as it is."), u('そのままでお{願|ねが}いします。', 'sono mama de onegaishimasu', 'Just as it is, please.')),
        meh('hai', u('はい。', 'hai', 'Yes.'), '<afterHeat>', 'It works. はい、お願いします sounds warmer and more finished.'),
        meh('heat-it', u('{温|あたた}めてください。', 'atatamete kudasai', 'Heat it, please.'), '<afterHeat>', 'Clear, but it sounds like an instruction. They offered, so はい、お願いします is all you need.'),
      ],
      ['They offered to do something for you. Accept it, or say you are fine.', 'onegaishimasu', 'はい、お…'],
      rescue(u('{温|あたた}めますね。', 'atatamemasu ne', "I'll heat it up, then."), '<afterHeat>'),
    ),
    partner('ask-point', u('ポイントカードはお{持|も}ちですか？', 'pointo kaado wa omochi desu ka', 'Do you have a point card?'), 'answer-point', {
      variants: [u('ポイントカードやアプリはお{持|も}ちですか？', 'pointo kaado ya apuri wa omochi desu ka', 'Do you have a point card or the app?')],
      simpler: u('ポイントカード、ありますか？', 'pointo kaado, arimasu ka', 'Got a point card?'),
    }),
    learner(
      'answer-point',
      'You don’t have one',
      [
        ...oks('none', 'ask-bag', [], u('ないです。', 'nai desu', "I don't have one."), u('{持|も}ってないです。', 'motte nai desu', "I don't have one."), u('{持|も}っていません。', 'motte imasen', "I don't have one."), u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks.")),
        meh('iie', u('いいえ。', 'iie', 'No.'), 'ask-bag', 'Clear, though a bare いいえ is a little stiff. ないです is what people say.'),
      ],
      ['Say there isn’t one: the opposite of あります.', null, 'ない…'],
      rescue(u('{失礼|しつれい}いたしました。', 'shitsurei itashimashita', 'Sorry to ask.'), 'ask-bag'),
    ),
    partner('ask-bag', u('{袋|ふくろ}はご{利用|りよう}ですか？', 'fukuro wa go riyou desu ka', 'Would you like a bag?'), '<bag>', {
      variants: [u('レジ{袋|ぶくろ}はお{使|つか}いになりますか？', 'reji bukuro wa otsukai ni narimasu ka', 'Will you be using a carrier bag?'), u('{袋|ふくろ}はお{付|つ}けしますか？', 'fukuro wa otsuke shimasu ka', 'Shall I add a bag?')],
      simpler: u('{袋|ふくろ}、いりますか？', 'fukuro, irimasu ka', 'Do you need a bag?'),
    }),
    learner(
      'answer-bag',
      'You brought your own bag',
      [
        ok('bag-fine', u('{袋|ふくろ}は{大丈夫|だいじょうぶ}です。', 'fukuro wa daijoubu desu', "I don't need a bag, thanks."), '<cutlery>', ['daijoubu-desu']),
        ...oks('fine', '<cutlery>', ['daijoubu-desu'], u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks."), u('そのままで{大丈夫|だいじょうぶ}です。', 'sono mama de daijoubu desu', "It's fine as it is.")),
        ...oks('have-one', '<cutlery>', [], u('いらないです。', 'iranai desu', "I don't need one."), u('{袋|ふくろ}、あります。', 'fukuro, arimasu', 'I have a bag.'), u('{持|も}ってます。', 'motte masu', 'I have one.')),
        meh('dont-need', u('いりません。', 'irimasen', "I don't need one."), '<cutlery>', 'Correct, but a little curt. 大丈夫です says the same thing more softly.'),
      ],
      ["Don't translate “no”. Say you are fine without one.", 'daijoubu-desu', '{袋|ふくろ}は…'],
      rescue(u('{袋|ふくろ}なしでよろしいですね。', 'fukuro nashi de yoroshii desu ne', 'No bag, then.'), '<cutlery>'),
    ),
    learner(
      'need-bag',
      'You forgot your bag today, so you do need one',
      [
        ...oks('bag-yes', '<cutlery>', ['onegaishimasu'], u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('はい、{一枚|いちまい}お{願|ねが}いします。', 'hai, ichimai onegaishimasu', 'Yes, one, please.'), u('{袋|ふくろ}もお{願|ねが}いします。', 'fukuro mo onegaishimasu', 'A bag too, please.')),
        meh('bag-kudasai', u('{袋|ふくろ}をください。', 'fukuro wo kudasai', 'Give me a bag, please.'), '<cutlery>', 'That works. They have just offered, so はい、お願いします is enough.'),
      ],
      ['This time the answer is yes.', 'onegaishimasu', 'はい、…'],
      rescue(u('では、{一枚|いちまい}お{付|つ}けしますね。', 'dewa, ichimai otsuke shimasu ne', "I'll add one, then."), '<cutlery>'),
    ),
    partner('ask-chopsticks', u('お{箸|はし}はお{付|つ}けしますか？', 'ohashi wa otsuke shimasu ka', 'Shall I put in some chopsticks?'), 'answer-chopsticks', {
      variants: [u('お{箸|はし}はご{利用|りよう}ですか？', 'ohashi wa go riyou desu ka', 'Would you like chopsticks?')],
      simpler: u('お{箸|はし}、いりますか？', 'ohashi, irimasu ka', 'Do you need chopsticks?'),
    }),
    learner(
      'answer-chopsticks',
      'Ask for <pairs>',
      [
        ok('pairs', u('はい、<pairs>お{願|ねが}いします。', 'hai, <pairs> onegaishimasu', 'Yes, <pairs>, please.'), 'ask-payment', ['onegaishimasu']),
        ok('pairs-kudasai', u('<pairs>ください。', '<pairs> kudasai', '<Pairs>, please.'), 'ask-payment'),
        meh('things', u('はい、<pairs.things>お{願|ねが}いします。', 'hai, <pairs.things> onegaishimasu', 'Yes, <pairs.things>, please.'), 'ask-payment', 'Everyone will understand. Pairs of chopsticks have their own counter: <pairs:jp>.', ['onegaishimasu']),
      ],
      ['Accept, and slip the number in before お願いします.', 'onegaishimasu', 'はい、<pairs>…'],
      rescue(u('<pairs>お{入|い}れしますね。', '<pairs> oire shimasu ne', "I'll put in <pairs>."), 'ask-payment'),
    ),
    partner('ask-which', u('<one>と<one.other>、どちらをお{付|つ}けしますか？', '<one> to <one.other>, dochira wo otsuke shimasu ka', 'Shall I add <one> or <one.other>?'), 'answer-which', {
      simpler: u('<one>？ <one.other>？', '<one>? <one.other>?', '<One>? Or <one.other>?'),
    }),
    learner(
      'answer-which',
      'They offer you two things. Ask for one of them',
      [
        ...oks('first', 'ask-payment', ['onegaishimasu'], u('<one>をお{願|ねが}いします。', '<one> wo onegaishimasu', '<One>, please.'), u('<one>でお{願|ねが}いします。', '<one> de onegaishimasu', '<One>, please.')),
        ...oks('second', 'ask-payment', ['onegaishimasu'], u('<one.other>をお{願|ねが}いします。', '<one.other> wo onegaishimasu', '<One.other>, please.'), u('<one.other>でお{願|ねが}いします。', '<one.other> de onegaishimasu', '<One.other>, please.')),
        ok('neither', u('どちらも{大丈夫|だいじょうぶ}です。', 'dochira mo daijoubu desu', "I don't need either, thanks."), 'ask-payment', ['daijoubu-desu']),
        ok('both', u('{両方|りょうほう}お{願|ねが}いします。', 'ryouhou onegaishimasu', 'Both, please.'), 'ask-payment', ['onegaishimasu']),
      ],
      ['Name the one you want. If you missed it, ask them to say it again.', 'onegaishimasu', '<one>を…'],
      rescue(u('では、<one>をお{付|つ}けしますね。', 'dewa, <one> wo otsuke shimasu ne', "I'll add <one>, then."), 'ask-payment'),
    ),
    partner('ask-payment', u('お{会計|かいけい}、<price>です。お{支払|しはら}いはいかがなさいますか？', 'okaikei, <price> desu. oshiharai wa ikaga nasaimasu ka', 'That comes to <price>. How would you like to pay?'), 'answer-payment', {
      variants: [u('<price>でございます。お{支払|しはら}い{方法|ほうほう}は？', '<price> de gozaimasu. oshiharai houhou wa', 'That is <price>. How would you like to pay?')],
      simpler: u('お{支払|しはら}いは？', 'oshiharai wa', 'How are you paying?'),
    }),
    learner(
      'answer-payment',
      'Pay <pay>',
      [
        ok('by-card', u('<pay>でお{願|ねが}いします。', '<pay> de onegaishimasu', '<Pay>, please.'), '<wrapUp>', ['de-onegaishimasu']),
        ok('pay-de', u('<pay>で{払|はら}います。', '<pay> de haraimasu', "I'll pay <pay>."), '<wrapUp>', ['de-onegaishimasu']),
        ok('card-ok', u('<pay>は{使|つか}えますか？', '<pay> wa tsukaemasu ka', 'Can I pay <pay>?'), 'card-yes'),
      ],
      ['Name how you pay, then the particle for “by means of”.', 'de-onegaishimasu', '<pay>で…'],
      rescue(u('<pay>ですね。こちらにどうぞ。', '<pay> desu ne. kochira ni douzo', '<Pay>, is it? Just here, please.'), '<wrapUp>'),
    ),
    partner('card-yes', u('はい、お{使|つか}いいただけます。こちらにどうぞ。', 'hai, otsukai itadakemasu. kochira ni douzo', 'Yes, you can. Just here, please.'), '<wrapUp>'),
    partner('ask-receipt', u('レシートはご{利用|りよう}ですか？', 'reshiito wa go riyou desu ka', 'Would you like your receipt?'), 'answer-receipt', { simpler: u('レシート、いりますか？', 'reshiito, irimasu ka', 'Need the receipt?') }),
    learner(
      'answer-receipt',
      'Take it or leave it, as you like',
      [
        ...oks('receipt-no', 'goodbye', ['daijoubu-desu'], u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks."), u('レシートは{大丈夫|だいじょうぶ}です。', 'reshiito wa daijoubu desu', "I don't need the receipt, thanks.")),
        ok('receipt-yes', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'goodbye', ['onegaishimasu']),
        ok('receipt-iranai', u('いらないです。', 'iranai desu', "I don't need it."), 'goodbye'),
      ],
      ['A yes or a soft no: you have both.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}…'],
      rescue(u('こちらに{置|お}いておきますね。', 'kochira ni oite okimasu ne', "I'll leave it here."), 'goodbye'),
    ),
    partner('goodbye', u('ありがとうございました。またお{越|こ}しくださいませ。', 'arigatou gozaimashita. mata okoshi kudasaimase', 'Thank you. Please come again.'), null),

    partner('next-please', u('お{次|つぎ}のお{客様|きゃくさま}、どうぞ。', 'otsugi no okyakusama, douzo', 'Next customer, please.'), 'order-snack', { simpler: u('{次|つぎ}の{方|かた}、どうぞ。', 'tsugi no kata, douzo', 'Next, please.') }),
    learner(
      'order-snack',
      'Ask for a <snack> from the hot case by the till',
      [
        ...oks('snack', '<snackReady>', ['wo-hitotsu-kudasai'], u('<snack>を{一|ひと}つください。', '<snack> wo hitotsu kudasai', 'A <snack>, please.'), u('<snack>{一|ひと}つお{願|ねが}いします。', '<snack> hitotsu onegaishimasu', 'One <snack>, please.')),
        ok('snack-short', u('<snack>をください。', '<snack> wo kudasai', 'A <snack>, please.'), '<snackReady>'),
      ],
      ['Name it, how many, and please.', 'wo-hitotsu-kudasai', '<snack>を…'],
      rescue(u('<snack>ですね。', '<snack> desu ne', 'A <snack>, is it?'), '<snackReady>'),
    ),
    partner('frying', u('<snack>は、ただいまご{用意|ようい}しておりまして、<wait>ほどかかります。', '<snack> wa, tadaima goyoui shite orimashite, <wait> hodo kakarimasu', 'We are just making the <snack>. It will take about <wait>.'), 'check-wait', {
      simpler: u('<wait>かかります。', '<wait> kakarimasu', 'It takes <wait>.'),
    }),
    learner(
      'check-wait',
      'You’ll wait. Check how long',
      [
        ...oks('wait', 'snack-ok', [], u('<wait>ですね。{待|ま}ちます。', '<wait> desu ne. machimasu', "<Wait>? I'll wait."), u('<wait>ですね。', '<wait> desu ne', '<Wait>, right?'), u('<wait>ですね。{大丈夫|だいじょうぶ}です。', '<wait> desu ne. daijoubu desu', "<Wait>? That's fine.")),
      ],
      ['Say the time back with ですね. To wait is 待ちます.', null, '<wait>…'],
      rescue(u('<wait>ほどお{待|ま}ちください。', '<wait> hodo omachi kudasai', 'About <wait>, please.'), 'snack-ok'),
      { keys: ['<wait>'] },
    ),
    partner('snack-ok', u('お{待|ま}たせしました。すぐお{召|め}し{上|あ}がりですか？', 'omatase shimashita. sugu omeshiagari desu ka', 'Here you are. Will you eat it right away?'), 'eat-now', { simpler: u('{今|いま}{食|た}べますか？', 'ima tabemasu ka', 'Eating it now?') }),
    learner(
      'eat-now',
      'Yes, you are hungry',
      [
        ...oks('now', 'ask-payment', [], u('はい、すぐ{食|た}べます。', 'hai, sugu tabemasu', "Yes, I'll eat it right away."), u('はい、{今|いま}{食|た}べます。', 'hai, ima tabemasu', "Yes, I'll eat it now."), u('はい、そうです。', 'hai, sou desu', "Yes, that's right.")),
        meh('now-hai', u('はい。', 'hai', 'Yes.'), 'ask-payment', 'Fine. Adding すぐ食べます leaves no doubt.'),
      ],
      ['They said すぐ, “right away”. Say yes and use it.', null, 'はい、すぐ…'],
      rescue(u('では、{袋|ふくろ}には{入|い}れませんね。', 'dewa, fukuro ni wa iremasen ne', "I won't bag it, then."), 'ask-payment'),
    ),

    partner('card-down', u('{申|もう}し{訳|わけ}ございません。{今|いま}、カードがご{利用|りよう}いただけないんです。', 'moushiwake gozaimasen. ima, kaado ga go riyou itadakenai ndesu', "I'm very sorry. We can't take cards at the moment."), 'pay-cash', { simpler: u('カードは{使|つか}えません。', 'kaado wa tsukaemasen', "Cards don't work.") }),
    learner(
      'pay-cash',
      'So pay another way',
      [
        ...oks('cash', 'cash-ok', ['de-onegaishimasu'], u('じゃあ、{現金|げんきん}でお{願|ねが}いします。', 'jaa, genkin de onegaishimasu', 'In cash, then, please.'), u('じゃあ、{現金|げんきん}で{払|はら}います。', 'jaa, genkin de haraimasu', "I'll pay in cash, then."), u('スイカでお{願|ねが}いします。', 'suika de onegaishimasu', 'With Suica, please.'), u('ペイペイでお{願|ねが}いします。', 'peipei de onegaishimasu', 'With PayPay, please.')),
        ok('suica-ok', u('スイカは{使|つか}えますか？', 'suika wa tsukaemasu ka', 'Can I use Suica?'), 'cash-ok'),
      ],
      ['Same frame, another way to pay.', 'de-onegaishimasu', 'じゃあ、{現金|げんきん}…'],
      rescue(u('{現金|げんきん}でしたら{大丈夫|だいじょうぶ}です。', 'genkin deshitara daijoubu desu', 'Cash would be fine.'), 'cash-ok'),
    ),
    partner('cash-ok', u('はい、{大丈夫|だいじょうぶ}です。ご{迷惑|めいわく}をおかけします。', 'hai, daijoubu desu. gomeiwaku wo okake shimasu', "Yes, that's fine. Sorry for the trouble."), 'no-worries'),
    learner(
      'no-worries',
      'Tell them it’s no trouble',
      [
        ...oks('fine', 'goodbye', ['daijoubu-desu'], u('いえ、{大丈夫|だいじょうぶ}です。', 'ie, daijoubu desu', "No, it's fine."), u('いえいえ、{大丈夫|だいじょうぶ}ですよ。', 'ieie, daijoubu desu yo', "Not at all, it's fine.")),
        ok('ieie', u('いえいえ。', 'ieie', 'Not at all.'), 'goodbye'),
      ],
      ['The same phrase you use to turn down a bag.', 'daijoubu-desu', 'いえ、…'],
      rescue(u('{恐|おそ}れ{入|い}ります。', 'osoreirimasu', "You're very kind."), 'goodbye'),
    ),
  ],
  twists: [
    { id: 'no-bento', briefing: 'Only drinks today, so nothing to heat. The assistant goes straight to the bag.', startTurnId: 'ask-bag' },
    { id: 'hot-snack', briefing: 'Something in the hot case by the till smells good.', startTurnId: 'next-please' },
    { id: 'card-down', briefing: 'You are about to pay by card, and there is a problem.', startTurnId: 'card-down' },
  ],
};

export default konbini;
