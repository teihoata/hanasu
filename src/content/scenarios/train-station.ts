import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const trainStation: Scenario = {
  id: 'train-station',
  briefing: "You're at a big station and need to get to Kamakura. Ask at the ticket gate.",
  partner: { name: '{駅員|えきいん}さん', role: 'Station attendant', register: 'keigo' },
  registerNote: 'Station staff are formal. Open with すみません and keep to です and ます.',
  tips: [
    'An IC card such as Suica covers most trains: tap in and tap out.',
    'Queue on the painted marks and let people off first.',
    '各駅停車 stops everywhere; 快速 and 急行 skip stations.',
  ],
  introduces: [
    chunk('ni-ikitai-ndesu-ga', '〜に{行|い}きたいんですが', 'I want to get to 〜…', 'The trailing が invites help. It is gentler than a bare 行きたいです.', [
      u('{鎌倉|かまくら}に{行|い}きたいんですが。', 'kamakura ni ikitai ndesu ga', "I'd like to get to Kamakura…"),
    ]),
    chunk('nanbansen', '{何番線|なんばんせん}', 'Which platform', 'Say どの線 and people guess; 何番線 gets you a number.', [
      u('{何番線|なんばんせん}ですか？', 'nanbansen desu ka', 'Which platform is it?'),
    ]),
    chunk('wa-tomarimasu-ka', '〜に{止|と}まりますか', 'Does it stop at 〜?', 'The question to ask before stepping onto a fast train.', [
      u('この{電車|でんしゃ}は{鎌倉|かまくら}に{止|と}まりますか？', 'kono densha wa kamakura ni tomarimasu ka', 'Does this train stop at Kamakura?'),
    ]),
  ],
  reviews: ['daijoubu-desu'],
  drills: [
    listenFor('catch-platform', ['nanbansen'], 'Which platform did you hear?', u('{三番線|さんばんせん}です。', 'sanbansen desu', 'Platform three.'), ['Platform 1', 'Platform 3', 'Platform 4'], 1),
    shadow('shadow-want', ['ni-ikitai-ndesu-ga'], 'Say you want to get to Kamakura.', u('すみません、{鎌倉|かまくら}に{行|い}きたいんですが。', 'sumimasen, kamakura ni ikitai ndesu ga', "Excuse me, I'd like to get to Kamakura.")),
    build('build-go', ['ni-ikitai-ndesu-ga'], 'You want to get to Shinjuku.', u('{新宿|しんじゅく}に{行|い}きたいんですが。', 'shinjuku ni ikitai ndesu ga', "I'd like to get to Shinjuku."), ['{新宿|しんじゅく}', 'に', '{行|い}きたい', 'んですが'], ['を', 'で'], 'に marks where you are going. へ works too.', [
      u('{新宿|しんじゅく}へ{行|い}きたいんですが。', 'shinjuku e ikitai ndesu ga', "I'd like to get to Shinjuku."),
    ]),
    build('build-stop', ['wa-tomarimasu-ka'], 'Ask if this train stops at Shibuya.', u('これは{渋谷|しぶや}に{止|と}まりますか？', 'kore wa shibuya ni tomarimasu ka', 'Does this stop at Shibuya?'), ['これ', 'は', '{渋谷|しぶや}', 'に', '{止|と}まりますか'], ['を', 'で'], 'は sets the topic (this train), に the place it stops.'),
    swap('swap-place', ['ni-ikitai-ndesu-ga'], 'Now you need Kyoto.', '〜に{行|い}きたいんですが', u('{鎌倉|かまくら}に{行|い}きたいんですが。', 'kamakura ni ikitai ndesu ga', "I'd like to get to Kamakura."), u('{京都|きょうと}に{行|い}きたいんですが。', 'kyouto ni ikitai ndesu ga', "I'd like to get to Kyoto.")),
    respond('respond-where', ['nanbansen'], 'They told you the line. Ask for the platform.', u('{横須賀線|よこすかせん}ですよ。', 'yokosukasen desu yo', "It's the Yokosuka line."), u('{何番線|なんばんせん}ですか？', 'nanbansen desu ka', 'Which platform?'), [u('{何番線|なんばんせん}から{出|で}ますか？', 'nanbansen kara demasu ka', 'Which platform does it leave from?')]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('はい、どうされましたか？', 'hai, dou saremashita ka', 'Yes, how can I help?'), 'ask-way', { simpler: u('どうしましたか？', 'dou shimashita ka', "What's the matter?") }),
    learner(
      'ask-way',
      'Say you want to get to Kamakura',
      [
        ok('want', u('{鎌倉|かまくら}に{行|い}きたいんですが。', 'kamakura ni ikitai ndesu ga', "I'd like to get to Kamakura."), 'line', ['ni-ikitai-ndesu-ga']),
        ok('how', u('{鎌倉|かまくら}まではどう{行|い}けばいいですか？', 'kamakura made wa dou ikeba ii desu ka', 'How do I get to Kamakura?'), 'line'),
        meh('want-bare', u('{鎌倉|かまくら}に{行|い}きたいです。', 'kamakura ni ikitai desu', 'I want to go to Kamakura.'), 'line', 'Understood, but it states a wish. んですが asks for help.'),
      ],
      ['Say where you want to go and let the sentence trail off.', 'ni-ikitai-ndesu-ga', '{鎌倉|かまくら}に…'],
      rescue(u('どちらまでですか。{鎌倉|かまくら}ですね。', 'dochira made desu ka. kamakura desu ne', 'Where to? Kamakura, then.'), 'line'),
    ),
    partner('line', u('{鎌倉|かまくら}でしたら、{横須賀線|よこすかせん}をご{利用|りよう}ください。', 'kamakura deshitara, yokosukasen wo goriyou kudasai', 'For Kamakura, take the Yokosuka line.'), 'ask-platform', { simpler: u('{横須賀線|よこすかせん}です。', 'yokosukasen desu', 'The Yokosuka line.') }),
    learner(
      'ask-platform',
      'Ask which platform it is',
      [
        ok('platform', u('{何番線|なんばんせん}ですか？', 'nanbansen desu ka', 'Which platform?'), 'platform', ['nanbansen']),
        ok('platform-from', u('{何番線|なんばんせん}から{出|で}ますか？', 'nanbansen kara demasu ka', 'Which platform does it leave from?'), 'platform', ['nanbansen']),
        meh('where', u('どこですか？', 'doko desu ka', 'Where is it?'), 'platform', 'Fine, though 何番線 gets you the number straight away.'),
      ],
      ['Ask for the platform number.', 'nanbansen', '{何番|なんばん}…'],
      rescue(u('ご{案内|あんない}しますね。', 'goannai shimasu ne', "I'll tell you."), 'platform'),
    ),
    partner('platform', u('{一番線|いちばんせん}です。{次|つぎ}は{十時|じゅうじ}{五分|ごふん}{発|はつ}です。', 'ichibansen desu. tsugi wa juuji gofun hatsu desu', 'Platform one. The next leaves at 10:05.'), 'thank', { simpler: u('{一番線|いちばんせん}です。', 'ichibansen desu', 'Platform one.') }),
    learner(
      'thank',
      'Thank them',
      [
        ok('thanks', u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), 'bye'),
        ok('got-it', u('わかりました。ありがとうございます。', 'wakarimashita. arigatou gozaimasu', 'Got it, thank you.'), 'bye'),
      ],
      ['A polite thank you.', 'daijoubu-desu', 'ありがとう…'],
      rescue(u('お{気|き}をつけて。', 'oki wo tsukete', 'Take care.'), null),
    ),
    partner('bye', u('お{気|き}をつけて。', 'oki wo tsukete', 'Have a safe trip.'), null),
    partner('delay', u('{申|もう}し{訳|わけ}ありません。{横須賀線|よこすかせん}は{遅|おく}れております。', 'moushiwake arimasen. yokosukasen wa okurete orimasu', "We're very sorry. The Yokosuka line is delayed."), 'ask-long'),
    learner(
      'ask-long',
      'Ask how long it will be',
      [
        ok('how-long', u('どのくらい{遅|おく}れますか？', 'dono kurai okuremasu ka', 'How late will it be?'), 'minutes'),
        ok('how-many', u('{何分|なんぷん}ぐらいですか？', 'nanpun gurai desu ka', 'About how many minutes?'), 'minutes'),
      ],
      ['Ask “about how long” or “how many minutes”.', 'nanbansen', 'どのくらい…'],
      rescue(u('{二十分|にじゅっぷん}ほどです。', 'nijuppun hodo desu', 'About twenty minutes.'), 'minutes'),
    ),
    partner('minutes', u('{二十分|にじゅっぷん}ほどです。', 'nijuppun hodo desu', 'About twenty minutes.'), 'thank'),
  ],
  twists: [{ id: 'delayed', briefing: 'The line you need is running late.', startTurnId: 'delay' }],
};

export default trainStation;
