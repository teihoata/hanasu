import type { Surprises } from '../../core/types.js';
import { about, other, u } from '../helpers.js';

const hello: Surprises = {
  words: [
    { about: ['{今日|きょう}'], line: u('この{日|ひ}のことです。', 'kono hi no koto desu', 'It means this day: today.') },
    { about: ['では'], line: u('「じゃあ」と{同|おな}じです。', '"jaa" to onaji desu', 'It is the same as "well then".') },
  ],
  asks: [
    about(['{元気|げんき}ですか'], u('はい、{元気|げんき}ですよ。', 'hai, genki desu yo', "Yes, I'm well.")),
  ],
  turns: {
    'say-bye': { nudge: u('また。', 'mata', 'See you.') },
    hello: { others: [other(['{元気|げんき}です', 'おかげさまで'], u('それはよかったです。', 'sore wa yokatta desu', "That's good to hear."), 'bye')] },
  },
};

export default hello;
