import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const neighbour: Scenario = {
  id: 'neighbour',
  briefing: 'You, <me>, have just moved in <where>. Ring the bell, introduce yourself, and find out which day the rubbish goes.',
  partner: { name: '{森|もり}さん', role: 'Neighbour', register: 'polite' },
  registerNote: 'Neighbours keep to です and ます for years, and are none the less friendly for it.',
  tips: [
    'A small gift when you move in is still a kind touch: a towel, or something sweet.',
    'Rubbish goes out on the morning of its day, not the night before. Each kind has its own.',
    'お出かけですか is a greeting, not a question. ちょっとそこまで answers it and tells nothing.',
  ],
  slots: [
    slot('me', v('スミス', 'sumisu', 'Smith')),
    slot('where', v('{隣|となり}', 'tonari', 'next door'), v('{上|うえ}の{階|かい}', 'ue no kai', 'upstairs'), v('{下|した}の{階|かい}', 'shita no kai', 'downstairs')),
    slot(
      'day',
      v('{火曜日|かようび}と{金曜日|きんようび}', 'kayoubi to kinyoubi', 'Tuesdays and Fridays'),
      v('{月曜日|げつようび}と{木曜日|もくようび}', 'getsuyoubi to mokuyoubi', 'Mondays and Thursdays'),
      v('{水曜日|すいようび}と{土曜日|どようび}', 'suiyoubi to doyoubi', 'Wednesdays and Saturdays'),
    ),
    slot('spot', v('{駐車場|ちゅうしゃじょう}の{横|よこ}', 'chuushajou no yoko', 'beside the car park'), v('{公園|こうえん}の{前|まえ}', 'kouen no mae', 'in front of the park'), v('{階段|かいだん}の{下|した}', 'kaidan no shita', 'under the stairs')),
    slot('home', v('{一人|ひとり}', 'hitori', 'on your own', { say: v('{一人|ひとり}です', 'hitori desu', "I'm on my own") }), v('{家族|かぞく}', 'kazoku', 'with your family', { say: v('{家族|かぞく}と{一緒|いっしょ}です', 'kazoku to issho desu', "I'm with my family") }), v('{友達|ともだち}', 'tomodachi', 'with a friend', { say: v('{友達|ともだち}と{一緒|いっしょ}です', 'tomodachi to issho desu', "I'm with a friend") })),
    slot('rain', v('{午後|ごご}', 'gogo', 'this afternoon'), v('{夕方|ゆうがた}', 'yuugata', 'this evening'), v('お{昼|ひる}ごろ', 'ohiru goro', 'around noon')),
    slot('quiet', v('{十時|じゅうじ}', 'juuji', 'ten'), v('{九時|くじ}', 'kuji', 'nine'), v('{十一時|じゅういちじ}', 'juuichiji', 'eleven')),
    slot('fruit', v('みかん', 'mikan', 'mandarins'), v('りんご', 'ringo', 'apples'), v('{柿|かき}', 'kaki', 'persimmons'), v('じゃがいも', 'jagaimo', 'potatoes')),
    slot('today', v('{缶|かん}とびん', 'kan to bin', 'cans and bottles'), v('プラスチック', 'purasuchikku', 'plastic'), v('{段|だん}ボール', 'danbooru', 'cardboard')),
    way('afterDay', 'who-with', 'know-spot'),
  ],
  introduces: [
    chunk('hikkoshite-kimashita', '〜に{引|ひ}っ{越|こ}してきました', '〜 ni hikkoshite kimashita', "I've just moved in 〜", 'てきました is “and here I am”. Before your name it becomes 引っ越してきた〜です.', [u('{隣|となり}に{引|ひ}っ{越|こ}してきました。', 'tonari ni hikkoshite kimashita', "I've just moved in next door.")]),
    chunk('yoroshiku-onegaishimasu', 'よろしくお{願|ねが}いします', 'yoroshiku onegaishimasu', 'I look forward to knowing you', 'Closes every introduction, and any time you will need someone’s goodwill. English has no word for it.', [u('これからよろしくお{願|ねが}いします。', 'kore kara yoroshiku onegaishimasu', 'I hope we’ll get on well.')]),
    chunk('wa-itsu-desu-ka', '〜はいつですか', '〜 wa itsu desu ka', 'When is 〜?', 'For days and dates. For clock times, 何時 is better.', [u('{燃|も}えるゴミはいつですか？', 'moeru gomi wa itsu desu ka', 'When is burnable rubbish?')]),
  ],
  reviews: ['to-moushimasu', 'ga-suki-nandesu', 'wa-doko-desu-ka', 'daijoubu-desu', 'desu-ne'],
  drills: [
    listenFor('catch-who', ['hikkoshite-kimashita'], 'The intercom crackles. What do they ask?', u('はい、どちら{様|さま}ですか？', 'hai, dochira sama desu ka', 'Yes, who is it?'), ['Who you are', 'What time it is', 'Where you are going'], 0),
    shadow('shadow-moved', ['hikkoshite-kimashita'], 'Say you’ve just moved in <where>.', u('<where>に{引|ひ}っ{越|こ}してきました。', '<where> ni hikkoshite kimashita', "I've just moved in <where>.")),
    build('build-moved', ['hikkoshite-kimashita'], 'Say you’re the one who has moved in next door.', u('{隣|となり}に{引|ひ}っ{越|こ}してきた<me>です。', 'tonari ni hikkoshite kita <me> desu', "I'm <me>, I've just moved in next door."), ['{隣|となり}', 'に', '{引|ひ}っ{越|こ}してきた', '<me>', 'です'], ['で', '{引|ひ}っ{越|こ}してきました'], 'The plain past goes straight before your name: “the moved-in-next-door <me>”.'),
    build('build-bins', ['wa-itsu-desu-ka'], 'Ask when plastic is collected.', u('プラスチックのゴミはいつですか？', 'purasuchikku no gomi wa itsu desu ka', 'When is plastic rubbish?'), ['プラスチック', 'の', 'ゴミ', 'は', 'いつですか'], ['を', 'に'], 'の joins the kind to the rubbish, は makes it the topic.'),
    swap('swap-when', ['wa-itsu-desu-ka'], 'Now ask when the festival is.', '〜はいつですか', u('{燃|も}えるゴミはいつですか？', 'moeru gomi wa itsu desu ka', 'When is burnable rubbish?'), u('お{祭|まつ}りはいつですか？', 'omatsuri wa itsu desu ka', 'When is the festival?')),
    respond('respond-meet', ['yoroshiku-onegaishimasu'], 'Your new neighbour gives their name. Answer.', u('はじめまして。{森|もり}です。', 'hajimemashite. mori desu', "Nice to meet you. I'm Mori."), u('<me>です。よろしくお{願|ねが}いします。', '<me> desu. yoroshiku onegaishimasu', "I'm <me>. Pleased to meet you."), [u('よろしくお{願|ねが}いします。', 'yoroshiku onegaishimasu', 'Pleased to meet you.'), u('はじめまして。<me>です。よろしくお{願|ねが}いします。', 'hajimemashite. <me> desu. yoroshiku onegaishimasu', "How do you do. I'm <me>. Pleased to meet you."), u('はじめまして。よろしくお{願|ねが}いします。', 'hajimemashite. yoroshiku onegaishimasu', 'How do you do. Pleased to meet you.')]),
    shadow('shadow-yoroshiku', ['yoroshiku-onegaishimasu'], 'Say you hope to get on well from now on.', u('これからよろしくお{願|ねが}いします。', 'kore kara yoroshiku onegaishimasu', 'I hope we’ll get on well.')),
  ],
  recalls: [
    recall('moved-town', ['hikkoshite-kimashita'], 'At the local café they don’t know your face. You’ve just moved to this town.', u('この{町|まち}に{引|ひ}っ{越|こ}してきました。', 'kono machi ni hikkoshite kimashita', "I've just moved to this town."), [u('{最近|さいきん}{引|ひ}っ{越|こ}してきました。', 'saikin hikkoshite kimashita', 'I moved here recently.'), u('この{町|まち}に{引|ひ}っ{越|こ}してきたんです。', 'kono machi ni hikkoshite kita ndesu', "I've just moved to this town, you see."), u('{引|ひ}っ{越|こ}してきました。', 'hikkoshite kimashita', "I've just moved here.")]),
    recall('moved-where', ['hikkoshite-kimashita'], 'Someone in the lift smiles at you. Tell them you’ve just moved in <where>.', u('<where>に{引|ひ}っ{越|こ}してきました。', '<where> ni hikkoshite kimashita', "I've just moved in <where>."), [u('<where>に{引|ひ}っ{越|こ}してきた<me>です。', '<where> ni hikkoshite kita <me> desu', "I'm <me>, I've just moved in <where>.")]),
    recall('regards-team', ['yoroshiku-onegaishimasu'], 'First day in a new team. You’ve said your name, and everyone is waiting for the end of it.', u('よろしくお{願|ねが}いします。', 'yoroshiku onegaishimasu', 'I look forward to working with you.'), [u('これからよろしくお{願|ねが}いします。', 'kore kara yoroshiku onegaishimasu', 'I look forward to working with you.'), u('どうぞよろしくお{願|ねが}いします。', 'douzo yoroshiku onegaishimasu', 'I very much look forward to working with you.')]),
    recall('regards-teacher', ['yoroshiku-onegaishimasu'], 'Your first lesson with a new teacher is about to begin.', u('よろしくお{願|ねが}いします。', 'yoroshiku onegaishimasu', 'Thank you in advance.'), [u('{今日|きょう}はよろしくお{願|ねが}いします。', 'kyou wa yoroshiku onegaishimasu', 'Thank you in advance for today.'), u('どうぞよろしくお{願|ねが}いします。', 'douzo yoroshiku onegaishimasu', 'Thank you so much in advance.')]),
    recall('when-birthday', ['wa-itsu-desu-ka'], 'You’re getting to know someone. Ask when their birthday is.', u('{誕生日|たんじょうび}はいつですか？', 'tanjoubi wa itsu desu ka', 'When is your birthday?'), [u('お{誕生日|たんじょうび}はいつですか？', 'otanjoubi wa itsu desu ka', 'When is your birthday?')]),
    recall('when-closed', ['wa-itsu-desu-ka'], 'You love this little shop, but it’s often shut. Ask which day they’re closed.', u('お{休|やす}みはいつですか？', 'oyasumi wa itsu desu ka', 'When is your day off?'), [u('{休|やす}みはいつですか？', 'yasumi wa itsu desu ka', 'When is your day off?'), u('{定休日|ていきゅうび}はいつですか？', 'teikyuubi wa itsu desu ka', 'Which day are you closed?'), u('お{休|やす}みは{何曜日|なんようび}ですか？', 'oyasumi wa nanyoubi desu ka', 'Which day are you closed?')]),
  ],
  startTurnId: 'who',
  turns: [
    partner('who', u('はい、どちら{様|さま}ですか？', 'hai, dochira sama desu ka', 'Yes, who is it?'), 'introduce', { variants: [u('はーい、どなたですか？', 'haai, donata desu ka', 'Hello, who is it?')], simpler: u('どなたですか？', 'donata desu ka', 'Who is it?') }),
    learner(
      'introduce',
      'Say you’re <me>, and you’ve just moved in <where>',
      [
        ...oks('moved', 'nice-to-meet', ['hikkoshite-kimashita'], u('<where>に{引|ひ}っ{越|こ}してきた<me>です。', '<where> ni hikkoshite kita <me> desu', "I'm <me>, I've just moved in <where>."), u('はじめまして。<where>に{引|ひ}っ{越|こ}してきた<me>です。', 'hajimemashite. <where> ni hikkoshite kita <me> desu', "Hello, I'm <me>, I've just moved in <where>."), u('<where>に{引|ひ}っ{越|こ}してきました。<me>です。', '<where> ni hikkoshite kimashita. <me> desu', "I've just moved in <where>. I'm <me>.")),
        ok('moved-mousu', u('<where>に{引|ひ}っ{越|こ}してきた<me>と{申|もう}します。', '<where> ni hikkoshite kita <me> to moushimasu', "My name is <me>, I've just moved in <where>."), 'nice-to-meet', ['hikkoshite-kimashita', 'to-moushimasu']),
        meh('name-only', u('<me>です。', '<me> desu', "I'm <me>."), 'nice-to-meet', 'They don’t know the name yet. 引っ越してきた before it says why you’re at the door.'),
      ],
      ['Where, に, “moved here”, then your name.', 'hikkoshite-kimashita', '<where>に…'],
      rescue(u('あ、{新|あたら}しく{入|はい}られた{方|かた}ですか？', 'a, atarashiku hairareta kata desu ka', 'Oh, are you the person who’s just moved in?'), 'nice-to-meet'),
    ),
    partner('nice-to-meet', u('ああ、はじめまして。{森|もり}です。わざわざありがとうございます。', 'aa, hajimemashite. mori desu. wazawaza arigatou gozaimasu', "Ah, nice to meet you. I'm Mori. How kind of you to call."), 'regards', { simpler: u('はじめまして。{森|もり}です。', 'hajimemashite. mori desu', "Nice to meet you. I'm Mori.") }),
    learner(
      'regards',
      'Finish the introduction the way everyone does',
      [
        ...oks('regards', 'ask-anything', ['yoroshiku-onegaishimasu'], u('よろしくお{願|ねが}いします。', 'yoroshiku onegaishimasu', 'Pleased to meet you.'), u('これからよろしくお{願|ねが}いします。', 'kore kara yoroshiku onegaishimasu', 'I hope we’ll get on well.'), u('どうぞよろしくお{願|ねが}いします。', 'douzo yoroshiku onegaishimasu', 'Very pleased to meet you.'), u('はじめまして。よろしくお{願|ねが}いします。', 'hajimemashite. yoroshiku onegaishimasu', 'How do you do. Pleased to meet you.')),
      ],
      ['The phrase that asks for someone’s goodwill.', 'yoroshiku-onegaishimasu', 'よろしく…'],
      rescue(u('こちらこそ、よろしくお{願|ねが}いします。', 'kochira koso, yoroshiku onegaishimasu', 'Pleased to meet you too.'), 'ask-anything'),
    ),
    partner('ask-anything', u('わからないことがあったら、{何|なん}でも{聞|き}いてくださいね。', 'wakaranai koto ga attara, nandemo kiite kudasai ne', "If there's anything you're not sure about, just ask."), 'ask-rubbish', { simpler: u('{何|なに}か、{質問|しつもん}はありますか？', 'nanika, shitsumon wa arimasu ka', 'Do you have any questions?') }),
    learner(
      'ask-rubbish',
      'There is something: 燃えるゴミ, the everyday rubbish. Ask when it goes',
      [
        ...oks('when', 'rubbish-day', ['wa-itsu-desu-ka'], u('{燃|も}えるゴミはいつですか？', 'moeru gomi wa itsu desu ka', 'When is burnable rubbish?'), u('ありがとうございます。{燃|も}えるゴミはいつですか？', 'arigatou gozaimasu. moeru gomi wa itsu desu ka', 'Thank you. When is burnable rubbish?'), u('ゴミの{日|ひ}はいつですか？', 'gomi no hi wa itsu desu ka', 'When is rubbish day?')),
        ok('which-day', u('{燃|も}えるゴミは{何曜日|なんようび}ですか？', 'moeru gomi wa nanyoubi desu ka', 'Which day is burnable rubbish?'), 'rubbish-day'),
      ],
      ['The rubbish, は, and “when?”', 'wa-itsu-desu-ka', '{燃|も}えるゴミは…'],
      rescue(u('ゴミの{日|ひ}は、もうわかりますか？', 'gomi no hi wa, mou wakarimasu ka', 'Do you know the rubbish days yet?'), 'rubbish-day'),
    ),
    partner('rubbish-day', u('{燃|も}えるゴミは<day>です。{朝|あさ}{八時|はちじ}までに{出|だ}してくださいね。', 'moeru gomi wa <day> desu. asa hachiji made ni dashite kudasai ne', "Burnable rubbish is <day>. Put it out by eight in the morning."), 'check-day', { simpler: u('<day>です。', '<day> desu', '<Day>.') }),
    learner(
      'check-day',
      'Two days a week. Check which',
      [
        ...oks('days', '<afterDay>', ['desu-ne'], u('<day>ですね。', '<day> desu ne', '<Day>, right?'), u('<day>ですね。わかりました。', '<day> desu ne. wakarimashita', '<Day>, right? Got it.'), u('<day>ですね。ありがとうございます。', '<day> desu ne. arigatou gozaimasu', '<Day>, right? Thank you.')),
      ],
      ['月火水木金土日, each with 曜日. Say both back, with と between.', 'desu-ne', '<day>…'],
      rescue(u('<day>ですよ。', '<day> desu yo', "It's <day>."), '<afterDay>'),
      { keys: ['<day>'] },
    ),
    partner('know-spot', u('ゴミを{出|だ}す{場所|ばしょ}は、わかりますか？', 'gomi wo dasu basho wa, wakarimasu ka', 'Do you know where to put it?'), 'ask-spot', { simpler: u('{場所|ばしょ}はわかりますか？', 'basho wa wakarimasu ka', 'Do you know the place?') }),
    learner(
      'ask-spot',
      'You don’t. Ask where',
      [
        ...oks('where', 'tell-spot', ['wa-doko-desu-ka'], u('いいえ、どこですか？', 'iie, doko desu ka', 'No, where is it?'), u('すみません、どこですか？', 'sumimasen, doko desu ka', 'Sorry, where is it?'), u('{場所|ばしょ}はどこですか？', 'basho wa doko desu ka', 'Where is the place?')),
        ok('dont-know', u('いいえ、わかりません。', 'iie, wakarimasen', "No, I don't."), 'tell-spot'),
      ],
      ['“No, where is it?”', 'wa-doko-desu-ka', 'いいえ、…'],
      rescue(u('じゃあ、{教|おし}えますね。', 'jaa, oshiemasu ne', "I'll tell you, then."), 'tell-spot'),
    ),
    partner('tell-spot', u('<spot>です。{青|あお}いネットがありますよ。', '<spot> desu. aoi netto ga arimasu yo', "It's <spot>. There's a blue net."), 'check-spot', { simpler: u('<spot>です。', '<spot> desu', "It's <spot>.") }),
    learner(
      'check-spot',
      'Check where they said',
      [
        ...oks('spot', 'who-with', ['desu-ne'], u('<spot>ですね。', '<spot> desu ne', '<Spot>, right?'), u('<spot>ですね。わかりました。', '<spot> desu ne. wakarimashita', '<Spot>, right? Got it.'), u('<spot>ですね。ありがとうございます。', '<spot> desu ne. arigatou gozaimasu', '<Spot>, right? Thank you.')),
      ],
      ['Say the place back with ですね.', 'desu-ne', '<spot>…'],
      rescue(u('<spot>ですよ。すぐわかります。', '<spot> desu yo. sugu wakarimasu', "It's <spot>. You can't miss it."), 'who-with'),
      { keys: ['<spot>'] },
    ),
    partner('who-with', u('お{一人|ひとり}ですか？ ご{家族|かぞく}もご{一緒|いっしょ}ですか？', 'ohitori desu ka? gokazoku mo goissho desu ka', 'Is it just you, or is your family here too?'), 'say-with', { simpler: u('{一人|ひとり}ですか？', 'hitori desu ka', 'Are you on your own?') }),
    learner(
      'say-with',
      'You live <home>',
      [
        ...oks('with', 'welcome', [], u('<home.say>。', '<home.say>', '<Home.say>.'), u('はい、<home.say>。', 'hai, <home.say>', 'Yes, <home.say>.'), u('いいえ、<home.say>。', 'iie, <home.say>', 'No, <home.say>.')),
      ],
      ['On your own is 一人です. With someone: 〜と一緒です.', null, '<home>…'],
      rescue(u('そうですか、そうですか。', 'sou desu ka, sou desu ka', 'I see, I see.'), 'welcome'),
    ),
    partner('welcome', u('そうですか。じゃあ、これからよろしくお{願|ねが}いします。', 'sou desu ka. jaa, kore kara yoroshiku onegaishimasu', 'I see. Well, I hope we’ll get on well.'), 'you-too'),
    learner(
      'you-too',
      'They’ve said it to you now. Say the pleasure is yours',
      [
        ...oks('you-too', null, ['yoroshiku-onegaishimasu'], u('こちらこそ、よろしくお{願|ねが}いします。', 'kochira koso, yoroshiku onegaishimasu', 'The pleasure is mine.'), u('よろしくお{願|ねが}いします。', 'yoroshiku onegaishimasu', 'I hope so too.'), u('こちらこそ、これからよろしくお{願|ねが}いします。', 'kochira koso, kore kara yoroshiku onegaishimasu', 'I hope so too, very much.')),
      ],
      ['こちらこそ is “it’s me who should say so”.', 'yoroshiku-onegaishimasu', 'こちらこそ、…'],
      rescue(u('じゃあ、また。', 'jaa, mata', 'See you, then.'), null),
    ),

    partner('off-out', u('おはようございます。お{出|で}かけですか？', 'ohayou gozaimasu. odekake desu ka', 'Good morning. Off out, are you?'), 'just-there', { variants: [u('あら、おはようございます。お{出|で}かけですか？', 'ara, ohayou gozaimasu. odekake desu ka', 'Oh, good morning. Off out, are you?')], simpler: u('おはようございます。', 'ohayou gozaimasu', 'Good morning.') }),
    learner(
      'just-there',
      'It’s a greeting, not a question. Say you’re just popping out',
      [
        ...oks('just-there', 'rain-coming', [], u('はい、ちょっとそこまで。', 'hai, chotto soko made', 'Yes, just popping out.'), u('おはようございます。ちょっとそこまで。', 'ohayou gozaimasu. chotto soko made', 'Good morning. Just popping out.'), u('ええ、ちょっと{買|か}い{物|もの}に。', 'ee, chotto kaimono ni', 'Yes, just to the shops.'), u('はい、{買|か}い{物|もの}に{行|い}きます。', 'hai, kaimono ni ikimasu', "Yes, I'm going shopping."), u('はい、{仕事|しごと}です。', 'hai, shigoto desu', "Yes, I'm off to work.")),
      ],
      ['“Just as far as there”: ちょっとそこまで.', null, 'はい、ちょっと…'],
      rescue(u('いいですね。', 'ii desu ne', 'How nice.'), 'rain-coming'),
    ),
    partner('rain-coming', u('{今日|きょう}は<rain>から{雨|あめ}みたいですよ。', 'kyou wa <rain> kara ame mitai desu yo', "It looks like rain from <rain>."), 'thank-rain', { simpler: u('<rain>から{雨|あめ}です。', '<rain> kara ame desu', 'Rain from <rain>.') }),
    learner(
      'thank-rain',
      'Good to know. Check when, and thank them',
      [
        ...oks('rain', 'have-a-good-day', [], u('<rain>からですか。ありがとうございます。', '<rain> kara desu ka. arigatou gozaimasu', 'From <rain>? Thank you.'), u('<rain>からですね。{傘|かさ}を{持|も}っていきます。', '<rain> kara desu ne. kasa wo motte ikimasu', "From <rain>, right? I'll take an umbrella."), u('<rain>からですか。じゃあ、{傘|かさ}を{持|も}っていきます。', '<rain> kara desu ka. jaa, kasa wo motte ikimasu', "From <rain>? I'll take an umbrella, then.")),
        ok('rain-ne', u('<rain>からですね。', '<rain> kara desu ne', 'From <rain>, right?'), 'have-a-good-day', ['desu-ne']),
      ],
      ['から is “from”. Say the time of day back.', 'desu-ne', '<rain>から…'],
      rescue(u('{傘|かさ}があった{方|ほう}がいいですよ。', 'kasa ga atta hou ga ii desu yo', "You'd better have an umbrella."), 'have-a-good-day'),
      { keys: ['<rain>'] },
    ),
    partner('have-a-good-day', u('ええ。じゃあ、いってらっしゃい。', 'ee. jaa, itterasshai', 'Yes. Have a good day, then.'), 'im-off'),
    learner(
      'im-off',
      'They see you off with いってらっしゃい. You know the other half',
      [
        ...oks('off', null, [], u('いってきます。', 'itte kimasu', "I'm off."), u('はい、いってきます。', 'hai, itte kimasu', "Yes, I'm off."), u('ありがとうございます。いってきます。', 'arigatou gozaimasu. itte kimasu', "Thank you. I'm off.")),
      ],
      ['“I’ll go and come back.”', null, 'いって…'],
      rescue(u('{気|き}をつけて。', 'ki wo tsukete', 'Take care.'), null),
    ),

    partner('noise', u('あの、すみません。{昨日|きのう}の{夜|よる}、{音|おと}がちょっと{大|おお}きかったんですが…。', 'ano, sumimasen. kinou no yoru, oto ga chotto ookikatta ndesu ga', 'Um, excuse me. It was a little loud last night…'), 'sorry-noise', { simpler: u('{昨日|きのう}、ちょっとうるさかったです。', 'kinou, chotto urusakatta desu', 'It was a bit noisy yesterday.') }),
    learner(
      'sorry-noise',
      'They put it very gently. Apologise, and say you’ll be careful',
      [
        ...oks('sorry', 'after-hour', [], u('すみません。{気|き}をつけます。', 'sumimasen. ki wo tsukemasu', "I'm sorry. I'll be careful."), u('{本当|ほんとう}にすみません。{気|き}をつけます。', 'hontou ni sumimasen. ki wo tsukemasu', "I'm really sorry. I'll be careful."), u('すみませんでした。{気|き}をつけます。', 'sumimasen deshita. ki wo tsukemasu', "I'm sorry about that. I'll be careful."), u('すみませんでした。', 'sumimasen deshita', "I'm sorry about that."), u('{申|もう}し{訳|わけ}ありません。{気|き}をつけます。', 'moushiwake arimasen. ki wo tsukemasu', "I do apologise. I'll be careful.")),
      ],
      ['Sorry first. “I’ll take care” is 気をつけます.', null, 'すみません。{気|き}…'],
      rescue(u('いえ、{少|すこ}しだけなんですけどね。', 'ie, sukoshi dake nan desu kedo ne', 'Oh, it was only a little.'), 'after-hour'),
    ),
    partner('after-hour', u('いえいえ。{夜|よる}<quiet>からは、{静|しず}かにしてもらえると{助|たす}かります。', 'ieie. yoru <quiet> kara wa, shizuka ni shite moraeru to tasukarimasu', "Not at all. It would help if you could keep it down from <quiet> at night."), 'agree-quiet', { simpler: u('{夜|よる}<quiet>からは、{静|しず}かにしてください。', 'yoru <quiet> kara wa, shizuka ni shite kudasai', 'Please be quiet from <quiet> at night.') }),
    learner(
      'agree-quiet',
      'Check what time they mean, and agree',
      [
        ...oks('quiet', 'all-good', ['desu-ne'], u('<quiet>からですね。わかりました。', '<quiet> kara desu ne. wakarimashita', 'From <quiet>, right? Understood.'), u('<quiet>からですね。', '<quiet> kara desu ne', 'From <quiet>, right?'), u('はい、<quiet>からですね。{気|き}をつけます。', 'hai, <quiet> kara desu ne. ki wo tsukemasu', "Yes, from <quiet>, right? I'll be careful.")),
      ],
      ['静かに is quietly. Say the hour back with から.', 'desu-ne', '<quiet>から…'],
      rescue(u('<quiet>からでお{願|ねが}いします。', '<quiet> kara de onegaishimasu', 'From <quiet>, please.'), 'all-good'),
      { keys: ['<quiet>'] },
    ),
    partner('all-good', u('ありがとうございます。{細|こま}かいことを{言|い}って、すみません。', 'arigatou gozaimasu. komakai koto wo itte, sumimasen', "Thank you. I'm sorry to fuss."), 'still-friends'),
    learner(
      'still-friends',
      'Smooth it over, and end on a good note',
      [
        ...oks('regards', null, ['yoroshiku-onegaishimasu'], u('いえいえ。これからもよろしくお{願|ねが}いします。', 'ieie. kore kara mo yoroshiku onegaishimasu', 'Not at all. I hope we’ll go on getting along.'), u('これからもよろしくお{願|ねが}いします。', 'kore kara mo yoroshiku onegaishimasu', 'I hope we’ll go on getting along.'), u('いえ、こちらこそすみませんでした。', 'ie, kochira koso sumimasen deshita', "No, I'm the one who should be sorry.")),
      ],
      ['いえいえ, and then the phrase for goodwill, with も: “from now on too”.', 'yoroshiku-onegaishimasu', 'いえいえ。これからも…'],
      rescue(u('じゃあ、おやすみなさい。', 'jaa, oyasuminasai', 'Good night, then.'), null),
    ),

    partner('too-many', u('こんにちは。{親戚|しんせき}から<fruit>がたくさん{届|とど}いたんです。よかったら、どうぞ。', 'konnichiwa. shinseki kara <fruit> ga takusan todoita ndesu. yokattara, douzo', "Hello. My relatives have sent me lots of <fruit>. Please, have some."), 'accept-fruit', { simpler: u('<fruit>です。どうぞ。', '<fruit> desu. douzo', "They're <fruit>. Please.") }),
    learner(
      'accept-fruit',
      'What a surprise. Accept, warmly',
      [
        ...oks('may-i', 'like-them', [], u('いいんですか？ ありがとうございます。', 'ii ndesu ka? arigatou gozaimasu', 'Are you sure? Thank you.'), u('わあ、ありがとうございます。', 'waa, arigatou gozaimasu', 'Oh, thank you.'), u('ありがとうございます。いただきます。', 'arigatou gozaimasu. itadakimasu', "Thank you. I'd love some."), u('ありがとうございます。{嬉|うれ}しいです。', 'arigatou gozaimasu. ureshii desu', "Thank you. I'm so pleased."), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.')),
      ],
      ['いいんですか is “is it really all right?”', null, 'いいんですか？…'],
      rescue(u('{一人|ひとり}じゃ{食|た}べきれないんです。', 'hitori ja tabekirenai ndesu', "I can't eat them all by myself."), 'like-them'),
    ),
    partner('like-them', u('<fruit>はお{好|す}きですか？', '<fruit> wa osuki desu ka', 'Do you like <fruit>?'), 'say-like', { simpler: u('<fruit>は{好|す}きですか？', '<fruit> wa suki desu ka', 'Do you like <fruit>?') }),
    learner(
      'say-like',
      'You really do. Say what it is you like',
      [
        ...oks('like', 'eat-soon', ['ga-suki-nandesu'], u('はい、<fruit>が{好|す}きなんです。', 'hai, <fruit> ga suki nan desu', 'Yes, I really like <fruit>.'), u('<fruit>が{大好|だいす}きなんです。', '<fruit> ga daisuki nan desu', 'I love <fruit>.'), u('はい、<fruit>が{大好|だいす}きです。', 'hai, <fruit> ga daisuki desu', 'Yes, I love <fruit>.')),
        ok('like-wa', u('はい、<fruit>は{大好|だいす}きです。', 'hai, <fruit> wa daisuki desu', 'Yes, I love <fruit>.'), 'eat-soon'),
      ],
      ['The thing takes が. 大好き is “love”.', 'ga-suki-nandesu', '<fruit>が…'],
      rescue(u('{今年|ことし}のは{美味|おい}しいですよ。', 'kotoshi no wa oishii desu yo', "They're good this year."), 'eat-soon'),
      { keys: ['<fruit>'] },
    ),
    partner('eat-soon', u('よかった。{早|はや}めに{食|た}べてくださいね。', 'yokatta. hayame ni tabete kudasai ne', "I'm glad. Do eat them soon."), 'enjoy-them'),
    learner(
      'enjoy-them',
      'Say you will, gratefully',
      [
        ...oks('will', null, [], u('はい、いただきます。', 'hai, itadakimasu', 'Yes, I will enjoy them.'), u('はい、{早速|さっそく}いただきます。', 'hai, sassoku itadakimasu', "Yes, I'll have some right away."), u('はい、ありがとうございます。', 'hai, arigatou gozaimasu', 'Yes, thank you.'), u('はい、ありがとうございました。', 'hai, arigatou gozaimashita', 'Yes, thank you very much.')),
      ],
      ['The word you say before eating also accepts food as a gift.', null, 'はい、いただ…'],
      rescue(u('じゃあ、また。', 'jaa, mata', 'See you, then.'), null),
    ),

    partner('wrong-day', u('あ、すみません。{今日|きょう}は<today>の{日|ひ}ですよ。', 'a, sumimasen. kyou wa <today> no hi desu yo', "Oh, excuse me. Today is the day for <today>."), 'oh-sorry', { simpler: u('{今日|きょう}は<today>です。', 'kyou wa <today> desu', 'Today is <today>.') }),
    learner(
      'oh-sorry',
      'You’re holding the wrong bag. Show you’ve understood what today is for, and say sorry',
      [
        ...oks('oh', 'no-worries', [], u('<today>の{日|ひ}ですか。すみません。', '<today> no hi desu ka. sumimasen', "It's the day for <today>? I'm sorry."), u('あ、<today>ですか。すみません。', 'a, <today> desu ka. sumimasen', "Oh, it's <today>? I'm sorry."), u('すみません、<today>の{日|ひ}ですね。', 'sumimasen, <today> no hi desu ne', "I'm sorry, it's the day for <today>, right?")),
      ],
      ['〜の日 is “the day for…”. Say what for, then sorry.', null, '<today>…'],
      rescue(u('<today>だけなんですよ、{今日|きょう}は。', '<today> dake nan desu yo, kyou wa', "It's only <today> today."), 'no-worries'),
      { keys: ['<today>'] },
    ),
    partner('no-worries', u('いえいえ、{最初|さいしょ}は{難|むずか}しいですよね。', 'ieie, saisho wa muzukashii desu yo ne', "Not at all. It's hard at first, isn't it?"), 'ask-rubbish'),
  ],
  twists: [
    { id: 'off-out', briefing: 'You meet Mori on the stairs in the morning.', startTurnId: 'off-out' },
    { id: 'wrong-day', briefing: 'You’re putting a bag out, and Mori calls over.', startTurnId: 'wrong-day' },
    { id: 'gift', briefing: 'The bell goes. It’s Mori, with a heavy bag.', startTurnId: 'too-many' },
    { id: 'noise', briefing: 'You had friends round last night. Mori is at the door.', startTurnId: 'noise' },
  ],
};

export default neighbour;
