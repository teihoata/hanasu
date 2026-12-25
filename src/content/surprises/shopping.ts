import type { Surprises } from '../../core/types.js';
import { about, cardOrCash, morePay, other, u, v } from '../helpers.js';

const colours = [v('{黒|くろ}', 'kuro', 'black'), v('{白|しろ}', 'shiro', 'white'), v('{青|あお}', 'ao', 'blue'), v('{赤|あか}', 'aka', 'red'), v('グレー', 'guree', 'grey'), v('{緑|みどり}', 'midori', 'green')];

const shopping: Surprises = {
  also: {
    pay: morePay,
    garment: [v('パンツ', 'pantsu', 'pair of trousers'), v('スカート', 'sukaato', 'skirt'), v('ワンピース', 'wanpiisu', 'dress'), v('{帽子|ぼうし}', 'boushi', 'hat'), v('{靴|くつ}', 'kutsu', 'pair of shoes'), v('{T|ティー}シャツ', 'tii shatsu', 'T-shirt')],
  },
  words: [
    { about: ['{試着|しちゃく}'], line: u('{買|か}う{前|まえ}に{着|き}てみることです。', 'kau mae ni kite miru koto desu', 'It means trying it on before you buy.') },
    { about: ['タグ'], line: u('{値段|ねだん}が{書|か}いてある、こちらの{紙|かみ}です。', 'nedan ga kaite aru, kochira no kami desu', 'It is this paper with the price on it.') },
    { about: ['お{似合|にあ}い'], line: u('とてもすてき、という{意味|いみ}です。', 'totemo suteki, to iu imi desu', 'It means it looks lovely on you.') },
    { about: ['お{召|め}し'], line: u('「{着|き}る」の、ていねいな{言|い}い{方|かた}です。', '"kiru" no, teinei na iikata desu', 'It is a polite way to say “wear”.') },
    { about: ['サイズ'], line: u('{服|ふく}の{大|おお}きさのことです。', 'fuku no ookisa no koto desu', 'It is how big the clothes are.') },
    { about: ['ご{自宅用|じたくよう}', '{自宅|じたく}'], line: u('ご{自分|じぶん}で{使|つか}う、という{意味|いみ}です。', 'gojibun de tsukau, to iu imi desu', 'It means for you to use yourself.') },
    { about: ['リボン'], line: u('プレゼントに{付|つ}ける、こちらです。', 'purezento ni tsukeru, kochira desu', 'It is this, to go on the present.') },
    { about: ['{売|う}り{切|き}れ'], line: u('もうない、という{意味|いみ}です。', 'mou nai, to iu imi desu', 'It means there are none left.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('こちらは、<price>です。', 'kochira wa, <price> desu', 'This one is <price>.')),
    about(['トイレ', 'お{手洗|てあら}い'], u('お{手洗|てあら}いは、{二階|にかい}にございます。', 'otearai wa, nikai ni gozaimasu', 'The toilets are on the second floor.')),
    about(['カード', 'ペイペイ', 'スイカ'], u('はい、お{使|つか}いいただけます。', 'hai, otsukai itadakemasu', 'Yes, you can use that.')),
    about(['{免税|めんぜい}', 'タックスフリー'], u('はい、パスポートがあれば{免税|めんぜい}になります。', 'hai, pasupooto ga areba menzei ni narimasu', 'Yes, it is tax-free with your passport.')),
    about(['ほかの{色|いろ}', '{色|いろ}'], u('{色|いろ}は、<want>と<left>がございます。', 'iro wa, <want> to <left> ga gozaimasu', 'It comes in <want> and <left>.'), 'try', 'size', 'decide'),
    about(['セール', '{安|やす}く'], u('{申|もう}し{訳|わけ}ございません、こちらは{値引|ねび}きがないんです。', 'moushiwake gozaimasen, kochira wa nebiki ga nai ndesu', "I'm so sorry, there is nothing off this one.")),
    about(['{返品|へんぴん}'], u('はい、レシートがあれば{大丈夫|だいじょうぶ}です。', 'hai, reshiito ga areba daijoubu desu', 'Yes, with the receipt you can bring it back.')),
  ],
  turns: {
    try: {
      help: u('ご{試着|しちゃく}なさいますか？', 'goshichaku nasaimasu ka', 'Would you like to try it on?'),
      others: [
        other(['{見|み}ているだけです', '{見|み}てるだけです', 'ちょっと{見|み}ているだけです', '{見|み}ているだけなんです'], u('かしこまりました。よろしければ、ご{試着|しちゃく}もできますよ。', 'kashikomarimashita. yoroshikereba, goshichaku mo dekimasu yo', 'Certainly. You can try things on too, if you like.')),
        other(['<garment>を{探|さが}しています', '<garment>を{探|さが}しているんですが', '<garment>はありますか', '<garment>はどこですか'], u('<garment>でしたら、こちらです。ご{試着|しちゃく}もできますよ。', '<garment> deshitara, kochira desu. goshichaku mo dekimasu yo', 'For a <garment>, over here. You can try it on too.')),
        other(['これをください', 'これにします'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'pay-ask'),
        other(['はい'], u('{何|なに}をお{探|さが}しですか？', 'nani wo osagashi desu ka', 'What are you looking for?')),
      ],
      refusal: { line: u('かしこまりました。ごゆっくりご{覧|らん}ください。', 'kashikomarimashita. go yukkuri goran kudasai', 'Certainly. Take your time looking around.') },
    },
    size: {
      nudge: u('{大|おお}きいですか、{小|ちい}さいですか？', 'ookii desu ka, chiisai desu ka', 'Is it too big, or too small?'),
      others: [
        other(['{大丈夫|だいじょうぶ}です', 'はい、{大丈夫|だいじょうぶ}です', 'ぴったりです', 'いいです', 'いいですね'], u('よかったです。', 'yokatta desu', 'I am glad.'), 'fits'),
        other(['{大|おお}きいです', 'ちょっと{大|おお}きいです', '{少|すこ}し{大|おお}きいです', '{大|おお}きすぎます'], u('では、{小|ちい}さいサイズをお{持|も}ちしますね。……こちらはいかがですか？', 'dewa, chiisai saizu wo omochi shimasu ne. kochira wa ikaga desu ka', "I'll bring a smaller one, then. … How is this?"), 'decide'),
        other(['{小|ちい}さいです', 'ちょっと{小|ちい}さいです', '{少|すこ}し{小|ちい}さいです', 'きついです', 'ちょっときついです', '{小|ちい}さすぎます'], u('では、{大|おお}きいサイズをお{持|も}ちしますね。……こちらはいかがですか？', 'dewa, ookii saizu wo omochi shimasu ne. kochira wa ikaga desu ka', "I'll bring a bigger one, then. … How is this?"), 'decide'),
      ],
      refusal: { line: u('かしこまりました。またお{待|ま}ちしております。', 'kashikomarimashita. mata omachi shite orimasu', 'Certainly. We hope to see you again.'), next: null },
    },
    decide: {
      help: u('こちらになさいますか？', 'kochira ni nasaimasu ka', 'Will you take this one?'),
      others: [
        other(['ちょっと{考|かんが}えます', '{考|かんが}えます', 'もう{少|すこ}し{考|かんが}えます', '{今日|きょう}はやめておきます', 'また{来|き}ます', 'やめておきます'], u('そうですよね。ごゆっくりお{考|かんが}えください。', 'sou desu yo ne. go yukkuri okangae kudasai', 'Of course. Take your time to think.'), 'bye-soft'),
        other(['ちょっと{高|たか}いです', '{高|たか}いですね', 'ちょっと{高|たか}いですね'], u('では、こちらはいかがですか？ <cheap>です。', 'dewa, kochira wa ikaga desu ka? <cheap> desu', 'How about this one, then? It is <cheap>.')),
        other(['いいですね', 'ちょうどいいです', 'ぴったりです'], u('よくお{似合|にあ}いですよ。こちらになさいますか？', 'yoku oniai desu yo. kochira ni nasaimasu ka', 'It suits you. Will you take it?')),
      ],
      refusal: { line: u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), next: 'bye-soft' },
    },
    pay: {
      nudge: cardOrCash,
      others: [other(['やめます', '{買|か}いません', 'キャンセルします'], u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), 'bye-soft')],
    },
    tag: {
      others: [
        other(['はい', 'はい、{今|いま}{着|き}ます', 'すぐ{着|き}ます', '{今|いま}{着|き}ます', '{着|き}て{帰|かえ}ります'], u('では、タグをお{切|き}りしますね。', 'dewa, tagu wo okiri shimasu ne', "I'll cut the tag off, then."), 'bye'),
        other(['プレゼントです', '{友達|ともだち}へのプレゼントです'], u('では、{値段|ねだん}だけお{取|と}りしますね。', 'dewa, nedan dake otori shimasu ne', "I'll just take the price off, then."), 'bye'),
      ],
      refusal: { line: u('では、そのままお{入|い}れしますね。', 'dewa, sono mama oire shimasu ne', "I'll put it in as it is, then."), next: 'bye' },
    },
    refuse: {
      nudge: u('<left>はいかがですか？ よろしければ、ほかのお{店|みせ}もお{調|しら}べしますよ。', '<left> wa ikaga desu ka? yoroshikereba, hoka no omise mo oshirabe shimasu yo', 'How about <left>? I can check our other shops too, if you like.'),
      others: [
        other(['<want>はありませんか', '<want>が{欲|ほ}しいです', '<want>がいいです', '<want>がいいんですが'], u('{申|もう}し{訳|わけ}ございません、<want>はもうないんです。<left>はいかがですか？', 'moushiwake gozaimasen, <want> wa mou nai ndesu. <left> wa ikaga desu ka', "I'm so sorry, there is no <want> left. How about <left>?")),
        other(['ほかの{色|いろ}はありますか', 'ほかに{何色|なにいろ}がありますか'], u('{今|いま}は、<left>だけなんです。', 'ima wa, <left> dake nan desu', 'Just now there is only <left>.')),
        other(['<left>を{見|み}せてください', '<left>を{着|き}てみてもいいですか'], u('はい、もちろんです。……よくお{似合|にあ}いですよ。', 'hai, mochiron desu. yoku oniai desu yo', 'Yes, of course. … It suits you.')),
        other(['<left>をください', '<left>でいいです', '<left>でお{願|ねが}いします', '<left>で{大丈夫|だいじょうぶ}です'], u('<left>ですね。', '<left> desu ne', '<Left>, then.'), 'pay-ask'),
      ],
      refusal: { line: u('そうですよね。', 'sou desu yo ne', 'Of course.'), next: 'bye-soft' },
    },
    cheaper: {
      help: u('もう{少|すこ}しお{安|やす}いものをお{探|さが}ししましょうか？', 'mou sukoshi oyasui mono wo osagashi shimashou ka', 'Shall I find you something a little cheaper?'),
      others: [
        other(['これにします', 'これをください', '{大丈夫|だいじょうぶ}です、これにします'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'pay-ask'),
        other(['{高|たか}いです', '{高|たか}いですね', '{高|たか}すぎます', 'お{金|かね}がないです', '{五千円|ごせんえん}ぐらいです'], u('でしたら、お{安|やす}いものもございますよ。', 'deshitara, oyasui mono mo gozaimasu yo', 'In that case, we have something cheaper too.'), 'this-one'),
      ],
      refusal: { line: u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), next: 'bye-soft' },
    },
    'check-price': {
      others: [
        other(['じゃあ、それにします', 'それをください', 'これにします', 'いいですね'], u('ありがとうございます。<cheap>ですが、よろしいですか？', 'arigatou gozaimasu. <cheap> desu ga, yoroshii desu ka', 'Thank you. It is <cheap>, is that all right?')),
        other(['まだ{高|たか}いです', 'もっと{安|やす}いのはありますか', 'もう{少|すこ}し{安|やす}いのはありますか'], u('{申|もう}し{訳|わけ}ございません、こちらが{一番|いちばん}お{安|やす}いんです。<cheap>です。', 'moushiwake gozaimasen, kochira ga ichiban oyasui ndesu. <cheap> desu', "I'm so sorry, this is the cheapest we have. It is <cheap>.")),
      ],
      refusal: { line: u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), next: 'bye-soft' },
    },
    'say-gift': {
      others: [
        other(['{自分|じぶん}のです', '{自分|じぶん}{用|よう}です', '{自宅用|じたくよう}です', '{自分|じぶん}で{着|き}ます', 'いえ、{自分|じぶん}のです', 'いいえ'], u('ご{自宅用|じたくよう}ですね。', 'gojitakuyou desu ne', 'For yourself, then.'), 'pay-ask'),
        other(['{母|はは}へのプレゼントです', '{家族|かぞく}へのプレゼントです', '{誕生日|たんじょうび}プレゼントです'], u('すてきですね。', 'suteki desu ne', 'How lovely.'), 'ribbon'),
      ],
    },
    'choose-ribbon': {
      others: [
        other(['どちらでもいいです', 'どっちでもいいです', 'おまかせします', 'はい'], u('では、<left>をお{付|つ}けしますね。', 'dewa, <left> wo otsuke shimasu ne', "I'll use <left>, then."), 'wrapping'),
        other(colours.map((colour) => `${colour.jp}はありますか`), u('{申|もう}し{訳|わけ}ございません、<want>と<left>だけなんです。', 'moushiwake gozaimasen, <want> to <left> dake nan desu', "I'm so sorry, there is only <want> and <left>.")),
      ],
      refusal: { line: u('では、リボンなしでお{包|つつ}みしますね。', 'dewa, ribon nashi de otsutsumi shimasu ne', "I'll wrap it without a ribbon, then."), next: 'wrapping' },
    },
    'check-floor': {
      others: [other(['エレベーターはどこですか', 'エスカレーターはどこですか', 'どうやって{行|い}きますか'], u('エスカレーターは、あちらです。<floor>まで{上|あ}がってください。', 'esukareetaa wa, achira desu. <floor> made agatte kudasai', 'The escalator is over there. Take it to <floor>.'))],
    },
  },
};

export default shopping;
