import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const izakaya: Scenario = {
  id: 'izakaya',
  briefing: 'Friday night at an izakaya with workmates. Order the first round, some food, and join the toast.',
  partner: { name: '{店員|てんいん}さん', role: 'Izakaya staff', register: 'keigo' },
  registerNote: 'Staff speak keigo. With workmates stay polite until they drop to casual first.',
  tips: [
    'Wait for everyone to have a drink and for 乾杯 before the first sip.',
    'Pour for others and let them pour for you.',
    'お通し is a small starter that arrives unasked and is charged as a seat fee.',
  ],
  introduces: [
    chunk('toriaezu', 'とりあえず〜', '〜 to start with', 'The classic first order while everyone still reads the menu.', [
      u('とりあえず{生|なま}ビールで。', 'toriaezu nama biiru de', 'Draught beer to start.'),
    ]),
    chunk('mou-ippai', 'もう{一杯|いっぱい}', 'One more glass', 'For food it is もう一つ; for bottles もう一本.', [
      u('もう{一杯|いっぱい}ください。', 'mou ippai kudasai', 'Another glass, please.'),
    ]),
    chunk('itadakimasu', 'いただきます', "I'll gratefully have this", 'Said before eating or drinking, and when accepting a pour.', [
      u('いただきます。', 'itadakimasu', "Thank you, I'll have it."),
    ]),
  ],
  reviews: ['wo-hitotsu-kudasai', 'daijoubu-desu', 'osusume-wa', 'okaikei', 'de-onegaishimasu'],
  drills: [
    listenFor('catch-drinks', ['toriaezu'], 'What do they want from you?', u('お{飲|の}み{物|もの}は{何|なに}になさいますか？', 'onomimono wa nani ni nasaimasu ka', 'What would you like to drink?'), ['A drink order', 'Your food order', 'Payment'], 0),
    shadow('shadow-toast', ['itadakimasu'], 'Accept a drink poured for you.', u('ありがとうございます。いただきます。', 'arigatou gozaimasu. itadakimasu', "Thank you. I'll enjoy it.")),
    build('build-first', ['toriaezu'], 'Three draught beers to start.', u('とりあえず{生|なま}ビールを{三|みっ}つください。', 'toriaezu nama biiru wo mittsu kudasai', 'Three draught beers to start.'), ['とりあえず', '{生|なま}ビール', 'を', '{三|みっ}つ', 'ください'], ['に', 'が'], 'とりあえず leads, then thing, を, number.'),
    build('build-chicken', ['wo-hitotsu-kudasai'], 'Order fried chicken and edamame.', u('{唐揚|からあ}げと{枝豆|えだまめ}をください。', 'karaage to edamame wo kudasai', 'Fried chicken and edamame, please.'), ['{唐揚|からあ}げ', 'と', '{枝豆|えだまめ}', 'を', 'ください'], ['も', 'で'], 'と joins the two dishes; one を covers both.'),
    swap('swap-drink', ['mou-ippai'], 'Ask for another oolong tea.', '〜をもう{一杯|いっぱい}ください', u('ビールをもう{一杯|いっぱい}ください。', 'biiru wo mou ippai kudasai', 'Another beer, please.'), u('ウーロン{茶|ちゃ}をもう{一杯|いっぱい}ください。', 'uuroncha wo mou ippai kudasai', 'Another oolong tea, please.')),
    respond('respond-pour', ['itadakimasu'], 'A colleague offers to pour. Accept.', u('どうぞ、どうぞ。', 'douzo, douzo', 'Here, let me.'), u('あ、すみません。いただきます。', 'a, sumimasen. itadakimasu', "Oh, thank you. I'll have some."), [u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('いただきます。', 'itadakimasu', "I'll have it.")]),
  ],
  startTurnId: 'drinks',
  turns: [
    partner('drinks', u('お{飲|の}み{物|もの}は{何|なに}になさいますか？', 'onomimono wa nani ni nasaimasu ka', 'What would you like to drink?'), 'answer-drinks', { simpler: u('お{飲|の}み{物|もの}は？', 'onomimono wa', 'Drinks?') }),
    learner(
      'answer-drinks',
      'Order draught beer to start',
      [
        ok('toriaezu', u('とりあえず{生|なま}ビールで。', 'toriaezu nama biiru de', 'Draught to start.'), 'food', ['toriaezu']),
        ok('toriaezu-kudasai', u('とりあえず{生|なま}ビールをください。', 'toriaezu nama biiru wo kudasai', 'A draught to start, please.'), 'food', ['toriaezu']),
        ok('oolong', u('ウーロン{茶|ちゃ}をお{願|ねが}いします。', 'uuroncha wo onegaishimasu', 'An oolong tea, please.'), 'food'),
      ],
      ['“For now”, then the drink.', 'toriaezu', 'とりあえず…'],
      rescue(u('{生|なま}ビールでよろしいですか。', 'nama biiru de yoroshii desu ka', 'Draught beer, then?'), 'food'),
    ),
    partner('food', u('お{料理|りょうり}はお{決|き}まりですか？', 'oryouri wa okimari desu ka', 'Have you decided on food?'), 'answer-food'),
    learner(
      'answer-food',
      'Ask what is good here',
      [
        ok('osusume', u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?'), 'yakitori', ['osusume-wa']),
        ok('order', u('{唐揚|からあ}げをください。', 'karaage wo kudasai', 'Fried chicken, please.'), 'toast'),
      ],
      ['Ask for a recommendation.', 'osusume-wa', 'おすすめは…'],
      rescue(u('{焼|や}き{鳥|とり}がおすすめです。', 'yakitori ga osusume desu', 'The yakitori is good.'), 'toast'),
    ),
    partner('yakitori', u('{今日|きょう}は{焼|や}き{鳥|とり}がおすすめです。', 'kyou wa yakitori ga osusume desu', 'Today the yakitori is recommended.'), 'order-yakitori'),
    learner(
      'order-yakitori',
      'Take the yakitori',
      [
        ok('that', u('じゃあ、それをお{願|ねが}いします。', 'jaa, sore wo onegaishimasu', "We'll have that, then."), 'toast'),
        ok('yakitori', u('{焼|や}き{鳥|とり}をください。', 'yakitori wo kudasai', 'Yakitori, please.'), 'toast'),
      ],
      ['“Then that, please.”', 'wo-hitotsu-kudasai', 'じゃあ、それを…'],
      rescue(u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), 'toast'),
    ),
    partner('toast', u('お{待|ま}たせしました、{生|なま}ビールです。では、{乾杯|かんぱい}！', 'omatase shimashita, nama biiru desu. dewa, kanpai', "Here's your beer. Cheers!"), 'cheers'),
    learner(
      'cheers',
      'Join the toast',
      [
        ok('kanpai', u('{乾杯|かんぱい}！', 'kanpai', 'Cheers!'), 'another'),
        ok('kanpai-work', u('お{疲|つか}れ{様|さま}です！{乾杯|かんぱい}！', 'otsukaresama desu! kanpai', 'Great work today! Cheers!'), 'another'),
      ],
      ['One word, raised glass.', 'itadakimasu', 'かん…'],
      rescue(u('{乾杯|かんぱい}！', 'kanpai', 'Cheers!'), 'another'),
    ),
    partner('another', u('グラスが{空|あ}いていますね。もう{一杯|いっぱい}いかがですか？', 'gurasu ga aite imasu ne. mou ippai ikaga desu ka', "Your glass is empty. Another?"), 'answer-another'),
    learner(
      'answer-another',
      'Have one more, or stop there',
      [
        ok('more', u('じゃあ、もう{一杯|いっぱい}お{願|ねが}いします。', 'jaa, mou ippai onegaishimasu', 'One more then, please.'), 'bill', ['mou-ippai']),
        ok('enough', u('いえ、もう{大丈夫|だいじょうぶ}です。', 'ie, mou daijoubu desu', "No, I'm good now."), 'bill', ['daijoubu-desu']),
      ],
      ['One more glass, or you are fine now.', 'mou-ippai', 'じゃあ、もう…'],
      rescue(u('また{声|こえ}をかけてください。', 'mata koe wo kakete kudasai', 'Just call if you want one.'), 'bill'),
    ),
    partner('bill', u('ラストオーダーのお{時間|じかん}です。', 'rasuto oodaa no ojikan desu', "It's time for last orders."), 'pay'),
    learner(
      'pay',
      'Ask for the bill',
      [ok('kaikei', u('お{会計|かいけい}お{願|ねが}いします。', 'okaikei onegaishimasu', 'The bill, please.'), 'bye', ['okaikei'])],
      ['Ask to settle up.', 'okaikei', 'お{会計|かいけい}…'],
      rescue(u('お{会計|かいけい}をお{持|も}ちします。', 'okaikei wo omochi shimasu', "I'll bring the bill."), 'bye'),
    ),
    partner('bye', u('ありがとうございました！', 'arigatou gozaimashita', 'Thank you very much!'), null),
    partner('pour', u('{先輩|せんぱい}がビールを{持|も}っています。「どうぞ、どうぞ。」', 'senpai ga biiru wo motte imasu. douzo, douzo', 'Your senior colleague lifts the bottle: “Here, let me.”'), 'accept-pour'),
    learner(
      'accept-pour',
      'Accept the pour politely',
      [
        ok('itadaki', u('ありがとうございます。いただきます。', 'arigatou gozaimasu. itadakimasu', "Thank you. I'll have some."), 'bill', ['itadakimasu']),
        ok('sumimasen', u('あ、すみません。いただきます。', 'a, sumimasen. itadakimasu', "Oh, thank you."), 'bill', ['itadakimasu']),
      ],
      ['Thank them and use the phrase for receiving food or drink.', 'itadakimasu', 'ありがとうございます。…'],
      rescue(u('まあまあ、{飲|の}んで。', 'maa maa, nonde', 'Go on, drink up.'), 'bill'),
    ),
  ],
  twists: [{ id: 'poured', briefing: 'A senior colleague wants to pour your next drink.', startTurnId: 'pour' }],
};

export default izakaya;
