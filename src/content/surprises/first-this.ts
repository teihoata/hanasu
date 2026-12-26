import type { Surprises } from '../../core/types.js';
import { about, u } from '../helpers.js';

const thisOne: Surprises = {
  words: [
    { about: ['おいしい'], line: u('{食|た}べると、とてもいい、という{意味|いみ}です。', 'taberu to, totemo ii, to iu imi desu', 'It means it is very good to eat.') },
    { about: ['いかが'], line: u('「どう」と{同|おな}じです。', '"dou" to onaji desu', 'It is the same as "how".') },
    { about: ['{円|えん}'], line: u('{日本|にほん}のお{金|かね}です。', 'nihon no okane desu', 'It is the money of Japan.') },
  ],
  asks: [
    about(['カード'], u('すみません、{現金|げんきん}だけです。', 'sumimasen, genkin dake desu', 'Sorry, cash only.')),
  ],
  turns: {
    'ask': { nudge: u('<food>ですよ。', '<food> desu yo', 'It is <food>.') },
    'take-held': { nudge: u('<price>です。', '<price> desu', "It's <price>.") },
  },
};

export default thisOne;
