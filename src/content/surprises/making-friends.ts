import type { Surprises } from '../../core/types.js';
import { about, clock, other, u, v, weekdays } from '../helpers.js';

const hobby = (jp: string, romaji: string, en: string, doing: [string, string, string], go: [string, string, string], casual: [string, string]) =>
  v(jp, romaji, en, { doing: v(...doing), go: v(...go), casual: v(casual[0], casual[1], go[2]) });

const friends: Surprises = {
  name: 'me',
  also: {
    hobby: [
      hobby('{旅行|りょこう}', 'ryokou', 'travel', ['{旅行|りょこう}するの', 'ryokou suru no', 'travelling'], ['{旅行|りょこう}に{行|い}き', 'ryokou ni iki', 'go on a trip'], ['{旅行|りょこう}に{行|い}か', 'ryokou ni ika']),
      hobby('{料理|りょうり}', 'ryouri', 'cooking', ['{料理|りょうり}するの', 'ryouri suru no', 'cooking'], ['ご{飯|はん}を{食|た}べに{行|い}き', 'gohan wo tabe ni iki', 'go out to eat'], ['ご{飯|はん}を{食|た}べに{行|い}か', 'gohan wo tabe ni ika']),
      hobby('サッカー', 'sakkaa', 'football', ['サッカーをするの', 'sakkaa wo suru no', 'playing football'], ['サッカーを{見|み}に{行|い}き', 'sakkaa wo mi ni iki', 'see a football match'], ['サッカーを{見|み}に{行|い}か', 'sakkaa wo mi ni ika']),
      hobby('ゲーム', 'geemu', 'games', ['ゲームをするの', 'geemu wo suru no', 'playing games'], ['ゲームセンターに{行|い}き', 'geemu sentaa ni iki', 'go to an arcade'], ['ゲームセンターに{行|い}か', 'geemu sentaa ni ika']),
      hobby('{本|ほん}', 'hon', 'books', ['{本|ほん}を{読|よ}むの', 'hon wo yomu no', 'reading'], ['{本屋|ほんや}に{行|い}き', 'honya ni iki', 'go to a bookshop'], ['{本屋|ほんや}に{行|い}か', 'honya ni ika']),
      hobby('アニメ', 'anime', 'anime', ['アニメを{見|み}るの', 'anime wo miru no', 'watching anime'], ['{映画館|えいがかん}に{行|い}き', 'eigakan ni iki', 'go to the cinema'], ['{映画館|えいがかん}に{行|い}か', 'eigakan ni ika']),
      hobby('ヨガ', 'yoga', 'yoga', ['ヨガをするの', 'yoga wo suru no', 'doing yoga'], ['ヨガに{行|い}き', 'yoga ni iki', 'go to yoga'], ['ヨガに{行|い}か', 'yoga ni ika']),
    ],
    from: [v('アメリカ', 'amerika', 'the US'), v('アイルランド', 'airurando', 'Ireland'), v('{南|みなみ}アフリカ', 'minami afurika', 'South Africa'), v('シンガポール', 'shingapooru', 'Singapore'), v('フランス', 'furansu', 'France'), v('ドイツ', 'doitsu', 'Germany'), v('{中国|ちゅうごく}', 'chuugoku', 'China'), v('{韓国|かんこく}', 'kankoku', 'Korea'), v('インド', 'indo', 'India'), v('{日本|にほん}', 'nihon', 'Japan')],
    day: weekdays,
    later: weekdays,
    time: clock,
  },
  words: [
    { about: ['{趣味|しゅみ}'], line: u('{休|やす}みの{日|ひ}にする、{好|す}きなことです。', 'yasumi no hi ni suru, suki na koto desu', "It's something you like doing on your days off.") },
    { about: ['ご{出身|しゅっしん}', '{出身|しゅっしん}'], line: u('{生|う}まれた{国|くに}や{町|まち}のことです。', 'umareta kuni ya machi no koto desu', 'It means the country or town you were born in.') },
    { about: ['タメ{口|ぐち}'], line: u('「です」とか「ます」を{使|つか}わない{話|はな}し{方|かた}だよ。', '"desu" toka "masu" wo tsukawanai hanashikata da yo', "It's talking without “desu” and “masu”.") },
    { about: ['{改札|かいさつ}'], line: u('{駅|えき}で、{切符|きっぷ}を{入|い}れるところです。', 'eki de, kippu wo ireru tokoro desu', "It's where you put your ticket in at the station.") },
    { about: ['{交換|こうかん}'], line: u('お{互|たが}いに{教|おし}える、という{意味|いみ}です。', 'otagai ni oshieru, to iu imi desu', 'It means we tell each other.') },
    { about: ['{連絡|れんらく}'], line: u('メッセージを{送|おく}ることです。', 'messeeji wo okuru koto desu', 'It means sending a message.') },
    { about: ['LINE', 'ライン'], line: u('メッセージを{送|おく}るアプリです。', 'messeeji wo okuru apuri desu', "It's an app for sending messages.") },
  ],
  asks: [
    about(['ゆきさんは', 'ゆきさんの'], u('{私|わたし}は、{日本|にほん}の{京都|きょうと}です。', 'watashi wa, nihon no kyouto desu', "I'm from Kyoto, in Japan."), 'say-from'),
    about(['ゆきさんは', 'ゆきさんの'], u('{私|わたし}は、{映画|えいが}とか{音楽|おんがく}とか。', 'watashi wa, eiga toka ongaku toka', 'Me? Films, music, that kind of thing.'), 'answer-hobby', 'invite'),
    about(['お{仕事|しごと}', '{仕事|しごと}'], u('{私|わたし}は{学校|がっこう}で{働|はたら}いています。', 'watashi wa gakkou de hataraite imasu', 'I work at a school.')),
    about(['なん{時|じ}', 'どこで{会|あ}', 'どこに{行|い}'], u('<time>に、<spot>がいいかなと{思|おも}います。', '<time> ni, <spot> ga ii ka na to omoimasu', "I'm thinking <time>, at <spot>."), 'day', 'check-meet'),
    about(['{名前|なまえ}'], u('ゆきです。', 'yuki desu', "I'm Yuki."), 'name', 'say-from', 'answer-hobby'),
    about(['ゆきさんは'], u('はい、{大丈夫|だいじょうぶ}ですよ。', 'hai, daijoubu desu yo', "Yes, I'm free."), 'day'),
  ],
  turns: {
    name: {
      nudge: u('{何|なん}て{呼|よ}べばいいですか？', 'nan te yobeba ii desu ka', 'What should I call you?'),
      others: [other(['はじめまして', 'よろしくお{願|ねが}いします', 'はじめまして、よろしくお{願|ねが}いします'], u('よろしくお{願|ねが}いします。お{名前|なまえ}は？', 'yoroshiku onegaishimasu. onamae wa', 'Nice to meet you. And your name?'))],
    },
    'say-from': {
      nudge: u('どこの{国|くに}ですか？', 'doko no kuni desu ka', 'Which country?'),
      takes: u('<said>ですか。いいですね。', '<said> desu ka. ii desu ne', '<Said>? How nice.'),
      others: [
        other(['{当|あ}ててください', '{秘密|ひみつ}です'], u('えー、カナダ？ それともイギリス？', 'ee, kanada? soretomo igirisu', 'Ooh. Canada? Or the UK?')),
        other(['{日本|にほん}に{住|す}んでいます', '{東京|とうきょう}に{住|す}んでいます', '{今|いま}は{東京|とうきょう}です'], u('そうなんですね。お{国|くに}はどちらですか？', 'sou nan desu ne. okuni wa dochira desu ka', 'I see. And which country are you from?')),
      ],
    },
    'answer-hobby': {
      nudge: u('{映画|えいが}とか{音楽|おんがく}とか、{何|なに}が{好|す}きですか？', 'eiga toka ongaku toka, nani ga suki desu ka', 'Films, music… what do you like?'),
      others: [
        other(['{特|とく}にないです', '{特|とく}にありません', '{趣味|しゅみ}はないです', 'あまりないです', 'ないです'], u('そうなんですね。{映画|えいが}は{見|み}ますか？', 'sou nan desu ne. eiga wa mimasu ka', 'I see. Do you watch films?')),
        other(['いろいろ{好|す}きです', 'いろいろあります', 'たくさんあります'], u('いいですね。{一番|いちばん}{好|す}きなのは{何|なん}ですか？', 'ii desu ne. ichiban suki na no wa nan desu ka', 'Nice. What do you like best?')),
        other(['はい、{映画|えいが}を{見|み}ます', '{時々|ときどき}{見|み}ます'], u('あ、いいですね。', 'a, ii desu ne', 'Oh, nice.'), 'me-too'),
      ],
    },
    invite: {
      help: u('じゃあ、{今度|こんど}{一緒|いっしょ}に{行|い}きませんか？', 'jaa, kondo issho ni ikimasen ka', 'Shall we go together sometime, then?'),
      others: [
        other(['いいですね', '{本当|ほんとう}ですか', 'そうですか', 'うれしいです', 'よかったです', '{同|おな}じですね'], u('ね！ {話|はなし}が{合|あ}いそうです。{一緒|いっしょ}に{行|い}きたいですね。', 'ne! hanashi ga aisou desu. issho ni ikitai desu ne', 'I know! We should go together.')),
      ],
      refusal: { line: u('あ、{大丈夫|だいじょうぶ}ですよ。また{今度|こんど}！', 'a, daijoubu desu yo. mata kondo', "Oh, that's fine. Another time!"), next: null },
    },
    day: {
      others: [
        other(['はい', 'いいですよ', 'いいですね、お{願|ねが}いします'], u('よかった！', 'yokatta', 'Great!'), 'meet'),
        other(['<day>はだめです', '<day>はだめなんです', '<day>は{仕事|しごと}です', '<day>は{忙|いそが}しいです', '<day>はちょっと', 'その{日|ひ}はちょっと', 'すみません、<day>はちょっと', 'ちょっと{難|むずか}しいです'], u('そうですか。じゃあ、<later>はどうですか？', 'sou desu ka. jaa, <later> wa dou desu ka', 'I see. How about <later>, then?')),
        other(['<later>はどうですか', '<later>がいいです', '<later>はいいですか', '<later>なら{大丈夫|だいじょうぶ}です', '<later>、{大丈夫|だいじょうぶ}です'], u('<later>ですね。いいですよ！', '<later> desu ne. ii desu yo', '<Later>? Sure!'), 'meet'),
        other(['いつでもいいです', 'いつでも{大丈夫|だいじょうぶ}です'], u('じゃあ、<day>にしましょう。', 'jaa, <day> ni shimashou', "Let's say <day>, then."), 'meet'),
      ],
      refusal: { line: u('そうですか。じゃあ、<later>はどうですか？', 'sou desu ka. jaa, <later> wa dou desu ka', 'I see. How about <later>, then?') },
    },
    'check-meet': {
      otherwise: u('<said>はちょっと…。<time>に<spot>でもいいですか？', '<said> wa chotto. <time> ni <spot> demo ii desu ka', "<Said> is a bit… Would <time>, at <spot>, be OK?"),
      others: [
        other(['はい', 'いいですね', 'はい、{大丈夫|だいじょうぶ}です', '{大丈夫|だいじょうぶ}です', 'わかりました', 'いいですよ'], u('よかった！ <time>に、<spot>ですよ。{大丈夫|だいじょうぶ}ですか？', 'yokatta! <time> ni, <spot> desu yo. daijoubu desu ka', 'Great! <Time>, at <spot>. OK?')),
        other(['もう{少|すこ}し{遅|おそ}い{時間|じかん}でもいいですか', 'もう{少|すこ}し{早|はや}い{時間|じかん}でもいいですか', 'その{時間|じかん}はちょっと'], u('うーん、この{日|ひ}は<time>が{一番|いちばん}いいんです。<time>に、<spot>で{大丈夫|だいじょうぶ}ですか？', 'uun, kono hi wa <time> ga ichiban ii ndesu. <time> ni, <spot> de daijoubu desu ka', 'Hmm, <time> is best for me that day. <Time>, at <spot>, OK?')),
      ],
    },
    'casual-like': {
      others: [
        other(['ううん', 'あんまり', 'あまり{好|す}きじゃない', 'そんなに', 'ううん、あんまり', 'いや、そんなに'], u('そっか！ でも、{一回|いっかい}{行|い}ってみない？ {楽|たの}しいよ。', 'sokka! demo, ikkai itte minai? tanoshii yo', "I see! But why not try it once? It's fun."), 'casual-invite'),
        other(['いいよ', 'タメ{口|ぐち}でいいよ', 'うん、いいよ', 'はい、いいです'], u('ありがとう！ で、<hobby>は{好|す}き？', 'arigatou! de, <hobby> wa suki', 'Thanks! So, do you like <hobby>?')),
        other(['まあまあ', 'まあまあ{好|す}き', '{普通|ふつう}'], u('まあまあか。', 'maamaa ka', "So-so, huh?"), 'casual-invite'),
      ],
    },
    'casual-yes': {
      others: [
        other(['うん', 'いいよ', 'はい'], u('{決|き}まりね！', 'kimari ne', "It's a deal!"), 'casual-time'),
        other(['<day>はちょっと', 'ごめん、<day>はちょっと', '<day>は{無理|むり}', 'ごめん、<day>は{無理|むり}', '{忙|いそが}しい', 'ごめん、{忙|いそが}しい'], u('そっか。じゃあ、<later>は？', 'sokka. jaa, <later> wa', 'I see. How about <later>, then?')),
        other(['<later>はどう', '<later>がいい', '<later>なら{大丈夫|だいじょうぶ}', '<later>ならいいよ'], u('<later>ね。いいよ！', '<later> ne. ii yo', '<Later>? Sure!'), 'casual-time'),
      ],
      refusal: { line: u('そっか。じゃあ、またね！', 'sokka. jaa, mata ne', 'I see. Another time, then!'), next: null },
    },
    'casual-when': {
      nudge: u('お{昼|ひる}ぐらい？ それとも{夜|よる}？', 'ohiru gurai? soretomo yoru', 'Around midday? Or in the evening?'),
      others: [
        other(['{何時|なんじ}でもいい', '{何時|なんじ}でもいいよ', 'いつでもいい', 'いつでもいいよ'], u('じゃあ、<time>にしよっか。', 'jaa, <time> ni shiyokka', "Let's say <time>, then."), 'casual-bye'),
        other(['お{昼|ひる}', 'お{昼|ひる}がいい', '{夜|よる}', '{夜|よる}がいい', '{午後|ごご}がいい', '{朝|あさ}がいい'], u('いいね。{何時|なんじ}にする？', 'ii ne. nanji ni suru', 'Nice. What time shall we say?')),
      ],
    },
    'other-day': {
      nudge: u('ほかの{日|ひ}なら、{大丈夫|だいじょうぶ}なんですけど…。', 'hoka no hi nara, daijoubu nan desu kedo', 'Another day would be fine, though…'),
      others: [
        other(['そうですか', '{残念|ざんねん}です', '{大丈夫|だいじょうぶ}です', 'わかりました'], u('すみません。ほかの{日|ひ}はどうですか？', 'sumimasen. hoka no hi wa dou desu ka', 'Sorry. How about another day?')),
        other(['いつがいいですか', 'いつなら{大丈夫|だいじょうぶ}ですか', 'いつが{大丈夫|だいじょうぶ}ですか'], u('<later>なら{空|あ}いています。', '<later> nara aite imasu', "I'm free on <later>."), 'meet'),
      ],
      refusal: { line: u('そうですか。じゃあ、またメッセージしますね。', 'sou desu ka. jaa, mata messeeji shimasu ne', "I see. I'll message you, then."), next: null },
    },
    'line-yes': {
      others: [
        other(['はい', 'いいですよ', 'はい、いいですよ', 'はい、やっています', 'やってます'], u('やった！', 'yatta', 'Yay!'), 'line-send'),
        other(['やってないです', 'やっていません', '{持|も}ってないです', 'いいえ', 'ありません', 'LINEは{使|つか}いません'], u('そうですか。', 'sou desu ka', 'I see.'), 'line-none'),
        other(['インスタはありますか', 'インスタグラムはありますか', 'インスタでもいいですか', 'インスタでもいいです', 'メールでもいいですか'], u('はい、もちろん！', 'hai, mochiron', 'Yes, of course!'), 'line-later'),
      ],
      refusal: { line: u('あ、{全然|ぜんぜん}{大丈夫|だいじょうぶ}ですよ。また{会|あ}いましょうね。', 'a, zenzen daijoubu desu yo. mata aimashou ne', "Oh, that's absolutely fine. See you again."), next: 'line-invite' },
    },
    'line-later': {
      nudge: u('{今日|きょう}の{夜|よる}でも、{大丈夫|だいじょうぶ}ですか？', 'kyou no yoru demo, daijoubu desu ka', 'Is tonight all right?'),
      others: [other(['はい', 'わかりました', 'はい、わかりました', 'ありがとうございます', 'いいですよ', '{大丈夫|だいじょうぶ}です', 'はい、{大丈夫|だいじょうぶ}です'], u('はい、{送|おく}りますね。', 'hai, okurimasu ne', "Right, I'll send you something."), 'line-invite')],
    },
  },
};

export default friends;
