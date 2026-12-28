import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const workplace: Scenario = {
  id: 'workplace',
  briefing: 'Late afternoon at work. You can have <doc> ready by <deadline>. Tell Tanaka, lend a hand if it’s needed, then go home.',
  partner: { name: '{田中|たなか}さん', role: 'Senior colleague', register: 'polite' },
  registerNote: 'Colleagues use です and ます with each other. To customers it would be keigo, but nobody expects that here.',
  tips: [
    'お疲れさまです is hello, thank you and goodbye at work. When in doubt, say it.',
    'Leaving first? お先に失礼します, even if it’s six o’clock and you’ve finished.',
    'ちょっと… and a pause means no, or that something is wrong. Offer to help, or ask.',
  ],
  slots: [
    slot('doc', v('{資料|しりょう}', 'shiryou', 'the handout'), v('レポート', 'repooto', 'the report'), v('{見積|みつ}もり', 'mitsumori', 'the quote'), v('{翻訳|ほんやく}', 'honyaku', 'the translation')),
    slot('deadline', v('{明日|あした}', 'ashita', 'tomorrow'), v('{五時|ごじ}', 'goji', 'five'), v('{金曜日|きんようび}', 'kinyoubi', 'Friday')),
    slot('meeting', v('{四時|よじ}', 'yoji', 'four'), v('{十時|じゅうじ}', 'juuji', 'ten'), v('{一時半|いちじはん}', 'ichiji han', 'half past one'), v('{十一時|じゅういちじ}', 'juuichiji', 'eleven')),
    slot('copies', v('{十部|じゅうぶ}', 'juubu', 'ten copies'), v('{五部|ごぶ}', 'gobu', 'five copies'), v('{二十部|にじゅうぶ}', 'nijuubu', 'twenty copies')),
    slot('meet', v('{六時半|ろくじはん}', 'rokuji han', 'half past six'), v('{七時|しちじ}', 'shichiji', 'seven'), v('{六時|ろくじ}', 'rokuji', 'six')),
    slot('away', v('{会議中|かいぎちゅう}です', 'kaigichuu desu', 'in a meeting'), v('{出|で}かけています', 'dekakete imasu', 'out'), v('お{昼|ひる}に{行|い}っています', 'ohiru ni itte imasu', 'at lunch')),
    slot('back', v('{二時|にじ}', 'niji', 'two'), v('{三時|さんじ}', 'sanji', 'three'), v('{一時|いちじ}', 'ichiji', 'one')),
    slot('contact', v('{電話|でんわ}', 'denwa', 'a call'), v('メール', 'meeru', 'an email')),
    slot('extended', v('{来週|らいしゅう}の{月曜日|げつようび}', 'raishuu no getsuyoubi', 'Monday next week'), v('{明日|あした}の{朝|あさ}', 'ashita no asa', 'tomorrow morning'), v('{水曜日|すいようび}', 'suiyoubi', 'Wednesday')),
    way('afterHelp', 'copy-please', 'nearly-done'),
  ],
  introduces: [
    chunk('otsukaresama-desu', 'お{疲|つか}れさまです', 'otsukaresama desu', 'Hello / thanks for your work', 'The all-day greeting at work. When someone goes home it becomes お疲れさまでした.', [u('お{疲|つか}れさまです。', 'otsukaresama desu', 'Hello.')]),
    chunk('made-ni', '〜までに', '〜 made ni', 'By 〜', 'に makes it a deadline. まで on its own means you’re at it until then.', [u('{明日|あした}までにできます。', 'ashita made ni dekimasu', 'I can have it done by tomorrow.')]),
    chunk('mashou-ka', '〜ましょうか', '〜 mashou ka', 'Shall I 〜?', 'An offer. Kinder than 〜たいですか, which asks about their wishes.', [u('{手伝|てつだ}いましょうか？', 'tetsudaimashou ka', 'Shall I help?')]),
    chunk('osaki-ni', 'お{先|さき}に{失礼|しつれい}します', 'osaki ni shitsurei shimasu', "I'm off now (before you)", 'Said to whoever is still working. They answer お疲れさまでした.', [u('お{先|さき}に{失礼|しつれい}します。', 'osaki ni shitsurei shimasu', "I'm off now.")]),
  ],
  reviews: ['daijoubu-desu', 'onegaishimasu', 'desu-ne'],
  drills: [
    listenFor('catch-moment', ['otsukaresama-desu'], 'What does Tanaka want?', u('{今|いま}、ちょっといいですか？', 'ima, chotto ii desu ka', 'Do you have a moment?'), ['A moment of your time', 'A small coffee', 'To leave early'], 0),
    shadow('shadow-otsukare', ['otsukaresama-desu'], 'You pass a colleague in the corridor.', u('お{疲|つか}れさまです。', 'otsukaresama desu', 'Hello.')),
    build('build-by', ['made-ni'], 'Say you’ll have it done by Friday.', u('{金曜日|きんようび}までにできます。', 'kinyoubi made ni dekimasu', 'I can have it done by Friday.'), ['{金曜日|きんようび}', 'まで', 'に', 'できます'], ['から', 'を'], 'まで is “until”. までに is “by”: any time before then.'),
    build('build-carry', ['mashou-ka'], 'Someone has their arms full. Offer to carry it.', u('それ、{持|も}ちましょうか？', 'sore, mochimashou ka', 'Shall I carry that?'), ['それ', '{持|も}ち', 'ましょうか'], ['を', 'ませんか'], 'The ます stem plus ましょうか offers to do it yourself. ませんか would invite them to do it with you.'),
    swap('swap-help', ['mashou-ka'], 'Now offer to make the copies.', '〜ましょうか', u('{手伝|てつだ}いましょうか？', 'tetsudaimashou ka', 'Shall I help?'), u('コピーしましょうか？', 'kopii shimashou ka', 'Shall I make the copies?')),
    respond('respond-leaving', ['otsukaresama-desu'], 'A colleague is going home. You’re staying.', u('お{先|さき}に{失礼|しつれい}します。', 'osaki ni shitsurei shimasu', "I'm off now."), u('お{疲|つか}れさまでした。', 'otsukaresama deshita', 'See you tomorrow.'), [u('お{疲|つか}れさまです。', 'otsukaresama desu', 'See you.')]),
    shadow('shadow-first', ['osaki-ni'], 'Time to go. Everyone else is still working.', u('お{先|さき}に{失礼|しつれい}します。', 'osaki ni shitsurei shimasu', "I'm off now.")),
  ],
  recalls: [
    recall('hello-lift', ['otsukaresama-desu'], 'The lift opens at work, and there’s someone from another team.', u('お{疲|つか}れさまです。', 'otsukaresama desu', 'Hello.')),
    recall('bye-colleague', ['otsukaresama-desu'], 'The day is done. Your colleague puts on their coat. What do you say to them?', u('お{疲|つか}れさまでした。', 'otsukaresama deshita', 'Good work today.'), [u('お{疲|つか}れさまです。', 'otsukaresama desu', 'Good work today.')]),
    recall('by-deadline', ['made-ni'], 'When can they have <doc>? You can do it by <deadline>.', u('<deadline>までにできます。', '<deadline> made ni dekimasu', 'I can have it done by <deadline>.'), [u('<deadline>までに{終|お}わります。', '<deadline> made ni owarimasu', "I'll be finished by <deadline>."), u('<deadline>までにできると{思|おも}います。', '<deadline> made ni dekiru to omoimasu', 'I think I can have it done by <deadline>.'), u('<deadline>までに{出|だ}します。', '<deadline> made ni dashimasu', "I'll hand it in by <deadline>.")]),
    recall('by-airport', ['made-ni'], 'Your flight is at nine. Tell your friend you want to be at the airport by seven.', u('{七時|しちじ}までに{空港|くうこう}に{行|い}きたいです。', 'shichiji made ni kuukou ni ikitai desu', 'I want to be at the airport by seven.'), [u('{七時|しちじ}までに{空港|くうこう}に{着|つ}きたいです。', 'shichiji made ni kuukou ni tsukitai desu', 'I want to get to the airport by seven.'), u('{空港|くうこう}に{七時|しちじ}までに{行|い}きたいです。', 'kuukou ni shichiji made ni ikitai desu', 'I want to be at the airport by seven.'), u('{七時|しちじ}までに{空港|くうこう}に{行|い}きたいんですが。', 'shichiji made ni kuukou ni ikitai ndesu ga', "I'd like to be at the airport by seven.")]),
    recall('shall-carry', ['mashou-ka'], 'Someone is struggling up the station stairs with a big case. Offer to take it.', u('{持|も}ちましょうか？', 'mochimashou ka', 'Shall I carry that?'), [u('{手伝|てつだ}いましょうか？', 'tetsudaimashou ka', 'Shall I help?'), u('それ、{持|も}ちましょうか？', 'sore, mochimashou ka', 'Shall I carry that?'), u('{荷物|にもつ}、{持|も}ちましょうか？', 'nimotsu, mochimashou ka', 'Shall I carry your bag?')]),
    recall('shall-photo', ['mashou-ka'], 'A couple are taking turns to photograph each other. Offer to take one of both.', u('{撮|と}りましょうか？', 'torimashou ka', 'Shall I take it?'), [u('{写真|しゃしん}、{撮|と}りましょうか？', 'shashin, torimashou ka', 'Shall I take a photo?'), u('{写真|しゃしん}を{撮|と}りましょうか？', 'shashin wo torimashou ka', 'Shall I take a photo?')]),
    recall('off-party', ['osaki-ni'], 'The work dinner is in full swing, but your last train isn’t going to wait. Take your leave.', u('お{先|さき}に{失礼|しつれい}します。', 'osaki ni shitsurei shimasu', "I'm afraid I'm off."), [u('すみません、お{先|さき}に{失礼|しつれい}します。', 'sumimasen, osaki ni shitsurei shimasu', "Sorry, I'm afraid I'm off."), u('じゃあ、お{先|さき}に{失礼|しつれい}します。', 'jaa, osaki ni shitsurei shimasu', "Well, I'm off.")]),
    recall('off-six', ['osaki-ni'], 'Six o’clock. You’ve finished; the others haven’t.', u('お{先|さき}に{失礼|しつれい}します。', 'osaki ni shitsurei shimasu', "I'm off now."), [u('お{疲|つか}れさまです。お{先|さき}に{失礼|しつれい}します。', 'otsukaresama desu. osaki ni shitsurei shimasu', "Bye, everyone. I'm off now.")]),
  ],
  startTurnId: 'got-a-moment',
  turns: [
    partner('got-a-moment', u('お{疲|つか}れさまです。{今|いま}、ちょっといいですか？', 'otsukaresama desu. ima, chotto ii desu ka', 'Hello. Do you have a moment?'), 'yes-moment', { variants: [u('お{疲|つか}れさまです。{今|いま}、{大丈夫|だいじょうぶ}ですか？', 'otsukaresama desu. ima, daijoubu desu ka', 'Hello. Is now a good time?')], simpler: u('お{疲|つか}れさまです。', 'otsukaresama desu', 'Hello.') }),
    learner(
      'yes-moment',
      'Greet them back, and say now is fine',
      [
        ...oks('hello', 'when-ready', ['otsukaresama-desu'], u('お{疲|つか}れさまです。はい、{大丈夫|だいじょうぶ}です。', 'otsukaresama desu. hai, daijoubu desu', "Hello. Yes, it's fine."), u('お{疲|つか}れさまです。', 'otsukaresama desu', 'Hello.'), u('お{疲|つか}れさまです。はい、どうぞ。', 'otsukaresama desu. hai, douzo', 'Hello. Yes, go ahead.')),
        ...oks('fine', 'when-ready', ['daijoubu-desu'], u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, it's fine."), u('はい、いいですよ。', 'hai, ii desu yo', 'Yes, sure.')),
      ],
      ['The greeting is the same both ways.', 'otsukaresama-desu', 'お{疲|つか}れ…'],
      rescue(u('すぐ{終|お}わりますから。', 'sugu owarimasu kara', "It won't take long."), 'when-ready'),
    ),
    partner('when-ready', u('<doc>なんですが、いつごろできそうですか？', '<doc> nan desu ga, itsu goro dekisou desu ka', "It's about <doc>. When do you think it will be ready?"), 'say-by', { variants: [u('<doc>の{件|けん}ですが、いつまでにできますか？', '<doc> no ken desu ga, itsu made ni dekimasu ka', 'About <doc>: when can you have it done by?')], simpler: u('<doc>はいつできますか？', '<doc> wa itsu dekimasu ka', 'When will <doc> be ready?') }),
    learner(
      'say-by',
      'You can have it ready by <deadline>',
      [
        ...oks('by', 'meeting-moved', ['made-ni'], u('<deadline>までにできます。', '<deadline> made ni dekimasu', 'I can have it done by <deadline>.'), u('<deadline>までにできると{思|おも}います。', '<deadline> made ni dekiru to omoimasu', 'I think I can have it done by <deadline>.'), u('<deadline>までに{終|お}わります。', '<deadline> made ni owarimasu', "I'll be finished by <deadline>.")),
        ok('by-short', u('<deadline>までには。', '<deadline> made ni wa', 'By <deadline>.'), 'meeting-moved', ['made-ni']),
        meh('until', u('<deadline>まで{終|お}わります。', '<deadline> made owarimasu', "I'll finish until <deadline>."), 'meeting-moved', 'They would work it out. A deadline is までに; まで alone is “until”.'),
      ],
      ['The day or time, “by”, and “can be done”.', 'made-ni', '<deadline>までに…'],
      rescue(u('<deadline>までにできますか？', '<deadline> made ni dekimasu ka', 'Can you have it by <deadline>?'), 'meeting-moved'),
    ),
    partner('meeting-moved', u('{助|たす}かります。あと、{明日|あした}の{会議|かいぎ}が<meeting>からになりました。', 'tasukarimasu. ato, ashita no kaigi ga <meeting> kara ni narimashita', "That's a help. Also, tomorrow's meeting has moved. It now starts at <meeting>."), 'check-meeting', { simpler: u('{会議|かいぎ}は<meeting>からです。', 'kaigi wa <meeting> kara desu', 'The meeting is from <meeting>.') }),
    learner(
      'check-meeting',
      'Tomorrow’s meeting has moved. Check when it starts',
      [
        ...oks('meeting', 'struggling', ['desu-ne'], u('<meeting>からですね。わかりました。', '<meeting> kara desu ne. wakarimashita', 'From <meeting>, right? Got it.'), u('<meeting>からですね。', '<meeting> kara desu ne', 'From <meeting>, right?'), u('<meeting>ですね。', '<meeting> desu ne', '<Meeting>, right?'), u('<meeting>ですね。わかりました。', '<meeting> desu ne. wakarimashita', '<Meeting>, right? Got it.')),
      ],
      ['〜になりました is “it’s now…”. Say the new time back.', 'desu-ne', '<meeting>…'],
      rescue(u('<meeting>からですよ。', '<meeting> kara desu yo', "It's from <meeting>."), 'struggling'),
      { keys: ['<meeting>'] },
    ),
    partner('struggling', u('はい。…はあ、{準備|じゅんび}がなかなか{終|お}わらなくて。', 'hai. haa, junbi ga nakanaka owaranakute', "Yes. … Phew, I just can't seem to finish getting ready for it."), 'offer', { simpler: u('{準備|じゅんび}がまだなんです。', 'junbi ga mada nan desu', "I'm not ready for it yet.") }),
    learner(
      'offer',
      'Tanaka sighs. Offer to help',
      [
        ...oks('help', '<afterHelp>', ['mashou-ka'], u('{手伝|てつだ}いましょうか？', 'tetsudaimashou ka', 'Shall I help?'), u('{何|なに}か{手伝|てつだ}いましょうか？', 'nanika tetsudaimashou ka', 'Shall I help with something?'), u('お{手伝|てつだ}いしましょうか？', 'otetsudai shimashou ka', 'Shall I give you a hand?')),
        ...oks('help-other', '<afterHelp>', [], u('{手伝|てつだ}いますよ。', 'tetsudaimasu yo', "I'll help."), u('{大変|たいへん}ですね。{手伝|てつだ}います。', 'taihen desu ne. tetsudaimasu', "That's tough. I'll help.")),
        meh('want-help', u('{手伝|てつだ}ってほしいですか？', 'tetsudatte hoshii desu ka', 'Do you want help?'), '<afterHelp>', 'It asks what they want, which is awkward to answer. ましょうか simply offers.'),
      ],
      ['Help is 手伝う. “Shall I…?”', 'mashou-ka', '{手伝|てつだ}い…'],
      rescue(u('あと{少|すこ}しなんですけどね。', 'ato sukoshi nan desu kedo ne', 'Just a little more to go, though.'), '<afterHelp>'),
    ),
    partner('copy-please', u('いいんですか？ じゃあ、これを<copies>コピーしてもらえますか？', 'ii ndesu ka? jaa, kore wo <copies> kopii shite moraemasu ka', 'Would you? Then could you make <copies> of this?'), 'check-copies', { simpler: u('コピーを<copies>お{願|ねが}いします。', 'kopii wo <copies> onegaishimasu', '<Copies>, please.') }),
    learner(
      'check-copies',
      'Check how many',
      [
        ...oks('copies', 'thanks-copies', ['desu-ne'], u('<copies>ですね。わかりました。', '<copies> desu ne. wakarimashita', '<Copies>, right? Will do.'), u('はい、<copies>ですね。', 'hai, <copies> desu ne', 'Yes, <copies>, right?'), u('<copies>ですね。', '<copies> desu ne', '<Copies>, right?')),
      ],
      ['Documents are counted in 部. Say the number back.', 'desu-ne', '<copies>…'],
      rescue(u('<copies>お{願|ねが}いします。', '<copies> onegaishimasu', '<Copies>, please.'), 'thanks-copies'),
      { keys: ['<copies>'] },
    ),
    partner('thanks-copies', u('ありがとうございます。それが{終|お}わったら、もう{帰|かえ}って{大丈夫|だいじょうぶ}ですよ。', 'arigatou gozaimasu. sore ga owattara, mou kaette daijoubu desu yo', "Thank you. Once that's done, you're free to go home."), 'leave'),
    partner('nearly-done', u('ありがとうございます。でも、もうすぐ{終|お}わるので{大丈夫|だいじょうぶ}です。{先|さき}に{帰|かえ}ってください。', 'arigatou gozaimasu. demo, mou sugu owaru node daijoubu desu. saki ni kaette kudasai', "Thank you. But I'm nearly there, so I'm fine. You go on home."), 'leave', { simpler: u('{大丈夫|だいじょうぶ}です。{帰|かえ}ってください。', 'daijoubu desu. kaette kudasai', "I'm fine. Do go home.") }),
    learner(
      'leave',
      'You’re done, and Tanaka is staying on. Say you’re off',
      [
        ...oks('off', 'good-work', ['osaki-ni'], u('じゃあ、お{先|さき}に{失礼|しつれい}します。', 'jaa, osaki ni shitsurei shimasu', "I'm off, then."), u('お{先|さき}に{失礼|しつれい}します。', 'osaki ni shitsurei shimasu', "I'm off now."), u('お{疲|つか}れさまです。お{先|さき}に{失礼|しつれい}します。', 'otsukaresama desu. osaki ni shitsurei shimasu', "Bye. I'm off now.")),
        meh('bye', u('さようなら。', 'sayounara', 'Goodbye.'), 'good-work', 'It sounds like a parting for good. At work it’s お先に失礼します.'),
      ],
      ['“Excuse me for going first.”', 'osaki-ni', 'お{先|さき}に…'],
      rescue(u('もう{六時|ろくじ}ですよ。{帰|かえ}りましょう。', 'mou rokuji desu yo. kaerimashou', "It's six already. Time to go home."), 'good-work'),
    ),
    partner('good-work', u('お{疲|つか}れさまでした。また{明日|あした}。', 'otsukaresama deshita. mata ashita', 'Good work today. See you tomorrow.'), null),

    partner('drinks', u('お{疲|つか}れさまです。{今日|きょう}、{仕事|しごと}の{後|あと}、みんなで{飲|の}みに{行|い}きませんか？', 'otsukaresama desu. kyou, shigoto no ato, minna de nomi ni ikimasen ka', "Hello. We're all going for a drink after work. Will you come?"), 'answer-drinks', { simpler: u('{今日|きょう}、{飲|の}みに{行|い}きませんか？', 'kyou, nomi ni ikimasen ka', 'Shall we go for a drink today?') }),
    learner(
      'answer-drinks',
      'You’re invited out. Say yes, or find a kind way to say no',
      [
        ...oks('yes', 'where-meet', [], u('いいですね。{行|い}きます。', 'ii desu ne. ikimasu', "Nice. I'll come."), u('はい、ぜひ。', 'hai, zehi', "Yes, I'd love to."), u('いいですね。ぜひ。', 'ii desu ne. zehi', "Nice. I'd love to."), u('はい、{行|い}きたいです。', 'hai, ikitai desu', "Yes, I'd like to go.")),
        ...oks('no', 'next-time', [], u('すみません、{今日|きょう}はちょっと…。', 'sumimasen, kyou wa chotto', "Sorry, today's a little…"), u('すみません、{今日|きょう}はちょっと。また{誘|さそ}ってください。', 'sumimasen, kyou wa chotto. mata sasotte kudasai', "Sorry, today's not great. Do ask me again.")),
      ],
      ['Yes is いいですね. A kind no is すみません、今日はちょっと…', null, 'いいですね。…'],
      rescue(u('{駅前|えきまえ}の{居酒屋|いざかや}なんですよ。', 'ekimae no izakaya nan desu yo', "It's the izakaya by the station."), 'where-meet'),
    ),
    partner('where-meet', u('じゃあ、<meet>に{一階|いっかい}で{待|ま}っていますね。', 'jaa, <meet> ni ikkai de matte imasu ne', "I'll be waiting on the ground floor at <meet>, then."), 'check-meet', { simpler: u('<meet>に、{一階|いっかい}で。', '<meet> ni, ikkai de', '<Meet>, on the ground floor.') }),
    learner(
      'check-meet',
      'Check what time you’re meeting',
      [
        ...oks('meet', 'see-you-there', ['desu-ne'], u('<meet>ですね。わかりました。', '<meet> desu ne. wakarimashita', '<Meet>, right? Got it.'), u('<meet>ですね。', '<meet> desu ne', '<Meet>, right?'), u('<meet>に{一階|いっかい}ですね。', '<meet> ni ikkai desu ne', '<Meet> on the ground floor, right?')),
      ],
      ['Say the time back with ですね.', 'desu-ne', '<meet>…'],
      rescue(u('<meet>ですよ。', '<meet> desu yo', "It's <meet>."), 'see-you-there'),
      { keys: ['<meet>'] },
    ),
    partner('see-you-there', u('はい、じゃあ、また{後|あと}で。', 'hai, jaa, mata ato de', 'Yes. See you later, then.'), null),
    partner('next-time', u('そうですか。じゃあ、また{今度|こんど}ですね。', 'sou desu ka. jaa, mata kondo desu ne', 'I see. Another time, then.'), null),

    partner('looking-for', u('すみません、{山本|やまもと}さんはいますか？', 'sumimasen, yamamoto san wa imasu ka', 'Excuse me, is Yamamoto in?'), 'say-away', { variants: [u('お{疲|つか}れさまです。{山本|やまもと}さん、いらっしゃいますか？', 'otsukaresama desu. yamamoto san, irasshaimasu ka', 'Hello. Is Yamamoto around?')] }),
    learner(
      'say-away',
      'Yamamoto sits next to you, but is <away> just now',
      [
        ...oks('away', 'back-when', [], u('{今|いま}、<away>。', 'ima, <away>', 'Yamamoto is <away> at the moment.'), u('{山本|やまもと}さんは{今|いま}、<away>。', 'yamamoto san wa ima, <away>', 'Yamamoto is <away> at the moment.'), u('すみません、{今|いま}、<away>。', 'sumimasen, ima, <away>', "I'm sorry, Yamamoto is <away> at the moment.")),
        meh('not-here', u('いません。', 'imasen', 'Not here.'), 'back-when', 'True, but it closes the door. Saying where they are is more help.'),
      ],
      ['会議中 is “in a meeting”; 〜ています says what someone is off doing.', null, '{今|いま}、…'],
      rescue(u('お{席|せき}にいませんね。', 'oseki ni imasen ne', 'Not at the desk, I see.'), 'back-when'),
    ),
    partner('back-when', u('そうですか。{何時|なんじ}ごろ{戻|もど}りますか？', 'sou desu ka. nanji goro modorimasu ka', 'I see. About what time will Yamamoto be back?'), 'say-back', { simpler: u('いつ{戻|もど}りますか？', 'itsu modorimasu ka', 'When will Yamamoto be back?') }),
    learner(
      'say-back',
      'By <back>, you think',
      [
        ...oks('by', 'pass-on', ['made-ni'], u('<back>までに{戻|もど}ると{思|おも}います。', '<back> made ni modoru to omoimasu', 'Back by <back>, I think.'), u('<back>までには{戻|もど}ります。', '<back> made ni wa modorimasu', 'Back by <back>.'), u('<back>までに{戻|もど}ります。', '<back> made ni modorimasu', 'Back by <back>.')),
        ...oks('around', 'pass-on', [], u('<back>ごろ{戻|もど}ると{思|おも}います。', '<back> goro modoru to omoimasu', 'Back at about <back>, I think.'), u('<back>ごろです。', '<back> goro desu', 'At about <back>.')),
      ],
      ['The time, “by”, 戻る, and “I think”.', 'made-ni', '<back>までに…'],
      rescue(u('<back>ごろですか？', '<back> goro desu ka', 'About <back>?'), 'pass-on'),
    ),
    partner('pass-on', u('じゃあ、{後|あと}で<contact>をくださいと{伝|つた}えてもらえますか？', 'jaa, ato de <contact> wo kudasai to tsutaete moraemasu ka', "Then could you pass on that I'd like <contact> later?"), 'will-pass-on', { simpler: u('「{後|あと}で<contact>をください」と{言|い}ってください。', 'ato de <contact> wo kudasai to itte kudasai', "Please say I'd like <contact> later.") }),
    learner(
      'will-pass-on',
      'You have a message to pass on. Check what they want, and say you will',
      [
        ...oks('pass', 'thanks-pass', ['desu-ne'], u('<contact>ですね。{伝|つた}えます。', '<contact> desu ne. tsutaemasu', "<Contact>, right? I'll pass it on."), u('<contact>ですね。わかりました。', '<contact> desu ne. wakarimashita', '<Contact>, right? Will do.'), u('はい、<contact>ですね。{伝|つた}えておきます。', 'hai, <contact> desu ne. tsutaete okimasu', "Yes, <contact>, right? I'll let Yamamoto know.")),
      ],
      ['伝える is “pass on”. A call or an email? Say it back.', 'desu-ne', '<contact>…'],
      rescue(u('<contact>をお{願|ねが}いします、と。', '<contact> wo onegaishimasu, to', 'Just: <contact>, please.'), 'thanks-pass'),
      { keys: ['<contact>'] },
    ),
    partner('thanks-pass', u('ありがとうございます。お{願|ねが}いします。', 'arigatou gozaimasu. onegaishimasu', 'Thank you. I appreciate it.'), null),

    partner('not-yet', u('<doc>、もうできましたか？', '<doc>, mou dekimashita ka', 'Is <doc> done yet?'), 'say-not-yet', { simpler: u('できましたか？', 'dekimashita ka', 'Is it done?') }),
    learner(
      'say-not-yet',
      'It isn’t. Own up, with a sorry',
      [
        ...oks('not-yet', 'new-deadline', [], u('すみません、まだです。', 'sumimasen, mada desu', "I'm sorry, not yet."), u('すみません、まだできていません。', 'sumimasen, mada dekite imasen', "I'm sorry, it isn't done yet."), u('すみません、まだなんです。', 'sumimasen, mada nan desu', "I'm sorry, I'm afraid not yet."), u('すみません、まだ{終|お}わっていません。', 'sumimasen, mada owatte imasen', "I'm sorry, I haven't finished yet.")),
        meh('not-done', u('いいえ、できませんでした。', 'iie, dekimasen deshita', "No, I couldn't do it."), 'new-deadline', 'That says you’ve given up on it. “Not yet” is まだです.'),
      ],
      ['“Not yet” is まだ.', null, 'すみません、まだ…'],
      rescue(u('まだみたいですね。', 'mada mitai desu ne', 'Not yet, by the look of it.'), 'new-deadline'),
    ),
    partner('new-deadline', u('そうですか。じゃあ、<extended>までにできますか？', 'sou desu ka. jaa, <extended> made ni dekimasu ka', 'I see. Then can you have it by <extended>?'), 'promise', { simpler: u('<extended>までにお{願|ねが}いします。', '<extended> made ni onegaishimasu', 'By <extended>, please.') }),
    learner(
      'promise',
      'That’s kinder than you feared. Promise it by then',
      [
        ...oks('by', 'offer-you', ['made-ni'], u('はい、<extended>までにできます。', 'hai, <extended> made ni dekimasu', 'Yes, I can have it done by <extended>.'), u('<extended>までにできます。', '<extended> made ni dekimasu', 'I can have it done by <extended>.'), u('はい、<extended>までに{終|お}わります。', 'hai, <extended> made ni owarimasu', "Yes, I'll be finished by <extended>."), u('<extended>までですね。わかりました。', '<extended> made desu ne. wakarimashita', 'By <extended>, right? Understood.')),
      ],
      ['Say their deadline back, with までに and “can be done”.', 'made-ni', 'はい、<extended>…'],
      rescue(u('<extended>なら{間|ま}に{合|あ}います。', '<extended> nara maniaimasu', '<Extended> will still be in time.'), 'offer-you'),
      { keys: ['<extended>'] },
    ),
    partner('offer-you', u('よかった。{何|なに}か{手伝|てつだ}いましょうか？', 'yokatta. nanika tetsudaimashou ka', 'Good. Shall I help with anything?'), 'answer-offer'),
    learner(
      'answer-offer',
      'Now they’re offering you a hand. Take it, or say you can manage',
      [
        ...oks('manage', 'thats-that', ['daijoubu-desu'], u('ありがとうございます。{大丈夫|だいじょうぶ}です。', 'arigatou gozaimasu. daijoubu desu', "Thank you. I'm all right."), u('{大丈夫|だいじょうぶ}です。ありがとうございます。', 'daijoubu desu. arigatou gozaimasu', "I'm all right. Thank you.")),
        ...oks('please', 'thats-that', ['onegaishimasu'], u('いいんですか？ お{願|ねが}いします。', 'ii ndesu ka? onegaishimasu', 'Would you? Yes, please.'), u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('ありがとうございます。お{願|ねが}いします。', 'arigatou gozaimasu. onegaishimasu', 'Thank you. Yes, please.')),
      ],
      ['Thank them either way.', 'daijoubu-desu', 'ありがとう…'],
      rescue(u('{遠慮|えんりょ}しないでくださいね。', 'enryo shinaide kudasai ne', "Don't be shy about it."), 'thats-that'),
    ),
    partner('thats-that', u('わかりました。{無理|むり}しないでくださいね。', 'wakarimashita. muri shinaide kudasai ne', "All right. Don't overdo it."), null),
  ],
  twists: [
    { id: 'not-yet', briefing: 'You promised <doc> for today, and it isn’t finished.', startTurnId: 'not-yet' },
    { id: 'drinks', briefing: 'The day is nearly over, and Tanaka stops by your desk.', startTurnId: 'drinks' },
    { id: 'message', briefing: 'Someone comes looking for Yamamoto, who sits beside you.', startTurnId: 'looking-for' },
  ],
};

export default workplace;
