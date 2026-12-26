import type { Surprises } from '../../core/types.js';
import { about, u } from '../helpers.js';

const whereTo: Surprises = {
  words: [
    { about: ['あそこ'], line: u('{少|すこ}し{離|はな}れたところです。', 'sukoshi hanareta tokoro desu', 'It is a place a little way off.') },
    { about: ['{地図|ちず}'], line: u('{町|まち}の{絵|え}です。', 'machi no e desu', 'It is a picture of the town.') },
  ],
  asks: [
    about(['{遠|とお}いですか'], u('いいえ、{近|ちか}いですよ。', 'iie, chikai desu yo', "No, it's near.")),
  ],
  turns: {
    'thank': { nudge: u('はい、そうです。', 'hai, sou desu', "Yes, that's right.") },
  },
};

export default whereTo;
