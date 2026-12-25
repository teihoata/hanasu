import type { ScenarioId, SentenceDrill, Utterance } from '../core/types.js';
import { castDrill } from '../core/voices.js';
import { recall, respond, u } from './helpers.js';

/**
 * The first run: things people really say to her, easy to hard. Where they stop coming out is where
 * the daily path starts. Two for each of the first three levels; getting through them all is level 4.
 */
const moments: { level: 1 | 2 | 3; sceneId: ScenarioId; drill: SentenceDrill }[] = [
  {
    level: 1,
    sceneId: 'konbini',
    drill: respond('hello-heat', ['onegaishimasu'], 'You’re buying a bento, and you’d like it hot. Answer the clerk.', u('お{弁当|べんとう}、{温|あたた}めますか？', 'obentou, atatamemasu ka', 'Shall I heat up your bento?'), u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), [
      u('お{願|ねが}いします。', 'onegaishimasu', 'Please.'),
      u('はい、{温|あたた}めてください。', 'hai, atatamete kudasai', 'Yes, please heat it up.'),
    ]),
  },
  {
    level: 1,
    sceneId: 'cafe',
    drill: recall('hello-coffee', ['wo-hitotsu-kudasai'], 'You’re at the counter of a café. Order one coffee.', u('コーヒーを{一|ひと}つください。', 'koohii wo hitotsu kudasai', 'One coffee, please.'), [
      u('コーヒーをください。', 'koohii wo kudasai', 'A coffee, please.'),
      u('コーヒーを{一|ひと}つお{願|ねが}いします。', 'koohii wo hitotsu onegaishimasu', 'One coffee, please.'),
      u('コーヒーをお{願|ねが}いします。', 'koohii wo onegaishimasu', 'A coffee, please.'),
      u('ホットコーヒーを{一|ひと}つください。', 'hotto koohii wo hitotsu kudasai', 'One hot coffee, please.'),
    ]),
  },
  {
    level: 2,
    sceneId: 'directions',
    drill: recall('hello-station', ['wa-doko-desu-ka'], 'You’re lost. Stop someone and ask where the station is.', u('すみません、{駅|えき}はどこですか？', 'sumimasen, eki wa doko desu ka', 'Excuse me, where is the station?'), [
      u('{駅|えき}はどこですか？', 'eki wa doko desu ka', 'Where is the station?'),
      u('すみません、{駅|えき}はどこにありますか？', 'sumimasen, eki wa doko ni arimasu ka', 'Excuse me, where is the station?'),
      u('すみません、{駅|えき}はどちらですか？', 'sumimasen, eki wa dochira desu ka', 'Excuse me, which way is the station?'),
    ]),
  },
  {
    level: 2,
    sceneId: 'restaurant',
    drill: respond('hello-party', ['nin-desu'], 'You walk into a ramen shop with a friend. Answer.', u('いらっしゃいませ！ {何名様|なんめいさま}ですか？', 'irasshaimase! nanmeisama desu ka', 'Welcome! How many of you?'), u('{二人|ふたり}です。', 'futari desu', 'Two.'), [
      u('{二名|にめい}です。', 'nimei desu', 'Two.'),
    ]),
  },
  {
    level: 3,
    sceneId: 'daily-chat',
    drill: respond('hello-weekend', ['ni-ittekimashita'], 'You went to Kyoto. Tell your colleague.', u('{週末|しゅうまつ}は{何|なに}をしましたか？', 'shuumatsu wa nani wo shimashita ka', 'What did you do at the weekend?'), u('{京都|きょうと}に{行|い}ってきました。', 'kyouto ni itte kimashita', 'I went to Kyoto.'), [
      u('{京都|きょうと}に{行|い}きました。', 'kyouto ni ikimashita', 'I went to Kyoto.'),
      u('{週末|しゅうまつ}は{京都|きょうと}に{行|い}きました。', 'shuumatsu wa kyouto ni ikimashita', 'I went to Kyoto at the weekend.'),
      u('{京都|きょうと}へ{行|い}きました。', 'kyouto e ikimashita', 'I went to Kyoto.'),
    ]),
  },
  {
    level: 3,
    sceneId: 'making-friends',
    drill: recall('hello-invite', ['kondo-masenka'], 'You’re getting on well with someone new. Suggest having ramen together sometime.', u('{今度|こんど}{一緒|いっしょ}にラーメンを{食|た}べませんか？', 'kondo issho ni raamen wo tabemasen ka', 'Shall we have ramen together sometime?'), [
      u('{今度|こんど}ラーメンを{食|た}べに{行|い}きませんか？', 'kondo raamen wo tabe ni ikimasen ka', 'Shall we go for ramen sometime?'),
      u('{今度|こんど}{一緒|いっしょ}にラーメンを{食|た}べに{行|い}きませんか？', 'kondo issho ni raamen wo tabe ni ikimasen ka', 'Shall we go for ramen together sometime?'),
      u('{今度|こんど}ラーメンを{食|た}べませんか？', 'kondo raamen wo tabemasen ka', 'Fancy ramen sometime?'),
      u('{一緒|いっしょ}にラーメンを{食|た}べませんか？', 'issho ni raamen wo tabemasen ka', 'Shall we have ramen together?'),
      u('{一緒|いっしょ}にラーメンを{食|た}べに{行|い}きませんか？', 'issho ni raamen wo tabe ni ikimasen ka', 'Shall we go for ramen together?'),
      u('{今度|こんど}{一緒|いっしょ}にラーメンを{食|た}べましょう。', 'kondo issho ni raamen wo tabemashou', "Let's have ramen together sometime."),
    ]),
  },
];

export const situations = moments.map((moment) => ({ ...moment, drill: castDrill(moment.drill, 'welcome', moment.sceneId) }));

/** The line in Settings, to try the voice and the lettering on. */
export const sample: Utterance = { ...u('{温|あたた}めますか？', 'atatamemasu ka', 'Shall I heat it up?'), by: 'welcome/konbini' };
