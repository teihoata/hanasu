import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const hairSalon: Scenario = {
  id: 'hair-salon',
  briefing: 'You’re in the chair. You want it <style>, about <length> off, and your fringe <fringe>.',
  partner: { name: '{美容師|びようし}さん', role: 'Hairdresser', register: 'keigo' },
  registerNote: 'Hairdressers chat politely while they work. です and ます are plenty, and short answers aren’t rude.',
  tips: [
    'A photo on your phone says more than any adjective. この写真みたいに means “like this photo”.',
    'The shampoo questions are always the same two: is the water all right, and does it itch anywhere.',
    '〜め means “on the 〜 side”: 短め, 長め, 軽め. Handy when you aren’t sure.',
  ],
  slots: [
    slot('me', v('スミス', 'sumisu', 'Smith')),
    slot('style', v('{短|みじか}め', 'mijikame', 'on the short side'), v('ボブ', 'bobu', 'in a bob'), v('ショート', 'shooto', 'short')),
    slot('length', v('{三|さん}センチ', 'san senchi', 'three centimetres'), v('{五|ご}センチ', 'go senchi', 'five centimetres'), v('{二|に}センチ', 'ni senchi', 'two centimetres'), v('{十|じゅっ}センチ', 'jussenchi', 'ten centimetres')),
    slot('fringe', v('そのままで', 'sono mama de', 'left as it is'), v('{少|すこ}し{短|みじか}く', 'sukoshi mijikaku', 'a little shorter'), v('{眉|まゆ}の{上|うえ}で', 'mayu no ue de', 'above your eyebrows')),
    slot('price', v('{四千五百円|よんせんごひゃくえん}', 'yonsen gohyakuen', '4,500 yen'), v('{五千円|ごせんえん}', 'gosen en', '5,000 yen'), v('{三千八百円|さんぜんはっぴゃくえん}', 'sanzen happyakuen', '3,800 yen'), v('{六千二百円|ろくせんにひゃくえん}', 'rokusen nihyakuen', '6,200 yen')),
    slot('more', v('{一|いっ}センチ', 'issenchi', 'one centimetre'), v('{二|に}センチ', 'ni senchi', 'two centimetres'), v('{五|ご}ミリ', 'go miri', 'five millimetres')),
    slot('wait', v('{二十分|にじゅっぷん}', 'nijuppun', 'twenty minutes'), v('{三十分|さんじゅっぷん}', 'sanjuppun', 'thirty minutes'), v('{一時間|いちじかん}', 'ichijikan', 'an hour')),
    way('afterWater', 'finished', 'day-off', 'itchy'),
  ],
  introduces: [
    chunk('ni-shitai-ndesu-ga', '〜にしたいんですが', '〜 ni shitai ndesu ga', "I'd like it 〜", 'にする is making it so: a style, a colour, a day. The trailing が asks what they think.', [u('{短|みじか}めにしたいんですが。', 'mijikame ni shitai ndesu ga', "I'd like it on the short side.")]),
    chunk('kurai-kitte-kudasai', '〜くらい{切|き}ってください', '〜 kurai kitte kudasai', 'Cut about 〜, please', 'Give a number. 少し can mean one centimetre to you and five to them.', [u('{三|さん}センチくらい{切|き}ってください。', 'san senchi kurai kitte kudasai', 'Cut about three centimetres, please.')]),
    chunk('choudo-ii-desu', 'ちょうどいいです', 'choudo ii desu', "It's just right", 'For water, size, volume, length. It’s warmer than 大丈夫です.', [u('はい、ちょうどいいです。', 'hai, choudo ii desu', "Yes, it's just right.")]),
  ],
  reviews: ['mou-sukoshi', 'daijoubu-desu', 'onegaishimasu', 'de-onegaishimasu', 'desu-ne'],
  drills: [
    listenFor('catch-water', ['choudo-ii-desu'], 'What are they asking about?', u('お{湯|ゆ}{加減|かげん}はいかがですか？', 'oyu kagen wa ikaga desu ka', 'How is the water?'), ['The temperature of the water', 'The length of your hair', 'What you’d like to drink'], 0),
    shadow('shadow-style', ['ni-shitai-ndesu-ga'], 'Say you’d like it <style>.', u('<style>にしたいんですが。', '<style> ni shitai ndesu ga', "I'd like it <style>.")),
    build('build-length', ['kurai-kitte-kudasai'], 'Three centimetres or so should come off.', u('{三|さん}センチくらい{切|き}ってください。', 'san senchi kurai kitte kudasai', 'Cut about three centimetres, please.'), ['{三|さん}センチ', 'くらい', '{切|き}って', 'ください'], ['に', 'を'], 'An amount goes straight before the verb, with no particle.'),
    build('build-photo', ['ni-shitai-ndesu-ga'], 'You have a photo. You want it like this.', u('この{写真|しゃしん}みたいにしたいんですが。', 'kono shashin mitai ni shitai ndesu ga', "I'd like it like this photo."), ['この', '{写真|しゃしん}', 'みたい', 'に', 'したいんですが'], ['を', 'で'], 'みたい is “like”, and に joins it to する.'),
    swap('swap-style', ['ni-shitai-ndesu-ga'], 'Now you want it black.', '〜にしたいんですが', u('ショートにしたいんですが。', 'shooto ni shitai ndesu ga', "I'd like it short."), u('{黒|くろ}にしたいんですが。', 'kuro ni shitai ndesu ga', "I'd like it black.")),
    respond('respond-itch', ['daijoubu-desu'], 'It doesn’t itch anywhere.', u('かゆいところはございませんか？', 'kayui tokoro wa gozaimasen ka', 'Does it itch anywhere?'), u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine."), [u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, I'm fine."), u('ありません。', 'arimasen', 'Nowhere.'), u('ないです。', 'nai desu', 'Nowhere.')]),
    shadow('shadow-right', ['choudo-ii-desu'], 'The water is perfect.', u('はい、ちょうどいいです。', 'hai, choudo ii desu', "Yes, it's just right.")),
  ],
  recalls: [
    recall('like-style', ['ni-shitai-ndesu-ga'], 'You sit down at a new salon. You want it <style>.', u('<style>にしたいんですが。', '<style> ni shitai ndesu ga', "I'd like it <style>."), [u('<style>にしてください。', '<style> ni shite kudasai', 'Make it <style>, please.'), u('<style>でお{願|ねが}いします。', '<style> de onegaishimasu', '<Style>, please.')]),
    recall('like-day', ['ni-shitai-ndesu-ga'], 'You booked for Friday but Saturday suits you better. Tell the shop.', u('{土曜日|どようび}にしたいんですが。', 'doyoubi ni shitai ndesu ga', "I'd like to make it Saturday."), [u('すみません、{土曜日|どようび}にしたいんですが。', 'sumimasen, doyoubi ni shitai ndesu ga', "Sorry, I'd like to make it Saturday."), u('{土曜日|どようび}にしてもいいですか？', 'doyoubi ni shite mo ii desu ka', 'May I make it Saturday?')]),
    recall('cut-length', ['kurai-kitte-kudasai'], 'They ask how much to take off. About <length>.', u('<length>くらい{切|き}ってください。', '<length> kurai kitte kudasai', 'Cut about <length>, please.'), [u('<length>くらいお{願|ねが}いします。', '<length> kurai onegaishimasu', 'About <length>, please.'), u('<length>くらいです。', '<length> kurai desu', 'About <length>.')]),
    recall('cut-trousers', ['kurai-kitte-kudasai'], 'New trousers, far too long. Have the tailor cut about five centimetres off.', u('{五|ご}センチくらい{切|き}ってください。', 'go senchi kurai kitte kudasai', 'Cut about five centimetres, please.'), [u('{五|ご}センチくらい{切|き}ってもらえますか？', 'go senchi kurai kitte moraemasu ka', 'Could you cut about five centimetres?'), u('{五|ご}センチくらいお{願|ねが}いします。', 'go senchi kurai onegaishimasu', 'About five centimetres, please.')]),
    recall('right-bath', ['choudo-ii-desu'], 'Your host has run you a bath and calls through the door: is it too hot? It’s perfect.', u('ちょうどいいです。', 'choudo ii desu', "It's just right."), [u('はい、ちょうどいいです。', 'hai, choudo ii desu', "Yes, it's just right."), u('いいえ、ちょうどいいです。', 'iie, choudo ii desu', "No, it's just right."), u('ちょうどいいですよ。', 'choudo ii desu yo', "It's just right, really.")]),
    recall('right-shoes', ['choudo-ii-desu'], 'You try on some shoes. サイズはいかがですか, they ask. A perfect fit.', u('ちょうどいいです。', 'choudo ii desu', "They're just right."), [u('サイズはちょうどいいです。', 'saizu wa choudo ii desu', 'The size is just right.'), u('はい、ちょうどいいです。', 'hai, choudo ii desu', "Yes, they're just right.")]),
  ],
  startTurnId: 'today',
  turns: [
    partner('today', u('<me>{様|さま}、お{待|ま}たせいたしました。{今日|きょう}はどうなさいますか？', '<me> sama, omatase itashimashita. kyou wa dou nasaimasu ka', 'Thank you for waiting, <me>. What would you like today?'), 'say-style', { variants: [u('<me>{様|さま}ですね。{今日|きょう}はどんな{感|かん}じにしましょうか？', '<me> sama desu ne. kyou wa donna kanji ni shimashou ka', '<Me>, isn’t it? What sort of look shall we go for today?')], simpler: u('{今日|きょう}はどうしますか？', 'kyou wa dou shimasu ka', 'What would you like today?') }),
    learner(
      'say-style',
      'You’d like it <style>',
      [
        ok('style', u('<style>にしたいんですが。', '<style> ni shitai ndesu ga', "I'd like it <style>."), 'how-much', ['ni-shitai-ndesu-ga']),
        ...oks('style-alt', 'how-much', [], u('<style>にしてください。', '<style> ni shite kudasai', 'Make it <style>, please.'), u('カットをお{願|ねが}いします。<style>にしたいんですが。', 'katto wo onegaishimasu. <style> ni shitai ndesu ga', "A cut, please. I'd like it <style>.")),
        ok('style-de', u('<style>でお{願|ねが}いします。', '<style> de onegaishimasu', '<Style>, please.'), 'how-much', ['de-onegaishimasu']),
        meh('style-tai', u('<style>にしたいです。', '<style> ni shitai desu', 'I want it <style>.'), 'how-much', 'Fine, if a little flat. んですが asks what they think as well.', ['ni-shitai-ndesu-ga']),
      ],
      ['The style, に, and “I’d like to make it”.', 'ni-shitai-ndesu-ga', '<style>に…'],
      rescue(u('<style>ですか？', '<style> desu ka', '<Style>?'), 'how-much'),
    ),
    partner('how-much', u('いいですね。{長|なが}さは、どのくらい{切|き}りましょうか？', 'ii desu ne. nagasa wa, dono kurai kirimashou ka', 'Lovely. How much shall I take off?'), 'say-length', { simpler: u('{何|なん}センチ{切|き}りますか？', 'nan senchi kirimasu ka', 'How many centimetres shall I cut?') }),
    learner(
      'say-length',
      'About <length> off',
      [
        ok('length', u('<length>くらい{切|き}ってください。', '<length> kurai kitte kudasai', 'Cut about <length>, please.'), 'ask-fringe', ['kurai-kitte-kudasai']),
        ...oks('length-alt', 'ask-fringe', ['kurai-kitte-kudasai'], u('<length>くらいお{願|ねが}いします。', '<length> kurai onegaishimasu', 'About <length>, please.'), u('<length>くらい{切|き}ってもらえますか？', '<length> kurai kitte moraemasu ka', 'Could you cut about <length>?'), u('<length>くらいです。', '<length> kurai desu', 'About <length>.')),
      ],
      ['A number, センチ, “about”, and “please cut”.', 'kurai-kitte-kudasai', '<length>…'],
      rescue(u('<length>くらいでしょうか？', '<length> kurai deshou ka', 'About <length>, would you say?'), 'ask-fringe'),
    ),
    partner('ask-fringe', u('はい。{前髪|まえがみ}はどうされますか？', 'hai. maegami wa dou saremasu ka', 'Right. And your fringe?'), 'say-fringe', { simpler: u('{前髪|まえがみ}も{切|き}りますか？', 'maegami mo kirimasu ka', 'Shall I cut the fringe too?') }),
    learner(
      'say-fringe',
      '前髪 is your fringe. You want it <fringe>',
      [
        ...oks('fringe', 'water', ['onegaishimasu'], u('{前髪|まえがみ}は<fringe>お{願|ねが}いします。', 'maegami wa <fringe> onegaishimasu', 'The fringe <fringe>, please.'), u('<fringe>お{願|ねが}いします。', '<fringe> onegaishimasu', '<Fringe>, please.')),
      ],
      ['そのまま is “as it is”, 短く “short”, 眉 “eyebrows”. Then please.', 'onegaishimasu', '{前髪|まえがみ}は…'],
      rescue(u('では、{切|き}りすぎないようにしますね。', 'dewa, kirisuginai you ni shimasu ne', "I'll be careful not to take too much off, then."), 'water'),
    ),
    partner('water', u('かしこまりました。では、シャンプーしますね。…お{湯|ゆ}{加減|かげん}はいかがですか？', 'kashikomarimashita. dewa, shanpuu shimasu ne. oyu kagen wa ikaga desu ka', "Certainly. I'll wash it first. … How is the water?"), 'water-ok', { simpler: u('お{湯|ゆ}は{熱|あつ}くないですか？', 'oyu wa atsuku nai desu ka', "The water isn't too hot?") }),
    learner(
      'water-ok',
      'The water is perfect. Tell them',
      [
        ...oks('right', '<afterWater>', ['choudo-ii-desu'], u('ちょうどいいです。', 'choudo ii desu', "It's just right."), u('はい、ちょうどいいです。', 'hai, choudo ii desu', "Yes, it's just right.")),
        ...oks('fine', '<afterWater>', [], u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "It's fine."), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, it's fine."), u('{気持|きも}ちいいです。', 'kimochi ii desu', 'It feels good.')),
      ],
      ['“Exactly good.”', 'choudo-ii-desu', 'ちょうど…'],
      rescue(u('{熱|あつ}かったら、{言|い}ってくださいね。', 'atsukattara, itte kudasai ne', "Do say if it's too hot."), '<afterWater>'),
    ),
    partner('day-off', u('{今日|きょう}は、お{仕事|しごと}はお{休|やす}みですか？', 'kyou wa, oshigoto wa oyasumi desu ka', 'Do you have the day off today?'), 'say-off', { simpler: u('{今日|きょう}は{休|やす}みですか？', 'kyou wa yasumi desu ka', 'Is today your day off?') }),
    learner(
      'say-off',
      'Small talk. You do have the day off',
      [
        ...oks('off', 'finished', [], u('はい、{休|やす}みです。', 'hai, yasumi desu', "Yes, it's my day off."), u('はい、{今日|きょう}は{休|やす}みです。', 'hai, kyou wa yasumi desu', "Yes, I'm off today."), u('はい、そうです。', 'hai, sou desu', 'Yes, I do.'), u('はい、そうなんです。', 'hai, sou nan desu', 'Yes, I do, as it happens.')),
      ],
      ['A day off is 休み.', null, 'はい、{休|やす}み…'],
      rescue(u('いいお{天気|てんき}ですしね。', 'ii otenki desu shi ne', "It's lovely weather for it, too."), 'finished'),
    ),
    partner('itchy', u('かゆいところはございませんか？', 'kayui tokoro wa gozaimasen ka', 'Does it itch anywhere?'), 'no-itch', { simpler: u('{大丈夫|だいじょうぶ}ですか？', 'daijoubu desu ka', 'Is everything all right?') }),
    learner(
      'no-itch',
      'The question every salon asks. You’re fine',
      [
        ...oks('fine', 'finished', ['daijoubu-desu'], u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine."), u('はい、{大丈夫|だいじょうぶ}です。', 'hai, daijoubu desu', "Yes, I'm fine.")),
        ...oks('none', 'finished', [], u('ありません。', 'arimasen', 'Nowhere.'), u('{特|とく}にないです。', 'toku ni nai desu', 'Nowhere in particular.')),
      ],
      ['かゆい is itchy. Nearly everyone answers the same way.', 'daijoubu-desu', '{大丈夫|だいじょうぶ}…'],
      rescue(u('では、{流|なが}しますね。', 'dewa, nagashimasu ne', "I'll rinse it, then."), 'finished'),
    ),
    partner('finished', u('はい、お{疲|つか}れ{様|さま}でした。{長|なが}さはいかがですか？', 'hai, otsukaresama deshita. nagasa wa ikaga desu ka', 'There, all done. How is the length?'), 'length-ok', { variants: [u('はい、できました。いかがでしょうか？', 'hai, dekimashita. ikaga deshou ka', 'There, finished. What do you think?')], simpler: u('{長|なが}さはどうですか？', 'nagasa wa dou desu ka', 'How is the length?') }),
    learner(
      'length-ok',
      'You look in the mirror, and you like it',
      [
        ...oks('right', 'pay', ['choudo-ii-desu'], u('ちょうどいいです。ありがとうございます。', 'choudo ii desu. arigatou gozaimasu', "It's just right. Thank you."), u('ちょうどいいです。', 'choudo ii desu', "It's just right.")),
        ...oks('good', 'pay', [], u('いいですね。ありがとうございます。', 'ii desu ne. arigatou gozaimasu', "It's lovely. Thank you."), u('とてもいいです。', 'totemo ii desu', "It's very nice."), u('{大丈夫|だいじょうぶ}です。ありがとうございます。', 'daijoubu desu. arigatou gozaimasu', "It's fine. Thank you.")),
      ],
      ['The same words as for the water.', 'choudo-ii-desu', 'ちょうど…'],
      rescue(u('よくお{似合|にあ}いですよ。', 'yoku oniai desu yo', 'It really suits you.'), 'pay'),
    ),
    partner('pay', u('よかったです。では、お{会計|かいけい}は<price>でございます。', 'yokatta desu. dewa, okaikei wa <price> de gozaimasu', "I'm glad. That comes to <price>, then."), 'check-price', { simpler: u('<price>です。', '<price> desu', '<price>.') }),
    learner(
      'check-price',
      'Check the price as you find your purse',
      [
        ...oks('price', 'see-you', ['desu-ne'], u('<price>ですね。', '<price> desu ne', '<price>, right?'), u('はい、<price>ですね。', 'hai, <price> desu ne', 'Yes, <price>, right?'), u('<price>ですね。カードでお{願|ねが}いします。', '<price> desu ne. kaado de onegaishimasu', '<price>, right? By card, please.')),
      ],
      ['Say the price back with ですね.', 'desu-ne', '<price>…'],
      rescue(u('<price>お{願|ねが}いいたします。', '<price> onegai itashimasu', '<price>, please.'), 'see-you'),
      { keys: ['<price>'] },
    ),
    partner('see-you', u('ありがとうございます。またお{待|ま}ちしております。', 'arigatou gozaimasu. mata omachi shite orimasu', 'Thank you. We look forward to seeing you again.'), null),

    partner('mirror', u('こんな{感|かん}じで、いかがでしょうか？', 'konna kanji de, ikaga deshou ka', 'How is it, like this?'), 'bit-shorter', { simpler: u('どうですか？', 'dou desu ka', 'How is it?') }),
    learner(
      'bit-shorter',
      'It’s still too long for you. Speak up now, while they have the scissors',
      [
        ...oks('shorter', 'how-much-more', ['mou-sukoshi'], u('もう{少|すこ}し{短|みじか}くしてもらえますか？', 'mou sukoshi mijikaku shite moraemasu ka', 'Could you make it a bit shorter?'), u('もう{少|すこ}し{短|みじか}くしてください。', 'mou sukoshi mijikaku shite kudasai', 'Make it a bit shorter, please.'), u('もう{少|すこ}し{切|き}ってください。', 'mou sukoshi kitte kudasai', 'Cut a bit more, please.'), u('もう{少|すこ}し{短|みじか}くお{願|ねが}いします。', 'mou sukoshi mijikaku onegaishimasu', 'A bit shorter, please.')),
        ok('like-shorter', u('もう{少|すこ}し{短|みじか}くしたいんですが。', 'mou sukoshi mijikaku shitai ndesu ga', "I'd like it a bit shorter."), 'how-much-more', ['mou-sukoshi']),
      ],
      ['“A bit more” is もう少し. Shorter is 短く.', 'mou-sukoshi', 'もう{少|すこ}し…'],
      rescue(u('もう{少|すこ}し{切|き}りましょうか？', 'mou sukoshi kirimashou ka', 'Shall I take a little more off?'), 'how-much-more'),
    ),
    partner('how-much-more', u('かしこまりました。あと<more>くらいでしょうか？', 'kashikomarimashita. ato <more> kurai deshou ka', 'Certainly. Another <more> or so?'), 'agree-more', { simpler: u('<more>くらい{切|き}りますか？', '<more> kurai kirimasu ka', 'Shall I cut about <more>?') }),
    learner(
      'agree-more',
      'They suggest an amount. Agree, and say it back so there’s no mistake',
      [
        ...oks('more', 'finished', [], u('はい、<more>くらいお{願|ねが}いします。', 'hai, <more> kurai onegaishimasu', 'Yes, about <more>, please.'), u('はい、<more>お{願|ねが}いします。', 'hai, <more> onegaishimasu', 'Yes, <more>, please.')),
        ok('more-cut', u('<more>くらい{切|き}ってください。', '<more> kurai kitte kudasai', 'Cut about <more>, please.'), 'finished', ['kurai-kitte-kudasai']),
      ],
      ['あと is “another”. Say the amount back, and please.', 'kurai-kitte-kudasai', 'はい、<more>…'],
      rescue(u('では、<more>だけ{切|き}りますね。', 'dewa, <more> dake kirimasu ne', "I'll take off just <more>, then."), 'finished'),
      { keys: ['<more>'] },
    ),

    partner('no-booking', u('いらっしゃいませ。{今|いま}からですと、<wait>ほどお{待|ま}ちいただきますが…。', 'irasshaimase. ima kara desu to, <wait> hodo omachi itadakimasu ga', "Hello. If it's for now, the wait is about <wait>…"), 'will-wait', { simpler: u('<wait>{待|ま}ちます。{大丈夫|だいじょうぶ}ですか？', '<wait> machimasu. daijoubu desu ka', "It's a wait of <wait>. Is that all right?") }),
    learner(
      'will-wait',
      'You don’t mind. Check how long, and say you’ll wait',
      [
        ...oks('wait', 'take-seat', [], u('<wait>ですね。{待|ま}ちます。', '<wait> desu ne. machimasu', "<Wait>, right? I'll wait."), u('<wait>なら{大丈夫|だいじょうぶ}です。', '<wait> nara daijoubu desu', '<Wait> is fine.')),
        ...oks('wait-ne', 'take-seat', ['desu-ne'], u('<wait>ですね。{大丈夫|だいじょうぶ}です。', '<wait> desu ne. daijoubu desu', "<Wait>, right? That's fine."), u('<wait>ですね。わかりました。', '<wait> desu ne. wakarimashita', '<Wait>, right? All right.')),
      ],
      ['Say the time back. “I’ll wait” is 待ちます.', 'desu-ne', '<wait>…'],
      rescue(u('<wait>くらいですが、よろしいですか？', '<wait> kurai desu ga, yoroshii desu ka', "It's about <wait>. Is that all right?"), 'take-seat'),
      { keys: ['<wait>'] },
    ),
    partner('take-seat', u('ありがとうございます。お{名前|なまえ}をお{願|ねが}いします。', 'arigatou gozaimasu. onamae wo onegaishimasu', 'Thank you. Your name, please.'), 'give-name', { simpler: u('お{名前|なまえ}は？', 'onamae wa', 'Your name?') }),
    learner(
      'give-name',
      'Give the name <me>',
      [
        ...oks('name', 'today', [], u('<me>です。', '<me> desu', "It's <me>."), u('<me>といいます。', '<me> to iimasu', "It's <me>."), u('<me>と{申|もう}します。', '<me> to moushimasu', 'My name is <me>.')),
      ],
      ['Just the name, and です.', null, '<me>…'],
      rescue(u('こちらにお{書|か}きいただけますか？', 'kochira ni okaki itadakemasu ka', 'Could you write it here?'), 'today'),
    ),

    partner('offer-colour', u('{今日|きょう}はカットですね。カラーもご{一緒|いっしょ}にいかがですか？', 'kyou wa katto desu ne. karaa mo goissho ni ikaga desu ka', "It's a cut today, isn't it? How about some colour as well?"), 'no-colour', { simpler: u('カラーもしますか？', 'karaa mo shimasu ka', 'Colour as well?') }),
    learner(
      'no-colour',
      'They’re offering something extra. You only came for a cut',
      [
        ...oks('cut-only', 'treatment', [], u('カットだけでお{願|ねが}いします。', 'katto dake de onegaishimasu', 'Just a cut, please.'), u('{今日|きょう}はカットだけで{大丈夫|だいじょうぶ}です。', 'kyou wa katto dake de daijoubu desu', "Just a cut is fine today.")),
        ...oks('no-colour', 'treatment', ['daijoubu-desu'], u('カラーは{大丈夫|だいじょうぶ}です。', 'karaa wa daijoubu desu', "I'm fine without colour."), u('いいえ、{大丈夫|だいじょうぶ}です。', 'iie, daijoubu desu', "No, I'm fine.")),
      ],
      ['“Only” is だけ. Or turn it down softly.', 'daijoubu-desu', 'カットだけ…'],
      rescue(u('では、カットだけですね。', 'dewa, katto dake desu ne', 'Just a cut, then.'), 'treatment'),
    ),
    partner('treatment', u('かしこまりました。どんな{感|かん}じにしましょうか？', 'kashikomarimashita. donna kanji ni shimashou ka', 'Certainly. What sort of look shall we go for?'), 'say-style', { simpler: u('どうしますか？', 'dou shimasu ka', 'What would you like?') }),
  ],
  twists: [
    { id: 'still-long', briefing: 'They hold up the mirror, and it isn’t short enough.', startTurnId: 'mirror' },
    { id: 'walk-in', briefing: 'You haven’t booked. You put your head round the door.', startTurnId: 'no-booking' },
    { id: 'something-extra', briefing: 'You came for a cut, and they have other ideas.', startTurnId: 'offer-colour' },
  ],
};

export default hairSalon;
