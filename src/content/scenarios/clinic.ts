import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, meh, ok, oks, partner, recall, rescue, respond, shadow, slot, swap, u, v, way } from '../helpers.js';

const clinic: Scenario = {
  id: 'clinic',
  briefing: 'You’ve had <symptom> <since>. Explain it at the pharmacy counter and get something for it.',
  partner: { name: '{薬剤師|やくざいし}さん', role: 'Pharmacist', register: 'keigo' },
  registerNote: 'Pharmacists are polite and precise. Answer in です and ます, and say if you did not understand.',
  tips: [
    'Drugstores (ドラッグストア) sell mild medicine; a 調剤薬局 fills prescriptions.',
    'Wearing a mask when you have a cold is considerate.',
    'Carry the names of any medicine you take, written down.',
  ],
  slots: [
    slot(
      'symptom',
      v('{喉|のど}', 'nodo', 'a sore throat', { part: v('{喉|のど}', 'nodo', 'your throat'), my: v('{喉|のど}', 'nodo', 'my throat'), med: v('{喉|のど}の{薬|くすり}', 'nodo no kusuri', 'medicine for a sore throat') }),
      v('{頭|あたま}', 'atama', 'a headache', { part: v('{頭|あたま}', 'atama', 'your head'), my: v('{頭|あたま}', 'atama', 'my head'), med: v('{頭痛薬|ずつうやく}', 'zutsuuyaku', 'headache medicine') }),
      v('お{腹|なか}', 'onaka', 'a stomach ache', { part: v('お{腹|なか}', 'onaka', 'your stomach'), my: v('お{腹|なか}', 'onaka', 'my stomach'), med: v('{胃薬|いぐすり}', 'igusuri', 'stomach medicine') }),
      v('{腰|こし}', 'koshi', 'a bad back', { part: v('{腰|こし}', 'koshi', 'your lower back'), my: v('{腰|こし}', 'koshi', 'my lower back'), med: v('{痛|いた}み{止|ど}め', 'itamidome', 'painkillers') }),
    ),
    slot('since', v('{昨日|きのう}', 'kinou', 'since yesterday'), v('{今朝|けさ}', 'kesa', 'since this morning'), v('{三日前|みっかまえ}', 'mikka mae', 'for three days'), v('{先週|せんしゅう}', 'senshuu', 'since last week')),
    slot(
      'dose',
      v('{三回|さんかい}', 'sankai', 'three times', { when: v('{食後|しょくご}', 'shokugo', 'after meals') }),
      v('{二回|にかい}', 'nikai', 'twice', { when: v('{食前|しょくぜん}', 'shokuzen', 'before meals') }),
      v('{一回|いっかい}', 'ikkai', 'once', { when: v('{寝|ね}る{前|まえ}', 'neru mae', 'before bed') }),
    ),
    slot(
      'where',
      v('{駅|えき}の{北口|きたぐち}', 'eki no kitaguchi', 'the north exit of the station'),
      v('{郵便局|ゆうびんきょく}の{隣|となり}', 'yuubinkyoku no tonari', 'next to the post office'),
      v('{公園|こうえん}の{前|まえ}', 'kouen no mae', 'in front of the park'),
    ),
    way('afterSince', 'fever', 'ask-other'),
  ],
  introduces: [
    chunk('ga-itai-ndesu', '〜が{痛|いた}いんです', '〜 ga itai ndesu', 'My 〜 hurts', 'が marks the part that hurts. んです explains why you are here.', [u('{喉|のど}が{痛|いた}いんです。', 'nodo ga itai ndesu', 'My throat hurts.')]),
    chunk('kara-desu', '〜からです', '〜 kara desu', 'Since 〜', 'After a time, から is “since”.', [u('{昨日|きのう}からです。', 'kinou kara desu', 'Since yesterday.')]),
    chunk('wa-arimasu-ka', '〜はありますか', '〜 wa arimasu ka', 'Do you have 〜?', 'The all-purpose shop question.', [u('{喉|のど}の{薬|くすり}はありますか？', 'nodo no kusuri wa arimasu ka', 'Do you have throat medicine?')]),
  ],
  reviews: ['daijoubu-desu', 'kore-ni-shimasu', 'desu-ne'],
  drills: [
    listenFor('catch-since', ['kara-desu'], 'What do they want to know?', u('いつからですか？', 'itsu kara desu ka', 'Since when?'), ['Since when', 'Where it hurts', 'Your age'], 0),
    shadow('shadow-throat', ['ga-itai-ndesu'], 'Say your throat hurts.', u('{喉|のど}が{痛|いた}いんです。', 'nodo ga itai ndesu', 'My throat hurts.')),
    build('build-head', ['ga-itai-ndesu'], 'Say your head hurts.', u('{頭|あたま}が{痛|いた}いんです。', 'atama ga itai ndesu', 'I have a headache.'), ['{頭|あたま}', 'が', '{痛|いた}い', 'んです'], ['を', 'に'], 'The part that hurts takes が, never を.', [u('{頭|あたま}が{痛|いた}いです。', 'atama ga itai desu', 'My head hurts.')]),
    build('build-medicine', ['wa-arimasu-ka'], 'Ask for cold medicine.', u('{風邪|かぜ}の{薬|くすり}はありますか？', 'kaze no kusuri wa arimasu ka', 'Do you have cold medicine?'), ['{風邪|かぜ}', 'の', '{薬|くすり}', 'は', 'ありますか'], ['を', 'で'], 'の links “cold” to “medicine”.', [u('{風邪薬|かぜぐすり}はありますか？', 'kazegusuri wa arimasu ka', 'Do you have cold medicine?')]),
    swap('swap-stomach', ['ga-itai-ndesu'], 'Now it is your stomach.', '〜が{痛|いた}いんです', u('{喉|のど}が{痛|いた}いんです。', 'nodo ga itai ndesu', 'My throat hurts.'), u('お{腹|なか}が{痛|いた}いんです。', 'onaka ga itai ndesu', 'My stomach hurts.')),
    respond('respond-fever', ['daijoubu-desu'], 'You have no fever.', u('{熱|ねつ}はありますか？', 'netsu wa arimasu ka', 'Do you have a fever?'), u('いいえ、ありません。', 'iie, arimasen', "No, I don't."), [u('{熱|ねつ}はありません。', 'netsu wa arimasen', 'No fever.'), u('{熱|ねつ}はないです。', 'netsu wa nai desu', 'No fever.')]),
  ],
  recalls: [
    recall('hurts', ['ga-itai-ndesu'], 'You look pale and a colleague asks if you’re all right. You have <symptom>.', u('<symptom>が{痛|いた}いんです。', '<symptom> ga itai ndesu', '<Symptom.my> hurts.'), [u('ちょっと<symptom>が{痛|いた}いんです。', 'chotto <symptom> ga itai ndesu', '<Symptom.my> hurts a bit.'), u('<symptom>が{痛|いた}いです。', '<symptom> ga itai desu', '<Symptom.my> hurts.')]),
    recall('hurts-foot', ['ga-itai-ndesu'], 'Halfway up a mountain, your foot hurts. Tell your guide.', u('{足|あし}が{痛|いた}いんです。', 'ashi ga itai ndesu', 'My foot hurts.'), [u('{足|あし}が{痛|いた}いです。', 'ashi ga itai desu', 'My foot hurts.')]),
    recall('since', ['kara-desu'], 'A doctor asks いつからですか. It has been <since>.', u('<since>からです。', '<since> kara desu', '<Since>.')),
    recall('since-april', ['kara-desu'], 'Someone asks since when you have been learning Japanese. Last year.', u('{去年|きょねん}からです。', 'kyonen kara desu', 'Since last year.'), [u('{去年|きょねん}から{勉強|べんきょう}しています。', 'kyonen kara benkyou shite imasu', "I've been studying since last year.")]),
    recall('have-medicine', ['wa-arimasu-ka'], 'In a drugstore. Ask for <symptom.med>.', u('<symptom.med>はありますか？', '<symptom.med> wa arimasu ka', 'Do you have <symptom.med>?'), [u('すみません、<symptom.med>はありますか？', 'sumimasen, <symptom.med> wa arimasu ka', 'Excuse me, do you have <symptom.med>?')]),
    recall('have-menu', ['wa-arimasu-ka'], 'A small restaurant and a handwritten menu. Ask if there’s one in English.', u('{英語|えいご}のメニューはありますか？', 'eigo no menyuu wa arimasu ka', 'Do you have an English menu?')),
    recall('have-umbrella', ['wa-arimasu-ka'], 'It has started to pour. In a shop, ask if they have umbrellas.', u('{傘|かさ}はありますか？', 'kasa wa arimasu ka', 'Do you have umbrellas?'), [u('すみません、{傘|かさ}はありますか？', 'sumimasen, kasa wa arimasu ka', 'Excuse me, do you have umbrellas?')]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('こんにちは。どうなさいましたか？', 'konnichiwa. dou nasaimashita ka', 'Hello. What seems to be the trouble?'), 'symptom', { variants: [u('こんにちは。{今日|きょう}はどうされましたか？', 'konnichiwa. kyou wa dou saremashita ka', 'Hello. What brings you in today?')], simpler: u('どうしましたか？', 'dou shimashita ka', "What's wrong?") }),
    learner(
      'symptom',
      'Say <symptom.part> hurts',
      [
        ok('throat', u('<symptom>が{痛|いた}いんです。', '<symptom> ga itai ndesu', '<Symptom.my> hurts.'), 'since', ['ga-itai-ndesu']),
        ok('throat-plain', u('<symptom>が{痛|いた}いです。', '<symptom> ga itai desu', '<Symptom.my> hurts.'), 'since', ['ga-itai-ndesu']),
        ok('throat-since', u('<since>から<symptom>が{痛|いた}いんです。', '<since> kara <symptom> ga itai ndesu', '<Symptom.my> has hurt <since>.'), '<afterSince>', ['ga-itai-ndesu']),
        ok('throat-med', u('<symptom.med>はありますか？', '<symptom.med> wa arimasu ka', 'Do you have <symptom.med>?'), 'since', ['wa-arimasu-ka']),
      ],
      ['The body part, が, then “hurts”.', 'ga-itai-ndesu', '<symptom>が…'],
      rescue(u('<symptom>ですか？', '<symptom> desu ka', '<Symptom.part>?'), 'since'),
    ),
    partner('since', u('いつからですか？', 'itsu kara desu ka', 'Since when?'), 'answer-since', { variants: [u('それは、いつごろからですか？', 'sore wa, itsu goro kara desu ka', 'Since about when?')], simpler: u('いつから？', 'itsu kara', 'Since when?') }),
    learner(
      'answer-since',
      'Tell them: <since>',
      [
        ok('yesterday', u('<since>からです。', '<since> kara desu', '<Since>.'), '<afterSince>', ['kara-desu']),
        ok('yesterday-hurts', u('<since>から{痛|いた}いんです。', '<since> kara itai ndesu', 'It has hurt <since>.'), '<afterSince>', ['kara-desu']),
        meh('no-kara', u('<since>です。', '<since> desu', '<Since>.'), '<afterSince>', 'They would work it out. から is the “since”: <since:jp>からです.'),
      ],
      ['When it started, then the word for “since”.', 'kara-desu', '<since>…'],
      rescue(u('<since>からですか？', '<since> kara desu ka', '<Since>?'), '<afterSince>'),
    ),
    partner('ask-other', u('ほかに、{気|き}になるところはありますか？', 'hoka ni, ki ni naru tokoro wa arimasu ka', 'Is anything else bothering you?'), 'answer-else', { simpler: u('ほかに、{痛|いた}いところはありますか？', 'hoka ni, itai tokoro wa arimasu ka', 'Does anything else hurt?') }),
    learner(
      'answer-else',
      'Nothing else is wrong. Say so',
      [
        ...oks('else-no', 'fever', [], u('いいえ、ありません。', 'iie, arimasen', 'No, there isn’t.'), u('いいえ、ないです。', 'iie, nai desu', 'No, there isn’t.'), u('{特|とく}にありません。', 'toku ni arimasen', 'Nothing in particular.'), u('{特|とく}にないです。', 'toku ni nai desu', 'Nothing in particular.')),
        ok('else-only', u('<symptom>だけです。', '<symptom> dake desu', 'Just <symptom.my>.'), 'fever'),
        ok('else-fine', u('{大丈夫|だいじょうぶ}です。', 'daijoubu desu', "I'm fine."), 'fever', ['daijoubu-desu']),
      ],
      ['“Nothing special” is 特にないです.', null, '{特|とく}に…'],
      rescue(u('<symptom>だけですね。', '<symptom> dake desu ne', 'Just <symptom.part>, then.'), 'fever'),
    ),
    partner('fever', u('{熱|ねつ}はありますか？', 'netsu wa arimasu ka', 'Do you have a fever?'), 'answer-fever'),
    learner(
      'answer-fever',
      'They ask about one more symptom. You don’t have it',
      [
        ...oks('none', 'medicine', [], u('いいえ、ありません。', 'iie, arimasen', "No, I don't."), u('いいえ、ないです。', 'iie, nai desu', "No, I don't."), u('{熱|ねつ}はないです。', 'netsu wa nai desu', 'No fever.'), u('{熱|ねつ}はありません。', 'netsu wa arimasen', 'No fever.'), u('ないと{思|おも}います。', 'nai to omoimasu', "I don't think so.")),
      ],
      ['Answer with the negative of ある.', 'wa-arimasu-ka', 'いいえ、…'],
      rescue(u('{熱|ねつ}はなさそうですね。', 'netsu wa nasasou desu ne', "It doesn't seem so."), 'medicine'),
    ),
    partner('medicine', u('でしたら、こちらの<symptom.med>はいかがでしょうか？', 'deshitara, kochira no <symptom.med> wa ikaga deshou ka', 'In that case, how about this? (<Symptom.med>.)'), 'choose', { variants: [u('それでしたら、この<symptom.med>がよく{効|き}きますよ。', 'sore deshitara, kono <symptom.med> ga yoku kikimasu yo', 'For that, this works well: <symptom.med>.')], simpler: u('これ、どうですか？', 'kore, dou desu ka', 'How about this?') }),
    learner(
      'choose',
      'Take the one they suggest',
      [
        ok('this', u('じゃあ、これにします。', 'jaa, kore ni shimasu', "I'll take this one, then."), 'dose', ['kore-ni-shimasu']),
        ok('this-plain', u('それにします。', 'sore ni shimasu', "I'll take that one."), 'dose', ['kore-ni-shimasu']),
        ...oks('this-please', 'dose', [], u('じゃあ、それをお{願|ねが}いします。', 'jaa, sore wo onegaishimasu', 'That one, then, please.'), u('それをください。', 'sore wo kudasai', "I'll have that, please."), u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.')),
      ],
      ['Announce your choice.', 'kore-ni-shimasu', 'じゃあ、…'],
      rescue(u('では、こちらをお{出|だ}ししますね。', 'dewa, kochira wo odashi shimasu ne', "I'll get you this one, then."), 'dose'),
    ),
    partner('dose', u('{一日|いちにち}<dose>、<dose.when>に{飲|の}んでください。', 'ichinichi <dose>, <dose.when> ni nonde kudasai', 'Take it <dose> a day, <dose.when>.'), 'confirm', { simpler: u('<dose>です。<dose.when>です。', '<dose> desu. <dose.when> desu', '<Dose>. <Dose.when>.') }),
    learner(
      'confirm',
      'Check how often, and when',
      [
        ...oks('check', 'bye', ['desu-ne'], u('{一日|いちにち}<dose>、<dose.when>ですね。', 'ichinichi <dose>, <dose.when> desu ne', '<Dose> a day, <dose.when>, right?'), u('<dose>、<dose.when>ですね。わかりました。', '<dose>, <dose.when> desu ne. wakarimashita', '<Dose>, <dose.when>, right? Got it.')),
      ],
      ['Say the number and the moment back with ね. もう一度 gets you another listen.', 'desu-ne', '{一日|いちにち}…'],
      rescue(u('{袋|ふくろ}に{書|か}いておきますね。', 'fukuro ni kaite okimasu ne', "I'll write it on the bag."), 'bye'),
      { keys: ['<dose>', '<dose.when>'] },
    ),
    partner('bye', u('はい、そうです。お{大事|だいじ}に。', 'hai, sou desu. odaiji ni', "Yes, that's right. Feel better soon."), null),

    partner('other-medicine', u('{今|いま}、{何|なに}かお{薬|くすり}を{飲|の}んでいますか？', 'ima, nanika okusuri wo nonde imasu ka', 'Are you taking any medicine at the moment?'), 'answer-other', { simpler: u('ほかの{薬|くすり}、{飲|の}んでいますか？', 'hoka no kusuri, nonde imasu ka', 'Taking any other medicine?') }),
    learner(
      'answer-other',
      'Say you are not taking anything',
      [
        ...oks('nothing', 'allergy', [], u('いいえ、{何|なに}も{飲|の}んでいません。', 'iie, nanimo nonde imasen', "No, I'm not taking anything."), u('いいえ、{飲|の}んでいません。', 'iie, nonde imasen', "No, I'm not."), u('{特|とく}に{飲|の}んでいません。', 'toku ni nonde imasen', 'Nothing in particular.')),
      ],
      ['“Nothing” is 何も, with a negative verb.', null, 'いいえ、{何|なに}も…'],
      rescue(u('{何|なに}も{飲|の}んでいませんか？', 'nanimo nonde imasen ka', 'Nothing at all?'), 'allergy'),
    ),
    partner('allergy', u('お{薬|くすり}のアレルギーはございますか？', 'okusuri no arerugii wa gozaimasu ka', 'Are you allergic to any medicine?'), 'answer-allergy', { simpler: u('アレルギーはありますか？', 'arerugii wa arimasu ka', 'Any allergies?') }),
    learner(
      'answer-allergy',
      'You have none',
      [
        ...oks('no-allergy', 'medicine', [], u('いいえ、ありません。', 'iie, arimasen', 'No, none.'), u('いいえ、ないです。', 'iie, nai desu', 'No, none.'), u('アレルギーはありません。', 'arerugii wa arimasen', 'I have no allergies.'), u('{特|とく}にないです。', 'toku ni nai desu', 'None in particular.')),
      ],
      ['The same “no” as for a fever.', 'wa-arimasu-ka', 'いいえ、…'],
      rescue(u('ないですね。わかりました。', 'nai desu ne. wakarimashita', 'None. All right.'), 'medicine'),
    ),

    partner('drowsy', u('こちらは{眠|ねむ}くなることがあります。{今日|きょう}、{車|くるま}を{運転|うんてん}されますか？', 'kochira wa nemuku naru koto ga arimasu. kyou, kuruma wo unten saremasu ka', 'This one can make you sleepy. Will you be driving today?'), 'answer-drive', { simpler: u('{今日|きょう}、{運転|うんてん}しますか？', 'kyou, unten shimasu ka', 'Are you driving today?') }),
    learner(
      'answer-drive',
      'They warn you about something, then ask a question. Answer it',
      [
        ...oks('no-drive', 'dose', [], u('いいえ、しません。', 'iie, shimasen', "No, I'm not."), u('いいえ、{運転|うんてん}しません。', 'iie, unten shimasen', "No, I won't be driving."), u('いいえ、{大丈夫|だいじょうぶ}です。', 'iie, daijoubu desu', "No, it's fine.")),
        ...oks('drive', 'not-sleepy', [], u('はい、{運転|うんてん}します。', 'hai, unten shimasu', "Yes, I'm driving."), u('はい、します。', 'hai, shimasu', 'Yes, I am.')),
        ok('other-one', u('{眠|ねむ}くならない{薬|くすり}はありますか？', 'nemuku naranai kusuri wa arimasu ka', "Do you have one that won't make me sleepy?"), 'not-sleepy', ['wa-arimasu-ka']),
      ],
      ['運転 is driving. いいえ、しません is a whole answer.', null, 'いいえ、…'],
      rescue(u('{運転|うんてん}は、しないでくださいね。', 'unten wa, shinaide kudasai ne', "Please don't drive, then."), 'dose'),
    ),
    partner('not-sleepy', u('でしたら、{眠|ねむ}くならない{方|ほう}をお{出|だ}ししますね。', 'deshitara, nemuku naranai hou wo odashi shimasu ne', "Then I'll give you the one that won't make you sleepy."), 'thanks-other'),
    learner(
      'thanks-other',
      'That’s better. Say yes, please',
      [
        ...oks('please', 'dose', [], u('はい、お{願|ねが}いします。', 'hai, onegaishimasu', 'Yes, please.'), u('ありがとうございます。', 'arigatou gozaimasu', 'Thank you.'), u('じゃあ、それをお{願|ねが}いします。', 'jaa, sore wo onegaishimasu', 'That one, then, please.')),
        ok('that-one', u('じゃあ、それにします。', 'jaa, sore ni shimasu', "I'll take that one, then."), 'dose', ['kore-ni-shimasu']),
      ],
      ['Accept it.', 'kore-ni-shimasu', 'はい、…'],
      rescue(u('こちらですね。', 'kochira desu ne', 'This one, then.'), 'dose'),
    ),

    partner('go-doctor', u('<since>からですか。{一度|いちど}、{病院|びょういん}で{診|み}てもらった{方|ほう}がいいですね。', '<since> kara desu ka. ichido, byouin de mite moratta hou ga ii desu ne', '<Since>? You had better have a doctor look at it.'), 'where-doctor', { simpler: u('{病院|びょういん}に{行|い}った{方|ほう}がいいです。', 'byouin ni itta hou ga ii desu', 'You should go to a clinic.') }),
    learner(
      'where-doctor',
      'Ask if there is one near here',
      [
        ...oks('near', 'doctor-place', ['wa-arimasu-ka'], u('この{近|ちか}くに{病院|びょういん}はありますか？', 'kono chikaku ni byouin wa arimasu ka', 'Is there a clinic near here?'), u('{近|ちか}くに{病院|びょういん}はありますか？', 'chikaku ni byouin wa arimasu ka', 'Is there a clinic nearby?')),
        ...oks('where', 'doctor-place', [], u('{病院|びょういん}はどこですか？', 'byouin wa doko desu ka', 'Where is the clinic?'), u('{病院|びょういん}はどこにありますか？', 'byouin wa doko ni arimasu ka', 'Where is there a clinic?')),
      ],
      ['They said 病院. “Near here” is この近くに.', 'wa-arimasu-ka', 'この{近|ちか}くに…'],
      rescue(u('{場所|ばしょ}をお{教|おし}えしますね。', 'basho wo ooshie shimasu ne', "I'll tell you where it is."), 'doctor-place'),
    ),
    partner('doctor-place', u('<where>にありますよ。', '<where> ni arimasu yo', "It's here: <where>."), 'check-doctor', { simpler: u('<where>です。', '<where> desu', "It's <where>.") }),
    learner(
      'check-doctor',
      'Check where they said',
      [
        ...oks('place', 'doctor-bye', ['desu-ne'], u('<where>ですね。', '<where> desu ne', '<Where>, right?'), u('<where>ですね。ありがとうございます。', '<where> desu ne. arigatou gozaimasu', '<Where>, right? Thank you.')),
      ],
      ['Say the place back with ですね.', 'desu-ne', '<where>…'],
      rescue(u('{地図|ちず}を{書|か}きますね。', 'chizu wo kakimasu ne', "I'll draw you a map."), 'doctor-bye'),
      { keys: ['<where>'] },
    ),
    partner('doctor-bye', u('はい。どうぞお{大事|だいじ}に。', 'hai. douzo odaiji ni', 'Yes. Do take care.'), null),
  ],
  twists: [
    { id: 'other-medicine', briefing: 'The pharmacist first asks what else you take.', startTurnId: 'other-medicine' },
    { id: 'drowsy', briefing: 'You bring a box to the counter yourself, and the pharmacist stops you.', startTurnId: 'drowsy' },
    { id: 'see-a-doctor', briefing: 'You have explained, and the pharmacist looks worried.', startTurnId: 'go-doctor' },
  ],
};

export default clinic;
