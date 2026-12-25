/** Today's session, from what is saved and what day it is. */
import { catalog } from '../../content/catalog.js';
import { playScene, scenarios } from '../../content/index.js';
import { localDate } from '../../core/progress.js';
import { buildSession, nextTalk, SESSION_MINUTES, type Session } from '../../core/today.js';
import type { Scenario, ScenarioId, UserProgress } from '../../core/types.js';

export interface Plan extends Session {
  scenes: Scenario[];
  /** Sessions already finished today. */
  sessions: number;
  /** Where today's conversation is. */
  talkId?: ScenarioId;
}

const EXTRA_MINUTES = 4;

export const titleOf = (id: ScenarioId | undefined) => catalog.find((entry) => entry.id === id)?.title ?? '';

export function planToday(progress: UserProgress, now: number): Plan {
  const today = progress.days.find((day) => day.date === localDate(now));
  const sessions = today?.sessions ?? 0;
  const spent = Math.floor((today?.practiceMs ?? 0) / 60_000);
  const minutes = sessions ? EXTRA_MINUTES : Math.max(EXTRA_MINUTES, SESSION_MINUTES - spent);
  const talkId = nextTalk(progress, scenarios, catalog, now)?.sceneId;
  const day = Math.floor(now / 86_400_000);
  // The conversation is made ready for as it will go. Everywhere else the details move with the day.
  const scenes = scenarios.map(({ id }) => {
    const plays = progress.scenarios[id]?.plays ?? 0;
    return playScene(id, id === talkId ? plays : plays + day + sessions, progress.settings.name) as Scenario;
  });
  return { ...buildSession({ progress, scenarios: scenes, catalog, now, minutes, seed: sessions }), scenes, sessions, talkId };
}
