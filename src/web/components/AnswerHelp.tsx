import { useEffect, useRef } from 'react';
import { withGap } from '../../core/support.js';
import type { HelpStage, RubyText, Utterance } from '../../core/types.js';
import { useGame } from '../game/state.js';
import { Icon } from './Icon.js';
import { Japanese, Romaji } from './Japanese.js';
import { Replay, useSay } from './ui.js';

/**
 * What to say, as much of it as she needs: the whole answer, the answer with a gap, or what it means.
 * One tap brings the whole answer back, at any stage.
 */
export function AnswerHelp({
  stage,
  model,
  frames,
  onShow,
  autoplay,
  words,
}: {
  /** 0 once she has asked to be shown. */
  stage: HelpStage;
  model: Utterance;
  /** The frames of the phrases in it, so the gap falls on the one being learnt. */
  frames: RubyText[];
  onShow: () => void;
  /** Say the answer once, as soon as this is true, so it is heard before it is asked for. */
  autoplay?: boolean;
  /** Each word of the whole answer can be tapped. */
  words?: boolean;
}) {
  const { settings, set } = useGame();
  const say = useSay();
  const played = useRef(false);
  useEffect(() => {
    if (!autoplay || stage !== 0 || played.current) return;
    let here = true;
    // A tick later, so a screen that is gone at once says nothing.
    void Promise.resolve().then(() => {
      if (!here) return;
      played.current = true;
      void say(model);
    });
    return () => {
      here = false;
    };
    // Once a turn: a changed drink must not talk over their reply to it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, stage]);

  return (
    <div className="space-y-2">
      {stage < 3 && (
        <div className="answer-help rounded-slip border-2 border-ai bg-paper p-3 text-center text-ink" data-stage={stage}>
          <p className="text-sm font-bold text-ai-ink">{stage === 0 ? 'Say this' : stage === 1 ? 'Fill the gap, out loud' : 'Say this in Japanese'}</p>
          {stage === 0 && (
            <>
              <Japanese text={model.jp} words={words} className="block text-2xl leading-loose font-bold" />
              <Romaji text={model.jp} romaji={model.romaji} />
            </>
          )}
          {stage === 1 && <Japanese text={withGap(model.jp, frames)} className="block text-2xl leading-loose font-bold" />}
          <p className={stage === 2 ? 'text-xl font-bold' : ''}>{model.en}</p>
          {stage === 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <Replay line={model} />
              <button type="button" className="chip" aria-pressed={settings.romaji} onClick={() => set({ romaji: !settings.romaji })}>
                {settings.romaji ? 'Hide romaji' : 'Show romaji'}
              </button>
            </div>
          )}
        </div>
      )}
      {stage > 0 && (
        <button type="button" className="chip mx-auto flex" onClick={onShow}>
          <Icon name="bulb" /> Show me what to say
        </button>
      )}
    </div>
  );
}
