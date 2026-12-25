import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const why = (jp: string, romaji: string, you: string, me: string) => v(jp, romaji, you, { me: v(jp, romaji, me) });

const late: Surprises = {
  call: u('もしもし？ {聞|き}こえる？', 'moshi moshi? kikoeru', 'Hello? Can you hear me?'),
  also: {
    here: [v('{東京|とうきょう}', 'toukyou', 'Tokyo'), v('{池袋|いけぶくろ}', 'ikebukuro', 'Ikebukuro'), v('{横浜|よこはま}', 'yokohama', 'Yokohama'), v('{電車|でんしゃ}の{中|なか}', 'densha no naka', 'on the train'), v('バスの{中|なか}', 'basu no naka', 'on the bus')],
    why: [why('{道|みち}に{迷|まよ}って', 'michi ni mayotte', 'you got lost', 'I got lost'), why('バスが{来|こ}なくて', 'basu ga konakute', "the bus didn't come", "the bus didn't come"), why('{仕事|しごと}が{終|お}わらなくて', 'shigoto ga owaranakute', 'work ran over', 'work ran over')],
    minutes: [v('{五分|ごふん}', 'gofun', 'five minutes'), v('{四十分|よんじゅっぷん}', 'yonjuppun', 'forty minutes'), v('{一時間|いちじかん}', 'ichijikan', 'an hour')],
    drink: [v('コーヒー', 'koohii', 'a coffee'), v('お{茶|ちゃ}', 'ocha', 'a green tea'), v('コーラ', 'koora', 'a cola'), v('ビール', 'biiru', 'a beer'), v('オレンジジュース', 'orenji juusu', 'an orange juice')],
    newDay: [v('{明日|あした}', 'ashita', 'tomorrow'), v('{土曜日|どようび}', 'doyoubi', 'Saturday'), v('{月曜日|げつようび}', 'getsuyoubi', 'Monday')],
  },
  words: [
    { about: ['{寝坊|ねぼう}'], line: u('{朝|あさ}、{起|お}きられなかったってこと。', 'asa, okirarenakatta tte koto', "It means I couldn't get up in the morning.") },
    { about: ['{頼|たの}んどく', '{頼|たの}んど'], line: u('{先|さき}に{注文|ちゅうもん}しておく、ってこと。', 'saki ni chuumon shite oku, tte koto', 'It means ordering for you before you come.') },
    { about: ['{熱|ねつ}'], line: u('{体|からだ}が{熱|あつ}くて、{具合|ぐあい}が{悪|わる}いってこと。', 'karada ga atsukute, guai ga warui tte koto', "It means I'm hot and not feeling well.") },
    { about: ['{振|ふ}ってる'], line: u('{手|て}でバイバイってしてる、ってこと。', 'te de baibai tte shiteru, tte koto', "It means I'm waving at you.") },
    { about: ['{全然|ぜんぜん}{大丈夫|だいじょうぶ}', '{全然|ぜんぜん}'], line: u('{何|なに}も{問題|もんだい}ない、ってこと。', 'nani mo mondai nai, tte koto', "It means there's no problem at all.") },
  ],
  asks: [
    about(['どこ'], u('{駅|えき}の{前|まえ}のカフェだよ。', 'eki no mae no kafe da yo', "It's the café in front of the station.")),
    about(['なん{時|じ}'], u('{今|いま}、{十一時|じゅういちじ}だよ。', 'ima, juuichiji da yo', "It's eleven now.")),
    about(['{怒|おこ}って'], u('{全然|ぜんぜん}！ {大丈夫|だいじょうぶ}だよ。', 'zenzen! daijoubu da yo', "Not at all! It's fine.")),
  ],
  turns: {
    'say-here': {
      others: [other(['もうすぐ{着|つ}くよ', 'もうすぐ{着|つ}く', '{今|いま}{向|む}かってる'], u('お、{今|いま}どの{辺|へん}？', 'o, ima dono hen', 'Oh, whereabouts are you now?'))],
    },
    'say-late': { missing: { minutes: u('どのくらい{遅|おく}れそう？', 'dono kurai okuresou', 'How late do you think you will be?') } },
    'go-in': {
      others: [other(['うん', 'うん、{待|ま}ってて', 'うん、お{願|ねが}い', '{待|ま}ってて'], u('わかった、{待|ま}ってるね。', 'wakatta, matteru ne', "All right, I'll be waiting."), 'see-you')],
    },
    'say-drink': { nudge: u('コーヒー？ {紅茶|こうちゃ}？', 'koohii? koucha', 'Coffee? Tea?') },
    'at-exit': {
      others: [other(['{今|いま}{南口|みなみぐち}にいる', 'うん、{今|いま}{南口|みなみぐち}にいる', '{南口|みなみぐち}だよ', '{南口|みなみぐち}にいるよ'], u('え、{南口|みなみぐち}？', 'e, minamiguchi', 'Oh, the south exit?'), 'other-side')],
    },
    'new-day': {
      others: [other(['はい、{大丈夫|だいじょうぶ}です', '{大丈夫|だいじょうぶ}だよ', 'うん、{大丈夫|だいじょうぶ}だよ', '{大丈夫|だいじょうぶ}'], u('ほんと？', 'honto', 'Really?'), 'get-well')],
      otherwise: u('<said>はちょっと…。<newDay>はどう？', '<said> wa chotto. <newDay> wa dou', '<Said> is a bit difficult. How about <newDay>?'),
      refusal: { line: u('そっか。じゃあ、また{連絡|れんらく}するね。', 'sokka. jaa, mata renraku suru ne', "I see. I'll be in touch, then."), next: null },
    },
  },
};

export default late;
