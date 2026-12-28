import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, payment, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const cafe: Scenario = {
  id: 'cafe',
  briefing: 'A café in Tokyo. You want <drink.a>, and maybe something sweet.',
  partner: { name: '{店員|てんいん}さん', role: 'Barista', register: 'keigo' },
  registerNote: 'Staff speak keigo. You answer in polite です and ます; casual speech would sound odd to a stranger.',
  tips: [
    'Order and pay at the counter first, then wait nearby to be called.',
    'In busy cafés people leave a bag or a handkerchief to hold a seat before ordering.',
    'No tipping. ごちそうさまでした on the way out is a lovely touch.',
  ],
  slots: [
    slot(
      'drink',
      v('ホットラテ', 'hotto rate', 'hot latte', { a: v('', '', 'a hot latte') }),
      v('アイスコーヒー', 'aisu koohii', 'iced coffee', { a: v('', '', 'an iced coffee') }),
      v('{抹茶|まっちゃ}ラテ', 'matcha rate', 'matcha latte', { a: v('', '', 'a matcha latte') }),
      v('カフェオレ', 'kafe ore', 'café au lait', { a: v('', '', 'a café au lait') }),
      v('ロイヤルミルクティー', 'roiyaru miruku tii', 'royal milk tea', { a: v('', '', 'a royal milk tea') }),
    ),
    slot(
      'place',
      v('{店内|てんない}', 'tennai', 'here', { say: v('', '', 'Say you will drink it here'), thanks: v('ここで{飲|の}みます', 'koko de nomimasu', "I'll drink it here") }),
      v('{持|も}ち{帰|かえ}り', 'mochikaeri', 'to take away', { say: v('', '', 'You are taking it with you. Say so'), thanks: v('{持|も}って{帰|かえ}ります', 'motte kaerimasu', "I'll take it home") }),
    ),
    slot('snack', v('クッキー', 'kukkii', 'cookie'), v('スコーン', 'sukoon', 'scone'), v('ドーナツ', 'doonatsu', 'doughnut'), v('チーズケーキ', 'chiizu keeki', 'cheesecake'), v('マフィン', 'mafin', 'muffin')),
    slot('size', v('{M|エム}サイズ', 'emu saizu', 'medium'), v('{S|エス}サイズ', 'esu saizu', 'small'), v('{L|エル}サイズ', 'eru saizu', 'large')),
    slot('price', v('{五百円|ごひゃくえん}', 'gohyaku en', '500 yen'), v('{六百五十円|ろっぴゃくごじゅうえん}', 'roppyaku gojuu en', '650 yen'), v('{四百八十円|よんひゃくはちじゅうえん}', 'yonhyaku hachijuu en', '480 yen')),
    slot('both', v('{八百円|はっぴゃくえん}', 'happyaku en', '800 yen'), v('{千百円|せんひゃくえん}', 'sen hyaku en', '1,100 yen'), v('{九百三十円|きゅうひゃくさんじゅうえん}', 'kyuuhyaku sanjuu en', '930 yen')),
    slot('number', v('{七番|ななばん}', 'nanaban', 'number seven'), v('{十二番|じゅうにばん}', 'juuniban', 'number twelve'), v('{四番|よんばん}', 'yonban', 'number four'), v('{二十一番|にじゅういちばん}', 'nijuuichiban', 'number twenty-one'), v('{九番|きゅうばん}', 'kyuuban', 'number nine')),
    slot('other', v('アイスティー', 'aisu tii', 'iced tea'), v('ほうじ{茶|ちゃ}ラテ', 'houjicha rate', 'hojicha latte'), v('ココア', 'kokoa', 'cocoa'), v('レモネード', 'remoneedo', 'lemonade')),
    payment,
    way('afterOrder', 'ask-here', 'ask-size'),
  ],
  introduces: [
    chunk('wo-hitotsu-kudasai', '〜を{一|ひと}つください', '〜 wo hitotsu kudasai', 'One 〜, please', 'The number goes after を: コーヒーを一つ, not 一つのコーヒー.', [u('コーヒーを{一|ひと}つください。', 'koohii wo hitotsu kudasai', 'One coffee, please.')]),
    chunk('tennai-de', '{店内|てんない}で', 'tennai de', 'For here', 'Answers 店内でお召し上がりですか. To take away is 持ち帰りで.', [u('{店内|てんない}でお{願|ねが}いします。', 'tennai de onegaishimasu', 'For here, please.')]),
    chunk('mo-onegaishimasu', '〜もお{願|ねが}いします', '〜 mo onegaishimasu', '〜 as well, please', 'も replaces を: you add to what you already asked for.', [u('クッキーもお{願|ねが}いします。', 'kukkii mo onegaishimasu', 'A cookie too, please.')]),
  ],
  reviews: ['onegaishimasu', 'de-onegaishimasu', 'daijoubu-desu', 'desu-ne'],
  drills: [
    listenFor('catch-here', ['tennai-de'], 'What do they want to know?', u('{店内|てんない}でお{召|め}し{上|あ}がりですか？', 'tennai de omeshiagari desu ka', 'Will you be having it here?'), ['Eat in or take away', 'Hot or iced', 'Cash or card'], 0),
    shadow('shadow-latte', ['wo-hitotsu-kudasai'], 'Order one latte.', u('ホットラテを{一|ひと}つください。', 'hotto rate wo hitotsu kudasai', 'One hot latte, please.')),
    build('build-coffee', ['wo-hitotsu-kudasai'], 'Ask for one coffee.', u('コーヒーを{一|ひと}つください。', 'koohii wo hitotsu kudasai', 'One coffee, please.'), ['コーヒー', 'を', '{一|ひと}つ', 'ください'], ['に', 'で'], 'コーヒー takes を, then how many, then ください.', [u('コーヒーをお{願|ねが}いします。', 'koohii wo onegaishimasu', 'A coffee, please.')]),
    build('build-here', ['tennai-de'], 'Say you will have it here.', u('{店内|てんない}でお{願|ねが}いします。', 'tennai de onegaishimasu', 'For here, please.'), ['{店内|てんない}', 'で', 'お{願|ねが}いします'], ['を', 'へ'], 'で names the place where you will do the drinking.'),
    swap('swap-tea', ['wo-hitotsu-kudasai'], 'Change your mind: two teas.', '〜を{二|ふた}つください', u('コーヒーを{一|ひと}つください。', 'koohii wo hitotsu kudasai', 'One coffee, please.'), u('{紅茶|こうちゃ}を{二|ふた}つください。', 'koucha wo futatsu kudasai', 'Two teas, please.')),
    respond('respond-hot', ['de-onegaishimasu'], 'You want it iced.', u('ホットとアイス、どちらになさいますか？', 'hotto to aisu, dochira ni nasaimasu ka', 'Hot or iced?'), u('アイスでお{願|ねが}いします。', 'aisu de onegaishimasu', 'Iced, please.'), [u('アイスで。', 'aisu de', 'Iced.')]),
    swap('swap-too', ['mo-onegaishimasu'], 'You have ordered a coffee. Add a sandwich.', '〜もお{願|ねが}いします', u('クッキーもお{願|ねが}いします。', 'kukkii mo onegaishimasu', 'A cookie too, please.'), u('サンドイッチもお{願|ねが}いします。', 'sandoitchi mo onegaishimasu', 'A sandwich too, please.')),
  ],
  recalls: [
    recall('one-snack', ['wo-hitotsu-kudasai'], 'At a bakery counter. Ask for one <snack>.', u('<snack>を{一|ひと}つください。', '<snack> wo hitotsu kudasai', 'One <snack>, please.'), [u('<snack>を{一|ひと}つお{願|ねが}いします。', '<snack> wo hitotsu onegaishimasu', 'One <snack>, please.')]),
    recall('one-drink', ['wo-hitotsu-kudasai'], 'A drinks stand on a hot day. Order one <other>.', u('<other>を{一|ひと}つください。', '<other> wo hitotsu kudasai', 'One <other>, please.'), [u('<other>を{一|ひと}つお{願|ねが}いします。', '<other> wo hitotsu onegaishimasu', 'One <other>, please.')]),
    recall('two-tickets', ['wo-hitotsu-kudasai'], 'A stall sells taiyaki. Get two: one for you, one for a friend.', u('たい{焼|や}きを{二|ふた}つください。', 'taiyaki wo futatsu kudasai', 'Two taiyaki, please.'), [u('たい{焼|や}きを{二|ふた}つお{願|ねが}いします。', 'taiyaki wo futatsu onegaishimasu', 'Two taiyaki, please.')]),
    recall('eat-in', ['tennai-de'], 'A burger place asks: here, or to go? You want to sit down.', u('{店内|てんない}でお{願|ねが}いします。', 'tennai de onegaishimasu', 'For here, please.'), [u('{店内|てんない}で{食|た}べます。', 'tennai de tabemasu', "I'll eat in."), u('ここで{食|た}べます。', 'koko de tabemasu', "I'll eat here.")]),
    recall('to-go', ['tennai-de'], 'Same burger place, but your train leaves in ten minutes.', u('{持|も}ち{帰|かえ}りでお{願|ねが}いします。', 'mochikaeri de onegaishimasu', 'To take away, please.'), [u('テイクアウトでお{願|ねが}いします。', 'teikuauto de onegaishimasu', 'To take away, please.'), u('{持|も}ち{帰|かえ}ります。', 'mochikaerimasu', "I'll take it away.")]),
    recall('add-snack', ['mo-onegaishimasu'], 'You have ordered a coffee. Now you spot a <snack>. Add it.', u('<snack>もお{願|ねが}いします。', '<snack> mo onegaishimasu', 'A <snack> too, please.'), [u('<snack>もください。', '<snack> mo kudasai', 'A <snack> too, please.'), u('あと、<snack>もお{願|ねが}いします。', 'ato, <snack> mo onegaishimasu', 'And a <snack> too, please.'), u('あと、<snack>をお{願|ねが}いします。', 'ato, <snack> wo onegaishimasu', 'And a <snack>, please.')]),
    recall('add-water', ['mo-onegaishimasu'], 'The waiter has your order down. You would like some water as well.', u('お{水|みず}もお{願|ねが}いします。', 'omizu mo onegaishimasu', 'Some water too, please.'), [u('お{水|みず}もください。', 'omizu mo kudasai', 'Some water too, please.'), u('あと、お{水|みず}もお{願|ねが}いします。', 'ato, omizu mo onegaishimasu', 'And some water too, please.')]),
    recall('add-bag', ['mo-onegaishimasu'], 'You are paying for a gift. Ask for a paper bag too.', u('{紙袋|かみぶくろ}もお{願|ねが}いします。', 'kamibukuro mo onegaishimasu', 'A paper bag too, please.'), [u('{紙袋|かみぶくろ}もください。', 'kamibukuro mo kudasai', 'A paper bag too, please.'), u('{袋|ふくろ}もお{願|ねが}いします。', 'fukuro mo onegaishimasu', 'A bag too, please.')]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('いらっしゃいませ。ご{注文|ちゅうもん}をどうぞ。', 'irasshaimase. gochuumon wo douzo', 'Welcome. What can I get you?'), 'order', {
      variants: [u('いらっしゃいませ。ご{注文|ちゅうもん}はお{決|き}まりですか？', 'irasshaimase. gochuumon wa okimari desu ka', 'Welcome. Have you decided?'), u('お{次|つぎ}の{方|かた}、ご{注文|ちゅうもん}をどうぞ。', 'otsugi no kata, gochuumon wo douzo', 'Next, please. What would you like?')],
      simpler: u('ご{注文|ちゅうもん}は？', 'gochuumon wa', 'Your order?'),
    }),
    learner(
      'order',
      'Order one <drink>',
      [
        ok('latte-one', u('<drink>を{一|ひと}つください。', '<drink> wo hitotsu kudasai', 'One <drink>, please.'), '<afterOrder>', ['wo-hitotsu-kudasai']),
        ok('latte-one-onegai', u('<drink>を{一|ひと}つお{願|ねが}いします。', '<drink> wo hitotsu onegaishimasu', 'One <drink>, please.'), '<afterOrder>', ['wo-hitotsu-kudasai']),
        ok('latte-onegai', u('<drink>をお{願|ねが}いします。', '<drink> wo onegaishimasu', '<Drink.a>, please.'), '<afterOrder>', ['onegaishimasu']),
        ok('latte-de', u('<drink>で。', '<drink> de', '<Drink.a>, please.'), '<afterOrder>', ['de-onegaishimasu']),
        meh('latte-hoshii', u('<drink>が{欲|ほ}しいです。', '<drink> ga hoshii desu', 'I want <drink.a>.'), '<afterOrder>', 'Clear, but it announces a wish. To order, say what you want and ください.'),
      ],
      ['Name the drink, how many, and please.', 'wo-hitotsu-kudasai', '<drink>を…'],
      rescue(u('<drink>でよろしいですか？', '<drink> de yoroshii desu ka', '<Drink.a>, is it?'), '<afterOrder>'),
    ),
    partner('ask-size', u('サイズはいかがなさいますか？', 'saizu wa ikaga nasaimasu ka', 'What size would you like?'), 'answer-size', {
      variants: [u('サイズは{S|エス}、{M|エム}、{L|エル}とございますが。', 'saizu wa esu, emu, eru to gozaimasu ga', 'We have small, medium and large.')],
      simpler: u('サイズは？', 'saizu wa', 'Size?'),
    }),
    learner(
      'answer-size',
      'Make it a <size>',
      [
        ...oks('size', 'ask-here', ['de-onegaishimasu'], u('<size>でお{願|ねが}いします。', '<size> de onegaishimasu', '<Size>, please.'), u('<size>をお{願|ねが}いします。', '<size> wo onegaishimasu', '<Size>, please.')),
      ],
      ['The sizes are the English letters, said the Japanese way.', 'de-onegaishimasu', '<size>…'],
      rescue(u('<size>でお{作|つく}りしますね。', '<size> de otsukuri shimasu ne', "I'll make it a <size>."), 'ask-here'),
    ),
    partner('ask-here', u('{店内|てんない}でお{召|め}し{上|あ}がりですか？', 'tennai de omeshiagari desu ka', 'Will you be having it here?'), 'answer-here', {
      variants: [u('こちらでお{召|め}し{上|あ}がりですか、お{持|も}ち{帰|かえ}りですか？', 'kochira de omeshiagari desu ka, omochikaeri desu ka', 'For here or to take away?'), u('{店内|てんない}でご{利用|りよう}ですか？', 'tennai de go riyou desu ka', 'Will you be staying in?')],
      simpler: u('{店内|てんない}ですか？', 'tennai desu ka', 'Here?'),
    }),
    learner(
      'answer-here',
      '<place.say>',
      [
        ok('here', u('<place>でお{願|ねが}いします。', '<place> de onegaishimasu', '<Place>, please.'), 'ask-more', ['tennai-de']),
        ok('here-desu', u('<place>です。', '<place> desu', "It's <place>."), 'ask-more', ['tennai-de']),
        meh('here-koko', u('<place.thanks>。', '<place.thanks>', '<place.thanks>.'), 'ask-more', 'Fine to understand. At a counter people simply say <place:jp>で.'),
      ],
      ['One word for where, then で.', 'tennai-de', '<place>で…'],
      rescue(u('<place>ですね。', '<place> desu ne', '<Place>, then.'), 'ask-more'),
    ),
    partner('ask-more', u('ご{一緒|いっしょ}に<snack>はいかがですか？', 'goissho ni <snack> wa ikaga desu ka', 'Would you like a <snack> with that?'), 'answer-more', { simpler: u('<snack>もどうですか？', '<snack> mo dou desu ka', 'A <snack> too?') }),
    learner(
      'answer-more',
      'They suggest something to go with it. Take it too, or turn it down',
      [
        ...oks('cookie-yes', 'total-both', ['mo-onegaishimasu'], u('じゃあ、<snack>もお{願|ねが}いします。', 'jaa, <snack> mo onegaishimasu', 'Then a <snack> too, please.'), u('じゃあ、それもお{願|ねが}いします。', 'jaa, sore mo onegaishimasu', 'That too, then, please.'), u('<snack>もください。', '<snack> mo kudasai', 'A <snack> too, please.')),
        ok('cookie-hai', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'total-both', ['onegaishimasu']),
        ...oks('cookie-no', 'total', ['daijoubu-desu'], u('いえ、{大丈夫|だいじょうぶ}です。', 'ie, daijoubu desu', "No, I'm fine, thanks."), u('{今日|きょう}は{大丈夫|だいじょうぶ}です。', 'kyou wa daijoubu desu', "I'm fine today, thanks.")),
        meh('cookie-iranai', u('いりません。', 'irimasen', "I don't need one."), 'total', 'A bit blunt for an offer. 大丈夫です turns it down kindly.'),
      ],
      ['Add to your order with “too”, or say you are fine.', 'mo-onegaishimasu', 'じゃあ、<snack>…'],
      rescue(u('ご{注文|ちゅうもん}は{以上|いじょう}ですね。', 'gochuumon wa ijou desu ne', 'That will be all, then.'), 'total'),
    ),
    partner('total-both', u('ありがとうございます。お{会計|かいけい}、<both>です。', 'arigatou gozaimasu. okaikei, <both> desu', 'Thank you. That comes to <both>.'), 'pay'),
    partner('total', u('かしこまりました。お{会計|かいけい}、<price>です。', 'kashikomarimashita. okaikei, <price> desu', 'Certainly. That comes to <price>.'), 'pay'),
    learner(
      'pay',
      'Say you will pay <pay>',
      [
        ...oks('card', 'wait', ['de-onegaishimasu'], u('<pay>でお{願|ねが}いします。', '<pay> de onegaishimasu', '<Pay>, please.'), u('<pay>で{払|はら}います。', '<pay> de haraimasu', "I'll pay <pay>.")),
      ],
      ['How you pay, then で, then please.', 'de-onegaishimasu', '<pay>で…'],
      rescue(u('こちらにどうぞ。', 'kochira ni douzo', 'Just here, please.'), 'wait'),
    ),
    partner('wait', u('ありがとうございます。<number>の{番号札|ばんごうふだ}でお{待|ま}ちください。', 'arigatou gozaimasu. <number> no bangoufuda de omachi kudasai', 'Thank you. Please wait with ticket <number>.'), 'check-number', { simpler: u('<number>です。', '<number> desu', '<Number>.') }),
    learner(
      'check-number',
      'Check the number you are waiting for',
      [
        ...oks('number', 'called', ['desu-ne'], u('<number>ですね。', '<number> desu ne', '<Number>, right?'), u('<number>ですね。わかりました。', '<number> desu ne. wakarimashita', '<Number>, right? Got it.'), u('はい、<number>ですね。ありがとうございます。', 'hai, <number> desu ne. arigatou gozaimasu', '<Number>, right? Thank you.')),
      ],
      ['Say the number back, with ですね. もう一度 gets you another listen.', 'desu-ne', '<number>…'],
      rescue(u('<number>ですよ。', '<number> desu yo', "It's <number>."), 'called'),
      { keys: ['<number>'] },
    ),
    partner('called', u('はい。{少々|しょうしょう}お{待|ま}ちください。', 'hai. shoushou omachi kudasai', "That's it. Just a moment, please."), null),

    partner('no-oat', u('すみません、オーツミルクは{切|き}らしておりまして。', 'sumimasen, ootsu miruku wa kirashite orimashite', "I'm sorry, we've run out of oat milk."), 'other-milk', { simpler: u('オーツミルクは、ないんです。', 'ootsu miruku wa, nai ndesu', "There's no oat milk.") }),
    learner(
      'other-milk',
      'Say regular milk is fine',
      [
        ...oks('normal', 'ask-here', ['de-onegaishimasu'], u('じゃあ、{普通|ふつう}の{牛乳|ぎゅうにゅう}でお{願|ねが}いします。', 'jaa, futsuu no gyuunyuu de onegaishimasu', 'Regular milk then, please.'), u('じゃあ、{普通|ふつう}のミルクでお{願|ねが}いします。', 'jaa, futsuu no miruku de onegaishimasu', 'Regular milk then, please.'), u('{普通|ふつう}のでお{願|ねが}いします。', 'futsuu no de onegaishimasu', 'The regular one, please.')),
        ...oks('fine', 'ask-here', ['daijoubu-desu'], u('{普通|ふつう}ので{大丈夫|だいじょうぶ}です。', 'futsuu no de daijoubu desu', 'The regular one is fine.'), u('{普通|ふつう}の{牛乳|ぎゅうにゅう}で{大丈夫|だいじょうぶ}です。', 'futsuu no gyuunyuu de daijoubu desu', 'Regular milk is fine.')),
        ok('soy', u('じゃあ、{豆乳|とうにゅう}でお{願|ねが}いします。', 'jaa, tounyuu de onegaishimasu', 'Soy milk then, please.'), 'ask-here', ['de-onegaishimasu']),
      ],
      ['Name what you will have instead, then で.', 'de-onegaishimasu', 'じゃあ、{普通|ふつう}の…'],
      rescue(u('{牛乳|ぎゅうにゅう}でお{作|つく}りしますね。', 'gyuunyuu de otsukuri shimasu ne', "I'll make it with milk."), 'ask-here'),
    ),

    partner('sold-out', u('{申|もう}し{訳|わけ}ございません。<drink>は{売|う}り{切|き}れでして。<other>でしたらございます。', 'moushiwake gozaimasen. <drink> wa urikire deshite. <other> deshitara gozaimasu', "I'm so sorry, the <drink> is sold out. We do have <other>."), 'instead', { simpler: u('<other>はあります。', '<other> wa arimasu', 'We have <other>.') }),
    learner(
      'instead',
      'Take the thing they do have',
      [
        ...oks('other', 'ask-here', ['de-onegaishimasu'], u('じゃあ、<other>でお{願|ねが}いします。', 'jaa, <other> de onegaishimasu', 'The <other>, then, please.'), u('じゃあ、<other>をお{願|ねが}いします。', 'jaa, <other> wo onegaishimasu', 'The <other>, then, please.')),
        ok('other-one', u('じゃあ、<other>を{一|ひと}つください。', 'jaa, <other> wo hitotsu kudasai', 'One <other>, then, please.'), 'ask-here', ['wo-hitotsu-kudasai']),
        ok('that', u('じゃあ、それでお{願|ねが}いします。', 'jaa, sore de onegaishimasu', 'That, then, please.'), 'ask-here', ['de-onegaishimasu']),
      ],
      ['They named a drink after “sold out”. それで works if you trust them.', 'de-onegaishimasu', 'じゃあ、<other>…'],
      rescue(u('<other>でよろしいですか？', '<other> de yoroshii desu ka', '<Other>, is that all right?'), 'ask-here'),
      { keys: ['<other>'] },
    ),

    partner('wrong-drink', u('お{待|ま}たせいたしました。<other>でございます。', 'omatase itashimashita. <other> de gozaimasu', 'Sorry to keep you. Here is your <other>.'), 'not-mine', { simpler: u('<other>です。', '<other> desu', 'Your <other>.') }),
    learner(
      'not-mine',
      'That isn’t yours. You ordered <drink.a>',
      [
        ...oks('ordered', 'remake', [], u('すみません、<drink>を{頼|たの}んだんですが。', 'sumimasen, <drink> wo tanonda ndesu ga', 'Excuse me, I ordered <drink.a>…'), u('すみません、<drink>を{注文|ちゅうもん}したんですが。', 'sumimasen, <drink> wo chuumon shita ndesu ga', 'Excuse me, I ordered <drink.a>…'), u('すみません、<drink>なんですが。', 'sumimasen, <drink> nan desu ga', 'Excuse me, mine is <drink.a>…')),
        meh('not-this', u('これは{違|ちが}います。', 'kore wa chigaimasu', 'This is wrong.'), 'remake', 'True, but blunt. 頼んだんですが leaves them room to put it right.'),
        meh('ordered-plain', u('<drink>を{注文|ちゅうもん}しました。', '<drink> wo chuumon shimashita', 'I ordered <drink.a>.'), 'remake', 'Clear. んですが at the end makes it a gentle nudge, not a complaint.'),
      ],
      ['Say what you ordered, and let the sentence trail off with が.', null, 'すみません、<drink>を…'],
      rescue(u('ご{注文|ちゅうもん}は<drink>でしたか？', 'gochuumon wa <drink> deshita ka', 'Was your order <drink.a>?'), 'remake'),
    ),
    partner('remake', u('{大変|たいへん}{失礼|しつれい}いたしました。すぐにお{作|つく}りします。', 'taihen shitsurei itashimashita. sugu ni otsukuri shimasu', "I'm terribly sorry. I'll make it right away."), 'kind'),
    learner(
      'kind',
      'Be nice about it',
      [
        ...oks('thanks', 'made', ['onegaishimasu'], u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('すみません、お{願|ねが}いします。', 'sumimasen, onegaishimasu', 'Sorry, thank you.')),
        ...oks('no-problem', 'made', ['daijoubu-desu'], u('{大丈夫|だいじょうぶ}ですよ。', 'daijoubu desu yo', "It's fine."), u('いえいえ、{大丈夫|だいじょうぶ}です。', 'ieie, daijoubu desu', "Not at all, it's fine.")),
        ok('arigatou', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'made'),
      ],
      ['“It’s fine”, or simply “yes, please”.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}…'],
      rescue(u('{少々|しょうしょう}お{待|ま}ちください。', 'shoushou omachi kudasai', 'Just a moment, please.'), 'made'),
    ),
    partner('made', u('お{待|ま}たせいたしました、<drink>です。ごゆっくりどうぞ。', 'omatase itashimashita, <drink> desu. goyukkuri douzo', 'Here you are, <drink.a>. Take your time.'), null),
  ],
  twists: [
    { id: 'no-oat-milk', briefing: 'You had asked for oat milk, and they have just run out.', startTurnId: 'no-oat' },
    { id: 'sold-out', briefing: 'You ordered <drink.a>, but there is a problem.', startTurnId: 'sold-out' },
    { id: 'wrong-drink', briefing: 'You ordered and waited. Your drink arrives, or does it?', startTurnId: 'wrong-drink' },
  ],
};

export default cafe;
