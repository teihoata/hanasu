import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const visit: Surprises = {
  also: { drink: [v('ビール', 'biiru', 'beer'), v('{緑茶|りょくちゃ}', 'ryokucha', 'green tea'), v('{牛乳|ぎゅうにゅう}', 'gyuunyuu', 'milk')] },
  words: [
    { about: ['スリッパ'], line: u('{家|いえ}の{中|なか}で{履|は}くものですよ。', 'ie no naka de haku mono desu yo', 'You wear them on your feet indoors.') },
    { about: ['お{口|くち}に{合|あ}い', 'お{口|くち}'], line: u('{美味|おい}しいですか、という{意味|いみ}です。', 'oishii desu ka, to iu imi desu', 'It means: does it taste good?') },
    { about: ['おかわり'], line: u('もう{少|すこ}し{食|た}べる、という{意味|いみ}です。', 'mou sukoshi taberu, to iu imi desu', 'It means having a little more.') },
    { about: ['{麦茶|むぎちゃ}'], line: u('{麦|むぎ}のお{茶|ちゃ}です。{冷|つめ}たいですよ。', 'mugi no ocha desu. tsumetai desu yo', 'It is tea made from barley. It is cold.') },
    { about: ['{肉|にく}じゃが'], line: u('お{肉|にく}とじゃがいもの{料理|りょうり}ですよ。', 'oniku to jagaimo no ryouri desu yo', 'It is a dish of meat and potatoes.') },
    { about: ['{納豆|なっとう}'], line: u('{大豆|だいず}の{食|た}べ{物|もの}です。{体|からだ}にいいんですよ。', 'daizu no tabemono desu. karada ni ii ndesu yo', 'It is made from soybeans. It is good for you.') },
    { about: ['{梅干|うめぼ}し'], line: u('{梅|うめ}の{食|た}べ{物|もの}です。とてもすっぱいですよ。', 'ume no tabemono desu. totemo suppai desu yo', 'It is a pickled plum. It is very sour.') },
    { about: ['{泊|と}まって', '{泊|と}まります'], line: u('{今日|きょう}、うちで{寝|ね}ることですよ。', 'kyou, uchi de neru koto desu yo', 'It means sleeping here tonight.') },
  ],
  asks: [
    about(['{手伝|てつだ}'], u('いいんですよ、{座|すわ}っていてください。', 'ii ndesu yo, suwatte ite kudasai', "That's all right, do sit down.")),
    about(['{入|はい}って'], u('お{肉|にく}と{野菜|やさい}ですよ。', 'oniku to yasai desu yo', 'There is meat and vegetables in it.')),
    about(['{靴|くつ}'], u('{靴|くつ}は、そこで{大丈夫|だいじょうぶ}ですよ。', 'kutsu wa, soko de daijoubu desu yo', 'Your shoes are fine just there.')),
    about(['Wi-Fi', 'ワイファイ'], u('はい、ありますよ。{後|あと}で{教|おし}えますね。', 'hai, arimasu yo. ato de oshiemasu ne', "Yes, we have it. I'll tell you later.")),
  ],
  turns: {
    'step-in': { others: [other(['ありがとうございます', 'はい', 'はい、ありがとうございます'], u('どうぞ、どうぞ。', 'douzo, douzo', 'Come in, come in.'), 'slippers')] },
    'give-gift': {
      others: [other(['お{土産|みやげ}です', 'プレゼントです', 'これ、お{土産|みやげ}です', 'これはプレゼントです'], u('え、いいんですか？', 'e, ii ndesu ka', 'Oh, for us?'), 'thanks-gift')],
    },
    'accept-drink': {
      otherwise: u('ごめんなさい、<said>はないんです。<drink>でもいいですか？', 'gomen nasai, <said> wa nai ndesu. <drink> demo ii desu ka', "I'm sorry, we have no <said>. Is <drink> all right?"),
      others: [other(['お{水|みず}をください', 'お{水|みず}をお{願|ねが}いします', '{水|みず}をください'], u('お{水|みず}ですね。', 'omizu desu ne', 'Some water, then.'), 'dinner')],
    },
    'say-tasty': {
      others: [other(['ちょっと{辛|から}いです', '{辛|から}いです', 'ちょっと{熱|あつ}いです', '{熱|あつ}いです'], u('あ、ごめんなさい。お{水|みず}をどうぞ。', 'a, gomen nasai. omizu wo douzo', "Oh, I'm sorry. Here is some water."), 'late')],
    },
    'ask-toilet': {
      others: [other(['いいえ', '{大丈夫|だいじょうぶ}です', 'いえ、{大丈夫|だいじょうぶ}です', 'ありがとうございます。{大丈夫|だいじょうぶ}です'], u('そうですか。もうすぐご{飯|はん}ですからね。', 'sou desu ka. mou sugu gohan desu kara ne', 'All right. Dinner will be ready soon.'), null)],
    },
    'not-keen': {
      others: [other(['はい、{好|す}きです', '{好|す}きです', 'はい、{食|た}べられます', '{食|た}べられます', 'はい、{大丈夫|だいじょうぶ}です'], u('まあ、すごい！', 'maa, sugoi', 'Goodness, well done!'), 'eat-lots')],
    },
    'kind-no': {
      others: [other(['いいんですか？ ありがとうございます', 'いいんですか', 'はい、お{願|ねが}いします', 'じゃあ、お{願|ねが}いします'], u('もちろんです。じゃあ、お{布団|ふとん}を{出|だ}しますね。', 'mochiron desu. jaa, ofuton wo dashimasu ne', "Of course. I'll get the bedding out."), null)],
    },
    'accept-lift': { refusal: { line: u('じゃあ、{傘|かさ}を{持|も}っていってください。{気|き}をつけてくださいね。', 'jaa, kasa wo motte itte kudasai. ki wo tsukete kudasai ne', 'Take an umbrella, then. Do be careful.'), next: null } },
  },
};

export default visit;
