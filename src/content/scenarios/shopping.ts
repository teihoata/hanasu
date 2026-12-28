import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, payment, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const shopping: Scenario = {
  id: 'shopping',
  briefing: "You've found a <garment> you like. Try it on, get the right size, and buy it.",
  partner: { name: '{店員|てんいん}さん', role: 'Shop assistant', register: 'keigo' },
  registerNote: 'Clothes shop staff use very polite keigo. Plain です and ます back is just right.',
  tips: ['Take your shoes off before stepping into a fitting room.', 'ちょっと… with a tilted head is a perfectly good “no”.'],
  slots: [
    slot('garment', v('ジャケット', 'jaketto', 'jacket'), v('シャツ', 'shatsu', 'shirt'), v('コート', 'kooto', 'coat'), v('セーター', 'seetaa', 'jumper')),
    slot(
      'fit',
      v('{大|おお}きい', 'ookii', 'bigger', { trouble: v('', '', 'It is a bit tight. Ask for a bigger one'), step: v('{上|うえ}', 'ue', 'up') }),
      v('{小|ちい}さい', 'chiisai', 'smaller', { trouble: v('', '', 'It is much too loose. Ask for a smaller one'), step: v('{下|した}', 'shita', 'down') }),
    ),
    slot('price', v('{一万二千円|いちまんにせんえん}', 'ichiman nisen en', '12,000 yen'), v('{九千八百円|きゅうせんはっぴゃくえん}', 'kyuusen happyaku en', '9,800 yen'), v('{一万五千円|いちまんごせんえん}', 'ichiman gosen en', '15,000 yen')),
    slot('cheap', v('{六千円|ろくせんえん}', 'rokusen en', '6,000 yen'), v('{四千五百円|よんせんごひゃくえん}', 'yonsen gohyaku en', '4,500 yen'), v('{七千円|ななせんえん}', 'nanasen en', '7,000 yen')),
    slot('want', v('{黒|くろ}', 'kuro', 'black'), v('{紺|こん}', 'kon', 'navy'), v('グレー', 'guree', 'grey')),
    slot('left', v('{赤|あか}', 'aka', 'red'), v('{白|しろ}', 'shiro', 'white'), v('{緑|みどり}', 'midori', 'green'), v('{茶色|ちゃいろ}', 'chairo', 'brown'), v('{黄色|きいろ}', 'kiiro', 'yellow')),
    slot('floor', v('{三階|さんがい}', 'sangai', 'the third floor'), v('{五階|ごかい}', 'gokai', 'the fifth floor'), v('{地下一階|ちかいっかい}', 'chika ikkai', 'the first basement floor')),
    payment,
    way('afterPay', 'bye', 'ask-tag'),
  ],
  introduces: [
    chunk('temo-ii-desu-ka', '〜てもいいですか', '〜 te mo ii desu ka', 'May I 〜?', 'て-form plus もいいですか asks permission for anything.', [u('{着|き}てみてもいいですか？', 'kite mite mo ii desu ka', 'May I try it on?')]),
    chunk('mou-sukoshi', 'もう{少|すこ}し〜', 'mou sukoshi 〜', 'A bit more 〜', 'Follow with 大きい, 安い, ゆっくり…', [u('もう{少|すこ}し{大|おお}きいのはありますか？', 'mou sukoshi ookii no wa arimasu ka', 'Do you have a slightly bigger one?')]),
    chunk('kore-ni-shimasu', 'これにします', 'kore ni shimasu', "I'll take this one", 'にする is how you announce a choice.', [u('これにします。', 'kore ni shimasu', "I'll take this.")]),
  ],
  reviews: ['de-onegaishimasu', 'daijoubu-desu', 'onegaishimasu', 'desu-ne'],
  drills: [
    listenFor('catch-size', ['mou-sukoshi'], 'What are they asking?', u('サイズはいかがですか？', 'saizu wa ikaga desu ka', 'How is the size?'), ['How the size is', 'Which colour', 'Whether you will pay'], 0),
    shadow('shadow-try', ['temo-ii-desu-ka'], 'Ask to try it on.', u('これ、{着|き}てみてもいいですか？', 'kore, kite mite mo ii desu ka', 'May I try this on?')),
    build('build-try', ['temo-ii-desu-ka'], 'Ask if you may look.', u('これを{見|み}てもいいですか？', 'kore wo mite mo ii desu ka', 'May I look at this?'), ['これ', 'を', '{見|み}て', 'もいいですか'], ['に', 'で'], 'を marks what you look at; て-form then もいいですか.'),
    build('build-choose', ['kore-ni-shimasu'], 'Choose the blue one.', u('{青|あお}いのにします。', 'aoi no ni shimasu', "I'll take the blue one."), ['{青|あお}い', 'の', 'に', 'します'], ['を', 'で'], 'の stands for “one”, and にする means to decide on it.'),
    swap('swap-size', ['mou-sukoshi'], 'This one is too big. Ask for smaller.', 'もう{少|すこ}し〜のはありますか', u('もう{少|すこ}し{大|おお}きいのはありますか？', 'mou sukoshi ookii no wa arimasu ka', 'A slightly bigger one?'), u('もう{少|すこ}し{小|ちい}さいのはありますか？', 'mou sukoshi chiisai no wa arimasu ka', 'A slightly smaller one?')),
    respond('respond-looking', ['daijoubu-desu'], 'You are only browsing.', u('{何|なに}かお{探|さが}しですか？', 'nanika osagashi desu ka', 'Looking for something?'), u('{見|み}ているだけです。', 'mite iru dake desu', "I'm just looking."), [u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks."), u('{見|み}ているだけなので、{大丈夫|だいじょうぶ}です。', 'mite iru dake na node, daijoubu desu', "I'm just looking, so I'm fine.")]),
  ],
  recalls: [
    recall('may-photo', ['temo-ii-desu-ka'], 'A temple garden. Ask a monk if photos are allowed.', u('{写真|しゃしん}を{撮|と}ってもいいですか？', 'shashin wo totte mo ii desu ka', 'May I take photos?'), [u('ここで{写真|しゃしん}を{撮|と}ってもいいですか？', 'koko de shashin wo totte mo ii desu ka', 'May I take photos here?')]),
    recall('may-sit', ['temo-ii-desu-ka'], 'A crowded café, one free chair at someone’s table. Ask if you may sit.', u('ここに{座|すわ}ってもいいですか？', 'koko ni suwatte mo ii desu ka', 'May I sit here?'), [u('ここ、{座|すわ}ってもいいですか？', 'koko, suwatte mo ii desu ka', 'May I sit here?'), u('すみません、ここに{座|すわ}ってもいいですか？', 'sumimasen, koko ni suwatte mo ii desu ka', 'Excuse me, may I sit here?'), u('ここ、いいですか？', 'koko, ii desu ka', 'Is this all right?')]),
    recall('may-try', ['temo-ii-desu-ka'], 'You like this <garment>. Ask to try it on.', u('これ、{着|き}てみてもいいですか？', 'kore, kite mite mo ii desu ka', 'May I try this on?'), [u('{試着|しちゃく}してもいいですか？', 'shichaku shite mo ii desu ka', 'May I try it on?'), u('この<garment>、{着|き}てみてもいいですか？', 'kono <garment>, kite mite mo ii desu ka', 'May I try this <garment> on?')]),
    recall('slower', ['mou-sukoshi'], 'Someone is speaking far too fast for you. Ask them to slow down a bit.', u('もう{少|すこ}しゆっくりお{願|ねが}いします。', 'mou sukoshi yukkuri onegaishimasu', 'A little more slowly, please.'), [u('もう{少|すこ}しゆっくり{話|はな}してください。', 'mou sukoshi yukkuri hanashite kudasai', 'Please speak a little more slowly.'), u('もう{少|すこ}しゆっくり{話|はな}してもらえますか？', 'mou sukoshi yukkuri hanashite moraemasu ka', 'Could you speak a little more slowly?')]),
    recall('cheaper', ['mou-sukoshi'], 'Lovely bag, terrifying price. Ask for something a bit cheaper.', u('もう{少|すこ}し{安|やす}いのはありますか？', 'mou sukoshi yasui no wa arimasu ka', 'Do you have a slightly cheaper one?'), [u('もう{少|すこ}し{安|やす}いものはありますか？', 'mou sukoshi yasui mono wa arimasu ka', 'Do you have something a bit cheaper?')]),
    recall('fit', ['mou-sukoshi'], 'In the fitting room. <fit.trouble>.', u('もう{少|すこ}し<fit>のはありますか？', 'mou sukoshi <fit> no wa arimasu ka', 'Do you have a slightly <fit> one?'), [u('もう{少|すこ}し<fit>サイズはありますか？', 'mou sukoshi <fit> saizu wa arimasu ka', 'Do you have a slightly <fit> size?')]),
    recall('choose', ['kore-ni-shimasu'], 'Ten minutes over two scarves. You point: this one.', u('これにします。', 'kore ni shimasu', "I'll take this one."), [u('じゃあ、これにします。', 'jaa, kore ni shimasu', "I'll take this one, then."), u('こっちにします。', 'kotchi ni shimasu', "I'll take this one.")]),
    recall('choose-colour', ['kore-ni-shimasu'], 'They have it in <want> and <left>. Go for <left>.', u('<left>にします。', '<left> ni shimasu', "I'll take <left>."), [u('じゃあ、<left>にします。', 'jaa, <left> ni shimasu', "I'll take <left>, then."), u('<left>のにします。', '<left> no ni shimasu', "I'll take the <left> one.")]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('いらっしゃいませ。{何|なに}かお{探|さが}しですか？', 'irasshaimase. nanika osagashi desu ka', 'Welcome. Are you looking for something?'), 'try', { variants: [u('いらっしゃいませ。よろしければ、お{手|て}に{取|と}ってご{覧|らん}ください。', 'irasshaimase. yoroshikereba, ote ni totte goran kudasai', 'Welcome. Do feel free to pick things up and look.')], simpler: u('{何|なに}か{探|さが}していますか？', 'nanika sagashite imasu ka', 'Looking for something?') }),
    learner(
      'try',
      'Hold up the <garment> and ask if you can try it on',
      [
        ok('try', u('これ、{着|き}てみてもいいですか？', 'kore, kite mite mo ii desu ka', 'May I try this on?'), 'room', ['temo-ii-desu-ka']),
        ...oks('try-more', 'room', ['temo-ii-desu-ka'], u('{試着|しちゃく}してもいいですか？', 'shichaku shite mo ii desu ka', 'May I try it on?'), u('この<garment>、{着|き}てみてもいいですか？', 'kono <garment>, kite mite mo ii desu ka', 'May I try this <garment> on?'), u('これ、{試着|しちゃく}してもいいですか？', 'kore, shichaku shite mo ii desu ka', 'May I try this on?')),
        ...oks('fitting', 'room', [], u('{試着|しちゃく}できますか？', 'shichaku dekimasu ka', 'Can I try it on?'), u('これ、{着|き}てみたいんですが。', 'kore, kite mitai ndesu ga', "I'd like to try this on…")),
        meh('want-try', u('{着|き}てみたいです。', 'kite mitai desu', 'I want to try it on.'), 'room', 'They will help you, but it states a wish. てもいいですか or んですが asks.'),
      ],
      ['Ask permission to try wearing it.', 'temo-ii-desu-ka', '{着|き}てみて…'],
      rescue(u('よろしければご{試着|しちゃく}ください。', 'yoroshikereba goshichaku kudasai', 'Please try it on if you like.'), 'room'),
    ),
    partner('room', u('どうぞ、こちらです。……サイズはいかがですか？', 'douzo, kochira desu. saizu wa ikaga desu ka', 'This way. … How is the size?'), 'size', { variants: [u('はい、{試着室|しちゃくしつ}はこちらです。……いかがですか？', 'hai, shichakushitsu wa kochira desu. ikaga desu ka', 'Yes, the fitting room is here. … How is it?')], simpler: u('サイズはどうですか？', 'saizu wa dou desu ka', "How's the size?") }),
    learner(
      'size',
      '<fit.trouble>',
      [
        ok('bigger', u('もう{少|すこ}し<fit>のはありますか？', 'mou sukoshi <fit> no wa arimasu ka', 'Do you have a slightly <fit> one?'), 'bring', ['mou-sukoshi']),
        ...oks('bigger-size', 'bring', ['mou-sukoshi'], u('もう{少|すこ}し<fit>サイズはありますか？', 'mou sukoshi <fit> saizu wa arimasu ka', 'Do you have a slightly <fit> size?')),
        ...oks('one-size', 'bring', [], u('{一|ひと}つ<fit.step>のサイズはありますか？', 'hitotsu <fit.step> no saizu wa arimasu ka', 'Do you have one size <fit.step>?'), u('<fit>サイズはありますか？', '<fit> saizu wa arimasu ka', 'Do you have a <fit> size?')),
        ok('just-right', u('ちょうどいいです。', 'choudo ii desu', "It's just right."), 'fits'),
      ],
      ['“A bit <fit> one, is there?”', 'mou-sukoshi', 'もう{少|すこ}し…'],
      rescue(u('<fit>サイズをお{持|も}ちしますね。', '<fit> saizu wo omochi shimasu ne', "I'll bring a <fit> size."), 'bring'),
    ),
    partner('fits', u('よくお{似合|にあ}いですよ。', 'yoku oniai desu yo', 'It really suits you.'), 'decide'),
    partner('bring', u('お{待|ま}たせしました。こちら、ワンサイズ<fit.step>でございます。', 'omatase shimashita. kochira, wan saizu <fit.step> de gozaimasu', 'Here you are. This is one size <fit.step>.'), 'decide', { simpler: u('こちら、どうですか？', 'kochira, dou desu ka', 'How about this one?') }),
    learner(
      'decide',
      'Say you will take it',
      [
        ok('this', u('これにします。', 'kore ni shimasu', "I'll take this."), 'pay-ask', ['kore-ni-shimasu']),
        ...oks('this-more', 'pay-ask', ['kore-ni-shimasu'], u('じゃあ、これにします。', 'jaa, kore ni shimasu', "I'll take this, then."), u('こっちにします。', 'kotchi ni shimasu', "I'll take this one.")),
        ...oks('this-kudasai', 'pay-ask', [], u('これをください。', 'kore wo kudasai', "I'll have this, please."), u('これ、お{願|ねが}いします。', 'kore, onegaishimasu', 'This one, please.')),
      ],
      ['Announce your choice with にする.', 'kore-ni-shimasu', 'これ…'],
      rescue(u('こちらになさいますか？', 'kochira ni nasaimasu ka', 'Will you take this one?'), 'pay-ask'),
    ),
    partner('pay-ask', u('ありがとうございます。<price>でございます。お{支払|しはら}いはいかがなさいますか？', 'arigatou gozaimasu. <price> de gozaimasu. oshiharai wa ikaga nasaimasu ka', 'Thank you. That is <price>. How will you pay?'), 'pay', { simpler: u('お{支払|しはら}いは？', 'oshiharai wa', 'How are you paying?') }),
    learner(
      'pay',
      'Pay <pay>',
      [
        ...oks('card', '<afterPay>', ['de-onegaishimasu'], u('<pay>でお{願|ねが}いします。', '<pay> de onegaishimasu', '<Pay>, please.'), u('<pay>で{払|はら}います。', '<pay> de haraimasu', "I'll pay <pay>.")),
      ],
      ['The same line as at the till.', 'de-onegaishimasu', '<pay>で…'],
      rescue(u('こちらにどうぞ。', 'kochira ni douzo', 'Just here, please.'), '<afterPay>'),
    ),
    partner('ask-tag', u('すぐにお{召|め}しになりますか？ タグをお{切|き}りしましょうか？', 'sugu ni omeshi ni narimasu ka? tagu wo okiri shimashou ka', 'Will you wear it now? Shall I cut the tag off?'), 'tag', { simpler: u('タグ、{切|き}りますか？', 'tagu, kirimasu ka', 'Cut the tag off?') }),
    learner(
      'tag',
      'They offer to cut the tag off. Yes or no?',
      [
        ok('tag-yes', u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), 'bye', ['onegaishimasu']),
        ...oks('tag-no', 'bye', ['daijoubu-desu'], u('いえ、{大丈夫|だいじょうぶ}です。', 'ie, daijoubu desu', "No, it's fine."), u('そのままで{大丈夫|だいじょうぶ}です。', 'sono mama de daijoubu desu', "It's fine as it is.")),
      ],
      ['An offer, like the bento at the till.', 'onegaishimasu', 'はい、…'],
      rescue(u('では、そのままお{入|い}れしますね。', 'dewa, sono mama oire shimasu ne', "I'll put it in as it is, then."), 'bye'),
    ),
    partner('bye', u('ありがとうございました。またお{越|こ}しくださいませ。', 'arigatou gozaimashita. mata okoshi kudasaimase', 'Thank you very much. Please come again.'), null),

    partner('wrong-colour', u('{申|もう}し{訳|わけ}ございません。<want>は{売|う}り{切|き}れてしまいまして、<left>だけになります。', 'moushiwake gozaimasen. <want> wa urikirete shimaimashite, <left> dake ni narimasu', "I'm so sorry. The <want> has sold out; we only have <left>."), 'refuse', { simpler: u('<left>だけです。', '<left> dake desu', 'Only <left>.') }),
    learner(
      'refuse',
      'Not the colour you wanted. Take what they have, or turn it down gently',
      [
        ...oks('take', 'pay-ask', ['kore-ni-shimasu'], u('じゃあ、<left>にします。', 'jaa, <left> ni shimasu', "I'll take <left>, then.")),
        ...oks('no', 'bye-soft', ['daijoubu-desu'], u('じゃあ、{大丈夫|だいじょうぶ}です。', 'jaa, daijoubu desu', "I'll leave it, thanks."), u('じゃあ、{今日|きょう}は{大丈夫|だいじょうぶ}です。', 'jaa, kyou wa daijoubu desu', "I'll leave it today, thanks.")),
        ...oks('think', 'bye-soft', [], u('ちょっと{考|かんが}えます。', 'chotto kangaemasu', "I'll think about it."), u('また{来|き}ます。', 'mata kimasu', "I'll come again.")),
        ok('restock', u('<want>はいつ{入荷|にゅうか}しますか？', '<want> wa itsu nyuuka shimasu ka', 'When will <want> be in?'), 'bye-soft'),
      ],
      ['The colour they do have comes before だけ, “only”. Or say you will think.', 'kore-ni-shimasu', 'じゃあ、…'],
      rescue(u('また{入荷|にゅうか}しましたら、ぜひ。', 'mata nyuuka shimashitara, zehi', 'Do come back when we have more in.'), 'bye-soft'),
    ),
    partner('bye-soft', u('かしこまりました。またお{待|ま}ちしております。', 'kashikomarimashita. mata omachi shite orimasu', 'Certainly. We hope to see you again.'), null),

    partner('dear', u('そちらの<garment>、<price>でございます。', 'sochira no <garment>, <price> de gozaimasu', 'That <garment> is <price>.'), 'cheaper', { simpler: u('<price>です。', '<price> desu', "It's <price>.") }),
    learner(
      'cheaper',
      'More than you hoped. Ask for something a bit cheaper',
      [
        ...oks('cheaper', 'this-one', ['mou-sukoshi'], u('もう{少|すこ}し{安|やす}いのはありますか？', 'mou sukoshi yasui no wa arimasu ka', 'Do you have a slightly cheaper one?'), u('もう{少|すこ}し{安|やす}いものはありますか？', 'mou sukoshi yasui mono wa arimasu ka', 'Do you have something a bit cheaper?')),
        ok('bit-dear', u('ちょっと{高|たか}いですね。', 'chotto takai desu ne', "That's a little expensive."), 'this-one', ['desu-ne']),
      ],
      ['Cheap is 安い. “A bit cheap one, is there?”', 'mou-sukoshi', 'もう{少|すこ}し…'],
      rescue(u('ご{予算|よさん}はおいくらですか？', 'goyosan wa oikura desu ka', 'What is your budget?'), 'this-one'),
    ),
    partner('this-one', u('でしたら、こちらはいかがですか？ <cheap>です。', 'deshitara, kochira wa ikaga desu ka? <cheap> desu', 'In that case, how about this one? It is <cheap>.'), 'check-price', { simpler: u('これは<cheap>です。', 'kore wa <cheap> desu', 'This one is <cheap>.') }),
    learner(
      'check-price',
      'Check the price you heard',
      [
        ...oks('price', 'yes-price', ['desu-ne'], u('<cheap>ですね。', '<cheap> desu ne', '<Cheap>, right?'), u('<cheap>ですか？', '<cheap> desu ka', '<Cheap>?')),
      ],
      ['Say the price back with ですね. もう一度 gets you another listen.', 'desu-ne', '<cheap>…'],
      rescue(u('<cheap>でございます。', '<cheap> de gozaimasu', 'It is <cheap>.'), 'yes-price'),
      { keys: ['<cheap>'] },
    ),
    partner('yes-price', u('はい、{今|いま}お{買|か}い{得|どく}ですよ。', 'hai, ima okaidoku desu yo', "Yes, it's a good buy at the moment."), 'try'),

    partner('gift', u('プレゼントでいらっしゃいますか、ご{自宅用|じたくよう}ですか？', 'purezento de irasshaimasu ka, gojitakuyou desu ka', 'Is it a present, or for yourself?'), 'say-gift', { simpler: u('プレゼントですか？', 'purezento desu ka', 'Is it a present?') }),
    learner(
      'say-gift',
      'It’s for a friend. Say so',
      [
        ...oks('gift', 'ribbon', [], u('プレゼントです。', 'purezento desu', "It's a present."), u('はい、プレゼントです。', 'hai, purezento desu', "Yes, it's a present."), u('プレゼント{用|よう}です。', 'purezento you desu', "It's for a present."), u('{友達|ともだち}へのプレゼントです。', 'tomodachi e no purezento desu', "It's a present for a friend.")),
        ok('gift-de', u('プレゼント{用|よう}でお{願|ねが}いします。', 'purezento you de onegaishimasu', 'As a present, please.'), 'ribbon', ['de-onegaishimasu']),
      ],
      ['It’s the English word, said the Japanese way.', null, 'プレゼン…'],
      rescue(u('では、プレゼント{用|よう}にお{包|つつ}みしますね。', 'dewa, purezento you ni otsutsumi shimasu ne', "I'll wrap it as a present, then."), 'ribbon'),
    ),
    partner('ribbon', u('リボンのお{色|いろ}は、<want>と<left>、どちらになさいますか？', 'ribon no oiro wa, <want> to <left>, dochira ni nasaimasu ka', 'For the ribbon, would you like <want> or <left>?'), 'choose-ribbon', { simpler: u('<want>ですか、<left>ですか？', '<want> desu ka, <left> desu ka', '<Want>, or <left>?') }),
    learner(
      'choose-ribbon',
      'They offer two colours for the ribbon. Pick one',
      [
        ...oks('ribbon', 'wrapping', ['de-onegaishimasu'], u('<left>でお{願|ねが}いします。', '<left> de onegaishimasu', '<Left>, please.'), u('<want>でお{願|ねが}いします。', '<want> de onegaishimasu', '<Want>, please.')),
        ...oks('ribbon-ni', 'wrapping', ['kore-ni-shimasu'], u('<left>にします。', '<left> ni shimasu', "I'll go with <left>."), u('<want>にします。', '<want> ni shimasu', "I'll go with <want>.")),
        ...oks('ribbon-wo', 'wrapping', [], u('<left>をお{願|ねが}いします。', '<left> wo onegaishimasu', '<Left>, please.'), u('<want>をお{願|ねが}いします。', '<want> wo onegaishimasu', '<Want>, please.')),
      ],
      ['Name a colour, then で or にします.', 'kore-ni-shimasu', '<left>…'],
      rescue(u('では、<left>にいたしますね。', 'dewa, <left> ni itashimasu ne', "I'll make it <left>, then."), 'wrapping'),
    ),
    partner('wrapping', u('かしこまりました。{少々|しょうしょう}お{待|ま}ちください。', 'kashikomarimashita. shoushou omachi kudasai', 'Certainly. Just a moment, please.'), 'pay-ask'),

    partner('elsewhere', u('{申|もう}し{訳|わけ}ございません。<garment>は<floor>になります。', 'moushiwake gozaimasen. <garment> wa <floor> ni narimasu', "I'm sorry. For a <garment> you want <floor>."), 'check-floor', { simpler: u('<floor>です。', '<floor> desu', "It's <floor>.") }),
    learner(
      'check-floor',
      'Check which floor you need',
      [
        ...oks('floor', 'floor-yes', ['desu-ne'], u('<floor>ですね。', '<floor> desu ne', '<Floor>, right?'), u('<floor>ですね。ありがとうございます。', '<floor> desu ne. arigatou gozaimasu', '<Floor>, right? Thank you.')),
      ],
      ['They gave a number and 階. Say it back.', 'desu-ne', '<floor>…'],
      rescue(u('<floor>でございます。', '<floor> de gozaimasu', "It's <floor>."), 'floor-yes'),
      { keys: ['<floor>'] },
    ),
    partner('floor-yes', u('はい、エスカレーターはあちらです。……いらっしゃいませ。{何|なに}かお{探|さが}しですか？', 'hai, esukareetaa wa achira desu. irasshaimase. nanika osagashi desu ka', 'Yes, the escalator is over there. … (Upstairs.) Welcome. Are you looking for something?'), 'try'),
  ],
  twists: [
    { id: 'wrong-colour', briefing: 'You wanted it in <want>, and it has gone.', startTurnId: 'wrong-colour' },
    { id: 'too-dear', briefing: 'There is no price on the <garment>, so you have asked.', startTurnId: 'dear' },
    { id: 'gift', briefing: 'You are buying it for a friend.', startTurnId: 'gift' },
    { id: 'wrong-floor', briefing: 'You asked for a <garment>, but this is the wrong floor.', startTurnId: 'elsewhere' },
  ],
};

export default shopping;
