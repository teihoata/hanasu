import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const makingFriends: Scenario = {
  id: 'making-friends',
  briefing: 'At a language exchange you meet Yuki. Introduce yourself, find something you share, and make a plan.',
  partner: { name: 'ゆきさん', role: 'Someone new', register: 'polite' },
  registerNote: 'Start polite. If they suggest タメ口 (casual talk), drop です and ます: 行きませんか becomes 行かない？',
  tips: [
    'A small bow with はじめまして beats a handshake.',
    'Wait to be invited before using casual speech or first names without さん.',
  ],
  introduces: [
    chunk('to-moushimasu', '〜と{申|もう}します', "I'm called 〜", 'Humble and polite. 〜です is just as usable among peers.', [
      u('マーカスと{申|もう}します。', 'maakasu to moushimasu', "I'm Marcus."),
    ]),
    chunk('ga-suki-nandesu', '〜が{好|す}きなんです', 'I really like 〜', 'が, not を. なんです shares it as something about you.', [
      u('{映画|えいが}が{好|す}きなんです。', 'eiga ga suki nan desu', 'I love films.'),
    ]),
    chunk('kondo-masenka', '{今度|こんど}〜ませんか', 'Would you like to 〜 sometime?', 'The negative question is a soft invitation.', [
      u('{今度|こんど}{一緒|いっしょ}に{行|い}きませんか？', 'kondo issho ni ikimasen ka', 'Shall we go together sometime?'),
    ]),
  ],
  reviews: ['desu-ne', 'wa-dou-deshita-ka'],
  drills: [
    listenFor('catch-hobby', ['ga-suki-nandesu'], 'What is Yuki asking?', u('{趣味|しゅみ}は{何|なん}ですか？', 'shumi wa nan desu ka', 'What are your hobbies?'), ['Your hobbies', 'Your job', 'Where you live'], 0),
    shadow('shadow-hello', ['to-moushimasu'], 'Introduce yourself.', u('はじめまして。アレックスと{申|もう}します。', 'hajimemashite. arekkusu to moushimasu', "Nice to meet you. I'm Alex.")),
    build('build-like', ['ga-suki-nandesu'], 'Say you like cooking.', u('{料理|りょうり}が{好|す}きなんです。', 'ryouri ga suki nan desu', 'I really like cooking.'), ['{料理|りょうり}', 'が', '{好|す}き', 'なんです'], ['を', 'は'], 'With 好き the thing liked takes が.'),
    build('build-invite', ['kondo-masenka'], 'Invite them to eat ramen sometime.', u('{今度|こんど}ラーメンを{食|た}べませんか？', 'kondo raamen wo tabemasen ka', 'Fancy ramen sometime?'), ['{今度|こんど}', 'ラーメン', 'を', '{食|た}べませんか'], ['が', 'に'], 'を marks what you eat; ませんか invites.', [u('{今度|こんど}ラーメンを{食|た}べに{行|い}きませんか？', 'kondo raamen wo tabe ni ikimasen ka', 'Shall we go for ramen sometime?')]),
    swap('swap-like', ['ga-suki-nandesu'], 'Now you love music.', '〜が{好|す}きなんです', u('{映画|えいが}が{好|す}きなんです。', 'eiga ga suki nan desu', 'I love films.'), u('{音楽|おんがく}が{好|す}きなんです。', 'ongaku ga suki nan desu', 'I love music.')),
    respond('respond-meet', ['to-moushimasu'], 'Answer the greeting.', u('はじめまして。ゆきです。', 'hajimemashite. yuki desu', "Nice to meet you, I'm Yuki."), u('はじめまして。よろしくお{願|ねが}いします。', 'hajimemashite. yoroshiku onegaishimasu', 'Nice to meet you.'), [u('よろしくお{願|ねが}いします。', 'yoroshiku onegaishimasu', 'Good to meet you.')]),
  ],
  startTurnId: 'hello',
  turns: [
    partner('hello', u('はじめまして、ゆきです。お{名前|なまえ}は？', 'hajimemashite, yuki desu. onamae wa', "Nice to meet you, I'm Yuki. And you are?"), 'name'),
    learner(
      'name',
      'Introduce yourself as Alex',
      [
        ok('moushimasu', u('アレックスと{申|もう}します。よろしくお{願|ねが}いします。', 'arekkusu to moushimasu. yoroshiku onegaishimasu', "I'm Alex. Good to meet you."), 'hobby', ['to-moushimasu']),
        ok('desu', u('アレックスです。よろしくお{願|ねが}いします。', 'arekkusu desu. yoroshiku onegaishimasu', "I'm Alex. Good to meet you."), 'hobby'),
        meh('watashi', u('{私|わたし}の{名前|なまえ}はアレックスです。', 'watashi no namae wa arekkusu desu', 'My name is Alex.'), 'hobby', 'Textbook but stiff. Just アレックスです is what people say.'),
      ],
      ['Your name, then the set phrase for meeting.', 'to-moushimasu', 'アレックス…'],
      rescue(u('アレックスさんですね。', 'arekkusu san desu ne', 'Alex, is it?'), 'hobby'),
    ),
    partner('hobby', u('アレックスさん、{趣味|しゅみ}は{何|なん}ですか？', 'arekkusu san, shumi wa nan desu ka', 'Alex, what do you do for fun?'), 'answer-hobby', { simpler: u('{何|なに}が{好|す}きですか？', 'nani ga suki desu ka', 'What do you like?') }),
    learner(
      'answer-hobby',
      'Say you love films',
      [
        ok('films', u('{映画|えいが}が{好|す}きなんです。', 'eiga ga suki nan desu', 'I really like films.'), 'me-too', ['ga-suki-nandesu']),
        ok('films-watch', u('{映画|えいが}を{見|み}るのが{好|す}きです。', 'eiga wo miru no ga suki desu', 'I like watching films.'), 'me-too', ['ga-suki-nandesu']),
      ],
      ['The thing you like, then が.', 'ga-suki-nandesu', '{映画|えいが}が…'],
      rescue(u('{映画|えいが}とか？', 'eiga toka', 'Films, maybe?'), 'me-too'),
    ),
    partner('me-too', u('え、{私|わたし}も{映画|えいが}が{大好|だいす}きです！', 'e, watashi mo eiga ga daisuki desu', 'Oh, I love films too!'), 'invite'),
    learner(
      'invite',
      'Invite them to see one together sometime',
      [
        ok('go', u('{今度|こんど}{一緒|いっしょ}に{見|み}に{行|い}きませんか？', 'kondo issho ni mi ni ikimasen ka', 'Shall we go and see one sometime?'), 'yes', ['kondo-masenka']),
        ok('see', u('{今度|こんど}{映画|えいが}を{見|み}ませんか？', 'kondo eiga wo mimasen ka', 'Fancy a film sometime?'), 'yes', ['kondo-masenka']),
      ],
      ['“Sometime, won’t you…?”', 'kondo-masenka', '{今度|こんど}…'],
      rescue(u('じゃあ、{今度|こんど}{一緒|いっしょ}に{行|い}きましょう。', 'jaa, kondo issho ni ikimashou', "Let's go together sometime."), 'yes'),
    ),
    partner('yes', u('いいですね！{土曜日|どようび}はどうですか？', 'ii desu ne! doyoubi wa dou desu ka', 'Lovely! How about Saturday?'), 'day'),
    learner(
      'day',
      'Say Saturday works',
      [
        ok('good', u('{土曜日|どようび}、{大丈夫|だいじょうぶ}です。', 'doyoubi, daijoubu desu', 'Saturday works.'), 'bye'),
        ok('nice', u('いいですね。{楽|たの}しみにしています。', 'ii desu ne. tanoshimi ni shite imasu', "Great. I'm looking forward to it."), 'bye'),
      ],
      ['Say it is fine, or that you look forward to it.', 'desu-ne', '{土曜日|どようび}…'],
      rescue(u('じゃあ、{土曜日|どようび}に。', 'jaa, doyoubi ni', 'Saturday it is.'), 'bye'),
    ),
    partner('bye', u('じゃあ、また{土曜日|どようび}に！', 'jaa, mata doyoubi ni', 'See you Saturday!'), null),
    partner('casual', u('ねえ、タメ{口|ぐち}でいい？{映画|えいが}、{好|す}き？', 'nee, tameguchi de ii? eiga, suki', 'Hey, can we talk casually? Do you like films?'), 'casual-like'),
    learner(
      'casual-like',
      'Answer casually: you love them',
      [
        ok('daisuki', u('うん、{大好|だいす}き！', 'un, daisuki', 'Yeah, love them!'), 'casual-invite', [], 'casual'),
        ok('suki-da', u('うん、{好|す}きだよ。', 'un, suki da yo', 'Yeah, I do.'), 'casual-invite', [], 'casual'),
        meh('polite', u('はい、{好|す}きです。', 'hai, suki desu', 'Yes, I like them.'), 'casual-invite', 'Correct, but they asked for casual: うん、好き is enough.'),
      ],
      ['うん instead of はい, and no です.', 'ga-suki-nandesu', 'うん、…'],
      rescue(u('{好|す}きそうだね。', 'sukisou da ne', 'You look like you do.'), 'casual-invite'),
    ),
    partner('casual-invite', u('じゃあ、{土曜日|どようび}{見|み}に{行|い}かない？', 'jaa, doyoubi mi ni ikanai', 'Want to go on Saturday, then?'), 'casual-yes'),
    learner(
      'casual-yes',
      'Say yes, casually',
      [
        ok('iku', u('いいね、{行|い}こう！', 'ii ne, ikou', "Nice, let's go!"), 'casual-bye', [], 'casual'),
        ok('iku-short', u('うん、{行|い}く！', 'un, iku', "Yeah, I'm in!"), 'casual-bye', [], 'casual'),
      ],
      ['“Nice, let’s go”, in plain form.', 'kondo-masenka', 'いいね、…'],
      rescue(u('じゃ、{決|き}まりね。', 'ja, kimari ne', "That's settled, then."), 'casual-bye'),
    ),
    partner('casual-bye', u('やった！じゃあね！', 'yatta! jaa ne', 'Yay! See you!'), null),
  ],
  twists: [{ id: 'casual', briefing: 'Yuki switches to casual speech.', startTurnId: 'casual' }],
};

export default makingFriends;
