import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const again = u('もう{一度|いちど}お{願|ねが}いします。', 'mou ichido onegaishimasu', 'Once more, please.');
const slowly = u('ゆっくりお{願|ねが}いします。', 'yukkuri onegaishimasu', 'Slowly, please.');
const lost = u('すみません、わかりません。', 'sumimasen, wakarimasen', "Sorry, I don't understand.");

const askAgain = (next: string | null) => [
  ...oks('again', next, ['mou-ichido'], again, u('すみません、もう{一度|いちど}お{願|ねが}いします。', 'sumimasen, mou ichido onegaishimasu', 'Sorry, once more, please.'), u('もう{一度|いちど}いいですか？', 'mou ichido ii desu ka', 'Could I have that once more?')),
];
const askSlow = (next: string | null) => [
  ...oks('slow', next, ['yukkuri'], slowly, u('すみません、ゆっくりお{願|ねが}いします。', 'sumimasen, yukkuri onegaishimasu', 'Sorry, slowly, please.'), u('ゆっくり{話|はな}してください。', 'yukkuri hanashite kudasai', 'Please speak slowly.'), u('もう{一度|いちど}、ゆっくりお{願|ねが}いします。', 'mou ichido, yukkuri onegaishimasu', 'Once more, slowly, please.')),
];
const admit = (next: string | null) => [
  ...oks('lost', next, ['wakarimasen'], lost, u('わかりません。', 'wakarimasen', "I don't understand."), u('すみません、ちょっとわかりません。', 'sumimasen, chotto wakarimasen', "Sorry, I don't quite understand.")),
];

const firstAgain: Scenario = {
  id: 'first-again',
  briefing: 'Someone asks you something in the street and it goes straight past you. That is fine: ask for another go.',
  partner: { name: '{通|とお}りがかりの{人|ひと}', role: 'A passer-by', register: 'polite' },
  registerNote: 'They speak polite Japanese. You don’t need to understand the question, only to say you didn’t.',
  tips: [
    'Nobody minds being asked again. It is far better than a nod that means nothing.',
    'Hold up one finger as you say もう一度, “one more time”.',
  ],
  slots: [
    slot(
      'question',
      v('この{辺|へん}に{銀行|ぎんこう}はありますか', 'kono hen ni ginkou wa arimasu ka', 'Is there a bank around here?'),
      v('すみません、{今|いま}{何時|なんじ}ですか', 'sumimasen, ima nanji desu ka', 'Excuse me, what time is it?'),
      v('このバスは{駅|えき}に{行|い}きますか', 'kono basu wa eki ni ikimasu ka', 'Does this bus go to the station?'),
      v('{郵便局|ゆうびんきょく}はまだ{開|あ}いていますか', 'yuubinkyoku wa mada aite imasu ka', 'Is the post office still open?'),
      v('このエレベーターは{上|うえ}に{行|い}きますか', 'kono erebeetaa wa ue ni ikimasu ka', 'Is this lift going up?'),
    ),
    slot('call', v('あの', 'ano', 'um'), v('ちょっといいですか', 'chotto ii desu ka', 'have you got a moment?'), v('すみません', 'sumimasen', 'excuse me')),
  ],
  introduces: [
    chunk('mou-ichido', 'もう{一度|いちど}お{願|ねが}いします', 'mou ichido onegaishimasu', 'Once more, please', 'もう一度 is “one more time”, and お願いします is please.', [again]),
    chunk('yukkuri', 'ゆっくりお{願|ねが}いします', 'yukkuri onegaishimasu', 'Slowly, please', 'ゆっくり is “slowly”, and お願いします is please.', [slowly]),
    chunk('wakarimasen', 'わかりません', 'wakarimasen', "I don't understand", 'わかります is “I understand”; ません on the end turns it into “don’t”.', [u('わかりません。', 'wakarimasen', "I don't understand.")]),
  ],
  reviews: ['sumimasen', 'onegaishimasu', 'arigatou-gozaimasu'],
  drills: [
    listenFor('catch-slow', ['yukkuri'], 'What are they offering to do?', u('ゆっくり{言|い}いますね。', 'yukkuri iimasu ne', "I'll say it slowly."), ['Say it slowly', 'Say it in English', 'Leave you alone'], 0),
    shadow('shadow-again', ['mou-ichido'], 'Ask to hear it again.', again),
    shadow('shadow-slow', ['yukkuri'], 'Ask them to slow down.', slowly),
    shadow('shadow-lost', ['wakarimasen'], 'Say you don’t understand.', lost),
    build('build-again', ['mou-ichido'], 'Ask for it once more.', again, ['もう{一度|いちど}', 'お{願|ねが}いします'], ['ゆっくり'], '“One more time”, then “please”.'),
    swap('swap-slow', ['yukkuri'], 'Now ask for it slower.', '〜お{願|ねが}いします', again, slowly),
    respond('respond-lost', ['wakarimasen'], 'That meant nothing to you. Say so.', u('<question>？', '<question>?', '<question:jp>'), lost, [u('わかりません。', 'wakarimasen', "I don't understand.")], 8),
  ],
  recalls: [
    recall('again-name', ['mou-ichido'], 'You missed someone’s name. Ask to hear it once more.', again, [u('すみません、もう{一度|いちど}お{願|ねが}いします。', 'sumimasen, mou ichido onegaishimasu', 'Sorry, once more, please.')]),
    recall('again-phone', ['mou-ichido'], 'A crackly phone call. You caught none of it.', again, [u('すみません、もう{一度|いちど}お{願|ねが}いします。', 'sumimasen, mou ichido onegaishimasu', 'Sorry, once more, please.')]),
    recall('slow-shop', ['yukkuri'], 'A shop assistant is talking very fast.', slowly, [u('すみません、ゆっくりお{願|ねが}いします。', 'sumimasen, yukkuri onegaishimasu', 'Sorry, slowly, please.')]),
    recall('slow-directions', ['yukkuri'], 'Someone is rattling off directions.', slowly, [u('すみません、ゆっくりお{願|ねが}いします。', 'sumimasen, yukkuri onegaishimasu', 'Sorry, slowly, please.')]),
    recall('lost-form', ['wakarimasen'], 'You are asked about a form, and it is beyond you.', lost, [u('わかりません。', 'wakarimasen', "I don't understand.")]),
    recall('lost-quiz', ['wakarimasen'], 'A child asks you a riddle in quick Japanese.', lost, [u('わかりません。', 'wakarimasen', "I don't understand.")]),
  ],
  startTurnId: 'ask',
  turns: [
    partner('ask', u('<call>、<question>？', '<call>, <question>?', '<Call>. <question:jp>'), 'first-go', { simpler: u('<question>？', '<question>?', '<question:jp>') }),
    learner('first-go', 'You caught none of it. Ask to hear it again', askAgain('repeat'), ['Ask for one more time.', 'mou-ichido', 'もう…'], rescue(u('もう{一度|いちど}{言|い}いますね。', 'mou ichido iimasu ne', "I'll say it again."), 'repeat')),
    partner('repeat', u('はい。<question>？', 'hai. <question>?', 'Sure. <question:jp>'), 'second-go', { simpler: u('<question>？', '<question>?', '<question:jp>') }),
    learner('second-go', 'Still too fast. Ask them to go slowly', askSlow('slow'), ['Ask for it slower.', 'yukkuri', 'ゆっくり…'], rescue(u('ゆっくり{言|い}いますね。', 'yukkuri iimasu ne', "I'll say it slowly."), 'slow')),
    partner('slow', u('わかりました。ゆっくり{言|い}いますね。<question>？', 'wakarimashita. yukkuri iimasu ne. <question>?', "All right, slowly. <question:jp>"), 'third-go', { simpler: u('<question>？', '<question>?', '<question:jp>') }),
    learner('third-go', 'You still don’t understand. Say so, kindly', admit('thanks'), ['It is fine to say you don’t follow.', 'wakarimasen', 'すみません、わか…'], rescue(u('そうですか。', 'sou desu ka', 'I see.'), 'thanks')),
    partner('thanks', u('そうですか。ありがとうございました。', 'sou desu ka. arigatou gozaimashita', 'I see. Thank you anyway.'), null),

    partner('fast', u('<call>。<question>？', '<call>. <question>?', '<Call>. <question:jp>'), 'go-slow', { simpler: u('<question>？', '<question>?', '<question:jp>') }),
    learner('go-slow', 'Too fast. Ask them to go slowly', askSlow('slow'), ['Ask for it slower.', 'yukkuri', 'ゆっくり…'], rescue(u('ゆっくり{言|い}いますね。', 'yukkuri iimasu ne', "I'll say it slowly."), 'slow')),

    partner('mumble', u('<question>？ あ、<call>…。', '<question>? a, <call>...', '<question:jp> Oh, <call>…'), 'say-lost', { simpler: u('<question>？', '<question>?', '<question:jp>') }),
    learner('say-lost', 'You don’t understand. Say so', admit('try'), ['Say you don’t follow.', 'wakarimasen', 'すみません、わか…'], rescue(u('じゃあ、もう{一度|いちど}{言|い}います。', 'jaa, mou ichido iimasu', "I'll say it again, then."), 'try')),
    partner('try', u('じゃあ、もう{一度|いちど}{言|い}いますね。<question>？', 'jaa, mou ichido iimasu ne. <question>?', "I'll say it once more. <question:jp>"), 'second-go', { simpler: u('<question>？', '<question>?', '<question:jp>') }),

    partner('quiet', u('<call>、<question>…？', '<call>, <question>...?', '<Call>. <question:jp>'), 'hear-again', { simpler: u('<question>？', '<question>?', '<question:jp>') }),
    learner('hear-again', 'A truck went past. Ask to hear it again', askAgain('slow'), ['Ask for one more time.', 'mou-ichido', 'もう…'], rescue(u('もう{一度|いちど}{言|い}いますね。', 'mou ichido iimasu ne', "I'll say it again."), 'slow')),
  ],
  twists: [
    { id: 'fast', briefing: 'This one talks very fast from the start.', startTurnId: 'fast' },
    { id: 'mumble', briefing: 'They mumble into their scarf.', startTurnId: 'mumble' },
    { id: 'truck', briefing: 'A truck goes by just as they speak.', startTurnId: 'quiet' },
  ],
};

export default firstAgain;
