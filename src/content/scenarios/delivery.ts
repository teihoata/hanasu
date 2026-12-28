import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const delivery: Scenario = {
  id: 'delivery',
  briefing: 'The doorbell rings. It’s a parcel for you, <me>, and you have no name stamp. Answer, sign, and see it in.',
  partner: { name: '{配達員|はいたついん}さん', role: 'Courier', register: 'keigo' },
  registerNote: 'Couriers are quick and polite. Short です and ます answers are just right.',
  tips: [
    'A 判子 (name stamp) used to be expected. A signature is fine nearly everywhere now.',
    'Missed it? The slip in your letterbox (不在票) has a number for sending it out again.',
    'Many buildings have a 宅配ボックス, a locker the courier can leave things in.',
  ],
  slots: [
    slot('me', v('スミス', 'sumisu', 'Smith')),
    slot('sender', v('{田中|たなか}', 'tanaka', 'Tanaka'), v('{鈴木|すずき}', 'suzuki', 'Suzuki'), v('{高橋|たかはし}', 'takahashi', 'Takahashi'), v('{伊藤|いとう}', 'itou', 'Ito')),
    slot('count', v('{二|ふた}つ', 'futatsu', 'two'), v('{三|みっ}つ', 'mittsu', 'three'), v('{一|ひと}つ', 'hitotsu', 'one')),
    slot('spot', v('ここ', 'koko', 'right here'), v('ドアの{横|よこ}', 'doa no yoko', 'beside the door'), v('{椅子|いす}の{上|うえ}', 'isu no ue', 'on the chair')),
    slot('leave', v('ドアの{前|まえ}', 'doa no mae', 'outside the door'), v('{宅配|たくはい}ボックス', 'takuhai bokkusu', 'in the parcel locker'), v('{自転車|じてんしゃ}の{横|よこ}', 'jitensha no yoko', 'beside the bike')),
    slot('window', v('{六時|ろくじ}から{八時|はちじ}', 'rokuji kara hachiji', 'between six and eight'), v('{二時|にじ}から{四時|よじ}', 'niji kara yoji', 'between two and four'), v('{七時|しちじ}から{九時|くじ}', 'shichiji kara kuji', 'between seven and nine')),
    slot('neighbour', v('{山田|やまだ}', 'yamada', 'Yamada'), v('{中村|なかむら}', 'nakamura', 'Nakamura'), v('{小林|こばやし}', 'kobayashi', 'Kobayashi')),
    way('afterCount', 'where-put', 'heavy'),
  ],
  introduces: [
    chunk('ima-ikimasu', '{今|いま}〜ます', 'ima 〜 masu', "I'll 〜 right now", 'The plain ます form does for “I’ll”. 今行きます answers any door or call.', [u('はい、{今|いま}{行|い}きます。', 'hai, ima ikimasu', "Yes, I'm coming.")]),
    chunk('demo-ii-desu-ka', '〜でもいいですか', '〜 demo ii desu ka', 'Would 〜 do?', 'For offering something other than what they asked for.', [u('サインでもいいですか？', 'sain demo ii desu ka', 'Would a signature do?')]),
    chunk('ni-oite-kudasai', '〜に{置|お}いてください', '〜 ni oite kudasai', 'Put it 〜, please', 'に marks where it ends up. 置いておいてください adds “and leave it there”.', [u('ここに{置|お}いてください。', 'koko ni oite kudasai', 'Put it here, please.')]),
  ],
  reviews: ['onegaishimasu', 'daijoubu-desu', 'de-onegaishimasu', 'desu-ne'],
  drills: [
    listenFor('catch-stamp', ['demo-ii-desu-ka'], 'What does the courier want?', u('こちらに{判子|はんこ}をお{願|ねが}いします。', 'kochira ni hanko wo onegaishimasu', 'Your stamp here, please.'), ['Your name stamp', 'Some money', 'Your phone number'], 0),
    shadow('shadow-coming', ['ima-ikimasu'], 'Call out that you’re coming.', u('はい、{今|いま}{行|い}きます。', 'hai, ima ikimasu', "Yes, I'm coming.")),
    build('build-put', ['ni-oite-kudasai'], 'Have them put it by the entrance.', u('{玄関|げんかん}に{置|お}いてください。', 'genkan ni oite kudasai', 'Put it in the hallway, please.'), ['{玄関|げんかん}', 'に', '{置|お}いて', 'ください'], ['で', 'を'], 'に is where the thing ends up. で would be where someone does something.', [u('{玄関|げんかん}に{置|お}いておいてください。', 'genkan ni oite oite kudasai', 'Leave it in the hallway, please.')]),
    build('build-sign', ['demo-ii-desu-ka'], 'You have no stamp. Offer to sign.', u('サインでもいいですか？', 'sain demo ii desu ka', 'Would a signature do?'), ['サイン', 'でも', 'いいですか'], ['を', 'は'], 'でも here is “even if it is”: something else in its place.'),
    swap('swap-card', ['demo-ii-desu-ka'], 'They want cash. Would a card do?', '〜でもいいですか', u('サインでもいいですか？', 'sain demo ii desu ka', 'Would a signature do?'), u('カードでもいいですか？', 'kaado demo ii desu ka', 'Would a card do?')),
    respond('respond-name', ['onegaishimasu'], 'It is you. Say yes.', u('<me>{様|さま}でよろしいですか？', '<me> sama de yoroshii desu ka', 'Are you <me>?'), u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), [u('はい、<me>です。', 'hai, <me> desu', "Yes, I'm <me>."), u('はい。', 'hai', 'Yes.')]),
    shadow('shadow-put', ['ni-oite-kudasai'], 'Say where it goes: <spot>.', u('<spot>に{置|お}いてください。', '<spot> ni oite kudasai', 'Put it <spot>, please.')),
  ],
  recalls: [
    recall('coming-friend', ['ima-ikimasu'], 'Somebody calls you from downstairs: dinner is ready. Tell them you’re coming.', u('{今|いま}{行|い}きます。', 'ima ikimasu', "I'm coming."), [u('はい、{今|いま}{行|い}きます。', 'hai, ima ikimasu', "Yes, I'm coming."), u('すぐ{行|い}きます。', 'sugu ikimasu', "I'll be right there.")]),
    recall('open-door', ['ima-ikimasu'], 'A knock. You’re right by the door. Say you’ll open it now.', u('{今|いま}{開|あ}けます。', 'ima akemasu', "I'll open it now."), [u('はい、{今|いま}{開|あ}けます。', 'hai, ima akemasu', "Yes, I'll open it now."), u('はい、{今|いま}{行|い}きます。', 'hai, ima ikimasu', "Yes, I'm coming.")]),
    recall('pencil', ['demo-ii-desu-ka'], 'A form at the ward office, and you only have a pencil. Ask if that will do.', u('{鉛筆|えんぴつ}でもいいですか？', 'enpitsu demo ii desu ka', 'Would a pencil do?'), [u('{鉛筆|えんぴつ}でも{大丈夫|だいじょうぶ}ですか？', 'enpitsu demo daijoubu desu ka', 'Is a pencil all right?'), u('{鉛筆|えんぴつ}でいいですか？', 'enpitsu de ii desu ka', 'Is a pencil all right?')]),
    recall('tomorrow', ['demo-ii-desu-ka'], 'Someone wants the book back today, and it’s at home. Ask if tomorrow would do.', u('{明日|あした}でもいいですか？', 'ashita demo ii desu ka', 'Would tomorrow do?'), [u('すみません、{明日|あした}でもいいですか？', 'sumimasen, ashita demo ii desu ka', 'Sorry, would tomorrow do?'), u('{明日|あした}でも{大丈夫|だいじょうぶ}ですか？', 'ashita demo daijoubu desu ka', 'Is tomorrow all right?')]),
    recall('put-bag', ['ni-oite-kudasai'], 'A friend helps carry your shopping in. You want it <spot>.', u('<spot>に{置|お}いてください。', '<spot> ni oite kudasai', 'Put it <spot>, please.'), [u('<spot>に{置|お}いておいてください。', '<spot> ni oite oite kudasai', 'Leave it <spot>, please.'), u('<spot>にお{願|ねが}いします。', '<spot> ni onegaishimasu', '<Spot>, please.')]),
    recall('put-table', ['ni-oite-kudasai'], 'The movers are holding a box. It goes on the table.', u('テーブルの{上|うえ}に{置|お}いてください。', 'teeburu no ue ni oite kudasai', 'Put it on the table, please.'), [u('テーブルに{置|お}いてください。', 'teeburu ni oite kudasai', 'Put it on the table, please.'), u('テーブルの{上|うえ}にお{願|ねが}いします。', 'teeburu no ue ni onegaishimasu', 'On the table, please.')]),
  ],
  startTurnId: 'doorbell',
  turns: [
    partner('doorbell', u('こんにちは。{宅配便|たくはいびん}です。', 'konnichiwa. takuhaibin desu', "Hello. I have a delivery."), 'answer-door', { variants: [u('すみません、お{荷物|にもつ}をお{届|とど}けに{参|まい}りました。', 'sumimasen, onimotsu wo otodoke ni mairimashita', 'Hello, I have a parcel to deliver.')], simpler: u('{宅配便|たくはいびん}です。', 'takuhaibin desu', 'Delivery.') }),
    learner(
      'answer-door',
      'Answer through the door: you’re on your way',
      [
        ...oks('coming', 'name-check', ['ima-ikimasu'], u('はい、{今|いま}{行|い}きます。', 'hai, ima ikimasu', "Yes, I'm coming."), u('はい、{今|いま}{開|あ}けます。', 'hai, ima akemasu', "Yes, I'll open the door."), u('{今|いま}{行|い}きます。', 'ima ikimasu', "I'm coming.")),
        ...oks('coming-alt', 'name-check', [], u('はい、すぐ{行|い}きます。', 'hai, sugu ikimasu', "Yes, I'll be right there."), u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('はい、ちょっと{待|ま}ってください。', 'hai, chotto matte kudasai', 'Yes, just a moment, please.')),
      ],
      ['“I’m going now” is how you say “coming!”', 'ima-ikimasu', 'はい、{今|いま}…'],
      rescue(u('{宅配便|たくはいびん}ですが、いらっしゃいますか？', 'takuhaibin desu ga, irasshaimasu ka', 'Delivery. Is anyone in?'), 'name-check'),
    ),
    partner('name-check', u('<me>{様|さま}でよろしいですか？', '<me> sama de yoroshii desu ka', 'Are you <me>?'), 'confirm-name', { simpler: u('<me>さんですか？', '<me> san desu ka', 'Are you <me>?') }),
    learner(
      'confirm-name',
      'They have the right person. Say so',
      [
        ...oks('yes', 'stamp', [], u('はい、そうです。', 'hai, sou desu', "Yes, that's right."), u('はい、<me>です。', 'hai, <me> desu', "Yes, I'm <me>."), u('はい。', 'hai', 'Yes.')),
      ],
      ['“Yes, that’s so.”', null, 'はい、…'],
      rescue(u('<me>{様|さま}のお{宅|たく}ですね。', '<me> sama no otaku desu ne', "This is <me>'s place, then."), 'stamp'),
    ),
    partner('stamp', u('<sender>{様|さま}からのお{荷物|にもつ}です。こちらに{判子|はんこ}をお{願|ねが}いします。', '<sender> sama kara no onimotsu desu. kochira ni hanko wo onegaishimasu', 'A parcel from <sender>. Your stamp here, please.'), 'offer-sign', { simpler: u('{判子|はんこ}をお{願|ねが}いします。', 'hanko wo onegaishimasu', 'Your stamp, please.') }),
    learner(
      'offer-sign',
      'You have no name stamp. Ask if you can sign instead',
      [
        ...oks('sign', 'how-many', ['demo-ii-desu-ka'], u('サインでもいいですか？', 'sain demo ii desu ka', 'Would a signature do?'), u('すみません、サインでもいいですか？', 'sumimasen, sain demo ii desu ka', 'Sorry, would a signature do?'), u('サインでも{大丈夫|だいじょうぶ}ですか？', 'sain demo daijoubu desu ka', 'Is a signature all right?')),
        ok('sign-de', u('サインでいいですか？', 'sain de ii desu ka', 'Is a signature all right?'), 'how-many'),
        meh('no-stamp', u('{判子|はんこ}はありません。', 'hanko wa arimasen', "I don't have a stamp."), 'how-many', 'Clear, but it leaves the courier to solve it. サインでもいいですか offers a way.'),
      ],
      ['A signature is サイン. Then “would it do?”', 'demo-ii-desu-ka', 'サイン…'],
      rescue(u('サインでも{結構|けっこう}ですよ。', 'sain demo kekkou desu yo', 'A signature is fine too.'), 'how-many'),
    ),
    partner('how-many', u('はい、{結構|けっこう}です。お{荷物|にもつ}は{全部|ぜんぶ}で<count>です。', 'hai, kekkou desu. onimotsu wa zenbu de <count> desu', "Yes, that's fine. Your parcels: <count> in all."), 'check-count', { simpler: u('<count>です。', '<count> desu', '<Count>.') }),
    learner(
      'check-count',
      'Check how many there are',
      [
        ...oks('count', '<afterCount>', ['desu-ne'], u('<count>ですね。', '<count> desu ne', '<Count>, right?'), u('はい、<count>ですね。', 'hai, <count> desu ne', 'Yes, <count>, right?'), u('<count>ですね。ありがとうございます。', '<count> desu ne. arigatou gozaimasu', '<Count>, right? Thank you.')),
      ],
      ['Say the number back with ですね: ひとつ, ふたつ, みっつ…', 'desu-ne', '<count>…'],
      rescue(u('<count>ございますね。', '<count> gozaimasu ne', 'There you are: <count>.'), '<afterCount>'),
      { keys: ['<count>'] },
    ),
    partner('heavy', u('{重|おも}いので、{中|なか}までお{運|はこ}びしましょうか？', 'omoi node, naka made ohakobi shimashou ka', "It's heavy. Shall I carry it inside?"), 'accept-help', { simpler: u('{中|なか}まで{運|はこ}びましょうか？', 'naka made hakobimashou ka', 'Shall I carry it in?') }),
    learner(
      'accept-help',
      'They offer to help with something heavy. Accept',
      [
        ok('please', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'where-put', ['onegaishimasu']),
        ...oks('thanks', 'where-put', [], u('ありがとうございます。お{願|ねが}いします。', 'arigatou gozaimasu. onegaishimasu', 'Thank you. Yes, please.'), u('いいんですか？ ありがとうございます。', 'ii ndesu ka? arigatou gozaimasu', 'Are you sure? Thank you.')),
        ok('no-need', u('ここで{大丈夫|だいじょうぶ}です。', 'koko de daijoubu desu', 'Here is fine.'), 'put-down', ['daijoubu-desu']),
      ],
      ['Accept an offer the way you do at the till.', 'onegaishimasu', 'はい、…'],
      rescue(u('では、お{運|はこ}びしますね。', 'dewa, ohakobi shimasu ne', "I'll bring it in, then."), 'where-put'),
    ),
    partner('where-put', u('どちらに{置|お}きましょうか？', 'dochira ni okimashou ka', 'Where shall I put it?'), 'say-spot', { simpler: u('どこに{置|お}きますか？', 'doko ni okimasu ka', 'Where shall I put it?') }),
    learner(
      'say-spot',
      'You want it <spot>',
      [
        ...oks('put', 'put-down', ['ni-oite-kudasai'], u('<spot>に{置|お}いてください。', '<spot> ni oite kudasai', 'Put it <spot>, please.'), u('<spot>に{置|お}いてもらえますか？', '<spot> ni oite moraemasu ka', 'Could you put it <spot>?')),
        ok('put-please', u('<spot>にお{願|ねが}いします。', '<spot> ni onegaishimasu', '<Spot>, please.'), 'put-down', ['onegaishimasu']),
        ok('put-fine', u('<spot>で{大丈夫|だいじょうぶ}です。', '<spot> de daijoubu desu', '<Spot> is fine.'), 'put-down'),
      ],
      ['The place, に, and “please put”.', 'ni-oite-kudasai', '<spot>に…'],
      rescue(u('こちらでよろしいですか？', 'kochira de yoroshii desu ka', 'Is here all right?'), 'put-down'),
    ),
    partner('put-down', u('はい、こちらに{置|お}きますね。', 'hai, kochira ni okimasu ne', "I'll put it here, then."), 'thank'),
    learner(
      'thank',
      'Thank them for their trouble',
      [
        ...oks('thanks', 'leave', [], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you very much.'), u('どうもありがとうございます。', 'doumo arigatou gozaimasu', 'Thank you very much.'), u('ありがとうございます。お{疲|つか}れ{様|さま}です。', 'arigatou gozaimasu. otsukaresama desu', 'Thank you. You must be busy.')),
      ],
      ['A warm thank you.', null, 'ありがとう…'],
      rescue(u('{以上|いじょう}になります。', 'ijou ni narimasu', "That's everything."), 'leave'),
    ),
    partner('leave', u('ありがとうございました。{失礼|しつれい}します。', 'arigatou gozaimashita. shitsurei shimasu', 'Thank you. Goodbye.'), null),

    partner('busy', u('{宅配便|たくはいびん}です。お{荷物|にもつ}ですが、{今|いま}、よろしいですか？', 'takuhaibin desu. onimotsu desu ga, ima, yoroshii desu ka', 'Delivery. I have a parcel. Is now a good time?'), 'leave-it', { simpler: u('お{荷物|にもつ}です。{今|いま}、{大丈夫|だいじょうぶ}ですか？', 'onimotsu desu. ima, daijoubu desu ka', 'A parcel. Is now all right?') }),
    learner(
      'leave-it',
      'You can’t come to the door. Have it left <leave>',
      [
        ...oks('leave', 'leave-ok', ['ni-oite-kudasai'], u('すみません、<leave>に{置|お}いてください。', 'sumimasen, <leave> ni oite kudasai', 'Sorry, please leave it <leave>.'), u('<leave>に{置|お}いておいてください。', '<leave> ni oite oite kudasai', 'Leave it <leave>, please.'), u('<leave>に{置|お}いてもらえますか？', '<leave> ni oite moraemasu ka', 'Could you leave it <leave>?')),
        ok('leave-please', u('<leave>にお{願|ねが}いします。', '<leave> ni onegaishimasu', '<Leave>, please.'), 'leave-ok', ['onegaishimasu']),
      ],
      ['Where, に, and “please put”. すみません first is kind.', 'ni-oite-kudasai', '<leave>に…'],
      rescue(u('{置|お}き{配|はい}にしましょうか？', 'okihai ni shimashou ka', 'Shall I leave it outside?'), 'leave-ok'),
    ),
    partner('leave-ok', u('かしこまりました。サインはいりませんので。', 'kashikomarimashita. sain wa irimasen node', "Certainly. You don't need to sign."), 'leave-thanks', { simpler: u('はい。サインは{大丈夫|だいじょうぶ}です。', 'hai. sain wa daijoubu desu', 'Yes. No signature needed.') }),
    learner(
      'leave-thanks',
      'Thank them through the door',
      [
        ...oks('thanks', 'leave', [], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('すみません、ありがとうございます。', 'sumimasen, arigatou gozaimasu', 'Sorry, and thank you.')),
        ok('please', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'leave', ['onegaishimasu']),
      ],
      ['“Thank you” is enough.', null, 'ありがとう…'],
      rescue(u('では、{置|お}いておきますね。', 'dewa, oite okimasu ne', "I'll leave it here, then."), 'leave'),
    ),

    partner('driver', u('はい、ドライバーの{木村|きむら}です。', 'hai, doraibaa no kimura desu', 'Hello, this is Kimura, your driver.'), 'ask-again', { variants: [u('はい、さくら{運輸|うんゆ}の{木村|きむら}です。', 'hai, sakura unyu no kimura desu', 'Hello, Kimura from Sakura Transport.')] }),
    learner(
      'ask-again',
      'Ask for the parcel to be brought round again. The word is 再配達',
      [
        ...oks('redeliver', 'offer-window', [], u('{再配達|さいはいたつ}をお{願|ねが}いしたいんですが。', 'saihaitatsu wo onegai shitai ndesu ga', "I'd like to have my parcel redelivered."), u('すみません、{再配達|さいはいたつ}をお{願|ねが}いしたいんですが。', 'sumimasen, saihaitatsu wo onegai shitai ndesu ga', "Hello, I'd like to have my parcel redelivered.")),
        ok('redeliver-short', u('{再配達|さいはいたつ}をお{願|ねが}いします。', 'saihaitatsu wo onegaishimasu', 'Redelivery, please.'), 'offer-window', ['onegaishimasu']),
      ],
      ['The word, を, and お願いします.', 'onegaishimasu', '{再配達|さいはいたつ}を…'],
      rescue(u('{再配達|さいはいたつ}でしょうか？', 'saihaitatsu deshou ka', 'Is it about a redelivery?'), 'offer-window'),
    ),
    partner('offer-window', u('かしこまりました。{今日|きょう}ですと、<window>でお{伺|うかが}いできます。', 'kashikomarimashita. kyou desu to, <window> de oukagai dekimasu', 'Certainly. Today I could come <window>.'), 'take-window', { simpler: u('<window>はどうですか？', '<window> wa dou desu ka', 'How about <window>?') }),
    learner(
      'take-window',
      'That suits you. Take the time they offered',
      [
        ok('window', u('じゃあ、<window>でお{願|ねが}いします。', 'jaa, <window> de onegaishimasu', '<Window>, then, please.'), 'window-ok', ['de-onegaishimasu']),
        ...oks('window-fine', 'window-ok', [], u('<window>で{大丈夫|だいじょうぶ}です。', '<window> de daijoubu desu', '<Window> is fine.'), u('<window>ですね。お{願|ねが}いします。', '<window> desu ne. onegaishimasu', '<Window>, right? Yes, please.')),
      ],
      ['They gave a start and an end: 〜から〜. Say both, then でお願いします.', 'de-onegaishimasu', 'じゃあ、<window>…'],
      rescue(u('では、<window>に{伺|うかが}いますね。', 'dewa, <window> ni ukagaimasu ne', "I'll come <window>, then."), 'window-ok'),
      { keys: ['<window>'] },
    ),
    partner('window-ok', u('かしこまりました。ご{在宅|ざいたく}でいらっしゃいますね？', 'kashikomarimashita. gozaitaku de irasshaimasu ne', 'Certainly. You will be at home, won’t you?'), 'be-home', { simpler: u('{家|いえ}にいますか？', 'ie ni imasu ka', 'Will you be at home?') }),
    learner(
      'be-home',
      'They want to know someone will be in. You will',
      [
        ...oks('home', 'leave', [], u('はい、{家|いえ}にいます。', 'hai, ie ni imasu', "Yes, I'll be at home."), u('はい、います。', 'hai, imasu', 'Yes, I will be.'), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine.")),
        ok('home-please', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'leave', ['onegaishimasu']),
      ],
      ['ご在宅 is “at home”. For people, it’s います.', null, 'はい、{家|いえ}に…'],
      rescue(u('では、{後|のち}ほど{伺|うかが}います。', 'dewa, nochihodo ukagaimasu', "I'll be with you later, then."), 'leave'),
    ),

    partner('wrong-door', u('こんにちは。<neighbour>{様|さま}でいらっしゃいますか？', 'konnichiwa. <neighbour> sama de irasshaimasu ka', 'Hello. Are you <neighbour>?'), 'not-me', { simpler: u('<neighbour>さんですか？', '<neighbour> san desu ka', 'Are you <neighbour>?') }),
    learner(
      'not-me',
      'Somebody else’s name. Put them right',
      [
        ...oks('not-me', 'next-door', [], u('いいえ、{違|ちが}います。', 'iie, chigaimasu', "No, I'm not."), u('いいえ、<me>です。', 'iie, <me> desu', "No, I'm <me>."), u('いいえ、{違|ちが}います。<me>です。', 'iie, chigaimasu. <me> desu', "No, I'm not. I'm <me>."), u('{違|ちが}います。', 'chigaimasu', "I'm not.")),
      ],
      ['“It’s different” is how you say “no, that’s wrong”: 違います.', null, 'いいえ、…'],
      rescue(u('あ、<me>{様|さま}ですね。', 'a, <me> sama desu ne', 'Oh, you are <me>.'), 'next-door'),
    ),
    partner('next-door', u('{失礼|しつれい}しました。<neighbour>{様|さま}は、お{隣|となり}でしょうか？', 'shitsurei shimashita. <neighbour> sama wa, otonari deshou ka', 'I beg your pardon. Would <neighbour> be next door?'), 'say-next-door', { simpler: u('<neighbour>さんは{隣|となり}ですか？', '<neighbour> san wa tonari desu ka', 'Is <neighbour> next door?') }),
    learner(
      'say-next-door',
      'You think so. Say that, or that you don’t know',
      [
        ...oks('think', 'leave', [], u('はい、{隣|となり}だと{思|おも}います。', 'hai, tonari da to omoimasu', "Yes, I think it's next door."), u('はい、そうだと{思|おも}います。', 'hai, sou da to omoimasu', 'Yes, I think so.'), u('はい、{隣|となり}です。', 'hai, tonari desu', "Yes, it's next door.")),
        ...oks('dont-know', 'leave', [], u('すみません、わかりません。', 'sumimasen, wakarimasen', "Sorry, I don't know."), u('すみません、ちょっとわかりません。', 'sumimasen, chotto wakarimasen', "Sorry, I'm not sure.")),
      ],
      ['隣 is next door. “I think” goes at the end: と思います.', null, 'はい、{隣|となり}…'],
      rescue(u('{行|い}ってみますね。', 'itte mimasu ne', "I'll go and try."), 'leave'),
    ),
  ],
  twists: [
    { id: 'cant-come', briefing: 'The bell goes while you’re on a call. You can’t come to the door.', startTurnId: 'busy' },
    { id: 'missed', briefing: 'There’s a slip in your letterbox: you missed the courier. You ring the number on it.', startTurnId: 'driver' },
    { id: 'wrong-door', briefing: 'The courier is holding a parcel that isn’t yours.', startTurnId: 'wrong-door' },
  ],
};

export default delivery;
