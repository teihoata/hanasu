import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const lost: Surprises = {
  name: 'me',
  also: {
    item: [v('{財布|さいふ}', 'saifu', 'a wallet'), v('スーツケース', 'suutsukeesu', 'a suitcase'), v('ポーチ', 'poochi', 'a pouch')],
    colour: [v('{茶色|ちゃいろ}い', 'chairoi', 'brown'), v('{緑|みどり}の', 'midori no', 'green'), v('グレーの', 'guree no', 'grey'), v('ピンクの', 'pinku no', 'pink')],
    contents: [v('パスポート', 'pasupooto', 'a passport'), v('{財布|さいふ}', 'saifu', 'a wallet'), v('{傘|かさ}', 'kasa', 'an umbrella'), v('スマホ', 'sumaho', 'a phone'), v('{服|ふく}', 'fuku', 'some clothes')],
    where: [v('{改札|かいさつ}の{前|まえ}', 'kaisatsu no mae', 'by the ticket gates'), v('{駅|えき}の{中|なか}', 'eki no naka', 'in the station'), v('ホーム', 'hoomu', 'on the platform')],
    when: [v('{今日|きょう}', 'kyou', 'today'), v('おととい', 'ototoi', 'the day before yesterday'), v('さっき', 'sakki', 'a little while ago')],
    spotted: [v('{駅|えき}の{前|まえ}', 'eki no mae', 'in front of the station'), v('{電車|でんしゃ}の{中|なか}', 'densha no naka', 'on the train'), v('コンビニの{前|まえ}', 'konbini no mae', 'in front of the convenience store')],
  },
  words: [
    { about: ['お{調|しら}べ'], line: u('お{探|さが}しする、という{意味|いみ}です。', 'osagashi suru, to iu imi desu', 'It means that I will look for it.') },
    { about: ['{似|に}たもの'], line: u('{同|おな}じようなもの、という{意味|いみ}です。', 'onaji you na mono, to iu imi desu', 'It means something of the same sort.') },
    { about: ['{届|とど}いて'], line: u('{誰|だれ}かが{持|も}ってきてくれた、ということです。', 'dareka ga motte kite kureta, to iu koto desu', 'It means that someone brought it in.') },
    { about: ['{交番|こうばん}'], line: u('{警察|けいさつ}の{人|ひと}がいる、{小|ちい}さい{建物|たてもの}です。', 'keisatsu no hito ga iru, chiisai tatemono desu', 'It is a little building with police officers in it.') },
    { about: ['{窓口|まどぐち}'], line: u('{忘|わす}れ{物|もの}をお{渡|わた}しするカウンターです。', 'wasuremono wo owatashi suru kauntaa desu', 'It is the counter where we hand things back.') },
    { about: ['なくされ'], line: u('なくした、という{意味|いみ}です。', 'nakushita, to iu imi desu', 'It means that you lost it.') },
  ],
  asks: [
    about(['いくら', 'お{金|かね}'], u('お{金|かね}はかかりません。', 'okane wa kakarimasen', 'There is no charge.')),
    about(['なん{時|じ}'], u('{窓口|まどぐち}は<until>までです。', 'madoguchi wa <until> made desu', 'The counter is open until <until>.')),
    about(['パスポート'], u('はい、{受|う}け{取|と}りには、パスポートをお{持|も}ちください。', 'hai, uketori ni wa, pasupooto wo omochi kudasai', 'Yes, please bring your passport when you collect it.')),
  ],
  turns: {
    'say-lost': { nudge: u('{何|なに}をなくされましたか？', 'nani wo nakusaremashita ka', 'What have you lost?') },
    'say-where': {
      missing: {
        when: u('いつなくされましたか？', 'itsu nakusaremashita ka', 'And when did you lose it?'),
        where: u('どこでなくされましたか？', 'doko de nakusaremashita ka', 'And where did you lose it?'),
      },
    },
    describe: {
      nudge: u('{黒|くろ}ですか、{青|あお}ですか？', 'kuro desu ka, ao desu ka', 'Is it black, or blue?'),
      others: [other(['{大|おお}きいです', '{小|ちい}さいです', '{大|おお}きい<item>です', '{小|ちい}さい<item>です'], u('{大|おお}きさは、わかりました。{何色|なにいろ}ですか？', 'ookisa wa, wakarimashita. naniiro desu ka', 'I have the size now. What colour is it?'))],
    },
    'say-inside': { nudge: u('{本|ほん}ですか、カメラですか？', 'hon desu ka, kamera desu ka', 'Is it a book, or a camera?') },
    'not-mine': {
      others: [other(['はい', 'はい、そうです', 'はい、これです', 'これです'], u('では、{中|なか}を{確認|かくにん}しますね。…<contents>は{入|はい}っていませんね。', 'dewa, naka wo kakunin shimasu ne. <contents> wa haitte imasen ne', "Let me check inside, then. There's no sign of what you described: <contents>."))],
    },
    'say-car': {
      others: [other(['わかりません', 'すみません、わかりません', '{覚|おぼ}えていません'], u('{大丈夫|だいじょうぶ}ですよ。', 'daijoubu desu yo', "That's all right."), 'ring-ahead')],
    },
    'what-now': {
      help: u('{見|み}つかったら、お{電話|でんわ}しましょうか？', 'mitsukattara, odenwa shimashou ka', 'Shall we ring you if we find it?'),
      others: [other(['そうですか', 'わかりました', 'そうですか、わかりました'], u('{見|み}つかったら、お{電話|でんわ}しましょうか？', 'mitsukattara, odenwa shimashou ka', 'Shall we ring you if we find it?'))],
    },
    'give-name': { refusal: { line: u('わかりました。では、{大丈夫|だいじょうぶ}ですよ。', 'wakarimashita. dewa, daijoubu desu yo', "All right. That's fine, then."), next: 'kind-of-you' } },
  },
};

export default lost;
