import type { Surprises } from '../../core/types.js';
import { about, cardOrCash, morePay, other, u, v } from '../helpers.js';

const konbini: Surprises = {
  also: {
    pay: morePay,
    snack: [v('からあげ', 'karaage', 'pack of fried chicken'), v('あんまん', 'anman', 'sweet bean bun'), v('ピザまん', 'pizaman', 'pizza bun'), v('{春巻|はるま}き', 'harumaki', 'spring roll')],
    pairs: [
      v('{四膳|よんぜん}', 'yonzen', 'four pairs', { things: v('{四|よっ}つ', 'yottsu', 'four') }),
      v('{五膳|ごぜん}', 'gozen', 'five pairs', { things: v('{五|いつ}つ', 'itsutsu', 'five') }),
    ],
  },
  words: [
    { about: ['ポイントカード', 'ポイント'], line: u('お{買|か}い{物|もの}のたびにポイントがたまるカードです。', 'okaimono no tabi ni pointo ga tamaru kaado desu', 'It is a card that earns points each time you shop.') },
    { about: ['{袋|ふくろ}', 'レジ{袋|ぶくろ}'], line: u('お{買|か}い{物|もの}を{入|い}れる、こちらのバッグです。', 'okaimono wo ireru, kochira no baggu desu', 'It is this, a bag to put your shopping in.') },
    { about: ['{温|あたた}め', '{温|あたた}める'], line: u('レンジで{熱|あつ}くすることです。', 'renji de atsuku suru koto desu', 'It means making it hot in the microwave.') },
    { about: ['お{箸|はし}', '{箸|はし}'], line: u('{食|た}べるときに{使|つか}う、こちらです。', 'taberu toki ni tsukau, kochira desu', 'These, for eating with.') },
    { about: ['お{会計|かいけい}', 'お{支払|しはら}い'], line: u('お{金|かね}を{払|はら}うことです。', 'okane wo harau koto desu', 'It means paying.') },
    { about: ['レシート'], line: u('お{買|か}い{物|もの}の{内容|ないよう}が{書|か}いてある{紙|かみ}です。', 'okaimono no naiyou ga kaite aru kami desu', 'It is the paper that lists what you bought.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('{一枚|いちまい}、{三円|さんえん}です。', 'ichimai, san en desu', 'Three yen each.'), 'answer-bag', 'need-bag'),
    about(['いくら', 'なん{円|えん}'], u('お{会計|かいけい}は、<price>です。', 'okaikei wa, <price> desu', 'It comes to <price>.')),
    about(['トイレ', 'お{手洗|てあら}い'], u('お{手洗|てあら}いは、{奥|おく}の{右側|みぎがわ}です。', 'otearai wa, oku no migigawa desu', 'The toilet is at the back, on the right.')),
    about(['カード', 'スイカ', 'ペイペイ', '{現金|げんきん}'], u('はい、お{使|つか}いいただけます。', 'hai, otsukai itadakemasu', 'Yes, you can use that.'), 'answer-heat', 'answer-point', 'answer-bag', 'need-bag', 'answer-payment'),
    about(['{ATM|エーティーエム}'], u('{ATM|エーティーエム}は、{入口|いりぐち}の{横|よこ}です。', 'eetiiemu wa, iriguchi no yoko desu', 'The cash machine is by the door.')),
  ],
  turns: {
    'answer-heat': {
      others: [
        other(['そのままで', 'そのままでいいです', 'そのままで{大丈夫|だいじょうぶ}です', '{冷|つめ}たいままで', '{冷|つめ}たいままでいいです'], u('かしこまりました。そのままですね。', 'kashikomarimashita. sono mama desu ne', 'Certainly. Just as it is.'), '<afterHeat>'),
        other(['レンジはありますか', '{自分|じぶん}で{温|あたた}めます', '{自分|じぶん}でします'], u('レンジはあちらです。ご{自由|じゆう}にお{使|つか}いください。', 'renji wa achira desu. gojiyuu ni otsukai kudasai', 'The microwave is over there. Please help yourself.'), '<afterHeat>'),
        other(['{少|すこ}しだけお{願|ねが}いします', '{少|すこ}しだけ{温|あたた}めてください', '{少|すこ}し{温|あたた}めてください'], u('{少|すこ}しだけですね。かしこまりました。', 'sukoshi dake desu ne. kashikomarimashita', 'Just a little. Certainly.'), '<afterHeat>'),
      ],
    },
    'answer-point': {
      others: [
        other(['はい、あります', 'はい、{持|も}ってます', 'はい', 'はい、アプリがあります', 'これです'], u('ありがとうございます。お{預|あず}かりします。', 'arigatou gozaimasu. oazukari shimasu', 'Thank you. Let me take that.'), 'ask-bag'),
        other(['{作|つく}れますか', '{作|つく}りたいです', '{今|いま}{作|つく}れますか'], u('アプリですぐお{作|つく}りいただけますよ。', 'apuri de sugu otsukuri itadakemasu yo', 'You can make one with the app in no time.'), 'ask-bag'),
        other(['{忘|わす}れました', '{家|いえ}にあります'], u('かしこまりました。また{今度|こんど}お{持|も}ちください。', 'kashikomarimashita. mata kondo omochi kudasai', 'Not to worry. Bring it next time.'), 'ask-bag'),
      ],
    },
    'answer-bag': {
      others: [
        other(['はい、お{願|ねが}いします', 'はい', '{袋|ふくろ}をください', 'はい、{一枚|いちまい}お{願|ねが}いします', '{袋|ふくろ}もお{願|ねが}いします', 'いります'], u('はい、{一枚|いちまい}お{付|つ}けしますね。', 'hai, ichimai otsuke shimasu ne', "Right, I'll add one."), '<cutlery>'),
        other(['{大|おお}きい{袋|ふくろ}をください', '{大|おお}きいのをお{願|ねが}いします'], u('{大|おお}きい{方|ほう}ですね。かしこまりました。', 'ookii hou desu ne. kashikomarimashita', 'The large one. Certainly.'), '<cutlery>'),
        other(['{二枚|にまい}お{願|ねが}いします', '{二|ふた}つください'], u('はい、{二枚|にまい}お{付|つ}けしますね。', 'hai, nimai otsuke shimasu ne', "Right, I'll add two."), '<cutlery>'),
      ],
    },
    'need-bag': {
      others: [
        other(['{大|おお}きい{袋|ふくろ}をください', '{大|おお}きいのをお{願|ねが}いします'], u('{大|おお}きい{方|ほう}ですね。かしこまりました。', 'ookii hou desu ne. kashikomarimashita', 'The large one. Certainly.'), '<cutlery>'),
        other(['{二枚|にまい}お{願|ねが}いします', '{二|ふた}つください'], u('はい、{二枚|にまい}お{付|つ}けしますね。', 'hai, nimai otsuke shimasu ne', "Right, I'll add two."), '<cutlery>'),
      ],
      refusal: { line: u('では、{袋|ふくろ}なしで。', 'dewa, fukuro nashi de', 'No bag, then.'), next: '<cutlery>' },
    },
    'answer-chopsticks': {
      nudge: u('お{箸|はし}は、{何膳|なんぜん}お{付|つ}けしますか？', 'ohashi wa, nanzen otsuke shimasu ka', 'How many pairs of chopsticks shall I put in?'),
      others: [
        other(['はい、お{願|ねが}いします', 'はい'], u('{何膳|なんぜん}お{付|つ}けしますか？', 'nanzen otsuke shimasu ka', 'How many pairs?')),
        other(['スプーンをください', 'スプーンをお{願|ねが}いします', 'スプーンはありますか'], u('はい、スプーンをお{付|つ}けしますね。', 'hai, supuun wo otsuke shimasu ne', "Right, I'll add a spoon."), 'ask-payment'),
        other(['フォークをください', 'フォークをお{願|ねが}いします', 'フォークはありますか'], u('はい、フォークをお{付|つ}けしますね。', 'hai, fooku wo otsuke shimasu ne', "Right, I'll add a fork."), 'ask-payment'),
      ],
      refusal: { line: u('かしこまりました。では、お{箸|はし}なしで。', 'kashikomarimashita. dewa, ohashi nashi de', 'Certainly. No chopsticks, then.'), next: 'ask-payment' },
    },
    'answer-which': {
      others: [
        other(['はい、お{願|ねが}いします', 'はい'], u('<one>と<one.other>、どちらがよろしいですか？', '<one> to <one.other>, dochira ga yoroshii desu ka', '<One> or <one.other>, which would you like?')),
        other(['どちらでもいいです', 'どっちでもいいです'], u('では、<one>をお{付|つ}けしますね。', 'dewa, <one> wo otsuke shimasu ne', "I'll add <one>, then."), 'ask-payment'),
      ],
      refusal: { line: u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), next: 'ask-payment' },
    },
    'answer-payment': {
      nudge: cardOrCash,
      others: [other(['やめます', '{買|か}いません', 'キャンセルします'], u('かしこまりました。またお{越|こ}しくださいませ。', 'kashikomarimashita. mata okoshi kudasaimase', 'Certainly. Please come again.'), null)],
    },
    'order-snack': {
      help: u('<snack>でよろしいですか？', '<snack> de yoroshii desu ka', 'A <snack>, is it?'),
      others: [
        other(['おすすめは{何|なん}ですか', '{何|なに}がありますか', '{何|なに}がおいしいですか'], u('<snack>が{人気|にんき}ですよ。', '<snack> ga ninki desu yo', 'The <snack> is popular.')),
        other(['<snack>はありますか'], u('はい、ございますよ。お{一|ひと}つですか？', 'hai, gozaimasu yo. ohitotsu desu ka', 'Yes, we do. Just the one?')),
        other(['<snack>を{二|ふた}つください', '<snack>{二|ふた}つお{願|ねが}いします'], u('<snack>をお{二|ふた}つですね。', '<snack> wo ofutatsu desu ne', 'Two, then.'), '<snackReady>'),
      ],
      refusal: { line: u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), next: 'ask-payment' },
    },
    'check-wait': {
      others: [
        other(['{大丈夫|だいじょうぶ}です', '{待|ま}ちます', 'はい、{待|ま}ちます', 'はい'], u('ありがとうございます。<wait>ほどですが、よろしいですか？', 'arigatou gozaimasu. <wait> hodo desu ga, yoroshii desu ka', 'Thank you. It is about <wait>, is that all right?')),
        other(['じゃあ、いいです', 'じゃあ、やめます', 'やめます', 'またにします', '{時間|じかん}がないです'], u('かしこまりました。{申|もう}し{訳|わけ}ございません。', 'kashikomarimashita. moushiwake gozaimasen', "Certainly. I'm sorry about that."), 'ask-payment'),
      ],
    },
    'eat-now': {
      others: [
        other(['{後|あと}で{食|た}べます', '{家|いえ}で{食|た}べます', '{持|も}って{帰|かえ}ります', 'いえ、{後|あと}で'], u('では、{袋|ふくろ}にお{入|い}れしますね。', 'dewa, fukuro ni oire shimasu ne', "I'll put it in a bag, then."), 'ask-payment'),
      ],
      refusal: { line: u('では、{袋|ふくろ}にお{入|い}れしますね。', 'dewa, fukuro ni oire shimasu ne', "I'll put it in a bag, then."), next: 'ask-payment' },
    },
    'pay-cash': {
      help: u('{現金|げんきん}でよろしいですか？', 'genkin de yoroshii desu ka', 'Would cash be all right?'),
      others: [
        other(['カードでお{願|ねが}いします', 'クレジットカードでお{願|ねが}いします', 'カードしかないです'], u('{申|もう}し{訳|わけ}ございません、カードはお{使|つか}いいただけなくて。スイカやペイペイは{大丈夫|だいじょうぶ}です。', 'moushiwake gozaimasen, kaado wa otsukai itadakenakute. suika ya peipei wa daijoubu desu', "I'm so sorry, cards aren't working. Suica and PayPay are fine.")),
        other(['{現金|げんきん}がないです', '{現金|げんきん}はありません', '{現金|げんきん}を{持|も}っていません'], u('スイカやペイペイもお{使|つか}いいただけますよ。', 'suika ya peipei mo otsukai itadakemasu yo', 'You can use Suica or PayPay too.')),
      ],
      refusal: { line: u('かしこまりました。{申|もう}し{訳|わけ}ございません。', 'kashikomarimashita. moushiwake gozaimasen', "Certainly. I'm very sorry."), next: null },
    },
    'no-worries': { nudge: u('お{急|いそ}ぎのところ、すみません。', 'oisogi no tokoro, sumimasen', 'Sorry to hold you up.') },
  },
};

export default konbini;
