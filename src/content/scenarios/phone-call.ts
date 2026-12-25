import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const phoneCall: Scenario = {
  id: 'phone-call',
  briefing: 'Ring a restaurant and book a table for four, tonight at seven, under the name Smith.',
  partner: { name: '{店員|てんいん}さん', role: 'Restaurant, on the phone', register: 'keigo' },
  registerNote: 'Phone keigo is thick. Listen for the key words (date, number, name) and answer plainly.',
  tips: [
    'もしもし is for friends and bad lines. When ringing a business, start with すみません.',
    'End with 失礼します, and let the other side hang up first.',
  ],
  introduces: [
    chunk('yoyaku-shitai', '{予約|よやく}したいんですが', "I'd like to book…", 'State your business first, then wait for the questions.', [
      u('{予約|よやく}したいんですが。', 'yoyaku shitai ndesu ga', "I'd like to make a booking."),
    ]),
    chunk('ji-ni', '〜{時|じ}に', 'At 〜 o’clock', 'Clock times take に. 今日 and 明日 do not.', [
      u('{七時|しちじ}にお{願|ねが}いします。', 'shichiji ni onegaishimasu', 'At seven, please.'),
    ]),
    chunk('shitsurei-shimasu', '{失礼|しつれい}します', 'Goodbye (excuse me)', 'How a polite call ends.', [
      u('では、{失礼|しつれい}します。', 'dewa, shitsurei shimasu', 'Goodbye, then.'),
    ]),
  ],
  reviews: ['nin-desu', 'onegaishimasu', 'de-onegaishimasu'],
  drills: [
    listenFor('catch-when', ['ji-ni'], 'What do they ask?', u('ご{希望|きぼう}の{日時|にちじ}をどうぞ。', 'gokibou no nichiji wo douzo', 'What date and time would you like?'), ['Date and time', 'Your phone number', 'What you want to eat'], 0),
    shadow('shadow-book', ['yoyaku-shitai'], 'Say why you are ringing.', u('すみません、{予約|よやく}したいんですが。', 'sumimasen, yoyaku shitai ndesu ga', "Hello, I'd like to make a booking.")),
    build('build-time', ['ji-ni'], 'Ask for tonight at seven.', u('{今日|きょう}の{七時|しちじ}にお{願|ねが}いします。', 'kyou no shichiji ni onegaishimasu', 'Tonight at seven, please.'), ['{今日|きょう}', 'の', '{七時|しちじ}', 'に', 'お{願|ねが}いします'], ['で', 'を'], 'の links the day to the time, に pins the time.'),
    build('build-name', ['de-onegaishimasu'], 'Give the booking name.', u('スミスでお{願|ねが}いします。', 'sumisu de onegaishimasu', 'Under Smith, please.'), ['スミス', 'で', 'お{願|ねが}いします'], ['を', 'に'], 'で: under this name.'),
    swap('swap-time', ['ji-ni'], 'Seven is full. Ask for eight.', '〜{時|じ}にお{願|ねが}いします', u('{七時|しちじ}にお{願|ねが}いします。', 'shichiji ni onegaishimasu', 'At seven, please.'), u('{八時|はちじ}にお{願|ねが}いします。', 'hachiji ni onegaishimasu', 'At eight, please.')),
    respond('respond-many', ['nin-desu'], 'There are four of you.', u('{何名様|なんめいさま}でしょうか？', 'nanmeisama deshou ka', 'For how many?'), u('{四人|よにん}です。', 'yonin desu', 'Four.'), [u('{四人|よにん}でお{願|ねが}いします。', 'yonin de onegaishimasu', 'Four, please.')]),
  ],
  startTurnId: 'answer',
  turns: [
    partner('answer', u('お{電話|でんわ}ありがとうございます。さくら{亭|てい}でございます。', 'odenwa arigatou gozaimasu. sakuratei de gozaimasu', 'Thank you for calling. This is Sakura-tei.'), 'why'),
    learner(
      'why',
      'Say you want to make a booking',
      [
        ok('book', u('{予約|よやく}したいんですが。', 'yoyaku shitai ndesu ga', "I'd like to book."), 'when', ['yoyaku-shitai']),
        ok('book-onegai', u('{予約|よやく}をお{願|ねが}いします。', 'yoyaku wo onegaishimasu', 'A booking, please.'), 'when', ['onegaishimasu']),
      ],
      ['State your business and trail off.', 'yoyaku-shitai', '{予約|よやく}…'],
      rescue(u('ご{予約|よやく}でしょうか。', 'goyoyaku deshou ka', 'Is it a booking?'), 'when'),
    ),
    partner('when', u('ありがとうございます。{何時|なんじ}がよろしいですか？', 'arigatou gozaimasu. nanji ga yoroshii desu ka', 'Thank you. What time would suit you?'), 'time'),
    learner(
      'time',
      'Tonight at seven',
      [
        ok('seven', u('{今日|きょう}の{七時|しちじ}にお{願|ねが}いします。', 'kyou no shichiji ni onegaishimasu', 'Tonight at seven, please.'), 'people', ['ji-ni']),
        ok('seven-short', u('{七時|しちじ}でお{願|ねが}いします。', 'shichiji de onegaishimasu', 'Seven, please.'), 'people', ['de-onegaishimasu']),
      ],
      ['Day, の, time, に.', 'ji-ni', '{今日|きょう}の…'],
      rescue(u('{今日|きょう}の{七時|しちじ}ですね。', 'kyou no shichiji desu ne', 'Seven tonight, then.'), 'people'),
    ),
    partner('people', u('かしこまりました。{何名様|なんめいさま}でしょうか？', 'kashikomarimashita. nanmeisama deshou ka', 'Certainly. For how many?'), 'count'),
    learner(
      'count',
      'Four people',
      [ok('four', u('{四人|よにん}です。', 'yonin desu', 'Four.'), 'name', ['nin-desu'])],
      ['Four people is a special one: よ, not よん.', 'nin-desu', 'よ…'],
      rescue(u('{四名様|よんめいさま}ですね。', 'yonmeisama desu ne', 'Four, then.'), 'name'),
    ),
    partner('name', u('お{名前|なまえ}をお{願|ねが}いいたします。', 'onamae wo onegai itashimasu', 'May I have your name?'), 'give-name'),
    learner(
      'give-name',
      'Give the name Smith',
      [
        ok('smith', u('スミスです。', 'sumisu desu', "It's Smith."), 'confirm'),
        ok('smith-de', u('スミスでお{願|ねが}いします。', 'sumisu de onegaishimasu', 'Under Smith, please.'), 'confirm', ['de-onegaishimasu']),
      ],
      ['Just the name, politely.', 'de-onegaishimasu', 'スミス…'],
      rescue(u('お{名前|なまえ}、スミス{様|さま}ですね。', 'onamae, sumisu sama desu ne', 'The name is Smith.'), 'confirm'),
    ),
    partner('confirm', u('それでは{七時|しちじ}に{四名様|よんめいさま}でお{待|ま}ちしております。', 'soredewa shichiji ni yonmeisama de omachi shite orimasu', 'We will expect four of you at seven.'), 'end'),
    learner(
      'end',
      'Thank them and end the call',
      [
        ok('bye', u('よろしくお{願|ねが}いします。{失礼|しつれい}します。', 'yoroshiku onegaishimasu. shitsurei shimasu', 'Thank you. Goodbye.'), null, ['shitsurei-shimasu']),
        ok('bye-short', u('{失礼|しつれい}します。', 'shitsurei shimasu', 'Goodbye.'), null, ['shitsurei-shimasu']),
      ],
      ['The polite way to take your leave.', 'shitsurei-shimasu', '{失礼|しつれい}…'],
      rescue(u('{失礼|しつれい}いたします。', 'shitsurei itashimasu', 'Goodbye.'), null),
    ),
    partner('full', u('{申|もう}し{訳|わけ}ございません。{七時|しちじ}は{満席|まんせき}でございます。{八時|はちじ}はいかがでしょうか？', 'moushiwake gozaimasen. shichiji wa manseki de gozaimasu. hachiji wa ikaga deshou ka', "I'm very sorry, seven is full. Would eight suit?"), 'other-time'),
    learner(
      'other-time',
      'Eight is fine',
      [
        ok('eight', u('じゃあ、{八時|はちじ}でお{願|ねが}いします。', 'jaa, hachiji de onegaishimasu', 'Eight then, please.'), 'people', ['de-onegaishimasu']),
        ok('fine', u('{八時|はちじ}で{大丈夫|だいじょうぶ}です。', 'hachiji de daijoubu desu', 'Eight is fine.'), 'people'),
      ],
      ['Accept the new time with で.', 'de-onegaishimasu', 'じゃあ、{八時|はちじ}…'],
      rescue(u('では{八時|はちじ}でお{取|と}りします。', 'dewa hachiji de otori shimasu', "I'll book eight, then."), 'people'),
    ),
  ],
  twists: [{ id: 'full', briefing: 'Seven o’clock is already full.', startTurnId: 'full' }],
};

export default phoneCall;
