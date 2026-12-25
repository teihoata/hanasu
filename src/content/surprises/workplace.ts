import type { Surprises } from '../../core/types.js';
import { about, clock, other, u, v, weekdays } from '../helpers.js';

const work: Surprises = {
  also: {
    deadline: [v('{今日|きょう}', 'kyou', 'today'), v('{明後日|あさって}', 'asatte', 'the day after tomorrow'), v('{来週|らいしゅう}の{月曜日|げつようび}', 'raishuu no getsuyoubi', 'Monday next week'), ...weekdays, ...clock],
    away: [v('{休|やす}みです', 'yasumi desu', 'off today'), v('{出張中|しゅっちょうちゅう}です', 'shutchouchuu desu', 'away on business'), v('{電話中|でんわちゅう}です', 'denwachuu desu', 'on the phone')],
    back: clock,
    meet: clock,
  },
  words: [
    { about: ['{資料|しりょう}'], line: u('{会議|かいぎ}で{見|み}る{紙|かみ}のことです。', 'kaigi de miru kami no koto desu', 'It means the papers we look at in a meeting.') },
    { about: ['{見積|みつ}もり'], line: u('いくらかかるか{書|か}いた{紙|かみ}です。', 'ikura kakaru ka kaita kami desu', 'It is a paper that says how much something will cost.') },
    { about: ['{翻訳|ほんやく}'], line: u('{英語|えいご}を{日本語|にほんご}にする{仕事|しごと}です。', 'eigo wo nihongo ni suru shigoto desu', 'It is the work of putting English into Japanese.') },
    { about: ['{会議|かいぎ}'], line: u('ミーティングのことです。', 'miitingu no koto desu', 'It means a meeting.') },
    { about: ['{準備|じゅんび}'], line: u('{始|はじ}める{前|まえ}にすることです。', 'hajimeru mae ni suru koto desu', 'It is what you do before you start.') },
    { about: ['{伝|つた}えて'], line: u('{私|わたし}の{言葉|ことば}を、{山本|やまもと}さんに{言|い}うことです。', 'watashi no kotoba wo, yamamoto san ni iu koto desu', 'It means telling Yamamoto what I said.') },
    { about: ['{飲|の}みに{行|い}きませんか', '{飲|の}みに'], line: u('お{酒|さけ}を{飲|の}んだり、ご{飯|はん}を{食|た}べたりすることです。', 'osake wo nondari, gohan wo tabetari suru koto desu', 'It means having a drink and something to eat.') },
  ],
  asks: [
    about(['{誰|だれ}', 'だれ'], u('{山本|やまもと}さんと{鈴木|すずき}さんが{来|き}ますよ。', 'yamamoto san to suzuki san ga kimasu yo', 'Yamamoto and Suzuki are coming.'), 'answer-drinks', 'check-meet'),
    about(['どこ'], u('{駅|えき}の{近|ちか}くのお{店|みせ}です。', 'eki no chikaku no omise desu', 'It is a place near the station.'), 'answer-drinks', 'check-meet'),
    about(['コピー'], u('コピー{機|き}は、{窓|まど}の{横|よこ}です。', 'kopiiki wa, mado no yoko desu', 'The copier is beside the window.')),
    about(['どこ'], u('{会議|かいぎ}は{三階|さんがい}です。', 'kaigi wa sangai desu', 'The meeting is on the third floor.')),
  ],
  turns: {
    'yes-moment': {
      others: [other(['すみません、{今|いま}はちょっと', '{今|いま}はちょっと', '{今|いま}、{忙|いそが}しいです', 'すみません、{後|あと}でもいいですか'], u('わかりました。じゃあ、また{後|あと}で{来|き}ますね。', 'wakarimashita. jaa, mata ato de kimasu ne', "All right. I'll come back later, then."), null)],
    },
    'say-by': {
      nudge: u('{今日|きょう}ですか、{明日|あした}ですか？', 'kyou desu ka, ashita desu ka', 'Will it be today, or tomorrow?'),
      others: [other(['もうできました', 'もうできています', 'もう{終|お}わりました'], u('{早|はや}いですね！', 'hayai desu ne', 'That was quick!'), 'meeting-moved')],
    },
    offer: {
      others: [other(['{大変|たいへん}ですね', '{頑張|がんば}ってください', '{大変|たいへん}ですね。{頑張|がんば}ってください'], u('そうなんですよ。', 'sou nan desu yo', "It is, isn't it?"), 'nearly-done')],
    },
    leave: { others: [other(['まだ{帰|かえ}りません', 'まだ{仕事|しごと}があります'], u('そうですか。{無理|むり}しないでくださいね。', 'sou desu ka. muri shinaide kudasai ne', "I see. Don't overdo it."), null)] },
    'say-away': {
      others: [
        other(['わかりません', 'すみません、わかりません', 'ちょっとわかりません'], u('そうですか。じゃあ、また{来|き}ます。', 'sou desu ka. jaa, mata kimasu', "I see. I'll come back, then."), null),
        other(['はい、います', 'はい、あそこにいます', 'あそこです', 'あそこにいます'], u('あ、いましたね。ありがとうございます。', 'a, imashita ne. arigatou gozaimasu', "Ah, there. Thank you."), null),
      ],
    },
    'say-back': {
      nudge: u('{一時|いちじ}ですか、{二時|にじ}ですか？', 'ichiji desu ka, niji desu ka', 'At one, or at two?'),
      others: [other(['わかりません', 'すみません、わかりません', 'ちょっとわかりません'], u('そうですか。', 'sou desu ka', 'I see.'), 'pass-on')],
    },
    'say-not-yet': {
      others: [other(['はい、できました', 'できました', 'はい、もうできました'], u('{早|はや}いですね。ありがとうございます。', 'hayai desu ne. arigatou gozaimasu', 'That was quick. Thank you.'), null)],
    },
    promise: {
      others: [other(['ちょっと{難|むずか}しいです', '{難|むずか}しいです', 'すみません、ちょっと{難|むずか}しいです', '{無理|むり}です'], u('わかりました。じゃあ、{一緒|いっしょ}にやりましょう。', 'wakarimashita. jaa, issho ni yarimashou', "All right. Let's do it together, then."), null)],
    },
  },
};

export default work;
