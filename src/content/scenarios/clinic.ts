import type { Scenario } from '../../core/types.js';
import { build, chunk, learner, listenFor, ok, partner, rescue, respond, shadow, swap, u } from '../helpers.js';

const clinic: Scenario = {
  id: 'clinic',
  briefing: "You've had a sore throat since yesterday. Explain it at the pharmacy counter and get something for it.",
  partner: { name: '{薬剤師|やくざいし}さん', role: 'Pharmacist', register: 'keigo' },
  registerNote: 'Pharmacists are polite and precise. Answer in です and ます, and say if you did not understand.',
  tips: [
    'Drugstores (ドラッグストア) sell mild medicine; a 調剤薬局 fills prescriptions.',
    'Wearing a mask when you have a cold is considerate.',
    'Carry the names of any medicine you take, written down.',
  ],
  introduces: [
    chunk('ga-itai-ndesu', '〜が{痛|いた}いんです', 'My 〜 hurts', 'が marks the part that hurts. んです explains why you are here.', [
      u('{喉|のど}が{痛|いた}いんです。', 'nodo ga itai ndesu', 'My throat hurts.'),
    ]),
    chunk('kara-desu', '〜からです', 'Since 〜', 'After a time, から is “since”.', [u('{昨日|きのう}からです。', 'kinou kara desu', 'Since yesterday.')]),
    chunk('wa-arimasu-ka', '〜はありますか', 'Do you have 〜?', 'The all-purpose shop question.', [
      u('{喉|のど}の{薬|くすり}はありますか？', 'nodo no kusuri wa arimasu ka', 'Do you have throat medicine?'),
    ]),
  ],
  reviews: ['daijoubu-desu', 'kore-ni-shimasu', 'desu-ne'],
  drills: [
    listenFor('catch-since', ['kara-desu'], 'What do they want to know?', u('いつからですか？', 'itsu kara desu ka', 'Since when?'), ['Since when', 'Where it hurts', 'Your age'], 0),
    shadow('shadow-throat', ['ga-itai-ndesu'], 'Say your throat hurts.', u('{喉|のど}が{痛|いた}いんです。', 'nodo ga itai ndesu', 'My throat hurts.')),
    build('build-head', ['ga-itai-ndesu'], 'Say your head hurts.', u('{頭|あたま}が{痛|いた}いんです。', 'atama ga itai ndesu', 'I have a headache.'), ['{頭|あたま}', 'が', '{痛|いた}い', 'んです'], ['を', 'に'], 'The part that hurts takes が, never を.', [u('{頭|あたま}が{痛|いた}いです。', 'atama ga itai desu', 'My head hurts.')]),
    build('build-medicine', ['wa-arimasu-ka'], 'Ask for cold medicine.', u('{風邪|かぜ}の{薬|くすり}はありますか？', 'kaze no kusuri wa arimasu ka', 'Do you have cold medicine?'), ['{風邪|かぜ}', 'の', '{薬|くすり}', 'は', 'ありますか'], ['を', 'で'], 'の links “cold” to “medicine”.'),
    swap('swap-stomach', ['ga-itai-ndesu'], 'Now it is your stomach.', '〜が{痛|いた}いんです', u('{喉|のど}が{痛|いた}いんです。', 'nodo ga itai ndesu', 'My throat hurts.'), u('お{腹|なか}が{痛|いた}いんです。', 'onaka ga itai ndesu', 'My stomach hurts.')),
    respond('respond-fever', ['daijoubu-desu'], 'You have no fever.', u('{熱|ねつ}はありますか？', 'netsu wa arimasu ka', 'Do you have a fever?'), u('いいえ、ありません。', 'iie, arimasen', "No, I don't."), [u('{熱|ねつ}はありません。', 'netsu wa arimasen', 'No fever.'), u('{熱|ねつ}はないです。', 'netsu wa nai desu', 'No fever.')]),
  ],
  startTurnId: 'greet',
  turns: [
    partner('greet', u('こんにちは。どうなさいましたか？', 'konnichiwa. dou nasaimashita ka', 'Hello. What seems to be the trouble?'), 'symptom', { simpler: u('どうしましたか？', 'dou shimashita ka', "What's wrong?") }),
    learner(
      'symptom',
      'Say your throat hurts',
      [
        ok('throat', u('{喉|のど}が{痛|いた}いんです。', 'nodo ga itai ndesu', 'My throat hurts.'), 'since', ['ga-itai-ndesu']),
        ok('throat-plain', u('{喉|のど}が{痛|いた}いです。', 'nodo ga itai desu', 'My throat hurts.'), 'since', ['ga-itai-ndesu']),
      ],
      ['The body part, が, then “hurts”.', 'ga-itai-ndesu', '{喉|のど}が…'],
      rescue(u('{喉|のど}ですか？', 'nodo desu ka', 'Your throat?'), 'since'),
    ),
    partner('since', u('いつからですか？', 'itsu kara desu ka', 'Since when?'), 'answer-since'),
    learner(
      'answer-since',
      'Since yesterday',
      [ok('yesterday', u('{昨日|きのう}からです。', 'kinou kara desu', 'Since yesterday.'), 'fever', ['kara-desu'])],
      ['“Yesterday”, then the word for “since”.', 'kara-desu', '{昨日|きのう}…'],
      rescue(u('{最近|さいきん}ですね。', 'saikin desu ne', 'Recently, then.'), 'fever'),
    ),
    partner('fever', u('{熱|ねつ}はありますか？', 'netsu wa arimasu ka', 'Do you have a fever?'), 'answer-fever'),
    learner(
      'answer-fever',
      'No fever',
      [
        ok('none', u('いいえ、ありません。', 'iie, arimasen', "No, I don't."), 'medicine'),
        ok('no-fever', u('{熱|ねつ}はないです。', 'netsu wa nai desu', 'No fever.'), 'medicine'),
      ],
      ['Answer with the negative of ある.', 'wa-arimasu-ka', 'いいえ、…'],
      rescue(u('{熱|ねつ}はなさそうですね。', 'netsu wa nasasou desu ne', "It doesn't seem so."), 'medicine'),
    ),
    partner('medicine', u('でしたら、こちらの{薬|くすり}かトローチがございます。', 'deshitara, kochira no kusuri ka toroochi ga gozaimasu', 'In that case there is this medicine, or lozenges.'), 'choose'),
    learner(
      'choose',
      'Take the medicine',
      [
        ok('kore', u('じゃあ、{薬|くすり}にします。', 'jaa, kusuri ni shimasu', "I'll take the medicine."), 'dose', ['kore-ni-shimasu']),
        ok('this', u('これにします。', 'kore ni shimasu', "I'll take this."), 'dose', ['kore-ni-shimasu']),
      ],
      ['Announce your choice.', 'kore-ni-shimasu', 'じゃあ、…'],
      rescue(u('こちらのお{薬|くすり}がいいと{思|おも}いますよ。', 'kochira no okusuri ga ii to omoimasu yo', 'I think this one is best.'), 'dose'),
    ),
    partner('dose', u('{一日|いちにち}{三回|さんかい}、{食後|しょくご}に{飲|の}んでください。', 'ichinichi sankai, shokugo ni nonde kudasai', 'Take it three times a day, after meals.'), 'confirm'),
    learner(
      'confirm',
      'Check: three times a day, after meals',
      [
        ok('check', u('{一日|いちにち}{三回|さんかい}、{食後|しょくご}ですね。', 'ichinichi sankai, shokugo desu ne', 'Three times a day after meals, right?'), 'bye', ['desu-ne']),
        ok('wakarimashita', u('はい、わかりました。', 'hai, wakarimashita', 'Yes, I understand.'), 'bye'),
      ],
      ['Say the numbers back with ね.', 'desu-ne', '{一日|いちにち}…'],
      rescue(u('{袋|ふくろ}に{書|か}いておきますね。', 'fukuro ni kaite okimasu ne', "I'll write it on the bag."), 'bye'),
    ),
    partner('bye', u('お{大事|だいじ}に。', 'odaiji ni', 'Feel better soon.'), null),
    partner('other-medicine', u('{今|いま}、{何|なに}かお{薬|くすり}を{飲|の}んでいますか？', 'ima, nanika okusuri wo nonde imasu ka', 'Are you taking any medicine at the moment?'), 'answer-other'),
    learner(
      'answer-other',
      'Say you are not taking anything',
      [
        ok('nothing', u('いいえ、{何|なに}も{飲|の}んでいません。', 'iie, nanimo nonde imasen', "No, I'm not taking anything."), 'medicine'),
        ok('no', u('いいえ、{飲|の}んでいません。', 'iie, nonde imasen', "No, I'm not."), 'medicine'),
      ],
      ['“Nothing” is 何も, with a negative verb.', 'wa-arimasu-ka', 'いいえ、{何|なに}も…'],
      rescue(u('{大丈夫|だいじょうぶ}そうですね。', 'daijoubu sou desu ne', 'That should be fine, then.'), 'medicine'),
    ),
  ],
  twists: [{ id: 'other-medicine', briefing: 'The pharmacist first asks what else you take.', startTurnId: 'other-medicine' }],
};

export default clinic;
