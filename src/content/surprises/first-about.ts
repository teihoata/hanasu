import type { Surprises } from '../../core/types.js';
import { about, u } from '../helpers.js';

const aboutYou: Surprises = {
  words: [
    { about: ['{名前|なまえ}'], line: u('あなたを{呼|よ}ぶ{言葉|ことば}です。', 'anata wo yobu kotoba desu', 'It is the word people call you by.') },
    { about: ['どちら'], line: u('「どれ」と{同|おな}じです。', '"dore" to onaji desu', 'It is the same as "which".') },
  ],
  asks: [
    about(['{山田|やまだ}さんは'], u('わたしは{東京|とうきょう}から{来|き}ました。', 'watashi wa toukyou kara kimashita', "I'm from Tokyo.")),
  ],
};

export default aboutYou;
