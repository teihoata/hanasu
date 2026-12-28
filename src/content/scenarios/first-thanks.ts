import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const firstThanks: Scenario = {
  id: 'first-thanks',
  briefing: 'On a bench in the park. Someone helps you, and then it is your turn to be the clumsy one.',
  partner: { name: '{佐藤|さとう}さん', role: 'Someone on the bench', register: 'polite' },
  registerNote: 'They speak polite Japanese. Two phrases are all you need: thank you, and sorry.',
  tips: [
    'すみません is sorry, and also “excuse me”, and sometimes thank you for the trouble.',
    'A small bow of the head goes with both.',
  ],
  slots: [
    slot('thing', v('かばん', 'kaban', 'bag'), v('かさ', 'kasa', 'umbrella'), v('{鍵|かぎ}', 'kagi', 'key'), v('ハンカチ', 'hankachi', 'handkerchief')),
    slot('drink', v('コーヒー', 'koohii', 'coffee'), v('お{茶|ちゃ}', 'ocha', 'tea'), v('お{水|みず}', 'omizu', 'water')),
  ],
  introduces: [
    chunk('arigatou-gozaimasu', 'ありがとうございます', 'arigatou gozaimasu', 'Thank you', 'ありがとう is thanks; ございます makes it polite.', [u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.')]),
    chunk('sumimasen', 'すみません', 'sumimasen', 'Sorry, or excuse me', 'One word for a small apology and for getting someone’s attention.', [u('すみません。', 'sumimasen', 'Sorry.')]),
  ],
  reviews: [],
  drills: [
    listenFor('catch-drop', ['arigatou-gozaimasu'], 'What has happened?', u('<thing>、{落|お}ちましたよ。', '<thing>, ochimashita yo', 'You dropped your <thing>.'), ['You dropped something', 'They want your seat', 'They are lost'], 0),
    shadow('shadow-thanks', ['arigatou-gozaimasu'], 'Say thank you.', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.')),
    shadow('shadow-sorry', ['sumimasen'], 'Say sorry.', u('すみません。', 'sumimasen', 'Sorry.')),
    build('build-thanks', ['arigatou-gozaimasu'], 'Thank them, politely.', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), ['ありがとう', 'ございます'], ['すみません'], 'ありがとう is the thanks. ございます added on the end makes it polite.'),
    swap('swap-sorry', ['sumimasen'], 'This time you bumped into them. Change the word.', '〜', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('すみません。', 'sumimasen', 'Sorry.')),
    respond('respond-drop', ['arigatou-gozaimasu'], 'They picked up your <thing>. Thank them.', u('はい、どうぞ。', 'hai, douzo', 'Here you are.'), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), [u('どうもありがとうございます。', 'doumo arigatou gozaimasu', 'Thank you very much.')], 8),
  ],
  recalls: [
    recall('door', ['arigatou-gozaimasu'], 'A stranger holds the door open for you.', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), [u('すみません。', 'sumimasen', 'Thank you for the trouble.')]),
    recall('gift', ['arigatou-gozaimasu'], 'A friend hands you a small present.', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.')),
    recall('bump', ['sumimasen'], 'On a crowded train you step on someone’s foot.', u('すみません。', 'sumimasen', 'Sorry.'), [u('あ、すみません。', 'a, sumimasen', 'Oh, sorry.')]),
    recall('attention', ['sumimasen'], 'You want to get a waiter to look your way.', u('すみません。', 'sumimasen', 'Excuse me.')),
  ],
  startTurnId: 'drop',
  turns: [
    partner('drop', u('すみません、<thing>が{落|お}ちましたよ。', 'sumimasen, <thing> ga ochimashita yo', 'Excuse me, you dropped your <thing>.'), 'thank', {
      variants: [u('あ、<thing>、{落|お}ちましたよ。', 'a, <thing>, ochimashita yo', 'Oh, your <thing> fell.')],
      simpler: u('<thing>です。どうぞ。', '<thing> desu. douzo', 'Your <thing>. Here.'),
    }),
    learner(
      'thank',
      'They have picked it up for you. Thank them',
      [
        ...oks('thanks', 'spill', ['arigatou-gozaimasu'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('あ、ありがとうございます。', 'a, arigatou gozaimasu', 'Oh, thank you.'), u('どうもありがとうございます。', 'doumo arigatou gozaimasu', 'Thank you very much.'), u('すみません、ありがとうございます。', 'sumimasen, arigatou gozaimasu', 'Sorry for the trouble, thank you.')),
      ],
      ['Someone helped you.', 'arigatou-gozaimasu', 'ありがとう…'],
      rescue(u('どういたしまして。', 'douitashimashite', "You're welcome."), 'spill'),
    ),
    partner('spill', u('いいえ。あ、わたしの<drink>が！', 'iie. a, watashi no <drink> ga!', "Not at all. Oh! My <drink>!"), 'sorry', {
      simpler: u('<drink>が…。', '<drink> ga', 'My <drink>…'),
    }),
    learner(
      'sorry',
      'Your elbow caught their drink. Apologise',
      [
        ...oks('sorry', 'fine', ['sumimasen'], u('すみません。', 'sumimasen', "I'm sorry."), u('あ、すみません。', 'a, sumimasen', "Oh, I'm sorry."), u('すみません、すみません。', 'sumimasen, sumimasen', 'So sorry, so sorry.')),
        ok('gomen', u('ごめんなさい。', 'gomen nasai', "I'm sorry."), 'fine'),
      ],
      ['This time it is your fault.', 'sumimasen', 'すみ…'],
      rescue(u('{大丈夫|だいじょうぶ}ですよ。', 'daijoubu desu yo', "It's all right."), 'fine'),
    ),
    partner('fine', u('いいえ、{大丈夫|だいじょうぶ}ですよ。', 'iie, daijoubu desu yo', "Not at all, it's fine."), null),
    partner('seat', u('どうぞ、こちらに{座|すわ}ってください。', 'douzo, kochira ni suwatte kudasai', 'Please, sit here.'), 'thank-seat', { simpler: u('どうぞ。', 'douzo', 'Here you go.') }),
    learner(
      'thank-seat',
      'They are moving up to make room. Thank them',
      oks('thanks', 'spill', ['arigatou-gozaimasu'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('すみません、ありがとうございます。', 'sumimasen, arigatou gozaimasu', 'Sorry to trouble you, thank you.')),
      ['A kindness, so thanks.', 'arigatou-gozaimasu', 'ありがとう…'],
      rescue(u('どうぞ、どうぞ。', 'douzo, douzo', 'Please, please.'), 'spill'),
    ),
    partner('photo', u('すてきな<thing>ですね。', 'suteki na <thing> desu ne', "That's a lovely <thing>."), 'thank-praise', { simpler: u('いい<thing>ですね。', 'ii <thing> desu ne', 'Nice <thing>.') }),
    learner(
      'thank-praise',
      'That was a kind word. Thank them',
      oks('thanks', 'spill', ['arigatou-gozaimasu'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('あ、ありがとうございます。', 'a, arigatou gozaimasu', 'Oh, thank you.')),
      ['Someone said something nice.', 'arigatou-gozaimasu', 'ありがとう…'],
      rescue(u('いえいえ。', 'ieie', 'Not at all.'), 'spill'),
    ),
    partner('late', u('お{待|ま}たせしました。はい、<drink>です。', 'omatase shimashita. hai, <drink> desu', 'Sorry to keep you. Here is a <drink>.'), 'thank-drink', { simpler: u('<drink>です。どうぞ。', '<drink> desu. douzo', 'A <drink>. Here.') }),
    learner(
      'thank-drink',
      'They fetched you a drink. Thank them',
      oks('thanks', 'spill-again', ['arigatou-gozaimasu'], u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('すみません、ありがとうございます。', 'sumimasen, arigatou gozaimasu', 'Sorry for the trouble, thank you.')),
      ['A kindness, so thanks.', 'arigatou-gozaimasu', 'ありがとう…'],
      rescue(u('どうぞ。', 'douzo', 'Here you go.'), 'spill-again'),
    ),
    partner('spill-again', u('あ、{気|き}をつけてください。', 'a, ki wo tsukete kudasai', 'Oh, do be careful.'), 'sorry', { simpler: u('あ！', 'a!', 'Oh!') }),
  ],
  twists: [
    { id: 'seat', briefing: 'The benches are full and someone makes room for you.', startTurnId: 'seat' },
    { id: 'praise', briefing: 'Someone likes what you are carrying.', startTurnId: 'photo' },
    { id: 'drink', briefing: 'A friendly stranger comes back with a drink for you.', startTurnId: 'late' },
  ],
};

export default firstThanks;
