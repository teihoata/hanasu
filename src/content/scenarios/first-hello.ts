import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const firstHello: Scenario = {
  id: 'first-hello',
  briefing: 'You step outside and your neighbour is there. All you have to do is say hello, and goodbye.',
  partner: { name: '{田中|たなか}さん', role: 'Your neighbour', register: 'polite' },
  registerNote: 'Your neighbour speaks polite Japanese, ending in です. You only need the hello they used.',
  tips: [
    'Japanese has a hello for each part of the day: morning, daytime, evening.',
    'A small nod as you say it is enough. No handshake.',
    'ですね at the end means “isn’t it?”. They are just being friendly about the weather.',
  ],
  slots: [
    slot('greet', v('おはようございます', 'ohayou gozaimasu', 'good morning'), v('こんにちは', 'konnichiwa', 'hello'), v('こんばんは', 'konbanwa', 'good evening')),
    slot(
      'weather',
      v('{暑|あつ}い', 'atsui', 'hot'),
      v('{寒|さむ}い', 'samui', 'cold'),
      v('{涼|すず}しい', 'suzushii', 'cool'),
      v('{雨|あめ}', 'ame', 'rainy'),
    ),
  ],
  introduces: [
    chunk('ohayou-gozaimasu', 'おはようございます', 'ohayou gozaimasu', 'Good morning', 'Said until about 11 in the morning. ございます makes it polite.', [u('おはようございます。', 'ohayou gozaimasu', 'Good morning.')]),
    chunk('konnichiwa', 'こんにちは', 'konnichiwa', 'Hello', 'The daytime hello. The last sound is written は and said “wa”.', [u('こんにちは。', 'konnichiwa', 'Hello.')]),
    chunk('konbanwa', 'こんばんは', 'konbanwa', 'Good evening', 'The hello for after dark. It ends in “wa” too.', [u('こんばんは。', 'konbanwa', 'Good evening.')]),
    chunk('dewa-mata', 'では、また', 'dewa, mata', 'See you', 'では is “well then” and また is “again”. A light goodbye for someone you will see again.', [u('では、また。', 'dewa, mata', 'See you, then.')]),
  ],
  reviews: [],
  drills: [
    listenFor('catch-greet', ['konbanwa'], 'What time of day is it?', u('こんばんは。', 'konbanwa', 'Good evening.'), ['Morning', 'The middle of the day', 'Evening'], 2),
    shadow('shadow-morning', ['ohayou-gozaimasu'], 'Say good morning.', u('おはようございます。', 'ohayou gozaimasu', 'Good morning.')),
    shadow('shadow-hello', ['konnichiwa'], 'Say hello.', u('こんにちは。', 'konnichiwa', 'Hello.')),
    shadow('shadow-evening', ['konbanwa'], 'Say good evening.', u('こんばんは。', 'konbanwa', 'Good evening.')),
    shadow('shadow-bye', ['dewa-mata'], 'Say see you.', u('では、また。', 'dewa, mata', 'See you, then.')),
    build('build-morning', ['ohayou-gozaimasu'], 'Say good morning, politely.', u('おはようございます。', 'ohayou gozaimasu', 'Good morning.'), ['おはよう', 'ございます'], ['こんにちは'], 'おはよう is the hello. ございます added on the end makes it polite.'),
    swap('swap-evening', ['konbanwa'], 'It has got dark. Change the hello.', '〜', u('こんにちは。', 'konnichiwa', 'Hello.'), u('こんばんは。', 'konbanwa', 'Good evening.')),
    respond('respond-hello', ['konnichiwa'], 'Say the same hello back.', u('こんにちは。', 'konnichiwa', 'Hello.'), u('こんにちは。', 'konnichiwa', 'Hello.'), [], 8),
  ],
  recalls: [
    recall('morning-office', ['ohayou-gozaimasu'], 'It is 8 in the morning. You walk into work and see a colleague.', u('おはようございます。', 'ohayou gozaimasu', 'Good morning.')),
    recall('morning-inn', ['ohayou-gozaimasu'], 'You come down to breakfast at a small inn. Greet the host.', u('おはようございます。', 'ohayou gozaimasu', 'Good morning.')),
    recall('noon-shop', ['konnichiwa'], 'It is early afternoon. You open the door of a quiet little shop.', u('こんにちは。', 'konnichiwa', 'Hello.')),
    recall('noon-park', ['konnichiwa'], 'At lunchtime in the park, someone smiles at your dog.', u('こんにちは。', 'konnichiwa', 'Hello.')),
    recall('night-stairs', ['konbanwa'], 'It is 9 at night. You pass a neighbour on the stairs.', u('こんばんは。', 'konbanwa', 'Good evening.')),
    recall('night-bar', ['konbanwa'], 'You arrive at dinner with friends after dark.', u('こんばんは。', 'konbanwa', 'Good evening.')),
    recall('bye-street', ['dewa-mata'], 'You have been chatting with a neighbour. It is time to go.', u('では、また。', 'dewa, mata', 'See you, then.'), [u('また。', 'mata', 'See you.')]),
    recall('bye-class', ['dewa-mata'], 'Your class is over and you will see these people next week.', u('では、また。', 'dewa, mata', 'See you, then.'), [u('また{来週|らいしゅう}。', 'mata raishuu', 'See you next week.'), u('また。', 'mata', 'See you.')]),
  ],
  startTurnId: 'meet',
  turns: [
    partner('meet', u('<greet>。{今日|きょう}は<weather>ですね。', '<greet>. kyou wa <weather> desu ne', "<Greet>. It's <weather> today, isn't it?"), 'hello', {
      simpler: u('<greet>。', '<greet>', '<Greet>.'),
    }),
    learner(
      'hello',
      'Say the same hello back',
      [
        ...oks('same', 'bye', [], u('<greet>。', '<greet>', '<Greet>.'), u('<greet>。そうですね。', '<greet>. sou desu ne', '<Greet>. It is, isn’t it.')),
        ok('yes-same', u('はい、<greet>。', 'hai, <greet>', 'Yes, <greet>.'), 'bye'),
      ],
      ['Listen to which hello they used, and give it back.', null, '<greet>…'],
      rescue(u('<greet>。', '<greet>', '<Greet>.'), 'bye'),
      { keys: ['<greet>'] },
    ),
    partner('bye', u('では、また。', 'dewa, mata', 'Well, see you.'), 'say-bye', { simpler: u('また。', 'mata', 'See you.') }),
    learner(
      'say-bye',
      'Say goodbye',
      oks('bye', null, ['dewa-mata'], u('では、また。', 'dewa, mata', 'See you, then.'), u('また。', 'mata', 'See you.'), u('はい、また。', 'hai, mata', 'Yes, see you.')),
      ['They said “see you”. Say it back.', 'dewa-mata', 'では…'],
      rescue(u('また{今度|こんど}。', 'mata kondo', 'Till next time.'), null),
    ),
    partner('door', u('あ、<greet>。{今日|きょう}は<weather>ですね。', 'a, <greet>. kyou wa <weather> desu ne', "Oh, <greet>. It's <weather> today, isn't it?"), 'hello'),
    partner('stairs', u('<greet>。{本当|ほんとう}に<weather>ですね。', '<greet>. hontou ni <weather> desu ne', "<Greet>. It really is <weather>, isn't it?"), 'hello'),
    partner('long', u('<greet>。お{久|ひさ}しぶりです。', '<greet>. ohisashiburi desu', "<Greet>. It's been a while."), 'hello'),
  ],
  twists: [
    { id: 'door', briefing: 'Your neighbour is just coming out of their door.', startTurnId: 'door' },
    { id: 'stairs', briefing: 'You pass each other on the stairs.', startTurnId: 'stairs' },
    { id: 'long', briefing: 'You haven’t seen them for weeks. There are new words in what they say: only the hello matters.', startTurnId: 'long' },
  ],
};

export default firstHello;
