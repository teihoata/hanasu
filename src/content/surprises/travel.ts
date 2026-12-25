import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const inn: Surprises = {
  name: 'me',
  also: { nights: [v('{四泊|よんぱく}', 'yonpaku', 'four nights'), v('{五泊|ごはく}', 'gohaku', 'five nights')] },
  words: [
    { about: ['{大浴場|だいよくじょう}'], line: u('みんなで{入|はい}る、{大|おお}きいお{風呂|ふろ}です。', 'minna de hairu, ookii ofuro desu', 'It is a big bath that everyone shares.') },
    { about: ['ご{夕食|ゆうしょく}', '{夕食|ゆうしょく}'], line: u('{晩|ばん}ご{飯|はん}のことです。', 'bangohan no koto desu', 'It means dinner.') },
    { about: ['お{食事処|しょくじどころ}', '{食事処|しょくじどころ}'], line: u('ご{飯|はん}を{食|た}べる、レストランのようなところです。', 'gohan wo taberu, resutoran no you na tokoro desu', 'It is a place to eat, like a restaurant.') },
    { about: ['{拝見|はいけん}'], line: u('「{見|み}る」の、ていねいな{言|い}い{方|かた}です。', '"miru" no, teinei na iikata desu', 'It is a polite way to say “see”.') },
    { about: ['チェックイン'], line: u('お{名前|なまえ}を{確認|かくにん}して、{鍵|かぎ}をお{渡|わた}しすることです。', 'onamae wo kakunin shite, kagi wo owatashi suru koto desu', 'It means checking your name and giving you the key.') },
    { about: ['{何泊|なんぱく}', '{泊|はく}'], line: u('{何日|なんにち}{泊|と}まるか、です。', 'nannichi tomaru ka, desu', 'It is how many nights you stay.') },
    { about: ['ご{不明|ふめい}', 'ご{不明|ふめい}な{点|てん}'], line: u('わからないこと、という{意味|いみ}です。', 'wakaranai koto, to iu imi desu', 'It means anything you are not sure about.') },
    { about: ['{朝食|ちょうしょく}'], line: u('{朝|あさ}ご{飯|はん}のことです。', 'asagohan no koto desu', 'It means breakfast.') },
    { about: ['ご{予約|よやく}', '{予約|よやく}'], line: u('{先|さき}にお{部屋|へや}を{取|と}っておくことです。', 'saki ni oheya wo totte oku koto desu', 'It means keeping a room for you in advance.') },
  ],
  asks: [
    about(['Wi-Fi', '{Wi-Fi|ワイファイ}'], u('はい、ございます。パスワードは、お{部屋|へや}のカードに{書|か}いてあります。', 'hai, gozaimasu. pasuwaado wa, oheya no kaado ni kaite arimasu', 'Yes, we have it. The password is on the card in your room.'), 'name', 'confirm-nights', 'give', 'ask-dinner', 'ask-bath', 'ask-breakfast'),
    about(['{朝|あさ}ご{飯|はん}', '{朝食|ちょうしょく}'], u('{朝食|ちょうしょく}は、<breakfast>からでございます。', 'choushoku wa, <breakfast> kara de gozaimasu', 'Breakfast is from <breakfast>.'), 'confirm-nights', 'give', 'ask-dinner', 'ask-bath'),
    about(['お{風呂|ふろ}', '{温泉|おんせん}'], u('お{風呂|ふろ}は、<floor>にございます。', 'ofuro wa, <floor> ni gozaimasu', 'The bath is on <floor>.'), 'name', 'confirm-nights', 'give', 'ask-dinner'),
    about(['いくら', 'なん{円|えん}'], u('{料金|りょうきん}は、もういただいております。', 'ryoukin wa, mou itadaite orimasu', 'It has already been paid for.')),
    about(['トイレ', 'お{手洗|てあら}い'], u('お{手洗|てあら}いは、あちらの{右側|みぎがわ}でございます。', 'otearai wa, achira no migigawa de gozaimasu', 'The toilets are over there on the right.')),
    about(['チェックアウト'], u('チェックアウトは、{十時|じゅうじ}まででございます。', 'chekkuauto wa, juuji made de gozaimasu', 'Check-out is by ten.')),
    about(['タオル', '{浴衣|ゆかた}'], u('はい、お{部屋|へや}にご{用意|ようい}しております。', 'hai, oheya ni goyoui shite orimasu', 'Yes, there are some in your room.')),
    about(['{近|ちか}く', 'コンビニ'], u('{駅|えき}の{近|ちか}くに、コンビニがございます。', 'eki no chikaku ni, konbini ga gozaimasu', 'There is a convenience store near the station.')),
  ],
  turns: {
    name: {
      nudge: u('お{名前|なまえ}は？', 'onamae wa', 'Your name?'),
      others: [
        other(['はい', 'はい、そうです', 'はい、お{願|ねが}いします', 'チェックインお{願|ねが}いします', 'チェックインです', 'お{願|ねが}いします'], u('ありがとうございます。お{名前|なまえ}をお{願|ねが}いいたします。', 'arigatou gozaimasu. onamae wo onegai itashimasu', 'Thank you. May I have your name?')),
        other(['{予約|よやく}していません', '{予約|よやく}してないです', '{予約|よやく}はありません', '{今日|きょう}、{部屋|へや}はありますか', 'いいえ'], u('さようでございますか。{一部屋|ひとへや}ご{用意|ようい}できますよ。お{名前|なまえ}をお{願|ねが}いいたします。', 'sayou de gozaimasu ka. hitoheya goyoui dekimasu yo. onamae wo onegai itashimasu', 'I see. We do have a room free. May I have your name?')),
        other(['{荷物|にもつ}を{預|あず}かってもらえますか'], u('はい、もちろんです。お{名前|なまえ}をお{願|ねが}いいたします。', 'hai, mochiron desu. onamae wo onegai itashimasu', 'Yes, of course. May I have your name?')),
      ],
    },
    'confirm-nights': {
      others: [
        other(['いいえ', 'いえ、{違|ちが}います', '{違|ちが}います'], u('{失礼|しつれい}いたしました。{何泊|なんぱく}のご{予約|よやく}でしょうか？', 'shitsurei itashimashita. nanpaku no goyoyaku deshou ka', 'I beg your pardon. How many nights did you book?')),
        other(['もう{一泊|いっぱく}できますか', 'もう{一泊|いっぱく}したいんですが'], u('はい、{大丈夫|だいじょうぶ}です。{一泊|いっぱく}{増|ふ}やしておきますね。', 'hai, daijoubu desu. ippaku fuyashite okimasu ne', "Yes, that's fine. I'll add a night."), 'passport'),
      ],
    },
    give: {
      nudge: u('パスポートはお{持|も}ちですか？', 'pasupooto wa omochi desu ka', 'Do you have your passport?'),
      others: [
        other(['はい', 'はい、いいですよ', 'いいですよ', 'はい、{大丈夫|だいじょうぶ}です', 'はい、あります'], u('お{預|あず}かりします。', 'oazukari shimasu', 'Let me take that.'), 'dinner'),
        other(['{部屋|へや}にあります', 'ありません', '{今|いま}ありません', '{持|も}っていません', '{忘|わす}れました', 'パスポートはないです', '{今|いま}{持|も}ってないです', 'なくしました'], u('では、{後|あと}で{見|み}せていただければ{大丈夫|だいじょうぶ}です。', 'dewa, ato de misete itadakereba daijoubu desu', "Then you can show me later. That's fine."), 'dinner'),
        other(['{免許証|めんきょしょう}でもいいですか', '{在留|ざいりゅう}カードでもいいですか', '{写真|しゃしん}でもいいですか', 'コピーでもいいですか'], u('はい、{大丈夫|だいじょうぶ}ですよ。', 'hai, daijoubu desu yo', "Yes, that's fine."), 'dinner'),
        other(['ちょっと{待|ま}ってください', '{少々|しょうしょう}お{待|ま}ちください'], u('はい、ごゆっくりどうぞ。', 'hai, go yukkuri douzo', 'Of course, take your time.')),
      ],
    },
    'ask-dinner': {
      help: u('ご{夕食|ゆうしょく}のお{時間|じかん}をご{案内|あんない}しましょうか？', 'goyuushoku no ojikan wo goannai shimashou ka', 'Shall I tell you when dinner is?'),
      others: [
        other(['はい', 'わかりました', 'ありがとうございます', 'はい、わかりました', '{楽|たの}しみです'], u('お{時間|じかん}もご{案内|あんない}いたしますね。', 'ojikan mo goannai itashimasu ne', "I'll tell you the time as well."), 'six'),
        other(['{夕食|ゆうしょく}はいりません', '{夕食|ゆうしょく}は{大丈夫|だいじょうぶ}です', '{晩|ばん}ご{飯|はん}はいりません', '{外|そと}で{食|た}べます'], u('かしこまりました。ご{夕食|ゆうしょく}はなしで{承|うけたまわ}ります。', 'kashikomarimashita. goyuushoku wa nashi de uketamawarimasu', "Certainly. No dinner, then."), 'bath'),
        other(['{肉|にく}は{食|た}べられません', '{魚|さかな}は{食|た}べられません', 'アレルギーがあります', '{卵|たまご}アレルギーがあります'], u('かしこまりました。{料理長|りょうりちょう}に{伝|つた}えておきます。', 'kashikomarimashita. ryourichou ni tsutaete okimasu', "Certainly. I'll let the chef know.")),
        other(['メニューは{何|なん}ですか', '{何|なに}が{出|で}ますか', '{夕食|ゆうしょく}は{何|なん}ですか'], u('{今日|きょう}は、お{魚|さかな}のお{料理|りょうり}です。', 'kyou wa, osakana no oryouri desu', 'It is fish today.')),
      ],
    },
    'check-dinner': {
      others: [
        other(['もう{少|すこ}し{遅|おそ}くできますか', 'もう{少|すこ}し{早|はや}くできますか', '{時間|じかん}を{変|か}えられますか'], u('{申|もう}し{訳|わけ}ございません、{皆様|みなさま}<dinner>からなんです。', 'moushiwake gozaimasen, minasama <dinner> kara nan desu', "I'm so sorry, it is from <dinner> for everyone.")),
      ],
    },
    'ask-bath': {
      help: u('お{風呂|ふろ}のお{時間|じかん}をご{案内|あんない}しましょうか？', 'ofuro no ojikan wo goannai shimashou ka', 'Shall I tell you the bath hours?'),
      others: [
        other(['はい', 'わかりました', 'ありがとうございます', '{楽|たの}しみです', 'いいですね'], u('お{時間|じかん}もご{案内|あんない}いたしますね。', 'ojikan mo goannai itashimasu ne', "I'll tell you the hours as well."), 'eleven'),
        other(['お{風呂|ふろ}は{何時|なんじ}からですか', '{何時|なんじ}からですか', '{今|いま}{入|はい}れますか', '{今|いま}{入|はい}ってもいいですか'], u('はい、{今|いま}からお{入|はい}りいただけます。', 'hai, ima kara ohairi itadakemasu', 'You can go in from now.'), 'eleven'),
        other(['タトゥーがあるんですが', 'タトゥーがあります', 'タトゥーは{大丈夫|だいじょうぶ}ですか', '{入|い}れ{墨|ずみ}があります'], u('でしたら、お{一人|ひとり}で{入|はい}れるお{風呂|ふろ}もございますよ。', 'deshitara, ohitori de haireru ofuro mo gozaimasu yo', 'In that case, there is a private bath too.')),
      ],
    },
    'bath-floor': {
      help: u('{何階|なんがい}か、でございますか？', 'nangai ka, de gozaimasu ka', 'Which floor it is on?'),
      others: [other(['はい', 'わかりました', 'ありがとうございます'], u('{場所|ばしょ}は、おわかりになりますか？', 'basho wa, owakari ni narimasu ka', 'Do you know where it is?'))],
    },
    show: {
      nudge: u('ご{予約|よやく}のメールは、お{持|も}ちですか？', 'goyoyaku no meeru wa, omochi desu ka', 'Do you have the booking email?'),
      others: [
        other(['<me>です', '{名前|なまえ}は<me>です', '<me>で{予約|よやく}しました', '{予約|よやく}しました', '{予約|よやく}したんですが', '{予約|よやく}しています', '{先月|せんげつ}{予約|よやく}しました', 'ネットで{予約|よやく}しました'], u('さようでございますか。もう{一度|いちど}お{調|しら}べいたします。', 'sayou de gozaimasu ka. mou ichido oshirabe itashimasu', "I see. I'll check again."), 'found'),
        other(['え、{本当|ほんとう}ですか', '{本当|ほんとう}ですか', '{困|こま}ります', '{困|こま}りました', 'どうすればいいですか'], u('{申|もう}し{訳|わけ}ございません。ご{予約|よやく}のメールはお{持|も}ちですか？', 'moushiwake gozaimasen. goyoyaku no meeru wa omochi desu ka', "I'm so sorry. Do you have the booking email?")),
        other(['はい、あります', 'はい', 'メールがあります', 'これです', 'はい、これです'], u('{拝見|はいけん}いたします。', 'haiken itashimasu', 'Let me have a look.'), 'found'),
        other(['じゃあ、ほかのホテルに{行|い}きます', '{部屋|へや}はありますか', 'ほかの{部屋|へや}はありますか', '{空|あ}いている{部屋|へや}はありますか'], u('お{部屋|へや}はございますので、ご{安心|あんしん}ください。', 'oheya wa gozaimasu node, goanshin kudasai', 'We do have rooms, so please don’t worry.'), 'found'),
      ],
    },
    relief: {
      nudge: u('ご{心配|しんぱい}をおかけしました。', 'goshinpai wo okake shimashita', 'Sorry to have worried you.'),
      others: [other(['はい', 'そうですか', 'びっくりしました', '{心配|しんぱい}しました'], u('{本当|ほんとう}に{申|もう}し{訳|わけ}ございませんでした。', 'hontou ni moushiwake gozaimasen deshita', 'I really am very sorry.'), 'nights')],
    },
    'ask-bags': {
      help: u('お{荷物|にもつ}をお{預|あず}かりしましょうか？', 'onimotsu wo oazukari shimashou ka', 'Shall we look after your bags?'),
      others: [
        other(['{待|ま}ってもいいですか', 'ここで{待|ま}ってもいいですか', 'ここで{待|ま}ちます', '{待|ま}ちます'], u('はい、あちらのソファーへどうぞ。お{荷物|にもつ}もお{預|あず}かりできますよ。', 'hai, achira no sofaa e douzo. onimotsu mo oazukari dekimasu yo', 'Yes, please use the sofa over there. We can look after your bags too.')),
        other(['{早|はや}くチェックインできますか', '{今|いま}チェックインできますか', '{今|いま}{入|はい}れますか', 'もう{少|すこ}し{早|はや}くできますか'], u('{申|もう}し{訳|わけ}ございません、お{部屋|へや}がまだなんです。お{荷物|にもつ}はお{預|あず}かりできます。', 'moushiwake gozaimasen, oheya ga mada nan desu. onimotsu wa oazukari dekimasu', "I'm so sorry, your room isn't ready. We can look after your bags.")),
        other(['また{来|き}ます', 'じゃあ、また{来|き}ます', 'わかりました', 'わかりました。また{来|き}ます', 'はい、わかりました'], u('では、よろしければお{荷物|にもつ}をお{預|あず}かりいたします。', 'dewa, yoroshikereba onimotsu wo oazukari itashimasu', 'We can look after your bags till then, if you like.')),
      ],
      refusal: { line: u('かしこまりました。では、<checkIn>にお{待|ま}ちしております。', 'kashikomarimashita. dewa, <checkIn> ni omachi shite orimasu', 'Certainly. We will see you at <checkIn>, then.'), next: null },
    },
    'be-back': {
      otherwise: u('{申|もう}し{訳|わけ}ございません、チェックインは<checkIn>からなんです。<checkIn>はいかがですか？', 'moushiwake gozaimasen, chekkuin wa <checkIn> kara nan desu. <checkIn> wa ikaga desu ka', "I'm so sorry, check-in is from <checkIn>. How about <checkIn>?"),
      nudge: u('{何時|なんじ}ごろ、お{戻|もど}りになりますか？', 'nanji goro, omodori ni narimasu ka', 'About what time will you be back?'),
      others: [
        other(['また{来|き}ます', 'また{後|あと}で{来|き}ます', 'ありがとうございます', 'お{願|ねが}いします', 'はい'], u('{何時|なんじ}ごろ、お{戻|もど}りになりますか？', 'nanji goro, omodori ni narimasu ka', 'About what time will you be back?')),
      ],
    },
    'ask-wifi': {
      nudge: u('{Wi-Fi|ワイファイ}のことや、お{風呂|ふろ}のことなど、いかがですか？', 'waifai no koto ya, ofuro no koto nado, ikaga desu ka', 'The Wi-Fi, or the bath, for example?'),
      others: [
        other(['はい', 'はい、あります', 'あります'], u('はい、{何|なん}でございましょう？', 'hai, nan de gozaimashou', 'Yes, what is it?')),
        other(['{部屋|へや}が{寒|さむ}いです', '{部屋|へや}が{暑|あつ}いです', '{寒|さむ}いです', 'エアコンがわかりません', 'エアコンの{使|つか}い{方|かた}がわかりません'], u('{失礼|しつれい}いたしました。{係|かかり}の{者|もの}がすぐ{伺|うかが}います。', 'shitsurei itashimashita. kakari no mono ga sugu ukagaimasu', "I'm sorry. Someone will come right away.")),
        other(['タオルをください', 'タオルをもう{一枚|いちまい}ください', 'タオルをお{願|ねが}いします'], u('はい、すぐにお{持|も}ちします。', 'hai, sugu ni omochi shimasu', 'Yes, right away.')),
        other(['{大丈夫|だいじょうぶ}です', 'いいえ', 'ありません', 'ないです', '{特|とく}にないです'], u('かしこまりました。', 'kashikomarimashita', 'Certainly.'), 'good-night'),
      ],
    },
    'ask-breakfast': {
      nudge: u('{朝食|ちょうしょく}のことなど、いかがですか？', 'choushoku no koto nado, ikaga desu ka', 'About breakfast, for example?'),
      others: [
        other(['{大丈夫|だいじょうぶ}です', 'いいえ', 'ありません', 'ないです', '{特|とく}にないです', 'いえ、{大丈夫|だいじょうぶ}です'], u('では、{朝食|ちょうしょく}のお{時間|じかん}だけ。', 'dewa, choushoku no ojikan dake', 'Just the breakfast time, then.'), 'breakfast-time'),
        other(['{朝|あさ}ご{飯|はん}はどこですか', '{朝食|ちょうしょく}はどこですか'], u('{一階|いっかい}のお{食事処|しょくじどころ}でございます。', 'ikkai no oshokujidokoro de gozaimasu', 'It is in the dining room on the ground floor.'), 'breakfast-time'),
        other(['{朝|あさ}ご{飯|はん}はいりません', '{朝食|ちょうしょく}はいりません', '{朝食|ちょうしょく}は{大丈夫|だいじょうぶ}です'], u('かしこまりました。ご{朝食|ちょうしょく}はなしですね。', 'kashikomarimashita. gochoushoku wa nashi desu ne', 'Certainly. No breakfast, then.'), 'good-night'),
      ],
    },
  },
};

export default inn;
