import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, payment, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const postOffice: Scenario = {
  id: 'post-office',
  briefing: 'You have a parcel for a friend in <country>, with <contents> in it. Send it <mail>, and find out the cost and how long it takes.',
  partner: { name: '{窓口|まどぐち}の{人|ひと}', role: 'Post office counter', register: 'keigo' },
  registerNote: 'Counter staff use set polite phrases. Listen for the noun (中身, 航空便, 料金) and answer with a noun and です.',
  tips: [
    'Take a number from the machine by the door, and wait for it to be called.',
    'Parcels abroad need a customs form, usually filled in on your phone beforehand.',
    'Post offices have cash machines that take most cards from abroad.',
  ],
  slots: [
    slot('country', v('カナダ', 'kanada', 'Canada'), v('イギリス', 'igirisu', 'Britain'), v('ニュージーランド', 'nyuujiirando', 'New Zealand'), v('オーストラリア', 'oosutoraria', 'Australia')),
    slot('contents', v('お{菓子|かし}', 'okashi', 'sweets'), v('{服|ふく}', 'fuku', 'clothes'), v('{本|ほん}', 'hon', 'books'), v('おもちゃ', 'omocha', 'toys')),
    slot(
      'mail',
      v('{航空便|こうくうびん}', 'koukuubin', 'by air', { days: v('{一週間|いっしゅうかん}', 'isshuukan', 'a week') }),
      v('{船便|ふなびん}', 'funabin', 'by sea', { days: v('{二|に}か{月|げつ}', 'nikagetsu', 'two months') }),
    ),
    slot('price', v('{三千二百円|さんぜんにひゃくえん}', 'sanzen nihyakuen', '3,200 yen'), v('{二千五百円|にせんごひゃくえん}', 'nisen gohyakuen', '2,500 yen'), v('{四千百円|よんせんひゃくえん}', 'yonsen hyakuen', '4,100 yen')),
    slot('sheets', v('{五枚|ごまい}', 'gomai', 'five'), v('{三枚|さんまい}', 'sanmai', 'three'), v('{十枚|じゅうまい}', 'juumai', 'ten')),
    slot('stampCost', v('{五百円|ごひゃくえん}', 'gohyakuen', '500 yen'), v('{三百円|さんびゃくえん}', 'sanbyakuen', '300 yen'), v('{千円|せんえん}', 'sen en', '1,000 yen')),
    payment,
    way('afterContents', 'which-mail', 'form'),
  ],
  introduces: [
    chunk('wo-okuritai', '〜を{送|おく}りたいんですが', '〜 wo okuritai ndesu ga', "I'd like to send 〜", 'What you send takes を, where it goes takes に. The trailing が hands over to them.', [u('{荷物|にもつ}を{送|おく}りたいんですが。', 'nimotsu wo okuritai ndesu ga', "I'd like to send a parcel.")]),
    chunk('wa-ikura-desu-ka', '〜はいくらですか', '〜 wa ikura desu ka', 'How much is 〜?', 'On its own, いくらですか is enough when you both know what you mean.', [u('これはいくらですか？', 'kore wa ikura desu ka', 'How much is this?')]),
    chunk('nannichi-kurai', '{何日|なんにち}くらいで〜', 'nannichi kurai de 〜', 'In about how many days…?', 'で after a length of time is “within”. くらい and ぐらい are the same word.', [u('{何日|なんにち}くらいで{着|つ}きますか？', 'nannichi kurai de tsukimasu ka', 'In about how many days will it arrive?')]),
  ],
  reviews: ['de-onegaishimasu', 'onegaishimasu', 'demo-ii-desu-ka', 'daijoubu-desu', 'desu-ne'],
  drills: [
    listenFor('catch-contents', ['wo-okuritai'], 'What are they asking about?', u('{中身|なかみ}は{何|なん}ですか？', 'nakami wa nan desu ka', "What's inside?"), ['What is in the parcel', 'Where it is going', 'Who it is for'], 0),
    shadow('shadow-send', ['wo-okuritai'], 'Say you want to send a parcel.', u('{荷物|にもつ}を{送|おく}りたいんですが。', 'nimotsu wo okuritai ndesu ga', "I'd like to send a parcel.")),
    build('build-letter', ['wo-okuritai'], 'You have a letter for <country>.', u('{手紙|てがみ}を<country>に{送|おく}りたいんですが。', 'tegami wo <country> ni okuritai ndesu ga', "I'd like to send a letter to <country>."), ['{手紙|てがみ}', 'を', '<country>', 'に', '{送|おく}りたいんですが'], ['で', 'が'], 'を for what you send, に for where it is going.', [u('<country>に{手紙|てがみ}を{送|おく}りたいんですが。', '<country> ni tegami wo okuritai ndesu ga', "I'd like to send a letter to <country>.")]),
    build('build-days', ['nannichi-kurai'], 'Ask how many days it takes to get there.', u('{何日|なんにち}くらいで{着|つ}きますか？', 'nannichi kurai de tsukimasu ka', 'In about how many days will it arrive?'), ['{何日|なんにち}', 'くらい', 'で', '{着|つ}きますか'], ['に', 'を'], 'で after a length of time is “within”. に would pin a point in time.'),
    swap('swap-price', ['wa-ikura-desu-ka'], 'Now ask the price of this stamp.', '〜はいくらですか', u('この{箱|はこ}はいくらですか？', 'kono hako wa ikura desu ka', 'How much is this box?'), u('この{切手|きって}はいくらですか？', 'kono kitte wa ikura desu ka', 'How much is this stamp?')),
    respond('respond-contents', ['wo-okuritai'], 'There are <contents> in it.', u('{中身|なかみ}は{何|なん}ですか？', 'nakami wa nan desu ka', "What's inside?"), u('<contents>です。', '<contents> desu', '<Contents>.')),
    shadow('shadow-much', ['wa-ikura-desu-ka'], 'Ask what it comes to.', u('いくらですか？', 'ikura desu ka', 'How much is it?')),
  ],
  recalls: [
    recall('send-case', ['wo-okuritai'], 'Your suitcase is too heavy for the train. At a convenience store counter, say you’d like to send it.', u('スーツケースを{送|おく}りたいんですが。', 'suutsukeesu wo okuritai ndesu ga', "I'd like to send a suitcase."), [u('すみません、スーツケースを{送|おく}りたいんですが。', 'sumimasen, suutsukeesu wo okuritai ndesu ga', "Hello, I'd like to send a suitcase."), u('このスーツケースを{送|おく}りたいんですが。', 'kono suutsukeesu wo okuritai ndesu ga', "I'd like to send this suitcase.")]),
    recall('send-abroad', ['wo-okuritai'], 'At the counter with a present for a friend in <country>. Start.', u('これを<country>に{送|おく}りたいんですが。', 'kore wo <country> ni okuritai ndesu ga', "I'd like to send this to <country>."), [u('<country>に{荷物|にもつ}を{送|おく}りたいんですが。', '<country> ni nimotsu wo okuritai ndesu ga', "I'd like to send a parcel to <country>."), u('<country>にプレゼントを{送|おく}りたいんですが。', '<country> ni purezento wo okuritai ndesu ga', "I'd like to send a present to <country>."), u('<country>にこれを{送|おく}りたいんですが。', '<country> ni kore wo okuritai ndesu ga', "I'd like to send this to <country>.")]),
    recall('much-cup', ['wa-ikura-desu-ka'], 'A flea market, a lovely cup, no price on it.', u('これはいくらですか？', 'kore wa ikura desu ka', 'How much is this?'), [u('このカップはいくらですか？', 'kono kappu wa ikura desu ka', 'How much is this cup?'), u('すみません、これはいくらですか？', 'sumimasen, kore wa ikura desu ka', 'Excuse me, how much is this?'), u('いくらですか？', 'ikura desu ka', 'How much is it?')]),
    recall('much-ticket', ['wa-ikura-desu-ka'], 'At the zoo gate. Ask the price of a ticket for a child.', u('{子|こ}どもはいくらですか？', 'kodomo wa ikura desu ka', 'How much is it for a child?'), [u('{子|こ}どものチケットはいくらですか？', 'kodomo no chiketto wa ikura desu ka', 'How much is a child’s ticket?'), u('チケットはいくらですか？', 'chiketto wa ikura desu ka', 'How much is a ticket?')]),
    recall('days-glasses', ['nannichi-kurai'], 'You order new glasses. Ask roughly how many days until they’re ready.', u('{何日|なんにち}くらいでできますか？', 'nannichi kurai de dekimasu ka', 'In about how many days will they be ready?'), [u('{何日|なんにち}くらいかかりますか？', 'nannichi kurai kakarimasu ka', 'About how many days does it take?'), u('いつできますか？', 'itsu dekimasu ka', 'When will they be ready?')]),
    recall('days-arrive', ['nannichi-kurai'], 'A shop will post your order home. Ask about how many days it will be.', u('{何日|なんにち}くらいで{着|つ}きますか？', 'nannichi kurai de tsukimasu ka', 'In about how many days will it arrive?'), [u('{何日|なんにち}くらいで{届|とど}きますか？', 'nannichi kurai de todokimasu ka', 'In about how many days will it be delivered?'), u('{何日|なんにち}くらいかかりますか？', 'nannichi kurai kakarimasu ka', 'About how many days does it take?')]),
  ],
  startTurnId: 'next-please',
  turns: [
    partner('next-please', u('{次|つぎ}の{方|かた}、どうぞ。', 'tsugi no kata, douzo', 'Next, please.'), 'say-send', { variants: [u('お{待|ま}たせいたしました。どうぞ。', 'omatase itashimashita. douzo', 'Thank you for waiting. Go ahead.')], simpler: u('はい、どうぞ。', 'hai, douzo', 'Yes, go ahead.') }),
    learner(
      'say-send',
      'Say you’d like to send this parcel to <country>',
      [
        ...oks('send', 'contents', ['wo-okuritai'], u('この{荷物|にもつ}を<country>に{送|おく}りたいんですが。', 'kono nimotsu wo <country> ni okuritai ndesu ga', "I'd like to send this parcel to <country>."), u('<country>に{荷物|にもつ}を{送|おく}りたいんですが。', '<country> ni nimotsu wo okuritai ndesu ga', "I'd like to send a parcel to <country>."), u('これを<country>に{送|おく}りたいんですが。', 'kore wo <country> ni okuritai ndesu ga', "I'd like to send this to <country>.")),
        ok('send-please', u('<country>までお{願|ねが}いします。', '<country> made onegaishimasu', 'To <country>, please.'), 'contents'),
        meh('send-tai', u('<country>に{荷物|にもつ}を{送|おく}りたいです。', '<country> ni nimotsu wo okuritai desu', 'I want to send a parcel to <country>.'), 'contents', 'Clear. んですが at the end makes it a request instead of a wish.', ['wo-okuritai']),
      ],
      ['The parcel, を, the country, に, “want to send”.', 'wo-okuritai', 'この{荷物|にもつ}を…'],
      rescue(u('{海外|かいがい}へお{送|おく}りですか？', 'kaigai e ookuri desu ka', 'Are you sending it abroad?'), 'contents'),
    ),
    partner('contents', u('<country>ですね。{中身|なかみ}は{何|なん}でしょうか？', '<country> desu ne. nakami wa nan deshou ka', '<Country>. What is inside?'), 'say-contents', { simpler: u('{中|なか}は{何|なん}ですか？', 'naka wa nan desu ka', "What's in it?") }),
    learner(
      'say-contents',
      'Tell them what’s in it: <contents>',
      [
        ...oks('contents', '<afterContents>', [], u('<contents>です。', '<contents> desu', '<Contents>.'), u('{中身|なかみ}は<contents>です。', 'nakami wa <contents> desu', "There are <contents> inside."), u('<contents>が{入|はい}っています。', '<contents> ga haitte imasu', 'There are <contents> in it.')),
      ],
      ['One noun and です.', null, '<contents>…'],
      rescue(u('<contents>ですか？', '<contents> desu ka', '<Contents>?'), '<afterContents>'),
    ),
    partner('form', u('では、こちらにお{名前|なまえ}とご{住所|じゅうしょ}をお{書|か}きください。', 'dewa, kochira ni onamae to gojuusho wo okaki kudasai', 'Then please write your name and address here.'), 'borrow-pen', { simpler: u('ここに{名前|なまえ}を{書|か}いてください。', 'koko ni namae wo kaite kudasai', 'Write your name here, please.') }),
    learner(
      'borrow-pen',
      'They want you to write something, and you have nothing to write with',
      [
        ...oks('pen', 'pen-here', [], u('すみません、ペンはありますか？', 'sumimasen, pen wa arimasu ka', 'Sorry, do you have a pen?'), u('ペンはありますか？', 'pen wa arimasu ka', 'Do you have a pen?'), u('ペンを{借|か}りてもいいですか？', 'pen wo karite mo ii desu ka', 'May I borrow a pen?'), u('ペンを{貸|か}してもらえますか？', 'pen wo kashite moraemasu ka', 'Could you lend me a pen?')),
      ],
      ['ペン is a pen. Ask if they have one.', null, 'すみません、ペン…'],
      rescue(u('ペンはこちらにございます。', 'pen wa kochira ni gozaimasu', 'There is a pen here.'), 'pen-here'),
    ),
    partner('pen-here', u('はい、どうぞお{使|つか}いください。…はい、ありがとうございます。', 'hai, douzo otsukai kudasai. hai, arigatou gozaimasu', 'Here, please use this one. … Yes, thank you.'), 'form-done'),
    learner(
      'form-done',
      'Give the pen back with a thank you',
      [
        ...oks('done', 'which-mail', [], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you.'), u('はい、どうぞ。ありがとうございました。', 'hai, douzo. arigatou gozaimashita', 'Here you are. Thank you.')),
      ],
      ['A thank you, and it’s done.', null, 'ありがとう…'],
      rescue(u('{書|か}けましたね。', 'kakemashita ne', "You've filled it in."), 'which-mail'),
    ),
    partner('which-mail', u('{航空便|こうくうびん}と{船便|ふなびん}がございますが、どちらになさいますか？', 'koukuubin to funabin ga gozaimasu ga, dochira ni nasaimasu ka', 'We have air mail and sea mail. Which would you like?'), 'say-mail', { simpler: u('{飛行機|ひこうき}ですか、{船|ふね}ですか？', 'hikouki desu ka, fune desu ka', 'By plane or by ship?') }),
    learner(
      'say-mail',
      'Send it <mail>',
      [
        ok('mail', u('<mail>でお{願|ねが}いします。', '<mail> de onegaishimasu', '<Mail>, please.'), 'weigh', ['de-onegaishimasu']),
        ...oks('mail-short', 'weigh', [], u('<mail>で。', '<mail> de', '<Mail>.'), u('<mail>にします。', '<mail> ni shimasu', "I'll send it <mail>.")),
      ],
      ['便 is a service: 航空便 flies, 船便 sails. Then で.', 'de-onegaishimasu', '<mail>…'],
      rescue(u('<mail>がよろしいですか？', '<mail> ga yoroshii desu ka', '<Mail>, is it?'), 'weigh'),
    ),
    partner('weigh', u('では、{重|おも}さを{量|はか}りますね。', 'dewa, omosa wo hakarimasu ne', "I'll weigh it, then."), 'ask-price'),
    learner(
      'ask-price',
      'Ask what it costs',
      [
        ...oks('much', 'price', ['wa-ikura-desu-ka'], u('いくらですか？', 'ikura desu ka', 'How much is it?'), u('<mail>はいくらですか？', '<mail> wa ikura desu ka', 'How much is it <mail>?'), u('いくらかかりますか？', 'ikura kakarimasu ka', 'How much does it cost?'), u('いくらになりますか？', 'ikura ni narimasu ka', 'What does it come to?')),
      ],
      ['The shortest question in any shop.', 'wa-ikura-desu-ka', 'いくら…'],
      rescue(u('{料金|りょうきん}ですね。', 'ryoukin desu ne', 'You mean the cost.'), 'price'),
    ),
    partner('price', u('<price>でございます。', '<price> de gozaimasu', "That's <price>."), 'ask-days', { variants: [u('こちらですと、<price>になります。', 'kochira desu to, <price> ni narimasu', 'For this one, that comes to <price>.')], simpler: u('<price>です。', '<price> desu', '<price>.') }),
    learner(
      'ask-days',
      'Ask about how many days it takes to arrive',
      [
        ...oks('days', 'days', ['nannichi-kurai'], u('{何日|なんにち}くらいで{着|つ}きますか？', 'nannichi kurai de tsukimasu ka', 'In about how many days will it arrive?'), u('{何日|なんにち}くらいで{届|とど}きますか？', 'nannichi kurai de todokimasu ka', 'In about how many days will it be delivered?'), u('{何日|なんにち}くらいかかりますか？', 'nannichi kurai kakarimasu ka', 'About how many days does it take?')),
        ...oks('when', 'days', [], u('いつ{着|つ}きますか？', 'itsu tsukimasu ka', 'When will it arrive?'), u('どのくらいかかりますか？', 'dono kurai kakarimasu ka', 'How long does it take?')),
      ],
      ['“In about how many days?” Then “arrive”, 着きます.', 'nannichi-kurai', '{何日|なんにち}…'],
      rescue(u('{到着|とうちゃく}までの{日数|にっすう}ですね。', 'touchaku made no nissuu desu ne', 'You mean how many days it takes.'), 'days'),
    ),
    partner('days', u('<mail>ですと、だいたい<mail.days>くらいですね。', '<mail> desu to, daitai <mail.days> kurai desu ne', '<Mail>, it takes about <mail.days>.'), 'check-days', { simpler: u('<mail.days>くらいです。', '<mail.days> kurai desu', 'About <mail.days>.') }),
    learner(
      'check-days',
      'Check how long they said',
      [
        ...oks('days-check', 'pay-how', ['desu-ne'], u('<mail.days>くらいですね。', '<mail.days> kurai desu ne', 'About <mail.days>, right?'), u('<mail.days>ですね。', '<mail.days> desu ne', '<Mail.days>, right?'), u('<mail.days>ですね。わかりました。', '<mail.days> desu ne. wakarimashita', '<Mail.days>, right? Got it.')),
      ],
      ['A week is 一週間, a month 一か月. Say theirs back with ですね.', 'desu-ne', '<mail.days>…'],
      rescue(u('<mail.days>ほどでございます。', '<mail.days> hodo de gozaimasu', "It's about <mail.days>."), 'pay-how'),
      { keys: ['<mail.days>'] },
    ),
    partner('pay-how', u('はい。お{支払|しはら}い{方法|ほうほう}はどうなさいますか？', 'hai. oshiharai houhou wa dou nasaimasu ka', 'Yes. How would you like to pay?'), 'pay'),
    learner(
      'pay',
      'Pay <pay>',
      [
        ok('pay', u('<pay>でお{願|ねが}いします。', '<pay> de onegaishimasu', '<Pay>, please.'), 'done', ['de-onegaishimasu']),
        ...oks('pay-short', 'done', [], u('<pay>で。', '<pay> de', '<Pay>.'), u('<pay>で{払|はら}います。', '<pay> de haraimasu', "I'll pay <pay>.")),
      ],
      ['How you pay, then で.', 'de-onegaishimasu', '<pay>で…'],
      rescue(u('<pay>でよろしいですか？', '<pay> de yoroshii desu ka', '<Pay>, is it?'), 'done'),
    ),
    partner('done', u('ありがとうございます。では、お{預|あず}かりいたします。', 'arigatou gozaimasu. dewa, oazukari itashimasu', "Thank you. We'll take it from here."), null),

    partner('stamps', u('いらっしゃいませ。{切手|きって}でしょうか？', 'irasshaimase. kitte deshou ka', 'Hello. Is it stamps you need?'), 'ask-stamps', { simpler: u('{切手|きって}ですか？', 'kitte desu ka', 'Stamps?') }),
    learner(
      'ask-stamps',
      'Yes: <sheets> of them, please',
      [
        ...oks('stamps', 'stamp-total', [], u('はい、{切手|きって}を<sheets>ください。', 'hai, kitte wo <sheets> kudasai', 'Yes, <sheets> stamps, please.'), u('{切手|きって}を<sheets>お{願|ねが}いします。', 'kitte wo <sheets> onegaishimasu', '<Sheets> stamps, please.'), u('はい、<sheets>ください。', 'hai, <sheets> kudasai', 'Yes, <sheets>, please.')),
        ok('stamps-please', u('はい、<sheets>お{願|ねが}いします。', 'hai, <sheets> onegaishimasu', 'Yes, <sheets>, please.'), 'stamp-total', ['onegaishimasu']),
      ],
      ['Flat things are counted in 枚: いちまい, にまい, さんまい…', 'onegaishimasu', '{切手|きって}を…'],
      rescue(u('<sheets>でよろしいですか？', '<sheets> de yoroshii desu ka', '<Sheets>, is it?'), 'stamp-total'),
    ),
    partner('stamp-total', u('<sheets>で、<stampCost>でございます。', '<sheets> de, <stampCost> de gozaimasu', "<Sheets>. That's <stampCost>."), 'check-total', { simpler: u('<stampCost>です。', '<stampCost> desu', '<stampCost>.') }),
    learner(
      'check-total',
      'Check the price as you find your purse',
      [
        ...oks('total', 'how-far', ['desu-ne'], u('<stampCost>ですね。', '<stampCost> desu ne', '<stampCost>, right?'), u('はい、<stampCost>ですね。', 'hai, <stampCost> desu ne', 'Yes, <stampCost>, right?'), u('<stampCost>ですね。はい、どうぞ。', '<stampCost> desu ne. hai, douzo', '<stampCost>, right? Here you are.')),
      ],
      ['Say the price back with ですね.', 'desu-ne', '<stampCost>…'],
      rescue(u('<stampCost>お{願|ねが}いいたします。', '<stampCost> onegai itashimasu', '<stampCost>, please.'), 'how-far'),
      { keys: ['<stampCost>'] },
    ),
    partner('how-far', u('ちょうどいただきます。ほかにご{用件|ようけん}はございますか？', 'choudo itadakimasu. hoka ni goyouken wa gozaimasu ka', 'Exactly right, thank you. Is there anything else?'), 'ask-card', { simpler: u('ほかにありますか？', 'hoka ni arimasu ka', 'Anything else?') }),
    learner(
      'ask-card',
      'You also have a postcard for <country>. Ask how much that is',
      [
        ...oks('card', 'card-price', ['wa-ikura-desu-ka'], u('<country>までの{葉書|はがき}はいくらですか？', '<country> made no hagaki wa ikura desu ka', 'How much is a postcard to <country>?'), u('<country>まで、{葉書|はがき}はいくらですか？', '<country> made, hagaki wa ikura desu ka', 'How much is a postcard to <country>?'), u('この{葉書|はがき}はいくらですか？', 'kono hagaki wa ikura desu ka', 'How much is this postcard?')),
      ],
      ['A postcard is 葉書. As far as is まで.', 'wa-ikura-desu-ka', '<country>まで…'],
      rescue(u('{葉書|はがき}でしょうか？', 'hagaki deshou ka', 'A postcard?'), 'card-price'),
    ),
    partner('card-price', u('{葉書|はがき}は、どの{国|くに}でも{百円|ひゃくえん}です。', 'hagaki wa, dono kuni demo hyakuen desu', 'Postcards are 100 yen to any country.'), null),

    partner('battery', u('{中|なか}に、{電池|でんち}は{入|はい}っていませんか？', 'naka ni, denchi wa haitte imasen ka', 'There are no batteries inside, are there?'), 'no-battery', { simpler: u('{電池|でんち}はありますか？', 'denchi wa arimasu ka', 'Are there any batteries?') }),
    learner(
      'no-battery',
      'They ask about something you can’t post. There is none in there',
      [
        ...oks('none', 'spray', [], u('はい、{入|はい}っていません。', 'hai, haitte imasen', "That's right, there aren't any."), u('いいえ、{入|はい}っていません。', 'iie, haitte imasen', "No, there aren't any."), u('{入|はい}っていません。', 'haitte imasen', "There aren't any.")),
        ...oks('none-nai', 'spray', [], u('ありません。', 'arimasen', 'There are none.'), u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "It's all right.")),
      ],
      ['電池 are batteries. To a “not…?” question, はい agrees: “right, there aren’t”.', null, '{入|はい}って…'],
      rescue(u('{入|はい}っていなければ、{大丈夫|だいじょうぶ}です。', 'haitte inakereba, daijoubu desu', "If there aren't any, that's fine."), 'spray'),
    ),
    partner('spray', u('{香水|こうすい}やスプレーも{入|はい}っていませんね？', 'kousui ya supuree mo haitte imasen ne', 'And no perfume or sprays?'), 'no-spray', { simpler: u('スプレーはありませんね？', 'supuree wa arimasen ne', 'No sprays?') }),
    learner(
      'no-spray',
      'None of that either. Say what is in it: <contents>, nothing else',
      [
        ...oks('only', 'which-mail', [], u('はい、<contents>だけです。', 'hai, <contents> dake desu', 'Right, only <contents>.'), u('<contents>だけです。', '<contents> dake desu', 'Only <contents>.'), u('{入|はい}っていません。<contents>だけです。', 'haitte imasen. <contents> dake desu', 'There are none. Only <contents>.')),
      ],
      ['だけ is “only”, and it goes after the word.', null, '<contents>だけ…'],
      rescue(u('<contents>だけですね。', '<contents> dake desu ne', 'Only <contents>, then.'), 'which-mail'),
    ),

    partner('pickup', u('お{荷物|にもつ}のお{受|う}け{取|と}りですか？', 'onimotsu no ouketori desu ka', 'Are you here to collect a parcel?'), 'say-pickup', { simpler: u('{荷物|にもつ}を{取|と}りに{来|き}ましたか？', 'nimotsu wo tori ni kimashita ka', 'Have you come for a parcel?') }),
    learner(
      'say-pickup',
      'You have come with a slip from your letterbox. Say yes, please',
      [
        ok('please', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'id', ['onegaishimasu']),
        ...oks('pickup', 'id', [], u('はい、{荷物|にもつ}を{受|う}け{取|と}りに{来|き}ました。', 'hai, nimotsu wo uketori ni kimashita', "Yes, I've come to collect a parcel."), u('はい、そうです。', 'hai, sou desu', "Yes, that's right.")),
      ],
      ['受け取り is collecting. A yes will do.', 'onegaishimasu', 'はい、…'],
      rescue(u('{不在票|ふざいひょう}をお{持|も}ちですね。', 'fuzaihyou wo omochi desu ne', 'You have the slip, I see.'), 'id'),
    ),
    partner('id', u('{運転免許証|うんてんめんきょしょう}をお{持|も}ちですか？', 'unten menkyoshou wo omochi desu ka', 'Do you have your driving licence?'), 'offer-passport', { simpler: u('{免許証|めんきょしょう}はありますか？', 'menkyoshou wa arimasu ka', 'Do you have a licence?') }),
    learner(
      'offer-passport',
      'They want a driving licence. You only have your passport. Would that do?',
      [
        ...oks('passport', 'id-ok', ['demo-ii-desu-ka'], u('パスポートでもいいですか？', 'pasupooto demo ii desu ka', 'Would my passport do?'), u('すみません、パスポートでもいいですか？', 'sumimasen, pasupooto demo ii desu ka', 'Sorry, would my passport do?'), u('パスポートでも{大丈夫|だいじょうぶ}ですか？', 'pasupooto demo daijoubu desu ka', 'Is my passport all right?')),
        ok('have-passport', u('パスポートならあります。', 'pasupooto nara arimasu', 'I do have a passport.'), 'id-ok'),
      ],
      ['The courier’s question, with パスポート in it.', 'demo-ii-desu-ka', 'パスポート…'],
      rescue(u('パスポートでも{結構|けっこう}ですよ。', 'pasupooto demo kekkou desu yo', 'A passport is fine too.'), 'id-ok'),
    ),
    partner('id-ok', u('はい、{結構|けっこう}です。…こちらのお{荷物|にもつ}ですね。サインをお{願|ねが}いします。', 'hai, kekkou desu. kochira no onimotsu desu ne. sain wo onegaishimasu', "Yes, that's fine. … This is your parcel. Please sign here."), 'sign-here', { simpler: u('サインをお{願|ねが}いします。', 'sain wo onegaishimasu', 'Please sign.') }),
    learner(
      'sign-here',
      'Sign where they point, and check it’s the right spot',
      [
        ...oks('here', 'collected', [], u('ここですか？', 'koko desu ka', 'Here?'), u('はい、ここですね。', 'hai, koko desu ne', 'Yes, here, right?'), u('ここでいいですか？', 'koko de ii desu ka', 'Is here all right?')),
        ok('yes', u('はい、わかりました。', 'hai, wakarimashita', 'Yes, all right.'), 'collected'),
      ],
      ['Point and ask: “here?”', null, 'ここ…'],
      rescue(u('ここにお{願|ねが}いします。', 'koko ni onegaishimasu', 'Here, please.'), 'collected'),
    ),
    partner('collected', u('はい、ありがとうございます。お{気|き}をつけて。', 'hai, arigatou gozaimasu. oki wo tsukete', 'Yes, thank you. Take care.'), null),
  ],
  twists: [
    { id: 'stamps', briefing: 'You’re only after some stamps this time.', startTurnId: 'stamps' },
    { id: 'not-allowed', briefing: 'The parcel is on the counter, and they want to be sure about what’s inside.', startTurnId: 'battery' },
    { id: 'collect', briefing: 'A parcel came while you were out. You’ve come to collect it.', startTurnId: 'pickup' },
  ],
};

export default postOffice;
