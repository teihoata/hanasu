import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const yes = u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.');
const no = u('いいえ、{大丈夫|だいじょうぶ}です。', 'iie, daijoubu desu', "No, I'm fine, thank you.");

const accept = (next: string | null) => [
  ...oks('yes', next, ['onegaishimasu'], yes, u('お{願|ねが}いします。', 'onegaishimasu', 'Please.')),
  meh('hai', u('はい。', 'hai', 'Yes.'), next, 'It works. はい、お願いします sounds warmer and finished.'),
];
const decline = (next: string | null) => [
  ...oks('no', next, ['daijoubu-desu'], no, u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thank you."), u('いえ、{大丈夫|だいじょうぶ}です。', 'ie, daijoubu desu', "No, I'm fine, thank you.")),
  meh('iie', u('いいえ。', 'iie', 'No.'), next, 'Clear, though a bare いいえ is a little stiff. 大丈夫です is softer.'),
];

const firstYes: Scenario = {
  id: 'first-yes',
  briefing: 'A friend’s mother is looking after you. She offers things: take one, and politely turn the other down.',
  partner: { name: 'お{母|かあ}さん', role: 'Your friend’s mother', register: 'polite' },
  registerNote: 'She speaks polite Japanese. Yes please and no thank you are all you need.',
  tips: [
    '大丈夫です (literally “it’s all right”) is how people say no thank you.',
    'Offers often come twice. Turning one down the first time is fine.',
  ],
  slots: [
    slot('drink', v('お{茶|ちゃ}', 'ocha', 'tea'), v('お{水|みず}', 'omizu', 'water'), v('コーヒー', 'koohii', 'coffee'), v('ジュース', 'juusu', 'juice')),
    slot('snack', v('お{菓子|かし}', 'okashi', 'sweets'), v('ケーキ', 'keeki', 'cake'), v('りんご', 'ringo', 'apple'), v('パン', 'pan', 'bread'), v('いちご', 'ichigo', 'strawberries')),
  ],
  introduces: [
    chunk('onegaishimasu', 'お{願|ねが}いします', 'onegaishimasu', 'Yes please', 'Say はい, “yes”, then this. It is how you accept an offer; はい alone sounds unfinished.', [yes]),
    chunk('daijoubu-desu', '〜は{大丈夫|だいじょうぶ}です', '〜 wa daijoubu desu', "I'm fine without 〜", '大丈夫 means “all right” and です makes it polite. It is the soft way to say no; name the thing first, with は, if you like.', [u('お{茶|ちゃ}は{大丈夫|だいじょうぶ}です。', 'ocha wa daijoubu desu', "I'm fine for tea, thank you.")]),
  ],
  reviews: ['arigatou-gozaimasu'],
  drills: [
    listenFor('catch-offer', ['onegaishimasu'], 'What are you being offered?', u('<drink>、{飲|の}みますか？', '<drink>, nomimasu ka', 'Would you like some <drink>?'), ['Something to drink', 'A seat', 'A bag'], 0),
    shadow('shadow-yes', ['onegaishimasu'], 'Say yes, please.', yes),
    shadow('shadow-no', ['daijoubu-desu'], 'Say no, thank you.', no),
    build('build-yes', ['onegaishimasu'], 'Accept politely.', yes, ['はい', '、', 'お{願|ねが}いします'], ['いいえ'], 'はい is yes. お願いします is please.'),
    build('build-no', ['daijoubu-desu'], 'Turn it down politely.', u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thank you."), ['{大丈夫|だいじょうぶ}', 'です'], ['ます'], '大丈夫 is “all right”, and です makes it polite.'),
    swap('swap-drink', ['daijoubu-desu'], 'Now it is water you don’t need.', '〜は{大丈夫|だいじょうぶ}です', u('お{茶|ちゃ}は{大丈夫|だいじょうぶ}です。', 'ocha wa daijoubu desu', "I'm fine for tea, thank you."), u('お{水|みず}は{大丈夫|だいじょうぶ}です。', 'omizu wa daijoubu desu', "I'm fine for water, thank you.")),
    respond('respond-yes', ['onegaishimasu'], 'You would love some. Answer.', u('<drink>、{飲|の}みますか？', '<drink>, nomimasu ka', 'Would you like some <drink>?'), yes, [u('お{願|ねが}いします。', 'onegaishimasu', 'Please.')], 8),
  ],
  recalls: [
    recall('yes-bag', ['onegaishimasu'], 'A shop asks if you would like a bag, and you would.', yes, [u('お{願|ねが}いします。', 'onegaishimasu', 'Please.')]),
    recall('yes-help', ['onegaishimasu'], 'Someone offers to help with your heavy case. Accept.', yes, [u('お{願|ねが}いします。', 'onegaishimasu', 'Please.')]),
    recall('no-seconds', ['daijoubu-desu'], 'You are full, and someone offers more. Turn it down.', u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thank you."), [no, u('いえ、{大丈夫|だいじょうぶ}です。', 'ie, daijoubu desu', "No, I'm fine.")]),
    recall('no-umbrella', ['daijoubu-desu'], 'A friend offers to lend you an umbrella, but you have one.', u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thank you."), [u('{大丈夫|だいじょうぶ}です。ありがとうございます。', 'daijoubu desu. arigatou gozaimasu', "I'm fine. Thank you."), u('ありがとうございます。{大丈夫|だいじょうぶ}です。', 'arigatou gozaimasu. daijoubu desu', "Thank you. I'm fine.")]),
  ],
  startTurnId: 'offer',
  turns: [
    partner('offer', u('<drink>、{飲|の}みますか？', '<drink>, nomimasu ka', 'Would you like some <drink>?'), 'take', { simpler: u('<drink>は？', '<drink> wa', '<Drink>?') }),
    learner('take', 'You would love some. Say yes, please', accept('more'), ['Accept it.', 'onegaishimasu', 'はい、…'], rescue(u('じゃあ、どうぞ。', 'jaa, douzo', 'Here you are, then.'), 'more')),
    partner('more', u('はい、どうぞ。<snack>も{食|た}べますか？', 'hai, douzo. <snack> mo tabemasu ka', 'Here you are. Some <snack> too?'), 'leave', { simpler: u('<snack>は？', '<snack> wa', '<Snack>?') }),
    learner('leave', 'You are too full. Turn it down politely', decline('ok'), ['Say no thank you, softly.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}…'], rescue(u('{大丈夫|だいじょうぶ}ですね。', 'daijoubu desu ne', "You're fine, then."), 'ok')),
    partner('ok', u('わかりました。ゆっくりしてくださいね。', 'wakarimashita. yukkuri shite kudasai ne', 'All right. Make yourself at home.'), null),

    partner('snack-first', u('<snack>、{食|た}べますか？', '<snack>, tabemasu ka', 'Would you like some <snack>?'), 'take-snack', { simpler: u('<snack>は？', '<snack> wa', '<Snack>?') }),
    learner('take-snack', 'It looks good. Accept', accept('then-drink'), ['Accept it.', 'onegaishimasu', 'はい、…'], rescue(u('じゃあ、どうぞ。', 'jaa, douzo', 'Here you are, then.'), 'then-drink')),
    partner('then-drink', u('はい、どうぞ。<drink>も{飲|の}みますか？', 'hai, douzo. <drink> mo nomimasu ka', 'Here you are. <Drink> too?'), 'leave-drink', { simpler: u('<drink>は？', '<drink> wa', '<Drink>?') }),
    learner('leave-drink', 'You are not thirsty. Turn it down politely', decline('ok'), ['Say no thank you, softly.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}…'], rescue(u('わかりました。', 'wakarimashita', 'All right.'), 'ok')),

    partner('full', u('<drink>、どうぞ。', '<drink>, douzo', 'Here, have some <drink>.'), 'no-thanks', { simpler: u('<drink>は？', '<drink> wa', '<Drink>?') }),
    learner('no-thanks', 'You have just had one. Turn it down politely', decline('then-snack'), ['Say no thank you, softly.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}…'], rescue(u('そうですか。', 'sou desu ka', 'I see.'), 'then-snack')),
    partner('then-snack', u('じゃあ、<snack>は{食|た}べますか？', 'jaa, <snack> wa tabemasu ka', 'Then how about some <snack>?'), 'yes-snack', { simpler: u('<snack>は？', '<snack> wa', '<Snack>?') }),
    learner('yes-snack', 'This one you want. Say yes, please', accept('ok'), ['Accept it.', 'onegaishimasu', 'はい、…'], rescue(u('はい、どうぞ。', 'hai, douzo', 'Here you are.'), 'ok')),

    partner('bag', u('この{袋|ふくろ}、{使|つか}いますか？', 'kono fukuro, tsukaimasu ka', 'Will you use this bag?'), 'take-bag', { simpler: u('{袋|ふくろ}は？', 'fukuro wa', 'A bag?') }),
    learner('take-bag', 'You do need it. Accept', accept('second-bag'), ['Accept it.', 'onegaishimasu', 'はい、…'], rescue(u('どうぞ。', 'douzo', 'Here.'), 'second-bag')),
    partner('second-bag', u('もう{一|ひと}つ、いりますか？', 'mou hitotsu, irimasu ka', 'Do you need another one?'), 'no-bag', { simpler: u('もう{一|ひと}つは？', 'mou hitotsu wa', 'Another?') }),
    learner('no-bag', 'One is enough. Turn it down politely', decline('ok'), ['Say no thank you, softly.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}…'], rescue(u('わかりました。', 'wakarimashita', 'All right.'), 'ok')),
  ],
  twists: [
    { id: 'snack-first', briefing: 'This time the plate comes round first.', startTurnId: 'snack-first' },
    { id: 'no-first', briefing: 'You have just had a drink, but you are still hungry.', startTurnId: 'full' },
    { id: 'bag', briefing: 'She is sending you home with leftovers.', startTurnId: 'bag' },
  ],
};

export default firstYes;
