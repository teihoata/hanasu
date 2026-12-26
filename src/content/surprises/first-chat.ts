import type { Surprises } from '../../core/types.js';
import { about, u } from '../helpers.js';

const chat: Surprises = {
  words: [
    { about: ['{名前|なまえ}'], line: u('あなたを{呼|よ}ぶ{言葉|ことば}です。', 'anata wo yobu kotoba desu', 'It is the word people call you by.') },
    { about: ['{飲|の}みます', '{飲|の}む'], line: u('お{茶|ちゃ}などを{口|くち}にすることです。', 'ocha nado wo kuchi ni suru koto desu', 'It means having tea or the like.') },
  ],
  asks: [
    about(['どこから{来|き}ましたか'], u('わたしは{東京|とうきょう}から{来|き}ました。', 'watashi wa toukyou kara kimashita', "I'm from Tokyo.")),
  ],
  turns: {
    'say-hi': { nudge: u('こんにちは。', 'konnichiwa', 'Hello.') },
    'say-thanks': { nudge: u('どうぞ。', 'douzo', 'Here.') },
  },
};

export default chat;
