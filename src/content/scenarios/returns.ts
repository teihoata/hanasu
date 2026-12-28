import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const returns: Scenario = {
  id: 'returns',
  briefing: 'You bought <item> <when>, and <item.trouble>. Take it back and ask for <want>.',
  partner: { name: 'サービスカウンターの{人|ひと}', role: 'Customer service desk', register: 'keigo' },
  registerNote: 'The desk will apologise a lot, in thick keigo. You can be plain and calm: say what is wrong with んです.',
  tips: [
    'Keep the receipt and the box. Many shops ask for both.',
    'Changed your mind? Shops here often say no. A fault is a different matter.',
    'Explaining with んです sounds like a reason; 壊れています alone can sound like a complaint.',
  ],
  slots: [
    slot(
      'item',
      v('イヤホン', 'iyahon', 'some earphones', { trouble: v('{音|おと}が{出|で}ないんです', 'oto ga denai ndesu', 'there’s no sound'), plain: v('{音|おと}が{出|で}ません', 'oto ga demasen', 'there’s no sound') }),
      v('ライト', 'raito', 'a lamp', { trouble: v('つかないんです', 'tsukanai ndesu', 'it won’t come on'), plain: v('つきません', 'tsukimasen', 'it doesn’t come on') }),
      v('{時計|とけい}', 'tokei', 'a clock', { trouble: v('{動|うご}かないんです', 'ugokanai ndesu', 'it doesn’t go'), plain: v('{動|うご}きません', 'ugokimasen', 'it doesn’t go') }),
      v('{傘|かさ}', 'kasa', 'an umbrella', { trouble: v('{開|ひら}かないんです', 'hirakanai ndesu', 'it won’t open'), plain: v('{開|ひら}きません', 'hirakimasen', 'it doesn’t open') }),
    ),
    slot('when', v('{昨日|きのう}', 'kinou', 'yesterday'), v('{先週|せんしゅう}', 'senshuu', 'last week'), v('{三日前|みっかまえ}', 'mikka mae', 'three days ago')),
    slot('want', v('{交換|こうかん}', 'koukan', 'another one', { ask: v('{交換|こうかん}', 'koukan', 'exchange it') }), v('{返金|へんきん}', 'henkin', 'your money back', { ask: v('{返金|へんきん}', 'henkin', 'get a refund') })),
    slot('wait', v('{五分|ごふん}', 'gofun', 'five minutes'), v('{十分|じゅっぷん}', 'juppun', 'ten minutes'), v('{三分|さんぷん}', 'sanpun', 'three minutes')),
    slot('colour', v('{黒|くろ}', 'kuro', 'black'), v('{青|あお}', 'ao', 'blue'), v('{赤|あか}', 'aka', 'red'), v('{緑|みどり}', 'midori', 'green')),
    slot('fit', v('{小|ちい}さい', 'chiisai', 'too small', { other: v('{大|おお}きい', 'ookii', 'bigger') }), v('{大|おお}きい', 'ookii', 'too big', { other: v('{小|ちい}さい', 'chiisai', 'smaller') })),
    slot('room', v('エレベーターの{横|よこ}', 'erebeetaa no yoko', 'beside the lift'), v('{階段|かいだん}の{前|まえ}', 'kaidan no mae', 'in front of the stairs'), v('レジの{隣|となり}', 'reji no tonari', 'next to the till')),
    way('afterReceipt', 'checked', 'used'),
  ],
  introduces: [
    chunk('henpin-shitai', '{返品|へんぴん}したいんですが', 'henpin shitai ndesu ga', "I'd like to return this", 'Your business, then a trailing が. The desk takes over from there.', [u('これを{返品|へんぴん}したいんですが。', 'kore wo henpin shitai ndesu ga', "I'd like to return this.")]),
    chunk('nai-ndesu', '〜ないんです', '〜 nai ndesu', "It won't 〜, you see", 'The plain ない form with んです explains a problem without blaming anyone.', [u('{動|うご}かないんです。', 'ugokanai ndesu', "It doesn't work.")]),
    chunk('dekimasu-ka', '〜できますか', '〜 dekimasu ka', 'Can I 〜?', 'Goes straight onto action nouns: 交換できますか, 予約できますか, 試着できますか.', [u('{交換|こうかん}できますか？', 'koukan dekimasu ka', 'Can I exchange it?')]),
  ],
  reviews: ['mou-sukoshi', 'de-onegaishimasu', 'onegaishimasu', 'demo-ii-desu-ka', 'desu-ne'],
  drills: [
    listenFor('catch-when', ['henpin-shitai'], 'What do they want to know?', u('いつお{買|か}い{上|あ}げになりましたか？', 'itsu okaiage ni narimashita ka', 'When did you buy it?'), ['When you bought it', 'How much it was', 'Why you bought it'], 0),
    shadow('shadow-return', ['henpin-shitai'], 'Say you’d like to take this back.', u('これを{返品|へんぴん}したいんですが。', 'kore wo henpin shitai ndesu ga', "I'd like to return this.")),
    build('build-broken', ['nai-ndesu'], 'There’s no sound. Explain.', u('{音|おと}が{出|で}ないんです。', 'oto ga denai ndesu', "There's no sound."), ['{音|おと}', 'が', '{出|で}ない', 'んです'], ['を', '{出|で}ます'], 'が marks what isn’t happening. ない form before んです, never 出ません.'),
    build('build-exchange', ['dekimasu-ka'], 'Ask if you can swap this one.', u('これは{交換|こうかん}できますか？', 'kore wa koukan dekimasu ka', 'Can I exchange this?'), ['これ', 'は', '{交換|こうかん}', 'できますか'], ['に', 'で'], 'は sets the topic; the action noun goes straight before できますか.', [u('これ、{交換|こうかん}できますか？', 'kore, koukan dekimasu ka', 'Can I exchange this?')]),
    swap('swap-try', ['dekimasu-ka'], 'You’d like to try it on instead.', '〜できますか', u('{交換|こうかん}できますか？', 'koukan dekimasu ka', 'Can I exchange it?'), u('{試着|しちゃく}できますか？', 'shichaku dekimasu ka', 'Can I try it on?')),
    respond('respond-when', ['henpin-shitai'], 'You bought it <when>.', u('いつお{買|か}い{上|あ}げになりましたか？', 'itsu okaiage ni narimashita ka', 'When did you buy it?'), u('<when>です。', '<when> desu', '<When>.'), [u('<when>{買|か}いました。', '<when> kaimashita', 'I bought it <when>.')]),
    shadow('shadow-trouble', ['nai-ndesu'], 'Say what’s wrong: <item.trouble>.', u('<item.trouble>。', '<item.trouble>', '<Item.trouble>.')),
  ],
  recalls: [
    recall('return-shoes', ['henpin-shitai'], 'The shoes you ordered are two different sizes. You’re at the shop’s desk.', u('この{靴|くつ}を{返品|へんぴん}したいんですが。', 'kono kutsu wo henpin shitai ndesu ga', "I'd like to return these shoes."), [u('これを{返品|へんぴん}したいんですが。', 'kore wo henpin shitai ndesu ga', "I'd like to return these."), u('すみません、{返品|へんぴん}したいんですが。', 'sumimasen, henpin shitai ndesu ga', "Excuse me, I'd like to make a return.")]),
    recall('return-item', ['henpin-shitai'], 'You unpack <item> and it’s faulty. Go back and say why you’ve come.', u('これを{返品|へんぴん}したいんですが。', 'kore wo henpin shitai ndesu ga', "I'd like to return this."), [u('{返品|へんぴん}したいんですが。', 'henpin shitai ndesu ga', "I'd like to make a return."), u('この<item>を{返品|へんぴん}したいんですが。', 'kono <item> wo henpin shitai ndesu ga', "I'd like to return this."), u('{返品|へんぴん}できますか？', 'henpin dekimasu ka', 'Can I return this?')]),
    recall('wont-open', ['nai-ndesu'], 'Your hotel room door won’t open. Tell the front desk.', u('ドアが{開|あ}かないんです。', 'doa ga akanai ndesu', "My door won't open."), [u('すみません、ドアが{開|あ}かないんです。', 'sumimasen, doa ga akanai ndesu', "Excuse me, my door won't open."), u('ドアが{開|あ}かないんですが。', 'doa ga akanai ndesu ga', "My door won't open…")]),
    recall('dont-know', ['nai-ndesu'], 'You’re staring at a ticket machine and can’t work it out. Explain to the staff.', u('わからないんです。', 'wakaranai ndesu', "I can't work it out."), [u('すみません、わからないんです。', 'sumimasen, wakaranai ndesu', "Sorry, I can't work it out."), u('{使|つか}い{方|かた}がわからないんです。', 'tsukaikata ga wakaranai ndesu', "I don't know how to use it."), u('すみません、{使|つか}い{方|かた}がわからないんですが。', 'sumimasen, tsukaikata ga wakaranai ndesu ga', "Sorry, I don't know how to use it…")]),
    recall('can-book', ['dekimasu-ka'], 'A restaurant looks full every night. Ask if you can book.', u('{予約|よやく}できますか？', 'yoyaku dekimasu ka', 'Can I book?'), [u('すみません、{予約|よやく}できますか？', 'sumimasen, yoyaku dekimasu ka', 'Excuse me, can I book?'), u('{予約|よやく}はできますか？', 'yoyaku wa dekimasu ka', 'Can I make a booking?')]),
    recall('can-cancel', ['dekimasu-ka'], 'Your plans have changed. Ask the tour desk if you can cancel.', u('キャンセルできますか？', 'kyanseru dekimasu ka', 'Can I cancel?'), [u('すみません、キャンセルできますか？', 'sumimasen, kyanseru dekimasu ka', 'Excuse me, can I cancel?'), u('キャンセルはできますか？', 'kyanseru wa dekimasu ka', 'Is it possible to cancel?')]),
  ],
  startTurnId: 'desk',
  turns: [
    partner('desk', u('いらっしゃいませ。どうなさいましたか？', 'irasshaimase. dou nasaimashita ka', 'Hello. How can I help?'), 'say-return', { variants: [u('お{待|ま}たせいたしました。ご{用件|ようけん}をどうぞ。', 'omatase itashimashita. goyouken wo douzo', 'Thank you for waiting. What can I do for you?')], simpler: u('どうしましたか？', 'dou shimashita ka', 'What is it?') }),
    learner(
      'say-return',
      'Say you’d like to take this back',
      [
        ...oks('return', 'what-wrong', ['henpin-shitai'], u('これを{返品|へんぴん}したいんですが。', 'kore wo henpin shitai ndesu ga', "I'd like to return this."), u('すみません、これを{返品|へんぴん}したいんですが。', 'sumimasen, kore wo henpin shitai ndesu ga', "Excuse me, I'd like to return this."), u('{返品|へんぴん}したいんですが。', 'henpin shitai ndesu ga', "I'd like to make a return.")),
        ok('can-return', u('これ、{返品|へんぴん}できますか？', 'kore, henpin dekimasu ka', 'Can I return this?'), 'what-wrong', ['dekimasu-ka']),
        meh('return-tai', u('これを{返品|へんぴん}したいです。', 'kore wo henpin shitai desu', 'I want to return this.'), 'what-wrong', 'It works, but it sounds flat. んですが invites them to help.', ['henpin-shitai']),
      ],
      ['A return is 返品. Say you’d like to, and trail off.', 'henpin-shitai', 'これを…'],
      rescue(u('ご{返品|へんぴん}でしょうか？', 'gohenpin deshou ka', 'Is it a return?'), 'what-wrong'),
    ),
    partner('what-wrong', u('かしこまりました。{何|なに}か{問題|もんだい}がございましたか？', 'kashikomarimashita. nanika mondai ga gozaimashita ka', 'Certainly. Was there something wrong with it?'), 'say-wrong', { variants: [u('どこか{具合|ぐあい}が{悪|わる}かったでしょうか？', 'dokoka guai ga warukatta deshou ka', 'Was something not working?')], simpler: u('どうして{返品|へんぴん}しますか？', 'doushite henpin shimasu ka', 'Why are you returning it?') }),
    learner(
      'say-wrong',
      'Explain: <item.trouble>',
      [
        ...oks('trouble', 'when-bought', ['nai-ndesu'], u('<item.trouble>。', '<item.trouble>', '<Item.trouble>.'), u('はい、<item.trouble>。', 'hai, <item.trouble>', 'Yes, <item.trouble>.')),
        ok('trouble-plain', u('<item.plain>。', '<item.plain>', '<Item.plain>.'), 'when-bought'),
        meh('broken', u('{壊|こわ}れています。', 'kowarete imasu', "It's broken."), 'when-bought', 'They would understand. Saying what it doesn’t do, with 〜ないんです, helps them more.'),
      ],
      ['What it doesn’t do: a ない form, then んです.', 'nai-ndesu', '<item.trouble>'],
      rescue(u('<item.plain>か？', '<item.plain> ka', 'You mean <item.plain>?'), 'when-bought'),
    ),
    partner('when-bought', u('{大変|たいへん}{申|もう}し{訳|わけ}ございません。いつお{買|か}い{上|あ}げになりましたか？', 'taihen moushiwake gozaimasen. itsu okaiage ni narimashita ka', "I'm terribly sorry. When did you buy it?"), 'say-when', { simpler: u('いつ{買|か}いましたか？', 'itsu kaimashita ka', 'When did you buy it?') }),
    learner(
      'say-when',
      'You bought it <when>',
      [
        ...oks('when', 'receipt', [], u('<when>{買|か}いました。', '<when> kaimashita', 'I bought it <when>.'), u('<when>です。', '<when> desu', '<When>.')),
      ],
      ['お買い上げ is shop talk for buying. A time is enough.', null, '<when>…'],
      rescue(u('{最近|さいきん}でしょうか？', 'saikin deshou ka', 'Was it recently?'), 'receipt'),
    ),
    partner('receipt', u('レシートはお{持|も}ちでしょうか？', 'reshiito wa omochi deshou ka', 'Do you have the receipt?'), 'give-receipt', { simpler: u('レシートはありますか？', 'reshiito wa arimasu ka', 'Do you have the receipt?') }),
    learner(
      'give-receipt',
      'You do. Hand it over',
      [
        ...oks('here', '<afterReceipt>', [], u('はい、どうぞ。', 'hai, douzo', 'Yes, here you are.'), u('はい、あります。', 'hai, arimasu', 'Yes, I do.'), u('はい、これです。', 'hai, kore desu', 'Yes, this is it.'), u('はい、あります。どうぞ。', 'hai, arimasu. douzo', 'Yes, I do. Here you are.')),
      ],
      ['“Here you are” is どうぞ.', null, 'はい、…'],
      rescue(u('こちらですね。', 'kochira desu ne', 'This is it, I see.'), '<afterReceipt>'),
    ),
    partner('used', u('ありがとうございます。もうお{使|つか}いになりましたか？', 'arigatou gozaimasu. mou otsukai ni narimashita ka', 'Thank you. Have you used it at all?'), 'say-used', { simpler: u('もう{使|つか}いましたか？', 'mou tsukaimashita ka', 'Have you used it?') }),
    learner(
      'say-used',
      'They ask if you’ve used it. Only the once',
      [
        ...oks('once', 'checked', [], u('はい、{一回|いっかい}だけ{使|つか}いました。', 'hai, ikkai dake tsukaimashita', 'Yes, I used it just once.'), u('{一回|いっかい}だけ{使|つか}いました。', 'ikkai dake tsukaimashita', 'I used it just once.'), u('{一回|いっかい}だけです。', 'ikkai dake desu', 'Just once.')),
      ],
      ['Once is 一回, and “only” is だけ, after it.', null, '{一回|いっかい}だけ…'],
      rescue(u('{少|すこ}しだけですね。', 'sukoshi dake desu ne', 'Just a little, then.'), 'checked'),
    ),
    partner('checked', u('ありがとうございます。{確認|かくにん}いたしました。', 'arigatou gozaimasu. kakunin itashimashita', "Thank you. That's all in order."), 'ask-want'),
    learner(
      'ask-want',
      'You’d like <want>. Ask if that’s possible',
      [
        ...oks('want', 'please-wait', ['dekimasu-ka'], u('<want.ask>できますか？', '<want.ask> dekimasu ka', 'Can I <want.ask>?'), u('<want.ask>はできますか？', '<want.ask> wa dekimasu ka', 'Would it be possible to <want.ask>?')),
        ok('want-please', u('<want.ask>でお{願|ねが}いします。', '<want.ask> de onegaishimasu', "I'd like to <want.ask>, please."), 'please-wait', ['de-onegaishimasu']),
        ok('want-favour', u('<want.ask>してもらえますか？', '<want.ask> shite moraemasu ka', 'Could you let me <want.ask>?'), 'please-wait'),
      ],
      ['交換 is a swap, 返金 is money back. Then “can I?”', 'dekimasu-ka', '<want.ask>…'],
      rescue(u('{交換|こうかん}も{返金|へんきん}もできますよ。', 'koukan mo henkin mo dekimasu yo', 'You can have another one, or a refund.'), 'please-wait'),
    ),
    partner('please-wait', u('はい、かしこまりました。<wait>ほどお{待|ま}ちいただけますか？', 'hai, kashikomarimashita. <wait> hodo omachi itadakemasu ka', 'Yes, certainly. Could you wait about <wait>?'), 'check-wait', { simpler: u('<wait>、{待|ま}ってください。', '<wait>, matte kudasai', 'Please wait <wait>.') }),
    learner(
      'check-wait',
      'Check how long, and say that’s fine',
      [
        ...oks('wait', 'all-done', ['desu-ne'], u('<wait>ですね。{大丈夫|だいじょうぶ}です。', '<wait> desu ne. daijoubu desu', "<Wait>, right? That's fine."), u('<wait>ですね。', '<wait> desu ne', '<Wait>, right?'), u('<wait>ですね。わかりました。', '<wait> desu ne. wakarimashita', '<Wait>, right? All right.')),
      ],
      ['ほど is “about”. Say the minutes back with ですね.', 'desu-ne', '<wait>…'],
      rescue(u('<wait>くらいです。すみません。', '<wait> kurai desu. sumimasen', "It's about <wait>. Sorry."), 'all-done'),
      { keys: ['<wait>'] },
    ),
    partner('all-done', u('お{待|ま}たせいたしました。{手続|てつづ}きが{終|お}わりました。ご{迷惑|めいわく}をおかけしました。', 'omatase itashimashita. tetsuzuki ga owarimashita. gomeiwaku wo okake shimashita', "Thank you for waiting. It's all done. I'm sorry for the trouble."), 'accept-sorry', { simpler: u('{終|お}わりました。すみませんでした。', 'owarimashita. sumimasen deshita', "It's done. We're sorry.") }),
    learner(
      'accept-sorry',
      'They’re still apologising. Thank them, kindly',
      [
        ...oks('thanks', 'come-again', [], u('いえいえ、ありがとうございました。', 'ieie, arigatou gozaimashita', 'Not at all, thank you very much.'), u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you very much.'), u('いえ、ありがとうございます。', 'ie, arigatou gozaimasu', 'Not at all, thank you.'), u('いえいえ、{大丈夫|だいじょうぶ}です。', 'ieie, daijoubu desu', "Not at all, it's fine.")),
      ],
      ['いえいえ waves an apology away.', null, 'いえいえ、…'],
      rescue(u('{本当|ほんとう}に{申|もう}し{訳|わけ}ございませんでした。', 'hontou ni moushiwake gozaimasen deshita', 'We really are very sorry.'), 'come-again'),
    ),
    partner('come-again', u('またのお{越|こ}しをお{待|ま}ちしております。', 'mata no okoshi wo omachi shite orimasu', 'We hope to see you again.'), null),

    partner('no-receipt', u('{申|もう}し{訳|わけ}ございません。レシートがないと、{返品|へんぴん}は{難|むずか}しいのですが…。', 'moushiwake gozaimasen. reshiito ga nai to, henpin wa muzukashii no desu ga', "I'm very sorry. Without the receipt, a return is difficult…"), 'offer-card', { simpler: u('レシートがないと、{返品|へんぴん}できません。', 'reshiito ga nai to, henpin dekimasen', "Without a receipt you can't return it.") }),
    learner(
      'offer-card',
      'You paid by card, and the payment is on your phone (明細). Would that do?',
      [
        ...oks('statement', 'show-card', ['demo-ii-desu-ka'], u('カードの{明細|めいさい}でもいいですか？', 'kaado no meisai demo ii desu ka', 'Would my card statement do?'), u('カードの{明細|めいさい}でも{大丈夫|だいじょうぶ}ですか？', 'kaado no meisai demo daijoubu desu ka', 'Is my card statement all right?')),
        ...oks('by-card', 'show-card', [], u('カードで{買|か}いました。', 'kaado de kaimashita', 'I bought it by card.'), u('カードで{払|はら}いました。', 'kaado de haraimashita', 'I paid by card.')),
      ],
      ['“Difficult” means no, for now. Offer something else with でもいいですか.', 'demo-ii-desu-ka', 'カードの…'],
      rescue(u('カードでお{支払|しはら}いでしたか？', 'kaado de oshiharai deshita ka', 'Did you pay by card?'), 'show-card'),
    ),
    partner('show-card', u('{拝見|はいけん}してもよろしいでしょうか？', 'haiken shite mo yoroshii deshou ka', 'May I have a look?'), 'hand-phone', { simpler: u('{見|み}てもいいですか？', 'mite mo ii desu ka', 'May I see it?') }),
    learner(
      'hand-phone',
      'Show them the screen',
      [
        ...oks('show', 'checked', [], u('はい、どうぞ。', 'hai, douzo', 'Yes, here you are.'), u('はい、これです。', 'hai, kore desu', 'Yes, this is it.'), u('はい、ここです。', 'hai, koko desu', "Yes, it's here.")),
      ],
      ['拝見 is a humble “see”. They want to look at it.', null, 'はい、…'],
      rescue(u('{失礼|しつれい}いたします。', 'shitsurei itashimasu', 'If I may.'), 'checked'),
    ),

    partner('sold-out', u('{申|もう}し{訳|わけ}ございません。{同|おな}じ{色|いろ}は{売|う}り{切|き}れでして。<colour>でしたらございますが。', 'moushiwake gozaimasen. onaji iro wa urikire deshite. <colour> deshitara gozaimasu ga', "I'm very sorry. We're sold out of that colour. We do have it in <colour>."), 'take-colour', { simpler: u('{同|おな}じ{色|いろ}はありません。<colour>はあります。', 'onaji iro wa arimasen. <colour> wa arimasu', "We don't have the same colour. We have <colour>.") }),
    learner(
      'take-colour',
      'They have another colour. That will do nicely',
      [
        ok('colour', u('じゃあ、<colour>でお{願|ねが}いします。', 'jaa, <colour> de onegaishimasu', '<Colour>, then, please.'), 'colour-ok', ['de-onegaishimasu']),
        ...oks('colour-fine', 'colour-ok', [], u('<colour>で{大丈夫|だいじょうぶ}です。', '<colour> de daijoubu desu', '<Colour> is fine.'), u('じゃあ、<colour>にします。', 'jaa, <colour> ni shimasu', "I'll take <colour>, then.")),
      ],
      ['売り切れ is sold out. What came after it is what they have.', 'de-onegaishimasu', 'じゃあ、<colour>…'],
      rescue(u('<colour>でよろしいですか？', '<colour> de yoroshii desu ka', 'Is <colour> all right?'), 'colour-ok'),
      { keys: ['<colour>'] },
    ),
    partner('colour-ok', u('ありがとうございます。では、お{品物|しなもの}を{確認|かくにん}されますか？', 'arigatou gozaimasu. dewa, oshinamono wo kakunin saremasu ka', 'Thank you. Would you like to check it over?'), 'check-item', { simpler: u('{見|み}てみますか？', 'mite mimasu ka', 'Would you like to look?') }),
    learner(
      'check-item',
      'After last time, you would like to check it',
      [
        ok('yes', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'please-wait', ['onegaishimasu']),
        ...oks('look', 'please-wait', [], u('はい、{見|み}てみます。', 'hai, mite mimasu', "Yes, I'll have a look."), u('はい、{確認|かくにん}します。', 'hai, kakunin shimasu', "Yes, I'll check it.")),
      ],
      ['確認 is checking. Accept the offer.', 'onegaishimasu', 'はい、…'],
      rescue(u('では、お{出|だ}ししますね。', 'dewa, odashi shimasu ne', "I'll get it out, then."), 'please-wait'),
    ),

    partner('size', u('サイズが{合|あ}いませんでしたか？', 'saizu ga aimasen deshita ka', "Didn't it fit?"), 'say-size', { variants: [u('サイズのご{交換|こうかん}ですね。いかがでしたか？', 'saizu no gokoukan desu ne. ikaga deshita ka', 'You’d like a different size. How was this one?')], simpler: u('サイズはどうでしたか？', 'saizu wa dou deshita ka', 'How was the size?') }),
    learner(
      'say-size',
      'It’s <fit>. Ask for one that’s a bit <fit.other>',
      [
        ...oks('size', 'this-one', ['mou-sukoshi'], u('もう{少|すこ}し<fit.other>のはありますか？', 'mou sukoshi <fit.other> no wa arimasu ka', 'Do you have a slightly <fit.other> one?'), u('はい。もう{少|すこ}し<fit.other>のはありますか？', 'hai. mou sukoshi <fit.other> no wa arimasu ka', 'No. Do you have a slightly <fit.other> one?'), u('もう{少|すこ}し<fit.other>サイズはありますか？', 'mou sukoshi <fit.other> saizu wa arimasu ka', 'Do you have a slightly <fit.other> size?')),
        ok('fit', u('ちょっと<fit>です。', 'chotto <fit> desu', "It's a bit <fit>."), 'this-one'),
      ],
      ['A bit more: もう少し. Then the size you want.', 'mou-sukoshi', 'もう{少|すこ}し…'],
      rescue(u('{別|べつ}のサイズをお{持|も}ちしますね。', 'betsu no saizu wo omochi shimasu ne', "I'll bring you another size."), 'this-one'),
    ),
    partner('this-one', u('では、こちらはいかがでしょうか？', 'dewa, kochira wa ikaga deshou ka', 'How about this one, then?'), 'ask-try'),
    learner(
      'ask-try',
      'You don’t want to come back a third time. Ask if you can try it on',
      [
        ...oks('try', 'fitting-room', ['dekimasu-ka'], u('{試着|しちゃく}できますか？', 'shichaku dekimasu ka', 'Can I try it on?'), u('{試着|しちゃく}はできますか？', 'shichaku wa dekimasu ka', 'Is it possible to try it on?')),
        ...oks('try-may', 'fitting-room', [], u('{着|き}てみてもいいですか？', 'kite mite mo ii desu ka', 'May I try it on?'), u('{試着|しちゃく}してもいいですか？', 'shichaku shite mo ii desu ka', 'May I try it on?')),
      ],
      ['試着 is trying on. Then “can I?”', 'dekimasu-ka', '{試着|しちゃく}…'],
      rescue(u('{試着|しちゃく}されますか？', 'shichaku saremasu ka', 'Would you like to try it on?'), 'fitting-room'),
    ),
    partner('fitting-room', u('はい。{試着室|しちゃくしつ}は<room>にございます。', 'hai. shichakushitsu wa <room> ni gozaimasu', 'Yes. The fitting room is <room>.'), 'check-room', { simpler: u('{試着室|しちゃくしつ}は<room>です。', 'shichakushitsu wa <room> desu', 'The fitting room is <room>.') }),
    learner(
      'check-room',
      'Check where it is',
      [
        ...oks('room', 'take-time', ['desu-ne'], u('<room>ですね。', '<room> desu ne', '<Room>, right?'), u('<room>ですね。ありがとうございます。', '<room> desu ne. arigatou gozaimasu', '<Room>, right? Thank you.')),
      ],
      ['Say the place back with ですね.', 'desu-ne', '<room>…'],
      rescue(u('ご{案内|あんない}しますね。', 'goannai shimasu ne', "I'll show you."), 'take-time'),
      { keys: ['<room>'] },
    ),
    partner('take-time', u('はい、ごゆっくりどうぞ。', 'hai, goyukkuri douzo', 'Yes. Take your time.'), null),
  ],
  twists: [
    { id: 'no-receipt', briefing: 'You’ve looked everywhere, and the receipt is gone.', startTurnId: 'no-receipt' },
    { id: 'sold-out', briefing: 'You asked for another one, and they go to look on the shelf.', startTurnId: 'sold-out' },
    { id: 'wrong-size', briefing: 'It’s a shirt this time, and it turned out <fit>.', startTurnId: 'size' },
  ],
};

export default returns;
