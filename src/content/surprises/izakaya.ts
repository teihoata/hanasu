import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const drink = (jp: string, romaji: string, en: string, a: string) => v(jp, romaji, en, { a: v('', '', a), short: v(jp, romaji, en) });

const izakaya: Surprises = {
  also: {
    drink: [
      drink('ビール', 'biiru', 'beer', 'a beer'),
      drink('コーラ', 'koora', 'cola', 'a cola'),
      drink('{日本酒|にほんしゅ}', 'nihonshu', 'sake', 'a sake'),
      drink('{梅酒|うめしゅ}', 'umeshu', 'plum wine', 'a plum wine'),
      drink('ジンジャーエール', 'jinjaa eeru', 'ginger ale', 'a ginger ale'),
      drink('オレンジジュース', 'orenji juusu', 'orange juice', 'an orange juice'),
      drink('お{水|みず}', 'omizu', 'water', 'a water'),
      drink('{水|みず}', 'mizu', 'water', 'a water'),
      drink('お{茶|ちゃ}', 'ocha', 'tea', 'a tea'),
      drink('ワイン', 'wain', 'wine', 'a wine'),
      drink('ノンアルコールビール', 'nonarukooru biiru', 'alcohol-free beer', 'an alcohol-free beer'),
    ],
    dish: [v('{唐揚|からあ}げ', 'karaage', 'fried chicken'), v('{枝豆|えだまめ}', 'edamame', 'edamame'), v('サラダ', 'sarada', 'salad'), v('{餃子|ぎょうざ}', 'gyouza', 'gyoza'), v('ポテトフライ', 'poteto furai', 'chips')],
    count: [v('{四|よっ}つ', 'yottsu', 'four'), v('{五|いつ}つ', 'itsutsu', 'five')],
  },
  words: [
    { about: ['ラストオーダー'], line: u('{最後|さいご}のご{注文|ちゅうもん}の{時間|じかん}です。', 'saigo no gochuumon no jikan desu', 'It is the last time you can order.') },
    { about: ['お{通|とお}し'], line: u('{最初|さいしょ}にお{出|だ}しする、{小|ちい}さいお{料理|りょうり}です。', 'saisho ni odashi suru, chiisai oryouri desu', 'It is a small dish we bring first.') },
    { about: ['おかわり'], line: u('もう{一杯|いっぱい}、という{意味|いみ}です。', 'mou ippai, to iu imi desu', 'It means one more glass.') },
    { about: ['お{料理|りょうり}'], line: u('お{食事|しょくじ}、{食|た}べ{物|もの}のことです。', 'oshokuji, tabemono no koto desu', 'It means a meal, things to eat.') },
    { about: ['<dish>'], line: u('こちらの{写真|しゃしん}のお{料理|りょうり}です。{人気|にんき}ですよ。', 'kochira no shashin no oryouri desu. ninki desu yo', 'It is the dish in this photo. It is popular.') },
    { about: ['{小鉢|こばち}', '{席代|せきだい}'], line: u('{席|せき}の{料金|りょうきん}の{代|か}わりの、{小|ちい}さいお{皿|さら}です。', 'seki no ryoukin no kawari no, chiisai osara desu', 'It is a small dish that covers the charge for the seat.') },
    { about: ['{乾杯|かんぱい}'], line: u('{飲|の}む{前|まえ}に、みんなで{言|い}う{言葉|ことば}だよ。', 'nomu mae ni, minna de iu kotoba da yo', "It's what everyone says before drinking.") },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('{値段|ねだん}は、こちらのメニューにございます。', 'nedan wa, kochira no menyuu ni gozaimasu', 'The prices are here on the menu.'), 'answer-drinks', 'answer-food', 'order-yakitori', 'say-many', 'answer-another', 'what-is', 'accept-otoshi'),
    about(['いくら', 'なん{円|えん}'], u('お{会計|かいけい}は、<price>です。', 'okaikei wa, <price> desu', 'It comes to <price>.'), 'pay', 'split'),
    about(['トイレ', 'お{手洗|てあら}い'], u('お{手洗|てあら}いは、{廊下|ろうか}の{奥|おく}です。', 'otearai wa, rouka no oku desu', 'The toilet is at the end of the corridor.')),
    about(['カード', 'ペイペイ'], u('はい、カードもお{使|つか}いいただけます。', 'hai, kaado mo otsukai itadakemasu', 'Yes, you can pay by card.')),
    about(['{辛|から}い'], u('いえ、{辛|から}くないですよ。', 'ie, karakunai desu yo', "No, it isn't spicy.")),
    about(['なん{時|じ}'], u('ラストオーダーは、<last>です。', 'rasuto oodaa wa, <last> desu', 'Last orders are at <last>.'), 'answer-another', 'pay'),
  ],
  turns: {
    'answer-drinks': {
      nudge: u('ビールですか、それともソフトドリンクですか？', 'biiru desu ka, soretomo sofuto dorinku desu ka', 'A beer, or a soft drink?'),
      others: [
        other(['お{酒|さけ}は{飲|の}めません', 'お{酒|さけ}は{飲|の}めないんです', 'お{酒|さけ}はちょっと', 'ソフトドリンクはありますか', 'ノンアルコールはありますか'], u('でしたら、ウーロン{茶|ちゃ}やジンジャーエールもございますよ。', 'deshitara, uuroncha ya jinjaa eeru mo gozaimasu yo', 'In that case, we have oolong tea and ginger ale.')),
        other(['メニューはありますか', 'メニューをください', '{何|なに}がありますか', 'おすすめは{何|なん}ですか'], u('こちらがメニューです。<drink>が{人気|にんき}ですよ。', 'kochira ga menyuu desu. <drink> ga ninki desu yo', 'Here is the menu. The <drink> is popular.')),
        other(['<drink>を{二|ふた}つください', '<drink>{二|ふた}つお{願|ねが}いします', '<drink>を{二|ふた}つお{願|ねが}いします'], u('<drink>をお{二|ふた}つですね。', '<drink> wo ofutatsu desu ne', 'Two, then.'), 'food'),
      ],
      refusal: { line: u('かしこまりました。お{決|き}まりになりましたら、お{呼|よ}びください。', 'kashikomarimashita. okimari ni narimashitara, oyobi kudasai', 'Certainly. Call me when you have decided.') },
    },
    'answer-food': {
      help: u('おすすめをお{伝|つた}えしましょうか？', 'osusume wo otsutae shimashou ka', 'Shall I tell you what we recommend?'),
      others: [
        other(['まだです', 'いえ、まだです', 'まだ{決|き}まっていません', 'メニューをください', 'メニューはありますか', 'はい', '{何|なに}がありますか'], u('では、おすすめをお{伝|つた}えしますね。', 'dewa, osusume wo otsutae shimasu ne', "I'll tell you what is good, then."), 'yakitori'),
        other(['{枝豆|えだまめ}をください', '{枝豆|えだまめ}お{願|ねが}いします'], u('{枝豆|えだまめ}ですね。', 'edamame desu ne', 'Edamame, then.'), 'limit'),
        other(['サラダをください', '{餃子|ぎょうざ}をください', '<dish>をください', '<dish>をお{願|ねが}いします'], u('はい、ありがとうございます。', 'hai, arigatou gozaimasu', 'Right, thank you.'), 'limit'),
      ],
      refusal: { line: u('では、{後|のち}ほど{伺|うかが}いますね。', 'dewa, nochihodo ukagaimasu ne', "I'll come back later, then."), next: 'arrive' },
    },
    'order-yakitori': {
      help: u('<dish>になさいますか？', '<dish> ni nasaimasu ka', 'Would you like the <dish>?'),
      others: [other(['ほかに{何|なに}がありますか', 'ほかのはありますか', 'ほかのおすすめはありますか'], u('{唐揚|からあ}げや{枝豆|えだまめ}もございますよ。', 'karaage ya edamame mo gozaimasu yo', 'We have fried chicken and edamame too.'))],
      refusal: { line: u('かしこまりました。またお{声|こえ}がけください。', 'kashikomarimashita. mata okoegake kudasai', 'Certainly. Just call me over.'), next: 'arrive' },
    },
    'say-many': {
      others: [other(['{一皿|ひとさら}お{願|ねが}いします', '{一皿|ひとさら}ください', '{一人前|いちにんまえ}お{願|ねが}いします'], u('お{一|ひと}つですね。', 'ohitotsu desu ne', 'Just the one, then.'), 'limit')],
      refusal: { line: u('かしこまりました。では、{後|のち}ほど。', 'kashikomarimashita. dewa, nochihodo', 'Certainly. Later, then.'), next: 'arrive' },
    },
    cheers: {
      voice: 'casual',
      nudge: u('ほら、グラスを{持|も}って。{乾杯|かんぱい}！', 'hora, gurasu wo motte. kanpai', 'Come on, lift your glass. Cheers!'),
      others: [
        other(['いただきます', 'ありがとうございます'], u('さあ、{飲|の}もう！', 'saa, nomou', "Let's drink!"), 'another'),
        other(['まだ{飲|の}み{物|もの}がないです', '{飲|の}み{物|もの}がありません', 'ちょっと{待|ま}ってください'], u('あ、ごめんごめん。はい、これ。', 'a, gomen gomen. hai, kore', 'Oh, sorry, sorry. Here you go.')),
      ],
    },
    'answer-another': {
      others: [
        other(['はい', 'お{願|ねが}いします'], u('{同|おな}じものでよろしいですね。', 'onaji mono de yoroshii desu ne', 'The same again, then.'), 'last-orders'),
        other(['お{水|みず}をください', 'お{水|みず}お{願|ねが}いします', 'お{水|みず}をお{願|ねが}いします'], u('お{水|みず}ですね。すぐお{持|も}ちします。', 'omizu desu ne. sugu omochi shimasu', 'Water. Right away.'), 'last-orders'),
        other(['ほかに{何|なに}がありますか', '{何|なに}がありますか'], u('{梅酒|うめしゅ}やレモンサワーもございますよ。', 'umeshu ya remon sawaa mo gozaimasu yo', 'We have plum wine and lemon sours too.')),
      ],
      refusal: { line: u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), next: 'last-orders' },
    },
    pay: {
      help: u('では、お{会計|かいけい}でよろしいですか？', 'dewa, okaikei de yoroshii desu ka', 'Shall I bring the bill, then?'),
      others: [
        other(['もう{一杯|いっぱい}お{願|ねが}いします', '<drink>をください', 'もう{一杯|いっぱい}ください', '<drink>をもう{一杯|いっぱい}ください'], u('<drink>ですね。すぐお{持|も}ちします。ほかにはございますか？', '<drink> desu ne. sugu omochi shimasu. hoka ni wa gozaimasu ka', 'Right, <drink.a>, straight away. Anything else?')),
        other(['お{水|みず}をください', 'お{水|みず}お{願|ねが}いします'], u('お{水|みず}ですね。すぐお{持|も}ちします。ほかにはございますか？', 'omizu desu ne. sugu omochi shimasu. hoka ni wa gozaimasu ka', 'Water, straight away. Anything else?')),
      ],
      refusal: { line: u('かしこまりました。お{会計|かいけい}になさいますか？', 'kashikomarimashita. okaikei ni nasaimasu ka', 'Certainly. Would you like the bill?') },
    },
    split: {
      nudge: u('ご{一緒|いっしょ}ですか、{別々|べつべつ}ですか？', 'goissho desu ka, betsubetsu desu ka', 'All together, or separately?'),
      others: [
        other(['いいえ', 'いえ、{別|べつ}で', '{別|べつ}でお{願|ねが}いします', '{割|わ}り{勘|かん}でお{願|ねが}いします', '{割|わ}り{勘|かん}で'], u('{別々|べつべつ}ですね。', 'betsubetsu desu ne', 'Separately, then.'), 'bye'),
        other(['はい'], u('ご{一緒|いっしょ}ですね。', 'goissho desu ne', 'Together, then.'), 'bye-total'),
      ],
      refusal: { line: u('では、{別々|べつべつ}でお{作|つく}りしますね。', 'dewa, betsubetsu de otsukuri shimasu ne', "I'll make separate ones, then."), next: 'bye' },
    },
    'accept-pour': {
      voice: 'casual',
      nudge: u('ほら、グラス、どうぞ。', 'hora, gurasu, douzo', 'Here, your glass.'),
      others: [
        other(['お{酒|さけ}は{飲|の}めません', 'お{酒|さけ}は{飲|の}めないんです', 'お{酒|さけ}はちょっと', 'お{茶|ちゃ}をください', 'ウーロン{茶|ちゃ}でお{願|ねが}いします'], u('あ、そうか。じゃあ、お{茶|ちゃ}にしよう。はい、どうぞ。', 'a, sou ka. jaa, ocha ni shiyou. hai, douzo', "Oh, right. Let's make it tea, then. Here."), 'pour-back'),
        other(['{少|すこ}しだけお{願|ねが}いします', '{少|すこ}しだけ', 'ちょっとだけお{願|ねが}いします'], u('{少|すこ}しだけね。はい。', 'sukoshi dake ne. hai', 'Just a little. There.'), 'pour-back'),
      ],
      refusal: { line: u('あ、そう？ {無理|むり}しないでね。', 'a, sou? muri shinaide ne', 'Oh, really? No pressure.'), next: 'pour-back' },
    },
    'agree-busy': {
      voice: 'casual',
      nudge: u('ね、{忙|いそが}しかったでしょう？', 'ne, isogashikatta deshou', "It was busy, wasn't it?"),
      others: [
        other(['いいえ', 'いえ、そんなに', '{忙|いそが}しくなかったです', '{大丈夫|だいじょうぶ}です', '{大丈夫|だいじょうぶ}でした'], u('お、{元気|げんき}だねえ。', 'o, genki da nee', "Ha, you've still got energy."), 'another'),
        other(['{疲|つか}れました', '{疲|つか}れましたね', '{大変|たいへん}でした', '{大変|たいへん}でしたね'], u('{本当|ほんとう}にね。お{疲|つか}れさま。', 'hontou ni ne. otsukaresama', 'It really was. Well done.'), 'another'),
      ],
    },
    'what-is': {
      help: u('お{通|とお}しは、{初|はじ}めてですか？', 'otooshi wa, hajimete desu ka', 'Is this your first otoshi?'),
      others: [
        other(['ありがとうございます', 'いただきます', 'わかりました', 'はい'], u('ごゆっくりどうぞ。', 'go yukkuri douzo', 'Enjoy.'), 'drinks'),
      ],
      refusal: { line: u('すみません、{皆|みな}さんにお{出|だ}ししているんです。', 'sumimasen, minasan ni odashi shite iru ndesu', 'Sorry, everybody gets one.') },
    },
    'accept-otoshi': {
      nudge: u('よろしければ、どうぞ。', 'yoroshikereba, douzo', 'Please, if you like.'),
      others: [
        other(['{食|た}べられないんです', '{苦手|にがて}なんです', 'アレルギーがあります', 'これは{食|た}べられません'], u('でしたら、ほかのものをお{持|も}ちしますね。', 'deshitara, hoka no mono wo omochi shimasu ne', "I'll bring you something else, then."), 'drinks'),
      ],
      refusal: { line: u('かしこまりました。お{下|さ}げしますね。', 'kashikomarimashita. osage shimasu ne', "Certainly. I'll take it away."), next: 'drinks' },
    },
    'put-right': {
      help: u('<drink>でしたか？', '<drink> deshita ka', 'Was it <drink.a>?'),
      others: [
        other(['いえ、{違|ちが}います', '{違|ちが}います', 'いいえ'], u('{失礼|しつれい}しました。{何|なに}でしたか？', 'shitsurei shimashita. nani deshita ka', 'I beg your pardon. What was it?')),
        other(['はい', 'はい、そうです', 'それでいいです', '<wrong>でいいです', 'じゃあ、<wrong>でお{願|ねが}いします'], u('<wrong>ですね。すぐお{持|も}ちします。', '<wrong> desu ne. sugu omochi shimasu', '<Wrong>. Right away.'), 'food'),
      ],
    },
  },
};

export default izakaya;
