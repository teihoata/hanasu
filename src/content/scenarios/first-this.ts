import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v } from '../helpers.js';

const price = (jp: string, romaji: string, en: string) => v(jp, romaji, en);
const howMuch = u('これはいくらですか？', 'kore wa ikura desu ka', 'How much is this?');
const thisOne = u('これをください。', 'kore wo kudasai', "I'll have this one, please.");
const thatOne = u('それをください。', 'sore wo kudasai', "I'll have that one, please.");

const askPrice = (next: string) => [
  ...oks('how-much', next, ['ikura-desu-ka'], u('いくらですか？', 'ikura desu ka', 'How much is it?'), howMuch, u('これ、いくらですか？', 'kore, ikura desu ka', 'This one, how much?')),
];
const takeThis = (next: string | null) => [
  ...oks('this', next, ['wo-kudasai'], thisOne, u('これ、ください。', 'kore, kudasai', 'This one, please.'), u('これをお{願|ねが}いします。', 'kore wo onegaishimasu', 'This one, please.')),
];
const takeThat = (next: string | null) => [
  ...oks('that', next, ['wo-kudasai'], thatOne, u('それ、ください。', 'sore, kudasai', 'That one, please.'), u('それをお{願|ねが}いします。', 'sore wo onegaishimasu', 'That one, please.')),
];
const check = (next: string) => [
  ...oks('check', next, [], u('<price>ですね。', '<price> desu ne', '<Price>, right?'), u('<price>ですね。わかりました。', '<price> desu ne. wakarimashita', '<Price>, right? All right.')),
  meh('bare', u('<price>。', '<price>', '<Price>.'), next, 'Clear. Adding ですね turns it into a friendly check.'),
];

const firstThis: Scenario = {
  id: 'first-this',
  briefing: 'At a little food stall. Point, ask how much, and buy.',
  partner: { name: 'お{店|みせ}の{人|ひと}', role: 'Stall keeper', register: 'polite' },
  registerNote: 'The stall keeper speaks polite Japanese. Prices are numbers and then 円, the yen.',
  tips: [
    'これ is the thing by you. それ is the thing by them. Point as you say it.',
    'Numbers: 一 ichi 1, 二 ni 2, 三 san 3, 四 yon 4, 五 go 5, 六 roku 6, 七 nana 7, 八 hachi 8, 九 kyuu 9, 十 juu 10.',
    '百 hyaku is 100 and 千 sen is 1,000. Some sounds change: 三百 is “sanbyaku”, 六百 “roppyaku”, 八百 “happyaku”.',
    '円 (“en”) on the end is yen. いくら is “how much”.',
  ],
  slots: [
    slot('food', v('パン', 'pan', 'bread roll'), v('りんご', 'ringo', 'apple'), v('おにぎり', 'onigiri', 'rice ball'), v('ケーキ', 'keeki', 'cake')),
    slot('price', price('{百円|ひゃくえん}', 'hyaku en', '100 yen'), price('{二百円|にひゃくえん}', 'nihyaku en', '200 yen'), price('{三百円|さんびゃくえん}', 'sanbyaku en', '300 yen'), price('{五百円|ごひゃくえん}', 'gohyaku en', '500 yen'), price('{六百円|ろっぴゃくえん}', 'roppyaku en', '600 yen'), price('{八百円|はっぴゃくえん}', 'happyaku en', '800 yen'), price('{千円|せんえん}', 'sen en', '1,000 yen')),
  ],
  introduces: [
    chunk('wo-kudasai', '〜をください', '〜 wo kudasai', '〜, please', 'Name the thing or point with これ, “this”, or それ, “that”. を shows it is what you want, and ください is “please give me”.', [thisOne]),
    chunk('ikura-desu-ka', 'いくらですか', 'ikura desu ka', 'How much is it?', 'いくら is “how much”; ですか on the end makes it a polite question.', [u('いくらですか？', 'ikura desu ka', 'How much is it?')]),
  ],
  reviews: ['arigatou-gozaimasu', 'desu-ne', 'onegaishimasu'],
  drills: [
    listenFor('catch-price', ['ikura-desu-ka'], 'How much is it?', u('{三百円|さんびゃくえん}です。', 'sanbyaku en desu', "It's 300 yen."), ['300 yen', '100 yen', '800 yen'], 0),
    shadow('shadow-ikura', ['ikura-desu-ka'], 'Ask how much.', u('いくらですか？', 'ikura desu ka', 'How much is it?')),
    shadow('shadow-this', ['wo-kudasai'], 'Ask for the one by you.', thisOne),
    shadow('shadow-price', [], 'Say the price.', u('{三百円|さんびゃくえん}です。', 'sanbyaku en desu', "It's 300 yen.")),
    build('build-this', ['wo-kudasai'], 'Ask for the one by you.', thisOne, ['これ', 'を', 'ください'], ['は', 'に'], 'を marks what you want.'),
    swap('swap-that', ['wo-kudasai'], 'Now you want the one by them.', '〜をください', thisOne, thatOne),
    respond('respond-price', ['ikura-desu-ka'], 'They hold it up. Ask how much.', u('おいしい<food>ですよ。', 'oishii <food> desu yo', 'Lovely <food>.'), u('いくらですか？', 'ikura desu ka', 'How much is it?'), [howMuch], 8),
  ],
  recalls: [
    recall('this-bakery', ['wo-kudasai'], 'In a bakery, the one right in front of you looks good.', thisOne, [u('これ、ください。', 'kore, kudasai', 'This one, please.')]),
    recall('that-shop', ['wo-kudasai'], 'The one you want is behind the counter, next to the assistant.', thatOne, [u('それ、ください。', 'sore, kudasai', 'That one, please.')]),
    recall('price-market', ['ikura-desu-ka'], 'A market stall with no price tags. Ask.', u('いくらですか？', 'ikura desu ka', 'How much is it?'), [howMuch]),
    recall('price-museum', ['ikura-desu-ka'], 'At the entrance of a small museum. Ask what it costs.', u('いくらですか？', 'ikura desu ka', 'How much is it?')),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('いらっしゃいませ。おいしい<food>ですよ。', 'irasshaimase. oishii <food> desu yo', 'Welcome. Lovely <food>!'), 'ask', { simpler: u('<food>ですよ。', '<food> desu yo', 'It is <food>.') }),
    learner('ask', 'Ask how much it is', askPrice('tell'), ['Ask the price.', 'ikura-desu-ka', 'いくら…'], rescue(u('お{値段|ねだん}ですね。', 'onedan desu ne', 'The price, then.'), 'tell')),
    partner('tell', u('<price>です。', '<price> desu', "It's <price>."), 'repeat', { simpler: u('<price>。', '<price>', '<Price>.') }),
    learner('repeat', 'Check you heard the price: say it back', check('yes'), ['Say the number back, then ですね.', 'desu-ne', '<price>…'], rescue(u('<price>です。', '<price> desu', "It's <price>."), 'yes'), { keys: ['<price>'] }),
    partner('yes', u('はい、そうです。いかがですか？', 'hai, sou desu. ikaga desu ka', 'Yes, that is right. Would you like one?'), 'buy', { simpler: u('どうですか？', 'dou desu ka', 'How about it?') }),
    learner('buy', 'Buy it. Point: it is right by you', takeThis('thanks'), ['Point and ask for it.', 'wo-kudasai', 'これ…'], rescue(u('では、こちらですね。', 'dewa, kochira desu ne', 'This one, then.'), 'thanks')),
    partner('thanks', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), null),

    partner('far', u('<food>は{一|ひと}つ<price>です。', '<food> wa hitotsu <price> desu', '<Food> is <price> each.'), 'check-far', { simpler: u('<price>です。', '<price> desu', "It's <price>.") }),
    learner('check-far', 'Check you heard the price: say it back', check('want-that'), ['Say the number back, then ですね.', 'desu-ne', '<price>…'], rescue(u('<price>です。', '<price> desu', "It's <price>."), 'want-that'), { keys: ['<price>'] }),
    partner('want-that', u('はい、そうです。どれにしますか？', 'hai, sou desu. dore ni shimasu ka', 'Yes. Which would you like?'), 'take-that', { simpler: u('どれですか？', 'dore desu ka', 'Which one?') }),
    learner('take-that', 'You want the one next to them, not next to you', takeThat('thanks'), ['Point at theirs: それ.', 'wo-kudasai', 'それ…'], rescue(u('こちらですね。', 'kochira desu ne', 'This one, then.'), 'thanks')),

    partner('hold', u('これ、どうですか？', 'kore, dou desu ka', 'How about this?'), 'ask-held', { simpler: u('どうですか？', 'dou desu ka', 'How about it?') }),
    learner('ask-held', 'They are holding it. Ask how much that is', [...oks('how-much', 'tell-held', ['ikura-desu-ka'], u('それはいくらですか？', 'sore wa ikura desu ka', 'How much is that?'), u('いくらですか？', 'ikura desu ka', 'How much is it?'), u('それ、いくらですか？', 'sore, ikura desu ka', 'That one, how much?'))], ['Ask the price.', 'ikura-desu-ka', 'それは…'], rescue(u('お{値段|ねだん}ですね。', 'onedan desu ne', 'The price, then.'), 'tell-held')),
    partner('tell-held', u('<price>です。', '<price> desu', "It's <price>."), 'take-held', { simpler: u('<price>。', '<price>', '<Price>.') }),
    learner('take-held', 'It is theirs for now. Buy that one', takeThat('thanks'), ['それ is the one by them.', 'wo-kudasai', 'それ…'], rescue(u('こちらですね。', 'kochira desu ne', 'This one, then.'), 'thanks')),

    partner('sale', u('{今日|きょう}は<food>が<price>ですよ。', 'kyou wa <food> ga <price> desu yo', 'Today the <food> is <price>.'), 'check-sale', { simpler: u('<price>ですよ。', '<price> desu yo', "It's <price>.") }),
    learner('check-sale', 'Check you heard the price: say it back', check('sale-yes'), ['Say the number back, then ですね.', 'desu-ne', '<price>…'], rescue(u('<price>です。', '<price> desu', "It's <price>."), 'sale-yes'), { keys: ['<price>'] }),
    partner('sale-yes', u('はい。いかがですか？', 'hai. ikaga desu ka', 'Yes. Would you like one?'), 'buy'),
  ],
  twists: [
    { id: 'theirs', briefing: 'The one you want is over by the stall keeper.', startTurnId: 'far' },
    { id: 'held', briefing: 'The stall keeper holds one up to show you.', startTurnId: 'hold' },
    { id: 'sale', briefing: 'Today’s special is shouted out before you ask.', startTurnId: 'sale' },
  ],
};

export default firstThis;
