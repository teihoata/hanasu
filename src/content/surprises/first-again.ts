import type { Surprises } from '../../core/types.js';
import { about, u } from '../helpers.js';

const again: Surprises = {
  words: [
    { about: ['{銀行|ぎんこう}'], line: u('お{金|かね}を{預|あず}けるところです。', 'okane wo azukeru tokoro desu', 'It is where you keep money.') },
    { about: ['ゆっくり'], line: u('{急|いそ}がないで、という{意味|いみ}です。', 'isoganaide, to iu imi desu', 'It means without hurrying.') },
  ],
  asks: [
    about(['お{名前|なまえ}は'], u('わたしは{中村|なかむら}です。', 'watashi wa nakamura desu', "I'm Nakamura.")),
    about(['{英語|えいご}を{話|はな}せますか'], u('すみません、{英語|えいご}はちょっと…。', 'sumimasen, eigo wa chotto', 'Sorry, my English is not up to much.')),
  ],
};

export default again;
