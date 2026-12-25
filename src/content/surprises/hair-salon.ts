import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const salon: Surprises = {
  name: 'me',
  also: {
    style: [v('{長|なが}め', 'nagame', 'on the long side'), v('{肩|かた}の{長|なが}さ', 'kata no nagasa', 'shoulder length')],
    length: [v('{一|いっ}センチ', 'issenchi', 'one centimetre'), v('{四|よん}センチ', 'yon senchi', 'four centimetres'), v('{八|はっ}センチ', 'hassenchi', 'eight centimetres')],
    more: [v('{三|さん}センチ', 'san senchi', 'three centimetres')],
  },
  words: [
    { about: ['{前髪|まえがみ}'], line: u('{目|め}の{上|うえ}の{髪|かみ}です。', 'me no ue no kami desu', 'It is the hair above your eyes.') },
    { about: ['お{湯加減|ゆかげん}'], line: u('お{湯|ゆ}が{熱|あつ}いか、{冷|つめ}たいか、です。', 'oyu ga atsui ka, tsumetai ka, desu', 'It is whether the water is hot or cold.') },
    { about: ['かゆい'], line: u('{手|て}で{掻|か}きたくなる{感|かん}じです。', 'te de kakitaku naru kanji desu', 'It is when you want to scratch.') },
    { about: ['カラー'], line: u('{髪|かみ}の{色|いろ}を{変|か}えることです。', 'kami no iro wo kaeru koto desu', 'It means changing the colour of your hair.') },
    { about: ['お{会計|かいけい}'], line: u('お{支払|しはら}いのことです。', 'oshiharai no koto desu', 'It means paying.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('カットは<price>でございます。', 'katto wa <price> de gozaimasu', 'A cut is <price>.')),
    about(['どのくらいかかり', 'なん{分|ぷん}', '{時間|じかん}'], u('だいたい{一時間|いちじかん}くらいです。', 'daitai ichijikan kurai desu', 'It takes about an hour.')),
    about(['カード'], u('はい、カードもお{使|つか}いいただけます。', 'hai, kaado mo otsukai itadakemasu', 'Yes, you can pay by card.')),
  ],
  turns: {
    'say-style': {
      nudge: u('{短|みじか}めですか、{長|なが}めですか？', 'mijikame desu ka, nagame desu ka', 'On the short side, or the long side?'),
      others: [
        other(['お{任|まか}せします', 'お{任|まか}せで'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'how-much'),
        other(['カットをお{願|ねが}いします', '{切|き}ってください', '{髪|かみ}を{切|き}りたいです', '{少|すこ}し{切|き}ってください'], u('カットですね。', 'katto desu ne', 'A cut, then.'), 'how-much'),
        other(['この{写真|しゃしん}みたいにしてください', 'この{写真|しゃしん}みたいにしたいです', 'こんな{感|かん}じにしたいです'], u('お{写真|しゃしん}、ありがとうございます。', 'oshashin, arigatou gozaimasu', 'Thank you for the photo.'), 'how-much'),
      ],
    },
    'say-length': { nudge: u('{三|さん}センチくらいですか、{五|ご}センチくらいですか？', 'san senchi kurai desu ka, go senchi kurai desu ka', 'About three centimetres, or about five?') },
    'say-fringe': {
      others: [other(['{前髪|まえがみ}は{切|き}らないでください', '{切|き}らないでください'], u('{前髪|まえがみ}は、このままですね。', 'maegami wa, kono mama desu ne', 'We leave the fringe as it is, then.'), 'water')],
    },
    'water-ok': {
      others: [
        other(['{熱|あつ}いです', 'ちょっと{熱|あつ}いです', '{少|すこ}し{熱|あつ}いです'], u('{失礼|しつれい}いたしました。{少|すこ}し{冷|つめ}たくしますね。…いかがですか？', 'shitsurei itashimashita. sukoshi tsumetaku shimasu ne. ikaga desu ka', "I'm sorry. I'll make it a little cooler. How is that?")),
        other(['{冷|つめ}たいです', 'ちょっと{冷|つめ}たいです', 'ぬるいです'], u('{失礼|しつれい}いたしました。{少|すこ}し{熱|あつ}くしますね。…いかがですか？', 'shitsurei itashimashita. sukoshi atsuku shimasu ne. ikaga desu ka', "I'm sorry. I'll make it a little hotter. How is that?")),
      ],
    },
    'length-ok': {
      others: [other(['もう{少|すこ}し{短|みじか}くしてください', 'もう{少|すこ}し{切|き}ってください', 'もう{少|すこ}し{短|みじか}くお{願|ねが}いします'], u('もう{少|すこ}しですね。', 'mou sukoshi desu ne', 'A little more, then.'), 'how-much-more')],
    },
    'bit-shorter': {
      others: [other(['はい', 'いいですね', 'いい{感|かん}じです', '{大丈夫|だいじょうぶ}です', 'ちょうどいいです'], u('とてもお{似合|にあ}いですよ。', 'totemo oniai desu yo', 'It really suits you.'), 'pay')],
    },
    'agree-more': { otherwise: u('<said>ですね。<said>くらい{切|き}ってもよろしいですか？', '<said> desu ne. <said> kurai kitte mo yoroshii desu ka', '<Said>, then. May I take off about <said>?') },
    'will-wait': { refusal: { line: u('かしこまりました。またお{待|ま}ちしております。', 'kashikomarimashita. mata omachi shite orimasu', 'Certainly. We hope to see you again.'), next: null } },
    'give-name': { nudge: u('お{名字|みょうじ}だけで{大丈夫|だいじょうぶ}です。', 'omyouji dake de daijoubu desu', 'Just your family name is fine.') },
    'no-colour': {
      others: [other(['はい、お{願|ねが}いします', 'はい、カラーもお{願|ねが}いします', 'カラーもお{願|ねが}いします'], u('カラーもですね。', 'karaa mo desu ne', 'Colour as well, then.'), 'treatment')],
    },
  },
};

export default salon;
