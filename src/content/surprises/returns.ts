import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const returns: Surprises = {
  also: {
    when: [v('{今日|きょう}', 'kyou', 'today'), v('{今朝|けさ}', 'kesa', 'this morning'), v('おととい', 'ototoi', 'the day before yesterday'), v('{先月|せんげつ}', 'sengetsu', 'last month'), v('{二日前|ふつかまえ}', 'futsuka mae', 'two days ago')],
    colour: [v('{白|しろ}', 'shiro', 'white'), v('{茶色|ちゃいろ}', 'chairo', 'brown'), v('ピンク', 'pinku', 'pink')],
  },
  words: [
    { about: ['{返品|へんぴん}'], line: u('{買|か}ったものを、お{店|みせ}に{返|かえ}すことです。', 'katta mono wo, omise ni kaesu koto desu', 'It means giving something you bought back to the shop.') },
    { about: ['{交換|こうかん}'], line: u('{新|あたら}しいものに{替|か}えることです。', 'atarashii mono ni kaeru koto desu', 'It means changing it for a new one.') },
    { about: ['{返金|へんきん}'], line: u('お{金|かね}をお{返|かえ}しすることです。', 'okane wo okaeshi suru koto desu', 'It means giving you your money back.') },
    { about: ['お{買|か}い{上|あ}げ'], line: u('{買|か}った、という{意味|いみ}です。', 'katta, to iu imi desu', 'It means that you bought it.') },
    { about: ['{手続|てつづ}き'], line: u('{返品|へんぴん}のための{書類|しょるい}などです。', 'henpin no tame no shorui nado desu', 'It is the paperwork for a return, and so on.') },
    { about: ['{試着|しちゃく}', '{試着室|しちゃくしつ}'], line: u('{買|か}う{前|まえ}に、{着|き}てみることです。', 'kau mae ni, kite miru koto desu', 'It means trying clothes on before you buy.') },
    { about: ['レシート'], line: u('{買|か}った{時|とき}の、{小|ちい}さい{紙|かみ}です。', 'katta toki no, chiisai kami desu', 'It is the little piece of paper from when you bought it.') },
  ],
  asks: [
    about(['なん{時|じ}'], u('{夜|よる}{九時|くじ}まで{開|あ}いております。', 'yoru kuji made aite orimasu', 'We are open until nine at night.')),
    about(['トイレ'], u('トイレは、エレベーターの{横|よこ}でございます。', 'toire wa, erebeetaa no yoko de gozaimasu', 'The toilets are beside the lift.')),
    about(['いくら', 'お{金|かね}'], u('お{金|かね}はかかりません。', 'okane wa kakarimasen', 'There is no charge.')),
  ],
  turns: {
    'say-return': { help: u('ご{返品|へんぴん}でしょうか？', 'gohenpin deshou ka', 'Is it a return?') },
    'say-wrong': {
      nudge: u('{壊|こわ}れていましたか？ サイズの{問題|もんだい}ですか？', 'kowarete imashita ka? saizu no mondai desu ka', 'Was it broken? Or is it the size?'),
      others: [
        other(['{壊|こわ}れました', '{壊|こわ}れているんです', '{使|つか}えません'], u('{壊|こわ}れていたんですね。', 'kowarete ita ndesu ne', 'It was broken, I see.'), 'when-bought'),
        other(['{好|す}きじゃないです', '{色|いろ}が{好|す}きじゃないです', 'サイズが{合|あ}いません'], u('そうでしたか。', 'sou deshita ka', 'I see.'), 'when-bought'),
      ],
    },
    'say-when': { nudge: u('{今週|こんしゅう}ですか、{先週|せんしゅう}ですか？', 'konshuu desu ka, senshuu desu ka', 'Was it this week, or last week?') },
    'give-receipt': {
      others: [other(['レシートはありません', 'レシートがないです', 'ありません', 'レシートをなくしました', 'いいえ、ありません'], u('そうですか。', 'sou desu ka', 'I see.'), 'no-receipt')],
    },
    'ask-want': { nudge: u('{交換|こうかん}ですか、{返金|へんきん}ですか？', 'koukan desu ka, henkin desu ka', 'Would you like another one, or your money back?') },
    'offer-card': {
      help: u('カードの{明細|めいさい}はお{持|も}ちですか？', 'kaado no meisai wa omochi desu ka', 'Do you have your card statement?'),
    },
    'take-colour': {
      otherwise: u('{申|もう}し{訳|わけ}ございません、<said>も{売|う}り{切|き}れなんです。<colour>はいかがですか？', 'moushiwake gozaimasen, <said> mo urikire nan desu. <colour> wa ikaga desu ka', "I'm so sorry, <said> is sold out too. How about <colour>?"),
    },
    'say-size': {
      others: [other(['ちょっと<fit>です', '<fit>です', '{少|すこ}し<fit>です'], u('では、もう{少|すこ}し<fit.other>のをお{持|も}ちしますね。', 'dewa, mou sukoshi <fit.other> no wo omochi shimasu ne', "I'll bring you a <fit.other> one, then."), 'this-one')],
    },
    'ask-try': {
      help: u('{試着|しちゃく}なさいますか？', 'shichaku nasaimasu ka', 'Would you like to try it on?'),
      others: [other(['これにします', 'これをください', 'これをお{願|ねが}いします'], u('ありがとうございます。レジへどうぞ。', 'arigatou gozaimasu. reji e douzo', 'Thank you. This way to the till.'), null)],
    },
  },
};

export default returns;
