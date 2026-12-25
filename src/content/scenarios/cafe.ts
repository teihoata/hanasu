import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const cafe: Scenario = {
  id: 'cafe',
  briefing: 'A café in Tokyo. You want a hot latte to drink here, and maybe something sweet.',
  partner: { name: '{店員|てんいん}さん', role: 'Barista', register: 'keigo' },
  registerNote: 'Staff speak keigo. You answer in polite です and ます; casual speech would sound odd to a stranger.',
  tips: [
    'Order and pay at the counter first, then wait nearby to be called.',
    'In busy cafés people leave a bag or card to hold a seat before ordering.',
    'No tipping. ごちそうさまでした on the way out is a lovely touch.',
  ],
  introduces: [
    chunk('wo-hitotsu-kudasai', '〜を{一|ひと}つください', 'One 〜, please', 'The number goes after を, never before the thing.', [
      u('コーヒーを{一|ひと}つください。', 'koohii wo hitotsu kudasai', 'One coffee, please.'),
    ]),
    chunk('tennai-de', '{店内|てんない}で', 'For here', 'Answers 店内でお召し上がりですか. To take away is 持ち帰りで.', [
      u('{店内|てんない}でお{願|ねが}いします。', 'tennai de onegaishimasu', 'For here, please.'),
    ]),
    chunk('mo-onegaishimasu', '〜もお{願|ねが}いします', '〜 as well, please', 'も replaces を: you add to what you already asked for.', [
      u('クッキーもお{願|ねが}いします。', 'kukkii mo onegaishimasu', 'A cookie too, please.'),
    ]),
  ],
  reviews: ['onegaishimasu', 'de-onegaishimasu', 'daijoubu-desu'],
  drills: [
    listenFor('catch-here', ['tennai-de'], 'What do they want to know?', u('{店内|てんない}でお{召|め}し{上|あ}がりですか？', 'tennai de omeshiagari desu ka', 'Will you be having it here?'), ['Eat in or take away', 'Hot or iced', 'Cash or card'], 0),
    shadow('shadow-latte', ['wo-hitotsu-kudasai'], 'Order one latte.', u('ホットラテを{一|ひと}つください。', 'hotto rate wo hitotsu kudasai', 'One hot latte, please.')),
    build('build-coffee', ['wo-hitotsu-kudasai'], 'Ask for one coffee.', u('コーヒーを{一|ひと}つください。', 'koohii wo hitotsu kudasai', 'One coffee, please.'), ['コーヒー', 'を', '{一|ひと}つ', 'ください'], ['に', 'で'], 'コーヒー takes を, then how many, then ください.', [
      u('コーヒーをお{願|ねが}いします。', 'koohii wo onegaishimasu', 'A coffee, please.'),
    ]),
    build('build-here', ['tennai-de'], 'Say you will have it here.', u('{店内|てんない}でお{願|ねが}いします。', 'tennai de onegaishimasu', 'For here, please.'), ['{店内|てんない}', 'で', 'お{願|ねが}いします'], ['を', 'へ'], 'で names the place where you will do the drinking.'),
    swap('swap-tea', ['wo-hitotsu-kudasai'], 'Change your mind: two teas.', '〜を{二|ふた}つください', u('コーヒーを{一|ひと}つください。', 'koohii wo hitotsu kudasai', 'One coffee, please.'), u('{紅茶|こうちゃ}を{二|ふた}つください。', 'koucha wo futatsu kudasai', 'Two teas, please.')),
    respond('respond-hot', ['de-onegaishimasu'], 'You want it iced.', u('ホットとアイス、どちらになさいますか？', 'hotto to aisu, dochira ni nasaimasu ka', 'Hot or iced?'), u('アイスでお{願|ねが}いします。', 'aisu de onegaishimasu', 'Iced, please.'), [u('アイスで。', 'aisu de', 'Iced.')]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('いらっしゃいませ。ご{注文|ちゅうもん}をどうぞ。', 'irasshaimase. gochuumon wo douzo', 'Welcome. What can I get you?'), 'order', { simpler: u('ご{注文|ちゅうもん}は？', 'gochuumon wa', 'Your order?') }),
    learner(
      'order',
      'Order one hot latte',
      [
        ok('latte-one', u('ホットラテを{一|ひと}つください。', 'hotto rate wo hitotsu kudasai', 'One hot latte, please.'), 'ask-here', ['wo-hitotsu-kudasai']),
        ok('latte-onegai', u('ホットラテをお{願|ねが}いします。', 'hotto rate wo onegaishimasu', 'A hot latte, please.'), 'ask-here', ['onegaishimasu']),
        meh('latte-hoshii', u('ホットラテが{欲|ほ}しいです。', 'hotto rate ga hoshii desu', 'I want a hot latte.'), 'ask-here', 'Clear, but it announces a wish. To order, say what you want and ください.'),
      ],
      ['Name the drink, how many, and please.', 'wo-hitotsu-kudasai', 'ホットラテを…'],
      rescue(u('ホットラテでよろしいですか。', 'hotto rate de yoroshii desu ka', 'A hot latte, is it?'), 'ask-here'),
    ),
    partner('ask-here', u('{店内|てんない}でお{召|め}し{上|あ}がりですか？', 'tennai de omeshiagari desu ka', 'Will you be having it here?'), 'answer-here', {
      variants: [u('こちらでお{召|め}し{上|あ}がりですか、お{持|も}ち{帰|かえ}りですか？', 'kochira de omeshiagari desu ka, omochikaeri desu ka', 'For here or to take away?')],
      simpler: u('{店内|てんない}ですか？', 'tennai desu ka', 'Here?'),
    }),
    learner(
      'answer-here',
      'Say you will drink it here',
      [
        ok('here', u('{店内|てんない}でお{願|ねが}いします。', 'tennai de onegaishimasu', 'For here, please.'), 'ask-more', ['tennai-de']),
        ok('here-short', u('はい、{店内|てんない}で。', 'hai, tennai de', 'Yes, here.'), 'ask-more', ['tennai-de']),
        meh('here-koko', u('ここで{飲|の}みます。', 'koko de nomimasu', "I'll drink it here."), 'ask-more', 'Fine to understand. At a counter people simply say 店内で.'),
      ],
      ['Name the place, then the particle for where something happens.', 'tennai-de', '{店内|てんない}…'],
      rescue(u('では、{店内|てんない}でご{用意|ようい}しますね。', 'dewa, tennai de goyoui shimasu ne', "I'll make it for here, then."), 'ask-more'),
    ),
    partner('ask-more', u('ご{一緒|いっしょ}にクッキーはいかがですか？', 'goissho ni kukkii wa ikaga desu ka', 'Would you like a cookie with that?'), 'answer-more', { simpler: u('クッキーもどうですか？', 'kukkii mo dou desu ka', 'A cookie too?') }),
    learner(
      'answer-more',
      'Take the cookie too, or turn it down',
      [
        ok('cookie-yes', u('じゃあ、クッキーもお{願|ねが}いします。', 'jaa, kukkii mo onegaishimasu', 'Then a cookie too, please.'), 'total-both', ['mo-onegaishimasu']),
        ok('cookie-no', u('いえ、{大丈夫|だいじょうぶ}です。', 'ie, daijoubu desu', "No, I'm fine, thanks."), 'total', ['daijoubu-desu']),
        meh('cookie-iranai', u('いりません。', 'irimasen', "I don't need one."), 'total', 'A bit blunt for an offer. 大丈夫です turns it down kindly.'),
      ],
      ['Add to your order with “too”, or say you are fine.', 'mo-onegaishimasu', 'じゃあ、クッキー…'],
      rescue(u('また{今度|こんど}どうぞ。', 'mata kondo douzo', 'Another time, then.'), 'total'),
    ),
    partner('total-both', u('ありがとうございます。{八百円|はっぴゃくえん}です。', 'arigatou gozaimasu. happyakuen desu', 'Thank you. That is 800 yen.'), 'pay'),
    partner('total', u('かしこまりました。{五百円|ごひゃくえん}です。', 'kashikomarimashita. gohyakuen desu', 'Certainly. That is 500 yen.'), 'pay'),
    learner(
      'pay',
      'Say you will pay by card',
      [
        ok('card', u('カードでお{願|ねが}いします。', 'kaado de onegaishimasu', 'By card, please.'), 'wait', ['de-onegaishimasu']),
        ok('cash', u('{現金|げんきん}でお{願|ねが}いします。', 'genkin de onegaishimasu', 'In cash, please.'), 'wait', ['de-onegaishimasu']),
      ],
      ['How you pay, then で, then please.', 'de-onegaishimasu', 'カードで…'],
      rescue(u('こちらにどうぞ。', 'kochira ni douzo', 'Just here, please.'), 'wait'),
    ),
    partner('wait', u('あちらで{少々|しょうしょう}お{待|ま}ちください。', 'achira de shoushou omachi kudasai', 'Please wait a moment over there.'), null),
    partner('no-oat', u('すみません、オーツミルクは{切|き}らしておりまして。', 'sumimasen, ootsu miruku wa kirashite orimashite', "I'm sorry, we've run out of oat milk."), 'other-milk'),
    learner(
      'other-milk',
      'Say regular milk is fine',
      [
        ok('normal', u('じゃあ、{普通|ふつう}の{牛乳|ぎゅうにゅう}でお{願|ねが}いします。', 'jaa, futsuu no gyuunyuu de onegaishimasu', 'Regular milk then, please.'), 'ask-here', ['de-onegaishimasu']),
        ok('fine', u('{普通|ふつう}ので{大丈夫|だいじょうぶ}です。', 'futsuu no de daijoubu desu', 'The regular one is fine.'), 'ask-here', ['daijoubu-desu']),
      ],
      ['Name what you will have instead, then で.', 'de-onegaishimasu', 'じゃあ、{普通|ふつう}の…'],
      rescue(u('{牛乳|ぎゅうにゅう}でお{作|つく}りしますね。', 'gyuunyuu de otsukuri shimasu ne', "I'll make it with milk."), 'ask-here'),
    ),
  ],
  twists: [{ id: 'no-oat-milk', briefing: 'You had asked for oat milk, and they have just run out.', startTurnId: 'no-oat' }],
};

export default cafe;
