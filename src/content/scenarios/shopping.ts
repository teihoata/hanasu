import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const shopping: Scenario = {
  id: 'shopping',
  briefing: "You've found a jacket you like. Try it on, get the right size, and buy it.",
  partner: { name: '{店員|てんいん}さん', role: 'Shop assistant', register: 'keigo' },
  registerNote: 'Clothes shop staff use very polite keigo. Plain です and ます back is just right.',
  tips: ['Take your shoes off before stepping into a fitting room.', 'ちょっと… with a tilted head is a perfectly good “no”.'],
  introduces: [
    chunk('temo-ii-desu-ka', '〜てもいいですか', 'May I 〜?', 'て-form plus もいいですか asks permission for anything.', [
      u('{着|き}てみてもいいですか？', 'kite mite mo ii desu ka', 'May I try it on?'),
    ]),
    chunk('mou-sukoshi', 'もう{少|すこ}し〜', 'A bit more 〜', 'Follow with 大きい, 安い, ゆっくり…', [
      u('もう{少|すこ}し{大|おお}きいのはありますか？', 'mou sukoshi ookii no wa arimasu ka', 'Do you have a slightly bigger one?'),
    ]),
    chunk('kore-ni-shimasu', 'これにします', "I'll take this one", 'にする is how you announce a choice.', [
      u('これにします。', 'kore ni shimasu', "I'll take this."),
    ]),
  ],
  reviews: ['de-onegaishimasu', 'daijoubu-desu'],
  drills: [
    listenFor('catch-size', ['mou-sukoshi'], 'What are they asking?', u('サイズはいかがですか？', 'saizu wa ikaga desu ka', 'How is the size?'), ['How the size is', 'Which colour', 'Whether you will pay'], 0),
    shadow('shadow-try', ['temo-ii-desu-ka'], 'Ask to try it on.', u('これ、{着|き}てみてもいいですか？', 'kore, kite mite mo ii desu ka', 'May I try this on?')),
    build('build-try', ['temo-ii-desu-ka'], 'Ask if you may look.', u('これを{見|み}てもいいですか？', 'kore wo mite mo ii desu ka', 'May I look at this?'), ['これ', 'を', '{見|み}て', 'もいいですか'], ['に', 'で'], 'を marks what you look at; て-form then もいいですか.'),
    build('build-choose', ['kore-ni-shimasu'], 'Choose the blue one.', u('{青|あお}いのにします。', 'aoi no ni shimasu', "I'll take the blue one."), ['{青|あお}い', 'の', 'に', 'します'], ['を', 'で'], 'の stands for “one”, and にする means to decide on it.'),
    swap('swap-size', ['mou-sukoshi'], 'This one is too big. Ask for smaller.', 'もう{少|すこ}し〜のはありますか', u('もう{少|すこ}し{大|おお}きいのはありますか？', 'mou sukoshi ookii no wa arimasu ka', 'A slightly bigger one?'), u('もう{少|すこ}し{小|ちい}さいのはありますか？', 'mou sukoshi chiisai no wa arimasu ka', 'A slightly smaller one?')),
    respond('respond-looking', ['daijoubu-desu'], 'You are only browsing.', u('{何|なに}かお{探|さが}しですか？', 'nanika osagashi desu ka', 'Looking for something?'), u('{見|み}ているだけです。', 'mite iru dake desu', "I'm just looking."), [u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine, thanks.")]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('いらっしゃいませ。{何|なに}かお{探|さが}しですか？', 'irasshaimase. nanika osagashi desu ka', 'Welcome. Are you looking for something?'), 'try'),
    learner(
      'try',
      'Ask if you can try this on',
      [
        ok('try', u('これ、{着|き}てみてもいいですか？', 'kore, kite mite mo ii desu ka', 'May I try this on?'), 'room', ['temo-ii-desu-ka']),
        ok('fitting', u('{試着|しちゃく}してもいいですか？', 'shichaku shite mo ii desu ka', 'May I use the fitting room?'), 'room', ['temo-ii-desu-ka']),
        meh('want-try', u('{着|き}てみたいです。', 'kite mitai desu', 'I want to try it on.'), 'room', 'They will help you, but asking てもいいですか is how it is usually put.'),
      ],
      ['Ask permission to try wearing it.', 'temo-ii-desu-ka', '{着|き}てみて…'],
      rescue(u('よろしければご{試着|しちゃく}ください。', 'yoroshikereba goshichaku kudasai', 'Please try it on if you like.'), 'room'),
    ),
    partner('room', u('どうぞ、こちらです。……サイズはいかがですか？', 'douzo, kochira desu. saizu wa ikaga desu ka', 'This way. … How is the size?'), 'size'),
    learner(
      'size',
      'It is a bit tight. Ask for a bigger one, or say it fits',
      [
        ok('bigger', u('もう{少|すこ}し{大|おお}きいのはありますか？', 'mou sukoshi ookii no wa arimasu ka', 'Do you have a slightly bigger one?'), 'bring', ['mou-sukoshi']),
        ok('just-right', u('ちょうどいいです。', 'choudo ii desu', "It's just right."), 'fits'),
      ],
      ['“A bit bigger one, is there?”', 'mou-sukoshi', 'もう{少|すこ}し…'],
      rescue(u('{大|おお}きいサイズをお{持|も}ちしますね。', 'ookii saizu wo omochi shimasu ne', "I'll bring a bigger size."), 'bring'),
    ),
    partner('fits', u('お{似合|にあ}いですよ。', 'oniai desu yo', 'It really suits you.'), 'decide'),
    partner('bring', u('こちら、ワンサイズ{上|うえ}でございます。', 'kochira, wan saizu ue de gozaimasu', 'Here is one size up.'), 'decide'),
    learner(
      'decide',
      'Say you will take it',
      [
        ok('this', u('これにします。', 'kore ni shimasu', "I'll take this."), 'pay-ask', ['kore-ni-shimasu']),
        ok('this-kudasai', u('これをください。', 'kore wo kudasai', "I'll have this, please."), 'pay-ask'),
      ],
      ['Announce your choice with にする.', 'kore-ni-shimasu', 'これ…'],
      rescue(u('お{似合|にあ}いですよ。', 'oniai desu yo', 'It suits you.'), 'pay-ask'),
    ),
    partner('pay-ask', u('ありがとうございます。お{支払|しはら}いは？', 'arigatou gozaimasu. oshiharai wa', 'Thank you. How will you pay?'), 'pay'),
    learner(
      'pay',
      'Pay by card',
      [ok('card', u('カードでお{願|ねが}いします。', 'kaado de onegaishimasu', 'By card, please.'), 'bye', ['de-onegaishimasu'])],
      ['The same line as at the till.', 'de-onegaishimasu', 'カードで…'],
      rescue(u('こちらにどうぞ。', 'kochira ni douzo', 'Just here, please.'), 'bye'),
    ),
    partner('bye', u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you very much.'), null),
    partner('wrong-colour', u('{申|もう}し{訳|わけ}ございません。{黒|くろ}は{売|う}り{切|き}れで、{赤|あか}しかないんです。', 'moushiwake gozaimasen. kuro wa urikire de, aka shika nai ndesu', "I'm so sorry. Black is sold out; we only have red."), 'refuse'),
    learner(
      'refuse',
      'Turn it down gently',
      [
        ok('no', u('じゃあ、{大丈夫|だいじょうぶ}です。', 'jaa, daijoubu desu', "I'll leave it, thanks."), 'bye', ['daijoubu-desu']),
        ok('think', u('ちょっと{考|かんが}えます。', 'chotto kangaemasu', "I'll think about it."), 'bye'),
      ],
      ['Say you are fine, or that you will think.', 'daijoubu-desu', 'じゃあ、…'],
      rescue(u('またお{越|こ}しください。', 'mata okoshi kudasai', 'Please come again.'), 'bye'),
    ),
  ],
  twists: [{ id: 'wrong-colour', briefing: 'The colour you wanted has gone.', startTurnId: 'wrong-colour' }],
};

export default shopping;
