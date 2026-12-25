import type { ScenarioSummary } from '../core/types.js';

/** Every scene, in the order they are met. The conversations are in scenarios/. */
export const catalog: ScenarioSummary[] = [
  { id: 'konbini', level: 1, title: 'Convenience store', titleJp: 'コンビニ', goal: 'Get through the till without freezing' },
  { id: 'cafe', level: 1, title: 'Café', titleJp: 'カフェ', goal: 'Order it the way you like it' },
  { id: 'train-station', level: 1, title: 'Train station', titleJp: '{駅|えき}', goal: 'Find the right train and platform' },
  { id: 'directions', level: 2, title: 'Asking the way', titleJp: '{道案内|みちあんない}', goal: 'Ask a stranger, and follow the answer' },
  { id: 'restaurant', level: 2, title: 'Ramen shop', titleJp: 'ラーメン{屋|や}', goal: 'Get a seat, order your way, pay' },
  { id: 'izakaya', level: 2, title: 'Izakaya', titleJp: '{居酒屋|いざかや}', goal: 'Order in rounds and join in the toast' },
  { id: 'shopping', level: 2, title: 'Clothes shopping', titleJp: '{買|か}い{物|もの}', goal: 'Try it on, ask for another size' },
  { id: 'daily-chat', level: 3, title: 'Everyday chat', titleJp: '{世間話|せけんばなし}', goal: 'Talk about your weekend and ask back' },
  { id: 'making-friends', level: 3, title: 'Making friends', titleJp: '{友達|ともだち}づくり', goal: 'Say who you are and make a plan together' },
  { id: 'travel', level: 3, title: 'Checking in at an inn', titleJp: '{旅館|りょかん}', goal: 'Check in, and ask about dinner and the bath' },
  { id: 'clinic', level: 4, title: 'At the pharmacy', titleJp: '{薬局|やっきょく}', goal: 'Say what hurts and since when' },
  { id: 'phone-call', level: 4, title: 'Phone booking', titleJp: '{電話予約|でんわよやく}', goal: 'Book a table with no gestures to help' },
];
