import type { Surprises } from '../../core/types.js';
import { about, clock, dates, other, u, v, weekdays } from '../helpers.js';

const booking: Surprises = {
  call: u('もしもし？', 'moshi moshi', 'Hello?'),
  also: {
    guest: [
      v('ブラウン', 'buraun', 'Brown', { spell: v('{B|ビー}{R|アール}{O|オー}{W|ダブリュー}{N|エヌ}', 'bii aaru oo daburyuu enu', 'B-R-O-W-N') }),
      v('ジョーンズ', 'joonzu', 'Jones', { spell: v('{J|ジェー}{O|オー}{N|エヌ}{E|イー}{S|エス}', 'jee oo enu ii esu', 'J-O-N-E-S') }),
      v('アンナ', 'anna', 'Anna', { spell: v('{A|エー}{N|エヌ}{N|エヌ}{A|エー}', 'ee enu enu ee', 'A-N-N-A') }),
    ],
    offer: [...weekdays, ...dates, ...clock],
  },
  words: [
    { about: ['つづり', 'アルファベット'], line: u('{名前|なまえ}の{文字|もじ}を、{一|ひと}つずつ{言|い}うことです。', 'namae no moji wo, hitotsu zutsu iu koto desu', 'It means saying the letters of the name one by one.') },
    { about: ['{復唱|ふくしょう}'], line: u('{確認|かくにん}のために、もう{一度|いちど}{言|い}うことです。', 'kakunin no tame ni, mou ichido iu koto desu', 'It means saying it again to check.') },
    { about: ['{患者様|かんじゃさま}', '{患者|かんじゃ}'], line: u('{歯医者|はいしゃ}にいらっしゃる{方|かた}のことです。', 'haisha ni irassharu kata no koto desu', 'It means the person who is coming to the dentist.') },
    { about: ['{当院|とういん}'], line: u('この{歯医者|はいしゃ}のことです。', 'kono haisha no koto desu', 'It means this dental clinic.') },
    { about: ['{予約番号|よやくばんごう}', 'ご{予約番号|よやくばんごう}'], line: u('{予約|よやく}の{時|とき}にお{伝|つた}えした、{三|みっ}つの{数字|すうじ}です。', 'yoyaku no toki ni otsutae shita, mittsu no suuji desu', 'It is the three digits we gave you when you booked.') },
    { about: ['{変更|へんこう}'], line: u('{変|か}えることです。', 'kaeru koto desu', 'It means changing it.') },
  ],
  asks: [
    about(['どこ', '{場所|ばしょ}'], u('{駅|えき}の{前|まえ}でございます。', 'eki no mae de gozaimasu', 'We are in front of the station.')),
    about(['いくら', '{保険|ほけん}'], u('{保険証|ほけんしょう}がなくても、{大丈夫|だいじょうぶ}です。', 'hokenshou ga nakute mo, daijoubu desu', 'It is fine to come without an insurance card.')),
    about(['{英語|えいご}'], u('はい、{英語|えいご}も{少|すこ}し{大丈夫|だいじょうぶ}です。', 'hai, eigo mo sukoshi daijoubu desu', 'Yes, we speak a little English.')),
    about(['なん{時|じ}'], u('{朝|あさ}{九時|くじ}から、{夜|よる}{七時|しちじ}までです。', 'asa kuji kara, yoru shichiji made desu', 'We are open from nine in the morning to seven in the evening.')),
  ],
  turns: {
    why: {
      help: u('ご{予約|よやく}でしょうか？', 'goyoyaku deshou ka', 'Is it about a booking?'),
      others: [other(['{間違|まちが}えました', 'すみません、{間違|まちが}えました', '{間違|まちが}い{電話|でんわ}です'], u('いえいえ、{失礼|しつれい}いたします。', 'ieie, shitsurei itashimasu', 'Not at all. Goodbye.'), null)],
    },
    spell: {
      nudge: u('ゆっくり、{一|ひと}つずつお{願|ねが}いします。', 'yukkuri, hitotsu zutsu onegai shimasu', 'Slowly, one at a time, please.'),
      others: [other(['わかりません', 'つづりはわかりません', 'すみません、わかりません'], u('では、カタカナでお{書|か}きしますね。', 'dewa, katakana de okaki shimasu ne', "I'll write it in katakana, then."), 'ask-number')],
    },
    'give-number': {
      nudge: u('{数字|すうじ}を{一|ひと}つずつ、ゆっくりお{願|ねが}いします。', 'suuji wo hitotsu zutsu, yukkuri onegai shimasu', 'One digit at a time, slowly, please.'),
      others: [other(['{電話番号|でんわばんごう}はありません', '{電話|でんわ}はありません', '{番号|ばんごう}がわかりません', 'わかりません'], u('では、いらっしゃった{時|とき}に{教|おし}えてください。', 'dewa, irasshatta toki ni oshiete kudasai', 'Please tell us when you come, then.'), 'offer-time')],
    },
    'judge-right': {
      others: [other(['いいえ', '{違|ちが}います', 'いいえ、{違|ちが}います'], u('もう{一度|いちど}{確認|かくにん}しますね。<number>でよろしいですか？', 'mou ichido kakunin shimasu ne. <number> de yoroshii desu ka', "Let me check once more. Is it <number>?"))],
    },
    'put-right': {
      others: [
        other(['はい', 'はい、そうです', 'はい、{合|あ}っています', 'はい、{大丈夫|だいじょうぶ}です', '{大丈夫|だいじょうぶ}です', 'はい、お{願|ねが}いします', 'お{願|ねが}いします', 'そうです'], u('{念|ねん}のため、もう{一度|いちど}{申|もう}し{上|あ}げます。<number.wrong>です。', 'nen no tame, mou ichido moushiagemasu. <number.wrong> desu', 'Let me say it once more, to be sure. It is <number.wrong>.')),
        other(['いいえ', '{違|ちが}います', 'いいえ、{違|ちが}います'], u('{失礼|しつれい}いたしました。{番号|ばんごう}をもう{一度|いちど}お{願|ねが}いします。', 'shitsurei itashimashita. bangou wo mou ichido onegai shimasu', "I'm sorry. Could I have the number again?")),
      ],
    },
    'take-time': { otherwise: u('{申|もう}し{訳|わけ}ございません、<said>は{空|あ}いていないんです。<offer>はいかがですか？', 'moushiwake gozaimasen, <said> wa aite inai ndesu. <offer> wa ikaga desu ka', "I'm so sorry, <said> is taken. How about <offer>?"), refusal: { line: u('かしこまりました。では、またお{電話|でんわ}ください。', 'kashikomarimashita. dewa, mata odenwa kudasai', 'Certainly. Please ring us again, then.'), next: null } },
    'say-letter': {
      others: [other(['はい', 'はい、そうです', 'そうです', 'はい、{合|あ}っています'], u('{念|ねん}のため、もう{一度|いちど}{申|もう}し{上|あ}げます。<letter.heard>です。', 'nen no tame, mou ichido moushiagemasu. <letter.heard> desu', 'Let me say it once more, to be sure. It is <letter.heard>.'))],
    },
    'give-ticket': {
      others: [other(['わかりません', '{忘|わす}れました', 'すみません、{忘|わす}れました', '{番号|ばんごう}がわかりません'], u('では、お{名前|なまえ}でお{調|しら}べしますね。', 'dewa, onamae de oshirabe shimasu ne', "I'll look it up by name, then."), 'which-day')],
    },
    'take-later': { otherwise: u('{申|もう}し{訳|わけ}ございません、<said>は{空|あ}いていないんです。<later>はいかがですか？', 'moushiwake gozaimasen, <said> wa aite inai ndesu. <later> wa ikaga desu ka', "I'm so sorry, <said> is taken. How about <later>?"), refusal: { line: u('かしこまりました。では、またお{電話|でんわ}ください。', 'kashikomarimashita. dewa, mata odenwa kudasai', 'Certainly. Please ring us again, then.'), next: null } },
    toothache: {
      others: [other(['{検診|けんしん}です', 'クリーニングをお{願|ねが}いします', '{歯|は}のクリーニングです'], u('クリーニングですね。', 'kuriiningu desu ne', 'A check and a clean, then.'), 'whose-name')],
    },
  },
};

export default booking;
