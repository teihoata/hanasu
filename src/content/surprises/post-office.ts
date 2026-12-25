import type { Surprises } from '../../core/types.js';
import { about, cardOrCash, morePay, other, u, v } from '../helpers.js';

const postOffice: Surprises = {
  also: {
    country: [
      v('アメリカ', 'amerika', 'America'),
      v('アイルランド', 'airurando', 'Ireland'),
      v('フランス', 'furansu', 'France'),
      v('ドイツ', 'doitsu', 'Germany'),
      v('{韓国|かんこく}', 'kankoku', 'Korea'),
      v('{中国|ちゅうごく}', 'chuugoku', 'China'),
    ],
    contents: [v('お{茶|ちゃ}', 'ocha', 'tea'), v('{写真|しゃしん}', 'shashin', 'photographs'), v('{靴|くつ}', 'kutsu', 'shoes'), v('{手紙|てがみ}', 'tegami', 'letters'), v('お{土産|みやげ}', 'omiyage', 'souvenirs')],
    sheets: [v('{一枚|いちまい}', 'ichimai', 'one'), v('{二枚|にまい}', 'nimai', 'two'), v('{四枚|よんまい}', 'yonmai', 'four')],
    pay: morePay,
  },
  words: [
    { about: ['{航空便|こうくうびん}'], line: u('{飛行機|ひこうき}で{送|おく}る{方法|ほうほう}です。', 'hikouki de okuru houhou desu', 'It means sending it by plane.') },
    { about: ['{船便|ふなびん}'], line: u('{船|ふね}で{送|おく}る{方法|ほうほう}です。{時間|じかん}はかかりますが、{安|やす}いです。', 'fune de okuru houhou desu. jikan wa kakarimasu ga, yasui desu', 'It means sending it by ship. It takes time, but it is cheap.') },
    { about: ['{中身|なかみ}'], line: u('{箱|はこ}の{中|なか}に{入|はい}っているものです。', 'hako no naka ni haitte iru mono desu', 'It is what is inside the box.') },
    { about: ['{電池|でんち}'], line: u('カメラやおもちゃに{入|い}れる、バッテリーのことです。', 'kamera ya omocha ni ireru, batterii no koto desu', 'It means the battery that goes in a camera or a toy.') },
    { about: ['{免許証|めんきょしょう}'], line: u('{車|くるま}を{運転|うんてん}するためのカードです。', 'kuruma wo unten suru tame no kaado desu', 'It is the card that lets you drive a car.') },
    { about: ['{切手|きって}'], line: u('{手紙|てがみ}に{貼|は}る、{小|ちい}さい{紙|かみ}です。', 'tegami ni haru, chiisai kami desu', 'It is the little piece of paper you stick on a letter.') },
  ],
  asks: [
    about(['なん{時|じ}'], u('{窓口|まどぐち}は{五時|ごじ}までです。', 'madoguchi wa goji made desu', 'The counter is open until five.')),
    about(['{箱|はこ}'], u('はい、{箱|はこ}もございます。{百円|ひゃくえん}からです。', 'hai, hako mo gozaimasu. hyakuen kara desu', 'Yes, we have boxes too, from 100 yen.')),
    about(['ペン'], u('ペンは、そちらにございます。', 'pen wa, sochira ni gozaimasu', 'There are pens just there.')),
  ],
  turns: {
    'say-send': { nudge: u('お{荷物|にもつ}ですね。どちらの{国|くに}に{送|おく}りますか？', 'onimotsu desu ne. dochira no kuni ni okurimasu ka', 'A parcel, I see. Which country are you sending it to?') },
    'say-contents': { nudge: u('{服|ふく}ですか、お{菓子|かし}ですか？', 'fuku desu ka, okashi desu ka', 'Is it clothes, or sweets?') },
    'say-mail': {
      others: [
        other(['どちらが{早|はや}いですか', 'どう{違|ちが}いますか', '{何|なに}が{違|ちが}いますか'], u('{航空便|こうくうびん}は{一週間|いっしゅうかん}、{船便|ふなびん}は{二|に}か{月|げつ}くらいです。', 'koukuubin wa isshuukan, funabin wa nikagetsu kurai desu', 'By air takes a week, and by sea about two months.')),
        other(['どちらが{安|やす}いですか'], u('{船便|ふなびん}の{方|ほう}が{安|やす}いです。', 'funabin no hou ga yasui desu', 'By sea is cheaper.')),
      ],
    },
    pay: { nudge: cardOrCash },
    'no-battery': {
      others: [other(['{電池|でんち}が{入|はい}っています', 'はい、{電池|でんち}が{入|はい}っています', 'あります', 'はい、あります'], u('{申|もう}し{訳|わけ}ございません、{電池|でんち}は{送|おく}れないんです。{出|だ}していただけますか？', 'moushiwake gozaimasen, denchi wa okurenai ndesu. dashite itadakemasu ka', "I'm so sorry, we can't send batteries. Could you take it out?"))],
    },
    'offer-passport': {
      help: u('パスポートになさいますか？', 'pasupooto ni nasaimasu ka', 'Would you like to use your passport?'),
      others: [other(['{免許証|めんきょしょう}はありません', '{免許証|めんきょしょう}は{持|も}っていません', 'いいえ、{持|も}っていません', 'ありません', 'いいえ'], u('では、パスポートになさいますか？', 'dewa, pasupooto ni nasaimasu ka', 'Would you like to use your passport, then?'))],
    },
    'ask-card': { refusal: { line: u('ありがとうございました。', 'arigatou gozaimashita', 'Thank you very much.'), next: null } },
  },
};

export default postOffice;
