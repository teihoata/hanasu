import type { ScenarioSummary } from '../core/types.js';

/** Every scene, in the order they are met. The conversations are in scenarios/. */
export const catalog: ScenarioSummary[] = [
  { id: 'konbini', level: 1, title: 'Convenience store', titleJp: 'コンビニ', goal: 'Get through the till without freezing' },
  { id: 'cafe', level: 1, title: 'Café', titleJp: 'カフェ', goal: 'Order it the way you like it' },
  { id: 'taxi', level: 1, title: 'Taxi', titleJp: 'タクシー', goal: 'Say where to go, and where to stop' },
  { id: 'train-station', level: 1, title: 'Train station', titleJp: '{駅|えき}', goal: 'Find the right train and platform' },
  { id: 'delivery', level: 1, title: 'Parcel at the door', titleJp: '{宅配便|たくはいびん}', goal: 'Answer the bell, sign, and say where to put it' },
  { id: 'post-office', level: 1, title: 'Post office', titleJp: '{郵便局|ゆうびんきょく}', goal: 'Send a parcel, and ask what it costs and when it arrives' },
  { id: 'directions', level: 2, title: 'Asking the way', titleJp: '{道案内|みちあんない}', goal: 'Ask a stranger, and follow the answer' },
  { id: 'restaurant', level: 2, title: 'Ramen shop', titleJp: 'ラーメン{屋|や}', goal: 'Get a seat, order your way, pay' },
  { id: 'izakaya', level: 2, title: 'Izakaya', titleJp: '{居酒屋|いざかや}', goal: 'Order in rounds and join in the toast' },
  { id: 'shopping', level: 2, title: 'Clothes shopping', titleJp: '{買|か}い{物|もの}', goal: 'Try it on, ask for another size' },
  { id: 'returns', level: 2, title: 'Taking something back', titleJp: '{返品|へんぴん}', goal: 'Say what’s wrong with it, and get another or your money' },
  { id: 'hair-salon', level: 2, title: 'Hair salon', titleJp: '{美容院|びよういん}', goal: 'Say how much to cut, and speak up before it’s too late' },
  { id: 'sightseeing', level: 2, title: 'Seeing the sights', titleJp: '{観光|かんこう}', goal: 'Get a photo taken, and chat with whoever takes it' },
  { id: 'daily-chat', level: 3, title: 'Everyday chat', titleJp: '{世間話|せけんばなし}', goal: 'Talk about your weekend and ask back' },
  { id: 'making-friends', level: 3, title: 'Making friends', titleJp: '{友達|ともだち}づくり', goal: 'Say who you are and make a plan together' },
  { id: 'neighbour', level: 3, title: 'A new neighbour', titleJp: 'ご{近所|きんじょ}さん', goal: 'Say hello next door, and learn how the rubbish works' },
  { id: 'travel', level: 3, title: 'Checking in at an inn', titleJp: '{旅館|りょかん}', goal: 'Check in, and ask about dinner and the bath' },
  { id: 'workplace', level: 3, title: 'At work', titleJp: '{職場|しょくば}', goal: 'Say when it’ll be ready, offer a hand, and leave politely' },
  { id: 'home-visit', level: 3, title: 'Visiting someone’s home', titleJp: 'お{宅訪問|たくほうもん}', goal: 'Come in, sit down, eat well and leave gracefully' },
  { id: 'clinic', level: 4, title: 'At the pharmacy', titleJp: '{薬局|やっきょく}', goal: 'Say what hurts and since when' },
  { id: 'phone-call', level: 4, title: 'Phone booking', titleJp: '{電話予約|でんわよやく}', goal: 'Book a table with no gestures to help' },
  { id: 'lost-property', level: 4, title: 'Lost property', titleJp: '{忘|わす}れ{物|もの}', goal: 'Describe what you lost, where and when' },
  { id: 'booking-details', level: 4, title: 'Giving your details', titleJp: 'お{名前|なまえ}と{番号|ばんごう}', goal: 'Spell a name and give a phone number down the line' },
  { id: 'running-late', level: 4, title: 'Running late', titleJp: '{遅刻|ちこく}の{電話|でんわ}', goal: 'Ring a friend, in casual speech, and change the plan' },
];
