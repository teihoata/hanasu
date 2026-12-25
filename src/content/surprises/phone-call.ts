import type { Surprises } from '../../core/types.js';
import { about, clock, dates, other, u, v, weekdays } from '../helpers.js';

const party = (jp: string, romaji: string, en: string, staff: [string, string]) => v(jp, romaji, en, { staff: v(staff[0], staff[1], en) });

const phone: Surprises = {
  name: 'me',
  call: u('もしもし？', 'moshi moshi', 'Hello?'),
  also: {
    day: [...weekdays, ...dates, v('{明後日|あさって}', 'asatte', 'the day after tomorrow'), v('{来週|らいしゅう}の{土曜日|どようび}', 'raishuu no doyoubi', 'Saturday next week'), v('{来週|らいしゅう}の{金曜日|きんようび}', 'raishuu no kinyoubi', 'Friday next week'), v('{今日|きょう}', 'kyou', 'today')],
    time: clock,
    open: weekdays,
    party: [
      party('{一人|ひとり}', 'hitori', 'one', ['{一名様|いちめいさま}', 'ichimeisama']),
      party('{七人|ななにん}', 'nananin', 'seven', ['{七名様|ななめいさま}', 'nanameisama']),
      party('{八人|はちにん}', 'hachinin', 'eight', ['{八名様|はちめいさま}', 'hachimeisama']),
    ],
    alt: clock,
  },
  words: [
    { about: ['{日時|にちじ}', 'ご{希望|きぼう}'], line: u('{何日|なんにち}の{何時|なんじ}がいいか、です。', 'nannichi no nanji ga ii ka, desu', 'It is what day and time you would like.') },
    { about: ['{満席|まんせき}'], line: u('お{席|せき}がいっぱい、という{意味|いみ}です。', 'oseki ga ippai, to iu imi desu', 'It means every table is taken.') },
    { about: ['{定休日|ていきゅうび}'], line: u('お{店|みせ}が{休|やす}みの{日|ひ}です。', 'omise ga yasumi no hi desu', 'It is the day we are closed.') },
    { about: ['{何名様|なんめいさま}', '{名様|めいさま}'], line: u('{何人|なんにん}でいらっしゃるか、です。', 'nannin de irassharu ka, desu', 'It is how many people are coming.') },
    { about: ['ご{用件|ようけん}'], line: u('お{電話|でんわ}の{理由|りゆう}です。', 'odenwa no riyuu desu', 'It is the reason for your call.') },
    { about: ['{電話|でんわ}が{少|すこ}し{遠|とお}い', '{遠|とお}い'], line: u('{声|こえ}がよく{聞|き}こえない、という{意味|いみ}です。', 'koe ga yoku kikoenai, to iu imi desu', 'It means I can’t hear your voice well.') },
    { about: ['お{席|せき}'], line: u('{座|すわ}るところ、テーブルのことです。', 'suwaru tokoro, teeburu no koto desu', 'It means a place to sit, a table.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('お{料理|りょうり}は、お{一人様|ひとりさま}{四千円|よんせんえん}ぐらいです。', 'oryouri wa, ohitorisama yonsen en gurai desu', 'Dinner is about 4,000 yen a person.')),
    about(['{駐車場|ちゅうしゃじょう}', '{車|くるま}'], u('はい、{駐車場|ちゅうしゃじょう}もございます。', 'hai, chuushajou mo gozaimasu', 'Yes, we have parking too.')),
    about(['どこ', '{場所|ばしょ}', '{住所|じゅうしょ}'], u('{駅|えき}の{南口|みなみぐち}から、{歩|ある}いて{三分|さんぷん}です。', 'eki no minamiguchi kara, aruite sanpun desu', 'We are three minutes on foot from the south exit of the station.')),
    about(['なん{時|じ}'], u('{夜|よる}は、{五時|ごじ}から{十時|じゅうじ}までです。', 'yoru wa, goji kara juuji made desu', 'In the evening we are open from five to ten.')),
    about(['カード'], u('はい、カードもお{使|つか}いいただけます。', 'hai, kaado mo otsukai itadakemasu', 'Yes, you can pay by card.')),
    about(['{子|こ}ども', '{子供|こども}'], u('はい、お{子様|こさま}も{大丈夫|だいじょうぶ}です。', 'hai, okosama mo daijoubu desu', 'Yes, children are welcome.')),
  ],
  turns: {
    why: {
      help: u('ご{予約|よやく}でしょうか？', 'goyoyaku deshou ka', 'Is it about a booking?'),
      others: [
        other(['もしもし', 'もしもし、こんにちは', 'すみません', '{私|わたし}は<me>です', '<me>です'], u('はい、ご{用件|ようけん}をお{伺|うかが}いします。', 'hai, goyouken wo oukagai shimasu', 'Yes, how may I help?')),
        other(['{今日|きょう}、{開|あ}いていますか', '{今日|きょう}はやっていますか'], u('はい、{開|あ}いております。ご{予約|よやく}でしょうか？', 'hai, aite orimasu. goyoyaku deshou ka', 'Yes, we are open. Is it about a booking?')),
        other(['{席|せき}はありますか', '{今日|きょう}、{席|せき}はありますか', '{空|あ}いていますか', 'テーブルをお{願|ねが}いします'], u('はい、ご{予約|よやく}ですね。', 'hai, goyoyaku desu ne', 'Yes, a booking, then.'), 'when'),
        other(['{間違|まちが}えました', 'すみません、{間違|まちが}えました', '{間違|まちが}い{電話|でんわ}です'], u('いえいえ、{失礼|しつれい}いたします。', 'ieie, shitsurei itashimasu', 'Not at all. Goodbye.'), null),
      ],
      refusal: { line: u('かしこまりました。お{電話|でんわ}ありがとうございました。', 'kashikomarimashita. odenwa arigatou gozaimashita', 'Certainly. Thank you for calling.'), next: null },
    },
    time: {
      nudge: u('{何日|なんにち}がよろしいですか？ {今日|きょう}ですか、{明日|あした}ですか？', 'nannichi ga yoroshii desu ka? kyou desu ka, ashita desu ka', 'Which day would you like? Today, or tomorrow?'),
      missing: {
        time: u('お{時間|じかん}は、{何時|なんじ}がよろしいですか？', 'ojikan wa, nanji ga yoroshii desu ka', 'And what time would you like?'),
        day: u('{何日|なんにち}がよろしいですか？', 'nannichi ga yoroshii desu ka', 'And which day would you like?'),
      },
      others: [
        other(['いつがいいですか', 'いつが{空|あ}いていますか', '{空|あ}いている{日|ひ}はありますか', 'いつでもいいです'], u('<day>の<time>でしたら、お{席|せき}がございます。いかがですか？', '<day> no <time> deshitara, oseki ga gozaimasu. ikaga desu ka', 'We have a table <day> at <time>. How would that be?')),
      ],
      refusal: { line: u('かしこまりました。お{電話|でんわ}ありがとうございました。', 'kashikomarimashita. odenwa arigatou gozaimashita', 'Certainly. Thank you for calling.'), next: null },
    },
    count: {
      others: [other(['{大人|おとな}{二人|ふたり}と{子|こ}ども{一人|ひとり}です', '{大人|おとな}{二人|ふたり}と{子|こ}ども{二人|ふたり}です'], u('お{子様|こさま}もですね。{全部|ぜんぶ}で{何人|なんにん}ですか？', 'okosama mo desu ne. zenbu de nannin desu ka', 'Children too. How many is that in all?'))],
    },
    'give-name': {
      takes: u('<said>{様|さま}ですね。', '<said>sama desu ne', '<Said>, thank you.'),
      nudge: u('お{名字|みょうじ}だけで{大丈夫|だいじょうぶ}です。', 'omyouji dake de daijoubu desu', 'Just your family name is fine.'),
      refusal: { line: u('お{名前|なまえ}がないと、お{席|せき}が{取|と}れないんです。お{名字|みょうじ}だけ、お{願|ねが}いできますか？', 'onamae ga nai to, oseki ga torenai ndesu. omyouji dake, onegai dekimasu ka', "I can't hold a table without a name. Could I have just your family name?") },
    },
    end: {
      nudge: u('{以上|いじょう}でよろしいですか？', 'ijou de yoroshii desu ka', 'Will that be all?'),
      others: [
        other(['はい', 'はい、わかりました', 'わかりました', 'ありがとうございます', 'ありがとうございました', 'はい、ありがとうございます', '{大丈夫|だいじょうぶ}です', 'はい、{大丈夫|だいじょうぶ}です', 'はい、お{願|ねが}いします'], u('お{待|ま}ちしております。{失礼|しつれい}いたします。', 'omachi shite orimasu. shitsurei itashimasu', 'We look forward to seeing you. Goodbye.'), null),
        other(['{違|ちが}います', 'いいえ、{違|ちが}います', 'いいえ'], u('{失礼|しつれい}いたしました。もう{一度|いちど}、{日時|にちじ}からお{伺|うかが}いします。', 'shitsurei itashimashita. mou ichido, nichiji kara oukagai shimasu', "I beg your pardon. Let me take the day and time again."), 'when'),
      ],
    },
    'other-time': {
      otherwise: u('{申|もう}し{訳|わけ}ございません、<said>も{満席|まんせき}なんです。<alt>はいかがですか？', 'moushiwake gozaimasen, <said> mo manseki nan desu. <alt> wa ikaga desu ka', "I'm so sorry, <said> is full too. How about <alt>?"),
      others: [
        other(['はい、お{願|ねが}いします', 'はい', '{大丈夫|だいじょうぶ}です', 'はい、{大丈夫|だいじょうぶ}です', 'それでお{願|ねが}いします', 'いいですね'], u('<alt>でよろしいですか？', '<alt> de yoroshii desu ka', '<Alt>, is that right?')),
        other(['もう{少|すこ}し{早|はや}い{時間|じかん}はありますか', 'もう{少|すこ}し{遅|おそ}い{時間|じかん}はありますか', 'ほかの{時間|じかん}はありますか', 'もっと{早|はや}い{時間|じかん}はありますか'], u('{申|もう}し{訳|わけ}ございません、{空|あ}いているのは<alt>だけなんです。<alt>はいかがですか？', 'moushiwake gozaimasen, aite iru no wa <alt> dake nan desu. <alt> wa ikaga desu ka', "I'm so sorry, <alt> is the only one free. How about <alt>?")),
        other(['じゃあ、また{電話|でんわ}します', 'また{電話|でんわ}します', 'じゃあ、いいです', 'やめておきます', 'ちょっと{考|かんが}えます', '{時間|じかん}が{合|あ}いません'], u('かしこまりました。{申|もう}し{訳|わけ}ございません。またお{待|ま}ちしております。', 'kashikomarimashita. moushiwake gozaimasen. mata omachi shite orimasu', "Certainly. I'm very sorry. We hope to hear from you again."), null),
      ],
      refusal: { line: u('かしこまりました。{申|もう}し{訳|わけ}ございません。またお{待|ま}ちしております。', 'kashikomarimashita. moushiwake gozaimasen. mata omachi shite orimasu', "Certainly. I'm very sorry. We hope to hear from you again."), next: null },
    },
    'full-give-name': {
      takes: u('<said>{様|さま}ですね。', '<said>sama desu ne', '<Said>, thank you.'),
      nudge: u('お{名字|みょうじ}だけで{大丈夫|だいじょうぶ}です。', 'omyouji dake de daijoubu desu', 'Just your family name is fine.'),
      refusal: { line: u('お{名前|なまえ}がないと、お{席|せき}が{取|と}れないんです。お{名字|みょうじ}だけ、お{願|ねが}いできますか？', 'onamae ga nai to, oseki ga torenai ndesu. omyouji dake, onegai dekimasu ka', "I can't hold a table without a name. Could I have just your family name?") },
    },
    'say-again': {
      nudge: u('もしもし、{聞|き}こえますか？', 'moshi moshi, kikoemasu ka', 'Hello, can you hear me?'),
      others: [
        other(['もしもし', 'はい', 'はい、{聞|き}こえます', '{聞|き}こえます', 'はい、もしもし'], u('あ、{聞|き}こえました。', 'a, kikoemashita', 'Ah, I can hear you now.'), 'hear-now'),
        other(['かけ{直|なお}します', 'もう{一度|いちど}かけます', 'また{電話|でんわ}します'], u('かしこまりました。お{待|ま}ちしております。', 'kashikomarimashita. omachi shite orimasu', 'Certainly. We will be here.'), null),
      ],
    },
    'ask-other-day': {
      help: u('では、<open>はいかがですか？', 'dewa, <open> wa ikaga desu ka', 'How about <open>, then?'),
      others: [
        other(['いつが{空|あ}いていますか', 'いつが{開|あ}いていますか', 'いつがいいですか', 'ほかの{日|ひ}はどうですか', 'ほかの{日|ひ}は{空|あ}いていますか'], u('<open>でしたら、{空|あ}いております。いかがですか？', '<open> deshitara, aite orimasu. ikaga desu ka', 'We have tables on <open>. How would that be?')),
        other(['そうですか', 'わかりました', 'そうですか、わかりました', '{残念|ざんねん}です'], u('ほかのお{日|ひ}にちでしたら、お{席|せき}がございますよ。', 'hoka no ohinichi deshitara, oseki ga gozaimasu yo', 'We do have tables on other days.')),
        other(['<closed>がいいんですが', '<closed>がいいです', '<closed>はだめですか'], u('{申|もう}し{訳|わけ}ございません、<closed>はお{休|やす}みなんです。ほかのお{日|ひ}にちはいかがですか？', 'moushiwake gozaimasen, <closed> wa oyasumi nan desu. hoka no ohinichi wa ikaga desu ka', "I'm so sorry, we are closed on <closed>s. How about another day?")),
      ],
      refusal: { line: u('かしこまりました。またお{電話|でんわ}ください。', 'kashikomarimashita. mata odenwa kudasai', 'Certainly. Please ring us again.'), next: null },
    },
    'take-open': {
      otherwise: u('{申|もう}し{訳|わけ}ございません、<said>は{満席|まんせき}なんです。<alt>はいかがですか？', 'moushiwake gozaimasen, <said> wa manseki nan desu. <alt> wa ikaga desu ka', "I'm so sorry, <said> is full. How about <alt>?"),
      others: [
        other(['はい、お{願|ねが}いします', 'はい', '{大丈夫|だいじょうぶ}です', 'はい、{大丈夫|だいじょうぶ}です', 'それでお{願|ねが}いします', 'いいですね'], u('<alt>でよろしいですか？', '<alt> de yoroshii desu ka', '<Alt>, is that right?')),
        other(['もう{少|すこ}し{早|はや}い{時間|じかん}はありますか', 'ほかの{時間|じかん}はありますか', 'もっと{早|はや}い{時間|じかん}はありますか'], u('{申|もう}し{訳|わけ}ございません、<alt>からなんです。<alt>はいかがですか？', 'moushiwake gozaimasen, <alt> kara nan desu. <alt> wa ikaga desu ka', "I'm so sorry, it is from <alt>. How about <alt>?")),
      ],
      refusal: { line: u('かしこまりました。またお{電話|でんわ}ください。', 'kashikomarimashita. mata odenwa kudasai', 'Certainly. Please ring us again.'), next: null },
    },
  },
};

export default phone;
