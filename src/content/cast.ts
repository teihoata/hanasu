import type { ScenarioId } from '../core/types.js';

/**
 * Whose voice each person has. All of them are VOICEVOX voices whose terms allow this, with a credit:
 * docs/voices.md has the terms, and Settings shows the credits. `style` is VOICEVOX's own number.
 * `pitch` and `speed` set two people apart where they share a voice.
 */
export interface Voice {
  /** As the credit has to name it. */
  name: string;
  style: number;
  pitch?: number;
  speed?: number;
}

/** Every model answer. */
export const you: Voice = { name: '四国めたん', style: 2 };

/** A second person in the scene. */
export const others: Partial<Record<ScenarioId, Voice>> = {
  izakaya: { name: '麒ヶ島宗麟', style: 53, pitch: -0.05 },
};

export const partners: Record<ScenarioId, Voice> = {
  'first-hello': { name: '玄野武宏', style: 11, speed: 0.9 },
  'first-thanks': { name: '雨晴はう', style: 10, speed: 0.88 },
  'first-yes': { name: '九州そら', style: 16, speed: 0.88 },
  'first-again': { name: '雀松朱司', style: 52, speed: 0.95 },
  'first-this': { name: '冥鳴ひまり', style: 14, speed: 0.88 },
  'first-where': { name: '黒沢冴白', style: 100, speed: 0.9 },
  'first-about': { name: 'WhiteCUL', style: 23, speed: 0.88 },
  'first-chat': { name: '東北ずん子', style: 107, speed: 0.88 },
  konbini: { name: '白上虎太郎', style: 12 },
  cafe: { name: '冥鳴ひまり', style: 14 },
  taxi: { name: '玄野武宏', style: 11, pitch: -0.04, speed: 0.97 },
  'train-station': { name: '雀松朱司', style: 52 },
  delivery: { name: '中部つるぎ', style: 94 },
  'post-office': { name: '九州そら', style: 16 },
  directions: { name: '麒ヶ島宗麟', style: 53, speed: 0.95 },
  restaurant: { name: '玄野武宏', style: 39, pitch: 0.03, speed: 1.06 },
  izakaya: { name: '波音リツ', style: 9 },
  shopping: { name: 'WhiteCUL', style: 23 },
  returns: { name: '冥鳴ひまり', style: 14, pitch: -0.06 },
  'hair-salon': { name: '離途', style: 99 },
  sightseeing: { name: '中国うさぎ', style: 61, speed: 0.95 },
  'daily-chat': { name: '黒沢冴白', style: 100 },
  'making-friends': { name: '雨晴はう', style: 10 },
  neighbour: { name: '東北イタコ', style: 109, pitch: -0.05, speed: 0.95 },
  travel: { name: '東北ずん子', style: 107 },
  workplace: { name: '九州そら', style: 16, pitch: -0.06, speed: 1.04 },
  'home-visit': { name: 'WhiteCUL', style: 23, pitch: -0.07, speed: 0.95 },
  clinic: { name: '雀松朱司', style: 52, pitch: 0.06 },
  'phone-call': { name: '春歌ナナ', style: 54, pitch: -0.03 },
  'lost-property': { name: '離途', style: 99, pitch: -0.04, speed: 0.96 },
  'booking-details': { name: '小夜/SAYO', style: 46, pitch: -0.04 },
  'running-late': { name: '中部つるぎ', style: 94, pitch: 0.08, speed: 1.05 },
};

/** The credits the voices ask for, each once. */
export const credits: string[] = [...new Set([you, ...Object.values(partners), ...Object.values(others)].map((voice) => `VOICEVOX:${voice.name}`))];

/** Names the partners can say aloud. Anyone else's is read by the phone's own voice. */
export const NAMES =
  'スミス アレックス サラ エマ エミリー ソフィー オリビア シャーロット グレース ルーシー ケイト レイチェル レベッカ ハンナ ジェシカ ローラ ニコール ミシェル アンナ マリア エリザベス クレア ジュリア ジェーン ジェニー ジェニファー キム リサ アマンダ アリス エイミー ナタリー サム サマンサ ジャック ジェームズ ジョン ジョー ジョシュ デイビッド ダニエル ダン マイケル マイク マーク マーカス マシュー マット クリス アダム アンドリュー トニー ベン ボブ ウィリアム ルーク ポール ピーター ライアン サイモン トム ニック'.split(' ');
