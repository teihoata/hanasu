import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const homeVisit: Scenario = {
  id: 'home-visit',
  briefing: 'You’re invited to dinner at your friend’s family home, with <gift> for them. The door opens, and it’s your friend’s mother.',
  partner: { name: '{友達|ともだち}のお{母|かあ}さん', role: 'Your friend’s mother', register: 'polite' },
  registerNote: 'She is warm and polite. です and ます are right for a friend’s parents, even if your friend and you talk like friends.',
  tips: [
    'Shoes off at the step, toes to the door. Take the slippers you’re given.',
    'Bring something small, best of all something to eat. Hand it over once you’re inside.',
    'ごちそうさまでした closes the meal, and is worth saying again at the door.',
  ],
  slots: [
    slot('gift', v('お{菓子|かし}', 'okashi', 'some sweets', { from: v('{私|わたし}の{国|くに}のお{菓子|かし}', 'watashi no kuni no okashi', 'sweets from my country') }), v('ワイン', 'wain', 'a bottle of wine', { from: v('{私|わたし}の{国|くに}のワイン', 'watashi no kuni no wain', 'wine from my country') }), v('チョコレート', 'chokoreeto', 'some chocolate', { from: v('{私|わたし}の{国|くに}のチョコレート', 'watashi no kuni no chokoreeto', 'chocolate from my country') })),
    slot('drink', v('{麦茶|むぎちゃ}', 'mugicha', 'barley tea'), v('コーヒー', 'koohii', 'coffee'), v('{紅茶|こうちゃ}', 'koucha', 'black tea'), v('ジュース', 'juusu', 'juice')),
    slot('dish', v('{肉|にく}じゃが', 'nikujaga', 'meat and potato stew'), v('{唐揚|からあ}げ', 'karaage', 'fried chicken'), v('{天|てん}ぷら', 'tenpura', 'tempura')),
    slot('food', v('{納豆|なっとう}', 'nattou', 'fermented soybeans'), v('お{刺身|さしみ}', 'osashimi', 'raw fish'), v('{梅干|うめぼ}し', 'umeboshi', 'pickled plums')),
    slot('toilet', v('{廊下|ろうか}の{奥|おく}', 'rouka no oku', 'at the end of the hall'), v('{階段|かいだん}の{隣|となり}', 'kaidan no tonari', 'next to the stairs'), v('{玄関|げんかん}の{右|みぎ}', 'genkan no migi', 'to the right of the front door')),
    slot('lift', v('{駅|えき}', 'eki', 'the station'), v('バス{停|てい}', 'basutei', 'the bus stop'), v('ホテル', 'hoteru', 'your hotel')),
    way('afterTaste', 'more', 'late'),
  ],
  introduces: [
    chunk('ojama-shimasu', 'お{邪魔|じゃま}します', 'ojama shimasu', 'Thank you for having me', 'Said as you step in: “I’ll be in your way”. On the way out it becomes お邪魔しました.', [u('お{邪魔|じゃま}します。', 'ojama shimasu', 'Thank you for having me.')]),
    chunk('yokattara-douzo', 'よかったら、どうぞ', 'yokattara, douzo', "Please, if you'd like", 'Offers anything without pushing it: a gift, a seat, a sweet.', [u('これ、よかったら、どうぞ。', 'kore, yokattara, douzo', "This is for you, if you'd like it.")]),
    chunk('gochisousama', 'ごちそうさまでした', 'gochisousama deshita', 'Thank you for the meal', 'The other half of いただきます. Works in restaurants too, on your way out.', [u('ごちそうさまでした。', 'gochisousama deshita', 'Thank you for the meal.')]),
    chunk('sorosoro', 'そろそろ〜', 'sorosoro 〜', "It's about time to 〜", 'Softens leaving: そろそろ失礼します. Nobody has to look at the clock.', [u('そろそろ{失礼|しつれい}します。', 'sorosoro shitsurei shimasu', 'I should be going.')]),
  ],
  reviews: ['itadakimasu', 'temo-ii-desu-ka', 'daijoubu-desu', 'onegaishimasu', 'de-onegaishimasu', 'desu-ne'],
  drills: [
    listenFor('catch-in', ['ojama-shimasu'], 'What are you being told?', u('どうぞ、{上|あ}がってください。', 'douzo, agatte kudasai', 'Please, come in.'), ['To come in', 'To wait outside', 'To go upstairs'], 0),
    shadow('shadow-in', ['ojama-shimasu'], 'You step inside.', u('お{邪魔|じゃま}します。', 'ojama shimasu', 'Thank you for having me.')),
    build('build-leave', ['sorosoro'], 'It’s getting late. Say you should be going.', u('そろそろ{失礼|しつれい}します。', 'sorosoro shitsurei shimasu', 'I should be going.'), ['そろそろ', '{失礼|しつれい}', 'します'], ['お{先|さき}に', 'ください'], 'そろそろ goes first and softens what follows. お先に is for when others stay on, at work.'),
    build('build-gift', ['yokattara-douzo'], 'You’ve brought a small present. Offer it.', u('これ、よかったら、どうぞ。', 'kore, yokattara, douzo', "This is for you, if you'd like it."), ['これ', 'よかったら', 'どうぞ'], ['が', 'ください'], 'No particle after これ: you are holding it out. よかったら is “if it’s good (for you)”.'),
    swap('swap-home', ['sorosoro'], 'Now say it’s about time you went home.', 'そろそろ〜', u('そろそろ{失礼|しつれい}します。', 'sorosoro shitsurei shimasu', 'I should be going.'), u('そろそろ{帰|かえ}ります。', 'sorosoro kaerimasu', "It's about time I went home.")),
    respond('respond-meal', ['gochisousama'], 'You’ve finished your meal, and she asks if you’ve had enough.', u('もう、おなかいっぱいですか？', 'mou, onaka ippai desu ka', 'Are you full?'), u('はい。ごちそうさまでした。', 'hai. gochisousama deshita', 'Yes. Thank you for the meal.'), [u('ごちそうさまでした。', 'gochisousama deshita', 'Thank you for the meal.'), u('はい、おなかいっぱいです。ごちそうさまでした。', 'hai, onaka ippai desu. gochisousama deshita', "Yes, I'm full. Thank you for the meal.")]),
    shadow('shadow-offer', ['yokattara-douzo'], 'Hold out a bag of sweets.', u('よかったら、どうぞ。', 'yokattara, douzo', "Please, if you'd like.")),
  ],
  recalls: [
    recall('in-friend', ['ojama-shimasu'], 'A friend opens the door of their flat and waves you in.', u('お{邪魔|じゃま}します。', 'ojama shimasu', 'Thank you for having me.')),
    recall('out-friend', ['ojama-shimasu'], 'You’ve put your shoes back on and you’re at the door. The same phrase, now that it’s over.', u('お{邪魔|じゃま}しました。', 'ojama shimashita', 'Thank you for having me.'), [u('ありがとうございました。お{邪魔|じゃま}しました。', 'arigatou gozaimashita. ojama shimashita', 'Thank you very much for having me.')]),
    recall('please-seat', ['yokattara-douzo'], 'An older person is standing on the train. Stand up and offer your seat.', u('よかったら、どうぞ。', 'yokattara, douzo', "Please, if you'd like."), [u('どうぞ。', 'douzo', 'Please.'), u('よかったら、{座|すわ}ってください。', 'yokattara, suwatte kudasai', "Please sit down, if you'd like.")]),
    recall('please-snack', ['yokattara-douzo'], 'You’re back from a trip with sweets for the office. Offer them to the person beside you.', u('これ、よかったら、どうぞ。', 'kore, yokattara, douzo', "Have one of these, if you'd like."), [u('よかったら、どうぞ。', 'yokattara, douzo', "Please, if you'd like."), u('お{土産|みやげ}です。よかったら、どうぞ。', 'omiyage desu. yokattara, douzo', "I brought these back. Please, if you'd like.")]),
    recall('meal-counter', ['gochisousama'], 'You’ve finished your noodles and get up from the counter. The cook looks up.', u('ごちそうさまでした。', 'gochisousama deshita', 'Thank you for the meal.'), [u('ごちそうさまです。', 'gochisousama desu', 'Thank you for the meal.'), u('{美味|おい}しかったです。ごちそうさまでした。', 'oishikatta desu. gochisousama deshita', 'That was delicious. Thank you.')]),
    recall('meal-treated', ['gochisousama'], 'Your colleague has paid for lunch. Outside the door, thank them for it.', u('ごちそうさまでした。', 'gochisousama deshita', 'Thank you for lunch.'), [u('ありがとうございます。ごちそうさまでした。', 'arigatou gozaimasu. gochisousama deshita', 'Thank you. That was very kind.'), u('ごちそうさまです。', 'gochisousama desu', 'Thank you for lunch.')]),
    recall('time-leave', ['sorosoro'], 'You’ve been at a friend’s for hours, and they yawn. Say you should be going.', u('そろそろ{失礼|しつれい}します。', 'sorosoro shitsurei shimasu', 'I should be going.'), [u('じゃあ、そろそろ{失礼|しつれい}します。', 'jaa, sorosoro shitsurei shimasu', 'Well, I should be going.'), u('そろそろ{帰|かえ}ります。', 'sorosoro kaerimasu', "It's about time I went home."), u('そろそろ{帰|かえ}らないと。', 'sorosoro kaeranai to', "I'd better be getting home.")]),
    recall('time-go', ['sorosoro'], 'The film starts in fifteen minutes and your friends are still chatting. Get them moving.', u('そろそろ{行|い}きましょう。', 'sorosoro ikimashou', "It's about time we went."), [u('そろそろ{行|い}きましょうか。', 'sorosoro ikimashou ka', 'Shall we be going?'), u('そろそろ{行|い}きませんか？', 'sorosoro ikimasen ka', 'Shall we get going?')]),
  ],
  startTurnId: 'come-in',
  turns: [
    partner('come-in', u('いらっしゃい！ どうぞ、{上|あ}がってください。', 'irasshai! douzo, agatte kudasai', 'Welcome! Please, come in.'), 'step-in', { variants: [u('いらっしゃい。よく{来|き}てくれましたね。どうぞ、どうぞ。', 'irasshai. yoku kite kuremashita ne. douzo, douzo', 'Welcome. How nice of you to come. Please, come in.')], simpler: u('どうぞ、{入|はい}ってください。', 'douzo, haitte kudasai', 'Please, come in.') }),
    learner(
      'step-in',
      'You step up into the house. There’s a phrase for this moment',
      [
        ...oks('in', 'slippers', ['ojama-shimasu'], u('お{邪魔|じゃま}します。', 'ojama shimasu', 'Thank you for having me.'), u('こんにちは。お{邪魔|じゃま}します。', 'konnichiwa. ojama shimasu', 'Hello. Thank you for having me.'), u('はじめまして。お{邪魔|じゃま}します。', 'hajimemashite. ojama shimasu', 'Pleased to meet you. Thank you for having me.')),
        ok('shitsurei', u('{失礼|しつれい}します。', 'shitsurei shimasu', 'Excuse me.'), 'slippers'),
      ],
      ['“I’ll be in your way.”', 'ojama-shimasu', 'お{邪魔|じゃま}…'],
      rescue(u('{遠慮|えんりょ}しないで、どうぞ。', 'enryo shinaide, douzo', "Don't be shy, come in."), 'slippers'),
    ),
    partner('slippers', u('スリッパをどうぞ。{今日|きょう}はゆっくりしていってくださいね。', 'surippa wo douzo. kyou wa yukkuri shite itte kudasai ne', 'Here are some slippers. Do make yourself at home today.'), 'give-gift', { simpler: u('スリッパをどうぞ。', 'surippa wo douzo', 'Here are some slippers.') }),
    learner(
      'give-gift',
      'You’re inside. Now hand over <gift>',
      [
        ...oks('gift', 'thanks-gift', ['yokattara-douzo'], u('これ、よかったら、どうぞ。', 'kore, yokattara, douzo', "This is for you, if you'd like it."), u('よかったら、どうぞ。', 'yokattara, douzo', "Please, if you'd like."), u('これ、<gift.from>です。よかったら、どうぞ。', 'kore, <gift.from> desu. yokattara, douzo', 'This is <gift.from>. Please have it.')),
        ...oks('gift-plain', 'thanks-gift', [], u('これ、どうぞ。', 'kore, douzo', 'This is for you.'), u('<gift>です。どうぞ。', '<gift> desu. douzo', "It's <gift>. For you.")),
        meh('present', u('これはプレゼントです。', 'kore wa purezento desu', 'This is a present.'), 'thanks-gift', 'A little formal for a small gift. よかったら、どうぞ keeps it light.'),
      ],
      ['Hold it out: “this… if you’d like…”', 'yokattara-douzo', 'これ、よかったら…'],
      rescue(u('あら、それは？', 'ara, sore wa', "Oh, what's that?"), 'thanks-gift'),
    ),
    partner('thanks-gift', u('まあ、ありがとうございます。{座|すわ}って、{座|すわ}って。<drink>がありますけど、{飲|の}みますか？', 'maa, arigatou gozaimasu. suwatte, suwatte. <drink> ga arimasu kedo, nomimasu ka', "Oh my, thank you. Sit down, sit down. I have <drink>. Would you like some?"), 'accept-drink', { simpler: u('<drink>、{飲|の}みますか？', '<drink>, nomimasu ka', 'Would you like <drink>?') }),
    learner(
      'accept-drink',
      'She offers you something to drink. Accept, and say what',
      [
        ok('drink', u('はい、<drink>をお{願|ねが}いします。', 'hai, <drink> wo onegaishimasu', 'Yes, <drink>, please.'), 'dinner', ['onegaishimasu']),
        ...oks('drink-alt', 'dinner', [], u('じゃあ、<drink>をいただきます。', 'jaa, <drink> wo itadakimasu', "I'd love some <drink>, then."), u('はい、<drink>をいただきます。', 'hai, <drink> wo itadakimasu', "Yes, I'd love some <drink>."), u('<drink>、{好|す}きです。ありがとうございます。', '<drink>, suki desu. arigatou gozaimasu', 'I like <drink>. Thank you.')),
      ],
      ['Say the drink back, を, and please.', 'onegaishimasu', 'はい、<drink>…'],
      rescue(u('<drink>、{持|も}ってきますね。', '<drink>, motte kimasu ne', "I'll bring some <drink>."), 'dinner'),
      { keys: ['<drink>'] },
    ),
    partner('dinner', u('はい、どうぞ。…お{待|ま}たせしました、ご{飯|はん}ですよ。{今日|きょう}は<dish>です。', 'hai, douzo. omatase shimashita, gohan desu yo. kyou wa <dish> desu', "Here you are. … Here we are, dinner's ready. Today it's <dish>."), 'before-eating', { simpler: u('<dish>です。どうぞ。', '<dish> desu. douzo', "It's <dish>. Please, eat.") }),
    learner(
      'before-eating',
      'Everyone has sat down and picked up their chopsticks',
      [
        ...oks('eat', 'taste', ['itadakimasu'], u('いただきます。', 'itadakimasu', 'Thank you for the food.'), u('{美味|おい}しそうですね。いただきます。', 'oishisou desu ne. itadakimasu', 'It looks delicious. Thank you.'), u('わあ、{美味|おい}しそう。いただきます。', 'waa, oishisou. itadakimasu', 'Oh, it looks delicious. Thank you.')),
      ],
      ['What everyone says before the first bite.', 'itadakimasu', 'いただ…'],
      rescue(u('じゃあ、いただきましょう。', 'jaa, itadakimashou', "Let's eat, then."), 'taste'),
    ),
    partner('taste', u('お{口|くち}に{合|あ}いますか？', 'okuchi ni aimasu ka', 'Is it to your taste?'), 'say-tasty', { variants: [u('どうですか？ お{口|くち}に{合|あ}うといいんですけど。', 'dou desu ka? okuchi ni au to ii ndesu kedo', 'How is it? I hope you like it.')], simpler: u('{美味|おい}しいですか？', 'oishii desu ka', 'Is it good?') }),
    learner(
      'say-tasty',
      'It’s wonderful. Tell her',
      [
        ...oks('tasty', '<afterTaste>', [], u('はい、とても{美味|おい}しいです。', 'hai, totemo oishii desu', "Yes, it's delicious."), u('とても{美味|おい}しいです。', 'totemo oishii desu', "It's delicious."), u('すごく{美味|おい}しいです。', 'sugoku oishii desu', "It's really delicious."), u('はい、{美味|おい}しいです。', 'hai, oishii desu', "Yes, it's good.")),
      ],
      ['お口に合う is “suits your mouth”. Delicious is 美味しい.', null, 'はい、とても…'],
      rescue(u('よかった。たくさん{作|つく}りましたから。', 'yokatta. takusan tsukurimashita kara', "I'm glad. I made plenty."), '<afterTaste>'),
    ),
    partner('more', u('おかわり、いかがですか？', 'okawari, ikaga desu ka', 'Would you like some more?'), 'answer-more', { simpler: u('もっと{食|た}べますか？', 'motto tabemasu ka', 'Will you have some more?') }),
    learner(
      'answer-more',
      'She’s offering seconds. Have some, or say you’re full',
      [
        ...oks('more', 'late', ['onegaishimasu'], u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('じゃあ、{少|すこ}しお{願|ねが}いします。', 'jaa, sukoshi onegaishimasu', 'Just a little, then, please.')),
        ok('more-itadaku', u('はい、いただきます。', 'hai, itadakimasu', "Yes, I'd love some."), 'late', ['itadakimasu']),
        ...oks('full', 'late', [], u('もうおなかいっぱいです。', 'mou onaka ippai desu', "I'm full."), u('ありがとうございます。もうおなかいっぱいです。', 'arigatou gozaimasu. mou onaka ippai desu', "Thank you. I'm full.")),
        ok('fine', u('もう{大丈夫|だいじょうぶ}です。ありがとうございます。', 'mou daijoubu desu. arigatou gozaimasu', "I'm fine, thank you."), 'late', ['daijoubu-desu']),
      ],
      ['おかわり is a second helping. Full is おなかいっぱい.', 'onegaishimasu', 'はい、…'],
      rescue(u('{遠慮|えんりょ}しないでくださいね。', 'enryo shinaide kudasai ne', "Please don't hold back."), 'late'),
    ),
    partner('late', u('…あら、もう{九時|くじ}ですね。{早|はや}いですねえ。', 'ara, mou kuji desu ne. hayai desu nee', "… Oh, it's nine already. How time flies."), 'time-to-go', { simpler: u('もう{九時|くじ}ですね。', 'mou kuji desu ne', "It's nine already.") }),
    learner(
      'time-to-go',
      'That’s your cue. Say you should be going',
      [
        ...oks('go', 'come-again', ['sorosoro'], u('そろそろ{失礼|しつれい}します。', 'sorosoro shitsurei shimasu', 'I should be going.'), u('じゃあ、そろそろ{失礼|しつれい}します。', 'jaa, sorosoro shitsurei shimasu', 'Well, I should be going.'), u('そうですね。そろそろ{失礼|しつれい}します。', 'sou desu ne. sorosoro shitsurei shimasu', "So it is. I should be going."), u('そろそろ{帰|かえ}ります。', 'sorosoro kaerimasu', "It's about time I went home.")),
        meh('go-home', u('{帰|かえ}ります。', 'kaerimasu', "I'm going home."), 'come-again', 'A bit sudden. そろそろ in front softens it.'),
      ],
      ['“It’s about time”, then “excuse me”.', 'sorosoro', 'そろそろ…'],
      rescue(u('{電車|でんしゃ}は{大丈夫|だいじょうぶ}ですか？', 'densha wa daijoubu desu ka', 'Will you be all right for your train?'), 'come-again'),
    ),
    partner('come-again', u('そうですか。また{来|き}てくださいね。', 'sou desu ka. mata kite kudasai ne', 'I see. Do come again.'), 'thank-meal'),
    learner(
      'thank-meal',
      'At the door. Thank her for the meal',
      [
        ...oks('meal', 'bye', ['gochisousama'], u('はい。ごちそうさまでした。', 'hai. gochisousama deshita', 'I will. Thank you for the meal.'), u('ごちそうさまでした。', 'gochisousama deshita', 'Thank you for the meal.'), u('{今日|きょう}はごちそうさまでした。', 'kyou wa gochisousama deshita', 'Thank you for the meal today.'), u('とても{美味|おい}しかったです。ごちそうさまでした。', 'totemo oishikatta desu. gochisousama deshita', 'It was delicious. Thank you for the meal.')),
        ok('ojama', u('ありがとうございました。お{邪魔|じゃま}しました。', 'arigatou gozaimashita. ojama shimashita', 'Thank you very much for having me.'), 'bye', ['ojama-shimasu']),
      ],
      ['The other half of いただきます.', 'gochisousama', 'ごちそう…'],
      rescue(u('{楽|たの}しかったですよ。', 'tanoshikatta desu yo', 'It was fun having you.'), 'bye'),
    ),
    partner('bye', u('いえいえ。{気|き}をつけて{帰|かえ}ってくださいね。', 'ieie. ki wo tsukete kaette kudasai ne', 'Not at all. Take care getting home.'), null),

    partner('make-yourself-at-home', u('ゆっくりしていってくださいね。{何|なに}かいりますか？', 'yukkuri shite itte kudasai ne. nanika irimasu ka', 'Make yourself at home. Do you need anything?'), 'ask-toilet', { simpler: u('{何|なに}かいりますか？', 'nanika irimasu ka', 'Do you need anything?') }),
    learner(
      'ask-toilet',
      'You need the toilet. In someone’s home, you ask to borrow it',
      [
        ...oks('borrow', 'toilet-is', ['temo-ii-desu-ka'], u('トイレを{借|か}りてもいいですか？', 'toire wo karite mo ii desu ka', 'May I use your toilet?'), u('すみません、トイレを{借|か}りてもいいですか？', 'sumimasen, toire wo karite mo ii desu ka', 'Excuse me, may I use your toilet?'), u('お{手洗|てあら}いを{借|か}りてもいいですか？', 'otearai wo karite mo ii desu ka', 'May I use your bathroom?')),
        ...oks('where', 'toilet-is', [], u('すみません、トイレはどこですか？', 'sumimasen, toire wa doko desu ka', 'Excuse me, where is the toilet?'), u('お{手洗|てあら}いはどこですか？', 'otearai wa doko desu ka', 'Where is the bathroom?')),
      ],
      ['借りる is borrow. Then “may I?”', 'temo-ii-desu-ka', 'すみません、トイレ…'],
      rescue(u('お{手洗|てあら}いですか？', 'otearai desu ka', 'The bathroom?'), 'toilet-is'),
    ),
    partner('toilet-is', u('どうぞ、どうぞ。<toilet>です。', 'douzo, douzo. <toilet> desu', "Of course. It's <toilet>."), 'check-toilet', { simpler: u('<toilet>です。', '<toilet> desu', "It's <toilet>.") }),
    learner(
      'check-toilet',
      'Check where, before you open the wrong door',
      [
        ...oks('toilet', 'theres-light', ['desu-ne'], u('<toilet>ですね。ありがとうございます。', '<toilet> desu ne. arigatou gozaimasu', '<Toilet>, right? Thank you.'), u('<toilet>ですね。', '<toilet> desu ne', '<Toilet>, right?')),
      ],
      ['Say the place back with ですね.', 'desu-ne', '<toilet>…'],
      rescue(u('<toilet>ですよ。{電気|でんき}は{右|みぎ}です。', '<toilet> desu yo. denki wa migi desu', "It's <toilet>. The light is on the right."), 'theres-light'),
      { keys: ['<toilet>'] },
    ),
    partner('theres-light', u('ええ。…お{帰|かえ}りなさい。もうすぐご{飯|はん}ですからね。', 'ee. okaerinasai. mou sugu gohan desu kara ne', "Yes. … There you are. Dinner's nearly ready."), 'smells-good'),
    learner(
      'smells-good',
      'Something smells delicious. Say so, or offer to help',
      [
        ...oks('smell', 'nearly-there', [], u('いい{匂|にお}いですね。', 'ii nioi desu ne', 'It smells good.'), u('{美味|おい}しそうですね。', 'oishisou desu ne', 'It looks delicious.'), u('わあ、いい{匂|にお}い。', 'waa, ii nioi', 'Oh, that smells good.'), u('{楽|たの}しみです。', 'tanoshimi desu', "I'm looking forward to it."), u('{手伝|てつだ}いましょうか？', 'tetsudaimashou ka', 'Shall I help?'), u('{何|なに}か{手伝|てつだ}いましょうか？', 'nanika tetsudaimashou ka', 'Shall I help with something?')),
      ],
      ['A smell is 匂い. “Good smell, isn’t it.”', null, 'いい{匂|にお}い…'],
      rescue(u('{座|すわ}っていてくださいね。', 'suwatte ite kudasai ne', 'Do stay sitting down.'), 'nearly-there'),
    ),
    partner('nearly-there', u('ふふ、ありがとう。{座|すわ}って{待|ま}っていてくださいね。', 'fufu, arigatou. suwatte matte ite kudasai ne', 'Ha, thank you. You just sit and wait.'), null),

    partner('can-you-eat', u('<food>は{食|た}べられますか？', '<food> wa taberaremasu ka', 'Can you eat <food>?'), 'not-keen', { variants: [u('<food>もありますけど、{大丈夫|だいじょうぶ}ですか？', '<food> mo arimasu kedo, daijoubu desu ka', "There's <food> as well. Is that all right?")], simpler: u('<food>は{好|す}きですか？', '<food> wa suki desu ka', 'Do you like <food>?') }),
    learner(
      'not-keen',
      'You can’t face that one. Say which, and that you’re not good with it',
      [
        ...oks('nigate', 'then-this', [], u('すみません、<food>はちょっと{苦手|にがて}なんです。', 'sumimasen, <food> wa chotto nigate nan desu', "I'm sorry, I'm not very good with <food>."), u('すみません、<food>は{苦手|にがて}です。', 'sumimasen, <food> wa nigate desu', "I'm sorry, I'm not good with <food>."), u('<food>はちょっと{苦手|にがて}です。', '<food> wa chotto nigate desu', "I'm not very good with <food>."), u('すみません、<food>はちょっと…。', 'sumimasen, <food> wa chotto', "I'm sorry, <food> is a little…")),
        meh('hate', u('<food>は{嫌|きら}いです。', '<food> wa kirai desu', 'I hate <food>.'), 'then-this', 'Honest, but hard on the cook. 苦手なんです says it kindly.'),
      ],
      ['苦手 is “not good with”: the kind way to say you don’t like it.', null, 'すみません、<food>は…'],
      rescue(u('{苦手|にがて}な{人|ひと}、{多|おお}いですよね。', 'nigate na hito, ooi desu yo ne', 'Lots of people don’t like it, do they?'), 'then-this'),
      { keys: ['<food>'] },
    ),
    partner('then-this', u('わかりました。じゃあ、<dish>はどうですか？', 'wakarimashita. jaa, <dish> wa dou desu ka', 'All right. How about <dish>, then?'), 'love-it', { simpler: u('<dish>は{好|す}きですか？', '<dish> wa suki desu ka', 'Do you like <dish>?') }),
    learner(
      'love-it',
      'That’s another matter: you love it',
      [
        ...oks('love', 'eat-lots', [], u('<dish>は{大好|だいす}きです。', '<dish> wa daisuki desu', 'I love <dish>.'), u('はい、<dish>は{大好|だいす}きです。', 'hai, <dish> wa daisuki desu', 'Yes, I love <dish>.'), u('<dish>、{大好|だいす}きです。', '<dish>, daisuki desu', 'I love <dish>.'), u('はい、<dish>は{好|す}きです。', 'hai, <dish> wa suki desu', 'Yes, I like <dish>.')),
      ],
      ['Say the dish, and 大好きです.', null, '<dish>は…'],
      rescue(u('じゃあ、<dish>にしましょう。', 'jaa, <dish> ni shimashou', "Let's have <dish>, then."), 'eat-lots'),
      { keys: ['<dish>'] },
    ),
    partner('eat-lots', u('よかった！ たくさん{食|た}べてくださいね。', 'yokatta! takusan tabete kudasai ne', "I'm so glad! Eat as much as you like."), 'before-eating'),

    partner('raining', u('{外|そと}、すごい{雨|あめ}ですよ。{泊|と}まっていったらどうですか？', 'soto, sugoi ame desu yo. tomatte ittara dou desu ka', "It's pouring outside. Why don't you stay the night?"), 'kind-no', { simpler: u('{雨|あめ}ですね。{泊|と}まりますか？', 'ame desu ne. tomarimasu ka', "It's raining. Will you stay the night?") }),
    learner(
      'kind-no',
      'What an offer. But you start early tomorrow: thank her, and turn it down',
      [
        ...oks('early', 'lift', [], u('ありがとうございます。でも、{明日|あした}{早|はや}いので。', 'arigatou gozaimasu. demo, ashita hayai node', 'Thank you. But I have an early start tomorrow.'), u('ありがとうございます。でも、{明日|あした}は{仕事|しごと}なので。', 'arigatou gozaimasu. demo, ashita wa shigoto na node', 'Thank you. But I have work tomorrow.')),
        ok('leave', u('ありがとうございます。でも、そろそろ{失礼|しつれい}します。', 'arigatou gozaimasu. demo, sorosoro shitsurei shimasu', 'Thank you. But I should be going.'), 'lift', ['sorosoro']),
        ok('fine', u('ありがとうございます。でも、{大丈夫|だいじょうぶ}です。', 'arigatou gozaimasu. demo, daijoubu desu', "Thank you. But I'll be fine."), 'lift', ['daijoubu-desu']),
      ],
      ['Thank her first, then でも, and trail off with ので: “because…”.', 'sorosoro', 'ありがとうございます。でも、…'],
      rescue(u('{明日|あした}、{早|はや}いんですか？', 'ashita, hayai ndesu ka', 'Do you have an early start tomorrow?'), 'lift'),
    ),
    partner('lift', u('そう？ じゃあ、<lift>まで{車|くるま}で{送|おく}りますよ。', 'sou? jaa, <lift> made kuruma de okurimasu yo', "Really? Then I'll drive you to <lift>."), 'accept-lift', { simpler: u('<lift>まで{送|おく}りますね。', '<lift> made okurimasu ne', "I'll take you to <lift>.") }),
    learner(
      'accept-lift',
      'She’s offering to drive you. Where to? Accept',
      [
        ...oks('lift', 'at-the-car', ['onegaishimasu'], u('いいんですか？ じゃあ、<lift>までお{願|ねが}いします。', 'ii ndesu ka? jaa, <lift> made onegaishimasu', 'Are you sure? To <lift>, then, please.'), u('ありがとうございます。<lift>までお{願|ねが}いします。', 'arigatou gozaimasu. <lift> made onegaishimasu', 'Thank you. To <lift>, please.'), u('<lift>までお{願|ねが}いします。', '<lift> made onegaishimasu', 'To <lift>, please.')),
      ],
      ['送る is also “see someone home”. The taxi phrase works here too.', 'onegaishimasu', 'いいんですか？ じゃあ、<lift>…'],
      rescue(u('<lift>まですぐですから。', '<lift> made sugu desu kara', "It's no distance to <lift>."), 'at-the-car'),
      { keys: ['<lift>'] },
    ),
    partner('at-the-car', u('はい、{着|つ}きましたよ。また{遊|あそ}びに{来|き}てくださいね。', 'hai, tsukimashita yo. mata asobi ni kite kudasai ne', 'Here we are. Do come and see us again.'), 'thank-meal'),
  ],
  twists: [
    { id: 'toilet', briefing: 'You’ve only just sat down, and there’s something you need to ask.', startTurnId: 'make-yourself-at-home' },
    { id: 'cant-eat', briefing: 'She’s putting dishes on the table, and one of them worries you.', startTurnId: 'can-you-eat' },
    { id: 'storm', briefing: 'You’re putting your shoes on when the rain comes down.', startTurnId: 'raining' },
  ],
};

export default homeVisit;
