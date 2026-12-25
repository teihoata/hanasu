import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const visit = (jp: string, romaji: string, count: string) => v(jp, romaji, `${count} time`, { my: v(jp, romaji, `my ${count} time`) });

const sights: Surprises = {
  also: {
    country: [
      v('アメリカ', 'amerika', 'America'),
      v('アイルランド', 'airurando', 'Ireland'),
      v('フランス', 'furansu', 'France'),
      v('ドイツ', 'doitsu', 'Germany'),
      v('{南|みなみ}アフリカ', 'minami afurika', 'South Africa'),
      v('シンガポール', 'shingapooru', 'Singapore'),
    ],
    visit: [visit('{四回目|よんかいめ}', 'yonkaime', 'fourth'), visit('{五回目|ごかいめ}', 'gokaime', 'fifth')],
  },
  words: [
    { about: ['{時期|じき}'], line: u('{季節|きせつ}とか、タイミングのことです。', 'kisetsu toka, taimingu no koto desu', 'It means the season, or the timing.') },
    { about: ['{撮影禁止|さつえいきんし}', '{撮影|さつえい}'], line: u('{写真|しゃしん}を{撮|と}ってはいけない、という{意味|いみ}です。', 'shashin wo totte wa ikenai, to iu imi desu', "It means you mustn't take photos.") },
    { about: ['おすすめ'], line: u('とてもいいですよ、という{意味|いみ}です。', 'totemo ii desu yo, to iu imi desu', 'It means that I think it is very good.') },
    { about: ['お{上手|じょうず}', '{上手|じょうず}'], line: u('とてもいい、という{意味|いみ}ですよ。', 'totemo ii, to iu imi desu yo', 'It means very good.') },
    { about: ['{入口|いりぐち}'], line: u('{中|なか}に{入|はい}るところです。', 'naka ni hairu tokoro desu', 'It is the place where you go in.') },
    { about: ['{脱|ぬ}いで'], line: u('{靴|くつ}を{取|と}る、ということです。', 'kutsu wo toru, to iu koto desu', 'It means taking your shoes off.') },
  ],
  asks: [
    about(['いくら'], u('{五百円|ごひゃくえん}ですよ。', 'gohyakuen desu yo', 'It is 500 yen.')),
    about(['トイレ'], u('トイレは、{入口|いりぐち}の{横|よこ}にありますよ。', 'toire wa, iriguchi no yoko ni arimasu yo', 'The toilets are beside the entrance.')),
    about(['なん{時|じ}'], u('ここは<closing>までですよ。', 'koko wa <closing> made desu yo', 'It is open until <closing>.')),
    about(['{遠|とお}い', 'どのくらい'], u('{歩|ある}いて{十分|じゅっぷん}くらいですよ。', 'aruite juppun kurai desu yo', 'It is about ten minutes on foot.')),
  ],
  turns: {
    agree: { others: [other(['はい', 'そうですね', 'はい、そうですね', 'ええ'], u('ね、きれいですよね。', 'ne, kirei desu yo ne', "It's lovely, isn't it?"), 'best-season')] },
    'ask-photo': { help: u('お{写真|しゃしん}、{撮|と}りましょうか？', 'oshashin, torimashou ka', 'Shall I take a photo for you?') },
    'thank-photo': { others: [other(['もう{一枚|いちまい}お{願|ねが}いします', 'もう{一枚|いちまい}いいですか'], u('もちろん。', 'mochiron', 'Of course.'), 'cheese')] },
    'say-from': { nudge: u('アメリカですか、ヨーロッパですか？', 'amerika desu ka, yooroppa desu ka', 'Is it America, or Europe?') },
    sure: { refusal: { line: u('あ、わかりました。すみません。', 'a, wakarimashita. sumimasen', "Oh, that's all right. Sorry to bother you."), next: null } },
    'may-enter': {
      help: u('{中|なか}に{入|はい}ってみましょうか？', 'naka ni haitte mimashou ka', 'Shall we go in?'),
      others: [other(['ありがとうございます', 'わかりました', 'はい、わかりました'], u('いえいえ。', 'ieie', 'Not at all.'), 'shoes-off')],
    },
  },
};

export default sights;
