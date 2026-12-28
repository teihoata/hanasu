import type { AcceptedResponse, ChunkId, Scenario, TurnId, Utterance } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

/** Between friends the plain forms are the natural ones, so they are marked as casual. */
const say = (id: string, next: TurnId | null, chunkIds: ChunkId[], ...utterances: Utterance[]): AcceptedResponse[] =>
  utterances.map((utterance, i) => ok(i ? `${id}-${i + 1}` : id, utterance, next, chunkIds, 'casual'));

const STIFF = 'They’d understand, and might smile. Friends leave off です and ます.';

const runningLate: Scenario = {
  id: 'running-late',
  briefing: 'You’re meeting your friend Yui at a café. You’re still in <here>, because <why>, and you’ll be about <minutes> late. Your phone rings.',
  partner: { name: 'ゆい', role: 'A good friend, on the phone', register: 'casual' },
  registerNote: 'All casual: no です, no ます, short and quick. If you answer politely, Yui will understand, but plain forms are what friends use.',
  tips: [
    'ごめん is the friends’ すみません. ごめんね is softer still.',
    'Five minutes late is late here. People ring or message even for that.',
    'Particles fall away between friends: 何か頼む？ and not 何かを頼みますか？',
  ],
  slots: [
    slot('here', v('{新宿|しんじゅく}', 'shinjuku', 'Shinjuku'), v('{渋谷|しぶや}', 'shibuya', 'Shibuya'), v('{品川|しながわ}', 'shinagawa', 'Shinagawa'), v('{上野|うえの}', 'ueno', 'Ueno')),
    slot('why', v('{電車|でんしゃ}が{止|と}まってて', 'densha ga tomattete', 'the trains have stopped', { me: v('{電車|でんしゃ}が{止|と}まってて', 'densha ga tomattete', 'the trains have stopped') }), v('{電車|でんしゃ}を{間違|まちが}えて', 'densha wo machigaete', 'you took the wrong train', { me: v('{電車|でんしゃ}を{間違|まちが}えて', 'densha wo machigaete', 'I took the wrong train') }), v('{寝坊|ねぼう}しちゃって', 'nebou shichatte', 'you overslept', { me: v('{寝坊|ねぼう}しちゃって', 'nebou shichatte', 'I overslept') })),
    slot('minutes', v('{十五分|じゅうごふん}', 'juugofun', 'fifteen minutes'), v('{二十分|にじゅっぷん}', 'nijuppun', 'twenty minutes'), v('{十分|じゅっぷん}', 'juppun', 'ten minutes'), v('{三十分|さんじゅっぷん}', 'sanjuppun', 'half an hour')),
    slot('seat', v('{窓|まど}の{近|ちか}く', 'mado no chikaku', 'near the window'), v('{二階|にかい}', 'nikai', 'upstairs'), v('{一番奥|いちばんおく}', 'ichiban oku', 'right at the back')),
    slot('drink', v('アイスコーヒー', 'aisu koohii', 'an iced coffee'), v('ホットココア', 'hotto kokoa', 'a hot chocolate'), v('{紅茶|こうちゃ}', 'koucha', 'a tea')),
    slot('theirs', v('{二十分|にじゅっぷん}', 'nijuppun', 'twenty minutes'), v('{三十分|さんじゅっぷん}', 'sanjuppun', 'half an hour'), v('{十分|じゅっぷん}', 'juppun', 'ten minutes')),
    slot('there', v('{本屋|ほんや}の{前|まえ}', 'honya no mae', 'in front of the bookshop'), v('{改札|かいさつ}の{近|ちか}く', 'kaisatsu no chikaku', 'near the ticket gates'), v('コンビニの{横|よこ}', 'konbini no yoko', 'beside the convenience store')),
    slot('newDay', v('{来週|らいしゅう}の{土曜|どよう}', 'raishuu no doyou', 'Saturday next week'), v('{日曜日|にちようび}', 'nichiyoubi', 'Sunday'), v('{来週|らいしゅう}の{金曜|きんよう}', 'raishuu no kinyou', 'Friday next week')),
    way('afterSeat', 'see-you', 'order-for-you'),
  ],
  introduces: [
    chunk('okuresou', '〜くらい{遅|おく}れそう', '〜 kurai okuresou', "I'll be about 〜 late", 'そう is “it looks as if”. To anyone but a friend: 遅れそうです.', [u('{十分|じゅっぷん}くらい{遅|おく}れそう。', 'juppun kurai okuresou', "I'll be about ten minutes late.")]),
    chunk('ima-ni-iru', '{今|いま}〜にいる', 'ima 〜 ni iru', "I'm in 〜 right now", 'Where people are takes に and いる. Politely, 今〜にいます.', [u('{今|いま}{新宿|しんじゅく}にいる。', 'ima shinjuku ni iru', "I'm in Shinjuku right now.")]),
    chunk('saki-ni-tete', '{先|さき}に〜てて', 'saki ni 〜 tete', 'Go ahead and 〜', 'Short for 〜ていて: do it, and carry on without me. Politely, 先に〜ていてください.', [u('{先|さき}に{食|た}べてて。', 'saki ni tabetete', 'Go ahead and eat.')]),
  ],
  reviews: ['ima-ikimasu', 'daijoubu-desu', 'onegaishimasu', 'desu-ne'],
  drills: [
    listenFor('catch-where', ['ima-ni-iru'], 'What does Yui want to know?', u('{今|いま}、どこにいるの？', 'ima, doko ni iru no', 'Where are you right now?'), ['Where you are', 'What you’re doing tonight', 'Who you’re with'], 0),
    shadow('shadow-late', ['okuresou'], 'Tell a friend you’ll be about <minutes> late.', u('ごめん、<minutes>くらい{遅|おく}れそう。', 'gomen, <minutes> kurai okuresou', "Sorry, I'll be about <minutes> late.")),
    build('build-here', ['ima-ni-iru'], 'You’re at the station. Tell a friend.', u('{今|いま}、{駅|えき}にいる。', 'ima, eki ni iru', "I'm at the station right now."), ['{今|いま}', '{駅|えき}', 'に', 'いる'], ['で', 'ある'], 'いる is for people, ある for things. Being somewhere takes に, never で.', [u('{駅|えき}に{今|いま}いる。', 'eki ni ima iru', "I'm at the station right now.")]),
    build('build-go-in', ['saki-ni-tete'], 'They’re waiting outside in the cold. Tell them to go in.', u('{先|さき}に{入|はい}ってて。', 'saki ni haittete', 'Go on in ahead of me.'), ['{先|さき}', 'に', '{入|はい}って', 'て'], ['で', 'ください'], '入っていて, squeezed: go in, and be in when I get there.'),
    swap('swap-start', ['saki-ni-tete'], 'Now tell them to start eating.', '{先|さき}に〜てて', u('{先|さき}に{入|はい}ってて。', 'saki ni haittete', 'Go on in ahead of me.'), u('{先|さき}に{食|た}べてて。', 'saki ni tabetete', 'Go ahead and eat.')),
    respond('respond-where', ['ima-ni-iru'], 'You’re in <here>.', u('{今|いま}どこ？', 'ima doko', 'Where are you?'), u('{今|いま}<here>にいる。', 'ima <here> ni iru', "I'm in <here> right now."), [u('<here>。', '<here>', '<Here>.'), u('<here>にいるよ。', '<here> ni iru yo', "I'm in <here>."), u('{今|いま}<here>。', 'ima <here>', '<Here>, right now.')]),
    shadow('shadow-ahead', ['saki-ni-tete'], 'Tell a friend not to wait outside.', u('{先|さき}に{入|はい}ってて。', 'saki ni haittete', 'Go on in ahead of me.')),
  ],
  recalls: [
    recall('late-cinema', ['okuresou'], 'You’re meeting a friend at the cinema, and the bus is crawling. Warn them: about <minutes>.', u('<minutes>くらい{遅|おく}れそう。', '<minutes> kurai okuresou', "I'll be about <minutes> late."), [u('ごめん、<minutes>くらい{遅|おく}れそう。', 'gomen, <minutes> kurai okuresou', "Sorry, I'll be about <minutes> late."), u('<minutes>くらい{遅|おく}れる。', '<minutes> kurai okureru', "I'll be about <minutes> late."), u('ごめん、<minutes>{遅|おく}れそう。', 'gomen, <minutes> okuresou', "Sorry, I'll be <minutes> late.")]),
    recall('late-work', ['okuresou'], 'This time it’s work you’re late for, so say it politely. About ten minutes.', u('{十分|じゅっぷん}くらい{遅|おく}れそうです。', 'juppun kurai okuresou desu', "I'll be about ten minutes late."), [u('すみません、{十分|じゅっぷん}くらい{遅|おく}れそうです。', 'sumimasen, juppun kurai okuresou desu', "I'm sorry, I'll be about ten minutes late."), u('すみません、{十分|じゅっぷん}くらい{遅|おく}れます。', 'sumimasen, juppun kurai okuremasu', "I'm sorry, I'll be about ten minutes late."), u('{十分|じゅっぷん}くらい{遅|おく}れます。', 'juppun kurai okuremasu', "I'll be about ten minutes late.")]),
    recall('here-home', ['ima-ni-iru'], 'A friend messages: are you out? You’re at home right now.', u('{今|いま}{家|いえ}にいる。', 'ima ie ni iru', "I'm at home right now."), [u('{今|いま}{家|いえ}にいるよ。', 'ima ie ni iru yo', "I'm at home right now."), u('ううん、{今|いま}{家|いえ}にいる。', 'uun, ima ie ni iru', "No, I'm at home right now."), u('{家|いえ}にいるよ。', 'ie ni iru yo', "I'm at home.")]),
    recall('here-place', ['ima-ni-iru'], 'Your friend is looking for you in the crowd and rings. You’re <there>.', u('{今|いま}<there>にいる。', 'ima <there> ni iru', "I'm <there> right now."), [u('<there>にいるよ。', '<there> ni iru yo', "I'm <there>."), u('<there>にいる。', '<there> ni iru', "I'm <there>.")]),
    recall('ahead-eat', ['saki-ni-tete'], 'Everyone’s food has come but yours. Tell your friends not to wait.', u('{先|さき}に{食|た}べてて。', 'saki ni tabetete', 'Go ahead and eat.'), [u('{先|さき}に{食|た}べてていいよ。', 'saki ni tabetete ii yo', "It's fine, go ahead and eat."), u('{先|さき}に{食|た}べて。', 'saki ni tabete', 'You eat first.'), u('{先|さき}にどうぞ。', 'saki ni douzo', 'Please, go ahead.')]),
    recall('ahead-go', ['saki-ni-tete'], 'You need to go back for your umbrella. Tell your friend to go on ahead.', u('{先|さき}に{行|い}ってて。', 'saki ni ittete', 'You go on ahead.'), [u('{先|さき}に{行|い}ってていいよ。', 'saki ni ittete ii yo', "It's fine, go on ahead."), u('{先|さき}に{行|い}って。', 'saki ni itte', 'You go first.'), u('ごめん、{先|さき}に{行|い}ってて。', 'gomen, saki ni ittete', 'Sorry, you go on ahead.')]),
  ],
  startTurnId: 'where-are-you',
  turns: [
    partner('where-are-you', u('もしもし？ もう{着|つ}いたよ。{今|いま}どこ？', 'moshimoshi? mou tsuita yo. ima doko', "Hello? I'm here already. Where are you?"), 'say-here', { variants: [u('もしもし？ {今|いま}どこにいるの？', 'moshimoshi? ima doko ni iru no', 'Hello? Where are you?')], simpler: u('{今|いま}どこ？', 'ima doko', 'Where are you?') }),
    learner(
      'say-here',
      'Oh dear. Say sorry, and that you’re in <here>',
      [
        ...say('here', 'what-happened', ['ima-ni-iru'], u('ごめん、{今|いま}<here>にいる。', 'gomen, ima <here> ni iru', "Sorry, I'm in <here> right now."), u('ごめん、まだ<here>にいる。', 'gomen, mada <here> ni iru', "Sorry, I'm still in <here>."), u('{今|いま}<here>にいる。', 'ima <here> ni iru', "I'm in <here> right now."), u('ごめん、{今|いま}<here>にいるんだ。', 'gomen, ima <here> ni iru nda', "Sorry, I'm in <here> right now, you see.")),
        ...say('here-short', 'what-happened', [], u('ごめん、<here>。', 'gomen, <here>', 'Sorry, <here>.'), u('ごめん、まだ<here>。', 'gomen, mada <here>', 'Sorry, still <here>.')),
        meh('here-stiff', u('すみません、{今|いま}<here>にいます。', 'sumimasen, ima <here> ni imasu', "I'm sorry, I'm in <here> at the moment."), 'what-happened', STIFF, ['ima-ni-iru']),
      ],
      ['ごめん first. Then now, the place, に, いる.', 'ima-ni-iru', 'ごめん、{今|いま}…'],
      rescue(u('え、まさか、まだ<here>？', 'e, masaka, mada <here>', "Wait, don't tell me you're still in <here>?"), 'what-happened'),
    ),
    partner('what-happened', u('え、<here>？ どうしたの？', 'e, <here>? dou shita no', 'What, <here>? What happened?'), 'say-late', { simpler: u('どうしたの？', 'dou shita no', 'What happened?') }),
    learner(
      'say-late',
      'It’s because <why>. You’ll be about <minutes> late',
      [
        ...say('late', 'its-fine', ['okuresou'], u('<why>、<minutes>くらい{遅|おく}れそう。', '<why>, <minutes> kurai okuresou', "<Why.me>, so I'll be about <minutes> late."), u('ごめん、<why>。<minutes>くらい{遅|おく}れそう。', 'gomen, <why>. <minutes> kurai okuresou', "Sorry, <why.me>. I'll be about <minutes> late."), u('<minutes>くらい{遅|おく}れそう。', '<minutes> kurai okuresou', "I'll be about <minutes> late."), u('ごめん、<minutes>くらい{遅|おく}れそう。', 'gomen, <minutes> kurai okuresou', "Sorry, I'll be about <minutes> late.")),
        ...say('late-plain', 'its-fine', [], u('<minutes>くらい{遅|おく}れる。', '<minutes> kurai okureru', "I'll be about <minutes> late."), u('<why>、<minutes>くらい{遅|おく}れる。', '<why>, <minutes> kurai okureru', "<Why.me>, so I'll be about <minutes> late.")),
        meh('late-stiff', u('<minutes>くらい{遅|おく}れそうです。', '<minutes> kurai okuresou desu', "I'll be about <minutes> late."), 'its-fine', STIFF, ['okuresou']),
      ],
      ['The reason ends in て, which leads straight on. Then the minutes, “about”, “look like being late”.', 'okuresou', '<why>、…'],
      rescue(u('<minutes>くらい？', '<minutes> kurai', 'About <minutes>?'), 'its-fine'),
    ),
    partner('its-fine', u('そっか、<minutes>ね。{全然|ぜんぜん}{大丈夫|だいじょうぶ}だよ。お{店|みせ}の{前|まえ}で{待|ま}ってようか？', 'sokka, <minutes> ne. zenzen daijoubu da yo. omise no mae de matteyou ka', "Right, <minutes>. That's totally fine. Shall I wait outside the café?"), 'go-in', { simpler: u('{大丈夫|だいじょうぶ}だよ。{外|そと}で{待|ま}つ？', 'daijoubu da yo. soto de matsu', "It's fine. Shall I wait outside?") }),
    learner(
      'go-in',
      'It’s cold out there. Tell Yui to go in without you',
      [
        ...say('go-in', 'my-seat', ['saki-ni-tete'], u('{先|さき}に{入|はい}ってて。', 'saki ni haittete', 'Go on in ahead of me.'), u('ううん、{先|さき}に{入|はい}ってて。', 'uun, saki ni haittete', 'No, go on in ahead of me.'), u('{寒|さむ}いから、{先|さき}に{入|はい}ってて。', 'samui kara, saki ni haittete', "It's cold, so go on in ahead of me."), u('{先|さき}に{入|はい}ってていいよ。', 'saki ni haittete ii yo', "It's fine, go on in.")),
        ...say('go-in-plain', 'my-seat', [], u('{先|さき}に{入|はい}って。', 'saki ni haitte', 'You go in first.'), u('{中|なか}で{待|ま}ってて。', 'naka de mattete', 'Wait inside.')),
        meh('go-in-stiff', u('{先|さき}に{入|はい}っていてください。', 'saki ni haitte ite kudasai', 'Please go in ahead of me.'), 'my-seat', STIFF, ['saki-ni-tete']),
      ],
      ['“Ahead” is 先に. Go in: 入る.', 'saki-ni-tete', '{先|さき}に…'],
      rescue(u('じゃあ、{先|さき}に{入|はい}ってようかな。', 'jaa, saki ni haitteyou kana', 'Maybe I’ll go on in, then.'), 'my-seat'),
    ),
    partner('my-seat', u('わかった。じゃあ、<seat>にいるね。', 'wakatta. jaa, <seat> ni iru ne', "OK. I'll be <seat>, then."), 'check-seat', { simpler: u('<seat>にいるよ。', '<seat> ni iru yo', "I'll be <seat>.") }),
    learner(
      'check-seat',
      'Where will Yui be sitting? Say it back',
      [
        ...say('seat', '<afterSeat>', ['desu-ne'], u('<seat>ね。わかった。', '<seat> ne. wakatta', '<Seat>. Got it.'), u('<seat>ね。', '<seat> ne', '<Seat>, right.'), u('<seat>だね。わかった。', '<seat> da ne. wakatta', '<Seat>, right? Got it.'), u('<seat>だね。', '<seat> da ne', '<Seat>, right?'), u('わかった。<seat>ね。', 'wakatta. <seat> ne', 'Got it. <Seat>.')),
        meh('seat-stiff', u('<seat>ですね。わかりました。', '<seat> desu ne. wakarimashita', '<Seat>, right? Understood.'), '<afterSeat>', STIFF, ['desu-ne']),
      ],
      ['Between friends ですね shrinks to ね.', 'desu-ne', '<seat>…'],
      rescue(u('<seat>だよ。{見|み}ればわかるよ。', '<seat> da yo. mireba wakaru yo', "<Seat>. You'll see me."), '<afterSeat>'),
      { keys: ['<seat>'] },
    ),
    partner('order-for-you', u('うん。{何|なに}か{頼|たの}んどく？', 'un. nanika tanondoku', 'Yep. Shall I order you something?'), 'say-drink', { simpler: u('{何|なに}{飲|の}む？', 'nani nomu', 'What will you have?') }),
    learner(
      'say-drink',
      'That would be lovely. You’d like <drink>',
      [
        ...say('drink', 'see-you', [], u('ありがとう。じゃあ、<drink>。', 'arigatou. jaa, <drink>', 'Thanks. <Drink>, then.'), u('<drink>お{願|ねが}い。', '<drink> onegai', '<Drink>, please.'), u('ありがとう。<drink>お{願|ねが}い。', 'arigatou. <drink> onegai', 'Thanks. <Drink>, please.'), u('じゃあ、<drink>お{願|ねが}い。', 'jaa, <drink> onegai', '<Drink>, then, please.'), u('<drink>がいい。', '<drink> ga ii', "I'd like <drink>.")),
        meh('drink-stiff', u('<drink>をお{願|ねが}いします。', '<drink> wo onegaishimasu', '<Drink>, please.'), 'see-you', STIFF, ['onegaishimasu']),
      ],
      ['頼んどく is 頼んでおく: order it ahead. To a friend, お願い is enough.', null, 'ありがとう。じゃあ、…'],
      rescue(u('<drink>でいい？', '<drink> de ii', 'Is <drink> OK?'), 'see-you'),
    ),
    partner('see-you', u('はーい。{急|いそ}がなくていいから、{気|き}をつけてね。', 'haai. isoganakute ii kara, ki wo tsukete ne', "OK. There's no need to rush, so take care."), 'bye'),
    learner(
      'bye',
      'What a friend. Thank Yui, and say you’ll be there soon',
      [
        ...say('thanks', 'laters', [], u('ありがとう。また{後|あと}でね。', 'arigatou. mata ato de ne', 'Thanks. See you in a bit.'), u('ありがとう。すぐ{行|い}くね。', 'arigatou. sugu iku ne', "Thanks. I'll be there soon."), u('うん、ありがとう。', 'un, arigatou', 'Yeah, thanks.'), u('うん、また{後|あと}で。', 'un, mata ato de', 'Yeah, see you in a bit.'), u('ありがとう。', 'arigatou', 'Thanks.'), u('ごめんね。ありがとう。', 'gomen ne. arigatou', 'Sorry about this. Thanks.')),
      ],
      ['Thanks is ありがとう. “See you later”: また後で.', null, 'ありがとう。…'],
      rescue(u('じゃあ、{待|ま}ってるね。', 'jaa, matteru ne', "I'll be waiting, then."), 'laters'),
    ),
    partner('laters', u('うん、{後|あと}でね！', 'un, ato de ne', 'Yep, see you!'), null),

    partner('yui-late', u('もしもし、ごめん！ {寝坊|ねぼう}しちゃった。<theirs>くらい{遅|おく}れそう。', 'moshimoshi, gomen! nebou shichatta. <theirs> kurai okuresou', "Hello, I'm so sorry! I overslept. I'll be about <theirs> late."), 'no-problem', { simpler: u('ごめん、<theirs>{遅|おく}れる！', 'gomen, <theirs> okureru', "Sorry, I'll be <theirs> late!") }),
    learner(
      'no-problem',
      'This time it’s Yui. How long will it be? Say it back, and that it’s fine',
      [
        ...say('fine', 'eat-first', [], u('<theirs>ね。{大丈夫|だいじょうぶ}だよ。', '<theirs> ne. daijoubu da yo', "<Theirs>. That's fine."), u('<theirs>ね。{全然|ぜんぜん}{大丈夫|だいじょうぶ}。', '<theirs> ne. zenzen daijoubu', '<Theirs>. Totally fine.'), u('<theirs>ね。わかった。', '<theirs> ne. wakatta', '<Theirs>. Got it.'), u('<theirs>くらいね。{大丈夫|だいじょうぶ}だよ。', '<theirs> kurai ne. daijoubu da yo', "About <theirs>. That's fine.")),
        meh('fine-stiff', u('<theirs>ですね。{大丈夫|だいじょうぶ}です。', '<theirs> desu ne. daijoubu desu', "<Theirs>, right? That's fine."), 'eat-first', STIFF),
      ],
      ['寝坊 is oversleeping. The minutes, ね, and “it’s fine”: 大丈夫だよ.', null, '<theirs>ね。…'],
      rescue(u('<theirs>くらい。{本当|ほんとう}にごめん！', '<theirs> kurai. hontou ni gomen', "About <theirs>. I'm really sorry!"), 'eat-first'),
      { keys: ['<theirs>'] },
    ),
    partner('eat-first', u('ありがとう！ お{腹|なか}すいてるでしょ。{先|さき}に{食|た}べてて。', 'arigatou! onaka suiteru desho. saki ni tabetete', 'Thank you! You must be hungry. Go ahead and eat.'), 'wait-or-eat', { simpler: u('{先|さき}に{食|た}べてて。', 'saki ni tabetete', 'Go ahead and eat.') }),
    learner(
      'wait-or-eat',
      'Yui says to start without them. You’d rather wait; or you’re starving',
      [
        ...say('wait', 'yui-hurry', [], u('ううん、{待|ま}ってるよ。', 'uun, matteru yo', "No, I'll wait."), u('{待|ま}ってるね。', 'matteru ne', "I'll wait."), u('いいよ、{待|ま}ってる。', 'ii yo, matteru', "It's fine, I'll wait.")),
        ...say('eat', 'yui-hurry', [], u('じゃあ、{先|さき}に{食|た}べてるね。', 'jaa, saki ni tabeteru ne', "I'll start without you, then."), u('わかった。{先|さき}に{食|た}べてるね。', 'wakatta. saki ni tabeteru ne', "OK. I'll start without you.")),
      ],
      ['“I’ll be waiting” is 待ってる. “I’ll be eating”: 食べてる.', null, 'ううん、…'],
      rescue(u('ケーキ、{美味|おい}しいらしいよ。', 'keeki, oishii rashii yo', 'I hear the cake is good.'), 'yui-hurry'),
    ),
    partner('yui-hurry', u('ありがとう！ {急|いそ}いで{行|い}くね！', 'arigatou! isoide iku ne', "Thank you! I'll hurry!"), null),

    partner('cant-see-you', u('もしもし、{着|つ}いた？ どこにいる？', 'moshimoshi, tsuita? doko ni iru', 'Hello, are you here? Where are you?'), 'at-exit', { simpler: u('どこ？', 'doko', 'Where are you?') }),
    learner(
      'at-exit',
      'You’re at the north exit, 北口. Tell Yui',
      [
        ...say('exit', 'other-side', ['ima-ni-iru'], u('うん、{今|いま}{北口|きたぐち}にいる。', 'un, ima kitaguchi ni iru', "Yeah, I'm at the north exit now."), u('{今|いま}{北口|きたぐち}にいるよ。', 'ima kitaguchi ni iru yo', "I'm at the north exit now."), u('{北口|きたぐち}にいるよ。', 'kitaguchi ni iru yo', "I'm at the north exit."), u('うん、{着|つ}いた。{北口|きたぐち}にいる。', 'un, tsuita. kitaguchi ni iru', "Yeah, I'm here. I'm at the north exit.")),
        meh('exit-stiff', u('{北口|きたぐち}にいます。', 'kitaguchi ni imasu', "I'm at the north exit."), 'other-side', STIFF, ['ima-ni-iru']),
      ],
      ['Now, the place, に, いる.', 'ima-ni-iru', 'うん、{今|いま}…'],
      rescue(u('{北口|きたぐち}？', 'kitaguchi', 'The north exit?'), 'other-side'),
    ),
    partner('other-side', u('あれ、{見|み}えないなあ。{私|わたし}は<there>にいるんだけど。', 'are, mienai naa. watashi wa <there> ni iru nda kedo', "Huh, I can't see you. I'm <there>."), 'coming-over', { simpler: u('<there>にいるよ。', '<there> ni iru yo', "I'm <there>.") }),
    learner(
      'coming-over',
      'So that’s where Yui is. Say it back, and that you’re on your way',
      [
        ...say('coming', 'waving', ['ima-ikimasu'], u('<there>ね。{今|いま}{行|い}く。', '<there> ne. ima iku', "<There>. I'm coming now."), u('<there>だね。{今|いま}{行|い}くね。', '<there> da ne. ima iku ne', "<There>, right? I'm coming now."), u('わかった。<there>ね。{今|いま}{行|い}く。', 'wakatta. <there> ne. ima iku', "Got it. <There>. I'm coming now.")),
        ok('got-it', u('<there>ね。わかった。', '<there> ne. wakatta', '<There>. Got it.'), 'waving', [], 'casual'),
        meh('coming-stiff', u('<there>ですね。{今|いま}{行|い}きます。', '<there> desu ne. ima ikimasu', "<There>, right? I'm coming now."), 'waving', STIFF, ['ima-ikimasu']),
      ],
      ['The place, ね, and 今行きます as friends say it.', 'ima-ikimasu', '<there>ね。…'],
      rescue(u('<there>だよ。{動|うご}かないで{待|ま}ってるね。', '<there> da yo. ugokanaide matteru ne', "I'm <there>. I'll stay put and wait."), 'waving'),
      { keys: ['<there>'] },
    ),
    partner('waving', u('{手|て}、{振|ふ}ってるよ！ {見|み}える？', 'te, futteru yo! mieru', "I'm waving! Can you see me?"), 'see-you-now'),
    learner(
      'see-you-now',
      'There! Tell Yui you can see them',
      [
        ...say('see', 'found-you', [], u('あ、{見|み}えた！', 'a, mieta', 'Oh, there you are!'), u('うん、{見|み}えた！', 'un, mieta', 'Yes, I see you!'), u('{見|み}えるよ！', 'mieru yo', 'I can see you!'), u('あ、いた！', 'a, ita', 'Oh, there you are!')),
      ],
      ['見える is “can be seen”. The moment you spot them: 見えた!', null, 'あ、{見|み}…'],
      rescue(u('こっち、こっち！', 'kotchi, kotchi', 'Over here!'), 'found-you'),
    ),
    partner('found-you', u('よかった！ じゃあ、{行|い}こうか。', 'yokatta! jaa, ikou ka', 'Great! Shall we go, then?'), null),

    partner('yui-ill', u('ごめん、{今日|きょう}ちょっと{熱|ねつ}があって…。', 'gomen, kyou chotto netsu ga atte', "I'm sorry, I've got a bit of a temperature today…"), 'you-ok', { simpler: u('{熱|ねつ}があるんだ。', 'netsu ga aru nda', "I've got a temperature.") }),
    learner(
      'you-ok',
      'Poor Yui. Ask if they’re all right',
      [
        ...say('ok', 'another-day', [], u('え、{大丈夫|だいじょうぶ}？', 'e, daijoubu', 'Oh no, are you all right?'), u('{大丈夫|だいじょうぶ}？', 'daijoubu', 'Are you all right?'), u('え、{大丈夫|だいじょうぶ}？ {無理|むり}しないで。', 'e, daijoubu? muri shinaide', "Oh no, are you all right? Don't push yourself."), u('{無理|むり}しないでね。', 'muri shinaide ne', "Don't push yourself.")),
        meh('ok-stiff', u('{大丈夫|だいじょうぶ}ですか？', 'daijoubu desu ka', 'Are you all right?'), 'another-day', STIFF),
      ],
      ['The word you know from the till, as a question.', null, 'え、{大|だい}…'],
      rescue(u('うん、{寝|ね}てれば{治|なお}ると{思|おも}う。', 'un, netereba naoru to omou', "Yeah, I think I'll be fine if I sleep."), 'another-day'),
    ),
    partner('another-day', u('うん、ありがとう。{今日|きょう}は{行|い}けないけど、<newDay>はどう？', 'un, arigatou. kyou wa ikenai kedo, <newDay> wa dou', "Yeah, thanks. I can't make it today, but how about <newDay>?"), 'new-day', { simpler: u('<newDay>はどう？', '<newDay> wa dou', 'How about <newDay>?') }),
    learner(
      'new-day',
      'Yui suggests another day. That works for you',
      [
        ...say('day', 'get-well', [], u('<newDay>ね。いいよ。', '<newDay> ne. ii yo', '<NewDay>. Sure.'), u('うん、<newDay>にしよう。', 'un, <newDay> ni shiyou', "Yeah, let's make it <newDay>."), u('<newDay>、{大丈夫|だいじょうぶ}だよ。', '<newDay>, daijoubu da yo', '<NewDay> is fine.'), u('いいよ、<newDay>ね。', 'ii yo, <newDay> ne', 'Sure, <newDay>.')),
        meh('day-stiff', u('<newDay>で{大丈夫|だいじょうぶ}です。', '<newDay> de daijoubu desu', '<NewDay> is fine.'), 'get-well', STIFF),
      ],
      ['Say the day back, ね, and “sure”: いいよ.', null, '<newDay>ね。…'],
      rescue(u('じゃあ、<newDay>にしよう。', 'jaa, <newDay> ni shiyou', "Let's make it <newDay>, then."), 'get-well'),
      { keys: ['<newDay>'] },
    ),
    partner('get-well', u('よかった。{本当|ほんとう}にごめんね。', 'yokatta. hontou ni gomen ne', "Great. I'm really sorry."), 'take-care'),
    learner(
      'take-care',
      'No need for sorry. Wish Yui well',
      [
        ...say('well', null, [], u('{全然|ぜんぜん}いいよ。お{大事|だいじ}にね。', 'zenzen ii yo. odaiji ni ne', "Don't worry about it. Get well soon."), u('お{大事|だいじ}にね。', 'odaiji ni ne', 'Get well soon.'), u('{気|き}にしないで。お{大事|だいじ}に。', 'ki ni shinaide. odaiji ni', "Don't worry. Get well soon."), u('ゆっくり{休|やす}んでね。', 'yukkuri yasunde ne', 'Get plenty of rest.')),
      ],
      ['What the pharmacist says when you leave, with ね.', null, 'お{大事|だいじ}…'],
      rescue(u('じゃあ、またね。', 'jaa, mata ne', 'See you, then.'), null),
    ),
  ],
  twists: [
    { id: 'yui-late', briefing: 'You’re on time, for once. Then your phone rings.', startTurnId: 'yui-late' },
    { id: 'cant-find', briefing: 'You’re both at the station, and you can’t see each other.', startTurnId: 'cant-see-you' },
    { id: 'not-today', briefing: 'You’re putting your coat on when Yui rings, sounding hoarse.', startTurnId: 'yui-ill' },
  ],
};

export default runningLate;
