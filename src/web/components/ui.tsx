import { Icon } from './Icon.js';
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Utterance } from '../../core/types.js';
import { useGame } from '../game/state.js';
import { unlockVoice, voiceOutput } from '../game/voice.js';

export function Button({ kind = 'main', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'main' | 'quiet' }) {
  const look =
    kind === 'main' ? 'bg-ai text-on-ai' : 'bg-slip text-ai-ink border-2 border-thread [--press-edge:var(--thread)]';
  return <button type="button" className={`press w-full px-5 py-2 font-bold disabled:opacity-40 ${look} ${className}`} {...props} />;
}

export function TopBar({ title, back = '/', children }: { title: string; back?: string; children?: ReactNode }) {
  return (
    <header className="top-bar">
      <a href={`#${back}`} aria-label="Back" className="grid size-11 shrink-0 place-items-center rounded-full text-2xl text-ai-ink">
        ‹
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
      aria-valuenow={Math.round(value * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-3 overflow-hidden rounded-full bg-thread"
    >
      <div className="h-full rounded-full bg-ai-ink transition-[width] duration-500" style={{ width: `${Math.max(4, value * 100)}%` }} />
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
  const current = useRef<AbortController | null>(null);
  const stop = () => current.current?.abort();
  useEffect(() => stop, []);
  const say = async (line: Utterance, slow = false) => {
    stop();
    const controller = new AbortController();
    current.current = controller;
    await voiceOutput.say(line, { rate: settings.speechRate * (slow ? 0.7 : 1), signal: controller.signal });
    return !controller.signal.aborted;
  };
  return { say, stop };
}

/** Natural and slow replay, as two thumb-sized keys. */
export function Replay({ line, onPlay }: { line: Utterance; onPlay?: (on: boolean) => void }) {
  const { say } = useSay();
  const play = (slow: boolean) => {
    unlockVoice();
    onPlay?.(true);
    void say(line, slow).then(() => onPlay?.(false));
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
