import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const party = (jp: string, romaji: string, en: string, staff: [string, string], bowls: [string, string]) =>
  v(jp, romaji, en, { who: v('', '', `There are ${en} of you.`), say: v('', '', `Say there are ${en} of you`), staff: v(staff[0], staff[1], en), bowls: v(bowls[0], bowls[1], en) });

const restaurant: Surprises = {
  also: {
    party: [
      party('{五人|ごにん}', 'gonin', 'five', ['{五名様|ごめいさま}', 'gomeisama'], ['{五|いつ}つ', 'itsutsu']),
      party('{六人|ろくにん}', 'rokunin', 'six', ['{六名様|ろくめいさま}', 'rokumeisama'], ['{六|むっ}つ', 'muttsu']),
    ],
    dish: [v('{辛味噌|からみそ}ラーメン', 'karamiso raamen', 'spicy miso ramen'), v('チャーハン', 'chaahan', 'fried rice'), v('{餃子|ぎょうざ}', 'gyouza', 'gyoza')],
    allergy: [v('{牛乳|ぎゅうにゅう}', 'gyuunyuu', 'milk'), v('かに', 'kani', 'crab'), v('{小麦|こむぎ}', 'komugi', 'wheat'), v('{魚|さかな}', 'sakana', 'fish'), v('ナッツ', 'nattsu', 'nuts')],
  },
  words: [
    { about: ['<topping>'], line: u('{上|うえ}にのせる<topping>です。', 'ue ni noseru <topping> desu', 'It is the <topping> that goes on top.') },
    { about: ['{硬|かた}さ', '{硬|かた}め'], line: u('{麺|めん}がやわらかいか、かたいか、です。', 'men ga yawarakai ka, katai ka, desu', 'It is whether the noodles are soft or firm.') },
    { about: ['{満席|まんせき}'], line: u('{席|せき}がいっぱい、という{意味|いみ}です。', 'seki ga ippai, to iu imi desu', 'It means every seat is taken.') },
    { about: ['{何名様|なんめいさま}', '{名様|めいさま}'], line: u('{何人|なんにん}ですか、という{意味|いみ}です。', 'nannin desu ka, to iu imi desu', 'It means “how many people?”') },
    { about: ['{人気|にんき}'], line: u('みんなが{好|す}き、という{意味|いみ}です。', 'minna ga suki, to iu imi desu', 'It means everybody likes it.') },
    { about: ['アレルギー'], line: u('{食|た}べると{体|からだ}によくないもののことです。', 'taberu to karada ni yokunai mono no koto desu', 'It means a food that makes you ill.') },
    { about: ['<alt>'], line: u('こちらの{写真|しゃしん}の{麺|めん}です。{人気|にんき}ですよ。', 'kochira no shashin no men desu. ninki desu yo', 'It is the noodles in this photo. They are popular.') },
    { about: ['{売|う}り{切|き}れ'], line: u('もうない、という{意味|いみ}です。', 'mou nai, to iu imi desu', 'It means there are none left.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('<price>になります。', '<price> ni narimasu', 'It will be <price>.'), 'bill'),
    about(['いくら', 'なん{円|えん}'], u('{値段|ねだん}は、こちらのメニューに{書|か}いてあります。', 'nedan wa, kochira no menyuu ni kaite arimasu', 'The prices are here on the menu.')),
    about(['トイレ', 'お{手洗|てあら}い'], u('お{手洗|てあら}いは、{奥|おく}の{左|ひだり}です。', 'otearai wa, oku no hidari desu', 'The toilet is at the back, on the left.')),
    about(['カード', 'ペイペイ'], u('はい、カードも{大丈夫|だいじょうぶ}です。', 'hai, kaado mo daijoubu desu', 'Yes, cards are fine.')),
    about(['{辛|から}い'], u('いえ、{辛|から}くないですよ。', 'ie, karakunai desu yo', "No, it isn't spicy.")),
    about(['{水|みず}', 'お{水|みず}'], u('お{水|みず}は、あちらでご{自由|じゆう}にどうぞ。', 'omizu wa, achira de gojiyuu ni douzo', 'Please help yourself to water over there.')),
    about(['{肉|にく}', '{豚|ぶた}'], u('はい、{豚肉|ぶたにく}が{入|はい}っています。', 'hai, butaniku ga haitte imasu', 'Yes, there is pork in it.')),
  ],
  turns: {
    'answer-many': {
      nudge: u('お{一人|ひとり}ですか、お{二人|ふたり}ですか？', 'ohitori desu ka, ofutari desu ka', 'Just you, or two of you?'),
      others: [other(['{後|あと}で{友達|ともだち}が{来|き}ます', 'もう{一人|ひとり}{来|き}ます'], u('かしこまりました。{全部|ぜんぶ}で{何人|なんにん}ですか？', 'kashikomarimashita. zenbu de nannin desu ka', 'Certainly. How many in all?'))],
    },
    recommend: {
      help: u('おすすめをお{伝|つた}えしましょうか？', 'osusume wo otsutae shimashou ka', 'Shall I tell you what we recommend?'),
      others: [
        other(['メニューをください', 'メニューはありますか', 'メニューをお{願|ねが}いします', '{英語|えいご}のメニューはありますか'], u('はい、こちらがメニューです。', 'hai, kochira ga menyuu desu', 'Here is the menu.'), 'miso'),
        other(['すみません', 'すみません、{注文|ちゅうもん}いいですか', '{注文|ちゅうもん}お{願|ねが}いします'], u('はい、お{伺|うかが}いします。おすすめもございますよ。', 'hai, oukagai shimasu. osusume mo gozaimasu yo', "Yes, what can I get you? There's a house favourite too."), 'miso'),
        other(['<dish>をください', '<dish>をお{願|ねが}いします', '<dish>はありますか'], u('お{目|め}が{高|たか}いですね。', 'ome ga takai desu ne', 'You have a good eye.'), 'miso'),
        other(['お{水|みず}をください', 'お{水|みず}お{願|ねが}いします'], u('はい、お{水|みず}です。どうぞ。', 'hai, omizu desu. douzo', 'Here is your water.')),
      ],
    },
    order: {
      help: u('<dish>でよろしいですか？', '<dish> de yoroshii desu ka', 'The <dish>, is it?'),
      others: [
        other(['ほかに{何|なに}がありますか', 'ほかのはありますか', '{何|なに}がありますか'], u('<alt>もございますよ。', '<alt> mo gozaimasu yo', 'We have <alt> too.')),
        other(['<alt>をください', '<alt>をお{願|ねが}いします', '<alt>にします'], u('<alt>ですね。かしこまりました。', '<alt> desu ne. kashikomarimashita', '<Alt>. Certainly.'), '<afterOrder>'),
        other(['ビールもください', 'ビールをください'], u('はい、ビールですね。ラーメンはどれになさいますか？', 'hai, biiru desu ne. raamen wa dore ni nasaimasu ka', 'A beer, right. Which ramen would you like?')),
      ],
      refusal: { line: u('かしこまりました。お{決|き}まりになりましたら、お{呼|よ}びください。', 'kashikomarimashita. okimari ni narimashitara, oyobi kudasai', 'Certainly. Call me when you have decided.') },
    },
    'answer-firm': {
      nudge: u('{硬|かた}めと{普通|ふつう}と{柔|やわ}らかめ、どれがいいですか？', 'katame to futsuu to yawarakame, dore ga ii desu ka', 'Firm, regular or soft, which would you like?'),
      others: [
        other(['なんでもいいです', 'どれでもいいです', 'おすすめは{何|なん}ですか', 'おまかせします', 'はい', '{大丈夫|だいじょうぶ}です'], u('では、{普通|ふつう}でお{作|つく}りしますね。', 'dewa, futsuu de otsukuri shimasu ne', "I'll make them regular, then."), 'leek'),
      ],
    },
    'answer-leek': {
      others: [
        other(['いえ、だめです', '{苦手|にがて}です', '<topping>は{苦手|にがて}です', '<topping>が{嫌|きら}いです', '<topping>はだめです', '<topping>は{食|た}べられません', 'いいえ', 'いらないです'], u('では、<topping>{抜|ぬ}きでお{作|つく}りしますね。', 'dewa, <topping> nuki de otsukuri shimasu ne', "I'll make it without <topping>, then."), 'serve'),
        other(['{少|すこ}しだけお{願|ねが}いします', '{少|すく}なめでお{願|ねが}いします'], u('{少|すく}なめですね。かしこまりました。', 'sukuname desu ne. kashikomarimashita', 'Just a little. Certainly.'), 'serve'),
        other(['{多|おお}めでお{願|ねが}いします', 'たくさんお{願|ねが}いします', '<topping>{大好|だいす}きです'], u('{多|おお}めですね。かしこまりました。', 'oome desu ne. kashikomarimashita', 'Plenty of it. Certainly.'), 'serve'),
      ],
    },
    bill: {
      help: u('お{会計|かいけい}でよろしいですか？', 'okaikei de yoroshii desu ka', 'Would you like to pay?'),
      others: [
        other(['もう{一杯|いっぱい}ください', '{替|か}え{玉|だま}をください', '{替|か}え{玉|だま}お{願|ねが}いします', '{餃子|ぎょうざ}もください'], u('{申|もう}し{訳|わけ}ございません、{今日|きょう}はもう{終|お}わりなんです。', 'moushiwake gozaimasen, kyou wa mou owari nan desu', "I'm so sorry, we have finished for today.")),
        other(['お{水|みず}をください', 'お{水|みず}お{願|ねが}いします'], u('はい、お{水|みず}です。どうぞ。', 'hai, omizu desu. douzo', 'Here is your water.')),
        other(['おいしいです', 'おいしいですね'], u('ありがとうございます！', 'arigatou gozaimasu', 'Thank you!')),
      ],
    },
    leaving: {
      nudge: u('お{味|あじ}はいかがでしたか？', 'oaji wa ikaga deshita ka', 'How was it?'),
      others: [
        other(['また{来|き}ます', 'また{来|き}たいです', 'ありがとうございました', 'ありがとうございます'], u('ぜひ！', 'zehi', 'Please do!'), 'come-again'),
        other(['ちょっと{辛|から}かったです', 'ちょっと{熱|あつ}かったです', '{多|おお}かったです', 'お{腹|なか}いっぱいです'], u('そうですか。{次|つぎ}は{言|い}ってくださいね。', 'sou desu ka. tsugi wa itte kudasai ne', 'I see. Do tell us next time.'), 'come-again'),
      ],
    },
    instead: {
      otherwise: u('すみません、<said>はもうないんです。<alt>はいかがですか？', 'sumimasen, <said> wa mou nai ndesu. <alt> wa ikaga desu ka', 'Sorry, <said> is off now. How about <alt>?'),
      others: [other(['ほかに{何|なに}がありますか', '{何|なに}がありますか', 'ほかのはありますか'], u('{今日|きょう}は、<alt>だけなんです。', 'kyou wa, <alt> dake nan desu', 'Today there is only <alt>.'))],
      refusal: { line: u('すみません。またお{待|ま}ちしております！', 'sumimasen. mata omachi shite orimasu', 'Sorry about that. We hope to see you again!'), next: null },
    },
    'say-allergy': {
      help: u('<allergy>は、だめですか？', '<allergy> wa, dame desu ka', "Is it <allergy> you can't have?"),
      others: [
        other(['はい、あります', 'はい', 'あります'], u('{何|なに}が{食|た}べられませんか？', 'nani ga taberaremasen ka', "What can't you eat?")),
        other(['いいえ、ありません', 'ないです', 'アレルギーはありません', '{特|とく}にないです'], u('かしこまりました。{今日|きょう}は<dish>がおすすめですよ。', 'kashikomarimashita. kyou wa <dish> ga osusume desu yo', 'Certainly. Today I would go for the <dish>.'), 'order'),
      ],
    },
    'safe-order': {
      otherwise: u('<said>には<allergy>が{入|はい}っているんです。<dish>でしたら{大丈夫|だいじょうぶ}ですよ。', '<said> ni wa <allergy> ga haitte iru ndesu. <dish> deshitara daijoubu desu yo', 'There is <allergy> in <said>. The <dish> would be fine.'),
      refusal: { line: u('かしこまりました。またお{待|ま}ちしております！', 'kashikomarimashita. mata omachi shite orimasu', 'Certainly. We hope to see you again!'), next: null },
    },
    'wait-or-go': {
      others: [
        other(['{待|ま}てません', '{時間|じかん}がないです', '{急|いそ}いでいます', 'またにします', 'いえ、{今日|きょう}はいいです'], u('そうですか。', 'sou desu ka', 'I see.'), 'later-ok'),
        other(['もう{少|すこ}し{早|はや}くなりますか', '{本当|ほんとう}に<wait>ですか'], u('そうですね、<wait>ぐらいだと{思|おも}います。', 'sou desu ne, <wait> gurai da to omoimasu', "Well, I think it's about <wait>.")),
      ],
      refusal: { line: u('そうですか。', 'sou desu ka', 'I see.'), next: 'later-ok' },
    },
  },
};

export default restaurant;
