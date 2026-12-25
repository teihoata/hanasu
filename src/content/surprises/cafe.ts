import type { Surprises } from '../../core/types.js';
import { about, cardOrCash, morePay, other, u, v } from '../helpers.js';

const drink = (jp: string, romaji: string, en: string, a: string) => v(jp, romaji, en, { a: v('', '', a) });

const cafe: Surprises = {
  also: {
    pay: morePay,
    drink: [
      drink('{紅茶|こうちゃ}', 'koucha', 'tea', 'a tea'),
      drink('コーヒー', 'koohii', 'coffee', 'a coffee'),
      drink('ホットコーヒー', 'hotto koohii', 'hot coffee', 'a hot coffee'),
      drink('カフェラテ', 'kafe rate', 'latte', 'a latte'),
      drink('アイスラテ', 'aisu rate', 'iced latte', 'an iced latte'),
      drink('アイスティー', 'aisu tii', 'iced tea', 'an iced tea'),
      drink('ほうじ{茶|ちゃ}ラテ', 'houjicha rate', 'hojicha latte', 'a hojicha latte'),
      drink('ココア', 'kokoa', 'cocoa', 'a cocoa'),
      drink('レモネード', 'remoneedo', 'lemonade', 'a lemonade'),
      drink('オレンジジュース', 'orenji juusu', 'orange juice', 'an orange juice'),
    ],
    size: [v('{大|おお}きいサイズ', 'ookii saizu', 'large'), v('{小|ちい}さいサイズ', 'chiisai saizu', 'small'), v('{普通|ふつう}のサイズ', 'futsuu no saizu', 'regular')],
    snack: [v('サンドイッチ', 'sandoitchi', 'sandwich'), v('チョコレートケーキ', 'chokoreeto keeki', 'chocolate cake'), v('ケーキ', 'keeki', 'piece of cake')],
  },
  words: [
    { about: ['{店内|てんない}'], line: u('この{店|みせ}の{中|なか}で、という{意味|いみ}です。', 'kono mise no naka de, to iu imi desu', 'It means inside the café, here.') },
    { about: ['お{召|め}し{上|あ}がり'], line: u('「{食|た}べる」や「{飲|の}む」の、ていねいな{言|い}い{方|かた}です。', '"taberu" ya "nomu" no, teinei na iikata desu', 'It is a polite way to say “eat” or “drink”.') },
    { about: ['サイズ'], line: u('カップの{大|おお}きさです。{S|エス}、{M|エム}、{L|エル}がございます。', 'kappu no ookisa desu. esu, emu, eru ga gozaimasu', 'How big the cup is. We have small, medium and large.') },
    { about: ['{番号札|ばんごうふだ}'], line: u('{番号|ばんごう}が{書|か}いてある、こちらの{札|ふだ}です。', 'bangou ga kaite aru, kochira no fuda desu', 'It is this tag with a number on it.') },
    { about: ['<snack>'], line: u('こちらのケースの、{甘|あま}いお{菓子|かし}です。', 'kochira no keesu no, amai okashi desu', 'It is a sweet one, here in the case.') },
    { about: ['{売|う}り{切|き}れ'], line: u('もうない、という{意味|いみ}です。', 'mou nai, to iu imi desu', 'It means there are none left.') },
    { about: ['{切|き}らしており', 'オーツミルク'], line: u('オーツ{麦|むぎ}のミルクです。{今日|きょう}はもうないんです。', 'ootsu mugi no miruku desu. kyou wa mou nai ndesu', "It is milk made from oats. We're out of it today.") },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('<snack>とご{一緒|いっしょ}で、<both>です。', '<snack> to go issho de, <both> desu', 'Together with the <snack>, it is <both>.'), 'answer-more'),
    about(['いくら', 'なん{円|えん}'], u('<price>です。', '<price> desu', 'It is <price>.'), 'order', 'answer-size', 'answer-here'),
    about(['トイレ', 'お{手洗|てあら}い'], u('お{手洗|てあら}いは、あちらの{奥|おく}です。', 'otearai wa, achira no oku desu', 'The toilet is over there, at the back.')),
    about(['ワイファイ', '{Wi-Fi|ワイファイ}'], u('はい、ございます。パスワードはレシートに{書|か}いてあります。', 'hai, gozaimasu. pasuwaado wa reshiito ni kaite arimasu', 'Yes, we have it. The password is on your receipt.')),
    about(['{席|せき}', '{座|すわ}'], u('お{席|せき}は、お{好|す}きなところへどうぞ。', 'oseki wa, osuki na tokoro e douzo', 'Please sit wherever you like.')),
    about(['{甘|あま}い'], u('はい、{少|すこ}し{甘|あま}いです。', 'hai, sukoshi amai desu', 'Yes, it is a little sweet.')),
  ],
  turns: {
    order: {
      nudge: u('コーヒーですか、お{茶|ちゃ}ですか？', 'koohii desu ka, ocha desu ka', 'Coffee, or tea?'),
      others: [
        other(['おすすめは{何|なん}ですか', '{何|なに}がおいしいですか', '{何|なに}が{人気|にんき}ですか', '{何|なに}がありますか'], u('<drink>が{人気|にんき}ですよ。いかがですか？', '<drink> ga ninki desu yo. ikaga desu ka', 'The <drink> is popular. How about that?')),
        other(['メニューはありますか', 'メニューをください', 'メニューをお{願|ねが}いします', '{英語|えいご}のメニューはありますか'], u('はい、こちらがメニューです。{写真|しゃしん}もありますので、ごゆっくりどうぞ。', 'hai, kochira ga menyuu desu. shashin mo arimasu node, go yukkuri douzo', 'Here is the menu. It has photos. Take your time.')),
        other(['<drink>はありますか'], u('はい、ございます。お{一|ひと}つでよろしいですか？', 'hai, gozaimasu. ohitotsu de yoroshii desu ka', 'Yes, we do. Just the one?')),
        other(['<drink>を{二|ふた}つください', '<drink>{二|ふた}つお{願|ねが}いします', '<drink>を{二|ふた}つお{願|ねが}いします'], u('<drink>をお{二|ふた}つですね。', '<drink> wo ofutatsu desu ne', 'Two, then.'), '<afterOrder>'),
        other(['ビールをください', 'ビールはありますか', 'ラーメンをください', 'ピザをください', '{水|みず}をください'], u('{申|もう}し{訳|わけ}ございません、そちらはご{用意|ようい}がなくて。コーヒーや{紅茶|こうちゃ}でしたらございます。', 'moushiwake gozaimasen, sochira wa goyoui ga nakute. koohii ya koucha deshitara gozaimasu', "I'm so sorry, we don't have that. We do have coffee and tea.")),
      ],
      refusal: { line: u('かしこまりました。お{決|き}まりになりましたら、どうぞ。', 'kashikomarimashita. okimari ni narimashitara, douzo', 'Certainly. Just say when you have decided.') },
    },
    'answer-size': {
      nudge: u('{S|エス}、{M|エム}、{L|エル}、どちらになさいますか？', 'esu, emu, eru, dochira ni nasaimasu ka', 'Small, medium or large?'),
      others: [other(['どれでもいいです', 'なんでもいいです', 'おまかせします'], u('では、{M|エム}サイズでお{作|つく}りしますね。', 'dewa, emu saizu de otsukuri shimasu ne', "I'll make it a medium, then."), 'ask-here')],
    },
    'answer-here': {
      nudge: u('こちらで{飲|の}みますか、お{持|も}ち{帰|かえ}りですか？', 'kochira de nomimasu ka, omochikaeri desu ka', 'Drinking it here, or taking it away?'),
      others: [
        other(['はい', 'はい、そうです'], u('{店内|てんない}ですね。', 'tennai desu ne', 'For here, then.'), 'ask-more'),
        other(['いいえ', 'いえ', 'いえ、{違|ちが}います'], u('では、お{持|も}ち{帰|かえ}りですね。', 'dewa, omochikaeri desu ne', 'To take away, then.'), 'ask-more'),
        other(['テイクアウトでお{願|ねが}いします', 'テイクアウトです'], u('お{持|も}ち{帰|かえ}りですね。', 'omochikaeri desu ne', 'To take away, then.'), 'ask-more'),
      ],
    },
    'answer-more': {
      others: [
        other(['<snack>を{二|ふた}つください', '<snack>{二|ふた}つお{願|ねが}いします'], u('<snack>をお{二|ふた}つですね。', '<snack> wo ofutatsu desu ne', 'Two, then.'), 'total-both'),
        other(['ほかに{何|なに}がありますか', '{何|なに}がありますか', 'おすすめは{何|なん}ですか'], u('<snack>のほかに、ケーキやサンドイッチもございます。', '<snack> no hoka ni, keeki ya sandoitchi mo gozaimasu', 'Besides the <snack>, we have cake and sandwiches.')),
      ],
      refusal: { line: u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), next: 'total' },
    },
    pay: {
      nudge: cardOrCash,
      others: [other(['やめます', 'キャンセルします'], u('かしこまりました。またお{越|こ}しくださいませ。', 'kashikomarimashita. mata okoshi kudasaimase', 'Certainly. Please come again.'), null)],
    },
    'other-milk': {
      help: u('{普通|ふつう}の{牛乳|ぎゅうにゅう}でもよろしいですか？', 'futsuu no gyuunyuu demo yoroshii desu ka', 'Would regular milk be all right?'),
      others: [
        other(['{牛乳|ぎゅうにゅう}はだめなんです', '{牛乳|ぎゅうにゅう}は{飲|の}めません', '{牛乳|ぎゅうにゅう}アレルギーです'], u('でしたら、{豆乳|とうにゅう}もございますよ。', 'deshitara, tounyuu mo gozaimasu yo', 'In that case, we have soy milk too.')),
        other(['ほかに{何|なに}がありますか', '{何|なに}がありますか', '{豆乳|とうにゅう}はありますか', 'アーモンドミルクはありますか'], u('{普通|ふつう}の{牛乳|ぎゅうにゅう}と、{豆乳|とうにゅう}がございます。', 'futsuu no gyuunyuu to, tounyuu ga gozaimasu', 'We have regular milk and soy milk.')),
        other(['ミルクなしでお{願|ねが}いします', 'ブラックでお{願|ねが}いします'], u('ミルクなしですね。かしこまりました。', 'miruku nashi desu ne. kashikomarimashita', 'No milk. Certainly.'), 'ask-here'),
      ],
      refusal: { line: u('かしこまりました。{申|もう}し{訳|わけ}ございません。またお{待|ま}ちしております。', 'kashikomarimashita. moushiwake gozaimasen. mata omachi shite orimasu', "Certainly. I'm very sorry. We hope to see you again."), next: null },
    },
    instead: {
      otherwise: u('{申|もう}し{訳|わけ}ございません、<said>もないんです。<other>はいかがですか？', 'moushiwake gozaimasen, <said> mo nai ndesu. <other> wa ikaga desu ka', "I'm so sorry, we're out of <said> too. How about <other>?"),
      others: [other(['ほかに{何|なに}がありますか', '{何|なに}がありますか'], u('{今日|きょう}は、<other>だけなんです。', 'kyou wa, <other> dake nan desu', 'Today it is only <other>.'))],
      refusal: { line: u('かしこまりました。またお{待|ま}ちしております。', 'kashikomarimashita. mata omachi shite orimasu', 'Certainly. We hope to see you again.'), next: null },
    },
    'not-mine': {
      help: u('ご{注文|ちゅうもん}は、<drink>でしたか？', 'gochuumon wa, <drink> deshita ka', 'Was your order <drink.a>?'),
      others: [
        other(['{大丈夫|だいじょうぶ}です', 'これでいいです', 'これで{大丈夫|だいじょうぶ}です', 'ありがとうございます'], u('<other>でよろしいですか？ ありがとうございます。ごゆっくりどうぞ。', '<other> de yoroshii desu ka? arigatou gozaimasu. go yukkuri douzo', 'You are happy with <other>? Thank you. Take your time.'), null),
      ],
    },
    kind: {
      help: u('すぐにお{作|つく}りしますが、よろしいですか？', 'sugu ni otsukuri shimasu ga, yoroshii desu ka', "I'll make it right away, if that is all right?"),
      others: [
        other(['どのくらいかかりますか', '{何分|なんぷん}ぐらいですか', '{時間|じかん}がないんです', '{急|いそ}いでいます'], u('{一分|いっぷん}ほどでお{持|も}ちします。', 'ippun hodo de omochi shimasu', 'I will bring it in about a minute.')),
        other(['これでいいです', 'じゃあ、これでいいです'], u('ありがとうございます。{申|もう}し{訳|わけ}ございませんでした。', 'arigatou gozaimasu. moushiwake gozaimasen deshita', "Thank you. I'm very sorry."), null),
      ],
    },
  },
};

export default cafe;
