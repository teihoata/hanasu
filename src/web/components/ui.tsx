import { Icon } from './Icon.js';
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { RubyText, ScenarioId, Utterance } from '../../core/types.js';
import { catalog } from '../../content/catalog.js';
import { touched, useGame, useJapaneseVoice } from '../game/state.js';
import { hush, sayLine } from '../game/voice.js';
import { Japanese } from './Japanese.js';
import { Koto } from './Koto.js';

export function Button({ kind = 'main', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'main' | 'quiet' | 'lamp' }) {
  const look =
    kind === 'main'
      ? 'bg-ai text-on-ai'
      : kind === 'lamp'
        ? 'bg-lamp text-on-lamp [--press-edge:var(--lamp-deep)]'
        : 'bg-slip text-ai-ink border-2 border-thread [--press-edge:var(--thread)]';
  return (
    <button
      type="button"
      className={`press flex w-full items-center justify-center gap-2 px-5 py-2 text-lg font-bold disabled:opacity-45 ${look} ${className}`}
      {...props}
    />
  );
}

/** No list of right answers is complete, and she knows what she meant. */
export function MeantTheSame({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="mx-auto flex min-h-11 items-center px-4 font-bold text-ink-soft" onClick={onClick}>
      Mine meant the same
    </button>
  );
}

export function TopBar({ title, back = '/', children }: { title: string; back?: string; children?: ReactNode }) {
  return (
    <header className="top-bar">
      <a href={`#${back}`} aria-label="Back" className="grid size-11 shrink-0 place-items-center rounded-full text-ai-ink">
        <Icon name="back" size={24} />
      </a>
      <h1 className="min-w-0 flex-1 truncate text-lg font-bold">{title}</h1>
      {children}
    </header>
  );
}

export function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      // A start is never nothing, however many phrases it is one of.
      aria-valuenow={value > 0 ? Math.max(1, Math.round(value * 100)) : 0}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-3.5 overflow-hidden rounded-full bg-thread"
    >
      <div className="h-full rounded-full bg-lamp shadow-[inset_0_3px_0_rgb(255_255_255/.35)] transition-[width] duration-500" style={{ width: `${Math.max(4, value * 100)}%` }} />
    </div>
  );
}

export function Ring({ value, size = 76, children }: { value: number; size?: number; children?: ReactNode }) {
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="var(--slip)" stroke="var(--thread)" strokeWidth="3.2" />
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="var(--matcha-ink)"
          strokeWidth="3.2"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${Math.min(1, value) * 100} 100`}
          opacity={value > 0 ? 1 : 0}
        />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/** Falling petals for a job done. */
export function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i % 8) * 0.18}s`, animationDuration: `${2.4 + (i % 5) * 0.4}s` }} />
      ))}
    </div>
  );
}

/** Says lines at the learner's speed, one at a time, and stops when the screen goes. */
export function useSay() {
  const { settings } = useGame();
  useEffect(() => hush, []);
  return (line: Utterance, slow = false) => sayLine(line, settings.speechRate * (slow ? 0.7 : 1));
}

/** Natural and slow replay, as two thumb-sized keys. Gone where the phone has no Japanese voice. */
export function Replay({ line, onPlay }: { line: Utterance; onPlay?: (on: boolean) => void }) {
  const { settings } = useGame();
  const voice = useJapaneseVoice();
  if (voice === false) return null;
  const play = (slow: boolean) => {
    onPlay?.(true);
    void sayLine(line, settings.speechRate * (slow ? 0.7 : 1)).then(() => onPlay?.(false));
  };
  return (
    <span className="flex gap-2">
      <button type="button" className="chip" onClick={() => play(false)} aria-label="Play">
        <Icon name="play" size={16} /> Play
      </button>
      <button type="button" className="chip" onClick={() => play(true)} aria-label="Play slowly">
        <Icon name="slow" /> Slow
      </button>
    </span>
  );
}

export function Wave({ on, you, bars = 15 }: { on: boolean; you?: boolean; bars?: number }) {
  return (
    <span className="wave" data-on={on} data-you={you} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <i key={i} style={{ animationDelay: `${(i % 5) * 0.11}s`, height: `${6 + ((i * 7) % 15)}px` }} />
      ))}
    </span>
  );
}

/** The three stamps of a scene: finished, finished without help, and the twist without help. */
export function Seals({ stamps, fresh = 3, size = '' }: { stamps: number; fresh?: number; size?: string }) {
  return (
    <span className="flex items-center gap-1.5" aria-label={`${stamps} of 3 stamps`} role="img">
      {['済', '良', '極'].map((sign, i) => (
        <span
          key={sign}
          lang="ja"
          className={`seal ${size} ${stamps > i && i >= fresh ? 'stamped' : ''}`}
          style={{ animationDelay: `${0.7 + (i - fresh) * 0.35}s` }}
          data-on={stamps > i}
        >
          {sign}
        </span>
      ))}
    </span>
  );
}

export const chapterOf = (id: ScenarioId) => catalog.find((entry) => entry.id === id)?.level ?? 1;

/**
 * The curtain you go in through. It parts by itself, unless the page has just been opened: browsers
 * keep every voice silent until a tap, so then it waits for one.
 */
export function Doorway({ id, title, jp, note, onOpen }: { id: ScenarioId; title: string; jp?: RubyText; note?: string; onOpen: () => void }) {
  const [stage, setStage] = useState<'wait' | 'closed' | 'open' | 'gone'>(() => (touched() ? 'closed' : 'wait'));
  useEffect(() => {
    if (stage === 'wait' || stage === 'gone') return;
    // Long enough to read the line on the curtain.
    const timer = setTimeout(
      () => {
        if (stage === 'open') return setStage('gone');
        setStage('open');
        onOpen();
      },
      stage === 'open' ? 700 : note ? Math.max(1500, note.length * 38) : 800,
    );
    return () => clearTimeout(timer);
  }, [stage, note, onOpen]);
  if (stage === 'gone') return null;
  return (
    <div
      className="doorway"
      data-chapter={chapterOf(id)}
      data-open={stage === 'open'}
      onClick={() => {
        // Read it already: no need to wait.
        if (stage !== 'closed') return;
        setStage('open');
        onOpen();
      }}
    >
      <span />
      <span />
      <span />
      <span />
      <div>
        <Koto mood={stage === 'wait' ? 'idle' : 'happy'} size={104} />
        {jp && <Japanese text={jp} className="text-4xl leading-loose font-bold" />}
        <p className="text-xl font-bold">{title}</p>
        {note && <p className="max-w-xs">{note}</p>}
        {stage === 'wait' && (
          <Button
            kind="lamp"
            className="mt-3 !px-8"
            onClick={(event) => {
              event.stopPropagation();
              setStage('open');
              onOpen();
            }}
          >
            Tap to go in
          </Button>
        )}
      </div>
    </div>
  );
}
