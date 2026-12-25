import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const delivery: Surprises = {
  name: 'me',
  also: {
    spot: [v('{玄関|げんかん}', 'genkan', 'in the entrance hall'), v('{机|つくえ}の{上|うえ}', 'tsukue no ue', 'on the desk'), v('そこ', 'soko', 'just there'), v('{靴|くつ}の{横|よこ}', 'kutsu no yoko', 'beside the shoes')],
    leave: [v('{玄関|げんかん}の{前|まえ}', 'genkan no mae', 'outside the front door'), v('{階段|かいだん}の{下|した}', 'kaidan no shita', 'under the stairs'), v('{椅子|いす}の{上|うえ}', 'isu no ue', 'on the chair')],
    window: [v('{明日|あした}', 'ashita', 'tomorrow'), v('{午前中|ごぜんちゅう}', 'gozenchuu', 'the morning'), v('{九時|くじ}', 'kuji', 'nine')],
  },
  words: [
    { about: ['{判子|はんこ}'], line: u('お{名前|なまえ}のスタンプです。サインでも{大丈夫|だいじょうぶ}ですよ。', 'onamae no sutanpu desu. sain demo daijoubu desu yo', 'It is a stamp with your name. A signature is fine too.') },
    { about: ['{宅配便|たくはいびん}'], line: u('お{荷物|にもつ}をお{家|うち}まで{届|とど}けるサービスです。', 'onimotsu wo ouchi made todokeru saabisu desu', 'It is a service that brings parcels to your home.') },
    { about: ['{再配達|さいはいたつ}'], line: u('もう{一度|いちど}、お{届|とど}けすることです。', 'mou ichido, otodoke suru koto desu', 'It means bringing it again.') },
    { about: ['ご{在宅|ざいたく}'], line: u('お{家|うち}にいらっしゃる、という{意味|いみ}です。', 'ouchi ni irassharu, to iu imi desu', 'It means that you are at home.') },
    { about: ['お{運|はこ}び'], line: u('お{荷物|にもつ}を{持|も}っていくことです。', 'onimotsu wo motte iku koto desu', 'It means carrying your parcel for you.') },
  ],
  asks: [
    about(['{誰|だれ}から', 'だれから', 'どこから'], u('<sender>{様|さま}からです。', '<sender>sama kara desu', 'It is from <sender>.')),
    about(['いくら', 'お{金|かね}'], u('お{支払|しはら}いは、もう{済|す}んでいます。', 'oshiharai wa, mou sunde imasu', 'It has already been paid for.')),
    about(['{重|おも}い'], u('{少|すこ}し{重|おも}いです。お{気|き}をつけください。', 'sukoshi omoi desu. oki wo tsuke kudasai', 'It is a little heavy. Please be careful.')),
  ],
  turns: {
    'answer-door': { nudge: u('お{荷物|にもつ}です。{今|いま}、いらっしゃいますか？', 'onimotsu desu. ima, irasshaimasu ka', 'I have a parcel. Are you there?') },
    'offer-sign': {
      help: u('では、サインになさいますか？', 'dewa, sain ni nasaimasu ka', 'Would you like to sign, then?'),
      others: [
        other(['{判子|はんこ}がないです', '{判子|はんこ}を{持|も}っていません', 'ありません'], u('では、サインになさいますか？', 'dewa, sain ni nasaimasu ka', 'Would you like to sign, then?')),
        other(['はい、どうぞ', 'はい'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'how-many'),
      ],
    },
    'say-spot': { nudge: u('ここですか、ドアの{横|よこ}ですか？', 'koko desu ka, doa no yoko desu ka', 'Right here, or beside the door?') },
    'leave-it': {
      others: [other(['はい、{今|いま}{行|い}きます', '{今|いま}{行|い}きます', 'はい、{大丈夫|だいじょうぶ}です', '{大丈夫|だいじょうぶ}です', 'はい'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'name-check')],
    },
    'ask-again': { help: u('お{荷物|にもつ}の{再配達|さいはいたつ}でしょうか？', 'onimotsu no saihaitatsu deshou ka', 'Is it about delivering a parcel again?') },
    'take-window': { otherwise: u('{申|もう}し{訳|わけ}ございません、{空|あ}いているのは<window>だけなんです。<window>はいかがですか？', 'moushiwake gozaimasen, aite iru no wa <window> dake nan desu. <window> wa ikaga desu ka', "I'm so sorry, <window> is all we have free. How would that be?") },
    'be-home': {
      others: [other(['いいえ', 'いいえ、いません', '{家|いえ}にいません', 'いいえ、{家|いえ}にいません'], u('では、もう{一度|いちど}、{時間|じかん}を{決|き}めましょう。', 'dewa, mou ichido, jikan wo kimemashou', "Let's settle on a time again, then."), 'offer-window')],
    },
    'say-next-door': {
      others: [other(['わかりません', 'すみません、わかりません', 'ちょっとわかりません', '{知|し}りません'], u('かしこまりました。{探|さが}してみますね。', 'kashikomarimashita. sagashite mimasu ne', "Certainly. I'll have a look for it."), 'leave')],
    },
  },
};

export default delivery;
