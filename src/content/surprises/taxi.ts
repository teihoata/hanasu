import type { Surprises } from '../../core/types.js';
import { about, cardOrCash, morePay, other, u, v } from '../helpers.js';

const taxi: Surprises = {
  also: {
    place: [
      v('{空港|くうこう}', 'kuukou', 'the airport'),
      v('{東京駅|とうきょうえき}', 'toukyou eki', 'Tokyo Station'),
      v('{病院|びょういん}', 'byouin', 'the hospital'),
      v('{図書館|としょかん}', 'toshokan', 'the library'),
      v('{動物園|どうぶつえん}', 'doubutsuen', 'the zoo'),
    ],
    stop: [
      v('ここ', 'koko', 'right here'),
      v('{次|つぎ}の{角|かど}', 'tsugi no kado', 'at the next corner'),
      v('{駅|えき}の{前|まえ}', 'eki no mae', 'in front of the station'),
      v('{入口|いりぐち}の{前|まえ}', 'iriguchi no mae', 'in front of the entrance'),
    ],
    pay: morePay,
  },
  words: [
    { about: ['{高速|こうそく}'], line: u('{速|はや}く{走|はし}れる{道|みち}です。お{金|かね}が{少|すこ}しかかります。', 'hayaku hashireru michi desu. okane ga sukoshi kakarimasu', 'It is a road where we can go fast. It costs a little.') },
    { about: ['{領収書|りょうしゅうしょ}'], line: u('お{支払|しはら}いの{後|あと}にお{渡|わた}しする、レシートのことです。', 'oshiharai no ato ni owatashi suru, reshiito no koto desu', 'It is the receipt I give you after you pay.') },
    { about: ['お{支払|しはら}い'], line: u('お{金|かね}を{払|はら}うことです。', 'okane wo harau koto desu', 'It means paying.') },
    { about: ['ご{住所|じゅうしょ}', '{住所|じゅうしょ}'], line: u('{場所|ばしょ}の{町|まち}の{名前|なまえ}と{番号|ばんごう}です。', 'basho no machi no namae to bangou desu', 'It is the town and the number of the place.') },
    { about: ['{混|こ}んで'], line: u('{車|くるま}が{多|おお}い、という{意味|いみ}です。', 'kuruma ga ooi, to iu imi desu', 'It means there are a lot of cars.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('だいたい<fare>ぐらいです。', 'daitai <fare> gurai desu', 'It is about <fare>.')),
    about(['カード'], u('はい、カードもお{使|つか}いいただけます。', 'hai, kaado mo otsukai itadakemasu', 'Yes, you can pay by card.')),
    about(['{荷物|にもつ}', 'トランク'], u('はい、お{荷物|にもつ}はトランクにどうぞ。', 'hai, onimotsu wa toranku ni douzo', 'Yes, your luggage can go in the boot.')),
  ],
  turns: {
    'say-place': {
      nudge: u('{駅|えき}ですか、ホテルですか？', 'eki desu ka, hoteru desu ka', 'Is it the station, or a hotel?'),
      others: [other(['この{住所|じゅうしょ}までお{願|ねが}いします', 'ここまでお{願|ねが}いします', 'ここに{行|い}ってください'], u('はい、こちらのご{住所|じゅうしょ}ですね。', 'hai, kochira no gojuusho desu ne', 'Yes, this address, then.'), 'got-going')],
    },
    'ask-time': {
      nudge: u('{何|なに}か{気|き}になることはございますか？', 'nani ka ki ni naru koto wa gozaimasu ka', 'Is there anything you would like to know?'),
      others: [other(['いくらくらいかかりますか', 'いくらですか', 'いくらぐらいですか'], u('だいたい<fare>ぐらいです。', 'daitai <fare> gurai desu', 'It is about <fare>.'))],
    },
    'answer-highway': {
      others: [other(['{高速|こうそく}はいくらですか', 'いくらですか', '{高速代|こうそくだい}はいくらですか'], u('{高速|こうそく}は、{七百円|ななひゃくえん}ぐらいです。', 'kousoku wa, nanahyakuen gurai desu', 'The expressway is about 700 yen.'))],
    },
    pay: { nudge: cardOrCash },
    'show-address': { help: u('スマホの{地図|ちず}で、{場所|ばしょ}を{見|み}せていただけますか？', 'sumaho no chizu de, basho wo misete itadakemasu ka', 'Could you show me the place on the map on your phone?') },
    'say-straight': {
      others: [other(['はい', 'はい、{右|みぎ}です', '{右|みぎ}です', 'はい、お{願|ねが}いします', 'はい、{大丈夫|だいじょうぶ}です', '{大丈夫|だいじょうぶ}です'], u('では、{右|みぎ}に{曲|ま}がりますね。', 'dewa, migi ni magarimasu ne', "I'll turn right, then."), 'near')],
    },
  },
};

export default taxi;
