import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const restaurant: Scenario = {
  id: 'restaurant',
  briefing: 'A ramen shop, just you and a friend. Get seats, order, and pay.',
  partner: { name: '{店員|てんいん}さん', role: 'Ramen shop staff', register: 'keigo' },
  registerNote: 'Ramen shop staff are brisk and loud, still polite. Short polite answers suit the room.',
  tips: [
    'Many ramen shops use a ticket machine (券売機) by the door: buy first, then sit.',
    'Slurping is fine. Eat while it is hot and give up your seat when done.',
    'Say ごちそうさまでした as you leave.',
  ],
  introduces: [
    chunk('nin-desu', '〜{人|にん}です', 'There are 〜 of us', 'One is ひとり and two is ふたり; from three it is さんにん.', [
      u('{二人|ふたり}です。', 'futari desu', 'Two of us.'),
    ]),
    chunk('osusume-wa', 'おすすめは{何|なん}ですか', 'What do you recommend?', 'Rescues you from a menu you cannot read.', [
      u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?'),
    ]),
    chunk('nuki-de', '〜{抜|ぬ}きでお{願|ねが}いします', 'Without 〜, please', 'For things you do not want in the dish.', [
      u('ねぎ{抜|ぬ}きでお{願|ねが}いします。', 'negi nuki de onegaishimasu', 'No spring onion, please.'),
    ]),
    chunk('okaikei', 'お{会計|かいけい}お{願|ねが}いします', 'The bill, please', 'Also お勘定. Do not wait for the bill to come by itself.', [
      u('お{会計|かいけい}お{願|ねが}いします。', 'okaikei onegaishimasu', 'The bill, please.'),
    ]),
  ],
  reviews: ['de-onegaishimasu', 'wo-hitotsu-kudasai'],
  drills: [
    listenFor('catch-people', ['nin-desu'], 'What are they asking?', u('{何名様|なんめいさま}ですか？', 'nanmeisama desu ka', 'How many of you?'), ['How many people', 'Your name', 'What to drink'], 0),
    shadow('shadow-recommend', ['osusume-wa'], 'Ask what is good.', u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?')),
    build('build-ramen', ['wo-hitotsu-kudasai'], 'Order one miso ramen.', u('{味噌|みそ}ラーメンを{一|ひと}つください。', 'miso raamen wo hitotsu kudasai', 'One miso ramen, please.'), ['{味噌|みそ}ラーメン', 'を', '{一|ひと}つ', 'ください'], ['は', 'に'], 'Thing, を, number, ください.', [u('{味噌|みそ}ラーメンをお{願|ねが}いします。', 'miso raamen wo onegaishimasu', 'A miso ramen, please.')]),
    build('build-without', ['nuki-de'], 'Ask for it without egg.', u('{卵|たまご}{抜|ぬ}きでお{願|ねが}いします。', 'tamago nuki de onegaishimasu', 'No egg, please.'), ['{卵|たまご}', '{抜|ぬ}き', 'で', 'お{願|ねが}いします'], ['を', 'の'], '抜き sticks to the thing, and で says how you want it.'),
    swap('swap-people', ['nin-desu'], 'This time there are three of you.', '〜{人|にん}です', u('{二人|ふたり}です。', 'futari desu', 'Two of us.'), u('{三人|さんにん}です。', 'sannin desu', 'Three of us.')),
    respond('respond-firm', ['de-onegaishimasu'], 'You like your noodles firm.', u('{麺|めん}の{硬|かた}さは？', 'men no katasa wa', 'How firm would you like the noodles?'), u('{硬|かた}めでお{願|ねが}いします。', 'katame de onegaishimasu', 'Firm, please.'), [u('{硬|かた}めで。', 'katame de', 'Firm.')]),
  ],
  startTurnId: 'how-many',
  turns: [
    partner('how-many', u('いらっしゃいませ！{何名様|なんめいさま}ですか？', 'irasshaimase! nanmeisama desu ka', 'Welcome! How many of you?'), 'answer-many', { simpler: u('{何人|なんにん}ですか？', 'nannin desu ka', 'How many people?') }),
    learner(
      'answer-many',
      'Say there are two of you',
      [
        ok('two', u('{二人|ふたり}です。', 'futari desu', 'Two of us.'), 'seat', ['nin-desu']),
      ],
      ['Just the number of people and です.', 'nin-desu', 'ふた…'],
      rescue(u('{二名様|にめいさま}ですね。', 'nimeisama desu ne', 'Two, is it?'), 'seat'),
    ),
    partner('seat', u('カウンターへどうぞ。ご{注文|ちゅうもん}がお{決|き}まりでしたらどうぞ。', 'kauntaa e douzo. gochuumon ga okimari deshitara douzo', 'To the counter, please. Order when you are ready.'), 'recommend'),
    learner(
      'recommend',
      'Ask what they recommend',
      [
        ok('osusume', u('おすすめは{何|なん}ですか？', 'osusume wa nan desu ka', 'What do you recommend?'), 'miso', ['osusume-wa']),
        ok('which', u('どれがおすすめですか？', 'dore ga osusume desu ka', 'Which one do you recommend?'), 'miso', ['osusume-wa']),
      ],
      ['Ask for their recommendation.', 'osusume-wa', 'おすすめ…'],
      rescue(u('{味噌|みそ}がおすすめですよ。', 'miso ga osusume desu yo', 'I recommend the miso.'), 'miso'),
    ),
    partner('miso', u('{味噌|みそ}ラーメンが{一番|いちばん}{人気|にんき}です。', 'miso raamen ga ichiban ninki desu', 'The miso ramen is the most popular.'), 'order'),
    learner(
      'order',
      'Order two of the miso ramen',
      [
        ok('two-miso', u('じゃあ、それを{二|ふた}つください。', 'jaa, sore wo futatsu kudasai', "Two of those, then."), 'leek', ['wo-hitotsu-kudasai']),
        ok('two-miso-full', u('{味噌|みそ}ラーメンを{二|ふた}つお{願|ねが}いします。', 'miso raamen wo futatsu onegaishimasu', 'Two miso ramen, please.'), 'leek', ['wo-hitotsu-kudasai']),
      ],
      ['“Then, two of those.”', 'wo-hitotsu-kudasai', 'じゃあ、それを…'],
      rescue(u('{味噌|みそ}{二丁|にちょう}ですね。', 'miso nichou desu ne', 'Two miso, then.'), 'leek'),
    ),
    partner('leek', u('ねぎは{大丈夫|だいじょうぶ}ですか？', 'negi wa daijoubu desu ka', 'Are spring onions all right?'), 'answer-leek'),
    learner(
      'answer-leek',
      'Say they are fine, or leave them out',
      [
        ok('fine', u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, that's fine."), 'serve'),
        ok('without', u('ねぎ{抜|ぬ}きでお{願|ねが}いします。', 'negi nuki de onegaishimasu', 'No spring onion, please.'), 'serve', ['nuki-de']),
      ],
      ['Accept, or ask for it without.', 'nuki-de', 'ねぎ…'],
      rescue(u('では、そのままお{作|つく}りします。', 'dewa, sono mama otsukuri shimasu', "I'll make it as it comes."), 'serve'),
    ),
    partner('serve', u('お{待|ま}たせしました。ごゆっくりどうぞ。', 'omatase shimashita. goyukkuri douzo', 'Sorry to keep you. Enjoy.'), 'bill'),
    learner(
      'bill',
      'You have finished. Ask to pay',
      [
        ok('kaikei', u('お{会計|かいけい}お{願|ねが}いします。', 'okaikei onegaishimasu', 'The bill, please.'), 'total', ['okaikei']),
        ok('kanjou', u('お{勘定|かんじょう}お{願|ねが}いします。', 'okanjou onegaishimasu', 'The bill, please.'), 'total', ['okaikei']),
      ],
      ['Ask for the bill.', 'okaikei', 'お{会計|かいけい}…'],
      rescue(u('お{会計|かいけい}ですね。', 'okaikei desu ne', 'The bill, is it?'), 'total'),
    ),
    partner('total', u('{二千円|にせんえん}になります。ありがとうございました！', 'nisen en ni narimasu. arigatou gozaimashita', 'That will be 2,000 yen. Thank you!'), null),
    partner('sold-out', u('すみません、{味噌|みそ}は{売|う}り{切|き}れです。', 'sumimasen, miso wa urikire desu', "Sorry, the miso is sold out."), 'instead'),
    learner(
      'instead',
      'Have the soy sauce one instead',
      [
        ok('shoyu', u('じゃあ、{醤油|しょうゆ}でお{願|ねが}いします。', 'jaa, shouyu de onegaishimasu', 'Soy sauce then, please.'), 'leek', ['de-onegaishimasu']),
        ok('shoyu-two', u('じゃあ、{醤油|しょうゆ}ラーメンを{二|ふた}つください。', 'jaa, shouyu raamen wo futatsu kudasai', 'Two soy sauce ramen, then.'), 'leek', ['wo-hitotsu-kudasai']),
      ],
      ['“Then, soy sauce, please.”', 'de-onegaishimasu', 'じゃあ、{醤油|しょうゆ}…'],
      rescue(u('{醤油|しょうゆ}でご{用意|ようい}します。', 'shouyu de goyoui shimasu', "I'll make it soy sauce."), 'leek'),
    ),
  ],
  twists: [{ id: 'sold-out', briefing: 'The one you wanted has sold out.', startTurnId: 'sold-out' }],
};

export default restaurant;
