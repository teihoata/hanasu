import type { Surprises } from '../../core/types.js';
import { about, other, u, v } from '../helpers.js';

const home = (jp: string, romaji: string, who: string) => v(jp, romaji, `with your ${who}`, { say: v(`${jp}と{一緒|いっしょ}です`, `${romaji} to issho desu`, `I'm with my ${who}`) });

const neighbour: Surprises = {
  name: 'me',
  also: {
    where: [v('{二階|にかい}', 'nikai', 'on the second floor'), v('{三階|さんがい}', 'sangai', 'on the third floor'), v('{前|まえ}の{家|いえ}', 'mae no ie', 'into the house opposite')],
    home: [home('{夫|おっと}', 'otto', 'husband'), home('{妻|つま}', 'tsuma', 'wife'), home('{彼女|かのじょ}', 'kanojo', 'girlfriend'), home('{彼氏|かれし}', 'kareshi', 'boyfriend'), home('{犬|いぬ}', 'inu', 'dog')],
  },
  words: [
    { about: ['{燃|も}えるゴミ', '{燃|も}える'], line: u('{紙|かみ}や、{食|た}べ{物|もの}のゴミのことです。', 'kami ya, tabemono no gomi no koto desu', 'It means paper and food waste.') },
    { about: ['ネット'], line: u('ゴミの{上|うえ}にかけるものです。{鳥|とり}が{来|く}るんですよ。', 'gomi no ue ni kakeru mono desu. tori ga kuru ndesu yo', 'It goes over the rubbish. Birds come, you see.') },
    { about: ['{親戚|しんせき}'], line: u('おじさんやおばさんのことです。', 'ojisan ya obasan no koto desu', 'It means uncles, aunts and so on.') },
    { about: ['どちら{様|さま}', 'どなた'], line: u('お{名前|なまえ}は、という{意味|いみ}です。', 'onamae wa, to iu imi desu', 'It means: what is your name?') },
    { about: ['{段|だん}ボール'], line: u('{引|ひ}っ{越|こ}しの{時|とき}に{使|つか}う、{紙|かみ}の{箱|はこ}です。', 'hikkoshi no toki ni tsukau, kami no hako desu', 'It means the paper boxes you use when you move house.') },
    { about: ['お{出|で}かけ'], line: u('{家|いえ}を{出|で}て、どこかに{行|い}くことです。', 'ie wo dete, dokoka ni iku koto desu', 'It means leaving the house to go somewhere.') },
  ],
  asks: [
    about(['スーパー', 'コンビニ'], u('スーパーもコンビニも、{駅|えき}の{前|まえ}にありますよ。', 'suupaa mo konbini mo, eki no mae ni arimasu yo', 'There is a supermarket and a convenience store in front of the station.')),
    about(['なん{時|じ}'], u('ゴミは、{朝|あさ}{八時|はちじ}までです。', 'gomi wa, asa hachiji made desu', 'Rubbish goes out by eight in the morning.')),
    about(['どこ'], u('ゴミを{出|だ}す{場所|ばしょ}は、<spot>です。', 'gomi wo dasu basho wa, <spot> desu', 'The place for rubbish is <spot>.')),
  ],
  turns: {
    introduce: {
      missing: {
        me: u('お{名前|なまえ}は？', 'onamae wa', 'And your name?'),
      },
    },
    'ask-rubbish': {
      nudge: u('ゴミの{日|ひ}は、もう{聞|き}きましたか？', 'gomi no hi wa, mou kikimashita ka', 'Has anyone told you the rubbish days?'),
      others: [other(['ありがとうございます', 'はい、ありがとうございます', '{大丈夫|だいじょうぶ}です', 'いえ、{大丈夫|だいじょうぶ}です', '{今|いま}は{大丈夫|だいじょうぶ}です', 'ありません', 'いいえ'], u('いつでもどうぞ。', 'itsudemo douzo', 'Any time.'), 'who-with')],
    },
    'ask-spot': { others: [other(['はい', 'はい、わかります', 'わかります', 'はい、{大丈夫|だいじょうぶ}です'], u('よかったです。', 'yokatta desu', "That's good."), 'who-with')] },
    'just-there': {
      others: [other(['はい、{仕事|しごと}です', '{仕事|しごと}に{行|い}きます', 'はい、{買|か}い{物|もの}です', '{買|か}い{物|もの}に{行|い}きます', '{駅|えき}まで{行|い}きます'], u('そうですか。', 'sou desu ka', 'I see.'), 'rain-coming')],
    },
    'sorry-noise': {
      others: [other(['{私|わたし}じゃないです', '{私|わたし}じゃないと{思|おも}います', '{昨日|きのう}はいませんでした'], u('あ、そうでしたか。{失礼|しつれい}しました。', 'a, sou deshita ka. shitsurei shimashita', 'Oh, was it not you? I do apologise.'), null)],
    },
    'accept-fruit': { refusal: { line: u('そうですか。じゃあ、また{今度|こんど}。', 'sou desu ka. jaa, mata kondo', 'I see. Another time, then.'), next: null } },
    'say-like': {
      others: [other(['ちょっと{苦手|にがて}です', 'あまり{好|す}きじゃないです', 'いいえ、あまり{好|す}きじゃないです', '<fruit>はちょっと{苦手|にがて}です'], u('あ、そうですか。じゃあ、お{友達|ともだち}にどうぞ。', 'a, sou desu ka. jaa, otomodachi ni douzo', 'Oh, I see. Do give them to a friend, then.'), null)],
    },
  },
};

export default neighbour;
