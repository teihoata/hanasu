import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const izakaya: Scenario = {
  id: 'izakaya',
  briefing: 'Friday night at an izakaya with workmates. You feel like <drink.a>. Order, eat, and join the toast.',
  partner: { name: '{店員|てんいん}さん', role: 'Izakaya staff', register: 'keigo' },
  registerNote: 'Staff speak keigo. With workmates stay polite until they drop to casual first.',
  tips: [
    'Wait for everyone to have a drink and for 乾杯 before the first sip.',
    'Pour for others and let them pour for you.',
    'お通し is a small starter that arrives unasked and is charged as a seat fee.',
  ],
  slots: [
    slot(
      'drink',
      v('{生|なま}ビール', 'nama biiru', 'draught beer', { a: v('', '', 'a draught beer'), short: v('{生|なま}', 'nama', 'draught') }),
      v('ウーロン{茶|ちゃ}', 'uuroncha', 'oolong tea', { a: v('', '', 'an oolong tea'), short: v('ウーロン{茶|ちゃ}', 'uuroncha', 'oolong tea') }),
      v('ハイボール', 'haibooru', 'highball', { a: v('', '', 'a highball'), short: v('ハイボール', 'haibooru', 'highball') }),
      v('レモンサワー', 'remon sawaa', 'lemon sour', { a: v('', '', 'a lemon sour'), short: v('レモンサワー', 'remon sawaa', 'lemon sour') }),
    ),
    slot('dish', v('{焼|や}き{鳥|とり}', 'yakitori', 'yakitori'), v('お{刺身|さしみ}', 'osashimi', 'sashimi'), v('{揚|あ}げ{出|だ}し{豆腐|どうふ}', 'agedashi doufu', 'fried tofu in broth'), v('{手羽先|てばさき}', 'tebasaki', 'chicken wings')),
    slot('count', v('{二|ふた}つ', 'futatsu', 'two'), v('{三|みっ}つ', 'mittsu', 'three'), v('{一|ひと}つ', 'hitotsu', 'one')),
    slot('wrong', v('{日本酒|にほんしゅ}', 'nihonshu', 'sake'), v('{梅酒|うめしゅ}', 'umeshu', 'plum wine'), v('ジンジャーエール', 'jinjaa eeru', 'ginger ale')),
    slot('price', v('{四千二百円|よんせんにひゃくえん}', 'yonsen nihyaku en', '4,200 yen'), v('{三千八百円|さんぜんはっぴゃくえん}', 'sanzen happyaku en', '3,800 yen'), v('{五千六百円|ごせんろっぴゃくえん}', 'gosen roppyaku en', '5,600 yen')),
    way('toPay', 'bye-total', 'ask-split'),
    way('foodCount', 'limit', 'how-many', 'how-many'),
    slot('last', v('{九時半|くじはん}', 'kuji han', 'half past nine'), v('{十時|じゅうじ}', 'juuji', 'ten'), v('{十時半|じゅうじはん}', 'juuji han', 'half past ten'), v('{九時|くじ}', 'kuji', 'nine')),
  ],
  introduces: [
    chunk('toriaezu', 'とりあえず〜', 'toriaezu 〜', '〜 to start with', 'The classic first order while everyone still reads the menu.', [u('とりあえず{生|なま}ビールで。', 'toriaezu nama biiru de', 'Draught beer to start.')]),
    chunk('mou-ippai', 'もう{一杯|いっぱい}', 'mou ippai', 'One more glass', 'For food it is もう一つ; for bottles もう一本.', [u('もう{一杯|いっぱい}ください。', 'mou ippai kudasai', 'Another glass, please.')]),
    chunk('itadakimasu', 'いただきます', 'itadakimasu', "I'll gratefully have this", 'Said before eating or drinking, and when accepting a pour.', [u('いただきます。', 'itadakimasu', "Thank you, I'll have it.")]),
  ],
  reviews: ['wo-hitotsu-kudasai', 'daijoubu-desu', 'osusume-wa', 'okaikei', 'de-onegaishimasu'],
  drills: [
    listenFor('catch-drinks', ['toriaezu'], 'What do they want from you?', u('お{飲|の}み{物|もの}は{何|なに}になさいますか？', 'onomimono wa nani ni nasaimasu ka', 'What would you like to drink?'), ['A drink order', 'Your food order', 'Payment'], 0),
    shadow('shadow-toast', ['itadakimasu'], 'Accept a drink poured for you.', u('ありがとうございます。いただきます。', 'arigatou gozaimasu. itadakimasu', "Thank you. I'll enjoy it.")),
    build('build-first', ['toriaezu'], 'Three draught beers to start.', u('とりあえず{生|なま}ビールを{三|みっ}つください。', 'toriaezu nama biiru wo mittsu kudasai', 'Three draught beers to start.'), ['とりあえず', '{生|なま}ビール', 'を', '{三|みっ}つ', 'ください'], ['に', 'が'], 'とりあえず leads, then thing, を, number.'),
    build('build-chicken', ['wo-hitotsu-kudasai'], 'Order fried chicken and edamame.', u('{唐揚|からあ}げと{枝豆|えだまめ}をください。', 'karaage to edamame wo kudasai', 'Fried chicken and edamame, please.'), ['{唐揚|からあ}げ', 'と', '{枝豆|えだまめ}', 'を', 'ください'], ['も', 'で'], 'と joins the two dishes; one を covers both.'),
    swap('swap-drink', ['mou-ippai'], 'Ask for another oolong tea.', '〜をもう{一杯|いっぱい}ください', u('ビールをもう{一杯|いっぱい}ください。', 'biiru wo mou ippai kudasai', 'Another beer, please.'), u('ウーロン{茶|ちゃ}をもう{一杯|いっぱい}ください。', 'uuroncha wo mou ippai kudasai', 'Another oolong tea, please.'), [u('ウーロン{茶|ちゃ}、もう{一杯|いっぱい}ください。', 'uuroncha, mou ippai kudasai', 'Another oolong tea, please.')]),
    respond('respond-pour', ['itadakimasu'], 'A colleague offers to pour. Accept.', u('どうぞ、どうぞ。', 'douzo, douzo', 'Here, let me.'), u('あ、すみません。いただきます。', 'a, sumimasen. itadakimasu', "Oh, thank you. I'll have some."), [u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('いただきます。', 'itadakimasu', "I'll have it."), u('ありがとうございます。いただきます。', 'arigatou gozaimasu. itadakimasu', "Thank you. I'll have some.")]),
    shadow('shadow-first', ['toriaezu'], 'The first order of the night.', u('とりあえず、<drink>で。', 'toriaezu, <drink> de', '<Drink.a> to start.')),
  ],
  recalls: [
    recall('start-drink', ['toriaezu'], 'You have just sat down and nobody has read the menu. <Drink.a>, to start.', u('とりあえず<drink>でお{願|ねが}いします。', 'toriaezu <drink> de onegaishimasu', '<Drink.a> to start, please.'), [u('とりあえず<drink>をください。', 'toriaezu <drink> wo kudasai', '<Drink.a> to start, please.'), u('とりあえず<drink>を{一|ひと}つください。', 'toriaezu <drink> wo hitotsu kudasai', 'One <drink> to start, please.')]),
    recall('start-edamame', ['toriaezu'], 'They ask about food. Edamame will do for now.', u('とりあえず{枝豆|えだまめ}をお{願|ねが}いします。', 'toriaezu edamame wo onegaishimasu', 'Edamame to start, please.'), [u('とりあえず{枝豆|えだまめ}で。', 'toriaezu edamame de', 'Edamame to start.'), u('とりあえず{枝豆|えだまめ}をください。', 'toriaezu edamame wo kudasai', 'Edamame to start, please.')]),
    recall('more-drink', ['mou-ippai'], 'Your glass is empty and the night is young. Same again.', u('もう{一杯|いっぱい}お{願|ねが}いします。', 'mou ippai onegaishimasu', 'Another one, please.'), [u('もう{一杯|いっぱい}ください。', 'mou ippai kudasai', 'Another one, please.'), u('<drink>をもう{一杯|いっぱい}ください。', '<drink> wo mou ippai kudasai', 'Another <drink>, please.'), u('おかわりお{願|ねが}いします。', 'okawari onegaishimasu', 'A refill, please.'), u('{同|おな}じのをもう{一杯|いっぱい}お{願|ねが}いします。', 'onaji no wo mou ippai onegaishimasu', 'Another of the same, please.')]),
    recall('more-tea', ['mou-ippai'], 'At a friend’s house. The green tea is lovely; ask for another cup.', u('お{茶|ちゃ}をもう{一杯|いっぱい}いただけますか？', 'ocha wo mou ippai itadakemasu ka', 'Could I have another cup of tea?'), [u('お{茶|ちゃ}をもう{一杯|いっぱい}お{願|ねが}いします。', 'ocha wo mou ippai onegaishimasu', 'Another cup of tea, please.'), u('お{茶|ちゃ}をもう{一杯|いっぱい}ください。', 'ocha wo mou ippai kudasai', 'Another cup of tea, please.'), u('もう{一杯|いっぱい}いただけますか？', 'mou ippai itadakemasu ka', 'Could I have another cup?'), u('もう{一杯|いっぱい}お{願|ねが}いします。', 'mou ippai onegaishimasu', 'Another one, please.')]),
    recall('eat', ['itadakimasu'], 'Dinner is on the table and everyone puts their hands together. What do you say?', u('いただきます。', 'itadakimasu', "Let's eat.")),
    recall('sweet', ['itadakimasu'], 'A colleague holds out a box of sweets from their trip: どうぞ. Take one.', u('ありがとうございます。いただきます。', 'arigatou gozaimasu. itadakimasu', "Thank you. I'll have one."), [u('いただきます。', 'itadakimasu', "I'll have one."), u('じゃあ、{一|ひと}ついただきます。', 'jaa, hitotsu itadakimasu', "I'll have one, then."), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.')]),
  ],
  startTurnId: 'drinks',
  turns: [
    partner('drinks', u('お{飲|の}み{物|もの}は{何|なに}になさいますか？', 'onomimono wa nani ni nasaimasu ka', 'What would you like to drink?'), 'answer-drinks', { variants: [u('{先|さき}にお{飲|の}み{物|もの}をお{伺|うかが}いします。', 'saki ni onomimono wo oukagai shimasu', "Let me take your drinks order first.")], simpler: u('お{飲|の}み{物|もの}は？', 'onomimono wa', 'Drinks?') }),
    learner(
      'answer-drinks',
      'Order <drink.a> to start',
      [
        ok('toriaezu', u('とりあえず<drink>で。', 'toriaezu <drink> de', '<Drink.a> to start.'), 'food', ['toriaezu']),
        ...oks('toriaezu-kudasai', 'food', ['toriaezu'], u('とりあえず<drink>をください。', 'toriaezu <drink> wo kudasai', '<Drink.a> to start, please.'), u('とりあえず<drink.short>で。', 'toriaezu <drink.short> de', '<Drink.short> to start.'), u('とりあえず<drink>を{一|ひと}つお{願|ねが}いします。', 'toriaezu <drink> wo hitotsu onegaishimasu', 'One <drink> to start, please.')),
        ...oks('plain', 'food', [], u('<drink>をお{願|ねが}いします。', '<drink> wo onegaishimasu', '<Drink.a>, please.'), u('<drink>を{一|ひと}つください。', '<drink> wo hitotsu kudasai', 'One <drink>, please.'), u('<drink>で。', '<drink> de', '<Drink.a>.')),
      ],
      ['“For now”, then the drink.', 'toriaezu', 'とりあえず…'],
      rescue(u('<drink>でよろしいですか？', '<drink> de yoroshii desu ka', '<Drink.a>, then?'), 'food'),
    ),
    partner('food', u('お{料理|りょうり}はお{決|き}まりですか？', 'oryouri wa okimari desu ka', 'Have you decided on food?'), 'answer-food', { simpler: u('お{料理|りょうり}は？', 'oryouri wa', 'And food?') }),
    learner(
      'answer-food',
      'Ask what is good here',
      [
        ok('osusume', u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?'), 'yakitori', ['osusume-wa']),
        ...oks('osusume-alt', 'yakitori', ['osusume-wa'], u('{今日|きょう}のおすすめは{何|なん}ですか？', 'kyou no osusume wa nan desu ka', "What's good today?"), u('おすすめはありますか？', 'osusume wa arimasu ka', 'Do you have a recommendation?'), u('どれがおすすめですか？', 'dore ga osusume desu ka', 'Which do you recommend?')),
        ok('order', u('{唐揚|からあ}げをください。', 'karaage wo kudasai', 'Fried chicken, please.'), 'limit'),
      ],
      ['Ask for a recommendation.', 'osusume-wa', 'おすすめは…'],
      rescue(u('おすすめをお{伝|つた}えしますね。', 'osusume wo otsutae shimasu ne', "I'll tell you what's good."), 'yakitori'),
    ),
    partner('yakitori', u('{今日|きょう}は<dish>がおすすめです。', 'kyou wa <dish> ga osusume desu', 'Today I recommend the <dish>.'), 'order-yakitori', { variants: [u('そうですね、<dish>が{人気|にんき}ですよ。', 'sou desu ne, <dish> ga ninki desu yo', "Let's see, the <dish> is popular.")], simpler: u('<dish>です。', '<dish> desu', 'The <dish>.') }),
    learner(
      'order-yakitori',
      'That sounds good. Order it',
      [
        ...oks('that', '<foodCount>', [], u('じゃあ、それをお{願|ねが}いします。', 'jaa, sore wo onegaishimasu', "We'll have that, then."), u('じゃあ、それで。', 'jaa, sore de', 'That, then.')),
        ...oks('yakitori', '<foodCount>', [], u('じゃあ、<dish>をお{願|ねが}いします。', 'jaa, <dish> wo onegaishimasu', 'The <dish>, then, please.'), u('<dish>をください。', '<dish> wo kudasai', 'The <dish>, please.')),
      ],
      ['“Then that, please.”', null, 'じゃあ、それを…'],
      rescue(u('では、<dish>をお{持|も}ちしますね。', 'dewa, <dish> wo omochi shimasu ne', "I'll bring the <dish>, then."), '<foodCount>'),
    ),
    partner('how-many', u('はい、おいくつですか？', 'hai, oikutsu desu ka', 'Certainly. How many?'), 'say-many', { simpler: u('いくつですか？', 'ikutsu desu ka', 'How many?') }),
    learner(
      'say-many',
      'Say <count>',
      [
        ...oks('count', 'limit', [], u('<count>お{願|ねが}いします。', '<count> onegaishimasu', '<Count>, please.'), u('<count>ください。', '<count> kudasai', '<Count>, please.'), u('<count>です。', '<count> desu', '<Count>.')),
        meh('count-de', u('<count>でお{願|ねが}いします。', '<count> de onegaishimasu', '<Count>, please.'), 'limit', 'Fine. With a number people usually skip the で: <count:jp>お願いします.'),
      ],
      ['The ひとつ, ふたつ, みっつ way of counting.', null, '<count>…'],
      rescue(u('では、<count>お{持|も}ちしますね。', 'dewa, <count> omochi shimasu ne', "I'll bring <count>, then."), 'limit'),
    ),
    partner('limit', u('かしこまりました。ラストオーダーは<last>になります。', 'kashikomarimashita. rasuto oodaa wa <last> ni narimasu', 'Certainly. Last orders are at <last>.'), 'check-limit', { simpler: u('ラストオーダーは、<last>です。', 'rasuto oodaa wa, <last> desu', 'Last orders: <last>.') }),
    learner(
      'check-limit',
      'They told you when last orders are. Check it',
      [
        ...oks('last', 'arrive', [], u('<last>ですね。', '<last> desu ne', '<Last>, right?'), u('<last>ですね。わかりました。', '<last> desu ne. wakarimashita', '<Last>, right? Got it.')),
      ],
      ['Say the time back with ですね. もう一度 gets you another listen.', null, '<last>…'],
      rescue(u('<last>でございます。', '<last> de gozaimasu', "It's <last>."), 'arrive'),
      { keys: ['<last>'] },
    ),
    partner('arrive', u('お{待|ま}たせしました、お{飲|の}み{物|もの}です。', 'omatase shimashita, onomimono desu', 'Here we are, your drinks.'), 'toast'),
    partner('toast', u('じゃあ、{皆|みな}さん、{今週|こんしゅう}もお{疲|つか}れ{様|さま}でした。{乾杯|かんぱい}！', 'jaa, minasan, konshuu mo otsukaresama deshita. kanpai', '(Your boss lifts a glass.) Well, everyone, good work this week. Cheers!'), 'cheers', { simpler: u('{乾杯|かんぱい}！', 'kanpai', 'Cheers!') }),
    learner(
      'cheers',
      'Join the toast',
      [
        ...oks('kanpai', 'another', [], u('{乾杯|かんぱい}！', 'kanpai', 'Cheers!'), u('お{疲|つか}れ{様|さま}です！ {乾杯|かんぱい}！', 'otsukaresama desu! kanpai', 'Great work! Cheers!'), u('お{疲|つか}れ{様|さま}でした！ {乾杯|かんぱい}！', 'otsukaresama deshita! kanpai', 'Great work! Cheers!'), u('お{疲|つか}れ{様|さま}です！', 'otsukaresama desu', 'Great work!'), u('お{疲|つか}れ{様|さま}でした！', 'otsukaresama deshita', 'Great work!')),
      ],
      ['One word, raised glass.', null, 'かん…'],
      rescue(u('ほら、{乾杯|かんぱい}！', 'hora, kanpai', 'Come on, cheers!'), 'another'),
    ),
    partner('another', u('お{飲|の}み{物|もの}のおかわりはいかがですか？', 'onomimono no okawari wa ikaga desu ka', 'Would you like another drink?'), 'answer-another', { variants: [u('グラスが{空|あ}いていますね。もう{一杯|いっぱい}いかがですか？', 'gurasu ga aite imasu ne. mou ippai ikaga desu ka', 'Your glass is empty. Another?')], simpler: u('もう{一杯|いっぱい}、どうですか？', 'mou ippai, dou desu ka', 'Another one?') }),
    learner(
      'answer-another',
      'Have one more, or stop there',
      [
        ...oks('more', 'last-orders', ['mou-ippai'], u('じゃあ、もう{一杯|いっぱい}お{願|ねが}いします。', 'jaa, mou ippai onegaishimasu', 'One more then, please.'), u('<drink>をもう{一杯|いっぱい}ください。', '<drink> wo mou ippai kudasai', 'Another <drink>, please.'), u('{同|おな}じのをもう{一杯|いっぱい}お{願|ねが}いします。', 'onaji no wo mou ippai onegaishimasu', 'Another of the same, please.')),
        ok('more-same', u('{同|おな}じのをお{願|ねが}いします。', 'onaji no wo onegaishimasu', 'The same again, please.'), 'last-orders'),
        ...oks('enough', 'last-orders', ['daijoubu-desu'], u('いえ、もう{大丈夫|だいじょうぶ}です。', 'ie, mou daijoubu desu', "No, I'm good now."), u('まだ{大丈夫|だいじょうぶ}です。', 'mada daijoubu desu', "I'm fine for now.")),
      ],
      ['One more glass, or you are fine now.', 'mou-ippai', 'じゃあ、もう…'],
      rescue(u('またお{声|こえ}がけください。', 'mata okoegake kudasai', 'Just call if you want one.'), 'last-orders'),
    ),
    partner('last-orders', u('そろそろラストオーダーのお{時間|じかん}ですが、ほかにご{注文|ちゅうもん}はございますか？', 'sorosoro rasuto oodaa no ojikan desu ga, hoka ni gochuumon wa gozaimasu ka', "It's nearly time for last orders. Would you like anything else?"), 'pay', { simpler: u('ラストオーダーです。', 'rasuto oodaa desu', 'Last orders.') }),
    learner(
      'pay',
      'You have had enough. Ask for the bill',
      [
        ok('kaikei', u('お{会計|かいけい}お{願|ねが}いします。', 'okaikei onegaishimasu', 'The bill, please.'), '<toPay>', ['okaikei']),
        ...oks('kaikei-alt', '<toPay>', ['okaikei'], u('{大丈夫|だいじょうぶ}です。お{会計|かいけい}お{願|ねが}いします。', 'daijoubu desu. okaikei onegaishimasu', "We're fine. The bill, please."), u('お{勘定|かんじょう}お{願|ねが}いします。', 'okanjou onegaishimasu', 'The bill, please.')),
      ],
      ['Ask to settle up.', 'okaikei', 'お{会計|かいけい}…'],
      rescue(u('では、お{会計|かいけい}をお{持|も}ちしますね。', 'dewa, okaikei wo omochi shimasu ne', "I'll bring the bill, then."), '<toPay>'),
    ),
    partner('ask-split', u('お{会計|かいけい}はご{一緒|いっしょ}でよろしいですか？', 'okaikei wa goissho de yoroshii desu ka', 'Is one bill for everyone all right?'), 'split', { simpler: u('{一緒|いっしょ}ですか、{別々|べつべつ}ですか？', 'issho desu ka, betsubetsu desu ka', 'Together, or separately?') }),
    learner(
      'split',
      'Decide: one bill, or separate ones',
      [
        ...oks('separate', 'bye', ['de-onegaishimasu'], u('{別々|べつべつ}でお{願|ねが}いします。', 'betsubetsu de onegaishimasu', 'Separately, please.')),
        ...oks('together', 'bye-total', ['de-onegaishimasu'], u('{一緒|いっしょ}でお{願|ねが}いします。', 'issho de onegaishimasu', 'Together, please.'), u('{一緒|いっしょ}で{大丈夫|だいじょうぶ}です。', 'issho de daijoubu desu', 'Together is fine.')),
        ok('together-yes', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'bye-total'),
      ],
      ['Together is 一緒, separately is 別々. Then で.', 'de-onegaishimasu', '{別々|べつべつ}で…'],
      rescue(u('では、ご{一緒|いっしょ}でお{作|つく}りします。', 'dewa, goissho de otsukuri shimasu', "I'll do one bill, then."), 'bye-total'),
    ),
    partner('bye-total', u('お{会計|かいけい}、<price>でございます。ありがとうございました！', 'okaikei, <price> de gozaimasu. arigatou gozaimashita', 'That comes to <price>. Thank you very much!'), null),
    partner('bye', u('かしこまりました。ありがとうございました！', 'kashikomarimashita. arigatou gozaimashita', 'Certainly. Thank you very much!'), null),

    partner('pour', u('ほら、グラスが{空|から}だよ。まあ、どうぞどうぞ。', 'hora, gurasu ga kara da yo. maa, douzo douzo', '(A senior colleague lifts the bottle.) Look, your glass is empty. Here, let me.'), 'accept-pour', { simpler: u('どうぞ、どうぞ。', 'douzo, douzo', 'Here, let me.') }),
    learner(
      'accept-pour',
      'Accept the pour politely',
      [
        ...oks('itadaki', 'pour-back', ['itadakimasu'], u('ありがとうございます。いただきます。', 'arigatou gozaimasu. itadakimasu', "Thank you. I'll have some."), u('あ、すみません。いただきます。', 'a, sumimasen. itadakimasu', "Oh, thank you. I'll have some."), u('いただきます。', 'itadakimasu', "I'll have some.")),
        ...oks('sumimasen', 'pour-back', [], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('あ、ありがとうございます。すみません。', 'a, arigatou gozaimasu. sumimasen', 'Oh, thank you. Sorry to trouble you.')),
      ],
      ['Thank them and use the phrase for receiving food or drink.', 'itadakimasu', 'ありがとうございます。…'],
      rescue(u('まあまあ、{飲|の}んで。', 'maa maa, nonde', 'Go on, drink up.'), 'pour-back'),
    ),
    partner('pour-back', u('いやあ、{今週|こんしゅう}も{忙|いそが}しかったね。', 'iyaa, konshuu mo isogashikatta ne', 'Phew, another busy week, eh?'), 'agree-busy', { simpler: u('{忙|いそが}しかったね。', 'isogashikatta ne', 'It was busy, eh?') }),
    learner(
      'agree-busy',
      'Agree. They’re your senior, so stay polite',
      [
        ...oks('busy', 'another', [], u('そうですね。', 'sou desu ne', "It was, wasn't it."), u('{忙|いそが}しかったですね。', 'isogashikatta desu ne', "It was busy, wasn't it."), u('{本当|ほんとう}に{忙|いそが}しかったですね。', 'hontou ni isogashikatta desu ne', 'It really was busy.'), u('そうですね。お{疲|つか}れ{様|さま}です。', 'sou desu ne. otsukaresama desu', 'It was. Thank you for your hard work.')),
        meh('casual', u('うん、そうだね。', 'un, sou da ne', 'Yeah, it was.'), 'another', 'Friendly, but they are your senior. They can be casual with you; keep です with them.', [], 'casual'),
      ],
      ['“That’s so, isn’t it”, with です.', null, 'そうです…'],
      rescue(u('{疲|つか}れたでしょう。', 'tsukareta deshou', 'You must be tired.'), 'another'),
    ),

    partner('otoshi', u('お{待|ま}たせしました。こちら、お{通|とお}しです。', 'omatase shimashita. kochira, otooshi desu', 'Here you are, this is the otoshi.'), 'what-is', { simpler: u('お{通|とお}しです。', 'otooshi desu', "It's the otoshi.") }),
    learner(
      'what-is',
      'You didn’t order this. Ask what it is',
      [
        ...oks('what', 'explain', [], u('これは{何|なん}ですか？', 'kore wa nan desu ka', 'What is this?'), u('すみません、これは{何|なん}ですか？', 'sumimasen, kore wa nan desu ka', 'Excuse me, what is this?'), u('お{通|とお}しって{何|なん}ですか？', 'otooshi tte nan desu ka', 'What does otoshi mean?')),
        ok('not-ordered', u('これ、{頼|たの}んでないんですが。', 'kore, tanonde nai ndesu ga', "I didn't order this…"), 'explain'),
      ],
      ['“This, what is it?”', null, 'これは…'],
      rescue(u('お{通|とお}しは{初|はじ}めてですか？', 'otooshi wa hajimete desu ka', 'Is this your first otoshi?'), 'explain'),
    ),
    partner('explain', u('お{席代|せきだい}の{代|か}わりに、{皆|みな}さんにお{出|だ}ししている{小鉢|こばち}です。', 'osekidai no kawari ni, minasan ni odashi shite iru kobachi desu', "It's a small dish everyone gets, in place of a seat charge."), 'accept-otoshi', { simpler: u('{皆|みな}さんにお{出|だ}ししています。', 'minasan ni odashi shite imasu', 'Everyone gets one.') }),
    learner(
      'accept-otoshi',
      'Now you know. Accept it',
      [
        ...oks('see', 'drinks', ['itadakimasu'], u('わかりました。いただきます。', 'wakarimashita. itadakimasu', "I see. I'll have it, thank you."), u('そうなんですね。いただきます。', 'sou nan desu ne. itadakimasu', "Oh, I see. I'll have it, thank you."), u('いただきます。', 'itadakimasu', "I'll have it, thank you.")),
        ...oks('see-plain', 'drinks', [], u('わかりました。ありがとうございます。', 'wakarimashita. arigatou gozaimasu', 'I see. Thank you.'), u('そうなんですね。ありがとうございます。', 'sou nan desu ne. arigatou gozaimasu', 'Oh, I see. Thank you.'), u('わかりました。', 'wakarimashita', 'I see.')),
      ],
      ['“I see”, then what you say before eating.', 'itadakimasu', 'わかりました。…'],
      rescue(u('どうぞ、お{召|め}し{上|あ}がりください。', 'douzo, omeshiagari kudasai', 'Please, enjoy it.'), 'drinks'),
    ),

    partner('misheard', u('はい、<wrong>をお{一|ひと}つですね。', 'hai, <wrong> wo ohitotsu desu ne', 'Right, one <wrong>.'), 'put-right', { simpler: u('<wrong>ですね？', '<wrong> desu ne', '<Wrong>, right?') }),
    learner(
      'put-right',
      'It’s noisy, and they misheard. You asked for <drink.a>',
      [
        ...oks('fix', 'fixed', [], u('いえ、<drink>です。', 'ie, <drink> desu', 'No, <drink.a>.'), u('すみません、<drink>です。', 'sumimasen, <drink> desu', 'Sorry, <drink.a>.'), u('いえ、<drink>をお{願|ねが}いします。', 'ie, <drink> wo onegaishimasu', 'No, <drink.a>, please.')),
        ok('fix-de', u('すみません、<drink>でお{願|ねが}いします。', 'sumimasen, <drink> de onegaishimasu', 'Sorry, <drink.a>, please.'), 'fixed', ['de-onegaishimasu']),
        ok('fix-not', u('<wrong>じゃなくて、<drink>です。', '<wrong> ja nakute, <drink> desu', 'Not <wrong>: <drink.a>.'), 'fixed'),
      ],
      ['A small いえ, then the right drink and です.', null, 'いえ、…'],
      rescue(u('あれ、{違|ちが}いましたか？', 'are, chigaimashita ka', 'Oh, was that wrong?'), 'fixed'),
    ),
    partner('fixed', u('{失礼|しつれい}しました、<drink>ですね。すぐお{持|も}ちします。', 'shitsurei shimashita, <drink> desu ne. sugu omochi shimasu', "I beg your pardon, <drink.a>. I'll bring it right away."), 'food'),
  ],
  twists: [
    { id: 'poured', briefing: 'A senior colleague wants to pour your next drink.', startTurnId: 'pour' },
    { id: 'otoshi', briefing: 'A small dish lands on the table before anyone has ordered.', startTurnId: 'otoshi' },
    { id: 'misheard', briefing: 'It is loud tonight. You have just ordered <drink.a>.', startTurnId: 'misheard' },
  ],
};

export default izakaya;
