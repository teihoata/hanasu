import type { ReplyKind } from '../src/core/surprises.js';
import type { ScenarioId, TurnId } from '../src/core/types.js';

/**
 * Real answers off the expected path, and what the partner has to do about each: every scene, every
 * kind of surprise. All are said on a scene's first play. `says` is part of the partner's reply (or
 * of the line that comes straight after it), and `next` is where the scene goes: `stay` is still her turn.
 */
export interface Case {
  scene: ScenarioId;
  turn: TurnId;
  said: string;
  kind: ReplyKind;
  says: string;
  next: TurnId | null | 'stay';
  /** What she had answered on an earlier turn, where it wasn't the model answer. */
  earlier?: Record<TurnId, string>;
}

const at =
  (scene: ScenarioId) =>
  (turn: TurnId, said: string, kind: ReplyKind, says: string, next: Case['next'] = 'stay', earlier?: Case['earlier']): Case => ({ scene, turn, said, kind, says, next, ...(earlier ? { earlier } : {}) });

const konbini = at('konbini');
const cafe = at('cafe');
const station = at('train-station');
const directions = at('directions');
const ramen = at('restaurant');
const izakaya = at('izakaya');
const shop = at('shopping');
const chat = at('daily-chat');
const friends = at('making-friends');
const inn = at('travel');
const clinic = at('clinic');
const phone = at('phone-call');
const taxi = at('taxi');
const parcel = at('delivery');
const post = at('post-office');
const returns = at('returns');
const salon = at('hair-salon');
const sights = at('sightseeing');
const neighbour = at('neighbour');
const work = at('workplace');
const visit = at('home-visit');
const lost = at('lost-property');
const booking = at('booking-details');
const late = at('running-late');

export const cases: Case[] = [
  konbini('answer-heat', 'もう一度お願いします', 'again', '温めますか？'),
  konbini('answer-bag', '袋って何ですか？', 'word', 'お買い物を入れる、こちらのバッグです'),
  konbini('answer-payment', 'わかりません', 'stuck', 'カードですか、現金ですか？'),
  konbini('answer-bag', 'いえ、やっぱりお願いします', 'changed', '一枚お付けしますね', 'ask-chopsticks'),
  konbini('answer-bag', 'はい、お願いします', 'choice', '一枚お付けしますね', 'ask-chopsticks'),
  konbini('answer-payment', '現金でお願いします', 'choice', '現金ですね', 'goodbye'),
  konbini('answer-chopsticks', '四膳ください', 'choice', '四膳ですね', 'ask-payment'),
  konbini('answer-chopsticks', 'いえ、大丈夫です', 'refusal', 'お箸なしで', 'ask-payment'),
  konbini('answer-payment', 'すみません、トイレはどこですか？', 'question', '奥の右側です'),
  konbini('answer-payment', 'やっぱり袋もください', 'changed', 'お支払いは？'),
  konbini('answer-heat', '', 'silence', 'お客様？'),
  konbini('answer-payment', '昨日映画を見ました', 'unplaced', 'もう一度よろしいですか？'),

  cafe('order', 'もう少しゆっくりお願いします', 'slower', 'ゆっくり申し上げますね'),
  cafe('answer-here', '店内って何ですか？', 'word', 'この店の中で'),
  cafe('order', 'うーん、わかりません', 'stuck', 'コーヒーですか、お茶ですか？'),
  cafe('order', 'アイスコーヒーを一つください', 'choice', 'アイスコーヒーですね', 'ask-here'),
  cafe('order', '紅茶をお願いします', 'choice', '紅茶ですね', 'ask-here'),
  cafe('answer-size', 'Lサイズでお願いします', 'choice', 'Lサイズですね', 'ask-here'),
  cafe('answer-here', '持ち帰りでお願いします', 'choice', '持ち帰りですね', 'ask-more'),
  cafe('answer-here', 'すみません、やっぱり抹茶ラテでお願いします', 'changed', '抹茶ラテですね'),
  cafe('pay', 'やっぱりクッキーもください', 'changed', '八百円です', 'stay', { 'answer-more': 'いえ、大丈夫です' }),
  cafe('answer-more', '今日はちょっと…', 'refusal', 'かしこまりました', 'total'),
  cafe('answer-more', 'いくらですか？', 'question', '八百円です'),
  cafe('order', '', 'silence', 'お客様？'),
  cafe('order', '電車が好きです', 'unplaced', 'もう一度よろしいですか？'),
  cafe('check-number', '十二番ですね', 'correction', 'いえ、七番です'),

  station('check-platform', 'すみません、もう一度言ってください', 'again', '一番線です'),
  station('ask-rapid', '快速って何ですか？', 'word', '止まる駅が少ない、速い電車です'),
  station('ask-way', '横浜に行きたいんですが', 'choice', '横浜でしたら、東海道線をご利用ください', 'line'),
  station('ask-way', '渋谷へ行きたいんですが', 'choice', '渋谷でしたら、山手線をご利用ください', 'line'),
  station('ask-platform', 'やっぱり浅草に行きたいんですが', 'changed', '浅草でしたら、銀座線をご利用ください'),
  station('check-platform', '四番線ですね', 'correction', 'いえ、一番線です'),
  station('ask-way', '道がわかりません', 'stuck', 'どちらまで行かれますか？'),
  station('thank', '大丈夫です', 'choice', 'いってらっしゃいませ', null),
  station('ask-platform', '乗り換えはありますか？', 'question', '乗り換えはございません'),
  station('ask-way', '', 'silence', 'お客様？'),
  station('ask-platform', 'ラーメンが食べたい', 'unplaced', 'ホームの番号をご案内しましょうか？'),
  station('say-from', '渋谷からです', 'choice', '渋谷ですね', 'settle'),

  directions('check', 'え？', 'again', 'まっすぐ行って、二つ目を左'),
  directions('check', '角って何ですか？', 'word', '道と道がぶつかる'),
  directions('ask', '銀行はどこですか？', 'choice', '銀行ですね', 'way'),
  directions('ask', 'コンビニを探しているんですが', 'choice', 'コンビニですね', 'way'),
  directions('check', '三つ目を右ですね', 'correction', 'いえ、まっすぐ行って、二つ目を左'),
  directions('bus', '歩いて行きます', 'choice', '三十分ぐらいです', 'thank'),
  directions('thank', '遠いですか？', 'question', '歩いて五分ぐらいですよ'),
  directions('tell', 'すみません、わかりません', 'choice', 'ほかの人に聞いてみますね', null),
  directions('ask', 'あ、やっぱり大丈夫です', 'changed', '何かあったら、聞いてくださいね'),
  directions('ask', '', 'silence', '大丈夫ですか？'),
  directions('ask', '今日は暑いですね', 'unplaced', 'どこかお探しですか？'),
  directions('tell', 'まっすぐ行って、右です', 'choice', 'まっすぐ行って、右ですね', 'told'),

  ramen('answer-many', 'ゆっくりお願いします', 'slower', '何人ですか？'),
  ramen('answer-firm', '硬さって何ですか？', 'word', 'やわらかいか、かたいか'),
  ramen('answer-many', '五人です', 'choice', '五人ですね', 'seat'),
  ramen('order', '塩ラーメンを二つください', 'choice', '塩ラーメンですね', 'leek'),
  ramen('answer-leek', 'ねぎは苦手です', 'choice', 'ねぎ抜きでお作りしますね', 'serve'),
  ramen('answer-firm', 'わかりません', 'stuck', 'どれがいいですか？'),
  ramen('order', 'やっぱり三人です', 'changed', '三人ですね'),
  ramen('instead', '今日は大丈夫です', 'refusal', 'またお待ちしております', null),
  ramen('order', '辛いですか？', 'question', '辛くないですよ'),
  ramen('bill', '', 'silence', 'お客様？'),
  ramen('order', '電車で来ました', 'unplaced', '味噌ラーメンでよろしいですか？'),
  ramen('say-allergy', 'えびアレルギーがあります', 'choice', 'えびですね', 'allergy-ok'),

  izakaya('check-limit', 'もう一度お願いします', 'again', 'ラストオーダーは、九時半です'),
  izakaya('check-limit', 'ラストオーダーって何ですか？', 'word', '最後のご注文の時間です'),
  izakaya('answer-drinks', 'ウーロン茶をください', 'choice', 'ウーロン茶ですね', 'food'),
  izakaya('answer-drinks', 'お酒は飲めないんです', 'question', 'ウーロン茶やジンジャーエールもございますよ'),
  izakaya('say-many', '四つください', 'choice', '四つですね', 'limit'),
  izakaya('answer-food', 'まだわかりません', 'stuck', 'おすすめをお伝えしましょうか？'),
  izakaya('answer-food', 'やっぱりコーラでお願いします', 'changed', 'コーラですね'),
  izakaya('order-yakitori', '今日はちょっと…', 'refusal', 'またお声がけください', 'arrive'),
  izakaya('accept-pour', 'お酒はちょっと…', 'choice', 'お茶にしよう', 'pour-back'),
  izakaya('answer-another', 'トイレはどこですか？', 'question', '廊下の奥です'),
  izakaya('answer-drinks', '', 'silence', 'お客様？'),
  izakaya('pay', '明日は雨です', 'unplaced', 'お会計でよろしいですか？'),

  shop('size', '聞こえませんでした', 'again', 'サイズはどうですか？'),
  shop('try', '試着って何ですか？', 'word', '買う前に着てみることです'),
  shop('try', '見ているだけです', 'question', 'ご試着もできますよ'),
  shop('size', 'ちょっと大きいです', 'choice', '小さいサイズをお持ちしますね', 'decide'),
  shop('decide', 'ちょっと考えます', 'choice', 'ごゆっくりお考えください', 'bye-soft'),
  shop('pay', 'やっぱりやめます', 'changed', 'かしこまりました', 'bye-soft'),
  shop('try', 'わかりません', 'stuck', 'ご試着なさいますか？'),
  shop('pay', '現金でお願いします', 'choice', '現金ですね', 'bye'),
  shop('refuse', '結構です', 'refusal', 'そうですよね', 'bye-soft'),
  shop('decide', 'いくらですか？', 'question', '一万二千円です'),
  shop('decide', '', 'silence', 'お客様？'),
  shop('check-price', '七千円ですね', 'correction', 'いえ、これは六千円です'),
  shop('decide', '犬が好きです', 'unplaced', 'こちらになさいますか？'),

  chat('answer-weekend', 'もう一度お願いします', 'again', '週末、何をしましたか？'),
  chat('plan', '予定って何ですか？', 'word', 'これからすることです'),
  chat('answer-weekend', '家にいました', 'choice', '家でゆっくりするのも、大事ですよね', 'your-turn'),
  chat('answer-weekend', '大阪に行きました', 'choice', '大阪ですか', 'how'),
  chat('answer-how', 'あまり楽しくなかったです', 'choice', '残念でしたね', 'your-turn'),
  chat('plan', 'まだわかりません', 'choice', 'ゆっくりできますね', 'bye'),
  chat('plan', 'あ、やっぱり買い物に行きます', 'changed', 'そうなんですか', 'bye'),
  chat('answer-lunch', '今日は忙しいです', 'choice', 'そうでしたか', 'another-time'),
  chat('answer-how', '佐藤さんは？', 'question', '家で寝ていました'),
  chat('answer-how', '', 'silence', '大丈夫ですか？'),
  chat('check-lunch', '一時ですね', 'correction', '十二時半でもいいですか？'),
  chat('answer-how', 'カードでお願いします', 'unplaced', '楽しかったですか？'),

  friends('answer-hobby', 'ゆっくりお願いします', 'slower', '何が好きですか？'),
  friends('answer-hobby', '趣味って何ですか？', 'word', '好きなことです'),
  friends('name', 'マーカスです', 'choice', 'マーカスさん、趣味は何ですか？', 'hobby'),
  friends('answer-hobby', '料理が好きです', 'choice', '私も大好きです', 'me-too'),
  friends('day', 'すみません、土曜日はちょっと…', 'question', '日曜日はどうですか？'),
  friends('day', '日曜日はどうですか？', 'choice', '日曜日ですね', 'meet'),
  friends('invite', 'やっぱりカラオケが好きです', 'changed', 'カラオケですね'),
  friends('answer-hobby', 'わかりません', 'stuck', '映画とか音楽とか'),
  friends('invite', '今日はちょっと…', 'refusal', 'また今度', null),
  friends('answer-hobby', 'ゆきさんは何が好きですか？', 'question', '映画とか音楽とか'),
  friends('name', '', 'silence', 'お名前は何ですか？'),
  friends('day', '駅はどこですか', 'unplaced', 'もう一度いいですか？'),
  friends('casual-yes', 'ごめん、土曜日はちょっと', 'question', '日曜日は？'),

  inn('check-dinner', '聞き取れませんでした', 'again', '六時からです'),
  inn('ask-bath', '大浴場って何ですか？', 'word', 'みんなで入る、大きいお風呂です'),
  inn('name', 'はい、予約したマーカスです', 'choice', 'マーカス様ですね', 'nights'),
  inn('confirm-nights', 'いえ、三泊です', 'choice', '三泊ですね', 'passport'),
  inn('give', '部屋にあります', 'choice', '後で見せていただければ大丈夫です', 'dinner'),
  inn('ask-dinner', '夕食はいりません', 'choice', 'ご夕食はなしで', 'bath'),
  inn('ask-dinner', 'すみません、わかりません', 'stuck', 'ご夕食のお時間をご案内しましょうか？'),
  inn('give', 'やっぱり三泊でお願いします', 'changed', '三泊ですね'),
  inn('ask-dinner', 'Wi-Fiはありますか？', 'question', 'お部屋のカードに書いてあります'),
  inn('confirm-nights', '', 'silence', 'お客様？'),
  inn('check-dinner', '七時からですね', 'correction', 'いえ、六時からです'),
  inn('ask-bath', '犬がいます', 'unplaced', 'お風呂のお時間をご案内しましょうか？'),

  clinic('confirm', 'もう一度お願いします', 'again', '三回です。食後です'),
  clinic('confirm', '食後って何ですか？', 'word', '薬を飲む時間のことです'),
  clinic('symptom', '頭が痛いんです', 'choice', '頭ですか。それはつらいですね', 'since'),
  clinic('answer-since', 'おとといからです', 'choice', '一昨日ですね', 'fever'),
  clinic('answer-fever', 'はい、少しあります', 'choice', '熱もあるんですね', 'medicine'),
  clinic('answer-fever', 'わかりません', 'choice', '後で測ってみてくださいね', 'medicine'),
  clinic('answer-fever', 'やっぱり頭も痛いです', 'changed', '頭ですね'),
  clinic('choose', '結構です', 'refusal', '無理しないで', null),
  clinic('choose', '眠くなりますか？', 'question', '眠くなりませんよ'),
  clinic('symptom', '', 'silence', 'お客様？'),
  clinic('answer-since', '本を読みます', 'unplaced', '昨日からですか'),
  clinic('confirm', '二回ですね', 'correction', 'いえ、三回です'),

  phone('time', 'もう一度お願いします', 'again', '何日の何時ですか？'),
  phone('other-time', '満席って何ですか？', 'word', 'お席がいっぱい'),
  phone('time', '明日の八時にお願いします', 'choice', '明日、八時ですね', 'people'),
  phone('time', '土曜日です', 'partial', 'お時間は、何時がよろしいですか？'),
  phone('count', '八人です', 'choice', '八人ですね', 'name'),
  phone('give-name', 'マーカスです', 'choice', 'マーカス様ですね', 'confirm'),
  phone('count', 'すみません、やっぱり六時でお願いします', 'changed', '六時ですね'),
  phone('time', 'まだわかりません', 'stuck', '今日ですか、明日ですか？'),
  phone('other-time', 'じゃあ、いいです', 'choice', 'またお待ちしております', null),
  phone('other-time', '六時はどうですか？', 'correction', '六時も満席なんです'),
  phone('count', '駐車場はありますか？', 'question', '駐車場もございます'),
  phone('time', '', 'silence', 'もしもし？'),
  phone('why', '猫がかわいいです', 'unplaced', 'ご予約でしょうか？'),

  taxi('say-place', 'もう一度お願いします', 'again', 'どこまでですか？'),
  taxi('answer-receipt', '領収書って何ですか？', 'word', 'レシートのことです'),
  taxi('say-place', '空港までお願いします', 'choice', '空港ですね', 'got-it'),
  taxi('say-stop', 'ここで止めてください', 'choice', 'ここですね', 'fare'),
  taxi('ask-time', 'やっぱり空港までお願いします', 'changed', '空港ですね', 'time'),
  taxi('pay', 'やっぱり現金でお願いします', 'changed', '', 'receipt'),
  taxi('ask-time', 'いくらくらいかかりますか？', 'question', '千八百円ぐらいです'),
  taxi('say-straight', 'はい、お願いします', 'choice', '右に曲がりますね', 'near'),
  taxi('check-time', '五十分ですね', 'correction', '十五分'),
  taxi('say-place', '', 'silence', 'お客様？'),
  taxi('say-place', '昨日映画を見ました', 'unplaced', 'もう一度よろしいですか？'),

  parcel('offer-sign', 'ゆっくりお願いします', 'slower', 'ゆっくり申し上げますね'),
  parcel('offer-sign', '判子って何ですか？', 'word', 'お名前のスタンプです'),
  parcel('offer-sign', '判子がないです', 'question', 'サインになさいますか？'),
  parcel('say-spot', '机の上に置いてください', 'choice', '机の上ですね', 'put-down'),
  parcel('say-spot', 'ここに、やっぱりドアの横に置いてください', 'changed', 'ドアの横', 'put-down'),
  parcel('confirm-name', '誰からですか？', 'question', '田中様からです'),
  parcel('leave-it', 'はい、大丈夫です', 'choice', 'ありがとうございます', 'name-check'),
  parcel('say-spot', '', 'silence', 'お客様？'),
  parcel('say-spot', '電車が好きです', 'unplaced', 'もう一度よろしいですか？'),

  post('say-contents', 'もう一度言ってください', 'again', '中は何ですか？'),
  post('say-mail', '船便って何ですか？', 'word', '船で送る方法です'),
  post('say-send', 'この荷物をドイツに送りたいんですが', 'choice', 'ドイツですね', 'contents'),
  post('say-contents', '本です', 'choice', '', 'which-mail'),
  post('say-mail', '船便でお願いします', 'choice', '船便ですね', 'weigh'),
  post('ask-price', 'やっぱり船便でお願いします', 'changed', '船便', 'price'),
  post('say-mail', 'どちらが早いですか？', 'question', '航空便は一週間'),
  post('ask-card', 'いえ、大丈夫です', 'refusal', 'ありがとうございました', null),
  post('say-contents', '', 'silence', 'お客様？'),
  post('say-contents', '頭が痛いです', 'unplaced', 'もう一度よろしいですか？'),

  returns('say-when', 'すみません、もう一度お願いします', 'again', 'いつ買いましたか？'),
  returns('give-receipt', 'レシートって何ですか？', 'word', '買った時の、小さい紙です'),
  returns('say-wrong', '使えません', 'choice', '壊れていたんですね', 'when-bought'),
  returns('say-when', 'おととい買いました', 'choice', 'おとといですね', 'receipt'),
  returns('give-receipt', 'レシートはありません', 'choice', 'レシートがないと', 'no-receipt'),
  returns('check-wait', 'やっぱり返金できますか？', 'changed', ''),
  returns('say-when', 'トイレはどこですか？', 'question', 'エレベーターの横'),
  returns('take-colour', '白をお願いします', 'correction', '白も売り切れなんです'),
  returns('say-return', '', 'silence', 'お客様？'),
  returns('say-when', '猫が好きです', 'unplaced', 'もう一度よろしいですか？'),

  salon('say-length', 'もう一度お願いします', 'again', '何センチ切りますか？'),
  salon('say-fringe', '前髪って何ですか？', 'word', '目の上の髪です'),
  salon('say-style', '長めにしたいんですが', 'choice', '長めですね', 'how-much'),
  salon('say-length', '一センチくらい切ってください', 'choice', '一センチですね', 'ask-fringe'),
  salon('say-fringe', '前髪は少し短くお願いします', 'choice', '少し短く', 'water'),
  salon('say-fringe', 'やっぱり五センチくらい切ってください', 'changed', '五センチですね'),
  salon('say-style', 'いくらですか？', 'question', '四千五百円でございます'),
  salon('water-ok', 'ちょっと熱いです', 'question', '冷たくしますね'),
  salon('will-wait', 'じゃあ、また今度にします', 'refusal', 'またお待ちしております', null),
  salon('say-length', '', 'silence', 'お客様？'),
  salon('say-length', '電車が好きです', 'unplaced', 'もう一度よろしいですか？'),

  sights('say-first', 'もう一度お願いします', 'again', '日本は初めてですか？'),
  sights('apologise', '撮影禁止って何ですか？', 'word', '写真を撮ってはいけない'),
  sights('say-from', 'アイルランドから来ました', 'choice', 'アイルランドですね', 'ask-first'),
  sights('say-first', '四回目です', 'choice', '四回目ですね', 'recommend'),
  sights('say-first', 'やっぱり二回目です', 'changed', '', 'recommend'),
  sights('ask-photo', 'トイレはどこですか？', 'question', '入口の横にありますよ'),
  sights('thank-photo', 'もう一枚お願いします', 'choice', 'もちろん', 'cheese'),
  sights('say-from', '', 'silence', '大丈夫ですか？'),
  sights('say-from', '昨日映画を見ました', 'unplaced', 'もう一度いいですか？'),

  neighbour('check-day', 'もう一度お願いします', 'again', '火曜日と金曜日です'),
  neighbour('check-day', '燃えるゴミって何ですか？', 'word', '食べ物のゴミのことです'),
  neighbour('introduce', '隣に引っ越してきました', 'partial', 'お名前は？'),
  neighbour('introduce', 'サラです', 'choice', 'サラですね', 'nice-to-meet'),
  neighbour('introduce', '三階に引っ越してきたスミスです', 'choice', '三階ですね', 'nice-to-meet'),
  neighbour('say-with', '妻と一緒です', 'choice', '妻', 'welcome'),
  neighbour('say-with', '一人です、いえ、家族と一緒です', 'changed', '', 'welcome'),
  neighbour('ask-rubbish', 'スーパーはどこですか？', 'question', '駅の前にありますよ'),
  neighbour('accept-fruit', 'いえ、大丈夫です', 'refusal', 'また今度', null),
  neighbour('introduce', '', 'silence', '大丈夫ですか？'),
  neighbour('introduce', '電車が好きです', 'unplaced', 'もう一度いいですか？'),

  work('say-by', 'もう一度お願いします', 'again', 'いつできますか？'),
  work('say-by', '資料って何ですか？', 'word', '会議で見る紙のことです'),
  work('say-by', '金曜日までにできます', 'choice', '金曜日ですね', 'meeting-moved'),
  work('say-back', '五時までに戻ると思います', 'choice', '五時ですね', 'pass-on'),
  work('check-meeting', 'やっぱり明後日までにできます', 'changed', '明後日'),
  work('answer-drinks', '誰が来ますか？', 'question', '山本さんと鈴木さんが来ますよ'),
  work('yes-moment', 'すみません、今はちょっと…', 'choice', 'また後で来ますね', null),
  work('check-meet', '八時ですね', 'correction', '六時半'),
  work('say-by', '', 'silence', '大丈夫ですか？'),
  work('say-by', '猫が好きです', 'unplaced', 'もう一度いいですか？'),

  visit('say-tasty', 'もう一度お願いします', 'again', '美味しいですか？'),
  visit('answer-more', 'おかわりって何ですか？', 'word', 'もう少し食べる'),
  visit('accept-drink', 'お水をください', 'choice', 'お水ですね', 'dinner'),
  visit('accept-drink', 'ビールをお願いします', 'correction', 'ビールはないんです'),
  visit('accept-drink', 'はい、いえ、お水をください', 'changed', 'お水ですね', 'dinner'),
  visit('before-eating', '何が入っていますか？', 'question', 'お肉と野菜ですよ'),
  visit('not-keen', 'はい、好きです', 'choice', 'すごい', 'eat-lots'),
  visit('accept-lift', 'いえ、大丈夫です', 'refusal', '傘を持っていってください', null),
  visit('say-tasty', '', 'silence', '大丈夫ですか？'),
  visit('say-tasty', '昨日映画を見ました', 'unplaced', 'もう一度いいですか？'),

  lost('describe', 'もう一度お願いします', 'again', '何色ですか？'),
  lost('where-koban', '交番って何ですか？', 'word', '警察の人がいる'),
  lost('say-lost', '財布をなくしてしまったんですが', 'choice', '財布ですね', 'when-where'),
  lost('say-where', '昨日忘れました', 'partial', 'どこでなくされましたか？'),
  lost('describe', '茶色いかばんです', 'choice', '茶色い', 'whats-inside'),
  lost('say-inside', 'やっぱり青いかばんです', 'changed', '青い'),
  lost('check-until', 'お金はかかりますか？', 'question', 'お金はかかりません'),
  lost('not-mine', 'はい、これです', 'question', '中を確認しますね'),
  lost('say-car', '覚えていません', 'choice', '大丈夫ですよ', 'ring-ahead'),
  lost('say-lost', '', 'silence', 'お客様？'),
  lost('describe', '頭が痛いです', 'unplaced', 'もう一度よろしいですか？'),

  booking('take-time', 'もう一度お願いします', 'again', '木曜日の三時はどうですか？'),
  booking('spell', 'つづりって何ですか？', 'word', '一つずつ言うことです'),
  booking('say-guest', 'ブラウンです', 'choice', 'ブラウン様ですね', 'how-spelled'),
  booking('spell', 'つづりはわかりません', 'choice', 'カタカナ', 'ask-number'),
  booking('spell', 'やっぱりキムです', 'changed', 'キム'),
  booking('take-time', '金曜日でお願いします', 'correction', '金曜日は空いていないんです'),
  booking('take-time', '場所はどこですか？', 'question', '駅の前でございます'),
  booking('put-right', 'はい', 'question', 'もう一度申し上げます'),
  booking('put-right', 'はい、大丈夫です', 'question', 'もう一度申し上げます'),
  booking('put-right', 'いいえ、違います', 'question', '番号をもう一度お願いします'),
  booking('take-time', 'いいえ', 'refusal', 'またお電話ください', null),
  booking('give-number', 'はい', 'social', 'ゆっくりお願いします'),
  taxi('say-place', 'いいえ', 'refusal', 'どこまでですか？'),
  booking('give-ticket', '忘れました', 'choice', 'お名前でお調べしますね', 'which-day'),
  booking('say-guest', '', 'silence', 'もしもし？'),
  booking('say-guest', '昨日映画を見ました', 'unplaced', 'もう一度よろしいですか？'),

  late('say-here', 'ごめん、もう一回言って', 'again', '今どこ？'),
  late('no-problem', '寝坊って何？', 'word', '起きられなかった'),
  late('say-here', 'ごめん、今横浜にいる', 'choice', '横浜', 'what-happened'),
  late('say-late', '道に迷って', 'partial', 'どのくらい遅れそう？'),
  late('say-drink', 'ありがとう。じゃあ、ビール', 'choice', 'ビールね', 'see-you'),
  late('go-in', 'やっぱり三十分くらい遅れそう', 'changed', '三十分ね'),
  late('go-in', '怒ってる？', 'question', '大丈夫だよ'),
  late('new-day', '月曜日はどう？', 'correction', '月曜日はちょっと'),
  late('say-here', '', 'silence', 'もしもし？'),
  late('say-here', '猫が好き', 'unplaced', 'もう一回いい？'),
];
