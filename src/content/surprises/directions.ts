import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const place = (jp: string, romaji: string, en: string, a: string) => v(jp, romaji, en, { a: v('', '', a) });

const directions: Surprises = {
  also: {
    place: [
      place('{駅|えき}', 'eki', 'station', 'the station'),
      place('{病院|びょういん}', 'byouin', 'hospital', 'the hospital'),
      place('コンビニ', 'konbini', 'convenience store', 'a convenience store'),
      place('{薬局|やっきょく}', 'yakkyoku', 'pharmacy', 'a pharmacy'),
      place('{公園|こうえん}', 'kouen', 'park', 'the park'),
      place('ホテル', 'hoteru', 'hotel', 'the hotel'),
      place('カフェ', 'kafe', 'café', 'a café'),
      place('トイレ', 'toire', 'toilet', 'a toilet'),
      place('{交番|こうばん}', 'kouban', 'police box', 'the police box'),
    ],
  },
  words: [
    { about: ['{角|かど}'], line: u('{道|みち}と{道|みち}がぶつかる、{曲|ま}がるところです。', 'michi to michi ga butsukaru, magaru tokoro desu', 'It is where two roads meet, where you turn.') },
    { about: ['{信号|しんごう}'], line: u('{赤|あか}や{青|あお}になる、あのライトです。', 'aka ya ao ni naru, ano raito desu', 'It is that light that turns red and green.') },
    { about: ['{手前|てまえ}'], line: u('その{少|すこ}し{前|まえ}、という{意味|いみ}です。', 'sono sukoshi mae, to iu imi desu', 'It means a little before it.') },
    { about: ['{交番|こうばん}'], line: u('おまわりさんがいるところです。', 'omawarisan ga iru tokoro desu', 'It is where the police officers are.') },
    { about: ['まっすぐ'], line: u('{曲|ま}がらないで{行|い}く、という{意味|いみ}です。', 'magaranai de iku, to iu imi desu', 'It means going on without turning.') },
    { about: ['{隣|となり}'], line: u('すぐ{横|よこ}、という{意味|いみ}です。', 'sugu yoko, to iu imi desu', 'It means right beside it.') },
    { about: ['この{辺|へん}', '{辺|へん}'], line: u('ここの{近|ちか}く、という{意味|いみ}です。', 'koko no chikaku, to iu imi desu', 'It means near here.') },
  ],
  asks: [
    about(['いくら', 'なん{円|えん}'], u('バスは、{二百円|にひゃくえん}ぐらいですよ。', 'basu wa, nihyaku en gurai desu yo', 'The bus is about 200 yen.'), 'bus', 'check-bus'),
    about(['{遠|とお}い', '{近|ちか}い', 'どのくらい', 'なん{分|ぷん}'], u('{歩|ある}いて<walk>ぐらいですよ。', 'aruite <walk> gurai desu yo', "It's about <walk> on foot."), 'check', 'thank'),
    about(['なん{時|じ}'], u('えっと、{夕方|ゆうがた}までやっていると{思|おも}いますよ。', 'etto, yuugata made yatte iru to omoimasu yo', "Let's see, I think it is open until the evening."), 'check', 'thank', 'ask-walk'),
    about(['バス'], u('バスは、あの{信号|しんごう}のところから{出|で}ますよ。', 'basu wa, ano shingou no tokoro kara demasu yo', 'The buses go from those lights.'), 'check', 'thank', 'ask-walk'),
    about(['{地図|ちず}'], u('{地図|ちず}はないんですけど、{近|ちか}いので{大丈夫|だいじょうぶ}ですよ。', 'chizu wa nai ndesu kedo, chikai node daijoubu desu yo', "I don't have a map, but it's close. You'll be fine."), 'check', 'thank', 'ask-walk'),
    about(['タクシー'], u('タクシーなら、{駅|えき}の{前|まえ}にいますよ。', 'takushii nara, eki no mae ni imasu yo', 'You will find taxis in front of the station.')),
  ],
  turns: {
    ask: {
      nudge: u('どこかお{探|さが}しですか？', 'doko ka osagashi desu ka', 'Are you looking for somewhere?'),
      others: [
        other(['すみません', 'あの、すみません', '{今|いま}いいですか', 'ちょっといいですか'], u('はい、いいですよ。どうしましたか？', 'hai, ii desu yo. dou shimashita ka', 'Yes, of course. What is it?')),
        other(['{迷|まよ}いました', '{道|みち}に{迷|まよ}いました'], u('ああ、それは{大変|たいへん}ですね。どこに{行|い}きたいんですか？', 'aa, sore wa taihen desu ne. doko ni ikitai ndesu ka', 'Oh dear. Where do you want to go?')),
        other(['はい'], u('どこかお{探|さが}しですか？', 'doko ka osagashi desu ka', 'Are you looking for somewhere?')),
      ],
      refusal: { line: u('そうですか。{何|なに}かあったら、{聞|き}いてくださいね。', 'sou desu ka. nani ka attara, kiite kudasai ne', 'I see. Do ask if you need anything.') },
    },
    'ask-walk': {
      help: u('{歩|ある}いてどのくらいか、ですか？', 'aruite dono kurai ka, desu ka', 'How long it takes on foot?'),
      others: [other(['ありがとうございます', 'わかりました', 'ありがとうございました'], u('いえいえ。お{気|き}をつけて。', 'ieie. oki wo tsukete', 'Not at all. Take care.'), null)],
    },
    thank: {
      nudge: u('ほかに{何|なに}かありますか？', 'hoka ni nani ka arimasu ka', 'Is there anything else?'),
      others: [other(['{大丈夫|だいじょうぶ}です', 'ありません', 'いいえ', 'はい', 'わかりました'], u('じゃあ、お{気|き}をつけて。', 'jaa, oki wo tsukete', 'Take care, then.'), null)],
    },
    bus: {
      help: u('バス{停|てい}の{場所|ばしょ}、わかりますか？ お{教|おし}えしましょうか？', 'basutei no basho, wakarimasu ka? ooshie shimashou ka', 'Do you know where the bus stop is? Shall I tell you?'),
      others: [
        other(['{歩|ある}きます', '{歩|ある}いて{行|い}きます', '{歩|ある}きたいです', '{歩|ある}いて{行|い}けますか'], u('{歩|ある}くなら、{三十分|さんじゅっぷん}ぐらいです。この{道|みち}をまっすぐですよ。', 'aruku nara, sanjuppun gurai desu. kono michi wo massugu desu yo', "On foot it's about thirty minutes. Straight along this road."), 'thank'),
        other(['{何番|なんばん}のバスですか', 'どのバスですか', 'どのバスに{乗|の}りますか'], u('<bus>のバスです。', '<bus> no basu desu', 'It is bus <bus>.'), 'there'),
      ],
      refusal: { line: u('そうですか。{歩|ある}くなら、この{道|みち}をまっすぐですよ。', 'sou desu ka. aruku nara, kono michi wo massugu desu yo', "I see. If you're walking, it's straight along this road."), next: 'thank' },
    },
    'no-matter': {
      nudge: u('ごめんなさいね。', 'gomen nasai ne', 'Sorry about that.'),
      others: [other(['ほかの{人|ひと}に{聞|き}きます', '{地図|ちず}はありますか', 'どうすればいいですか', '{困|こま}りました'], u('そうですよね。', 'sou desu yo ne', 'Of course.'), 'try-box')],
    },
    tell: {
      nudge: u('まっすぐですか？ それとも、{曲|ま}がりますか？', 'massugu desu ka? soretomo, magarimasu ka', 'Is it straight on? Or do I turn?'),
      others: [
        other(['まっすぐです', 'この{道|みち}をまっすぐ{行|い}ってください', 'まっすぐ{行|い}ってください'], u('まっすぐですね。{右|みぎ}ですか、{左|ひだり}ですか？', 'massugu desu ne. migi desu ka, hidari desu ka', 'Straight on. Is it on the right, or the left?')),
        other(['<side>です', '<side>にあります'], u('まっすぐ{行|い}ってからですか？', 'massugu itte kara desu ka', 'After going straight on?')),
        other(['わかりません', 'すみません、わかりません', '{私|わたし}もわかりません', 'すみません、{知|し}りません', 'この{辺|へん}はよく{知|し}らないんです'], u('そうですか。ありがとうございます。ほかの{人|ひと}に{聞|き}いてみますね。', 'sou desu ka. arigatou gozaimasu. hoka no hito ni kiite mimasu ne', "I see. Thank you anyway. I'll ask someone else."), null),
        other(['あそこです', 'あちらです', 'あっちです', '{近|ちか}いです', 'すぐそこです'], u('あ、{近|ちか}いんですね。まっすぐですか？', 'a, chikai ndesu ne. massugu desu ka', "Oh, it's close. Straight on?")),
        other(['{一緒|いっしょ}に{行|い}きましょう', '{私|わたし}も{駅|えき}に{行|い}きます', '{一緒|いっしょ}に{行|い}きますか'], u('え、いいんですか？ ありがとうございます！', 'e, ii ndesu ka? arigatou gozaimasu', 'Oh, really? Thank you!'), 'told'),
      ],
    },
    welcome: { nudge: u('{本当|ほんとう}に{助|たす}かりました！', 'hontou ni tasukarimashita', 'You really helped me!') },
  },
};

export default directions;
