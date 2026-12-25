import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const symptom = (jp: string, romaji: string, en: string, part: string, med: [string, string, string]) =>
  v(jp, romaji, en, { part: v(jp, romaji, `your ${part}`), my: v(jp, romaji, `my ${part}`), med: v(...med) });
const PAINKILLER: [string, string, string] = ['{痛|いた}み{止|ど}め', 'itamidome', 'painkillers'];

const clinic: Surprises = {
  also: {
    symptom: [
      symptom('{背中|せなか}', 'senaka', 'a sore back', 'back', PAINKILLER),
      symptom('{足|あし}', 'ashi', 'a sore leg', 'leg', PAINKILLER),
      symptom('{肩|かた}', 'kata', 'a sore shoulder', 'shoulder', PAINKILLER),
      symptom('{首|くび}', 'kubi', 'a sore neck', 'neck', PAINKILLER),
      symptom('{歯|は}', 'ha', 'toothache', 'tooth', PAINKILLER),
      symptom('{目|め}', 'me', 'sore eyes', 'eyes', ['{目薬|めぐすり}', 'megusuri', 'eye drops']),
      symptom('{耳|みみ}', 'mimi', 'earache', 'ear', PAINKILLER),
      symptom('{胃|い}', 'i', 'a stomach ache', 'stomach', ['{胃薬|いぐすり}', 'igusuri', 'stomach medicine']),
    ],
    since: [
      v('{一昨日|おととい}', 'ototoi', 'since the day before yesterday'),
      v('{昨日|きのう}の{夜|よる}', 'kinou no yoru', 'since last night'),
      v('{二日前|ふつかまえ}', 'futsuka mae', 'for two days'),
      v('{二日|ふつか}', 'futsuka', 'for two days'),
      v('{三日|みっか}', 'mikka', 'for three days'),
      v('{三日前|みっかまえ}', 'mikka mae', 'for three days'),
      v('{四日前|よっかまえ}', 'yokka mae', 'for four days'),
      v('{一週間前|いっしゅうかんまえ}', 'isshuukan mae', 'for a week'),
      v('{月曜日|げつようび}', 'getsuyoubi', 'since Monday'),
      v('{今日|きょう}', 'kyou', 'since today'),
      v('{先月|せんげつ}', 'sengetsu', 'since last month'),
    ],
  },
  words: [
    { about: ['{熱|ねつ}'], line: u('{体|からだ}が{熱|あつ}くなることです。{三十八度|さんじゅうはちど}とか。', 'karada ga atsuku naru koto desu. sanjuuhachi do toka', 'It means your body gets hot. 38 degrees, say.') },
    { about: ['<symptom.med>'], line: u('<symptom>が{痛|いた}いときに{飲|の}む{薬|くすり}です。', '<symptom> ga itai toki ni nomu kusuri desu', 'It is a medicine for when <symptom.part> hurts.') },
    { about: ['<dose.when>'], line: u('{薬|くすり}を{飲|の}む{時間|じかん}のことです。「<dose.when>」に{飲|の}んでください。', 'kusuri wo nomu jikan no koto desu. "<dose.when>" ni nonde kudasai', 'It says when to take it: <dose.when>.') },
    { about: ['アレルギー'], line: u('{薬|くすり}を{飲|の}んで、{体|からだ}がかゆくなったりすることです。', 'kusuri wo nonde, karada ga kayuku nattari suru koto desu', 'It is when a medicine makes you itch, for example.') },
    { about: ['{眠|ねむ}く', '{眠|ねむ}い'], line: u('{寝|ね}たくなる、という{意味|いみ}です。', 'netaku naru, to iu imi desu', 'It means you want to sleep.') },
    { about: ['{運転|うんてん}'], line: u('{車|くるま}に{乗|の}って、{動|うご}かすことです。', 'kuruma ni notte, ugokasu koto desu', 'It means driving a car.') },
    { about: ['お{大事|だいじ}に'], line: u('{早|はや}くよくなってください、という{意味|いみ}です。', 'hayaku yoku natte kudasai, to iu imi desu', 'It means “get well soon”.') },
    { about: ['{気|き}になる'], line: u('ほかに{悪|わる}いところ、という{意味|いみ}です。', 'hoka ni warui tokoro, to iu imi desu', 'It means anywhere else that is bothering you.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('{千二百円|せんにひゃくえん}です。', 'sen nihyaku en desu', 'It is 1,200 yen.'), 'choose', 'confirm', 'answer-drive', 'thanks-other'),
    about(['{眠|ねむ}く'], u('いえ、{眠|ねむ}くなりませんよ。', 'ie, nemuku narimasen yo', "No, it won't make you sleepy."), 'choose', 'confirm', 'thanks-other'),
    about(['{子|こ}ども', '{子供|こども}'], u('こちらは、{大人|おとな}のお{薬|くすり}です。', 'kochira wa, otona no okusuri desu', 'This one is for adults.'), 'choose', 'confirm'),
    about(['お{酒|さけ}', 'ビール'], u('お{薬|くすり}の{間|あいだ}は、お{酒|さけ}は{飲|の}まないでくださいね。', 'okusuri no aida wa, osake wa nomanaide kudasai ne', "Please don't drink alcohol while you're taking it."), 'choose', 'confirm', 'thanks-other'),
    about(['トイレ', 'お{手洗|てあら}い'], u('お{手洗|てあら}いは、{奥|おく}の{右|みぎ}です。', 'otearai wa, oku no migi desu', 'The toilet is at the back, on the right.')),
    about(['{病院|びょういん}', 'お{医者|いしゃ}'], u('{病院|びょういん}は、<where>にございます。', 'byouin wa, <where> ni gozaimasu', 'There is a clinic: <where>.')),
    about(['{水|みず}', '{飲|の}み{方|かた}'], u('お{水|みず}と{一緒|いっしょ}に{飲|の}んでください。', 'omizu to issho ni nonde kudasai', 'Please take it with water.'), 'choose', 'confirm'),
  ],
  turns: {
    symptom: {
      nudge: u('どこか{痛|いた}いですか？ {熱|ねつ}はありますか？', 'doko ka itai desu ka? netsu wa arimasu ka', 'Does something hurt? Do you have a fever?'),
      takes: u('<said>ですか。それはつらいですね。', '<said> desu ka. sore wa tsurai desu ne', '<Said>? That must be hard.'),
      others: [
        other(['{熱|ねつ}があります', '{熱|ねつ}があるんです', '{熱|ねつ}です'], u('{熱|ねつ}ですか。それはつらいですね。どこか{痛|いた}いところはありますか？', 'netsu desu ka. sore wa tsurai desu ne. doko ka itai tokoro wa arimasu ka', 'A fever? That must be hard. Does anything hurt?')),
        other(['{咳|せき}が{出|で}ます', '{咳|せき}が{出|で}るんです', '{風邪|かぜ}です', '{風邪|かぜ}をひきました', '{風邪|かぜ}をひいたんです', '{鼻水|はなみず}が{出|で}ます'], u('{風邪|かぜ}かもしれませんね。どこか{痛|いた}いところはありますか？', 'kaze kamo shiremasen ne. doko ka itai tokoro wa arimasu ka', 'It may be a cold. Does anything hurt?')),
        other(['{気持|きも}ちが{悪|わる}いです', '{気分|きぶん}が{悪|わる}いです', '{具合|ぐあい}が{悪|わる}いです', '{調子|ちょうし}が{悪|わる}いです', '{体調|たいちょう}が{悪|わる}いです', '{痛|いた}いです', '{痛|いた}いんです', '{少|すこ}し{痛|いた}いです'], u('それはつらいですね。どこが{痛|いた}いですか？', 'sore wa tsurai desu ne. doko ga itai desu ka', 'That must be hard. Where does it hurt?')),
        other(['{薬|くすり}をください', '{薬|くすり}はありますか', '{薬|くすり}が{欲|ほ}しいんですが'], u('はい。どこが{痛|いた}いですか？', 'hai. doko ga itai desu ka', 'Yes. Where does it hurt?')),
      ],
    },
    'answer-since': {
      nudge: u('{昨日|きのう}からですか、もっと{前|まえ}からですか？', 'kinou kara desu ka, motto mae kara desu ka', 'Since yesterday, or longer?'),
      others: [
        other(['さっきです', 'さっきからです', 'さっき', '{今|いま}です'], u('さっきですね。', 'sakki desu ne', 'Just now, then.'), '<afterSince>'),
        other(['ずっと{前|まえ}からです', 'ずっとです', '{長|なが}い{間|あいだ}です'], u('{長|なが}いですね。よくならなければ、{病院|びょういん}にも{行|い}ってくださいね。', 'nagai desu ne. yoku naranakereba, byouin ni mo itte kudasai ne', "That's a long time. If it doesn't get better, do see a doctor too."), '<afterSince>'),
      ],
    },
    'answer-else': {
      others: [
        other(['はい、{頭|あたま}も{痛|いた}いです', '{頭|あたま}も{痛|いた}いです', 'お{腹|なか}も{痛|いた}いです', '{喉|のど}も{痛|いた}いです', '{咳|せき}も{出|で}ます', 'はい、{咳|せき}も{出|で}ます', '{気持|きも}ちが{悪|わる}いです', '{疲|つか}れています'], u('わかりました。それも{効|き}くお{薬|くすり}にしましょう。', 'wakarimashita. sore mo kiku okusuri ni shimashou', "I see. We'll choose one that helps with that too."), 'fever'),
        other(['はい、あります', 'はい', 'あります'], u('どこが{気|き}になりますか？', 'doko ga ki ni narimasu ka', 'What is bothering you?')),
        other(['{熱|ねつ}があります', '{熱|ねつ}もあります'], u('{熱|ねつ}もあるんですね。{熱|ねつ}にも{効|き}くお{薬|くすり}にしましょう。', 'netsu mo aru ndesu ne. netsu ni mo kiku okusuri ni shimashou', "A fever too. We'll choose one that helps with that."), 'medicine'),
      ],
    },
    'answer-fever': {
      others: [
        other(['はい、あります', 'はい', 'あります', '{熱|ねつ}があります', '{少|すこ}しあります', 'はい、{少|すこ}しあります', '{三十八度|さんじゅうはちど}です', '{三十七度|さんじゅうななど}です'], u('{熱|ねつ}もあるんですね。{高|たか}くなったら、{病院|びょういん}に{行|い}ってくださいね。', 'netsu mo aru ndesu ne. takaku nattara, byouin ni itte kudasai ne', 'A fever too. If it goes up, do see a doctor.'), 'medicine'),
        other(['{測|はか}っていません', '{測|はか}ってないです', 'わかりません', 'わからないです', 'たぶん'], u('では、{後|あと}で{測|はか}ってみてくださいね。', 'dewa, ato de hakatte mite kudasai ne', 'Do take your temperature later, then.'), 'medicine'),
      ],
    },
    choose: {
      others: [
        other(['ほかの{薬|くすり}はありますか', 'ほかのはありますか', 'もう{少|すこ}し{安|やす}いのはありますか', 'もっと{安|やす}いのはありますか'], u('ほかにもございますが、こちらが{一番|いちばん}{効|き}きますよ。いかがですか？', 'hoka ni mo gozaimasu ga, kochira ga ichiban kikimasu yo. ikaga desu ka', 'There are others, but this one works best. How about it?')),
        other(['はい', 'いいですね', 'それで{大丈夫|だいじょうぶ}です'], u('では、こちらをお{出|だ}ししますね。', 'dewa, kochira wo odashi shimasu ne', "I'll give you this one, then."), 'dose'),
      ],
      refusal: { line: u('かしこまりました。{無理|むり}しないで、お{大事|だいじ}に。', 'kashikomarimashita. muri shinaide, odaiji ni', 'Certainly. Take it easy, and get well soon.'), next: null },
    },
    'answer-other': {
      others: [
        other(['はい、{飲|の}んでいます', 'はい、{飲|の}んでます', '{飲|の}んでいます', 'はい', '{飲|の}んでます'], u('わかりました。{一緒|いっしょ}に{飲|の}んでも{大丈夫|だいじょうぶ}なお{薬|くすり}にしますね。', 'wakarimashita. issho ni nonde mo daijoubu na okusuri ni shimasu ne', "I see. I'll choose one that is safe to take with it."), 'allergy'),
        other(['ビタミンを{飲|の}んでいます', 'ビタミンです', '{花粉症|かふんしょう}の{薬|くすり}を{飲|の}んでいます', '{頭痛薬|ずつうやく}を{飲|の}んでいます', 'ピルを{飲|の}んでいます'], u('{教|おし}えてくださって、ありがとうございます。それなら{大丈夫|だいじょうぶ}です。', 'oshiete kudasatte, arigatou gozaimasu. sore nara daijoubu desu', 'Thank you for telling me. That should be fine.'), 'allergy'),
      ],
    },
    'answer-allergy': {
      others: [
        other(['はい、あります', 'はい', 'あります', '{少|すこ}しあります'], u('{何|なん}のお{薬|くすり}ですか？', 'nan no okusuri desu ka', 'Which medicine?')),
        other(['ペニシリンです', 'アスピリンです', 'アスピリンアレルギーがあります', 'ペニシリンアレルギーがあります', 'アスピリンがだめです'], u('わかりました。それが{入|はい}っていないお{薬|くすり}にしますね。', 'wakarimashita. sore ga haitte inai okusuri ni shimasu ne', "I see. I'll choose one without it."), 'medicine'),
        other(['{花粉症|かふんしょう}です', '{卵|たまご}アレルギーがあります', '{食|た}べ{物|もの}のアレルギーがあります'], u('わかりました。お{薬|くすり}は{大丈夫|だいじょうぶ}ですね。', 'wakarimashita. okusuri wa daijoubu desu ne', 'I see. Medicines are fine, then.'), 'medicine'),
      ],
    },
    'answer-drive': {
      others: [
        other(['はい', '{車|くるま}で{来|き}ました', '{運転|うんてん}します', '{自転車|じてんしゃ}に{乗|の}ります', '{明日|あした}{運転|うんてん}します'], u('そうですか。', 'sou desu ka', 'I see.'), 'not-sleepy'),
        other(['{電車|でんしゃ}です', '{電車|でんしゃ}で{帰|かえ}ります', 'バスです', '{歩|ある}きます', '{車|くるま}はありません', '{免許|めんきょ}がないです'], u('でしたら、{安心|あんしん}です。', 'deshitara, anshin desu', 'No problem, then.'), 'dose'),
      ],
    },
    'thanks-other': {
      help: u('こちらでよろしいですか？', 'kochira de yoroshii desu ka', 'Is this one all right?'),
      others: [other(['はい', '{大丈夫|だいじょうぶ}です', 'いいですね', 'わかりました'], u('では、こちらで。', 'dewa, kochira de', 'This one, then.'), 'dose')],
    },
    'where-doctor': {
      help: u('{病院|びょういん}の{場所|ばしょ}をお{教|おし}えしましょうか？', 'byouin no basho wo ooshie shimashou ka', 'Shall I tell you where to find one?'),
      others: [
        other(['{薬|くすり}だけでいいです', '{薬|くすり}だけお{願|ねが}いします', '{薬|くすり}をください'], u('{申|もう}し{訳|わけ}ございませんが、{先|さき}にお{医者|いしゃ}さんに{診|み}てもらってくださいね。', 'moushiwake gozaimasen ga, saki ni oishasan ni mite moratte kudasai ne', "I'm sorry, but please see a doctor first.")),
        other(['はい', 'わかりました', 'はい、わかりました', '{行|い}きます', 'そうします'], u('それがいいですね。', 'sore ga ii desu ne', "That's best."), 'doctor-place'),
        other(['{怖|こわ}いです', '{大丈夫|だいじょうぶ}ですか', '{悪|わる}い{病気|びょうき}ですか', '{心配|しんぱい}です'], u('{念|ねん}のためですから、{心配|しんぱい}しないでくださいね。', 'nen no tame desu kara, shinpai shinaide kudasai ne', "It's just to be safe, so please don't worry.")),
      ],
      refusal: { line: u('そうですか。でも、{念|ねん}のため、{場所|ばしょ}だけお{伝|つた}えしますね。', 'sou desu ka. demo, nen no tame, basho dake otsutae shimasu ne', "I see. I'll tell you where it is all the same, to be safe."), next: 'doctor-place' },
    },
    confirm: {
      others: [
        other(['はい', 'わかりました', 'はい、わかりました', '{大丈夫|だいじょうぶ}です'], u('{一日|いちにち}<dose>、<dose.when>です。{大丈夫|だいじょうぶ}ですか？', 'ichinichi <dose>, <dose.when> desu. daijoubu desu ka', '<Dose> a day, <dose.when>. Is that clear?')),
        other(['{何日|なんにち}{飲|の}みますか', '{何日|なんにち}ですか', 'いつまで{飲|の}みますか'], u('{三日|みっか}、{飲|の}んでください。', 'mikka, nonde kudasai', 'Take it for three days.')),
        other(['{何錠|なんじょう}ですか', '{一回|いっかい}に{何錠|なんじょう}ですか', 'いくつ{飲|の}みますか'], u('{一回|いっかい}に、{二錠|にじょう}です。', 'ikkai ni, nijou desu', 'Two tablets each time.')),
      ],
    },
  },
};

export default clinic;
