import type { Surprises } from '../../core/types.js';
import { about, u } from '../helpers.js';

const thanks: Surprises = {
  words: [
    { about: ['{落|お}ちました', '{落|お}ちる'], line: u('{今|いま}、{道|みち}にある、ということです。', 'ima, michi ni aru, to iu koto desu', 'It means it is on the ground now.') },
    { about: ['こちら'], line: u('ここのことです。', 'koko no koto desu', 'It means here.') },
  ],
  asks: [
    about(['{大丈夫|だいじょうぶ}ですか'], u('はい、{大丈夫|だいじょうぶ}ですよ。', 'hai, daijoubu desu yo', "Yes, it's fine.")),
  ],
  turns: {
    'thank': { nudge: u('<thing>です。どうぞ。', '<thing> desu. douzo', 'Your <thing>. Here.') },
    'sorry': { nudge: u('<drink>が…。', '<drink> ga', 'My <drink>…') },
    'thank-seat': { nudge: u('どうぞ。', 'douzo', 'Here you go.') },
    'thank-praise': { nudge: u('いい<thing>ですね。', 'ii <thing> desu ne', 'Nice <thing>.') },
    'thank-drink': { nudge: u('<drink>です。どうぞ。', '<drink> desu. douzo', 'A <drink>. Here.') },
  },
};

export default thanks;
