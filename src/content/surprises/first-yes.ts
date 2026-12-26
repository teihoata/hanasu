import type { Surprises } from '../../core/types.js';
import { about, u } from '../helpers.js';

const yes: Surprises = {
  words: [
    { about: ['{飲|の}みます', '{飲|の}む'], line: u('お{茶|ちゃ}などを{口|くち}にすることです。', 'ocha nado wo kuchi ni suru koto desu', 'It means having tea or the like.') },
    { about: ['{食|た}べます', '{食|た}べる'], line: u('{食|た}べ{物|もの}を{口|くち}にすることです。', 'tabemono wo kuchi ni suru koto desu', 'It means having something to eat.') },
    { about: ['ゆっくり'], line: u('{急|いそ}がないで、という{意味|いみ}です。', 'isoganaide, to iu imi desu', "It means there's no hurry.") },
  ],
  asks: [
    about(['トイレ'], u('トイレは、{右|みぎ}ですよ。', 'toire wa, migi desu yo', 'The toilet is on the right.')),
  ],
  turns: {
    take: { nudge: u('{飲|の}みますか、{大丈夫|だいじょうぶ}ですか？', 'nomimasu ka, daijoubu desu ka', 'Will you have some, or are you fine?') },
  },
};

export default yes;
