import type { Surprises } from '../../core/types.js';
import { about, clock, other, u, v } from '../helpers.js';

const plan = (jp: string, romaji: string, en: string, think: [string, string], masu: [string, string, string], noun: [string, string, string]) =>
  v(jp, romaji, en, { think: v(think[0], think[1], en), masu: v(...masu), noun: v(...noun) });

const chat: Surprises = {
  also: {
    trip: [v('{大阪|おおさか}', 'oosaka', 'Osaka'), v('{横浜|よこはま}', 'yokohama', 'Yokohama'), v('{奈良|なら}', 'nara', 'Nara'), v('{東京|とうきょう}', 'toukyou', 'Tokyo'), v('{富士山|ふじさん}', 'fujisan', 'Mount Fuji'), v('{海|うみ}', 'umi', 'the sea'), v('{温泉|おんせん}', 'onsen', 'a hot spring')],
    plan: [
      plan('{買|か}い{物|もの}をする', 'kaimono wo suru', 'do some shopping', ['{買|か}い{物|もの}をしよう', 'kaimono wo shiyou'], ['{買|か}い{物|もの}をします', 'kaimono wo shimasu', "I'll do some shopping"], ['{買|か}い{物|もの}を', 'kaimono wo', 'shopping']),
      plan('{掃除|そうじ}をする', 'souji wo suru', 'do the cleaning', ['{掃除|そうじ}をしよう', 'souji wo shiyou'], ['{掃除|そうじ}をします', 'souji wo shimasu', "I'll do the cleaning"], ['{掃除|そうじ}を', 'souji wo', 'cleaning']),
      plan('{勉強|べんきょう}をする', 'benkyou wo suru', 'study', ['{勉強|べんきょう}をしよう', 'benkyou wo shiyou'], ['{勉強|べんきょう}をします', 'benkyou wo shimasu', "I'll study"], ['{勉強|べんきょう}を', 'benkyou wo', 'studying']),
      plan('{海|うみ}に{行|い}く', 'umi ni iku', 'go to the sea', ['{海|うみ}に{行|い}こう', 'umi ni ikou'], ['{海|うみ}に{行|い}きます', 'umi ni ikimasu', "I'll go to the sea"], ['{海|うみ}に', 'umi ni', 'the sea']),
      plan('{仕事|しごと}をする', 'shigoto wo suru', 'work', ['{仕事|しごと}をしよう', 'shigoto wo shiyou'], ['{仕事|しごと}をします', 'shigoto wo shimasu', "I'll work"], ['{仕事|しごと}を', 'shigoto wo', 'work']),
    ],
    noon: clock.slice(-4),
  },
  words: [
    { about: ['{週末|しゅうまつ}'], line: u('{土曜日|どようび}と{日曜日|にちようび}のことです。', 'doyoubi to nichiyoubi no koto desu', 'It means Saturday and Sunday.') },
    { about: ['{予定|よてい}'], line: u('これからすることです。', 'kore kara suru koto desu', 'It is what you are going to do.') },
    { about: ['{苦手|にがて}'], line: u('あまり{好|す}きじゃない、という{意味|いみ}です。', 'amari suki janai, to iu imi desu', "It means I don't like it much.") },
    { about: ['{待|ま}ち{合|あ}わせ'], line: u('{場所|ばしょ}を{決|き}めて{会|あ}うことです。', 'basho wo kimete au koto desu', 'It means meeting at an agreed place.') },
    { about: ['お{土産|みやげ}'], line: u('{旅行|りょこう}で{買|か}ってきた、プレゼントです。', 'ryokou de katte kita, purezento desu', 'It is a present bought on a trip.') },
    { about: ['{頑張|がんば}りましょう'], line: u('いい{一週間|いっしゅうかん}にしましょう、という{意味|いみ}です。', 'ii isshuukan ni shimashou, to iu imi desu', "It means let's have a good week.") },
  ],
  asks: [
    about(['{佐藤|さとう}さんは'], u('{私|わたし}は、<theirs>。', 'watashi wa, <theirs>', '<theirs>.'), 'answer-how', 'say-ate', 'answer-weekend'),
    about(['{好|す}きですか', '{行|い}ったことがありますか', '{行|い}ったこと'], u('{一回|いっかい}だけ{行|い}ったことがあります。', 'ikkai dake itta koto ga arimasu', "I've been just once."), 'answer-how', 'say-ate', 'soften'),
    about(['どこで', 'なん{時|じ}', '{何|なに}を{食|た}べ', 'どこの'], u('{駅前|えきまえ}のそば{屋|や}さんです。おいしいですよ。', 'ekimae no sobaya san desu. oishii desu yo', "It's the soba place by the station. It's good."), 'answer-lunch', 'check-lunch'),
    about(['{甘|あま}い', '{何|なん}ですか'], u('クッキーです。{甘|あま}いですよ。', 'kukkii desu. amai desu yo', "They're cookies. They're sweet."), 'take-gift'),
  ],
  turns: {
    'answer-weekend': {
      nudge: u('どこかに{行|い}きましたか？ それとも、{家|いえ}にいましたか？', 'doko ka ni ikimashita ka? soretomo, ie ni imashita ka', 'Did you go anywhere? Or were you at home?'),
      others: [
        other(['{家|いえ}にいました', '{家|いえ}で{寝|ね}ていました', '{何|なに}もしませんでした', '{何|なに}もしていません', '{何|なに}もしてないです', 'ゆっくりしました', '{寝|ね}ていました', '{特|とく}に{何|なに}も'], u('いいですね。{家|いえ}でゆっくりするのも、{大事|だいじ}ですよね。', 'ii desu ne. ie de yukkuri suru no mo, daiji desu yo ne', 'Nice. Taking it easy at home matters too.'), 'your-turn'),
        other(['{仕事|しごと}でした', '{仕事|しごと}をしました', '{働|はたら}いていました', '{忙|いそが}しかったです'], u('ああ、お{疲|つか}れさまでした。{大変|たいへん}でしたね。', 'aa, otsukaresama deshita. taihen deshita ne', 'Oh, well done. That sounds hard.'), 'your-turn'),
        other(['{買|か}い{物|もの}をしました', '{買|か}い{物|もの}に{行|い}きました', '{友達|ともだち}に{会|あ}いました', '{映画|えいが}を{見|み}ました', '{料理|りょうり}をしました', '{勉強|べんきょう}しました'], u('いいですね。{楽|たの}しそうです。', 'ii desu ne. tanoshisou desu', 'Nice. That sounds fun.'), 'your-turn'),
        other(['{楽|たの}しかったです', 'よかったです', 'とてもよかったです'], u('それはよかった。どこかに{行|い}きましたか？', 'sore wa yokatta. doko ka ni ikimashita ka', "I'm glad. Did you go anywhere?")),
        other(['おはようございます'], u('おはようございます。{週末|しゅうまつ}は、どこかに{行|い}きましたか？', 'ohayou gozaimasu. shuumatsu wa, doko ka ni ikimashita ka', 'Good morning. Did you go anywhere at the weekend?')),
      ],
    },
    'answer-how': {
      help: u('{楽|たの}しかったですか？', 'tanoshikatta desu ka', 'Was it fun?'),
      others: [
        other(['あまりよくなかったです', 'よくなかったです', '{楽|たの}しくなかったです', 'あまり{楽|たの}しくなかったです', 'つまらなかったです', 'まあまあでした', 'まあまあです'], u('あ、そうだったんですか。{残念|ざんねん}でしたね。', 'a, sou datta ndesu ka. zannen deshita ne', 'Oh, was it? That is a pity.'), 'your-turn'),
        other(['{雨|あめ}でした', '{寒|さむ}かったです', '{暑|あつ}かったです', '{疲|つか}れました', '{楽|たの}しかったですけど、{疲|つか}れました'], u('ああ、それは{大変|たいへん}でしたね。', 'aa, sore wa taihen deshita ne', 'Oh, that must have been hard.'), 'your-turn'),
        other(['{人|ひと}が{多|おお}かったです', '{混|こ}んでいました'], u('ああ、やっぱり。でも、{楽|たの}しかったですか？', 'aa, yappari. demo, tanoshikatta desu ka', 'Ah, I thought so. But was it fun?')),
        other(['きれいでした', '{景色|けしき}がきれいでした', 'とてもきれいでした', 'おいしかったです', '{食|た}べ{物|もの}がおいしかったです'], u('いいですね。{行|い}ってみたいです。', 'ii desu ne. itte mitai desu', "Lovely. I'd like to go."), 'your-turn'),
      ],
    },
    'say-ate': {
      nudge: u('おそばとか、お{寿司|すし}とか？', 'osoba toka, osushi toka', 'Soba, maybe, or sushi?'),
      others: [
        other(['ラーメンを{食|た}べました', '{寿司|すし}を{食|た}べました', 'お{寿司|すし}を{食|た}べました', '{魚|さかな}を{食|た}べました', 'カレーを{食|た}べました', 'アイスを{食|た}べました', '{天|てん}ぷらを{食|た}べました', 'うどんを{食|た}べました'], u('いいですね。おいしそうです。', 'ii desu ne. oishisou desu', 'Nice. That sounds delicious.'), 'your-turn'),
        other(['いいえ、{食|た}べませんでした', '{食|た}べませんでした', '{何|なに}も{食|た}べませんでした', 'いいえ', '{特|とく}に{食|た}べませんでした'], u('そうですか。{次|つぎ}はぜひ、おそばを。', 'sou desu ka. tsugi wa zehi, osoba wo', 'I see. Do have the soba next time.'), 'your-turn'),
        other(['はい、{食|た}べました', 'はい'], u('{何|なに}を{食|た}べましたか？', 'nani wo tabemashita ka', 'What did you have?')),
      ],
    },
    'your-turn': {
      help: u('あ、{私|わたし}の{週末|しゅうまつ}ですか？', 'a, watashi no shuumatsu desu ka', 'Oh, my weekend?'),
      others: [other(['はい', 'そうですね', 'ありがとうございます', 'はい、{楽|たの}しかったです', '{楽|たの}しかったです'], u('よかったですね。{私|わたし}もゆっくりしましたよ。', 'yokatta desu ne. watashi mo yukkuri shimashita yo', "I'm glad. I had a rest too."), 'theirs')],
    },
    react: { nudge: u('のんびりした{週末|しゅうまつ}でしたよ。', 'nonbiri shita shuumatsu deshita yo', 'It was a lazy weekend.') },
    plan: {
      takes: u('へえ、そうなんですか。', 'hee, sou nan desu ka', 'Oh, are you?'),
      nudge: u('{出|で}かけますか、{家|いえ}でゆっくりですか？', 'dekakemasu ka, ie de yukkuri desu ka', 'Going out, or resting at home?'),
      others: [
        other(['{特|とく}にないです', '{特|とく}にありません', 'まだわかりません', 'まだ{決|き}めていません', '{予定|よてい}はないです', '{予定|よてい}はありません', 'いいえ', 'ないです', 'ありません', '{何|なに}もしません'], u('ゆっくりできますね。', 'yukkuri dekimasu ne', 'You can take it easy.'), 'bye'),
        other(['{家|いえ}でゆっくりします', '{家|いえ}で{寝|ね}ます', 'ゆっくりします', '{寝|ね}ます', '{家|いえ}にいます'], u('いいですね。それが{一番|いちばん}です。', 'ii desu ne. sore ga ichiban desu', 'Nice. Nothing beats it.'), 'bye'),
        other(['はい、あります', 'はい', 'あります'], u('お、{何|なに}をするんですか？', 'o, nani wo suru ndesu ka', 'Oh, what are you doing?')),
      ],
    },
    soften: {
      nudge: u('<trip>は、{楽|たの}しかったですか？', '<trip> wa, tanoshikatta desu ka', 'Was <trip> fun?'),
      others: [
        other(['そうですね', '{私|わたし}もちょっと{苦手|にがて}です', '{私|わたし}も{苦手|にがて}です', '{確|たし}かに{多|おお}いですね', '{人|ひと}が{多|おお}かったです', 'そうですか'], u('ですよね。でも、{静|しず}かなところもあるでしょう？', 'desu yo ne. demo, shizuka na tokoro mo aru deshou', 'Right? But there are quiet spots too, no doubt?')),
        other(['はい', 'はい、{楽|たの}しかったです', '{楽|たの}しかったです', 'よかったですよ', '{私|わたし}は{好|す}きです', '{私|わたし}は{大好|だいす}きです'], u('そうなんですね。', 'sou nan desu ne', 'I see.'), 'your-turn-plain'),
      ],
    },
    'agree-weather': {
      nudge: u('ねえ、<weather>ですよね？', 'nee, <weather> desu yo ne', "<Weather>, isn't it?"),
      others: [
        other(['そうですか', 'いいえ', '{私|わたし}は{大丈夫|だいじょうぶ}です', '{大丈夫|だいじょうぶ}です', 'ちょうどいいです'], u('え、{強|つよ}いですね。', 'e, tsuyoi desu ne', "Oh, you're tough."), 'lunch'),
        other(['おはようございます'], u('おはようございます。', 'ohayou gozaimasu', 'Good morning.'), 'lunch'),
      ],
    },
    'answer-lunch': {
      others: [
        other(['はい', 'はい、{行|い}きます', '{行|い}きます', 'お{願|ねが}いします'], u('よかった。', 'yokatta', 'Great.'), 'when-lunch'),
        other(['お{弁当|べんとう}があります', 'お{弁当|べんとう}があるんです', '{忙|いそが}しいです', '{今日|きょう}は{忙|いそが}しいです', '{会議|かいぎ}があります'], u('あ、そうでしたか。', 'a, sou deshita ka', 'Oh, I see.'), 'another-time'),
        other(['{明日|あした}はどうですか', '{明日|あした}なら{大丈夫|だいじょうぶ}です'], u('{明日|あした}ですね。いいですよ。', 'ashita desu ne. ii desu yo', 'Tomorrow? Sure.'), 'when-lunch'),
      ],
      refusal: { line: u('いえいえ、{大丈夫|だいじょうぶ}ですよ。', 'ieie, daijoubu desu yo', "No, that's quite all right."), next: 'another-time' },
    },
    'check-lunch': {
      otherwise: u('<said>はちょっと{難|むずか}しくて…。<noon>でもいいですか？', '<said> wa chotto muzukashikute. <noon> demo ii desu ka', "<Said> is a bit difficult… Is <noon> all right?"),
      others: [
        other(['はい', 'わかりました', '{大丈夫|だいじょうぶ}です', 'いいですね', 'はい、わかりました'], u('じゃあ、<noon>に。{大丈夫|だいじょうぶ}ですか？', 'jaa, <noon> ni. daijoubu desu ka', 'At <noon>, then. Is that OK?')),
      ],
    },
    'take-gift': {
      others: [
        other(['{何|なん}ですか', 'これは{何|なん}ですか'], u('クッキーです。{一|ひと}つどうぞ。', 'kukkii desu. hitotsu douzo', "They're cookies. Have one.")),
        other(['{甘|あま}いものは{苦手|にがて}なんです', '{甘|あま}いものはちょっと', '{今|いま}ダイエット{中|ちゅう}なんです', 'お{腹|なか}がいっぱいです'], u('そうですか。じゃあ、お{茶|ちゃ}だけでも。', 'sou desu ka. jaa, ocha dake demo', 'I see. Have some tea, at least.'), 'ask-trip'),
      ],
      refusal: { line: u('そうですか。じゃあ、{後|あと}でよかったら。', 'sou desu ka. jaa, ato de yokattara', 'I see. Later, then, if you like.'), next: 'ask-trip' },
    },
    'ask-trip': {
      help: u('<souvenir>のこと、ですか？', '<souvenir> no koto, desu ka', 'About <souvenir>?'),
      others: [other(['おいしいです', 'おいしいですね', 'いただきます', 'ありがとうございます', '{甘|あま}いですね'], u('よかった。<souvenir>で{人気|にんき}のお{店|みせ}なんですよ。', 'yokatta. <souvenir> de ninki no omise nan desu yo', "I'm glad. It's from a popular shop in <souvenir>."))],
    },
    jealous: {
      nudge: u('{行|い}ってみたいですか？', 'itte mitai desu ka', 'Would you like to go?'),
      others: [
        other(['はい', 'はい、{行|い}きたいです', 'そうですか', 'よかったですね', '{何|なに}を{食|た}べましたか'], u('{魚|さかな}がおいしかったんですよ。', 'sakana ga oishikatta ndesu yo', 'The fish was delicious.'), 'go-sometime'),
        other(['{行|い}ったことがあります', '{私|わたし}も{行|い}ったことがあります', '{去年|きょねん}{行|い}きました'], u('え、そうなんですか！ いいところですよね。', 'e, sou nan desu ka! ii tokoro desu yo ne', "Oh, have you? It's a lovely place."), 'go-sometime'),
      ],
    },
  },
};

export default chat;
