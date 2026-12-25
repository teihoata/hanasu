import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const place = (jp: string, romaji: string, en: string, line: string, lineRomaji: string, lineEn: string) => v(jp, romaji, en, { line: v(line, lineRomaji, lineEn) });

const station: Surprises = {
  also: {
    dest: [
      place('{新宿|しんじゅく}', 'shinjuku', 'Shinjuku', '{中央線|ちゅうおうせん}', 'chuuousen', 'the Chuo line'),
      place('{渋谷|しぶや}', 'shibuya', 'Shibuya', '{山手線|やまのてせん}', 'yamanotesen', 'the Yamanote line'),
      place('{東京|とうきょう}', 'toukyou', 'Tokyo', '{中央線|ちゅうおうせん}', 'chuuousen', 'the Chuo line'),
      place('{原宿|はらじゅく}', 'harajuku', 'Harajuku', '{山手線|やまのてせん}', 'yamanotesen', 'the Yamanote line'),
      place('{池袋|いけぶくろ}', 'ikebukuro', 'Ikebukuro', '{山手線|やまのてせん}', 'yamanotesen', 'the Yamanote line'),
      place('{秋葉原|あきはばら}', 'akihabara', 'Akihabara', '{山手線|やまのてせん}', 'yamanotesen', 'the Yamanote line'),
    ],
    from: [v('{上野|うえの}', 'ueno', 'Ueno'), v('{横浜|よこはま}', 'yokohama', 'Yokohama'), v('{池袋|いけぶくろ}', 'ikebukuro', 'Ikebukuro'), v('{鎌倉|かまくら}', 'kamakura', 'Kamakura'), v('{浅草|あさくさ}', 'asakusa', 'Asakusa')],
  },
  words: [
    { about: ['{改札|かいさつ}'], line: u('{切符|きっぷ}を{入|い}れて{通|とお}る、こちらのゲートです。', 'kippu wo irete tooru, kochira no geeto desu', 'It is this gate, where you put your ticket in.') },
    { about: ['{快速|かいそく}'], line: u('{止|と}まる{駅|えき}が{少|すく}ない、{速|はや}い{電車|でんしゃ}です。', 'tomaru eki ga sukunai, hayai densha desu', 'It is a fast train that stops at fewer stations.') },
    { about: ['{各駅停車|かくえきていしゃ}', '{各駅|かくえき}'], line: u('{全部|ぜんぶ}の{駅|えき}に{止|と}まる{電車|でんしゃ}です。', 'zenbu no eki ni tomaru densha desu', 'It is a train that stops at every station.') },
    { about: ['ホーム', '{番線|ばんせん}'], line: u('{電車|でんしゃ}に{乗|の}るところです。', 'densha ni noru tokoro desu', 'It is where you get on the train.') },
    { about: ['{遅|おく}れて'], line: u('{時間|じかん}どおりに{来|こ}ない、という{意味|いみ}です。', 'jikan doori ni konai, to iu imi desu', 'It means it is not coming on time.') },
    { about: ['{通路|つうろ}'], line: u('この{道|みち}のことです。', 'kono michi no koto desu', 'It means this walkway.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('{券売機|けんばいき}の{上|うえ}に{書|か}いてございます。', 'kenbaiki no ue ni kaite gozaimasu', 'It is written above the ticket machines.')),
    about(['トイレ', 'お{手洗|てあら}い'], u('お{手洗|てあら}いは、{改札|かいさつ}を{入|はい}って{左|ひだり}です。', 'otearai wa, kaisatsu wo haitte hidari desu', 'The toilets are through the gate, on the left.')),
    about(['なん{時|じ}', '{次|つぎ}'], u('{次|つぎ}は<time>です。', 'tsugi wa <time> desu', 'The next one is at <time>.'), 'ask-platform', 'check-platform', 'ask-rapid', 'which-train', 'thank'),
    about(['{乗|の}り{換|か}え'], u('いえ、{乗|の}り{換|か}えはございません。', 'ie, norikae wa gozaimasen', 'No, there are no changes.')),
    about(['どのくらい', 'なん{分|ぷん}'], u('{三十分|さんじゅっぷん}ほどです。', 'sanjuppun hodo desu', 'About thirty minutes.'), 'ask-platform', 'ask-rapid', 'which-train', 'thank'),
    about(['スイカ', 'カード'], u('はい、お{使|つか}いいただけます。', 'hai, otsukai itadakemasu', 'Yes, you can use that.')),
    about(['バス', 'タクシー'], u('{駅|えき}の{外|そと}に{乗|の}り{場|ば}がございます。', 'eki no soto ni noriba ga gozaimasu', 'There is a stop outside the station.')),
  ],
  turns: {
    'ask-way': {
      nudge: u('どちらまで{行|い}かれますか？', 'dochira made ikaremasu ka', 'Where are you going to?'),
      others: [
        other(['{迷|まよ}いました', '{道|みち}に{迷|まよ}いました', '{電車|でんしゃ}がわかりません'], u('{大丈夫|だいじょうぶ}ですよ。どちらまで{行|い}かれますか？', 'daijoubu desu yo. dochira made ikaremasu ka', "Don't worry. Where are you going to?")),
      ],
      refusal: { line: u('かしこまりました。{何|なに}かありましたら、どうぞ。', 'kashikomarimashita. nani ka arimashitara, douzo', 'Certainly. Do ask if you need anything.') },
    },
    'ask-platform': {
      help: u('ホームの{番号|ばんごう}をご{案内|あんない}しましょうか？', 'hoomu no bangou wo goannai shimashou ka', 'Shall I tell you the platform number?'),
      others: [
        other(['<dest.line>はどこですか', '<dest.line>ですね', 'わかりました', 'ありがとうございます'], u('はい。ホームの{番号|ばんごう}はおわかりになりますか？', 'hai. hoomu no bangou wa owakari ni narimasu ka', 'Yes. Do you know the platform number?')),
      ],
    },
    'check-platform': {
      others: [other(['そこはどこですか', 'どうやって{行|い}きますか', 'どう{行|い}けばいいですか'], u('そちらの{階段|かいだん}を{上|あ}がって、<platform>です。', 'sochira no kaidan wo agatte, <platform> desu', 'Up those stairs, <platform>.'))],
    },
    'ask-rapid': {
      help: u('{快速|かいそく}が<dest>に{止|と}まるか、ですか？', 'kaisoku ga <dest> ni tomaru ka, desu ka', 'Whether the rapid stops at <dest>?'),
      others: [
        other(['どちらがいいですか', 'どっちがいいですか', 'どちらに{乗|の}ればいいですか', 'どれに{乗|の}ればいいですか'], u('{各駅停車|かくえきていしゃ}なら、{必|かなら}ず{止|と}まります。', 'kakueki teisha nara, kanarazu tomarimasu', 'The local is sure to stop there.'), 'confirmed'),
        other(['どちらが{速|はや}いですか', 'どっちが{速|はや}いですか'], u('{快速|かいそく}のほうが{速|はや}いです。', 'kaisoku no hou ga hayai desu', 'The rapid is faster.')),
      ],
    },
    'which-train': {
      help: u('{各駅停車|かくえきていしゃ}です。よろしいですか？', 'kakueki teisha desu. yoroshii desu ka', 'It is the local. Is that all right?'),
      others: [other(['{快速|かいそく}ですね', '{快速|かいそく}に{乗|の}ります'], u('いえ、{快速|かいそく}は{止|と}まりません。{各駅停車|かくえきていしゃ}です。', 'ie, kaisoku wa tomarimasen. kakueki teisha desu', "No, the rapid doesn't stop there. It is the local."))],
    },
    thank: {
      nudge: u('ほかに{何|なに}かございますか？', 'hoka ni nani ka gozaimasu ka', 'Is there anything else?'),
      others: [other(['{大丈夫|だいじょうぶ}です', 'はい、{大丈夫|だいじょうぶ}です', 'ありません', 'いいえ', 'はい'], u('では、いってらっしゃいませ。', 'dewa, itterasshaimase', 'Have a good trip, then.'), null)],
    },
    'ask-long': {
      help: u('どのくらい{遅|おく}れるか、お{調|しら}べしましょうか？', 'dono kurai okureru ka, oshirabe shimashou ka', 'Shall I check how late it will be?'),
      others: [
        other(['ほかの{電車|でんしゃ}はありますか', 'ほかの{行|い}き{方|かた}はありますか', 'バスはありますか'], u('バスもございますが、{電車|でんしゃ}をお{待|ま}ちになるほうが{早|はや}いですよ。', 'basu mo gozaimasu ga, densha wo omachi ni naru hou ga hayai desu yo', 'There is a bus, but it is quicker to wait for the train.')),
        other(['{困|こま}りました', '{急|いそ}いでいるんですが', '{待|ま}ちます', '{大丈夫|だいじょうぶ}です'], u('{申|もう}し{訳|わけ}ございません。', 'moushiwake gozaimasen', "I'm very sorry."), 'minutes'),
      ],
    },
    'check-late': {
      others: [other(['{大丈夫|だいじょうぶ}です', '{待|ま}ちます', 'はい、{待|ま}ちます'], u('ありがとうございます。<late>ほどですが、よろしいですか？', 'arigatou gozaimasu. <late> hodo desu ga, yoroshii desu ka', 'Thank you. It is about <late>, is that all right?'))],
    },
    'check-exit': {
      others: [other(['ここじゃないんですか', 'ここではないですか', 'この{改札|かいさつ}ですか'], u('はい、ここではなくて、<exit>なんです。', 'hai, koko de wa nakute, <exit> nan desu', "That's right, not here. It is <exit>."))],
    },
    'say-lost': {
      nudge: u('{何|なに}かなくされましたか？', 'nani ka nakusaremashita ka', 'Have you lost something?'),
      others: [
        other(['{切符|きっぷ}はどこですか', '{出|で}られません', '{出|で}られないんですが', '{改札|かいさつ}を{出|で}られません', '{困|こま}っています'], u('{切符|きっぷ}はお{持|も}ちですか？', 'kippu wa omochi desu ka', 'Do you have your ticket?')),
        other(['{財布|さいふ}をなくしました', '{電話|でんわ}をなくしました', '{携帯|けいたい}をなくしました', 'かばんをなくしました'], u('それは{大変|たいへん}ですね。{忘|わす}れ{物|もの}の{係|かかり}に{聞|き}いてみます。{切符|きっぷ}はお{持|も}ちですか？', 'sore wa taihen desu ne. wasuremono no kakari ni kiite mimasu. kippu wa omochi desu ka', "Oh no. I'll ask lost property. Do you have your ticket?")),
      ],
    },
    'say-from': { nudge: u('{乗|の}った{駅|えき}の{名前|なまえ}は、わかりますか？', 'notta eki no namae wa, wakarimasu ka', 'Do you know the name of the station you got on at?') },
    agree: {
      help: u('もう{一度|いちど}お{買|か}いいただいても、よろしいですか？', 'mou ichido okai itadaite mo, yoroshii desu ka', 'Would it be all right to buy it again?'),
      others: [
        other(['どこで{買|か}いますか', 'どこで{買|か}えますか', '{券売機|けんばいき}はどこですか'], u('{券売機|けんばいき}はあちらです。', 'kenbaiki wa achira desu', 'The ticket machines are over there.')),
        other(['お{金|かね}がないんですが', 'もう{払|はら}いました', '{買|か}いました', 'いやです'], u('そうですよね。{申|もう}し{訳|わけ}ございませんが、{切符|きっぷ}がないと、もう{一度|いちど}いただくことになっておりまして。', 'sou desu yo ne. moushiwake gozaimasen ga, kippu ga nai to, mou ichido itadaku koto ni natte orimashite', "I understand. I'm very sorry, but without a ticket the rule is that you pay again.")),
      ],
    },
  },
};

export default station;
